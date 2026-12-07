#!/usr/bin/env node
/* Run City · los oficios de turno corto de EnCicla 3D en el navegador (7‑dic): el Mecánico, la Bodega y el Anfitrión, cada uno
   sobre el panel de Antigravity. Prueba honesta, 412 × 860 táctil, que espera por el estado del juego y no por tiempo. Con
   ?oficio_s=30 el turno dura 30 s de verdad: corre igual, solo que más corto (los turnos enteros los prueban sin navegador
   taller-mecanico.mjs, bodega.mjs y anfitrion.mjs).
   1. La portada cuenta los dieciséis modos de «Arcade», y el menú trae una fila por oficio con su récord.
   2. Por cada oficio, desde «Arcade»:
      - la ficha con lo que se hace y las tres metas, y «▶ Empezar el turno»;
      - el panel cubre el valle: el estilo cargado, botones de 44 px o más, nada recortado ni de lado, el valle inerte detrás y
        el reloj del turno corriendo;
      - el teclado: 1 a 4 escogen la herramienta en el taller; en la bodega, 1 a 4 y X clasifican; P pausa;
      - la pausa del panel detiene el turno (se cuenta por cuadros dibujados, no por segundos), y en horizontal (860 × 412) todo
        cabe igual;
      - un turno entero, con una persona de prueba que lee el panel y toca el botón que tocaría: la herramienta y la pieza
        marcada, el estante del repuesto o el reciclaje, la tarjeta antes de prestar y el camión cuando faltan bicis;
      - al cerrar: el título con el resultado, las metas, las hojas en la billetera, el récord en el guardado, «↻ Otro turno» a
        un toque y «Seguir rodando», que vuelve al valle.
   3. En el taller, «✕» una vez avisa; dos veces deja el turno sin récord y el valle vuelve. En la estación, Escape avisa igual.
   Sin errores de la página ni recursos que falten. Uso: node juego/pruebas/oficios-navegador.mjs [carpeta-de-capturas] */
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
const oficio = (p, id) => p.evaluate(id => window.RUN_CITY.estado().oficios[id], id);
const guardado = p => p.evaluate(() => JSON.parse(localStorage.getItem('runcity.v1.encicla')));
const cuadros = (p, n) => p.evaluate(n => new Promise(ok => { let k = 0; const f = () => (++k >= n ? ok() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);

/* lo de cada panel: su clase, el color de su barra (el estilo cargó), lo que cuenta la ficha y lo que se suma en el guardado */
const OFICIOS = {
  mecanico: { css: 'mec', barra: 'rgb(18, 40, 32)', icono: '🔧', nombre: 'Mecánico', ficha: /7 bicis.*3 herramientas equivocadas.*3 bicis perfectas/s,
    suma: r => ({ reparadas: r.reparadas, perfectas: r.perfectas }), hizo: r => r.reparadas >= 1 },
  bodega: { css: 'bod', barra: 'rgb(16, 38, 30)', icono: '📦', nombre: 'Bodega', ficha: /25 piezas.*85 % de precisión.*camión de reparto/s,
    suma: r => ({ clasificadas: r.ok, camiones: r.camiones }), hizo: r => r.ok >= 4 },
  anfitrion: { css: 'anf', barra: 'rgb(16, 38, 30)', icono: '🙋', nombre: 'Anfitrión', ficha: /16 personas.*2 errores.*85 % de servicio/s,
    suma: r => ({ atendidos: r.atendidos, enojados: r.enojados }), hizo: r => r.atendidos >= 2 }
};
/* la persona de prueba: lee lo que muestra el panel (la vista del turno) y escoge el botón que tocaría */
const PERSONA = {
  mecanico: v => {
    if (v.premioEntrega != null) return 'button[data-accion="siguiente_bici"]';
    const x = v.piezas.find(q => q.estado !== 'ok'); if (!x) return null;
    return v.herramientaActiva !== x.herramientaIdeal ? `button[data-herramienta="${x.herramientaIdeal}"]` : `button[data-pieza="${x.id}"]`;
  },
  bodega: v => { const P = v.piezaActual; if (!P) return null; return P.danado ? 'button[data-accion="descartar_pieza"]' : `button[data-caja="${P.categoria}"]`; },
  anfitrion: v => {
    const libres = v.capacidad - v.bicis;
    for (const u of v.fila) {   /* la fila ya viene por paciencia: primero quien se va primero */
      if (u.tipo === 'prestamo') {
        if (u.tarjeta && !u.tarjeta.activa) return `button[data-accion="negar_prestamo"][data-usuario="${u.id}"]`;
        if (v.bicis > 0) return `button[data-accion="entregar_bici"][data-usuario="${u.id}"]`;
        continue;
      }
      if (u.tipo === 'devolucion' && libres <= 0) continue;
      return `button[data-usuario="${u.id}"]:not(.negar)`;
    }
    if (v.camionSeg == null && (v.bicis === 0 || libres === 0) && v.fila.length) return 'button[data-accion="pedir_balance"]';
    return null;
  }
};
/* los botones que se ven: de 44 px o más, dentro de la pantalla de lado a lado, y el panel sin desbordarse */
const medir = (p, css) => p.evaluate(css => {
  const malos = [], W = innerWidth;
  for (const b of document.querySelectorAll('#oficio button')) {
    const r = b.getBoundingClientRect(); if (!r.width || !r.height) continue;
    if (r.height < 44 || r.width < 44) malos.push('pequeño: ' + b.textContent.trim().slice(0, 30) + ' ' + Math.round(r.width) + '×' + Math.round(r.height));
    if (r.left < -0.5 || r.right > W + 0.5) malos.push('de lado: ' + b.textContent.trim().slice(0, 30));
  }
  const panel = document.querySelector(`#oficio .${css}-panel`);
  if (!panel || panel.scrollWidth > W + 1) malos.push('el panel se desborda');
  const barra = document.querySelector(`#oficio .${css}-barra`)?.getBoundingClientRect();
  if (!barra || barra.top < -0.5 || barra.bottom > innerHeight + 0.5) malos.push('la barra no se ve entera');
  return malos;
}, css);
/* toca un botón del panel; el panel se vuelve a pintar 4 veces por segundo, así que si el botón cambió se busca otra vez */
const tocar = async (p, sel) => { try { await p.locator('#oficio ' + sel).first().tap({ timeout: 2000 }); return true; } catch (e) { return false; } };
/* abre el oficio desde «Arcade» (la portada la primera vez; después, la pausa) y devuelve el texto de su ficha */
const abrir = async (p, id) => {
  if (await p.locator('#p-arcade').isVisible()) await p.locator('#p-arcade').tap();
  else { await p.locator('#b-pausa').tap(); await p.locator('#z-arcade').tap(); }
  await p.locator(`#panel [data-oficio-panel="${id}"]`).tap();
  await p.waitForSelector('#panel [data-empezar]', { timeout: 20000 });
  return p.locator('#panel').textContent();
};
const empezar = async (p, id) => {
  await p.locator('#panel [data-empezar]').tap();
  await p.waitForFunction(id => window.RUN_CITY.estado().oficios[id]?.activo, id, { timeout: 30000 });
  await p.waitForSelector(`#oficio .${OFICIOS[id].css}-barra`, { timeout: 10000 });
};

try {
  const ctx = await nav.newContext({ viewport: { width: 412, height: 860 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }), p = await ctx.newPage();
  p.on('pageerror', e => errores.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) errores.push(m.text()); });
  p.on('response', r => { if (r.status() >= 400) errores.push(r.status() + ' ' + new URL(r.url()).pathname); });
  const g = { mundo: 'valle', posValle: [14627.8, 26012], vehiculo: 'bike', comprados: ['foot', 'bike'], hojas: 10, ajustes: { hora: 'tarde', clima: 'despejado' }, edicionProg: { activa: 'E-01', hechas: [], bienvenidaVista: true } };
  await p.addInitScript(g => { if (!sessionStorage.getItem('s')) { sessionStorage.setItem('s', '1'); localStorage.clear(); localStorage.setItem('runcity.v1.encicla', g); } }, JSON.stringify(g));
  await p.goto(srv.url + '/juego/?edicion=encicla&mundo=valle&trafico=0&oficio_s=30');
  await p.waitForFunction(() => window.RUN_CITY && window.RUN_CITY.listo, null, { timeout: 180000 });

  /* ---- 1. la portada y el menú ---- */
  const unSolo = async () => assert.equal(await p.evaluate(() => document.querySelectorAll('#oficio').length), 1, 'un solo #oficio en la página');
  assert.match(await p.locator('#p-arcade').textContent(), /Sala de Control y 13 más/, 'la portada cuenta los dieciséis modos de «Arcade» (con los siete rompecabezas del original)');
  await p.locator('#p-arcade').tap();
  await p.waitForSelector('#panel [data-oficio-panel]', { timeout: 20000 });
  const filas = await p.evaluate(() => [...document.querySelectorAll('#panel [data-oficio-panel]')].map(b => ({ id: b.dataset.oficioPanel, texto: b.textContent, alto: b.getBoundingClientRect().height })));
  assert.deepEqual(filas.map(f => f.id), ['mecanico', 'bodega', 'anfitrion'], 'una fila por oficio');
  for (const f of filas) { assert.match(f.texto, /sin jugar todavía/, 'sin récord todavía: ' + f.id); assert.ok(f.alto >= 44, 'la fila mide 44 px o más: ' + f.id); }
  await foto(p, '1-menu');
  await p.locator('#panel-cerrar').tap();
  await p.waitForFunction(() => document.getElementById('panel').hidden, null, { timeout: 10000 });
  console.log('✓ la portada cuenta los dieciséis modos de «Arcade», y el menú trae el Mecánico, la Bodega y el Anfitrión');

  /* ---- 3 (primero). En el taller, «✕» dos veces deja el turno sin récord ---- */
  {
    assert.match(await abrir(p, 'mecanico'), OFICIOS.mecanico.ficha, 'la ficha del taller');
    await empezar(p, 'mecanico');
    await tocar(p, 'button[data-accion="cerrar"]');
    await p.waitForFunction(() => /Toca ✕ otra vez/.test(document.getElementById('oficio').textContent), null, { timeout: 10000 });
    assert.ok((await oficio(p, 'mecanico')).activo, 'el primer ✕ solo avisa');
    await tocar(p, 'button[data-accion="cerrar"]');
    await p.waitForFunction(() => !window.RUN_CITY.estado().oficios.mecanico.activo, null, { timeout: 10000 });
    assert.ok(await p.evaluate(() => document.getElementById('oficio').hidden && !document.getElementById('hud').inert), 'el valle vuelve');
    assert.equal((await guardado(p)).edicionProg.modos.mecanico?.turnos || 0, 0, 'dejar el turno no cuenta');
    console.log('✓ el taller: «✕» avisa la primera vez y deja el turno la segunda, sin récord');
  }

  /* ---- 2. cada oficio, un turno entero ---- */
  for (const id of Object.keys(OFICIOS)) {
    const O = OFICIOS[id];
    await p.waitForFunction(() => document.getElementById('panel').hidden && !window.RUN_CITY.estado().pausa, null, { timeout: 10000 });
    const hojas0 = await p.evaluate(() => window.RUN_CITY.estado().hojas);
    const ficha = await abrir(p, id);
    assert.match(ficha, O.ficha, 'la ficha cuenta las tres metas: ' + id);
    await foto(p, `2-${id}-ficha`);
    await empezar(p, id);

    /* el panel sobre el valle */
    assert.equal(await p.evaluate(css => getComputedStyle(document.querySelector(`#oficio .${css}-barra`)).backgroundColor, O.css), O.barra, 'el estilo del panel cargó: ' + id);
    assert.ok(await p.evaluate(() => document.getElementById('hud').inert && document.getElementById('lienzo').inert), 'el valle queda inerte detrás');
    assert.deepEqual(await medir(p, O.css), [], `botones de 44 px o más y nada recortado (412 × 860): ${id}`);
    const r0 = (await oficio(p, id)).reloj;
    await p.waitForFunction(([id, r]) => window.RUN_CITY.estado().oficios[id].reloj < r - 0.5, [id, r0], { timeout: 20000 });
    if (id === 'anfitrion') { const v = (await oficio(p, id)).vista; assert.ok((await p.locator('#oficio').textContent()).includes(v.estacion), 'atiende la estación más cercana: ' + v.estacion); }
    await foto(p, `3-${id}-panel`);

    /* el teclado */
    if (id === 'mecanico') {
      await p.keyboard.press('Digit3');
      await p.waitForFunction(() => window.RUN_CITY.estado().oficios.mecanico.vista.herramientaActiva === 'aceite', null, { timeout: 5000 });
      await p.keyboard.press('Digit1');
      await p.waitForFunction(() => window.RUN_CITY.estado().oficios.mecanico.vista.herramientaActiva === 'parche', null, { timeout: 5000 });
    } else if (id === 'bodega') {
      await p.waitForFunction(() => !!window.RUN_CITY.estado().oficios.bodega.vista.piezaActual, null, { timeout: 10000 });
      const v = (await oficio(p, id)).vista, tecla = v.piezaActual.danado ? 'KeyX' : 'Digit' + (['rodaje', 'transmision', 'frenos', 'electrico'].indexOf(v.piezaActual.categoria) + 1);
      await p.keyboard.press(tecla);
      await p.waitForFunction(([t, a]) => { const w = window.RUN_CITY.estado().oficios.bodega.vista; return w.total > t && w.aciertos > a; }, [v.total, v.aciertos], { timeout: 5000 });
    } else {
      await p.keyboard.press('Escape');
      await p.waitForFunction(() => /Toca ✕ otra vez/.test(document.getElementById('oficio').textContent), null, { timeout: 5000 });
      await p.waitForFunction(() => !/Toca ✕ otra vez/.test(document.getElementById('oficio').textContent), null, { timeout: 15000 });
      assert.ok((await oficio(p, id)).activo, 'Escape una vez solo avisa, y el aviso se va solo');
    }
    await p.keyboard.press('KeyP');
    await p.waitForFunction(id => window.RUN_CITY.estado().oficios[id].pausado, id, { timeout: 5000 });
    await p.keyboard.press('KeyP');
    await p.waitForFunction(id => !window.RUN_CITY.estado().oficios[id].pausado, id, { timeout: 5000 });

    /* la pausa del panel y el horizontal */
    await tocar(p, 'button[data-accion="pausar"]');
    await p.waitForFunction(id => window.RUN_CITY.estado().oficios[id].pausado, id, { timeout: 10000 });
    const r1 = (await oficio(p, id)).reloj; await cuadros(p, 40);
    assert.equal((await oficio(p, id)).reloj, r1, 'en pausa el turno no corre (40 cuadros): ' + id);
    await p.setViewportSize({ width: 860, height: 412 }); await cuadros(p, 8);
    assert.deepEqual(await medir(p, O.css), [], `en horizontal (860 × 412) también cabe: ${id}`);
    await foto(p, `4-${id}-horizontal`);
    await p.setViewportSize({ width: 412, height: 860 }); await cuadros(p, 8);
    await tocar(p, 'button[data-accion="pausar"]');
    await p.waitForFunction(id => !window.RUN_CITY.estado().oficios[id].pausado, id, { timeout: 10000 });

    /* el turno entero, a punta de toques */
    let toques = 0;
    for (let i = 0; i < 3000; i++) {
      const e = await oficio(p, id); if (!e.activo) break;
      const sel = PERSONA[id](e.vista);
      /* como una persona: después de cada toque mira el panel (que se pinte con lo que pasó) antes de tocar otra vez */
      if (sel && await tocar(p, sel)) { toques++; await p.waitForFunction(([id, n]) => { const o = window.RUN_CITY.estado().oficios[id]; return !o.activo || o.pintadas > n; }, [id, e.pintadas], { timeout: 3000 }).catch(() => {}); }
      if (i === 25) await foto(p, `5-${id}-turno`);
      await cuadros(p, 4);
    }
    await p.waitForFunction(t => !document.getElementById('panel').hidden && document.getElementById('panel-titulo').textContent.startsWith(t), O.icono + ' ' + O.nombre + ' · ', { timeout: 20000 });
    await foto(p, `6-${id}-resultado`);
    const fin = await p.evaluate(id => ({ e: window.RUN_CITY.estado().oficios[id], hojas: window.RUN_CITY.estado().hojas, titulo: document.getElementById('panel-titulo').textContent, texto: document.getElementById('panel').textContent, g: JSON.parse(localStorage.getItem('runcity.v1.encicla')) }), id);
    const r = fin.e.resultado;
    assert.equal(r.motivo, 'fin', 'el turno terminó con el reloj: ' + id);
    assert.ok(toques >= 8 && O.hizo(r), `la persona de prueba trabajó el turno (${toques} toques): ${id}`);
    const todas = r.metas.every(m => m.ok);
    assert.ok(fin.titulo.endsWith(todas ? '¡las tres metas!' : r.cumplio ? 'turno cumplido' : 'turno cerrado'), 'el título dice cómo cerró: ' + fin.titulo);
    for (const m of r.metas) assert.ok(fin.texto.includes((m.ok ? '✓ ' : '✗ ') + m.texto), 'la meta en la tarjeta: ' + m.texto);
    assert.equal(fin.hojas, hojas0 + r.hojas, `las hojas del turno llegan a la billetera (+${r.hojas}): ${id}`);
    const G = fin.g.edicionProg.modos[id];
    assert.equal(G.turnos, 1, 'el turno queda en el guardado: ' + id);
    assert.equal(G.mejor, r.hojas, 'con su récord: ' + id);
    assert.equal(G.cumplidos, r.cumplio ? 1 : 0, 'y si cumplió: ' + id);
    for (const [k, n] of Object.entries(O.suma(r))) assert.equal(G[k], n, `el guardado suma ${k}: ${id}`);
    const botones = await p.evaluate(() => [...document.querySelectorAll('#panel button')].filter(b => b.getBoundingClientRect().height).map(b => Math.min(b.getBoundingClientRect().width, b.getBoundingClientRect().height)));
    assert.ok(botones.every(x => x >= 44), 'los botones del resultado miden 44 px o más');
    assert.ok(await p.locator('#panel [data-otra]').isVisible(), '«↻ Otro turno» a un toque');
    await p.locator('#panel [data-seguir]').tap();
    await p.waitForFunction(() => document.getElementById('panel').hidden && !window.RUN_CITY.estado().pausa, null, { timeout: 10000 });
    await unSolo();
    console.log(`✓ ${O.nombre}: ${fin.titulo.split(' · ')[1]} · ${r.metas.map(m => (m.ok ? '✓ ' : '✗ ') + m.valor).join(' · ')} · +${r.hojas} ❦ en la billetera y el récord guardado (${toques} toques)`);
  }

  /* el récord se ve en el menú */
  await p.locator('#b-pausa').tap(); await p.locator('#z-arcade').tap();
  await p.waitForSelector('#panel [data-oficio-panel]', { timeout: 20000 });
  const recs = await p.evaluate(() => [...document.querySelectorAll('#panel [data-oficio-panel] .ar-rec')].map(s => s.textContent));
  assert.ok(recs.every(t => /^Récord: \d+ ❦/.test(t)), 'el menú muestra el récord de cada oficio: ' + recs.join(' | '));
  await p.locator('#panel-cerrar').tap();
  console.log('✓ el menú de «Arcade» muestra el récord de los tres oficios');
  assert.deepEqual(errores, [], 'sin errores de la página');
  console.log('✓ oficios-navegador: sin errores de la página ni recursos que falten');
} finally { await nav.close(); srv.cerrar?.(); }
