#!/usr/bin/env node
/* Run City · la ruta 1 del reparto del 30‑nov (lo que bloqueaba jugar), en el navegador: 412 × 860 táctil, toques reales y
   esperas por estado.
   1. Las calles no tragan: en cada vía a nivel cargada (Orbe II y el valle), el suelo que pisa el jugador no queda por debajo
      de la vía dibujada (las subidas, las bajadas y las playas, donde la rasante pasa por encima del relieve).
   2. Bajarse y subirse: en la bici, «🚶» la deja estacionada en el mundo y en el guardado y el repartidor sigue a pie; junto
      a ella, «🚲» lo vuelve a subir.
   3. La libertad desde el principio: sin el prólogo, el mapa abre al instante, + lo acerca, arrastrar lo mueve y un toque marca;
      «🚀 Ir aquí» deja al repartidor en el punto mismo que se tocó (14‑dic); en la pestaña del valle, un toque marca dónde llegar y «✈ En avión»
      muestra el viaje y llega a la calle más cercana de ese punto.
   Uso: node juego/pruebas/ruta1.mjs */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { servir } from '../herramientas/servidor.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const srv = await servir(0), nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], ...(process.env.MC_CHROMIUM ? { executablePath: process.env.MC_CHROMIUM } : {}) });
const ctx = await nav.newContext({ viewport: { width: 412, height: 860 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }), p = await ctx.newPage();
const errores = []; p.on('pageerror', e => errores.push(String(e))); p.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) errores.push(r.status() + ' ' + new URL(r.url()).pathname); });
const CLAVE = 'runcity.v1.orbe-ii';
await p.addInitScript(k => { if (!sessionStorage.getItem('s')) { sessionStorage.setItem('s', '1'); localStorage.clear(); localStorage.setItem(k, JSON.stringify({ prologoVisto: false, vehiculo: 'bike', comprados: ['foot', 'bike'], mundo: 'orbe-ii' })); } }, CLAVE);
const E = () => p.evaluate(() => window.RUN_CITY.estado());
const listo = async () => {
  await p.waitForFunction(() => window.RUN_CITY && window.RUN_CITY.listo, null, { timeout: 180000 }); await p.locator('#p-jugar').tap();
  await p.waitForFunction(() => { const e = window.RUN_CITY.estado(); return !e.portada && !e.pausa && e.sectores.length > 0; }, null, { timeout: 180000 });
};
/* el suelo bajo cada vía a nivel de los sectores cargados: nunca por debajo de la vía dibujada */
/* la vía dibujada es la rasante de alturasTramo: con la cota de cada punto (tramos[].alturas, del craqueo desde el 8‑dic) o, sin
   ella, recta con su pendiente. Antes se medía siempre recta, y en el valle craqueado con la cota daba vías «que tragan» que no lo hacen */
const sinTragar = () => p.evaluate(async () => {
  const { alturasTramo } = await import('/juego/src/calzadas.js');
  const M = window.RUN_CITY._mundo; let n = 0, arriba = 0; const malos = [];
  for (const s of M.datos.values()) for (const t of s.tramos) {
    if (t.nivel || !M.sectores.has(s.id)) continue; const n0 = M.nodos.get(t.desde); if (!n0) continue;
    const p3 = alturasTramo(t, n0.altura_m), dv = t.red === 'vial' ? 0.1 : 0.125;
    for (let i = 1; i < t.puntos.length; i++) {
      const a = t.puntos[i - 1], b = t.puntos[i], x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2;
      const via = (p3[i - 1][1] + p3[i][1]) / 2 + dv, h = M.superficie(x, z).h; n++;
      if (via - M.altura(x, z) > 0.3) arriba++;
      if (h < via - 0.02) malos.push(t.id + ' ' + (via - h).toFixed(2) + ' m');
    }
  }
  return { n, arriba, malos: malos.slice(0, 5), cuantos: malos.length };
});
try {
  await p.goto(srv.url + '/juego/?mundo=orbe-ii&depurar'); await listo();
  /* 1. Orbe II: las calles no tragan */
  const t1 = await sinTragar(); assert.ok(t1.n > 100, 'hay vías cargadas para revisar'); assert.equal(t1.cuantos, 0, 'vías que tragan en Orbe II: ' + t1.malos.join('; '));
  /* 2. bajarse y subirse */
  await p.waitForFunction(() => { const b = document.getElementById('b-bajarse'); return b && !b.hidden && b.dataset.icono === 'bajarse'; }, null, { timeout: 20000 });
  const e0 = await E(); assert.equal(e0.vehiculo, 'bike');
  await p.locator('#b-bajarse').tap();
  await p.waitForFunction(() => { const e = window.RUN_CITY.estado(); return e.vehiculo === 'foot' && e.aparcado.enMundo; }, null, { timeout: 10000 });
  const g1 = await p.evaluate(k => JSON.parse(localStorage.getItem(k)), CLAVE);
  assert.equal(g1.aparcado.id, 'bike', 'la bici dejada va en el guardado'); assert.equal(g1.vehiculo, 'foot');
  await p.waitForFunction(() => document.getElementById('b-bajarse').dataset.icono === 'subirse', null, { timeout: 5000 });
  await p.locator('#b-bajarse').tap();
  await p.waitForFunction(() => { const e = window.RUN_CITY.estado(); return e.vehiculo === 'bike' && !e.aparcado.id; }, null, { timeout: 10000 });
  /* 3. el mapa, con el prólogo sin terminar (pedido del autor: «el mapa no deja acercarse ni moverse, ni teletransportarse»): abre al
     instante, + acerca, arrastrar lo mueve y un toque marca; «🚀 Ir aquí» lleva al punto mismo que se tocó, sin esperar la red
     (el autor, 14‑dic: «que no sea requisito volver a la vía»): a la calle, al monte o a lo rural, nunca dentro de un edificio */
  const antes = await E(); assert.equal(antes.mision.terminado, false, 'el prólogo sigue abierto');
  await p.locator('#b-gps').tap();
  await p.waitForFunction(() => !!document.getElementById('gps-mapa') && !!document.getElementById('gps-mundo-valle') && !!window.RUN_CITY.estado().gps.vista, null, { timeout: 5000 });
  const v0 = (await E()).gps.vista;
  await p.locator('#gps-mas').tap();
  const v1 = (await E()).gps.vista; assert.ok(v1.mpp < v0.mpp * 0.8, '«+» acerca el mapa: ' + JSON.stringify([v0, v1]));
  const caja = await p.locator('#gps-mapa').boundingBox();
  await p.mouse.move(caja.x + caja.width * 0.75, caja.y + caja.height * 0.5); await p.mouse.down();
  await p.mouse.move(caja.x + caja.width * 0.3, caja.y + caja.height * 0.5, { steps: 8 }); await p.mouse.up();
  const v2 = (await E()).gps.vista; assert.ok(v2.cx > v1.cx + 50, 'arrastrar mueve el mapa: ' + JSON.stringify([v1, v2]));
  await p.locator('#gps-mapa').tap({ position: { x: caja.width * 0.5, y: caja.height * 0.4 } });
  await p.waitForFunction(() => !!window.RUN_CITY.estado().gps.punto && !document.getElementById('gps-saltar').disabled, null, { timeout: 5000 });
  const destino = (await E()).gps.punto;
  await p.locator('#gps-saltar').tap();
  await p.waitForFunction(d => { const e = window.RUN_CITY.estado(); return !e.pausa && Math.hypot(e.x - d[0], e.z - d[1]) < 300; }, destino, { timeout: 120000 });
  const e3 = await E(); assert.ok(Math.hypot(e3.x - antes.x, e3.z - antes.z) > 50, 'el viaje del mapa lo movió');
  const pisa = await p.evaluate(() => { const M = window.RUN_CITY._mundo, e = window.RUN_CITY.estado(); return { tipo: M.sueloEn(e.x, e.z).tipo, y: e.y, h: M.superficie(e.x, e.z, e.y).h }; });
  assert.ok(Math.hypot(e3.x - destino[0], e3.z - destino[1]) < 40, 'lo deja en el punto que se tocó: ' + JSON.stringify([Math.round(e3.x), Math.round(e3.z), destino]));
  assert.ok(pisa.tipo !== 'edificio' && Math.abs(pisa.y - pisa.h) < 1.5, 'sobre el suelo, fuera de los edificios: ' + JSON.stringify(pisa));
  /* 3b. la otra ciudad desde el mapa: la pestaña del valle muestra su mapa, un toque marca dónde llegar, «✈ En avión» muestra el
     viaje (se puede saltar) y se llega a la calle más cercana de ese punto */
  await p.locator('#b-gps').tap();
  await p.locator('#gps-mundo-valle').tap();
  await p.waitForFunction(() => window.RUN_CITY.estado().gps.mundoVista === 'valle' && !document.getElementById('gps-viajes').hidden && !!window.RUN_CITY.estado().gps.vista, null, { timeout: 30000 });
  const cajaV = await p.locator('#gps-mapa').boundingBox();
  await p.locator('#gps-mapa').tap({ position: { x: cajaV.width * 0.5, y: cajaV.height * 0.5 } });
  assert.ok((await E()).gps.destinoOtro?.mundo === 'valle', 'el toque marca dónde llegar en el valle');
  await p.locator('#gps-lugar').selectOption({ label: 'Barrio · La Candelaria' });
  const marcado = (await E()).gps.destinoOtro; assert.equal(marcado.nombre, 'La Candelaria', 'la lista también elige dónde llegar');
  await p.locator('#gps-avion').tap();
  await p.waitForFunction(() => !!document.getElementById('viaje'), null, { timeout: 10000 });
  await p.locator('#viaje-saltar').tap();
  await p.waitForURL(/mundo=valle/, { timeout: 30000 }); await listo();
  const ev = await E(); assert.equal(ev.mundo, 'valle');
  assert.ok(Math.hypot(ev.x - marcado.p[0], ev.z - marcado.p[1]) < 450, 'llega cerca del punto elegido: ' + JSON.stringify([Math.round(ev.x), Math.round(ev.z), marcado.p]));
  const t2 = await sinTragar(); assert.ok(t2.n > 100, 'hay vías del valle cargadas'); assert.equal(t2.cuantos, 0, 'vías que tragan en el valle: ' + t2.malos.join('; '));
  assert.deepEqual(errores, [], 'sin errores');
  console.log(`✓ la ruta 1: las calles no tragan (${t1.n} tramos en Orbe II, ${t1.arriba} con la vía sobre el relieve; ${t2.n} en el valle, ${t2.arriba} sobre el relieve), bajarse y subirse a la bici (dejada en el mundo y en el guardado), y sin el prólogo el mapa que se acerca, se arrastra y marca con un toque, «🚀 Ir aquí», y el viaje en avión al punto elegido del valle desde la pestaña de la ciudad`);
} finally { await nav.close(); await srv.cerrar(); }
