#!/usr/bin/env node
/* Run City · las carreras de carros en el navegador (13‑dic, N4). Prueba honesta, 412 × 860 táctil, que espera por el estado del
   juego y no por tiempo. Se maneja con las teclas, en el manejo «manubrio»: las flechas de lado giran, la de arriba acelera y la
   de abajo frena.
   1. En la portada de Orbe, «Circuito» abre el panel de los tres modos (cada botón de 44 px o más). «Callejera» arma la carrera
      cerca del jugador:
      - el jugador queda en la parrilla, en el carro de carreras, con cinco rivales;
      - el tráfico se aparta y hay vallas en el borde de la calzada;
      - el HUD de la carrera y los botones del nitro y el derrape se ven, y el de adelantar no (es del gran premio).
   2. Durante la cuenta el carro no se mueve aunque se acelere. Las luces se apagan y empieza la carrera.
   3. Un piloto de prueba maneja con las flechas mirando la guía del juego (la línea 16 m más adelante): avanza 300 m por el
      circuito sin pasar las vallas.
   4. El botón del nitro lo prende.
   5. En la pausa, el reloj de la carrera no corre. «✕ Terminar la carrera» la deja sin récord: el jugador vuelve a su patineta,
      el tráfico vuelve y el HUD de la carrera se va.
   Sin errores de la página ni recursos que falten. Uso: node juego/pruebas/carreras-navegador.mjs [carpeta-de-capturas] */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { servir } from '../herramientas/servidor.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const capturas = process.argv[2] ? path.resolve(process.argv[2]) : null; if (capturas) fs.mkdirSync(capturas, { recursive: true });
const foto = async (p, n) => { if (capturas) await p.screenshot({ path: path.join(capturas, n + '.png') }); };
const GUARDADO = { prologoVisto: true, vehiculo: 'scooter', comprados: ['foot', 'scooter'], ajustes: { manejo: 'manubrio', hora: 'dia', clima: 'despejado' } };
const dif = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
const srv = await servir(0), nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], ...(process.env.MC_CHROMIUM ? { executablePath: process.env.MC_CHROMIUM } : {}) });
const errores = [];
try {
  const ctx = await nav.newContext({ viewport: { width: 412, height: 860 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }), p = await ctx.newPage();
  p.on('pageerror', e => errores.push(String(e)));
  p.on('console', m => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) errores.push(m.text().slice(0, 300)); });
  p.on('response', r => { if (r.status() >= 400) errores.push(r.status() + ' ' + new URL(r.url()).pathname); });
  await p.addInitScript(g => { if (!sessionStorage.getItem('s')) { sessionStorage.setItem('s', '1'); localStorage.clear(); localStorage.setItem('runcity.v1', g); } }, JSON.stringify(GUARDADO));
  await p.goto(srv.url + '/juego/');
  await p.waitForFunction(() => window.RUN_CITY?.listo, null, { timeout: 180000 });
  const E = () => p.evaluate(() => window.RUN_CITY.estado());
  const cuadros = n => p.evaluate(n => new Promise(r => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
  const alto = sel => p.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return Math.min(r.width, r.height); }, sel);

  /* ---- 1. desde la portada ---- */
  await p.locator('#p-mas').tap();
  assert.ok(await p.locator('#p-circuito').isVisible(), 'la portada de Orbe trae «Circuito»');
  const hoja = await p.evaluate(() => { const h = document.querySelector('#portada .hoja'); return h ? { alto: h.scrollHeight, visto: h.clientHeight } : null; });
  if (hoja) assert.ok(hoja.alto <= hoja.visto + 1, `la hoja de la portada cabe sin desplazarse (${hoja.alto} de ${hoja.visto})`);
  await foto(p, '0-portada');
  await p.locator('#p-circuito').tap();
  await p.waitForSelector('#panel [data-circuito="calle"]', { timeout: 30000 });
  for (const id of ['calle', 'pista', 'ovalo']) assert.ok(await alto(`#panel [data-circuito="${id}"]`) >= 44, 'el botón de ' + id + ' mide 44 px o más');
  assert.ok(await alto('#panel [data-ayudas]') >= 44, 'el botón de las ayudas mide 44 px o más');
  await foto(p, '1-panel');
  const vehAntes = (await E()).vehiculo;
  await p.locator('#panel [data-circuito="calle"]').tap();
  await p.waitForFunction(() => window.RUN_CITY.estado().circuito?.activo === true, null, { timeout: 60000 });
  let e = await E(), c = e.circuito;
  assert.equal(c.fase, 'cuenta', 'empieza con la cuenta');
  assert.equal(e.vehiculo, 'auto', 'el jugador va en el carro de carreras');
  assert.equal(c.rivales.length, 5, 'cinco rivales en la parrilla');
  assert.equal(c.trafico, false, 'el tráfico se aparta durante la carrera');
  assert.ok(c.vallas > 500, 'las vallas en el borde de la calzada: ' + c.vallas);
  assert.ok(c.L >= 1400 && c.L <= 3300, 'el circuito mide de 1,4 a 3,3 km: ' + c.L);
  assert.ok(c.total >= 1 && c.total <= 3, 'de 1 a 3 vueltas: ' + c.total);
  assert.ok(await p.locator('#cr-hud').isVisible(), 'el HUD de la carrera se ve');
  for (const b of ['#cr-b-nitro', '#cr-b-derrape']) { assert.ok(await p.locator(b).isVisible(), b + ' se ve'); assert.ok(await alto(b) >= 44, b + ' mide 44 px o más'); }
  assert.ok(!(await p.locator('#cr-b-adelantar').isVisible()), 'adelantar es del gran premio');
  assert.ok(!(await p.locator('#b-vehiculo').isVisible()), 'en la carrera no se cambia de vehículo');

  /* ---- 2. la cuenta: acelerar no mueve el carro ---- */
  const x0 = e.x, z0 = e.z;
  await p.keyboard.down('ArrowUp');
  await p.waitForFunction(() => window.RUN_CITY.estado().circuito.luces >= 3, null, { timeout: 30000 });
  await foto(p, '2-cuenta');
  e = await E();
  assert.ok(Math.hypot(e.x - x0, e.z - z0) < 0.3, 'en la cuenta el carro no se mueve aunque se acelere: ' + Math.hypot(e.x - x0, e.z - z0).toFixed(2));
  await p.waitForFunction(() => window.RUN_CITY.estado().circuito.fase === 'carrera', null, { timeout: 30000 });

  /* ---- 3. el piloto de prueba: sigue la guía y frena para las curvas ---- */
  const abajo = new Set(['ArrowUp']);
  const apretar = async teclas => { for (const k of [...abajo]) if (!teclas.includes(k)) { await p.keyboard.up(k); abajo.delete(k); } for (const k of teclas) if (!abajo.has(k)) { await p.keyboard.down(k); abajo.add(k); } };
  const s0 = (await E()).circuito.s; let recorrido = 0, sAntes = s0, peorD = 0, vMax = 0, nitro = false, pasos0 = (await E()).pasos;
  while (recorrido < 300) {
    e = await E(); c = e.circuito;
    assert.ok(c?.activo, 'la carrera sigue');
    assert.ok((e.pasos - pasos0) / 60 < 90, 'en 90 s de juego el piloto avanza 300 m; lleva ' + Math.round(recorrido));
    const ds = ((c.s - sAntes + c.L * 1.5) % c.L) - c.L / 2; recorrido += ds; sAntes = c.s;
    peorD = Math.max(peorD, Math.abs(c.d) - c.ancho / 2); vMax = Math.max(vMax, e.velocidad);
    const err = dif(e.rumbo, c.guia), teclas = [];
    if (err > 0.04) teclas.push('ArrowRight'); else if (err < -0.04) teclas.push('ArrowLeft');
    teclas.push(e.velocidad > c.vMeta + 1.5 ? 'ArrowDown' : 'ArrowUp');
    await apretar(teclas);
    /* ---- 4. el nitro, con su botón, ya en marcha ---- */
    if (!nitro && recorrido > 120 && c.nitro >= 0.3) { await p.locator('#cr-b-nitro').tap(); await p.waitForFunction(() => window.RUN_CITY.estado().circuito.nitroActivo, null, { timeout: 10000 }); nitro = true; await foto(p, '3-nitro'); }
    await p.waitForTimeout(60);
  }
  await apretar([]);
  assert.ok(peorD <= 0.01, 'el carro nunca pasa las vallas: ' + peorD.toFixed(2));
  assert.ok(vMax > 15, 'el carro de carreras anda: hasta ' + (vMax * 3.6).toFixed(0) + ' km/h');
  assert.ok(nitro, 'el nitro se prendió con su botón');

  /* ---- 5. la pausa congela la carrera; terminarla devuelve todo ---- */
  await p.locator('#b-pausa').tap();
  await p.waitForSelector('#z-circuito-fin', { timeout: 15000 });
  const t1 = (await E()).circuito.t; await cuadros(30); const t2 = (await E()).circuito.t;
  assert.equal(t2, t1, 'en la pausa el reloj de la carrera no corre');
  assert.ok(await alto('#z-circuito-fin') >= 44, 'el botón de terminar mide 44 px o más');
  await foto(p, '4-pausa');
  await p.locator('#z-circuito-fin').tap();
  await p.waitForFunction(() => window.RUN_CITY.estado().circuito?.activo === false, null, { timeout: 15000 });
  e = await E();
  assert.equal(e.vehiculo, vehAntes, 'vuelve a su vehículo: ' + e.vehiculo);
  assert.equal(e.circuito.ultimo, null, 'terminar a la mitad no deja resultado');
  assert.ok(!(await p.locator('#cr-hud').isVisible()), 'el HUD de la carrera se va');
  assert.ok(!(await p.evaluate(() => document.body.classList.contains('en-circuito'))), 'el cuerpo ya no está en modo carrera');
  assert.ok(await p.locator('#b-vehiculo').isVisible(), 'vuelve el botón del vehículo');
  const rec = await p.evaluate(() => JSON.parse(localStorage.getItem('runcity.v1')).carreras);
  assert.equal(rec.calle.corridas, 0, 'una carrera dejada a la mitad no cuenta');
  assert.deepEqual(errores, [], 'sin errores de la página');
  console.log(`✓ carreras: la callejera en un circuito de ${c.L} m con ${c.vallas} vallas; el piloto anduvo ${Math.round(recorrido)} m hasta ${(vMax * 3.6).toFixed(0)} km/h sin pasar las vallas, con el nitro; la pausa congela y terminar devuelve todo`);
} finally { await nav.close(); srv.cerrar?.(); srv.close?.(); }
