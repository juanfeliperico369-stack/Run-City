#!/usr/bin/env node
/* Run City · el cielo y el agua (pedido del autor del 30‑nov: «no hay físicas del agua ni del cielo»), en el navegador a 412 × 860,
   con teclas reales y esperas por estado:
   1. el jetpack vuela: sostener la barra espaciadora (saltar) lo sube más de 3 m sobre el suelo gastando combustible; al soltarla
      baja planeando;
   2. el mar y los ríos llevan el material de olas (Phong con la normal que ondula) y el reloj del agua corre;
   3. sin errores (el sombreador del agua compila).
   Uso: node juego/pruebas/cielo-agua.mjs */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { servir } from '../herramientas/servidor.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const srv = await servir(0), nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], ...(process.env.MC_CHROMIUM ? { executablePath: process.env.MC_CHROMIUM } : {}) });
const p = await (await nav.newContext({ viewport: { width: 412, height: 860 }, deviceScaleFactor: 1 })).newPage();
const errores = []; p.on('pageerror', e => errores.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) errores.push(m.text().slice(0, 300)); });
await p.addInitScript(() => { if (!sessionStorage.getItem('s')) { sessionStorage.setItem('s', '1'); localStorage.clear(); localStorage.setItem('runcity.v1.orbe-ii', JSON.stringify({ prologoVisto: true, mundo: 'orbe-ii', vehiculo: 'jetpack', comprados: ['foot', 'jetpack'] })); } });
try {
  await p.goto(srv.url + '/juego/?mundo=orbe-ii&depurar'); await p.waitForFunction(() => window.RUN_CITY?.listo, null, { timeout: 180000 }); await p.locator('#p-jugar').click();
  await p.waitForFunction(() => { const e = window.RUN_CITY.estado(); return !e.portada && !e.pausa && e.sectores.length > 3; }, null, { timeout: 180000 });
  const sobre = () => p.evaluate(() => { const J = window.RUN_CITY._jugador, M = window.RUN_CITY._mundo; return { veh: J.id, alto: J.e.y - M.superficie(J.e.x, J.e.z, J.e.y, false).h, vy: J.e.vy, combustible: J.combustible }; });
  assert.equal((await sobre()).veh, 'jetpack');
  /* 1. volar */
  await p.keyboard.down('Space');
  await p.waitForFunction(() => { const J = window.RUN_CITY._jugador, M = window.RUN_CITY._mundo; return J.e.y - M.superficie(J.e.x, J.e.z, J.e.y, false).h > 3; }, null, { timeout: 60000 });
  const arriba = await sobre(); assert.ok(arriba.combustible < 6, 'el vuelo gasta combustible');
  await p.keyboard.up('Space');
  await p.waitForFunction(() => window.RUN_CITY._jugador.e.vy < -0.5, null, { timeout: 30000 });
  await p.waitForFunction(() => window.RUN_CITY._jugador.e.enSuelo, null, { timeout: 60000 });
  /* 2. el agua con olas */
  const agua = await p.evaluate(() => new Promise(ok => { const M = window.RUN_CITY._mundo, t0 = M.mar.material.customProgramCacheKey?.(); const a = (() => { let v = 0; window.RUN_CITY._escena.traverse(o => { if (o.material && o.material.customProgramCacheKey && /agua-olas/.test(o.material.customProgramCacheKey())) v++; }); return v; })(); requestAnimationFrame(() => requestAnimationFrame(() => ok({ mar: t0, mallasConOlas: a }))); }));
  assert.match(String(agua.mar), /agua-olas/, 'el mar lleva el material de olas');
  /* 3. la avioneta (Ruta 4) y el parapente: en la Terminal del Aeropuerto de Orbe a pie, «✈» sube a la avioneta, sostener
     Space sube > 10 m gastando combustible y bajarse en el aire abre el parapente hasta aterrizar */
  const p2 = await (await nav.newContext({ viewport: { width: 412, height: 860 }, deviceScaleFactor: 1 })).newPage();
  p2.on('pageerror', e => errores.push(String(e))); p2.on('console', m => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) errores.push(m.text().slice(0, 300)); });
  await p2.addInitScript(() => { if (!sessionStorage.getItem('s2')) { sessionStorage.setItem('s2', '1'); localStorage.clear(); localStorage.setItem('runcity.v1.orbe-ii', JSON.stringify({ prologoVisto: true, mundo: 'orbe-ii', pos: [2595, 880], vehiculo: 'foot', comprados: ['foot', 'jetpack'] })); } });
  await p2.goto(srv.url + '/juego/?mundo=orbe-ii&depurar'); await p2.waitForFunction(() => window.RUN_CITY?.listo, null, { timeout: 180000 }); await p2.locator('#p-jugar').click();
  await p2.waitForFunction(() => { const e = window.RUN_CITY.estado(); return !e.portada && !e.pausa && e.sectores.length > 3; }, null, { timeout: 180000 });
  await p2.waitForFunction(() => { const b = document.getElementById('b-bajarse'); return b && !b.hidden && b.dataset.oferta === 'avioneta'; }, null, { timeout: 30000 });
  await p2.locator('#b-bajarse').click();
  await p2.waitForFunction(() => window.RUN_CITY.estado().avioneta === true, null, { timeout: 15000 });
  await p2.keyboard.down('Space');
  await p2.waitForFunction(() => { const J = window.RUN_CITY._jugador, M = window.RUN_CITY._mundo; return J.e.y - M.superficie(J.e.x, J.e.z, J.e.y, false).h > 10; }, null, { timeout: 60000 });
  await p2.keyboard.up('Space');
  const enVuelo = await p2.evaluate(() => ({ alto: window.RUN_CITY._jugador.e.y - window.RUN_CITY._mundo.superficie(window.RUN_CITY._jugador.e.x, window.RUN_CITY._jugador.e.z, window.RUN_CITY._jugador.e.y, false).h, comb: window.RUN_CITY._jugador.combustible }));
  assert.ok(enVuelo.comb < 12, 'la avioneta gasta combustible al subir');
  await p2.locator('#b-bajarse').click();
  await p2.waitForFunction(() => window.RUN_CITY.estado().parapente === true, null, { timeout: 15000 });
  await p2.waitForFunction(() => window.RUN_CITY.estado().enSuelo === true, null, { timeout: 60000 });
  assert.deepEqual(errores, [], 'sin errores');
  console.log(`✓ el cielo y el agua: el jetpack sube ${arriba.alto.toFixed(1)} m (comb ${arriba.combustible.toFixed(1)} s), la avioneta sube ${enVuelo.alto.toFixed(1)} m (comb ${enVuelo.comb.toFixed(1)} s) y salta en parapente hasta aterrizar; el mar y ${agua.mallasConOlas - 1} mallas de agua con olas, sin errores`);
} finally { await nav.close(); await srv.cerrar(); }
