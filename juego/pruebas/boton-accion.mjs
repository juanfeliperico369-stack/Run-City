#!/usr/bin/env node
/* 26‑dic · el botón de la acción («Bus del aeropuerto», «Metro a San Antonio»…) no se monta sobre los botones, la palanca, el mapa ni el
   diálogo, y mide 44 px o más: en vertical, en un teléfono pequeño, zurdo y en horizontal. Uso: node juego/pruebas/boton-accion.mjs */
import assert from 'node:assert/strict'; import { createRequire } from 'node:module'; import { servir } from '../herramientas/servidor.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const srv = await servir(0), nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], ...(process.env.MC_CHROMIUM ? { executablePath: process.env.MC_CHROMIUM } : {}) });
try {
  for (const [width, height, zurdo] of [[412, 860, false], [360, 640, false], [412, 860, true], [860, 412, false]]) {
    const ctx = await nav.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true }), p = await ctx.newPage(), errores = []; p.on('pageerror', e => errores.push(e.message));
    await p.addInitScript(z => localStorage.setItem('runcity.v1', JSON.stringify({ mundo: 'valle', prologoVisto: true, prologo: { terminado: true }, ajustes: { calidad: 'baja', sonido: false, zurdo: z } })), zurdo);
    await p.goto(srv.url + '/juego/?mundo=valle&idioma=es'); await p.waitForFunction(() => window.RUN_CITY?.listo, null, { timeout: 180000 }); await p.locator('#p-jugar').tap();
    await p.locator('#b-accion').waitFor({ state: 'visible', timeout: 60000 }); await p.locator('#dialogo').waitFor({ state: 'visible', timeout: 60000 });
    const r = await p.evaluate(() => { const c = e => e.getBoundingClientRect(), a = c(document.getElementById('b-accion')), cruza = [];
      for (const e of document.querySelectorAll('#botones button, #dialogo, #b-gps, #arriba-der button')) { const b = c(e); if (b.width && b.left < a.right && b.right > a.left && b.top < a.bottom && b.bottom > a.top) cruza.push(e.id); }
      /* y el dedo lo toca a él, no a la zona de la palanca que tiene debajo */
      for (const f of [0.04, 0.5, 0.96]) { const q = document.elementFromPoint(a.left + a.width * f, a.top + a.height / 2); if (q?.id !== 'b-accion') cruza.push('encima ' + (q?.id || q?.tagName)); }
      return { cruza, alto: a.height, dentro: a.left >= 0 && a.right <= innerWidth && a.top >= 0 && a.bottom <= innerHeight }; });
    assert.deepEqual(r.cruza, [], `${width}×${height}${zurdo ? ' zurdo' : ''}: el botón se cruza con ${r.cruza}`); assert.ok(r.dentro && r.alto >= 44, JSON.stringify(r)); assert.deepEqual(errores, []); await ctx.close();
  }
  console.log('✓ el botón de la acción: 4 pantallas, sin montarse sobre nada');
} finally { await nav.close(); await srv.cerrar(); }
