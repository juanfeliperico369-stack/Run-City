#!/usr/bin/env node
/* Run City · el paseo en cable, en el navegador (prueba honesta, 412 × 860 táctil; espera por el estado del juego, no por tiempo):
   1. junto a la estación Andalucía de la línea K, el botón del contexto dice «🚡 Cable a Popular»; al tocarlo empieza el paseo
      en la cabina: la vista va desde adentro, por encima de los techos (más de 8 m sobre el suelo), el horario de las cabinas corre
      más rápido y el mundo se carga alrededor de la cabina, que avanza hacia Popular;
   2. al llegar, la cabina se queda en Popular, con un Crédito más, y el juego pregunta: seguir a Santo Domingo Savio, devolverse
      a Andalucía o bajarse en Popular;
   3. «↩ Devolverse a Andalucía» sigue en la cabina, sin bajarse; «⏭ Bajarse en Andalucía» lo termina antes: el repartidor queda
      en la calle de Andalucía, con su Crédito, y el botón vuelve a ofrecer el cable.
   Sin errores de la página ni recursos que falten. Uso: node juego/pruebas/cable.mjs [carpeta-de-capturas] */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { servir } from '../herramientas/servidor.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const AQUI = path.dirname(fileURLToPath(import.meta.url)), RAIZ = path.join(AQUI, '..', '..');
const C = JSON.parse(fs.readFileSync(path.join(RAIZ, 'mundo', 'valle', 'ciudad', 'cables.json'), 'utf8'));
const K = C.lineas.find(l => l.id === 'K');
if (!K) { console.log('✓ cable.mjs: el valle no trae la línea K (nada que probar)'); process.exit(0); }
const est = n => K.apoyos.find(a => a.estacion === n), andalucia = est('Andalucía'), popular = est('Popular');
assert.ok(andalucia && popular, 'la línea K trae Andalucía y Popular');
const capturas = process.argv[2] ? path.resolve(process.argv[2]) : null; if (capturas) fs.mkdirSync(capturas, { recursive: true });
const srv = await servir(0), nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], ...(process.env.MC_CHROMIUM ? { executablePath: process.env.MC_CHROMIUM } : {}) });
const errores = [];
try {
  const ctx = await nav.newContext({ viewport: { width: 412, height: 860 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }), p = await ctx.newPage();
  p.on('pageerror', e => errores.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) errores.push(m.text()); });
  p.on('response', r => { if (r.status() >= 400) errores.push(r.status() + ' ' + new URL(r.url()).pathname); });
  /* una partida guardada junto a la estación (en la calle del frente, a unos 20 m) */
  const g = { prologoVisto: true, mundo: 'valle', posValle: [andalucia.x + 12, andalucia.z - 18], vehiculo: 'foot', comprados: ['foot', 'bike'], creditos: 0, ajustes: { manejo: 'libre', hora: 'dia', clima: 'despejado' } };
  await p.addInitScript(g => { if (!sessionStorage.getItem('s')) { sessionStorage.setItem('s', '1'); localStorage.clear(); localStorage.setItem('runcity.v1', g); } }, JSON.stringify(g));
  await p.goto(srv.url + '/juego/?mundo=valle&trafico=0');
  await p.waitForFunction(() => window.RUN_CITY && window.RUN_CITY.listo, null, { timeout: 180000 });
  await p.locator('#p-jugar').tap();
  await p.waitForFunction(() => { const e = window.RUN_CITY.estado(); return !e.portada && e.sectores.length > 4 && e.cabinas && e.cabinas.visibles > 0; }, null, { timeout: 240000 });
  for (let k = 0; k < 4 && await p.evaluate(() => window.RUN_CITY.estado().pausa && !document.getElementById('panel').hidden); k++) { await p.locator('#panel-cerrar').tap(); await p.waitForTimeout(200); }

  /* ---- 1. el botón y el paseo ---- */
  await p.waitForFunction(() => document.getElementById('b-accion').textContent === '🚡 Cable a Popular' && !document.getElementById('b-accion').hidden, null, { timeout: 60000 });
  const creditos0 = await p.evaluate(() => window.RUN_CITY.valle().creditos);
  await p.locator('#b-accion').tap();
  await p.waitForFunction(() => window.RUN_CITY.estado().paseo.activo, null, { timeout: 20000 });
  const e1 = await p.evaluate(() => window.RUN_CITY.estado().paseo);
  assert.equal(e1.linea, 'K'); assert.equal(e1.desde, 'Andalucía'); assert.equal(e1.hasta, 'Popular');
  assert.ok(e1.acelerar >= 4, 'el horario de las cabinas corre más rápido en el paseo');
  /* a medio camino: la vista va por encima de los techos y el mundo se carga alrededor de la cabina */
  await p.waitForFunction(() => { const s = window.RUN_CITY.estado().paseo; return s.activo && s.avance > 0.35; }, null, { timeout: 180000 });
  const medio = await p.evaluate(() => ({ s: window.RUN_CITY.estado().paseo, cam: window.RUN_CITY.estado().camara, sectores: window.RUN_CITY.estado().sectores }));
  const dHasta = Math.hypot(medio.s.x - popular.x, medio.s.z - popular.z), dTotal = Math.hypot(andalucia.x - popular.x, andalucia.z - popular.z);
  assert.ok(dHasta < dTotal, 'la cabina avanza hacia Popular');
  assert.ok(Math.hypot(medio.cam.x - medio.s.x, -medio.cam.z - medio.s.z) < 3, 'la cámara va en la cabina');
  const suelo = popular.suelo + (andalucia.suelo - popular.suelo) * dHasta / dTotal;
  assert.ok(medio.cam.y > suelo + 8, `la vista va por encima de los techos (${(medio.cam.y - suelo).toFixed(1)} m)`);
  if (capturas) await p.screenshot({ path: path.join(capturas, 'cable-paseo.png') });

  /* ---- 2. la llegada: la cabina se queda en la estación y el juego pregunta ---- */
  await p.waitForFunction(() => { const s = window.RUN_CITY.estado().paseo; return s.activo && s.enEstacion && !document.getElementById('panel').hidden; }, null, { timeout: 240000 });
  const llegada = await p.evaluate(() => ({ s: window.RUN_CITY.estado().paseo, v: window.RUN_CITY.valle(), ops: [...document.querySelectorAll('#panel .viaje')].map(b => b.textContent) }));
  assert.equal(llegada.s.hasta, 'Popular');
  const dPopular = Math.hypot(llegada.s.x - popular.x, llegada.s.z - popular.z);
  assert.ok(dPopular < 40, `la cabina espera en Popular (${dPopular.toFixed(0)} m)`);
  assert.equal(llegada.v.creditos, creditos0 + 1, 'un Crédito por el viaje');
  for (const o of ['➜ Seguir a Santo Domingo Savio', '↩ Devolverse a Andalucía', '🚶 Bajarse en Popular']) assert.ok(llegada.ops.includes(o), 'en Popular se elige ' + o + ': ' + llegada.ops.join(' · '));
  for (const b of await p.locator('#panel .viaje').all()) { const caja = await b.boundingBox(); assert.ok(caja.height >= 44, 'botón de la estación de 44 px o más'); }
  if (capturas) await p.screenshot({ path: path.join(capturas, 'cable-llegada.png') });

  /* ---- 3. devolverse desde la cabina, y bajarse antes ---- */
  await p.locator('#panel .viaje', { hasText: '↩ Devolverse a Andalucía' }).tap();
  await p.waitForFunction(() => { const s = window.RUN_CITY.estado().paseo; return s.activo && !s.enEstacion && s.desde === 'Popular' && s.hasta === 'Andalucía'; }, null, { timeout: 20000 });
  await p.waitForFunction(t => document.getElementById('b-accion').textContent === t && !document.getElementById('b-accion').hidden, '⏭ Bajarse en Andalucía', { timeout: 30000 });
  await p.locator('#b-accion').tap();
  await p.waitForFunction(() => !window.RUN_CITY.estado().paseo.activo, null, { timeout: 120000 });
  const fin = await p.evaluate(() => ({ e: window.RUN_CITY.estado(), v: window.RUN_CITY.valle() })), hacia = 'Andalucía';
  assert.ok(Math.hypot(fin.e.x - andalucia.x, fin.e.z - andalucia.z) < 160, 'bajarse antes deja en la estación de llegada');
  assert.equal(fin.v.creditos, creditos0 + 2);
  for (let k = 0; k < 4 && await p.evaluate(() => window.RUN_CITY.estado().pausa && !document.getElementById('panel').hidden); k++) { await p.locator('#panel-cerrar').tap(); await p.waitForTimeout(200); }
  await p.waitForFunction(() => /^🚡 Cable a /.test(document.getElementById('b-accion').textContent) && !document.getElementById('b-accion').hidden, null, { timeout: 60000 });
  await ctx.close();
  assert.deepEqual(errores, [], 'sin errores en la página');
  console.log(`✓ el paseo en cable: Andalucía → Popular en la cabina (la vista a ${(medio.cam.y - suelo).toFixed(0)} m del suelo, ${medio.sectores.length} sectores cargados), la parada en Popular con su Crédito (seguir, devolverse o bajarse), y de vuelta a ${hacia} desde la cabina, bajándose antes`);
} finally { await nav.close(); srv.cerrar(); }
