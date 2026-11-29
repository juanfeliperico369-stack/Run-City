#!/usr/bin/env node
/* Run City · F3‑B2 · los viajes, en el navegador (prueba honesta, 412 × 860 táctil, toques reales). Un repartidor que guardó
   junto a la Terminal del Aeropuerto de Orbe ve «✈ Volar al valle», lo toca y llega al Alto de Las Palmas, donde empieza la
   bajada al valle (el bus del aeropuerto lo deja ahí); ahí ve «🚌 Volver a Orbe» (el bus al aeropuerto), lo toca y vuelve al
   mismo lugar de Orbe. Revisa que el progreso (páginas y estrellas) sea uno solo, que cada mundo guarde su lugar y que el guardado
   diga en qué mundo quedó. Uso: node juego/pruebas/viajes.mjs [captura.png] */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { servir } from '../herramientas/servidor.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const srv = await servir(0), nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], ...(process.env.MC_CHROMIUM ? { executablePath: process.env.MC_CHROMIUM } : {}) });
const ctx = await nav.newContext({ viewport: { width: 412, height: 860 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }), p = await ctx.newPage();
const errores = []; p.on('pageerror', e => errores.push(String(e))); p.on('response', r => { if (r.status() >= 400) errores.push(r.status() + ' ' + new URL(r.url()).pathname); });
await p.addInitScript(() => { if (!sessionStorage.getItem('s')) { sessionStorage.setItem('s', '1'); localStorage.clear(); localStorage.setItem('runcity.v1', JSON.stringify({ prologoVisto: true, paginas: 21, estrellas: 4, pos: [2555, 868], vehiculo: 'foot', ajustes: { hora: 'manana', clima: 'despejado' } })); } });
const listo = async () => { await p.waitForFunction(() => window.RUN_CITY && window.RUN_CITY.listo, null, { timeout: 120000 }); await p.locator('#p-jugar').tap(); await p.waitForFunction(() => { const e = window.RUN_CITY.estado(); return !e.portada && e.sectores.length > 0; }, null, { timeout: 120000 }); };
const estado = () => p.evaluate(() => { const e = window.RUN_CITY.estado(); return { mundo: window.RUN_CITY.mundo, x: Math.round(e.x), z: Math.round(e.z), paginas: e.paginas, estrellas: e.estrellas, barrio: e.barrioNombre, accion: document.getElementById('b-accion').hidden ? null : document.getElementById('b-accion').textContent, puerta: window.RUN_CITY.puerta() }; });
await p.goto(srv.url + '/juego/'); await listo();
await p.waitForFunction(() => !document.getElementById('b-accion').hidden, null, { timeout: 30000 });
const e1 = await estado(); assert.equal(e1.mundo, 'orbe'); assert.equal(e1.accion, '✈ Volar al valle');
await p.locator('#b-accion').tap();
await p.waitForURL(/mundo=valle/, { timeout: 30000 }); await listo();
const e2 = await estado(); assert.equal(e2.mundo, 'valle'); assert.equal(e2.paginas, 21); assert.equal(e2.estrellas, 4); assert.ok(e2.puerta.cerca, 'llega a la parada del bus del aeropuerto');
if (process.argv[2]) await p.screenshot({ path: process.argv[2] });
await p.waitForFunction(() => !document.getElementById('b-accion').hidden, null, { timeout: 30000 });
await p.locator('#b-accion').tap();
await p.waitForURL(/mundo=orbe/, { timeout: 30000 }); await listo();
const e3 = await estado(); assert.equal(e3.mundo, 'orbe'); assert.ok(Math.hypot(e3.x-e1.x,e3.z-e1.z)<2,'vuelve al mismo lugar de Orbe: '+JSON.stringify({ida:e1,vuelta:e3}));
const g = await p.evaluate(() => JSON.parse(localStorage.getItem('runcity.v1')));
assert.equal(g.mundo, 'orbe'); assert.ok(Array.isArray(g.posValle), 'el valle guarda su lugar'); assert.equal(g.paginas, 21);
assert.deepEqual(errores, [], 'sin errores');
console.log(`✓ los viajes (F3‑B2): Orbe → el valle (${e2.barrio}) → Orbe, con el progreso compartido (${e2.paginas} páginas y ${e2.estrellas} estrellas) y un lugar por mundo`);
await nav.close(); await srv.cerrar();
