/* Run City · entrar a jugar (29‑dic‑2026, H02, H14 y H24 de la auditoría), con toques reales en Chromium a 412 × 860 y desde una partida nueva:
   1 · «Carrera» en la portada de Orbe lleva a la ciclorruta más cercana y la carrera corre, sin buscarla;
   2 · en el valle, desde el Alto de Las Palmas (sin ciclorrutas cerca), también;
   3 · el encargo al paso muestra su destino, los metros y el reloj aunque la misión del prólogo siga abierta;
   4 · abrir la misma partida en otra ventana pausa la primera, y no la deja guardar.
   node juego/pruebas/entradas.mjs [orbe|valle|encargo|ventanas] (sin argumento, las cuatro) */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { servir } from '../herramientas/servidor.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), pide = process.argv[2] || '';
const srv = await servir(0, RAIZ), nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], ...(process.env.MC_CHROMIUM ? { executablePath: process.env.MC_CHROMIUM } : {}) });
const abrir = async (ctx, mundo) => { const p = await ctx.newPage(), errores = []; p.on('pageerror', e => errores.push(String(e))); p.errores = errores;
  await p.goto(srv.url + '/juego/?mundo=' + mundo + '&idioma=es'); await p.waitForFunction(() => window.RUN_CITY?.listo, null, { timeout: 120000 }); return p; };
const contexto = () => nav.newContext({ viewport: { width: 412, height: 860 }, hasTouch: true, isMobile: true, locale: 'es-CO', reducedMotion: 'reduce' });
const estado = p => p.evaluate(() => window.RUN_CITY.estado());
const carrera = async mundo => {
  const ctx = await contexto(), p = await abrir(ctx, mundo), e0 = await estado(p);
  await p.locator('#p-carrera').tap();
  await p.waitForFunction(() => window.RUN_CITY.estado().carrera?.distancia > 10, null, { timeout: 70000 });
  const e = await estado(p); assert.equal(e.pausa, false); assert.ok(e.carrera.carriles >= 2, 'la carrera va por sus carriles');
  assert.ok(await p.locator('#dialogo').isHidden(), 'ningún diálogo tapa la salida: ' + await p.locator('#dialogo-texto').textContent());
  await p.locator('#b-accion').tap(); await p.waitForFunction(() => window.RUN_CITY.estado().carrera === null, null, { timeout: 20000 });
  assert.deepEqual(p.errores, []); await ctx.close();
  console.log(`✓ «Carrera» desde una partida nueva en ${mundo}: a ${Math.round(Math.hypot(e.x - e0.x, e.z - e0.z))} m, y corriendo`);
};
const partes = {
  orbe: () => carrera('orbe'), valle: () => carrera('valle'),
  encargo: async () => {
    const ctx = await contexto(), p = await abrir(ctx, 'orbe'); await p.locator('#p-jugar').tap(); await p.waitForFunction(() => !window.RUN_CITY.estado().portada);
    /* la misión del prólogo está abierta (se escribe en el cuadro siguiente a cerrar la portada) */
    await p.waitForFunction(() => /^M-01/.test(document.getElementById('mision-nombre').textContent), null, { timeout: 20000 });
    await p.locator('#b-pausa').tap(); await p.locator('#z-encargo').tap();
    await p.waitForFunction(() => /^(Encargo|Reto EMSAY) · /.test(document.getElementById('mision-nombre').textContent), null, { timeout: 20000 });
    assert.match(await p.locator('#mision-dist').textContent(), /\d+ m .*⏱ \d+:\d\d/, 'los metros, la flecha y el reloj'); assert.ok(await p.locator('#mision').isVisible());
    await p.locator('#b-pausa').tap(); await p.locator('#z-encargo').tap();
    await p.waitForFunction(() => /^M-01/.test(document.getElementById('mision-nombre').textContent), null, { timeout: 20000 });
    assert.deepEqual(p.errores, []); await ctx.close(); console.log('✓ El encargo al paso se ve con su destino y su reloj, y la misión vuelve al soltarlo');
  },
  ventanas: async () => {
    const ctx = await contexto(), a = await abrir(ctx, 'orbe'); await a.locator('#p-jugar').tap(); await a.waitForFunction(() => !window.RUN_CITY.estado().portada);
    const b = await abrir(ctx, 'orbe'); await a.waitForFunction(() => window.RUN_CITY.estado().pausa && !!document.getElementById('z-aqui'), null, { timeout: 20000 });
    const antes = await a.evaluate(() => localStorage.getItem('runcity.v1.duena')); assert.ok(antes);
    assert.ok(await a.locator('#z-aqui').isVisible()); await a.locator('#z-aqui').tap(); await a.waitForFunction(() => window.RUN_CITY?.listo, null, { timeout: 120000 });
    await b.waitForFunction(() => !!document.getElementById('z-aqui'), null, { timeout: 20000 }); assert.notEqual(await a.evaluate(() => localStorage.getItem('runcity.v1.duena')), antes);
    assert.deepEqual([...a.errores, ...b.errores], []); await ctx.close(); console.log('✓ Dos ventanas: la última manda, y «Jugar aquí» la recupera');
  }
};
try { for (const k of Object.keys(partes)) if (!pide || pide === k) await partes[k](); } finally { await nav.close(); await srv.cerrar?.(); }
process.exit(0);
