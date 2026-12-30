#!/usr/bin/env node
/* Run City · los Miradores y el Maquinista en el valle (6‑dic, noche; desde la 0.54, A7, modos de El Transporte Público en Run City). Prueba honesta, 412 × 860 táctil, que espera
   por el estado del juego y no por tiempo.
   1. En la portada del valle, «Miradores» abre la primera vista, el valle entero: el valle de lejos se ve, la interfaz del
      juego se aparta y queda la tarjeta. «Siguiente ▶» pasa a la vista desde el aire sobre el Centro. «Solo mirar» pliega los
      datos. Tres vistas más allá está el cerro Nutibara, con el ojo en la cima; la luz pasa al atardecer. «✕ Salir» devuelve
      el juego como estaba, con su hora.
   2. Desde la pausa, «🎛 Maquinista» empieza un turno en la estación con rieles más cercana. Con la flecha arriba (la palanca)
      el tren arranca; el botón ▼ del tablero baja una muesca; ✕ deja el turno y el jugador baja en la estación siguiente.
   Sin errores de la página ni recursos que falten. Uso: node juego/pruebas/miradores-maquinista.mjs [carpeta-de-capturas] */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { servir } from '../herramientas/servidor.mjs';
import { normalizarIndice } from '../../comun/sector-formato.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const AQUI = path.dirname(fileURLToPath(import.meta.url)), RAIZ = path.join(AQUI, '..', '..');
const I = normalizarIndice(JSON.parse(fs.readFileSync(path.join(RAIZ, 'mundo', 'valle', 'ciudad', 'indice.json'), 'utf8')));
const berrio = I.estaciones.find(e => e.linea === 'A' && /Berr[ií]o/.test(e.nombre));
assert.ok(berrio, 'la estación Parque Berrío de la línea A');
const capturas = process.argv[2] ? path.resolve(process.argv[2]) : null; if (capturas) fs.mkdirSync(capturas, { recursive: true });
const foto = async (p, n) => { if (capturas) await p.screenshot({ path: path.join(capturas, n + '.png') }); };
const srv = await servir(0), nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], ...(process.env.MC_CHROMIUM ? { executablePath: process.env.MC_CHROMIUM } : {}) });
const errores = [];
try {
  const ctx = await nav.newContext({ viewport: { width: 412, height: 860 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }), p = await ctx.newPage();
  p.on('pageerror', e => errores.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) errores.push(m.text()); });
  p.on('response', r => { if (r.status() >= 400) errores.push(r.status() + ' ' + new URL(r.url()).pathname); });
  /* una partida del valle guardada en la calle, a unos 30 m de la estación Parque Berrío */
  const g = { mundo: 'valle', posValle: [berrio.posicion[0] + 20, berrio.posicion[1] - 22], vehiculo: 'foot', comprados: ['foot'], creditos: 0, ajustes: { manejo: 'libre', hora: 'tarde', clima: 'despejado' }, edicionProg: { activa: 'T-01', hechas: [], bienvenidaVista: true } };
  await p.addInitScript(g => { if (!sessionStorage.getItem('s')) { sessionStorage.setItem('s', '1'); localStorage.clear(); localStorage.setItem('runcity.v1', g); } }, JSON.stringify(g));
  await p.goto(srv.url + '/juego/?mundo=valle&trafico=0');   /* A7 (0.54): ya en Run City, sin ?edicion= */
  await p.waitForFunction(() => window.RUN_CITY && window.RUN_CITY.listo, null, { timeout: 180000 });

  /* ---- 1. los Miradores ---- */
  await p.locator('#p-mas').tap();
  assert.ok(await p.locator('#p-maquinista').isVisible() && await p.locator('#p-contemplar').isVisible(), 'la portada del valle trae el Maquinista y los Miradores');
  await foto(p, '0-portada');
  await p.locator('#p-contemplar').tap();
  await p.waitForFunction(() => { const s = window.RUN_CITY.estado().paseo; return s.activo && s.vista === 'valle' && s.t > 3; }, null, { timeout: 120000 });
  const v1 = await p.evaluate(() => ({ s: window.RUN_CITY.estado().paseo, hud: document.getElementById('hud').hidden, tarjeta: !document.getElementById('contemplar').hidden, nombre: document.getElementById('ct-nombre').textContent, alto: document.getElementById('ct-alto').textContent, cam: window.RUN_CITY.estado().camara }));
  assert.ok(v1.hud && v1.tarjeta, 'la interfaz se aparta y queda la tarjeta');
  assert.equal(v1.nombre, 'Todo el Valle de Aburrá');
  assert.ok(/m sobre el Parque Berrío/.test(v1.alto) && v1.s.ojo.y > 3000, 'muy alto sobre el valle: ' + v1.alto);
  await foto(p, '1-valle');
  await p.locator('#ct-sig').tap();
  await p.waitForFunction(() => { const s = window.RUN_CITY.estado().paseo; return s.activo && s.vista === 'aire-centro' && s.t > 3; }, null, { timeout: 60000 });
  const v2 = await p.evaluate(() => window.RUN_CITY.estado().paseo);
  assert.ok(v2.ojo.y > 1800 && v2.ojo.y < 2400, 'el dron va a unos 430 m sobre el Centro: ' + Math.round(v2.ojo.y));
  await foto(p, '2-aire-centro');
  await p.locator('#ct-plegar').tap();
  await p.waitForFunction(() => window.RUN_CITY.estado().paseo.plegada, null, { timeout: 5000 });
  await foto(p, '3-solo-mirar');
  /* tres vistas más adelante, el cerro Nutibara: el ojo en la cima, mirando al Centro; con la luz del atardecer */
  for (const id of ['aire-rio', 'aire-poblado', 'nutibara']) { await p.locator('#ct-sig').tap(); await p.waitForFunction(id => window.RUN_CITY.estado().paseo.vista === id, id, { timeout: 20000 }); }
  await p.locator('#ct-luz').tap();
  await p.waitForFunction(() => { const e = window.RUN_CITY.estado(); return e.paseo.vista === 'nutibara' && e.paseo.t > 6 && e.ambiente.hora > 17 && e.ambiente.hora < 18.5; }, null, { timeout: 60000 });
  const v3 = await p.evaluate(() => window.RUN_CITY.estado().paseo);
  assert.equal(v3.tipo, 'cerro'); assert.ok(Math.hypot(v3.ojo.x - 13265, v3.ojo.z - 24386) < 1, 'el ojo en la cima del Nutibara');
  await foto(p, '5-nutibara-atardecer');
  await p.locator('#ct-salir').tap();
  await p.waitForFunction(() => { const e = window.RUN_CITY.estado(); return !e.paseo.activo && !document.getElementById('hud').hidden && document.getElementById('contemplar').hidden; }, null, { timeout: 20000 });
  const horaFin = await p.evaluate(() => window.RUN_CITY.estado().ambiente.hora);
  assert.ok(Math.abs(horaFin - 16.5) < 0.6, 'al salir vuelve la hora de antes (la tarde fija): ' + horaFin);
  console.log(`✓ los Miradores: desde la portada, el valle entero a ${Math.round(v1.s.ojo.y)} m («${v1.alto}»), el aire sobre el Centro, «Solo mirar», el Nutibara al atardecer y la salida al juego con la hora de antes`);

  /* ---- 2. el Maquinista ---- */
  await p.locator('#b-pausa').tap();
  await p.locator('#z-maquinista').tap();
  await p.waitForFunction(() => { const s = window.RUN_CITY.estado().paseo; return s.activo && s.muesca === 'N' && !document.getElementById('tablero-maq').hidden; }, null, { timeout: 120000 });
  const m0 = await p.evaluate(() => window.RUN_CITY.estado().paseo);
  await p.keyboard.down('ArrowUp');
  await p.waitForFunction(() => { const s = window.RUN_CITY.estado().paseo; return s.activo && s.muesca === 'P4'; }, null, { timeout: 20000 });
  await p.keyboard.up('ArrowUp');
  await p.waitForFunction(() => { const s = window.RUN_CITY.estado().paseo; return s.activo && s.velocidad > 8; }, null, { timeout: 60000 });
  await foto(p, '4-maquinista');
  await p.locator('#tm-menos').tap();
  await p.waitForFunction(() => window.RUN_CITY.estado().paseo.muesca === 'P3', null, { timeout: 5000 });
  const m1 = await p.evaluate(() => window.RUN_CITY.estado().paseo);
  await p.locator('#tm-salir').tap();
  await p.waitForFunction(() => { const e = window.RUN_CITY.estado(); return !e.paseo.activo && document.getElementById('tablero-maq').hidden; }, null, { timeout: 120000 });
  console.log(`✓ el Maquinista: el turno sale de ${m0.desde} (línea ${m0.linea}) hacia ${m0.hasta}; con la flecha arriba va a P4 y a ${Math.round(m1.velocidad * 3.6)} km/h, ▼ baja a P3 y ✕ deja el turno`);
  assert.deepEqual(errores, [], 'sin errores de la página');
  console.log('✓ miradores-maquinista: sin errores de la página ni recursos que falten');
} finally { await nav.close(); srv.cerrar?.(); srv.close?.(); }
