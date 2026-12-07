#!/usr/bin/env node
/* Apoyo desde una partida nueva: controles reales, sin alterar posición ni progreso.
   Esta prueba cubre el arranque y la pausa; no afirma haber completado el turno. */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { servir } from '../herramientas/servidor.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const srv = await servir(0);
const navegador = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], ...(process.env.MC_CHROMIUM ? { executablePath: process.env.MC_CHROMIUM } : {}) });
const errores = [];
try {
  const ctx = await navegador.newContext({ viewport: { width: 412, height: 860 }, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  p.on('pageerror', e => errores.push(String(e)));
  p.on('console', m => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) errores.push(m.text()); });
  p.on('response', r => { if (r.status() >= 400) errores.push(r.status() + ' ' + new URL(r.url()).pathname); });
  await p.goto(srv.url + '/juego/?edicion=encicla&mundo=valle');
  await p.waitForFunction(() => window.RUN_CITY?.listo, null, { timeout: 180000 });
  const antes = await p.evaluate(() => window.RUN_CITY.estado());
  await p.locator('#p-arcade').tap();
  await p.locator('#panel [data-arcade="apoyo"]').tap();
  await p.waitForFunction(() => window.RUN_CITY.estado().arcade?.modo === 'apoyo' && window.RUN_CITY.estado().arcade.activo, null, { timeout: 120000 });
  const inicio = await p.evaluate(() => window.RUN_CITY.estado());
  assert.ok(Math.hypot(inicio.x - antes.x, inicio.z - antes.z) < 5, 'el turno empieza en el lugar inicial sin traslado');
  assert.ok(inicio.arcade.objetivos.length > 0 && inicio.arcade.balizas > 0, 'hay estaciones y balizas');
  assert.ok(inicio.gps.activo && inicio.gps.metros > 0, 'el GPS guía a una estación');
  assert.ok((await p.locator('#mision-nombre').textContent()).includes('Apoyo'), 'el HUD identifica el modo');
  await p.keyboard.down('ArrowUp');
  await p.waitForFunction(t => window.RUN_CITY.estado().arcade.t >= t + 3, inicio.arcade.t, { timeout: 120000 });
  await p.keyboard.up('ArrowUp');
  const rodando = await p.evaluate(() => window.RUN_CITY.estado());
  assert.ok(rodando.arcade.reloj < inicio.arcade.reloj, 'el reloj avanza al jugar');
  assert.ok(Math.hypot(rodando.x - inicio.x, rodando.z - inicio.z) > 1, 'la bici responde a la tecla');
  await p.locator('#b-pausa').tap();
  await p.waitForFunction(() => window.RUN_CITY.estado().pausa);
  const pausado = await p.evaluate(() => window.RUN_CITY.estado().arcade);
  await p.evaluate(() => new Promise(resolve => { let n = 0; const frame = () => ++n >= 30 ? resolve() : requestAnimationFrame(frame); requestAnimationFrame(frame); }));
  const quieto = await p.evaluate(() => window.RUN_CITY.estado().arcade);
  assert.equal(quieto.t, pausado.t, 'el tiempo de juego se congela al pausar');
  assert.equal(quieto.reloj, pausado.reloj, 'el reloj se congela al pausar');
  await p.locator('#z-seguir').tap();
  await p.waitForFunction(t => !window.RUN_CITY.estado().pausa && window.RUN_CITY.estado().arcade.t > t, pausado.t, { timeout: 120000 });
  await p.locator('#b-pausa').tap();
  await p.locator('#z-arcade-fin').tap();
  await p.waitForFunction(() => !window.RUN_CITY.estado().arcade.activo && window.RUN_CITY.estado().arcade.resultado?.motivo === 'salir');
  assert.deepEqual(errores, [], 'sin errores de página ni recursos faltantes');
  console.log('✓ Apoyo: inicio normal, estaciones y GPS, movimiento, reloj, pausa, reanudación y salida; completar el turno queda pendiente');
} finally { await navegador.close(); srv.cerrar?.(); srv.close?.(); }
