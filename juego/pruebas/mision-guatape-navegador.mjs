#!/usr/bin/env node
/* Run City · la misión M‑15 de Guatapé jugada entera a 412 × 860, sin teletransportes (25‑dic): empieza en el pueblo, camina al
   embalse con las teclas, sube a la lancha con su botón, recoge las ocho páginas en orden y las entrega en la cala. Espera por estado.
   pruebas/mision-guatape.mjs comprueba la lógica y que se puede navegar; esta comprueba que se juega.
   Uso: node juego/pruebas/mision-guatape-navegador.mjs [carpeta-de-capturas] */
import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
import { servir } from '../herramientas/servidor.mjs'; import { conducir } from './piloto.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'), capturas = process.argv[2] || null;
const D = JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '../../contenido/run-city/mision-guatape.json'), 'utf8'));
const srv = await servir(0), nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], ...(process.env.MC_CHROMIUM ? { executablePath: process.env.MC_CHROMIUM } : {}) });
const errores = [];
try {
  const p = await (await nav.newContext({ viewport: { width: 412, height: 860 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 })).newPage();
  p.on('pageerror', e => errores.push(String(e)));
  p.on('console', m => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) errores.push(m.text().slice(0, 300)); });
  await p.addInitScript(() => { if (!sessionStorage.getItem('s')) { sessionStorage.setItem('s', '1'); localStorage.clear(); localStorage.setItem('runcity.v1', JSON.stringify({ prologoVisto: true, mundo: 'guatape', vehiculo: 'foot', comprados: ['foot'], ajustes: { manejo: 'avanza', hora: 'dia', clima: 'despejado', calidad: 'baja' } })); } });
  await p.goto(srv.url + '/juego/?mundo=guatape');
  await p.waitForFunction(() => window.RUN_CITY?.listo, null, { timeout: 180000 });
  await p.locator('#p-jugar').tap();
  await p.waitForFunction(() => !window.RUN_CITY.estado().portada, null, { timeout: 60000 });
  const E = () => p.evaluate(() => window.RUN_CITY.estado());
  const cerrar = async () => { if (await p.locator('#panel-cerrar').isVisible()) await p.locator('#panel-cerrar').tap(); else await p.waitForTimeout(150); };
  const foto = async n => { if (capturas) await p.screenshot({ path: path.join(capturas, n + '.png') }); };
  const mision = () => p.evaluate(() => ({ visible: !document.querySelector('#mision').hidden, nombre: document.querySelector('#mision-nombre').textContent, paso: document.querySelector('#mision-paso').textContent }));
  const ir = async (meta, radio) => { const e = await E(); return conducir(p, cerrar, meta, radio, [[e.x, e.z], meta], 150000); };

  let e = await E(); const antes = { paginas: e.paginas, hojas: e.hojas, creditos: e.creditos };
  assert.equal(e.misionGuatape.paso, 'embarcarse'); assert.equal(e.misionGuatape.empezada, true, 'al llegar, la misión empieza sola');
  await p.waitForFunction(() => !document.querySelector('#mision').hidden, null, { timeout: 30000 });
  assert.match((await mision()).nombre, /M-15/, 'la misión se ve en pantalla');

  /* al agua por el costado de la sede, que queda al frente, y a la lancha */
  await ir([2946, 2302], 5);
  await p.waitForFunction(() => { const b = document.getElementById('b-bajarse'); return !!b && !b.hidden && b.dataset.oferta === 'lancha'; }, null, { timeout: 30000 });
  assert.equal((await E()).misionGuatape.paso, 'embarcarse', 'nadando no se avanza');
  await p.locator('#b-bajarse').tap();
  await p.waitForFunction(() => window.RUN_CITY.estado().misionGuatape.paso === 'rescatar', null, { timeout: 20000 });
  await foto('1-embarque');

  /* las páginas, en orden */
  for (let i = 0; i < D.paginas.length; i++) {
    e = await E(); assert.deepEqual(e.misionGuatape.meta, D.paginas[i], 'la meta es la página ' + (i + 1));
    await ir(D.paginas[i], 7);
    await p.waitForFunction(n => window.RUN_CITY.estado().misionGuatape.halladas > n, i, { timeout: 20000 });
    if (i === 2) { assert.match((await mision()).paso, /3\/8/, 'el contador se ve'); await foto('2-paginas'); }
    console.log(`  página ${i + 1} de ${D.paginas.length}`);
  }
  assert.equal((await E()).misionGuatape.paso, 'entregar');

  /* la entrega y el premio, una sola vez y guardado */
  await ir(D.pasos.at(-1).donde, 16);
  await p.waitForFunction(() => window.RUN_CITY.estado().misionGuatape.terminada, null, { timeout: 20000 });
  await foto('3-entrega');
  const g = await p.evaluate(() => JSON.parse(localStorage.getItem('runcity.v1')));
  assert.equal(g.guatape.terminada, true, 'queda guardada');
  if (Number.isFinite(antes.paginas)) assert.ok(g.paginas >= antes.paginas + D.premio.paginas, 'llega el premio');
  e = await E(); assert.equal(e.fallos, 0, e.ultimoFallo); assert.deepEqual(errores, []);
  console.log(`✓ M‑15 jugada entera: a pie, en lancha, ${D.paginas.length} páginas y la entrega`);
} finally { await nav.close(); await srv.cerrar(); }
