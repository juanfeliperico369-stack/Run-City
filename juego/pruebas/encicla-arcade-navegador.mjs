#!/usr/bin/env node
/* Run City · los modos arcade de EnCicla 3D en el navegador (6‑dic, noche). Prueba honesta, 412 × 860 táctil, que espera por el
   estado del juego y no por tiempo. Se maneja con las teclas, en el manejo «manubrio»: las flechas de lado giran y la de arriba
   acelera.
   1. En la portada de EnCicla, «Arcade» abre el panel de los tres modos. «Préstamo» empieza ahí mismo, en la estación del
      Parque Berrío:
      - el HUD muestra el turno y el reloj;
      - hay una baliza y una ruta en el GPS;
      - al rodar, el reloj baja.
      Desde la pausa, «✕ Terminar» lo deja sin récord, y la misión de la edición vuelve al HUD.
   2. Desde la pausa, «Arcade» y el tramo 1 de la Bajada de Las Palmas:
      - la pantalla de carga lleva al Alto;
      - durante la cuenta la bici no se mueve, aunque se acelere;
      - después, un ciclista de prueba baja con las flechas hacia el aro que sigue;
      - pasa al menos el primer control, que suma tiempo, y va más rápido que la bici en plano (el empujón de la bajada).
   Sin errores de la página ni recursos que falten. Uso: node juego/pruebas/encicla-arcade-navegador.mjs [carpeta-de-capturas] */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { servir } from '../herramientas/servidor.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const AQUI = path.dirname(fileURLToPath(import.meta.url)), RAIZ = path.join(AQUI, '..', '..');
const bajada = JSON.parse(fs.readFileSync(path.join(RAIZ, 'contenido', 'encicla', 'bajada-palmas.json'), 'utf8'));
const capturas = process.argv[2] ? path.resolve(process.argv[2]) : null; if (capturas) fs.mkdirSync(capturas, { recursive: true });
const foto = async (p, n) => { if (capturas) await p.screenshot({ path: path.join(capturas, n + '.png') }); };
const srv = await servir(0), nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], ...(process.env.MC_CHROMIUM ? { executablePath: process.env.MC_CHROMIUM } : {}) });
const errores = [];
const estado = p => p.evaluate(() => { const e = window.RUN_CITY.estado(); return { a: e.arcade, j: { x: e.x, z: e.z, rumbo: e.rumbo, velocidad: e.velocidad }, gps: e.gps, mision: document.getElementById('mision-nombre').textContent, misionVisible: !document.getElementById('mision').hidden }; });
try {
  const ctx = await nav.newContext({ viewport: { width: 412, height: 860 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }), p = await ctx.newPage();
  p.on('pageerror', e => errores.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) errores.push(m.text()); });
  p.on('response', r => { if (r.status() >= 400) errores.push(r.status() + ' ' + new URL(r.url()).pathname); });
  /* una partida de EnCicla guardada en bici, en la estación del Parque Berrío, con el manejo «manubrio» */
  const g = { mundo: 'valle', posValle: [14627.8, 26012], vehiculo: 'bike', comprados: ['foot', 'bike'], hojas: 0, ajustes: { manejo: 'manubrio', hora: 'tarde', clima: 'despejado' }, edicionProg: { activa: 'E-01', hechas: [], bienvenidaVista: true } };
  await p.addInitScript(g => { if (!sessionStorage.getItem('s')) { sessionStorage.setItem('s', '1'); localStorage.clear(); localStorage.setItem('runcity.v1.encicla', g); } }, JSON.stringify(g));
  await p.goto(srv.url + '/juego/?edicion=encicla&mundo=valle&trafico=0');
  await p.waitForFunction(() => window.RUN_CITY && window.RUN_CITY.listo, null, { timeout: 180000 });

  /* ---- 1. el Préstamo ---- */
  assert.ok(await p.locator('#p-arcade').isVisible(), 'la portada de EnCicla trae «Arcade»');
  await foto(p, '0-portada');
  await p.locator('#p-arcade').tap();
  await p.waitForFunction(() => document.querySelectorAll('#panel [data-arcade]').length === 3, null, { timeout: 10000 });
  await foto(p, '1-panel');
  await p.locator('#panel [data-arcade="prestamo"]').tap();
  await p.waitForFunction(() => { const a = window.RUN_CITY.estado().arcade; return a?.activo && a.modo === 'prestamo'; }, null, { timeout: 120000 });
  const s0 = await estado(p);
  assert.ok(s0.misionVisible && s0.mision.startsWith('🚲 Préstamo · 1/4'), 'el HUD muestra el turno: ' + s0.mision);
  assert.equal(s0.a.balizas, 1, 'una baliza en la estación de destino'); assert.ok(s0.gps.activo && s0.gps.metros > 0, 'y una ruta en el GPS');
  await p.keyboard.down('ArrowUp');
  await p.waitForFunction(() => window.RUN_CITY.estado().arcade.t > 4, null, { timeout: 120000 });
  await p.keyboard.up('ArrowUp');
  const s1 = await estado(p);
  assert.ok(s1.a.reloj < s0.a.reloj - 3, 'el reloj baja al rodar: ' + s0.a.reloj + ' → ' + s1.a.reloj);
  assert.ok(Math.hypot(s1.j.x - s0.j.x, s1.j.z - s0.j.z) > 5, 'la bici se movió');
  await foto(p, '2-prestamo');
  await p.locator('#b-pausa').tap();
  await p.locator('#z-arcade-fin').tap();
  await p.waitForFunction(() => { const a = window.RUN_CITY.estado().arcade; return !a.activo && a.resultado?.motivo === 'salir'; }, null, { timeout: 20000 });
  await p.waitForFunction(() => /^E-\d+/.test(document.getElementById('mision-nombre').textContent), null, { timeout: 20000 });
  console.log(`✓ el Préstamo: desde la portada, el destino a ${Math.round(s0.gps.metros)} m de ruta con ${Math.round(s0.a.reloj)} s, el reloj baja al rodar y «✕ Terminar» devuelve la misión de la edición`);

  /* ---- 2. la Bajada de Las Palmas, tramo 1 ---- */
  await p.locator('#b-pausa').tap();
  await p.locator('#z-arcade').tap();
  await p.waitForFunction(() => document.querySelectorAll('#panel [data-tramo]').length === 4, null, { timeout: 30000 });
  await p.locator('#panel [data-tramo="alto"]').tap();
  await p.waitForFunction(() => { const a = window.RUN_CITY.estado().arcade; return a?.activo && a.modo === 'palmas' && a.congelado; }, null, { timeout: 180000 });
  const c0 = await estado(p), salida = bajada.puntos[0];
  assert.ok(Math.hypot(c0.j.x - salida[0], c0.j.z - salida[1]) < 40, 'en la salida del Alto: ' + Math.round(c0.j.x) + ', ' + Math.round(c0.j.z));
  await p.keyboard.down('ArrowUp');   /* durante la cuenta, acelerar no mueve la bici */
  await p.waitForFunction(() => !window.RUN_CITY.estado().arcade.congelado, null, { timeout: 30000 });
  const c1 = await estado(p);
  assert.ok(Math.hypot(c1.j.x - c0.j.x, c1.j.z - c0.j.z) < 1.5, 'quieta durante la cuenta');
  /* el ciclista de prueba sigue la vía, como quien mira la línea del GPS: apunta a un punto del camino unos 30 m adelante del
     punto del camino más cercano, acelera siempre y gira con las flechas (en el manejo «manubrio», la derecha sube el rumbo).
     Mira el estado cada 80 ms y se detiene al pasar el segundo control o a los 150 s del modo */
  const via = bajada.puntos.filter(q => q[3] <= bajada.tramos[0].hasta_m + 20);
  let lado = null, vmax = 0, k = 0;
  const pulsar = async l => { if (l === lado) return; if (lado) await p.keyboard.up(lado); if (l) await p.keyboard.down(l); lado = l; };
  for (let i = 0; i < 4000; i++) {
    const s = await estado(p); if (!s.a.activo || s.a.control >= 2 || s.a.t > 150) break;
    vmax = Math.max(vmax, s.j.velocidad || 0);
    for (let m = k; m < Math.min(via.length, k + 40); m++) if (Math.hypot(via[m][0] - s.j.x, via[m][1] - s.j.z) < Math.hypot(via[k][0] - s.j.x, via[k][1] - s.j.z)) k = m;
    const ob = via[Math.min(via.length - 1, k + 3)], rumbo = Math.atan2(ob[0] - s.j.x, ob[1] - s.j.z);
    const err = Math.atan2(Math.sin(rumbo - s.j.rumbo), Math.cos(rumbo - s.j.rumbo));
    await pulsar(err > 0.07 ? 'ArrowRight' : err < -0.07 ? 'ArrowLeft' : null);
    if (i === 60) await foto(p, '3-bajada');
    await p.waitForTimeout(80);
  }
  await pulsar(null); await p.keyboard.up('ArrowUp');
  const c2 = await estado(p);
  assert.ok(c2.a.control >= 1, 'pasó al menos el primer control: ' + JSON.stringify({ control: c2.a.control, t: c2.a.t, reloj: c2.a.reloj, activo: c2.a.activo, x: c2.j.x, z: c2.j.z }));
  assert.ok(vmax > 11.5, 'más rápido que la bici en plano (11 m/s): ' + vmax.toFixed(1));
  await foto(p, '4-control');
  console.log(`✓ la Bajada: el Alto, la cuenta sin moverse, ${c2.a.control} controles pasados con las flechas y ${Math.round(vmax * 3.6)} km/h de punta`);
  if (c2.a.activo) { await p.locator('#b-pausa').tap(); await p.locator('#z-arcade-fin').tap(); await p.waitForFunction(() => !window.RUN_CITY.estado().arcade.activo, null, { timeout: 20000 }); }
  assert.deepEqual(errores, [], 'sin errores de la página');
  console.log('✓ encicla-arcade-navegador: sin errores de la página ni recursos que falten');
} finally { await nav.close(); srv.cerrar?.(); srv.close?.(); }
