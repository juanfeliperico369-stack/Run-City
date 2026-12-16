#!/usr/bin/env node
/* Run City · la lancha, la avioneta y el parapente, honestos (relevo del 5‑dic, tarea 2 de Claude B), en Orbe II a 412 × 860.
   Sin teletransportes del código: la partida empieza donde empieza el juego, se llega con el mapa («🚀 Ir aquí», que es del
   jugador), se camina con las teclas en «Avanza solo» (A y D giran, S frena; el piloto de juego/pruebas/piloto.mjs) y se
   espera por estado:
   1. la lancha: el mapa lleva a la «Playa de Punta Sal»; se camina al mar hasta nadar; 🚤 sube a una lancha, que navega mar
      adentro con las teclas mucho más rápido que nadando, a flote y sin salir del agua; 🚶 baja al agua otra vez;
   2. la avioneta: el mapa lleva a la «Terminal del Aeropuerto de Orbe»; se camina por su frente hasta que ✈ la ofrece;
      sostener la barra (saltar) la sube más de 14 m gastando combustible;
   3. el parapente: 🚶 en el aire abre el parapente, que baja despacio hasta aterrizar sin golpe.
   Uso: node juego/pruebas/agua-y-aire.mjs [carpeta-de-capturas] */
import assert from 'node:assert/strict';
import path from 'node:path';
import { createRequire } from 'node:module';
import { servir } from '../herramientas/servidor.mjs';
import { conducir } from './piloto.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const capturas = process.argv[2] || null;
const GUARDADO = { prologoVisto: true, mundo: 'orbe-ii', vehiculo: 'foot', comprados: ['foot'], ajustes: { manejo: 'avanza', hora: 'dia', clima: 'despejado' } };
/* los lugares de la lista del mapa, por su nombre (mundo/orbe/expansion-v2/ciudad: la playa de K3, en la costa oriental, y
   la terminal de F3, con su fachada oeste en x = 2560 y la puerta de los vuelos en [2595, 880], a 55 m) */
const PLAYA = 'Playa de Punta Sal', TERMINAL = 'Terminal del Aeropuerto de Orbe', FRENTE = [[2546, 846], [2546, 890]];

const srv = await servir(0), nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], ...(process.env.MC_CHROMIUM ? { executablePath: process.env.MC_CHROMIUM } : {}) });
const errores = [];
try {
  const ctx = await nav.newContext({ viewport: { width: 412, height: 860 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }), p = await ctx.newPage();
  p.on('pageerror', e => errores.push(String(e)));
  p.on('console', m => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) errores.push(m.text().slice(0, 300)); });
  await p.addInitScript(g => { if (!sessionStorage.getItem('s')) { sessionStorage.setItem('s', '1'); localStorage.clear(); localStorage.setItem('runcity.v1.orbe-ii', g); } }, JSON.stringify(GUARDADO));
  await p.goto(srv.url + '/juego/?mundo=orbe-ii&depurar');
  await p.waitForFunction(() => window.RUN_CITY?.listo, null, { timeout: 180000 });
  await p.locator('#p-jugar').tap();
  await p.waitForFunction(() => { const e = window.RUN_CITY.estado(); return !e.portada && !e.pausa && e.sectores.length > 3; }, null, { timeout: 180000 });
  const E = () => p.evaluate(() => window.RUN_CITY.estado());
  const foto = async n => { if (capturas) await p.screenshot({ path: path.join(capturas, n + '.png') }); };
  const cerrarPaneles = async () => { if (await p.locator('#panel-cerrar').isVisible()) await p.locator('#panel-cerrar').tap(); else await p.waitForTimeout(150); };
  const oferta = q => p.waitForFunction(q => { const b = document.getElementById('b-bajarse'); return !!b && !b.hidden && b.dataset.oferta === q; }, q, { timeout: 30000 });
  const sobreSuelo = () => p.evaluate(() => { const J = window.RUN_CITY._jugador, M = window.RUN_CITY._mundo; return { alto: J.e.y - M.superficie(J.e.x, J.e.z, J.e.y, false).h, comb: J.combustible }; });
  /* el mapa: el lugar se elige en la lista y «🚀 Ir aquí» lleva a la calle más cercana, su frente (el toque en el mapa va al punto
     mismo), mientras el juego lo carga */
  const irConElMapa = async lugar => {
    await p.locator('#b-gps').tap();
    await p.waitForFunction(v => [...document.querySelectorAll('#gps-lugar option')].some(o => o.textContent === v), lugar, { timeout: 90000 });
    await p.locator('#gps-lugar').selectOption({ label: lugar });
    await p.waitForFunction(() => { const b = document.getElementById('gps-saltar'); return !!b && !b.disabled && !!window.RUN_CITY.estado().gps.punto; }, null, { timeout: 10000 });
    const punto = (await E()).gps.punto;
    await p.locator('#gps-saltar').tap();
    await p.waitForFunction(d => { const e = window.RUN_CITY.estado(); return !e.pausa && document.getElementById('carga').hidden && Math.hypot(e.x - d[0], e.z - d[1]) < 300; }, punto, { timeout: 120000 });
    return punto;
  };
  const inicio = await E();

  /* 1. la lancha: a la playa con el mapa y al mar caminando */
  await irConElMapa(PLAYA);
  const agua = await p.evaluate(() => {
    const M = window.RUN_CITY._mundo, e = window.RUN_CITY.estado(), mar = (x, z) => M.agua(x, z) && !M.superficie(x, z, 0).puente;
    let m = null;
    for (let a = 0; a < 72; a++) {
      const t = a / 72 * 2 * Math.PI, dx = Math.sin(t), dz = Math.cos(t);
      for (let d = 3; d <= 360; d += 3) if (mar(e.x + dx * d, e.z + dz * d)) { if (!m || d < m.d) m = { d, dx, dz }; break; }
    }
    if (!m) return null;
    /* hasta dónde sigue el mar en esa dirección: para navegar sin tocar la orilla */
    let lejos = m.d; while (lejos < m.d + 160 && mar(e.x + m.dx * (lejos + 4), e.z + m.dz * (lejos + 4))) lejos += 4;
    return { ...m, desde: [e.x, e.z], lejos };
  });
  assert.ok(agua, 'hay mar a menos de 360 m de la playa');
  assert.ok(agua.lejos - agua.d >= 60, 'frente a la playa hay al menos 60 m de mar: ' + JSON.stringify(agua));
  const enLinea = d => [agua.desde[0] + agua.dx * d, agua.desde[1] + agua.dz * d];
  await conducir(p, cerrarPaneles, enLinea(agua.d + 8), 5, [agua.desde, enLinea(agua.d + 8)], 90000);
  await oferta('lancha');
  assert.equal((await E()).nadando, true, 'en el mar se nada');
  await p.locator('#b-bajarse').tap();
  await p.waitForFunction(() => window.RUN_CITY.estado().lancha === true, null, { timeout: 15000 });
  await foto('1-lancha');
  /* mar adentro con las teclas */
  const salida = await E(), meta = enLinea(Math.min(agua.lejos - 12, agua.d + 90));
  const travesia = await conducir(p, cerrarPaneles, meta, 10, [[salida.x, salida.z], meta], 60000);
  const mar = await p.evaluate(() => { const M = window.RUN_CITY._mundo, e = window.RUN_CITY.estado(); return { lancha: e.lancha, acuatico: e.acuatico, x: e.x, z: e.z, flota: e.y - M.nivelAgua(e.x, e.z) }; });
  assert.equal(mar.lancha, true, 'la lancha sigue en el agua');
  assert.ok(travesia.vmax > 6, `la lancha va mucho más rápido que nadando (máx. ${travesia.vmax} m/s; nadando, 2,4)`);
  assert.ok(Math.abs(mar.flota) < 0.8, `la lancha va a flote (${mar.flota.toFixed(2)} m sobre el agua)`);
  const recorrido = Math.round(Math.hypot(mar.x - salida.x, mar.z - salida.z));
  assert.ok(recorrido > 25, 'la lancha avanzó mar adentro: ' + recorrido + ' m');
  /* 🚶 baja al agua */
  await oferta('bajarse');
  await p.locator('#b-bajarse').tap();
  await p.waitForFunction(() => { const e = window.RUN_CITY.estado(); return !e.lancha && e.nadando; }, null, { timeout: 15000 });

  /* 2. la avioneta: a la terminal con el mapa y por su frente caminando hasta que ✈ la ofrece */
  const puntoTerminal = await irConElMapa(TERMINAL);
  const llegada = await E();
  /* (15‑dic) un lugar de la lista deja en la calle más cercana, su frente, fuera del alcance de los vuelos, y no dentro o detrás del
     edificio (el toque en el mapa sí va al punto mismo, ruta1.mjs); desde ahí se camina hasta que ✈ la ofrece */
  const pisaLlegada = await p.evaluate(() => { const e = window.RUN_CITY.estado(); return window.RUN_CITY._mundo.sueloEn(e.x, e.z).tipo; });
  assert.ok(pisaLlegada !== 'edificio' && Math.hypot(llegada.x - puntoTerminal[0], llegada.z - puntoTerminal[1]) < 300 && Math.hypot(llegada.x - 2595, llegada.z - 880) > 55,
    'el mapa deja en la calle del frente, fuera del alcance de los vuelos: ' + JSON.stringify({ llegada: [Math.round(llegada.x), Math.round(llegada.z)], punto: puntoTerminal, pisaLlegada }));
  await conducir(p, cerrarPaneles, FRENTE[1], 6, [[llegada.x, llegada.z], ...FRENTE], 90000);
  await p.keyboard.down('KeyS');   /* S frena: el jugador se queda frente a la terminal */
  await oferta('avioneta');
  await p.locator('#b-bajarse').tap();
  await p.waitForFunction(() => window.RUN_CITY.estado().avioneta === true, null, { timeout: 15000 });
  await p.keyboard.up('KeyS');
  await p.keyboard.down('Space');
  await p.waitForFunction(() => { const J = window.RUN_CITY._jugador, M = window.RUN_CITY._mundo; return J.e.y - M.superficie(J.e.x, J.e.z, J.e.y, false).h > 14; }, null, { timeout: 60000 });
  const vuelo = await sobreSuelo();
  assert.ok(vuelo.comb < 12, 'la avioneta gasta combustible al subir');
  await foto('2-avioneta');

  /* 3. el parapente: 🚶 en el aire, y baja despacio hasta aterrizar.
     (5‑dic) El salto caía donde fuera, y la prueba fallaba a ratos:
     - el rumbo del despegue cambia de una corrida a otra (hasta 45°, según cómo llega el piloto a la terminal);
     - mientras se tomaba la foto, la avioneta seguía subiendo, y el ala planea unos 6 m por cada metro de altura.
     Así, en la CI del #121 se saltó encima del techo de la terminal, a menos de 8 m, y el parapente no se abrió
     (aparcar.js, alternar()). En otras corridas el ala fue hacia la torre de control y la rozó a más de 8,5 m/s, que cuenta
     como golpe (jugador.js).
     Ahora la avioneta vira al este con D o A, como el piloto, hacia el llano entre la terminal y el mar. Sostiene saltar solo
     por debajo de 25 m. Se salta cuando hay más de 10 m libres debajo, con los techos, y el camino del ala está despejado hasta
     donde puede llegar: sin agua y sin edificios a la altura de la bajada. Esa altura se toma más baja que la real (1 m por
     cada 4) y se revisa con el resolver() del choque del juego */
  const paraSaltar = () => p.evaluate(() => {
    const J = window.RUN_CITY._jugador, M = window.RUN_CITY._mundo, { x, z, y, rumbo } = J.e, alto = y - M.superficie(x, z, Infinity, false).h;
    let libre = y - M.superficie(x, z, y).h > 10;
    for (let d = 2; libre && d <= alto / 0.15 + 15; d += 2) {
      const px = x + Math.sin(rumbo) * d, pz = z + Math.cos(rumbo) * d, h = Math.max(M.superficie(px, pz, Infinity, false).h + 0.5, y - d / 4 - 1);
      const [rx, rz] = M.resolver(px, pz, 1.5, h);
      if (M.agua(px, pz) || rx !== px || rz !== pz) libre = false;
    }
    return { libre, alto: +alto.toFixed(1), rumbo: +rumbo.toFixed(2), x: Math.round(x), z: Math.round(z) };
  });
  const teclas = new Set(['Space']), ESTE = Math.PI / 2, t0 = Date.now();
  const apretar = async q => { for (const k of [...teclas]) if (!q.includes(k)) { await p.keyboard.up(k); teclas.delete(k); } for (const k of q) if (!teclas.has(k)) { await p.keyboard.down(k); teclas.add(k); } };
  let salto;
  for (;;) {
    salto = await paraSaltar(); const err = Math.atan2(Math.sin(ESTE - salto.rumbo), Math.cos(ESTE - salto.rumbo));
    if (salto.libre && Math.abs(err) < 0.15) break;
    assert.ok(Date.now() - t0 < 60000, 'la avioneta no encontró dónde saltar: ' + JSON.stringify(salto));
    await apretar([...(salto.alto < 25 ? ['Space'] : []), ...(err > 0.08 ? ['KeyD'] : err < -0.08 ? ['KeyA'] : [])]);
    await p.waitForTimeout(90);
  }
  await apretar([]);
  await p.locator('#b-bajarse').tap();
  await p.waitForFunction(() => window.RUN_CITY.estado().parapente === true, null, { timeout: 15000 });
  await foto('3-parapente');
  const bajada = await p.evaluate(() => new Promise(ok => {
    const J = window.RUN_CITY._jugador, t0 = performance.now(); let peor = 0, golpe = 0;
    const mirar = () => {
      if (J.parapente) peor = Math.min(peor, J.e.vy);
      golpe = Math.max(golpe, J.e.caida || 0);
      if (J.e.enSuelo || performance.now() - t0 > 120000) { ok({ peor, golpe, suelo: J.e.enSuelo }); return; }
      requestAnimationFrame(mirar);
    };
    mirar();
  }));
  assert.ok(bajada.suelo, 'el parapente aterriza');
  assert.ok(bajada.peor >= -1.8, `el parapente baja despacio (la caída más rápida: ${bajada.peor.toFixed(2)} m/s)`);
  await p.waitForFunction(() => { const e = window.RUN_CITY.estado(); return e.enSuelo && !e.parapente; }, null, { timeout: 15000 });
  assert.ok(bajada.golpe < 0.5, 'aterriza sin golpe');
  assert.deepEqual(errores, [], 'sin errores en la página');
  await ctx.close();
  console.log(`✓ el agua y el aire, honestos en Orbe II: desde el Kilómetro Cero (${Math.round(inicio.x)}, ${Math.round(inicio.z)}), el mapa a Punta Sal, al mar caminando y la ${mar.acuatico} ${recorrido} m mar adentro (máx. ${travesia.vmax} m/s, a flote); el mapa a la terminal, por su frente caminando, la avioneta sube ${vuelo.alto.toFixed(1)} m (combustible ${vuelo.comb.toFixed(1)} s), vira al este y en (${salto.x}, ${salto.z}), a ${salto.alto} m del suelo, el parapente baja despacio (${bajada.peor.toFixed(2)} m/s) hasta aterrizar; sin errores`);
} finally { await nav.close(); await srv.cerrar(); }
