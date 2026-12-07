#!/usr/bin/env node
/* Run City · el Puesto de Control de El Metro 3D en el navegador (7‑dic). Prueba honesta, 412 × 860 táctil, que espera por el
   estado del juego y no por tiempo. Con ?puesto_s=60 el turno dura 60 s de verdad: corre igual, minuto a minuto, solo que más
   rápido (el turno de 6 minutos lo prueba entero juego/pruebas/puesto-control.mjs, sin navegador).
   1. Portada → «Puesto de Control»: la ficha con Rosalba, el enclavamiento y la meta; «▶ Empezar el turno».
   2. El panel cubre el valle:
      - las tres pestañas, la aguja y los trenes de la Línea A, con el estilo del panel cargado;
      - botones de 44 px o más, nada recortado ni de lado;
      - el mundo queda inerte detrás y el reloj del turno corre.
      Se toca «▶ Despachar tren» en el A-01: sale, y la aguja vuelve sola a Recto.
   3. Las pestañas: se toca la B, y con la tecla 3 se pasa al tranvía.
   4. La pausa del panel detiene el reloj (se cuenta por cuadros dibujados, no por segundos). En horizontal (860 × 412) todo
      cabe igual. «▶» sigue el turno.
   5. «✕» una vez avisa; dos veces deja el turno sin récord y el valle vuelve.
   6. Un turno entero, desde la pausa del juego, con un jugador que toca en el panel la orden que daría el jugador de prueba
      (cambia de pestaña si hace falta). Al cerrar:
      - el resultado, con la puntualidad y los créditos;
      - los créditos en la billetera y el récord en el guardado;
      - «Seguir en el valle» vuelve al valle.
   Sin errores de la página ni recursos que falten. Uso: node juego/pruebas/puesto-control-navegador.mjs [carpeta-de-capturas] */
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
const puesto = p => p.evaluate(() => window.RUN_CITY.estado().puesto);
const cuadros = (p, n) => p.evaluate(n => new Promise(ok => { let k = 0; const f = () => (++k >= n ? ok() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
/* los botones que se ven: de 44 px o más, dentro de la pantalla de lado a lado, y el panel sin desbordarse */
const medir = p => p.evaluate(() => {
  const malos = [], W = innerWidth;
  for (const b of document.querySelectorAll('#oficio button')) {
    const r = b.getBoundingClientRect(); if (!r.width || !r.height) continue;
    if (r.height < 44 || r.width < 44) malos.push('pequeño: ' + b.textContent.trim().slice(0, 30) + ' ' + Math.round(r.width) + '×' + Math.round(r.height));
    if (r.left < -0.5 || r.right > W + 0.5) malos.push('de lado: ' + b.textContent.trim().slice(0, 30));
  }
  const panel = document.querySelector('#oficio .pc-panel');
  if (!panel || panel.scrollWidth > W + 1) malos.push('el panel se desborda');
  const barra = document.querySelector('#oficio .pc-barra')?.getBoundingClientRect();
  if (!barra || barra.top < -0.5 || barra.bottom > innerHeight) malos.push('la barra no se ve entera');
  return malos;
});
try {
  const ctx = await nav.newContext({ viewport: { width: 412, height: 860 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }), p = await ctx.newPage();
  p.on('pageerror', e => errores.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) errores.push(m.text()); });
  p.on('response', r => { if (r.status() >= 400) errores.push(r.status() + ' ' + new URL(r.url()).pathname); });
  const g = { mundo: 'valle', posValle: [14627.8, 26012], vehiculo: 'foot', comprados: ['foot'], creditos: 50, ajustes: { manejo: 'libre', hora: 'tarde', clima: 'despejado' }, edicionProg: { activa: 'T-01', hechas: [], bienvenidaVista: true } };
  await p.addInitScript(g => { if (!sessionStorage.getItem('s')) { sessionStorage.setItem('s', '1'); localStorage.clear(); localStorage.setItem('runcity.v1.metro', g); } }, JSON.stringify(g));
  await p.goto(srv.url + '/juego/?edicion=metro&mundo=valle&trafico=0&puesto_s=60');
  await p.waitForFunction(() => window.RUN_CITY && window.RUN_CITY.listo, null, { timeout: 180000 });

  /* ---- 1. desde la portada ---- */
  assert.ok(await p.locator('#p-puesto').isVisible(), 'la portada de El Metro trae el Puesto de Control');
  const portada = await p.evaluate(() => { const h = document.querySelector('#portada .hoja'); return { alto: h.scrollHeight, visto: h.clientHeight, bolsillo: getComputedStyle(document.getElementById('p-bolsillo')).gridColumnStart }; });
  assert.ok(portada.alto <= portada.visto + 1, `la hoja de la portada no crece: cabe sin desplazarse (${portada.alto} de ${portada.visto})`);
  assert.equal(portada.bolsillo, 'auto', 'la racha de bolsillo comparte fila con el Puesto');
  await foto(p, '0-portada');
  await p.locator('#p-puesto').tap();
  await p.waitForSelector('#panel [data-empezar]', { timeout: 20000 });
  const ficha = await p.locator('#panel').textContent();
  assert.match(ficha, /Rosalba/, 'Rosalba cuenta el puesto'); assert.match(ficha, /Meta: 90\s%/, 'la meta'); assert.match(ficha, /Desvío/, 'el enclavamiento');
  await foto(p, '1-ficha');
  await p.locator('#panel [data-empezar]').tap();
  await p.waitForFunction(() => window.RUN_CITY.estado().puesto?.activo, null, { timeout: 30000 });

  /* ---- 2. el panel sobre el valle ---- */
  await p.waitForSelector('#oficio .pc-panel', { timeout: 10000 });
  assert.equal(await p.locator('#oficio .pc-tab').count(), 3, 'tres pestañas: A, B y tranvía');
  assert.equal(await p.locator('#oficio [data-aguja-card]').count(), 1, 'la aguja de la Línea A');
  assert.equal(await p.evaluate(() => getComputedStyle(document.querySelector('#oficio .pc-barra')).backgroundColor), 'rgb(12, 19, 24)', 'el estilo del panel cargó');
  assert.ok(await p.evaluate(() => document.getElementById('hud').inert && document.getElementById('lienzo').inert), 'el valle queda inerte detrás');
  assert.deepEqual(await medir(p), [], 'botones de 44 px o más y nada recortado (412 × 860)');
  await foto(p, '2-puesto');
  const a01 = p.locator('#oficio button[data-accion="despachar_tren"][data-tren="A-01"]');
  assert.ok(await a01.isEnabled(), 'el A-01 está listo a las 4:30');
  await a01.tap();
  await p.waitForFunction(() => window.RUN_CITY.estado().puesto.despachos >= 1, null, { timeout: 15000 });
  await p.waitForFunction(() => { const a = window.RUN_CITY.estado().puesto.agujas.find(x => x.linea === 'A'); return a.posicion === 'recto' && a.abierta; }, null, { timeout: 15000 });
  /* el panel se pinta 4 veces por segundo: se espera a que la tarjeta de la aguja lo muestre */
  await p.waitForFunction(() => /Vía libre/.test(document.querySelector('#oficio [data-aguja-card] .pc-badge')?.textContent || ''), null, { timeout: 10000 });
  console.log('✓ el Puesto: tres pestañas, la aguja de la A, y el A-01 sale; la aguja vuelve sola a Recto');

  /* ---- 3. las pestañas ---- */
  await p.locator('#oficio button[data-linea="B"]').tap();
  await p.waitForFunction(() => document.querySelector('#oficio button[data-linea="B"]')?.getAttribute('aria-selected') === 'true', null, { timeout: 10000 });
  assert.ok(await p.evaluate(() => [...document.querySelectorAll('#oficio [data-tren-card]')].every(e => e.dataset.trenCard.startsWith('B-'))), 'en la B, solo trenes de la B');
  await p.keyboard.press('3');
  await p.waitForFunction(() => window.RUN_CITY.estado().puesto.linea === 'T', null, { timeout: 10000 });
  console.log('✓ las pestañas: la B con el dedo y el tranvía con la tecla 3');

  /* ---- 4. la pausa del panel y el horizontal ---- */
  await p.locator('#oficio button[data-accion="pausar"]').tap();
  await p.waitForFunction(() => window.RUN_CITY.estado().puesto.pausado, null, { timeout: 10000 });
  const r1 = (await puesto(p)).reloj; await cuadros(p, 40);
  assert.equal((await puesto(p)).reloj, r1, 'en pausa el turno no corre (40 cuadros)');
  await p.setViewportSize({ width: 860, height: 412 }); await cuadros(p, 10);
  assert.deepEqual(await medir(p), [], 'en horizontal (860 × 412) también cabe');
  await foto(p, '3-horizontal');
  await p.setViewportSize({ width: 412, height: 860 }); await cuadros(p, 10);
  await p.locator('#oficio button[data-accion="pausar"]').tap();
  await p.waitForFunction(r => !window.RUN_CITY.estado().puesto.pausado && window.RUN_CITY.estado().puesto.reloj > r, r1, { timeout: 10000 });
  console.log('✓ la pausa detiene el turno; en horizontal todo cabe');

  /* ---- 5. «✕» dos veces deja el turno sin récord ---- */
  await p.locator('#oficio button[data-accion="cerrar"]').tap();
  await p.waitForFunction(() => /Toca ✕ otra vez/.test(document.querySelector('#oficio .pc-rosalba')?.textContent || ''), null, { timeout: 10000 });
  assert.ok((await puesto(p)).activo, 'el primer ✕ solo avisa');
  await p.locator('#oficio button[data-accion="cerrar"]').tap();
  await p.waitForFunction(() => !window.RUN_CITY.estado().puesto.activo, null, { timeout: 10000 });
  assert.ok(await p.evaluate(() => document.getElementById('oficio').hidden && !document.getElementById('hud').inert), 'el valle vuelve');
  const g1 = await p.evaluate(() => JSON.parse(localStorage.getItem('runcity.v1.metro')).edicionProg.modos.puesto);
  assert.equal(g1.turnos, 0, 'dejar el turno no cuenta');
  console.log('✓ «✕» avisa la primera vez y deja el turno la segunda, sin récord');

  /* ---- 6. un turno entero ---- */
  const creditos0 = await p.evaluate(() => window.RUN_CITY.estado().creditos);
  await p.locator('#b-pausa').tap();
  await p.locator('#z-puesto').tap();
  await p.locator('#panel [data-empezar]').tap();
  await p.waitForFunction(() => window.RUN_CITY.estado().puesto?.activo, null, { timeout: 30000 });
  let toques = 0;
  for (let i = 0; i < 3000; i++) {
    const s = await puesto(p); if (!s.activo) break;
    const ev = s.sugerencia;
    if (ev) {
      try {
        if (ev.lineaId && ev.lineaId !== s.linea) { await p.locator(`#oficio button[data-linea="${ev.lineaId}"]`).tap({ timeout: 1500 }); toques++; }
        else {
          const sel = ev.trenId ? `#oficio button[data-accion="${ev.tipo}"][data-tren="${ev.trenId}"]` : `#oficio button[data-accion="${ev.tipo}"][data-aguja="${ev.agujaId}"]`;
          await p.locator(sel).tap({ timeout: 1500 }); toques++;
        }
      } catch (e) { /* el panel se volvió a pintar o la orden ya no hace falta: se pregunta otra vez */ }
    }
    if (i === 60) await foto(p, '4-turno');
    await cuadros(p, 3);
  }
  await p.waitForFunction(() => !document.getElementById('panel').hidden && /Turno (cumplido|cerrado)|Relevo/.test(document.getElementById('panel-titulo').textContent), null, { timeout: 20000 });
  await foto(p, '5-resultado');
  const fin = await p.evaluate(() => ({ s: window.RUN_CITY.estado().puesto, creditos: window.RUN_CITY.estado().creditos, g: JSON.parse(localStorage.getItem('runcity.v1.metro')), titulo: document.getElementById('panel-titulo').textContent }));
  const r = fin.s.resultado;
  assert.equal(r.motivo, 'fin', 'el turno terminó a las 10:30');
  assert.ok(toques > 20 && r.despachos >= 13, `el jugador atendió el puesto (${toques} toques, ${r.despachos} trenes despachados)`);
  assert.ok(r.faltas <= 1, 'sin rutas equivocadas (o una, por un toque que llegó tarde)');
  assert.ok(r.puntualidad > 50, `la red anduvo (${r.puntualidad} %)`);
  assert.equal(fin.creditos, creditos0 + r.creditos, `los créditos del turno llegan a la billetera (+${r.creditos})`);
  assert.equal(fin.g.edicionProg.modos.puesto.turnos, 1, 'el turno queda en el guardado');
  assert.equal(fin.g.edicionProg.modos.puesto.mejor, r.puntualidad, 'con su récord');
  assert.ok(await p.locator('#panel [data-otra]').isVisible(), '«↻ Otro turno» a un toque');
  await p.locator('#panel [data-seguir]').tap();
  await p.waitForFunction(() => document.getElementById('panel').hidden && !window.RUN_CITY.estado().pausa, null, { timeout: 10000 });
  console.log(`✓ un turno entero: ${r.puntualidad} % de puntualidad (meta ${r.objetivo} %), ${r.despachos} trenes despachados, ${r.guardados} de ${r.refuerzos} refuerzos guardados, +${r.creditos} ◈ en la billetera y el récord guardado («${fin.titulo}»)`);
  assert.deepEqual(errores, [], 'sin errores de la página');
  console.log('✓ puesto-control-navegador: sin errores de la página ni recursos que falten');
} finally { await nav.close(); srv.cerrar?.(); }
