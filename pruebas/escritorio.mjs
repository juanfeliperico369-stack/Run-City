#!/usr/bin/env node
/* Run City · la app de escritorio abre el juego, con su edición, y guarda la partida al jugar. Uso: xvfb-run -a node pruebas/escritorio.mjs <ejecutable> [edición] */
import assert from 'node:assert/strict'; import { createRequire } from 'node:module';
const { _electron } = createRequire(import.meta.url)('playwright'), [exe, edicion = 'descarga'] = process.argv.slice(2);
const a = await _electron.launch({ executablePath: exe, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--lang=es-CO'] }), p = await a.firstWindow(), errores = [];
p.on('pageerror', e => errores.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) errores.push(m.text()); });
try {
  await p.waitForFunction(() => window.RUN_CITY?.listo, null, { timeout: 150000 });
  assert.equal(await p.evaluate(() => document.querySelector('meta[name="run-city-negocio"]').content), edicion, 'la edición');
  await p.locator('#p-jugar').click();
  await p.waitForFunction(() => { const e = window.RUN_CITY.estado(); return !e.portada && e.sectores.length > 0 && Object.keys(localStorage).some(k => k.startsWith('runcity.v1')); }, null, { timeout: 60000 });
  assert.equal(await p.evaluate(() => typeof window.require + typeof window.process), 'undefinedundefined', 'el juego no toca el equipo');
  assert.deepEqual(errores, [], 'sin errores'); console.log('✓ la app de escritorio abre, se juega y guarda · edición ' + edicion);
} finally { await a.close(); }
