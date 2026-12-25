#!/usr/bin/env node
/* Run City · la apertura (25‑dic‑2026, el autor: «que arranque con la bajada por Las Palmas»). Primero, la ruta sin navegador: la que
   sale de las vías del valle, con sus lados medidos. Después, en el navegador y con teclas: una partida nueva abre en el valle con la
   bajada puesta, la moto baja, se pausa, se salta y la historia empieza en la isla, a pie y sin volver a la portada.
   node juego/pruebas/bajada.mjs [--sin-navegador]   ·   --entera juega la bajada completa (unos 5 minutos) */
import assert from 'node:assert/strict'; import fs from 'node:fs'; import { createRequire } from 'node:module';
import { abrirRuta, enRuta, medalla, paginasDe, MEDALLAS } from '../src/bajada.js';
const d = JSON.parse(fs.readFileSync(new URL('../../contenido/run-city/bajada-palmas.json', import.meta.url), 'utf8')), R = abrirRuta(d);
assert.equal(d.lados_dm?.length, R.N, 'falta medir los lados: node herramientas/medir-bajada.mjs');
assert.ok(R.L > 2500 && R.L < 3500, 'la bajada mide unos 3 km: ' + R.L); assert.ok(R.y[0] - R.y[R.N - 1] > 120, 'baja más de 120 m');
for (let i = 1; i < R.N; i++) {
  const g = Math.atan2(Math.sin(R.rumbo[i] - R.rumbo[i - 1]), Math.cos(R.rumbo[i] - R.rumbo[i - 1])), paso = Math.hypot(R.x[i] - R.x[i - 1], R.z[i] - R.z[i - 1]);
  assert.ok(Math.abs(g) < 0.35, 'la ruta no quiebra en ' + i * R.h + ' m: ' + g); assert.ok(paso > R.h * 0.5 && paso < R.h * 1.6, 'la ruta no salta en ' + i * R.h + ' m: ' + paso); assert.ok(R.ancho[i] >= 3.3, 'cabe la moto en ' + i * R.h);
}
{ const a = enRuta(R, 500, 0), b = enRuta(R, 500, 3); assert.ok(Math.abs(Math.hypot(b.x - a.x, b.z - a.z) - 3) < 0.01, 'de lado son metros'); }
assert.ok(paginasDe(R).length > 60, 'hay páginas en toda la bajada'); assert.equal(medalla(0), null); for (const m of MEDALLAS) assert.equal(medalla(m.desde).id, m.id);
console.log(`✓ la ruta de la bajada: ${Math.round(R.L)} m, ${Math.round(R.y[0] - R.y[R.N - 1])} m hacia abajo`);
if (process.argv.includes('--sin-navegador')) process.exit(0);

const { chromium } = createRequire(import.meta.url)('playwright'), { servir } = await import('../herramientas/servidor.mjs');
const srv = await servir(0), nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], ...(process.env.MC_CHROMIUM ? { executablePath: process.env.MC_CHROMIUM } : {}) });
const p = await (await nav.newContext({ viewport: { width: 412, height: 860 }, isMobile: true, hasTouch: true, locale: 'es-CO' })).newPage(), errores = []; p.on('pageerror', e => errores.push(String(e)));
const esperar = (f, a, t = 120000) => p.waitForFunction(f, a, { timeout: t }), estado = () => p.evaluate(() => window.RUN_CITY.estado());
const cabe = async (...ids) => { for (const id of ids) { const c = await p.locator(id).boundingBox(); assert.ok(c && c.height >= 43.5 && c.width >= 43.5 && c.x >= 0 && c.y >= 0 && c.x + c.width <= 412.5 && c.y + c.height <= 860.5, id + ' cabe y mide 44 px: ' + JSON.stringify(c)); } };
try {
  await p.goto(srv.url + '/juego/'); await esperar(() => window.RUN_CITY?.listo && window.RUN_CITY.estado().portada);
  let e = await estado(); assert.equal(e.mundo, 'valle', 'una partida nueva abre en el valle'); assert.equal(e.circuito.fase, 'espera'); assert.equal(e.vehiculo, 'moto');
  assert.match(await p.locator('#p-hoy-t').textContent(), /La bajada por Las Palmas/); await cabe('#p-jugar', '#p-ajustes'); assert.ok(!(await p.locator('#p-racha').isVisible()), 'la primera portada solo arranca');
  await p.locator('#p-jugar').tap(); await esperar(() => window.RUN_CITY.estado().circuito?.fase === 'baja' && window.RUN_CITY.estado().circuito.s > 40); await cabe('#bj-saltar', '#b-saltar', '#b-pausa');
  /* las teclas mueven la moto de lado y no se sale de la vía */
  const d0 = (await estado()).circuito.d; await p.keyboard.down('ArrowRight'); await esperar(a => { const c = window.RUN_CITY.estado().circuito; return c.d > a + 1 || c.golpes > 0; }, d0); await p.keyboard.up('ArrowRight');
  /* la pausa la detiene de verdad */
  await p.locator('#b-pausa').tap(); await esperar(() => window.RUN_CITY.estado().pausa); const s0 = (await estado()).circuito.s; await p.evaluate(() => new Promise(r => { let n = 12; const f = () => (--n ? requestAnimationFrame(f) : r()); f(); })); assert.equal((await estado()).circuito.s, s0, 'en pausa la moto no rueda');
  assert.match(await p.locator('#z-circuito-fin').textContent(), /Saltar la bajada/); await p.keyboard.press('Escape'); await esperar(() => !window.RUN_CITY.estado().pausa);
  if (process.argv.includes('--entera')) {
    const teclas = new Set(), pon = async (k, si) => { if (si !== teclas.has(k)) { si ? teclas.add(k) : teclas.delete(k); await p.keyboard[si ? 'down' : 'up'](k); } };
    for (;;) { const c = (await estado()).circuito; if (c.fase !== 'baja') break; await pon('ArrowRight', c.libre - c.d > 0.4); await pon('ArrowLeft', c.libre - c.d < -0.4); await pon('ArrowUp', c.s % 400 > 200); await pon('Space', c.s % 300 > 230); await p.waitForTimeout(40); }
    for (const k of teclas) await p.keyboard.up(k);
    await esperar(() => !!document.querySelector('[data-historia]')); console.log('  la bajada entera:', JSON.stringify((await estado()).circuito)); await p.locator('[data-historia]').tap();
  } else await p.locator('#bj-saltar').tap();
  /* la historia vuelve al principio: la isla, a pie, sin portada */
  await esperar(() => window.RUN_CITY?.listo && /^orbe/.test(window.RUN_CITY.mundo || '') && !window.RUN_CITY.estado().portada, undefined, 180000);
  e = await estado(); assert.equal(e.vehiculo, 'foot', 'en la isla se empieza a pie'); assert.ok(!/empezar/.test(p.url()), 'la dirección queda limpia');
  const g = await p.evaluate(() => JSON.parse(localStorage.getItem('runcity.v1'))); assert.equal(g.bajada.pendiente, false); assert.notEqual(g.mundo, 'valle'); assert.ok(!g.comprados.includes('moto'), 'la moto era prestada');
  /* al volver a abrir, sigue la historia y no la bajada */
  await p.goto(srv.url + '/juego/'); await esperar(() => window.RUN_CITY?.listo); e = await estado(); assert.match(e.mundo || await p.evaluate(() => window.RUN_CITY.mundo), /^orbe/); assert.ok(await p.locator('#p-racha').isVisible(), 'la portada completa');
  assert.deepEqual(errores, []); console.log('✓ la apertura: la bajada por Las Palmas y, de ahí, la isla');
} finally { await nav.close(); srv.close?.(); srv.cerrar?.(); }
