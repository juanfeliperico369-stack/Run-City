#!/usr/bin/env node
/* Run City · el paseo en Metro, en el navegador (prueba honesta, 412 × 860 táctil; espera por el estado del juego, no por tiempo):
   junto a la estación Parque Berrío de la línea A, el botón dice «🚇 Metro a San Antonio»; al tocarlo, el viaje es un paseo en el
   tren por el viaducto: la vista va en la cabina, a unos 10,5 m del suelo y sobre la línea, y avanza hacia San Antonio. Al llegar, el
   tren se queda en la estación, con un Crédito más, y el juego pregunta: seguir, devolverse, transbordar (a la línea B y al tranvía)
   o bajarse. «🚶 Bajarse en San Antonio» deja al repartidor en la calle de la estación, sin contar otro Crédito. Luego el GPS lleva hasta una estación («Estación · Prado» en la
   lista de lugares del mapa), con su ruta por las calles. Sin errores de la página ni recursos que falten.
   Uso: node juego/pruebas/metro.mjs [carpeta-de-capturas] */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { servir } from '../herramientas/servidor.mjs';
import { normalizarIndice } from '../../comun/sector-formato.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const I = normalizarIndice(JSON.parse(fs.readFileSync(path.join(RAIZ, 'mundo', 'valle', 'ciudad', 'indice.json'), 'utf8')));
const berrio = I.estaciones.find(e => e.nombre === 'Parque Berrío' && e.linea === 'A'), sa = I.estaciones.find(e => e.nombre === 'San Antonio' && e.linea === 'A');
assert.ok(berrio && sa, 'el índice trae Parque Berrío y San Antonio en la línea A');
const capturas = process.argv[2] ? path.resolve(process.argv[2]) : null; if (capturas) fs.mkdirSync(capturas, { recursive: true });
const srv = await servir(0), nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], ...(process.env.MC_CHROMIUM ? { executablePath: process.env.MC_CHROMIUM } : {}) });
const errores = [];
try {
  const ctx = await nav.newContext({ viewport: { width: 412, height: 860 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }), p = await ctx.newPage();
  p.on('pageerror', e => errores.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) errores.push(m.text()); });
  p.on('response', r => { if (r.status() >= 400) errores.push(r.status() + ' ' + new URL(r.url()).pathname); });
  const g = { prologoVisto: true, mundo: 'valle', posValle: berrio.posicion, vehiculo: 'foot', comprados: ['foot', 'bike'], creditos: 0, ajustes: { manejo: 'libre', hora: 'dia', clima: 'despejado' } };
  await p.addInitScript(g => { if (!sessionStorage.getItem('s')) { sessionStorage.setItem('s', '1'); localStorage.clear(); localStorage.setItem('runcity.v1', g); } }, JSON.stringify(g));
  await p.goto(srv.url + '/juego/?mundo=valle&trafico=0');
  await p.waitForFunction(() => window.RUN_CITY && window.RUN_CITY.listo, null, { timeout: 180000 });
  await p.locator('#p-jugar').tap();
  await p.waitForFunction(() => { const e = window.RUN_CITY.estado(); return !e.portada && e.sectores.length > 4; }, null, { timeout: 240000 });
  for (let k = 0; k < 4 && await p.evaluate(() => window.RUN_CITY.estado().pausa && !document.getElementById('panel').hidden); k++) { await p.locator('#panel-cerrar').tap(); await p.waitForTimeout(200); }
  await p.waitForFunction(() => document.getElementById('b-accion').textContent === '🚇 Metro a San Antonio' && !document.getElementById('b-accion').hidden, null, { timeout: 60000 });
  const creditos0 = await p.evaluate(() => window.RUN_CITY.valle().creditos);
  await p.locator('#b-accion').tap();
  await p.waitForFunction(() => window.RUN_CITY.estado().paseo.activo, null, { timeout: 20000 });
  const e1 = await p.evaluate(() => window.RUN_CITY.estado().paseo);
  assert.equal(e1.linea, 'A'); assert.equal(e1.desde, 'Parque Berrío'); assert.equal(e1.hasta, 'San Antonio');
  /* a medio camino: la vista va en la cabina, sobre el viaducto */
  await p.waitForFunction(() => { const s = window.RUN_CITY.estado().paseo; return s.activo && s.avance > 0.3; }, null, { timeout: 120000 });
  const medio = await p.evaluate(() => { const e = window.RUN_CITY.estado(); return { s: e.paseo, cam: e.camara }; });
  assert.ok(Math.hypot(medio.cam.x - medio.s.x, -medio.cam.z - medio.s.z) < 3, 'la cámara va en el tren');
  assert.ok(medio.s.velocidad > 2, 'el tren avanza');
  assert.ok(medio.s.alto > 9 && medio.s.alto < 12, `la vista va sobre el viaducto (${medio.s.alto.toFixed(1)} m del suelo)`);
  const dIni = Math.hypot(berrio.posicion[0] - sa.posicion[0], berrio.posicion[1] - sa.posicion[1]), dMed = Math.hypot(medio.s.x - sa.posicion[0], medio.s.z - sa.posicion[1]);
  assert.ok(dMed < dIni, 'avanza hacia San Antonio');
  if (capturas) await p.screenshot({ path: path.join(capturas, 'metro-paseo.png') });
  await p.waitForFunction(() => { const s = window.RUN_CITY.estado().paseo; return s.activo && s.enEstacion && !document.getElementById('panel').hidden; }, null, { timeout: 150000 });
  const parada = await p.evaluate(() => ({ s: window.RUN_CITY.estado().paseo, v: window.RUN_CITY.valle(), ops: [...document.querySelectorAll('#panel .viaje')].map(b => b.textContent) }));
  assert.equal(parada.s.hasta, 'San Antonio');
  assert.equal(parada.v.creditos, creditos0 + 1, 'un Crédito por el viaje');
  assert.ok(parada.ops.some(t => t.startsWith('➜ Seguir a ')) && parada.ops.includes('↩ Devolverse a Parque Berrío'), 'en San Antonio se sigue o se devuelve: ' + parada.ops.join(' · '));
  assert.ok(parada.ops.some(t => /^🔁 Línea B → /.test(t)) && parada.ops.some(t => /^🔁 Tranvía → /.test(t)), 'en San Antonio se transborda a la B y al tranvía: ' + parada.ops.join(' · '));
  await p.locator('#panel .viaje', { hasText: '🚶 Bajarse en San Antonio' }).tap();
  await p.waitForFunction(() => !window.RUN_CITY.estado().paseo.activo && !window.RUN_CITY.estado().pausa, null, { timeout: 150000 });
  const fin = await p.evaluate(() => ({ e: window.RUN_CITY.estado(), v: window.RUN_CITY.valle() }));
  assert.ok(Math.hypot(fin.e.x - sa.posicion[0], fin.e.z - sa.posicion[1]) < 160, 'quedó junto a San Antonio');
  assert.equal(fin.v.creditos, creditos0 + 1, 'el Crédito se cuenta una sola vez');
  if (capturas) await p.screenshot({ path: path.join(capturas, 'metro-llegada.png') });
  /* el GPS lleva a una estación: en el mapa, «Estación · Prado» como destino, con su ruta por las calles */
  await p.locator('#b-gps').tap();
  await p.waitForFunction(() => !!document.querySelector('#gps-lugar option[value="estacion:Prado"]'), null, { timeout: 60000 });
  await p.locator('#gps-lugar').selectOption('estacion:Prado');
  await p.waitForFunction(() => { const g = window.RUN_CITY.estado().gps; return g.destino === 'Estación Prado' && g.metros > 0; }, null, { timeout: 90000 });
  const ruta = await p.evaluate(() => window.RUN_CITY.estado().gps.metros);
  await ctx.close();
  assert.deepEqual(errores, [], 'sin errores en la página');
  console.log(`✓ el paseo en Metro: de Parque Berrío a San Antonio en el tren por el viaducto (la vista a ${medio.s.alto.toFixed(1)} m del suelo), la parada en San Antonio con su Crédito (seguir, devolverse, transbordar o bajarse), y el GPS hasta la estación Prado (${ruta} m por las calles)`);
} finally { await nav.close(); srv.cerrar(); }
