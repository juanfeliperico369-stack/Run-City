/* La bici de mundo abierto en EnCicla 3D (N2, 14‑dic‑2026), para tests/encicla3d.mjs. Es honesta:
   - se juega con los dedos y el teclado, como una persona: un pulgar en el joystick del juego y el otro en los botones Pedalear,
     Saltar y Frenar (toques reales por el protocolo del navegador, varios a la vez), y Espacio, J y B en el teclado;
   - nada mueve al jugador a mano; se espera por estado (la carga del salto, la rueda arriba, la bici quieta), nunca por tiempo. Solo
     el ritmo de los toques (unos 4 por segundo) es de reloj, porque así toca una persona;
   - hacia dónde se rueda lo decide la prueba mirando el valle (lo de la prueba, nunca lo del juego): el rumbo con más calle libre y
     derecha desde donde está, para que la arrancada y el caballito tengan dónde pasar.
   Comprueba:
   - los tres botones: de 44 px o más, enteros en la pantalla, sin tapar nada del juego ni quedar tapados, del lado contrario al
     joystick; se esconden en la pausa;
   - Espacio tocado sigue siendo el timbre de siempre; Saltar sostenido hasta cargar da el salto de conejo de más de 40 cm, el
     ciclista 3D sube con la bici, y el juego lo celebra («Salto de conejo · N cm»);
   - Pedalear a toques sube la cadencia y lo que rinde la bici, y el original lo usa: su máxima y su aceleración crecen con ella, y la
     bici acelera más que con el pedal de siempre;
   - Frenar rápido y con la palanca de lado derrapa: la cola se va;
   - Saltar sostenido rodando levanta la rueda (el caballito): el ciclista 3D se inclina hacia atrás, y Frenar la baja;
   - ⏸ → 🎮 Controles trae «Caídas en la bici», que se apaga y se prende y queda en el guardado. */

/* lo que corre en la página: el rumbo (de 24) con más calle libre y derecha desde donde estás, como planear() de fisica3d.mjs */
function rumboLibre({ Z, max = 180 }) {
  const E = ENCICLA3D, M3 = E.mundo, R = Game.mode.ride, k = PXM, S = R.stats_();
  const X0 = R.p.x / k, Z0 = Z - R.p.y / k, ocupa = (x, z) => !M3.armado(x, z) || R.blocked(x * k, (Z - z) * k, S.r);
  let mejor = { L: 0, dx: 0, dz: 1 };
  for (let i = 0; i < 24; i++) {
    const a = i / 24 * 2 * Math.PI, dx = Math.sin(a), dz = Math.cos(a);   // a: desde el norte hacia el este (x al este, z al norte)
    let L = 0, px = X0, pz = Z0;
    for (let d = 0.7; d <= max; d += 0.7) {
      const x = X0 + dx * d, z = Z0 + dz * d; if (ocupa(x, z)) break;
      if (Math.abs(M3.suelo(x, z) - M3.suelo(px, pz)) > 0.35 && !E.fisica.subible(px, pz, x, z, R.p.veh)) break;   // ni un talud
      L = d; px = x; pz = z;
    }
    if (L > mejor.L) mejor = { L: +L.toFixed(1), dx, dz };
  }
  return { ...mejor, rot: View.giro ? View.rot : 0, x: +X0.toFixed(1), z: +Z0.toFixed(1) };
}

/* lo que corre en la página: el registro de la prueba, cuadro a cuadro (lo más alto, lo más inclinado, lo que más rinde…) */
function registrar() {
  const B = ENCICLA3D.bici, J = ENCICLA3D.actores.jug, r = J.modelo.raiz, R = Game.mode.ride;
  if (window.__bici) window.__bici.vivo = false;
  const w = window.__bici = { vivo: true, y0: r.position.y, maxY: 0, maxModelo: 0, maxCab: 0, maxPitch: 0, maxDerrape: 0, maxYaw: 0, maxCad: 0, maxRinde: 0, maxRazon: 0, maxAcc: 0, maxKmh: 0, maxV: 0, aMax: 0, flotantes: [], cuadros: 0, hist: [] };
  const vistos = new Set();
  const f = () => {
    if (!w.vivo) return; requestAnimationFrame(f);
    const b = B.bici, m = B.medir(); if (!m) return; w.cuadros++;
    w.maxY = Math.max(w.maxY, b.y); w.maxModelo = Math.max(w.maxModelo, r.position.y - w.y0);
    w.maxCab = Math.max(w.maxCab, b.cab.arriba ? b.cab.ang : 0); w.maxPitch = Math.max(w.maxPitch, r.rotation.x);
    w.maxDerrape = Math.max(w.maxDerrape, Math.abs(b.derrape));
    /* la cola que se va: el giro del modelo contra el rumbo del juego (giroDe de actores.js) */
    const psi = Math.atan2(-Math.cos(R.p.a), -Math.sin(R.p.a)); let dy = Math.abs(r.rotation.y - psi) % (2 * Math.PI); if (dy > Math.PI) dy = 2 * Math.PI - dy;
    w.maxYaw = Math.max(w.maxYaw, dy);
    w.maxCad = Math.max(w.maxCad, b.cadencia); w.maxRinde = Math.max(w.maxRinde, b.rinde);
    w.maxRazon = Math.max(w.maxRazon, m.max / m.maxCrudo); w.maxAcc = Math.max(w.maxAcc, m.acc / m.accCrudo);
    if (m.kmh != null) w.maxKmh = Math.max(w.maxKmh, m.kmh); w.maxV = Math.max(w.maxV, m.v / m.maxCrudo);
    /* la aceleración de verdad (px/s² del juego), en ventanas de 0,2 s del reloj del juego, contra la de siempre */
    const t = Game.mode.t; w.hist.push([t, m.v]); while (w.hist.length > 2 && t - w.hist[1][0] >= 0.2) w.hist.shift();
    const h0 = w.hist[0]; if (t - h0[0] >= 0.2 && !Game.paused) w.aMax = Math.max(w.aMax, (m.v - h0[1]) / (t - h0[0]) / m.accCrudo);
    for (const fx of R.fx || []) if (fx.k === 't' && fx.txt && !vistos.has(fx)) { vistos.add(fx); w.flotantes.push(fx.txt); }
  };
  requestAnimationFrame(f);
  return { y0: w.y0 };
}

export async function probarBici({ p, ctx, ok, espera, foto, Z_NORTE, log = console.log }) {
  log('3c) La bici de mundo abierto: Pedalear, Saltar y Frenar');
  const cdp = await ctx.newCDPSession(p);
  /* los dedos: varios a la vez, como en un celular (el protocolo pide en cada evento todos los que siguen puestos) */
  const dedos = new Map();
  const enviar = type => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: [...dedos].map(([id, q]) => ({ x: q.x, y: q.y, id, radiusX: 6, radiusY: 6, force: 1 })) });
  const poner = (id, x, y) => { dedos.set(id, { x, y }); return enviar('touchStart'); };
  const mover = (id, x, y) => { dedos.set(id, { x, y }); return enviar('touchMove'); };
  const quitar = id => { dedos.delete(id); return enviar('touchEnd'); };
  const quitarTodos = async () => { if (dedos.size) { dedos.clear(); await enviar('touchEnd'); } };
  const estado = () => p.evaluate(() => { const R = Game.mode && Game.mode.ride; if (!R || !ENCICLA3D.bici) return null; return { v: +(R.p.v / PXM).toFixed(2), bells: R.stats.bells, pausa: !!Game.paused, ...ENCICLA3D.bici.estado(), medir: ENCICLA3D.bici.medir() }; });
  const reg = () => p.evaluate(() => { const w = window.__bici; if (!w) return null; const { hist, vivo, ...o } = w; for (const k in o) if (typeof o[k] === 'number') o[k] = +o[k].toFixed(3); return o; });
  const quieta = () => espera(() => Game.mode.ride.p.v / PXM < 0.4 && !ENCICLA3D.bici.bici.enAire && !ENCICLA3D.bici.bici.cayendo, null, 20000);
  /* del valle (x al este, z al norte) a la pantalla, con el giro de la cámara si lo hay (como fisica3d.mjs) */
  const aPantalla = (dx, dz, rot) => { let x = dx, y = -dz; if (rot) { const c = Math.cos(-rot), n = Math.sin(-rot); [x, y] = [x * c - y * n, x * n + y * c]; } return [x, y]; };
  const O = { x: 150, y: 560 };   // donde se pone el pulgar del joystick (como en fisica3d.mjs)

  try {
    const activa = await espera(() => ENCICLA3D.bici && ENCICLA3D.bici.estado().activa && document.body.classList.contains('b3d-on'), null, 20000);
    ok(activa, 'en la ciudad 3D, en la bici, la bici de mundo abierto manda y sus botones están a la vista');
    if (!activa) return;

    /* 1 · los botones */
    const bot = await p.evaluate(() => {
      const caja = document.getElementById('b3dBici'), vw = innerWidth, vh = innerHeight, r = {};
      const otros = [...document.querySelectorAll('#sGame button, #sGame [role=button], #sGame a, #hud .chip, #hud .ttl')]
        .filter(e => !caja.contains(e) && e.offsetParent && getComputedStyle(e).visibility !== 'hidden').map(e => ({ id: e.id || e.className || e.tagName, q: e.getBoundingClientRect() }));
      for (const b of caja.querySelectorAll('.b3d-b')) {
        const q = b.getBoundingClientRect(), cx = q.left + q.width / 2, cy = q.top + q.height / 2, en = document.elementFromPoint(cx, cy);
        const choca = otros.filter(o => o.q.width && o.q.height && o.q.left < q.right - 1 && o.q.right > q.left + 1 && o.q.top < q.bottom - 1 && o.q.bottom > q.top + 1).map(o => o.id);
        r[b.dataset.b] = { w: Math.round(q.width), h: Math.round(q.height), dentro: q.left >= 0 && q.top >= 0 && q.right <= vw && q.bottom <= vh, arriba: !!(en && en.closest('.b3d-b') === b), choca, cx: Math.round(cx), cy: Math.round(cy), texto: b.textContent.trim() };
      }
      return { r, lado: caja.dataset.lado, joystick: typeof Ctrl !== 'undefined' ? Ctrl.side() : null };
    });
    const bien = ['saltar', 'pedal', 'frenar'].every(k => { const b = bot.r[k]; return b && b.w >= 44 && b.h >= 44 && b.dentro && b.arriba && !b.choca.length; });
    ok(bien && bot.lado !== bot.joystick, 'Pedalear, Saltar y Frenar: de 44 px o más, enteros en la pantalla, sin tapar nada del juego ni quedar tapados, del lado contrario al joystick', bot);
    await foto('8-bici-botones');

    /* 2 · Espacio tocado: el timbre de siempre (no salta) */
    ok(await quieta(), 'la bici se queda quieta al soltar todo');
    const e0 = await estado(); await registrar.call(null);
    await p.evaluate(registrar);
    await p.keyboard.down('Space'); await p.keyboard.up('Space');
    const timbre = await espera(n => Game.mode.ride.stats.bells > n, e0.bells, 5000), e1 = await estado(), g1 = await reg();
    ok(timbre && e1.saltos === e0.saltos && g1.maxY === 0, 'Espacio tocado sigue siendo el timbre de siempre, y no salta', { timbres: [e0.bells, e1.bells], maxY: g1.maxY });

    /* 3 · el salto de conejo: Saltar sostenido hasta cargar, y soltar */
    await p.evaluate(registrar);
    const S = bot.r.saltar; await poner(2, S.cx, S.cy);
    const cargo = await espera(() => ENCICLA3D.bici.bici.carga >= 0.99, null, 5000);
    await quitar(2);
    const cayo = await espera(() => window.__bici.maxY > 0.05 && !ENCICLA3D.bici.bici.enAire, null, 6000);
    await espera(() => window.__bici.flotantes.some(t => /Salto de conejo/.test(t)), null, 3000);
    const e2 = await estado(), g2 = await reg(), esc = await p.evaluate(() => ENCICLA3D.actores.jug.modelo.raiz.scale.x);
    const conejo = g2.flotantes.find(t => /Salto de conejo/.test(t));
    ok(cargo && cayo && g2.maxY >= 0.4 && e2.alto >= 0.4 && e2.saltos === e1.saltos + 1 && !!conejo, 'Saltar sostenido hasta cargar: el salto de conejo de ' + Math.round(g2.maxY * 100) + ' cm, limpio, y el juego lo celebra', { maxY: g2.maxY, alto: e2.alto, saltos: [e1.saltos, e2.saltos], flotante: conejo || g2.flotantes });
    ok(g2.maxModelo >= 0.85 * g2.maxY * esc, 'el ciclista 3D sube con la bici (' + Math.round(g2.maxModelo * 100) + ' cm en el valle, a la escala del ciclista)', { maxModelo: g2.maxModelo, maxY: g2.maxY, escala: esc });

    /* 4 · la arrancada a toques: un pulgar en el joystick, hacia la calle más larga, y el otro tocando Pedalear unas 4 veces por segundo */
    const ru = await p.evaluate(rumboLibre, { Z: Z_NORTE });
    log('     rumbo para rodar: ' + JSON.stringify(ru));
    await p.evaluate(registrar);
    const [ux, uy] = aPantalla(ru.dx, ru.dz, ru.rot), P = bot.r.pedal, F = bot.r.frenar;
    await poner(1, O.x, O.y); await espera(() => Input.joy.on, null, 3000); await mover(1, O.x + ux * 14, O.y + uy * 14);
    const desde = await estado();
    for (let i = 0; i < 8; i++) {
      await poner(2, P.cx, P.cy); await p.waitForTimeout(70); await quitar(2); await p.waitForTimeout(170);
      const e = await p.evaluate(Z => { const R = Game.mode.ride; return { x: R.p.x / PXM, z: Z - R.p.y / PXM }; }, Z_NORTE);
      if (Math.hypot(e.x - ru.x, e.z - ru.z) > Math.max(12, ru.L - 30)) break;   // se acaba la calle: a frenar
    }
    const g4 = await reg(), e4 = await estado();
    ok(g4.maxCad >= 0.6 && g4.maxRinde >= 1.4, 'Pedalear a toques sube la cadencia y lo que rinde la bici (hasta ' + g4.maxRinde.toFixed(2) + ' veces el paseo)', { cadencia: g4.maxCad, rinde: g4.maxRinde, aliento: e4.aliento });
    ok(g4.maxRazon >= 1.35 && g4.maxAcc >= 1.5, 'el original lo usa: su máxima y su aceleración crecen con lo que rinde', { maxima: g4.maxRazon, aceleracion: g4.maxAcc });
    ok(g4.aMax >= 1.2, 'y la bici acelera más que con el pedal de siempre (' + g4.aMax.toFixed(2) + ' veces su aceleración)', { aMax: g4.aMax, v: g4.maxV, kmh: g4.maxKmh, rumbo: ru.L });

    /* 5 · el derrape: Frenar con la palanca de lado, rápido */
    await mover(1, O.x - uy * 30, O.y + ux * 30);   // el pulgar, de lado (90°)
    await poner(2, F.cx, F.cy);
    await quieta();
    await quitarTodos();
    const g5 = await reg(), e5 = await estado();
    ok(e5.derrapes >= 1 && g5.maxDerrape >= 0.1, 'Frenar rápido y con la palanca de lado derrapa: la cola se va (' + Math.round(g5.maxDerrape * 57.3) + '°)', { derrapes: e5.derrapes, derrape: g5.maxDerrape, giroDelModelo: g5.maxYaw, vAlFrenar: g4.maxV });

    /* 6 · el caballito: rodando, Saltar (Espacio) sostenido levanta la rueda; Pedalear sostenido la mantiene, y Frenar la baja */
    const ru2 = await p.evaluate(rumboLibre, { Z: Z_NORTE });
    log('     rumbo para el caballito: ' + JSON.stringify(ru2));
    await p.evaluate(registrar);
    const [wx, wy] = aPantalla(ru2.dx, ru2.dz, ru2.rot);
    await poner(1, O.x, O.y); await espera(() => Input.joy.on, null, 3000); await mover(1, O.x + wx * 22, O.y + wy * 22);
    const rueda = await espera(() => { const R = Game.mode.ride; return R.p.v >= 0.3 * ENCICLA3D.bici.medir().maxCrudo; }, null, 8000);
    await p.keyboard.down('Space');
    const arriba = await espera(() => ENCICLA3D.bici.bici.cab.arriba, null, 5000);
    await p.keyboard.up('Space');
    await poner(2, P.cx, P.cy);   // Pedalear sostenido
    await espera(() => !ENCICLA3D.bici.bici.cab.arriba || ENCICLA3D.bici.bici.cab.t >= 0.5, null, 4000);
    const g6 = await reg();
    await quitar(2); await poner(2, F.cx, F.cy);   // Frenar
    const bajo = await espera(() => !ENCICLA3D.bici.bici.cab.arriba, null, 4000);
    await quieta(); await quitarTodos();
    const e6 = await estado();
    ok(rueda && arriba && g6.maxCab >= 0.15, 'rodando, Saltar sostenido levanta la rueda de adelante: el caballito (' + Math.round(g6.maxCab * 57.3) + '°)', { rodando: rueda, arriba, cab: g6.maxCab, rumbo: ru2.L });
    ok(g6.maxPitch >= 0.15 && bajo && !e6.cayendo, 'el ciclista 3D se va hacia atrás con la rueda arriba, y Frenar la baja', { pitch: g6.maxPitch, bajo, caidas: e6.caidas });
    await foto('9-bici-caballito');

    /* 7 · las caídas: ⏸ → 🎮 Controles; se apagan y se prenden, y quedan en el guardado */
    await p.click('#bPause'); await p.waitForSelector('#pCtrl', { state: 'visible', timeout: 10000 });
    const escondidos = await espera(() => !document.body.classList.contains('b3d-on'), null, 3000);
    ok(escondidos, 'en la pausa los botones de la bici se esconden');
    await p.click('#pCtrl'); await p.waitForSelector('#b3dCaidas', { state: 'visible', timeout: 10000 });
    await p.click('#b3dCaidas [data-b3d="0"]');
    const apagadas = await espera(() => Save.data.settings.caidas3d === false && !ENCICLA3D.bici.estado().conCaidas && ENCICLA3D.bici.bici.caidas === false && !!document.querySelector('#b3dCaidas [data-b3d="0"].on'), null, 5000);
    const guardado = await p.evaluate(() => { try { const d = JSON.parse(localStorage.getItem('juegaencicla.v1')); return d && d.settings ? d.settings.caidas3d : undefined; } catch (e) { return 'error'; } });
    await p.click('#b3dCaidas [data-b3d="1"]');
    const prendidas = await espera(() => Save.data.settings.caidas3d === true && ENCICLA3D.bici.estado().conCaidas && !!document.querySelector('#b3dCaidas [data-b3d="1"].on'), null, 5000);
    ok(apagadas && guardado === false && prendidas, '⏸ → 🎮 Controles: «Caídas en la bici» se apaga y se prende, y queda en el guardado de siempre', { apagadas, guardado, prendidas });
    /* de vuelta al juego, como una persona: cerrar y ▶ Continuar */
    await p.click('#mClose');
    if (await p.$('#pGo')) await p.click('#pGo').catch(() => {});
    const sigue = await espera(() => !Game.paused && !(document.getElementById('modal') && document.getElementById('modal').offsetParent) && document.body.classList.contains('b3d-on'), null, 10000);
    ok(sigue, 'de vuelta al juego, los botones vuelven');
  } finally {
    await quitarTodos().catch(() => {});
    await p.evaluate(() => { if (window.__bici) window.__bici.vivo = false; }).catch(() => {});
    await cdp.detach().catch(() => {});
  }
}
