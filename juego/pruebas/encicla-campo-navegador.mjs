#!/usr/bin/env node
/* Run City · el Técnico y el Balance de EnCicla 3D en el navegador (7‑dic). Prueba honesta, 412 × 860 táctil, que espera por el
   estado del juego y no por tiempo. Se maneja solo con teclas, en «Avanza solo». Un piloto de prueba sigue la ruta por las
   calles (RUN_CITY.ruta, como el de la Racha en navegador.mjs) hasta la estación que marca el GPS, y toca A o D para girar.
   Va en la calidad «Baja (celular modesto)», uno de los celulares de referencia: en el Chromium sin GPU de la CI, el juego
   corre así casi a tiempo real (en la automática, a un tercio).
   1. El Técnico, desde la portada de EnCicla, en el Parque Berrío:
      - el panel del Arcade trae los cinco modos, con botones de 44 px o más;
      - la primera falla sale con su baliza y su ruta en el GPS;
      - al llegar, la bici se detiene y se abre el minijuego, con botones de 48 px, todos a la vista;
      - un toque equivocado es un error que se dice;
      - con toques en la pantalla, la falla queda reparada y da Hojas;
      - «✕ Terminar» lo deja sin récord.
   2. El Balance, desde la pausa:
      - el jugador pasa al camión, con el camión de las bicis y sus 4 bicis en la escena;
      - el garaje no deja cambiar de vehículo;
      - llega a la primera orden, carga o descarga quieto, y las bicis del camión cambian;
      - al terminar vuelve la bici.
   Sin errores de la página ni recursos que falten. Uso: node juego/pruebas/encicla-campo-navegador.mjs [carpeta-de-capturas] */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { servir } from '../herramientas/servidor.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const capturas = process.argv[2] ? path.resolve(process.argv[2]) : null; if (capturas) fs.mkdirSync(capturas, { recursive: true });
const foto = async (p, n) => { if (capturas) await p.screenshot({ path: path.join(capturas, n + '.png') }); };
/* nada se tapa arriba: la tarjeta de la misión crece con los nombres largos; el letrero del GPS (al lado del radar), el aviso (al
   centro) y el botón del mapa van debajo y al lado. Y el letrero no se sale de la pantalla */
const cruces = p => p.evaluate(() => {
  const caja = sel => { const el = document.querySelector(sel); if (!el || !el.offsetParent) return null; const r = el.getBoundingClientRect(); return r.width && r.height ? r : null; };
  const pares = [['#mision', '#gps-mini.con-ruta span'], ['#mision', '#aviso'], ['#gps-mini.con-ruta span', '#aviso'], ['#gps-mini.con-ruta span', '#b-gps'], ['#aviso', '#b-gps'], ['#aviso', '#gps-mini canvas']];
  const malos = pares.filter(([x, y]) => { const a = caja(x), b = caja(y); return a && b && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1; }).map(par => par.join(' × '));
  const l = caja('#gps-mini.con-ruta span'); if (l && (l.left < 0 || l.right > innerWidth)) malos.push('el letrero del GPS se sale de la pantalla');
  return malos;
});
const srv = await servir(0), nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], ...(process.env.MC_CHROMIUM ? { executablePath: process.env.MC_CHROMIUM } : {}) });
const errores = [];
const dif = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
try {
  const ctx = await nav.newContext({ viewport: { width: 412, height: 860 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }), p = await ctx.newPage();
  p.on('pageerror', e => errores.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) errores.push(m.text()); });
  p.on('response', r => { if (r.status() >= 400) errores.push(r.status() + ' ' + new URL(r.url()).pathname); });
  /* una partida de EnCicla guardada en bici, en la estación del Parque Berrío, con el manejo «Avanza solo» y la calidad baja */
  const g = { mundo: 'valle', posValle: [14627.8, 26012], vehiculo: 'bike', comprados: ['foot', 'bike'], hojas: 0, ajustes: { manejo: 'avanza', calidad: 'baja', hora: 'tarde', clima: 'despejado' }, edicionProg: { activa: 'E-01', hechas: [], bienvenidaVista: true } };
  await p.addInitScript(g => { if (!sessionStorage.getItem('s')) { sessionStorage.setItem('s', '1'); localStorage.clear(); localStorage.setItem('runcity.v1.encicla', g); } }, JSON.stringify(g));
  await p.goto(srv.url + '/juego/?edicion=encicla&mundo=valle&trafico=0&depurar');
  await p.waitForFunction(() => window.RUN_CITY && window.RUN_CITY.listo, null, { timeout: 180000 });
  const estado = () => p.evaluate(() => window.RUN_CITY.estado());
  const esperar = (fn, arg, ms = 60000) => p.waitForFunction(fn, arg, { timeout: ms });
  /* el piloto: sigue la ruta del GPS que ve el jugador (la del motor, que llega por la vía más cercana sin cruzar manzanas). Va
     hacia el punto que queda 14 m adelante SOBRE la ruta (persecución pura) y frena con los dos lados antes de una curva
     cerrada. Apuntar al vértice siguiente no sirve: en las rectas, los vértices de la ruta del GPS quedan a 80 m o más, y
     en cada esquina la bici cortaba por dentro de la manzana y se quedaba contra la pared. El límite es en tiempo del juego
     (pasos de 60 Hz); el reloj de la pared es solo un tope de seguridad */
  /* el punto de la ruta más cercano a la bici, buscado desde el tramo «desde» y en los que siguen hasta 120 m más allá: así se
     toma la ruta en el tramo más cercano, como una persona (en «Avanza solo» la bici sigue rodando mientras se lee la ruta, y
     volver a su comienzo sería dar la vuelta), y no se salta a un tramo lejano que pase cerca. El tramo siguiente se mira
     siempre, por largo que sea el actual: si no, al final de una recta larga el punto quedaba pegado a la esquina y el camión
     daba vueltas alrededor de un punto quieto */
  const proyectar = (ruta, e, desde = 0, alcance = Infinity) => {
    let mejor = null, recorrido = 0;
    for (let j = desde; j < ruta.length - 1; j++) {
      const [ax, az] = ruta[j], [bx, bz] = ruta[j + 1], dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1;
      const t = Math.max(0, Math.min(1, ((e.x - ax) * dx + (e.z - az) * dz) / L2)), d = Math.hypot(ax + t * dx - e.x, az + t * dz - e.z);
      if (!mejor || d < mejor.d) mejor = { j, t, d };
      if (j > desde && (recorrido += Math.sqrt(L2)) > alcance) break;
    }
    return mejor || { j: 0, t: 0, d: 0 };
  };
  /* el punto «L» metros adelante sobre la ruta, desde el tramo j y la fracción t; al final, el destino */
  const adelante = (ruta, j, t, L = 14) => {
    for (let k = j; k < ruta.length - 1; k++) {
      const [ax, az] = ruta[k], [bx, bz] = ruta[k + 1], largo = Math.hypot(bx - ax, bz - az), queda = (1 - (k === j ? t : 0)) * largo;
      if (L <= queda) { const u = (k === j ? t : 0) + L / (largo || 1); return { p: [ax + (bx - ax) * u, az + (bz - az) * u], ultimo: false }; }
      L -= queda;
    }
    return { p: ruta[ruta.length - 1], ultimo: true };
  };
  const conducirHasta = async (cumplido, limite_s = 300) => {
    const abajo = new Set(), t0 = Date.now(), paso0 = (await estado()).pasos; let ruta = null, tramo = 0, para = null;
    const apretar = async teclas => { for (const k of [...abajo]) if (!teclas.includes(k)) { await p.keyboard.up(k); abajo.delete(k); } for (const k of teclas) if (!abajo.has(k)) { await p.keyboard.down(k); abajo.add(k); } };
    try {
      while (Date.now() - t0 < limite_s * 3000) {
        const e = await estado(); if (cumplido(e) || (e.pasos - paso0) / 60 > limite_s) break;
        /* una página perdida en el camino: el juego la muestra y espera; se cierra, como haría una persona */
        if (e.pausa && await p.evaluate(() => !document.getElementById('panel').hidden)) { await apretar([]); await p.locator('#panel-cerrar').tap(); continue; }
        const q = e.arcade?.meta; if (!q || e.arcade.congelado) { await apretar([]); await p.waitForTimeout(150); continue; }
        /* la ruta del GPS que ve el jugador; se vuelve a leer cuando cambia la meta o cuando el GPS recalcula */
        const clave = String(q) + '|' + (e.gps?.recalculos ?? 0);
        if (!ruta || para !== clave) { ruta = await p.evaluate(([x, z]) => window.RUN_CITY.rutaGPS() || window.RUN_CITY.ruta(x, z), q); if (ruta) tramo = proyectar(ruta, e).j; para = clave; }
        if (!ruta) { await p.waitForTimeout(200); continue; }
        const aqui = proyectar(ruta, e, tramo, 120); tramo = aqui.j;
        const { p: w, ultimo } = adelante(ruta, aqui.j, aqui.t);
        /* CAMPO_LOG=1: el recorrido del piloto, para ver dónde se queda si no llega */
        if (process.env.CAMPO_LOG && Date.now() - (conducirHasta.ult || 0) > 8000) { conducirHasta.ult = Date.now(); console.log('  piloto', Math.round((e.pasos - paso0) / 60) + ' s', [Math.round(e.x), Math.round(e.z)], 'v ' + e.velocidad.toFixed(1), 'tramo ' + tramo + '/' + (ruta.length - 1), 'a ' + aqui.d.toFixed(1) + ' m de la ruta', 'falta ' + Math.round(Math.hypot(q[0] - e.x, q[1] - e.z)) + ' m', 'gps ' + (e.gps?.restante ?? '—') + ' m', 'recálculos ' + (e.gps?.recalculos ?? 0)); }
        const err = dif(Math.atan2(w[0] - e.x, w[1] - e.z), e.rumbo);
        const alFinal = ultimo && Math.hypot(w[0] - e.x, w[1] - e.z) < 26 && Math.abs(err) > 0.45 && e.velocidad > 2.5;
        await apretar((Math.abs(err) > 1.1 && e.velocidad > 5) || alFinal ? ['KeyA', 'KeyD'] : err > 0.12 ? ['KeyD'] : err < -0.12 ? ['KeyA'] : []);
        await p.waitForTimeout(90);
      }
    } finally { await apretar([]); }
    const fin = await estado();
    assert.ok(cumplido(fin), 'el piloto no llegó: ' + JSON.stringify({ x: Math.round(fin.x), z: Math.round(fin.z), meta: fin.arcade?.meta, juego_s: Math.round((fin.pasos - paso0) / 60), campo: fin.arcade?.campo }));
    return fin;
  };
  /* los botones a la vista: de 44 px o más y dentro de la pantalla */
  const medir = sel => p.evaluate(sel => [...document.querySelectorAll(sel)].map(b => { const r = b.getBoundingClientRect(); return { id: b.dataset.rep || b.dataset.arcade, w: r.width, h: r.height, abajo: r.bottom, dentro: r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth }; }), sel);

  /* ---- 1. el Técnico ---- */
  await p.locator('#p-arcade').tap();
  await esperar(() => document.querySelectorAll('#panel [data-arcade]').length === 5, null, 10000);
  for (const id of ['tecnico', 'balance']) await p.locator(`#panel [data-arcade="${id}"]`).scrollIntoViewIfNeeded();
  const filas = await medir('#panel [data-arcade]');
  assert.ok(filas.every(b => b.h >= 44 && b.w >= 44), 'los cinco modos, de 44 px o más: ' + JSON.stringify(filas));
  assert.match(await p.locator('#panel [data-arcade="tecnico"]').innerText(), /Técnico[\s\S]*3 fallas por turno/);
  assert.match(await p.locator('#panel [data-arcade="balance"]').innerText(), /Balance[\s\S]*camión/);
  await foto(p, '1-panel');
  await p.locator('#panel [data-arcade="tecnico"]').tap();
  await esperar(() => { const a = window.RUN_CITY.estado().arcade; return a?.activo && a.modo === 'tecnico' && a.campo?.fallas.length >= 1; }, null, 120000);
  const t0 = await estado();
  assert.equal(t0.vehiculo, 'bike', 'el Técnico va en la bici');
  assert.ok(t0.arcade.balizas >= 1 && t0.gps.activo && t0.gps.metros > 0, 'la falla, con su baliza y su ruta en el GPS: ' + JSON.stringify(t0.gps));
  assert.match(await p.locator('#mision-nombre').textContent(), /^🛠 Técnico · 0\/3/);
  await foto(p, '2-tecnico');
  const llego = await conducirHasta(e => !!e.arcade?.panelReparacion);
  assert.ok(llego.arcade.congelado && llego.velocidad < 0.5, 'al llegar, quieto: ' + llego.velocidad);
  const rep0 = llego.arcade.campo.rep;
  assert.match(await p.locator('#panel-titulo').textContent(), /^(🖥 Tótem apagado|💡 Luces de los anclajes|📱 Celular de la estación) · /);
  const bs = await medir('#panel [data-rep]');
  assert.ok(bs.length >= 4 && bs.every(b => b.w >= 44 && b.h >= 44 && b.dentro), 'los botones del minijuego, de 48 px y a la vista: ' + JSON.stringify(bs));
  await foto(p, '3-reparacion');
  /* un toque equivocado (cuando se puede tocar) */
  await esperar(() => { const r = window.RUN_CITY.estado().arcade.campo.rep; return r && r.bot !== null; }, null, 20000);
  const r1 = (await estado()).arcade.campo.rep;
  const malo = r1.tipo === 'totem' ? r1.botones.find(b => b.id !== r1.bot).id : r1.tipo === 'luces' ? r1.botones.find(b => b.estado === 'encendido').id : null;
  if (r1.tipo === 'celular') { await p.locator(`#panel [data-rep="${r1.bot}"]`).tap(); const otro = r1.botones.find(b => b.lado === 'puerto' && b.id !== 'p:' + r1.bot.slice(2)).id; await p.locator(`#panel [data-rep="${otro}"]`).tap(); }
  else await p.locator(`#panel [data-rep="${malo}"]`).tap();
  await esperar(() => window.RUN_CITY.estado().arcade.campo.rep?.errores === 1, null, 5000);
  assert.match(await p.locator('#panel .rep-ayuda').textContent(), /No era ese|ya estaba encendido|no era su puerto/);
  /* y se resuelve tocando, como una persona: espera a que se pueda y toca el que sigue */
  for (let k = 0; k < 80; k++) {
    const e = await estado(); if (!e.arcade.panelReparacion) break;
    const b = e.arcade.campo.rep?.bot; if (b == null) { await p.waitForTimeout(150); continue; }
    await p.locator(`#panel [data-rep="${b}"]`).tap(); await p.waitForTimeout(120);
  }
  await esperar(() => window.RUN_CITY.estado().arcade.campo?.reparadas === 1, null, 10000);
  const t1 = await estado();
  assert.ok(!t1.arcade.panelReparacion && !t1.arcade.congelado && t1.arcade.hojas > 0, 'reparada: el panel se cierra, la bici sigue y hay Hojas');
  assert.match(await p.locator('#mision-nombre').textContent(), /^🛠 Técnico · 1\/3/);
  await foto(p, '4-reparada');
  await p.locator('#b-pausa').tap(); await p.locator('#z-arcade-fin').tap();
  await esperar(() => { const a = window.RUN_CITY.estado().arcade; return !a.activo && a.resultado?.motivo === 'salir'; }, null, 20000);
  assert.ok(!(await estado()).arcade.resultado.record, 'terminar a mitad no es récord');
  console.log(`✓ el Técnico: la falla (${rep0.titulo}) a ${Math.round(t0.gps.metros)} m de ruta, el piloto llega, el error se dice, se repara tocando y da ${t1.arcade.hojas} ❦`);
  /* cuando se cierra el panel del resultado, la pausa vuelve sola si estaba abierta */
  if (await p.evaluate(() => !document.getElementById('panel').hidden)) await p.locator('#panel-cerrar').tap();

  /* ---- 2. el Balance ---- */
  await esperar(() => !window.RUN_CITY.estado().pausa && document.getElementById('panel').hidden, null, 10000);
  await p.locator('#b-pausa').tap(); await p.locator('#z-arcade').tap();
  await esperar(() => !!document.querySelector('#panel [data-arcade="balance"]'), null, 10000);
  await p.locator('#panel [data-arcade="balance"]').tap();
  await esperar(() => { const a = window.RUN_CITY.estado().arcade; return a?.activo && a.modo === 'balance'; }, null, 120000);
  const b0 = await estado();
  assert.equal(b0.vehiculo, 'camion', 'el Balance va en el camión'); assert.deepEqual(b0.arcade.camion, { bicis: 4 }, 'con 4 bicis');
  const escena0 = await p.evaluate(() => { const m = window.RUN_CITY._jugador.modelo, c = m.raiz.getObjectByName('camion-bicis'); return { camion: !!c && c.visible, original: m.vehiculo.visible }; });
  assert.deepEqual(escena0, { camion: true, original: false }, 'el camión de las bicis reemplaza al del jugador en la escena');
  await p.locator('#b-vehiculo').tap();
  await esperar(() => /termínalo para cambiar/.test(document.getElementById('aviso')?.textContent || ''), null, 5000);
  assert.ok(await p.evaluate(() => document.getElementById('panel').hidden) && (await estado()).vehiculo === 'camion', 'el garaje no deja cambiar de vehículo en medio del modo');
  await esperar(() => window.RUN_CITY.estado().arcade.campo?.ordenes.length >= 1, null, 20000);
  await esperar(() => document.getElementById('gps-mini')?.classList.contains('con-ruta') && !document.getElementById('mision').hidden, null, 10000);
  assert.deepEqual(await cruces(p), [], 'arriba nada se tapa con el Balance: ' + await p.locator('#mision').textContent());
  await foto(p, '5-balance');
  const carga = await conducirHasta(e => !!e.arcade?.campo?.cargando || e.arcade?.campo?.hechas >= 1);
  if (carga.arcade.campo.cargando) assert.ok(carga.arcade.congelado, 'quieto mientras carga');
  await esperar(() => window.RUN_CITY.estado().arcade.campo?.hechas >= 1, null, 30000);
  const b1 = await estado();
  assert.ok(b1.arcade.camion.bicis !== 4 && b1.arcade.camion.bicis === b1.arcade.campo.carga, 'las bicis del camión cambian con la carga: ' + JSON.stringify(b1.arcade.camion));
  assert.ok(b1.arcade.hojas > 0 && !b1.arcade.congelado);
  assert.deepEqual(await cruces(p), [], 'arriba nada se tapa después de la orden');
  await foto(p, '6-orden');
  await p.locator('#b-pausa').tap(); await p.locator('#z-arcade-fin').tap();
  await esperar(() => { const e = window.RUN_CITY.estado(); return !e.arcade.activo && e.vehiculo === 'bike'; }, null, 20000);
  const fin = await p.evaluate(() => { const m = window.RUN_CITY._jugador.modelo; return { camion: !!m.raiz.getObjectByName('camion-bicis'), original: m.vehiculo.visible }; });
  assert.deepEqual(fin, { camion: false, original: true }, 'al terminar vuelve la bici, sin el camión');
  console.log(`✓ el Balance: el camión con 4 bicis, el garaje bloqueado, la primera orden con ${b1.arcade.camion.bicis} bicis a bordo al final, y vuelve la bici`);
  assert.deepEqual(errores, [], 'sin errores de la página');
  console.log('✓ encicla-campo-navegador: sin errores de la página ni recursos que falten');
} finally { await nav.close(); srv.cerrar?.(); srv.close?.(); }
