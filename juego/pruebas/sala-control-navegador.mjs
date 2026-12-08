#!/usr/bin/env node
/* Run City · la Sala de Control de EnCicla 3D en el navegador (7‑dic). Prueba honesta, 412 × 860 táctil, que espera por el
   estado del juego y no por tiempo. Con ?sala_s=40 el día dura 40 s de verdad: corre igual, minuto a minuto, solo que más
   rápido (el día de 4 minutos lo prueba entero juego/pruebas/sala-control.mjs, sin navegador).
   1. Portada → «Arcade» → «Sala de Control»: la ficha con Cata, la novedad del día y la meta; «▶ Empezar el turno».
   2. El panel cubre el valle:
      - las 16 estaciones, con el estilo del panel cargado;
      - botones de 44 px o más, nada recortado ni de lado;
      - el mundo queda inerte detrás y el reloj del día corre.
      Se toca «Abrir estación» en una cerrada y sale el Apoyo.
   3. La pausa del panel detiene el reloj (se cuenta por cuadros dibujados, no por segundos). Mientras tanto:
      - el filtro «Norte» deja 4 estaciones;
      - en horizontal (860 × 412) todo cabe igual.
      «▶» sigue el día.
   4. «✕» una vez avisa; dos veces deja el turno sin récord y el valle vuelve.
   5. Un día entero con un jugador de prueba que toca la primera orden que haya, como quien atiende la sala. Al cerrar:
      - el resultado, con el servicio y las hojas;
      - las hojas en la billetera y el récord en el guardado;
      - «Seguir rodando» vuelve al valle.
   Sin errores de la página ni recursos que falten. Uso: node juego/pruebas/sala-control-navegador.mjs [carpeta-de-capturas] */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { servir } from '../herramientas/servidor.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const capturas = process.argv[2] ? path.resolve(process.argv[2]) : null; if (capturas) fs.mkdirSync(capturas, { recursive: true });
const foto = async (p, n) => { if (capturas) await p.screenshot({ path: path.join(capturas, n + '.png') }); };
const srv = await servir(0), nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], ...(process.env.MC_CHROMIUM ? { executablePath: process.env.MC_CHROMIUM } : {}) });
const errores = [];
const sala = p => p.evaluate(() => window.RUN_CITY.estado().sala);
const cuadros = (p, n) => p.evaluate(n => new Promise(ok => { let k = 0; const f = () => (++k >= n ? ok() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
/* los botones que se ven: de 44 px o más, dentro de la pantalla de lado a lado, y el panel sin desbordarse */
const medir = p => p.evaluate(() => {
  const malos = [], W = innerWidth;
  for (const b of document.querySelectorAll('#oficio button')) {
    const r = b.getBoundingClientRect(); if (!r.width || !r.height) continue;
    if (r.height < 44 || r.width < 44) malos.push('pequeño: ' + b.textContent.trim().slice(0, 30) + ' ' + Math.round(r.width) + '×' + Math.round(r.height));
    if (r.left < -0.5 || r.right > W + 0.5) malos.push('de lado: ' + b.textContent.trim().slice(0, 30));
  }
  const panel = document.querySelector('#oficio .mon-panel');
  if (!panel || panel.scrollWidth > W + 1) malos.push('el panel se desborda');
  const barra = document.querySelector('#oficio .mon-barra')?.getBoundingClientRect();
  if (!barra || barra.top < -0.5 || barra.bottom > innerHeight) malos.push('la barra no se ve entera');
  return malos;
});
try {
  const ctx = await nav.newContext({ viewport: { width: 412, height: 860 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }), p = await ctx.newPage();
  p.on('pageerror', e => errores.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) errores.push(m.text()); });
  p.on('response', r => { if (r.status() >= 400) errores.push(r.status() + ' ' + new URL(r.url()).pathname); });
  const g = { mundo: 'valle', posValle: [14627.8, 26012], vehiculo: 'bike', comprados: ['foot', 'bike'], hojas: 10, ajustes: { hora: 'tarde', clima: 'despejado' }, edicionProg: { activa: 'E-01', hechas: [], bienvenidaVista: true } };
  await p.addInitScript(g => { if (!sessionStorage.getItem('s')) { sessionStorage.setItem('s', '1'); localStorage.clear(); localStorage.setItem('runcity.v1.encicla', g); } }, JSON.stringify(g));
  await p.goto(srv.url + '/juego/?edicion=encicla&mundo=valle&trafico=0&sala_s=40');
  await p.waitForFunction(() => window.RUN_CITY && window.RUN_CITY.listo, null, { timeout: 180000 });

  /* ---- 1. desde la portada ---- */
  assert.match(await p.locator('#p-arcade').textContent(), /Sala de Control/, 'la portada anuncia la Sala en «Arcade»');
  await p.locator('#p-arcade').tap();
  await p.locator('#panel [data-sala]').tap();
  await p.waitForSelector('#panel [data-empezar]', { timeout: 20000 });
  const ficha = await p.locator('#panel').textContent();
  assert.match(ficha, /Cata/, 'Cata cuenta la sala'); assert.match(ficha, /Meta: 75\s%/, 'la meta'); assert.match(ficha, /Novedad del día/, 'la novedad del día');
  await foto(p, '1-ficha');
  await p.locator('#panel [data-empezar]').tap();
  await p.waitForFunction(() => window.RUN_CITY.estado().sala?.activo, null, { timeout: 30000 });

  /* ---- 2. el panel sobre el valle ---- */
  await p.waitForSelector('#oficio .mon-est', { timeout: 10000 });
  assert.equal(await p.locator('#oficio .mon-est').count(), 16, '16 estaciones');
  assert.equal(await p.evaluate(() => getComputedStyle(document.querySelector('#oficio .mon-barra')).backgroundColor), 'rgb(16, 38, 30)', 'el estilo del panel cargó');
  assert.ok(await p.evaluate(() => document.getElementById('hud').inert && document.getElementById('lienzo').inert), 'el valle queda inerte detrás');
  assert.deepEqual(await medir(p), [], 'botones de 44 px o más y nada recortado (412 × 860)');
  const s0 = await sala(p);
  await p.waitForFunction(r => window.RUN_CITY.estado().sala.reloj > r + 15, s0.reloj, { timeout: 20000 });
  await foto(p, '2-sala');
  const cerrada = p.locator('#oficio .mon-grid button[data-accion="abrir_estacion"]:not([disabled])').first();
  assert.ok(await cerrada.count(), 'hay una estación cerrada con su botón');
  await cerrada.tap();
  await p.waitForFunction(n => window.RUN_CITY.estado().sala.ordenes > n, s0.ordenes, { timeout: 10000 });
  console.log(`✓ la Sala: 16 estaciones, el día corre (${s0.hora} y sigue) y el Apoyo sale a abrir una cerrada`);

  /* ---- 3. la pausa del panel, el filtro y el horizontal ---- */
  await p.locator('#oficio button[data-accion="pausar"]').tap();
  await p.waitForFunction(() => window.RUN_CITY.estado().sala.pausado, null, { timeout: 10000 });
  const r1 = (await sala(p)).reloj; await cuadros(p, 40);
  assert.equal((await sala(p)).reloj, r1, 'en pausa el día no corre (40 cuadros)');
  await p.locator('#oficio button[data-zona="norte"]').tap();
  await p.waitForFunction(() => document.querySelectorAll('#oficio .mon-est').length === 4, null, { timeout: 10000 });
  await p.locator('#oficio button[data-zona="todas"]').tap();
  await p.waitForFunction(() => document.querySelectorAll('#oficio .mon-est').length === 16, null, { timeout: 10000 });
  await p.setViewportSize({ width: 860, height: 412 }); await cuadros(p, 10);
  assert.deepEqual(await medir(p), [], 'en horizontal (860 × 412) también cabe');
  await foto(p, '3-horizontal');
  await p.setViewportSize({ width: 412, height: 860 }); await cuadros(p, 10);
  await p.locator('#oficio button[data-accion="pausar"]').tap();
  await p.waitForFunction(r => !window.RUN_CITY.estado().sala.pausado && window.RUN_CITY.estado().sala.reloj > r, r1, { timeout: 10000 });
  console.log('✓ la pausa detiene el día; el filtro «Norte» deja 4; en horizontal todo cabe');

  /* ---- 4. «✕» dos veces deja el turno sin récord ---- */
  await p.locator('#oficio button[data-accion="cerrar"]').tap();
  await p.waitForFunction(() => /Toca ✕ otra vez/.test(document.querySelector('#oficio .mon-gomez')?.textContent || ''), null, { timeout: 10000 });
  assert.ok((await sala(p)).activo, 'el primer ✕ solo avisa');
  await p.locator('#oficio button[data-accion="cerrar"]').tap();
  await p.waitForFunction(() => !window.RUN_CITY.estado().sala.activo, null, { timeout: 10000 });
  assert.ok(await p.evaluate(() => document.getElementById('oficio').hidden && !document.getElementById('hud').inert), 'el valle vuelve');
  const g1 = await p.evaluate(() => JSON.parse(localStorage.getItem('runcity.v1.encicla')).edicionProg.modos.monitoreo);
  assert.equal(g1.turnos, 0, 'dejar el turno no cuenta');
  console.log('✓ «✕» avisa la primera vez y deja el turno la segunda, sin récord');

  /* ---- 5. un día entero ---- */
  const hojas0 = await p.evaluate(() => window.RUN_CITY.estado().hojas);
  await p.locator('#b-pausa').tap();
  await p.locator('#z-arcade').tap();
  await p.locator('#panel [data-sala]').tap();
  await p.locator('#panel [data-empezar]').tap();
  await p.waitForFunction(() => window.RUN_CITY.estado().sala?.activo, null, { timeout: 30000 });
  let toques = 0;
  for (let i = 0; i < 2000; i++) {
    const s = await sala(p); if (!s.activo) break;
    const b = p.locator('#oficio .mon-grid button[data-accion]:not([disabled])').first();
    if (await b.count()) { try { await b.tap({ timeout: 1500 }); toques++; } catch (e) { /* el panel se volvió a pintar: se busca otra vez */ } }
    if (i === 40) await foto(p, '4-dia');
    await cuadros(p, 6);
  }
  await p.waitForFunction(() => !document.getElementById('panel').hidden && /Día (cumplido|cerrado)/.test(document.getElementById('panel-titulo').textContent), null, { timeout: 20000 });
  await foto(p, '5-resultado');
  const fin = await p.evaluate(() => ({ s: window.RUN_CITY.estado().sala, hojas: window.RUN_CITY.estado().hojas, g: JSON.parse(localStorage.getItem('runcity.v1.encicla')) }));
  const r = fin.s.resultado;
  assert.equal(r.motivo, 'fin', 'el día terminó a las 22:00');
  assert.ok(toques > 10 && r.abiertas >= 1 && r.movidas > 0, `el jugador de prueba atendió la sala (${toques} toques)`);
  assert.equal(fin.hojas, hojas0 + r.hojas, `las hojas del día llegan a la billetera (+${r.hojas})`);
  assert.equal(fin.g.edicionProg.modos.monitoreo.turnos, 1, 'el turno queda en el guardado');
  assert.equal(fin.g.edicionProg.modos.monitoreo.mejor, r.servicio, 'con su récord');
  assert.ok(await p.locator('#panel [data-otra]').isVisible(), '«↻ Otro turno» a un toque');
  await p.locator('#panel [data-seguir]').tap();
  await p.waitForFunction(() => document.getElementById('panel').hidden && !window.RUN_CITY.estado().pausa, null, { timeout: 10000 });
  console.log(`✓ un día entero: ${r.servicio} % de servicio (meta ${r.objetivo} %), ${r.movidas} bicis movidas, +${r.hojas} ❦ en la billetera y el récord guardado`);
  assert.deepEqual(errores, [], 'sin errores de la página');
  console.log('✓ sala-control-navegador: sin errores de la página ni recursos que falten');
} finally { await nav.close(); srv.cerrar?.(); }
