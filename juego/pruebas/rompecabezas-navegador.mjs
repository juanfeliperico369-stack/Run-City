#!/usr/bin/env node
/* Run City · los rompecabezas de los juegos originales en el navegador (7‑dic). Prueba honesta, 412 × 860 táctil, que espera por
   el estado del juego y no por tiempo. Los turnos enteros de los diez modos los prueba sin navegador rompecabezas.mjs; aquí se
   prueba lo que solo se ve en la página: el menú, el panel, los toques, el teclado, la pausa y lo que queda guardado.
   EnCicla (?oficio_s=60):
   1. «Arcade» cuenta los dieciséis modos y los agrupa: en el valle, los oficios y «Estrategia y rompecabezas», con los siete
      retos del EnCicla original y su récord.
   2. El Laberinto de Moravia, un turno entero: una persona de prueba mira el jardín (los setos, la bola y la flor), piensa el
      camino más corto en rodadas y lo hace deslizando el dedo por el tablero, con las flechas de la pantalla y con las del
      teclado. Al cerrar: las metas, las hojas en la billetera, el récord en el guardado y «Seguir rodando».
   3. El Circuito LED, los controles: el tablero recibe el foco del teclado; tocar una pieza la gira (la del dedo, no otra); las
      flechas mueven el cursor y Enter gira; «⟳ Girar»; la pausa detiene el reloj; en horizontal (860 × 412) todo cabe; «✕» una vez
      avisa y dos veces sale sin récord.
   El Metro:
   4. Su «Arcade» (en el original, Extras › Arcade) se abre desde la ficha del Puesto de Control: el Puesto y los tres retos.
   5. El Reparto de alimentadores, un turno entero: la persona mira qué color pide cada estación y pone los desvíos (tocando y con
      las teclas 1 y 2). Rosalba en el panel, créditos (◈) en la billetera, «Seguir en el valle».
   6. Los Semáforos del Metroplús, desde la pausa: el botón del cruce 1 pasa el verde al otro eje, con su amarillo (y el todo
      rojo si alguien iba cruzando), y la tecla 1 también; Escape dos veces sale sin récord.
   Sin errores de la página ni recursos que falten. Uso: node juego/pruebas/rompecabezas-navegador.mjs [carpeta-de-capturas] */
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
const cuadros = (p, n) => p.evaluate(n => new Promise(ok => { let k = 0; const f = () => (++k >= n ? ok() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
const vigilar = p => {
  p.on('pageerror', e => errores.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) errores.push(m.text()); });
  p.on('response', r => { if (r.status() >= 400) errores.push(r.status() + ' ' + new URL(r.url()).pathname); });
};
/* los botones que se ven: de 44 px o más, dentro de la pantalla de lado a lado; el panel sin desbordarse y la barra entera */
const medir = p => p.evaluate(() => {
  const malos = [], W = innerWidth;
  for (const b of document.querySelectorAll('#oficio button')) {
    const r = b.getBoundingClientRect(); if (!r.width || !r.height) continue;
    if (r.height < 44 || r.width < 44) malos.push('pequeño: ' + b.textContent.trim().slice(0, 30) + ' ' + Math.round(r.width) + '×' + Math.round(r.height));
    if (r.left < -0.5 || r.right > W + 0.5 || r.bottom > innerHeight + 0.5) malos.push('fuera: ' + b.textContent.trim().slice(0, 30));
  }
  const panel = document.querySelector('#oficio .rz-panel'); if (!panel || panel.scrollWidth > W + 1) malos.push('el panel se desborda');
  const barra = document.querySelector('#oficio .rz-barra')?.getBoundingClientRect(); if (!barra || barra.top < -0.5 || barra.bottom > innerHeight + 0.5) malos.push('la barra no se ve entera');
  const lienzo = document.querySelector('#oficio .rz-lienzo')?.getBoundingClientRect(); if (!lienzo || lienzo.width < 150 || lienzo.height < 150) malos.push('el tablero quedó muy pequeño');
  return malos;
});
const tocar = async (p, sel) => { try { await p.locator('#oficio ' + sel).first().tap({ timeout: 2000 }); return true; } catch (e) { return false; } };
const empezar = async (p, id) => {
  await p.locator('#panel [data-empezar]').tap();
  await p.waitForFunction(id => window.RUN_CITY.estado().oficios[id]?.activo, id, { timeout: 30000 });
  await p.waitForSelector('#oficio .rz-barra', { timeout: 10000 });
};
/* dónde queda en la pantalla una casilla del tablero (el panel lo centra con 10 px de margen, como dice panel-rompecabezas.js) */
const casilla = async (p, T, cx, cy) => {
  const b = await p.locator('#oficio .rz-lienzo').boundingBox(), s = Math.min((b.width - 20) / T.tam.w, (b.height - 20) / T.tam.h);
  return [b.x + (b.width - T.tam.w * s) / 2 + cx * s, b.y + (b.height - T.tam.h * s) / 2 + cy * s];
};
const rotM = m => ((m << 1) | (m >> 3)) & 15;
/* un dedo de verdad que se desliza por la pantalla (CDP): toca, se corre en cuatro pasos y suelta */
const deslizar = async (cdp, x, y, dx, dy) => {
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, id: 1 }] });
  for (let k = 1; k <= 4; k++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + dx * k / 4, y: y + dy * k / 4, id: 1 }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
};
/* el resultado: el título, las metas, la billetera y el guardado */
const cierre = async (p, id, { icono, nombre, moneda, clave, seguir, suma }) => {
  await p.waitForFunction(t => !document.getElementById('panel').hidden && document.getElementById('panel-titulo').textContent.startsWith(t), icono + ' ' + nombre + ' · ', { timeout: 30000 });
  const fin = await p.evaluate(([id, clave]) => ({ e: window.RUN_CITY.estado().oficios[id], saldo: window.RUN_CITY.estado()[clave === 'runcity.v1.metro' ? 'creditos' : 'hojas'], titulo: document.getElementById('panel-titulo').textContent, texto: document.getElementById('panel').textContent, g: JSON.parse(localStorage.getItem(clave)) }), [id, clave]);
  const r = fin.e.resultado, todas = r.metas.every(m => m.ok);
  assert.equal(r.motivo, 'fin', 'el turno terminó: ' + id);
  assert.ok(fin.titulo.endsWith(todas ? '¡las tres metas!' : r.cumplio ? 'turno cumplido' : 'turno cerrado'), 'el título dice cómo cerró: ' + fin.titulo);
  for (const m of r.metas) assert.ok(fin.texto.includes((m.ok ? '✓ ' : '✗ ') + m.texto), 'la meta en la tarjeta: ' + m.texto);
  assert.ok(fin.texto.includes('+' + r.hojas + ' ' + moneda), `lo ganado en su moneda (${moneda})`);
  const G = fin.g.edicionProg.modos[id];
  assert.equal(G.turnos, 1, 'el turno queda en el guardado: ' + id); assert.equal(G.mejor, r.hojas, 'con su récord: ' + id); assert.equal(G.cumplidos, r.cumplio ? 1 : 0, 'y si cumplió: ' + id);
  for (const [k, n] of Object.entries(suma(r))) assert.equal(G[k], n, `el guardado suma ${k}: ${id}`);
  assert.equal(await p.locator('#panel [data-seguir]').textContent(), seguir, '«' + seguir + '»');
  return { r, fin };
};

try {
  /* ================= EnCicla ================= */
  {
    const ctx = await nav.newContext({ viewport: { width: 412, height: 860 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }), p = await ctx.newPage(); vigilar(p);
    const g = { mundo: 'valle', posValle: [14627.8, 26012], vehiculo: 'bike', comprados: ['foot', 'bike'], hojas: 10, ajustes: { hora: 'tarde', clima: 'despejado' }, edicionProg: { activa: 'E-01', hechas: [], bienvenidaVista: true } };
    await p.addInitScript(g => { if (!sessionStorage.getItem('s')) { sessionStorage.setItem('s', '1'); localStorage.clear(); localStorage.setItem('runcity.v1.encicla', g); } }, JSON.stringify(g));
    await p.goto(srv.url + '/juego/?edicion=encicla&mundo=valle&trafico=0&oficio_s=60');
    await p.waitForFunction(() => window.RUN_CITY && window.RUN_CITY.listo, null, { timeout: 180000 });

    /* ---- 1. el menú ---- */
    assert.match(await p.locator('#p-arcade').textContent(), /Sala de Control y 13 más/, 'la portada cuenta los dieciséis modos de «Arcade»');
    await p.locator('#p-arcade').tap();
    await p.waitForSelector('#panel [data-reto]', { timeout: 20000 });
    const menu = await p.evaluate(() => ({ grupos: [...document.querySelectorAll('#panel .ar-grupo')].map(h => h.textContent), filas: [...document.querySelectorAll('#panel [data-reto]')].map(b => ({ id: b.dataset.reto, texto: b.textContent, alto: b.getBoundingClientRect().height })) }));
    assert.deepEqual(menu.grupos, ['En el valle', 'Oficios', 'Estrategia y rompecabezas'], 'los grupos del menú');
    assert.deepEqual(menu.filas.map(f => f.id), ['circuito', 'laser', 'moravia', 'semaforero', 'despacho', 'lineaA', 'roguelite'], 'los siete retos del EnCicla original');
    for (const f of menu.filas) { assert.match(f.texto, /sin jugar todavía/, 'sin récord todavía: ' + f.id); assert.ok(f.alto >= 44, 'la fila mide 44 px o más: ' + f.id); }
    await foto(p, '1-menu-encicla');
    console.log('✓ «Arcade» de EnCicla: dieciséis modos en tres grupos, con los siete retos del original');

    /* ---- 2. Moravia, un turno entero ---- */
    await p.locator('#panel [data-reto="moravia"]').tap();
    await p.waitForSelector('#panel [data-empezar]', { timeout: 20000 });
    assert.match(await p.locator('#panel').textContent(), /Tres jardines.*Metas: sal de los 3 jardines.*Primera vez en el jardín/s, 'la ficha de Moravia');
    const hojas0 = await p.evaluate(() => window.RUN_CITY.estado().hojas);
    await empezar(p, 'moravia');
    assert.deepEqual(await medir(p), [], 'botones de 44 px o más y nada recortado (412 × 860): Moravia');
    assert.ok(await p.evaluate(() => document.activeElement?.classList.contains('rz-lienzo')), 'el teclado empieza en el tablero');
    assert.ok(await p.evaluate(() => document.getElementById('hud').inert && document.getElementById('lienzo').inert), 'el valle queda inerte detrás');
    assert.equal(await p.locator('#oficio .rz-guia b').textContent(), 'Gómez:', 'Gómez guía en EnCicla');
    await foto(p, '2-moravia');
    const DIRS = [[0, -1, 1], [1, 0, 2], [0, 1, 4], [-1, 0, 8]], FLECHAS = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'], BOTONES = ['arriba', 'derecha', 'abajo', 'izquierda'];
    /* la persona mira el jardín y piensa el camino más corto (la bola rueda hasta chocar con un seto, o hasta la flor) */
    const camino = T => {
      const n = T.n, meta = T.flor[1] * n + T.flor[0], ini = T.bola[1] * n + T.bola[0], prev = new Map([[ini, null]]), q = [ini];
      const rueda = (c, d) => { let x = c % n, y = (c / n) | 0; const [dx, dy, b] = DIRS[d]; while (!(T.muro[y * n + x] & b)) { x += dx; y += dy; if (y * n + x === meta) break; } return y * n + x; };
      while (q.length) { const c = q.shift(); if (c === meta) break; for (let d = 0; d < 4; d++) { const nc = rueda(c, d); if (!prev.has(nc)) { prev.set(nc, [c, d]); q.push(nc); } } }
      const out = []; for (let c = meta; prev.get(c);) { const [a, d] = prev.get(c); out.unshift(d); c = a; } return out;
    };
    const formas = { deslizar: 0, boton: 0, tecla: 0 }, jardines = [], cdp = await ctx.newCDPSession(p);
    for (let k = 0, movs = 0; k < 400; k++) {
      const o = await oficio(p, 'moravia'); if (!o.activo) break;
      const T = o.tablero; if (T.ganado) { await cuadros(p, 4); continue; }
      const ruta = camino(T); if (!ruta.length) { await cuadros(p, 4); continue; }
      if (jardines[o.vista.etapa.i] == null) jardines[o.vista.etapa.i] = ruta.length;
      /* cada rodada de una forma distinta, por turnos: deslizando el dedo, con la flecha de la pantalla y con la del teclado */
      const d = ruta[0], forma = Object.keys(formas)[movs++ % 3];
      if (forma === 'deslizar') { const [cx, cy] = await casilla(p, T, T.tam.w / 2, T.tam.h / 2); await deslizar(cdp, cx, cy, DIRS[d][0] * 90, DIRS[d][1] * 90); }
      else if (forma === 'boton') await tocar(p, `[data-accion="boton-${BOTONES[d]}"]`);
      else await p.keyboard.press(FLECHAS[d]);
      formas[forma]++;
      await p.waitForFunction(([n, i]) => { const o = window.RUN_CITY.estado().oficios.moravia; return !o.activo || o.vista.etapa.i !== i || o.tablero.movidas > n; }, [T.movidas, o.vista.etapa.i], { timeout: 5000 });
    }
    assert.ok(formas.deslizar >= 2 && formas.boton >= 2 && formas.tecla >= 2, 'la bola rodó deslizando el dedo, con los botones y con las flechas: ' + JSON.stringify(formas));
    const m = await cierre(p, 'moravia', { icono: '🌼', nombre: 'Laberinto de Moravia', moneda: '❦', clave: 'runcity.v1.encicla', seguir: 'Seguir rodando', suma: r => ({ resueltos: r.resueltos }) });
    assert.equal(m.r.resueltos, 3, 'salió de los tres jardines');
    assert.equal(m.r.giros, jardines.reduce((s, n) => s + n, 0), 'por el camino más corto, sin rodadas perdidas: ' + jardines.join(' + '));
    assert.equal(m.fin.saldo, hojas0 + m.r.hojas, 'las hojas llegan a la billetera');
    await foto(p, '3-moravia-resultado');
    await p.locator('#panel [data-seguir]').tap();
    await p.waitForFunction(() => document.getElementById('panel').hidden && !window.RUN_CITY.estado().pausa, null, { timeout: 10000 });
    console.log(`✓ Moravia: tres jardines en ${m.r.giros} rodadas (${jardines.join(' + ')}), deslizando, con botones y con flechas · ${m.fin.titulo.split(' · ')[1]} · +${m.r.hojas} ❦`);

    /* ---- 3. el Circuito LED, los controles ---- */
    await p.locator('#b-pausa').tap(); await p.locator('#z-arcade').tap();
    await p.waitForSelector('#panel [data-reto="circuito"]', { timeout: 20000 });
    assert.match(await p.locator('#panel [data-reto="moravia"] .ar-rec').textContent(), /^Récord: \d+ ❦ · 3 jardines$/, 'el menú muestra el récord de Moravia');
    await p.locator('#panel [data-reto="circuito"]').tap();
    await p.waitForSelector('#panel [data-empezar]', { timeout: 20000 });
    await empezar(p, 'circuito');
    let T = (await oficio(p, 'circuito')).tablero;
    assert.ok(await p.evaluate(() => document.activeElement?.classList.contains('rz-lienzo')), 'el teclado empieza en el tablero');
    /* tocar una pieza la gira: la del dedo */
    const i = T.m.findIndex(v => v && v !== 15), antes = T.m.slice();
    await p.touchscreen.tap(...await casilla(p, T, i % T.W + 0.5, ((i / T.W) | 0) + 0.5));
    await p.waitForFunction(g => window.RUN_CITY.estado().oficios.circuito.tablero.giros > g, T.giros, { timeout: 5000 });
    T = (await oficio(p, 'circuito')).tablero;
    assert.equal(T.m[i], rotM(antes[i]), 'el toque gira la pieza que tocó el dedo');
    assert.ok(T.m.every((v, j) => j === i || v === antes[j]), 'y ninguna otra');
    /* las flechas mueven el cursor y Enter gira */
    const der = T.cursor % T.W < T.W - 1 ? T.cursor + 1 : T.cursor;
    await p.keyboard.press('ArrowRight');
    await p.waitForFunction(c => window.RUN_CITY.estado().oficios.circuito.tablero.cursor === c, der, { timeout: 5000 });
    /* (la casa vacía y la pieza de cuatro cables no giran; con el circuito ya cerrado, tampoco) */
    const g1 = (await oficio(p, 'circuito')).tablero.giros, giraba = !T.ganado && T.m[der] && T.m[der] !== 15;
    await p.keyboard.press('Enter');
    if (giraba) await p.waitForFunction(g => window.RUN_CITY.estado().oficios.circuito.tablero.giros > g, g1, { timeout: 5000 });
    /* «⟳ Girar» */
    const g2 = (await oficio(p, 'circuito')).tablero.giros;
    await tocar(p, '[data-accion="boton-girar"]');
    if (giraba) await p.waitForFunction(g => window.RUN_CITY.estado().oficios.circuito.tablero.giros > g, g2, { timeout: 5000 });
    assert.deepEqual(await medir(p), [], 'botones de 44 px o más y nada recortado (412 × 860): circuito');
    await foto(p, '4-circuito');
    /* la pausa detiene el reloj, y en horizontal todo cabe */
    await tocar(p, '[data-accion="pausar"]');
    await p.waitForFunction(() => window.RUN_CITY.estado().oficios.circuito.pausado, null, { timeout: 10000 });
    const r1 = (await oficio(p, 'circuito')).reloj; await cuadros(p, 40);
    assert.equal((await oficio(p, 'circuito')).reloj, r1, 'en pausa el reloj no corre (40 cuadros)');
    await p.setViewportSize({ width: 860, height: 412 }); await cuadros(p, 8);
    assert.deepEqual(await medir(p), [], 'en horizontal (860 × 412) también cabe');
    await foto(p, '5-circuito-horizontal');
    await p.setViewportSize({ width: 412, height: 860 }); await cuadros(p, 8);
    await tocar(p, '[data-accion="pausar"]');
    await p.waitForFunction(() => !window.RUN_CITY.estado().oficios.circuito.pausado, null, { timeout: 10000 });
    /* «✕» una vez avisa; dos veces sale sin récord */
    await tocar(p, '[data-accion="cerrar"]');
    await p.waitForFunction(() => /Toca ✕ otra vez para dejar el circuito/.test(document.getElementById('oficio').textContent), null, { timeout: 10000 });
    await tocar(p, '[data-accion="cerrar"]');
    await p.waitForFunction(() => !window.RUN_CITY.estado().oficios.circuito.activo, null, { timeout: 10000 });
    assert.ok(await p.evaluate(() => document.getElementById('oficio').hidden && !document.getElementById('hud').inert), 'el valle vuelve');
    assert.equal(JSON.parse(await p.evaluate(() => localStorage.getItem('runcity.v1.encicla'))).edicionProg.modos.circuito.turnos, 0, 'salir no cuenta');
    console.log('✓ el Circuito LED: el toque gira la pieza del dedo, las flechas y Enter, «⟳ Girar», la pausa, el horizontal y «✕» dos veces');
    await ctx.close();
  }

  /* ================= El Metro ================= */
  {
    const ctx = await nav.newContext({ viewport: { width: 412, height: 860 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }), p = await ctx.newPage(); vigilar(p);
    const g = { mundo: 'valle', posValle: [14627.8, 26012], vehiculo: 'foot', comprados: ['foot'], creditos: 50, ajustes: { manejo: 'libre', hora: 'tarde', clima: 'despejado' }, edicionProg: { activa: 'T-01', hechas: [], bienvenidaVista: true } };
    await p.addInitScript(g => { if (!sessionStorage.getItem('s')) { sessionStorage.setItem('s', '1'); localStorage.clear(); localStorage.setItem('runcity.v1.metro', g); } }, JSON.stringify(g));
    await p.goto(srv.url + '/juego/?edicion=metro&mundo=valle&trafico=0&oficio_s=60');
    await p.waitForFunction(() => window.RUN_CITY && window.RUN_CITY.listo, null, { timeout: 180000 });

    /* ---- 4. su «Arcade», desde la ficha del Puesto ---- */
    await p.locator('#p-puesto').tap();
    await p.waitForSelector('#panel [data-arcade-metro]', { timeout: 20000 });
    await p.locator('#panel [data-arcade-metro]').tap();
    await p.waitForSelector('#panel [data-reto]', { timeout: 20000 });
    const filas = await p.evaluate(() => [...document.querySelectorAll('#panel [data-puesto], #panel [data-reto]')].map(b => b.dataset.reto || 'puesto'));
    assert.deepEqual(filas, ['puesto', 'metroplus', 'reparto', 'cable'], 'el «Arcade» de El Metro: el Puesto y los tres retos del original');
    await foto(p, '6-menu-metro');
    console.log('✓ «Arcade» de El Metro (desde la ficha del Puesto): el Puesto, el Metroplús, el Reparto y el cable');

    /* ---- 5. el Reparto, un turno entero ---- */
    await p.locator('#panel [data-reto="reparto"]').tap();
    await p.waitForSelector('#panel [data-empezar]', { timeout: 20000 });
    assert.match(await p.locator('#panel').textContent(), /Cada estación pide un color.*Primera vez en el reparto/s, 'la ficha del Reparto');
    const cred0 = await p.evaluate(() => window.RUN_CITY.estado().creditos);
    await empezar(p, 'reparto');
    assert.deepEqual(await medir(p), [], 'botones de 44 px o más y nada recortado (412 × 860): Reparto');
    assert.equal(await p.locator('#oficio .rz-guia b').textContent(), 'Rosalba:', 'Rosalba guía en El Metro');
    assert.match(await p.locator('#oficio .rz-datos').textContent(), /◈/, 'la barra cuenta en créditos');
    /* la persona mira qué color pide cada estación y alista cada desvío para el bus que viene a él */
    const toques = { boton: 0, tecla: 0 };
    for (let k = 0; k < 4000; k++) {
      const o = await oficio(p, 'reparto'); if (!o.activo) break;
      const T = o.tablero, sal = c => (T.pide ? T.pide.indexOf(c) : c);
      const a = T.cosas.filter(c => c.r1 === null).sort((x, y) => y.s - x.s)[0], b = T.cosas.filter(c => c.r1 === 1 && c.r2 === null).sort((x, y) => y.s - x.s)[0];
      let quiere = null;
      if (a && sal(a.k) >= 0 && T.sw[0] !== (sal(a.k) === 0 ? 0 : 1)) quiere = 0;
      else if (b && sal(b.k) >= 1 && T.sw[1] !== (sal(b.k) === 1 ? 0 : 1)) quiere = 1;
      if (quiere !== null) {
        /* uno de cada cuatro cambios, con la tecla 1 o 2 */
        if ((toques.boton + toques.tecla) % 4 === 3) { await p.keyboard.press('Digit' + (quiere + 1)); toques.tecla++; } else if (await tocar(p, `[data-accion="boton-desvio${quiere + 1}"]`)) toques.boton++;
        await p.waitForFunction(([q, v]) => { const o = window.RUN_CITY.estado().oficios.reparto; return !o.activo || !o.tablero.sw || o.tablero.sw[q] !== v; }, [quiere, T.sw[quiere]], { timeout: 3000 }).catch(() => {});
      } else await cuadros(p, 2);
    }
    assert.ok(toques.boton >= 4 && toques.tecla >= 1, 'los desvíos se cambiaron tocando y con las teclas: ' + JSON.stringify(toques));
    const rp = await cierre(p, 'reparto', { icono: '🚐', nombre: 'Reparto de alimentadores', moneda: '◈', clave: 'runcity.v1.metro', seguir: 'Seguir en el valle', suma: r => ({ trenes: r.trenes }) });
    assert.ok(rp.r.trenes >= 1 && rp.r.ok >= 6, `la persona llenó trenes (${rp.r.trenes}) y llevó buses (${rp.r.ok})`);
    assert.equal(rp.fin.saldo, cred0 + rp.r.hojas, 'los créditos llegan a la billetera');
    await foto(p, '7-reparto-resultado');
    await p.locator('#panel [data-seguir]').tap();
    await p.waitForFunction(() => document.getElementById('panel').hidden && !window.RUN_CITY.estado().pausa, null, { timeout: 10000 });
    console.log(`✓ el Reparto: ${rp.r.trenes} trenes llenos, ${rp.r.ok} buses bien llevados, ${rp.r.errores} vidas perdidas (${toques.boton} toques y ${toques.tecla} teclas) · +${rp.r.hojas} ◈ en la billetera`);

    /* ---- 6. el Metroplús, desde la pausa ---- */
    await p.locator('#b-pausa').tap(); await p.locator('#z-arcade-metro').tap();
    await p.waitForSelector('#panel [data-reto="metroplus"]', { timeout: 20000 });
    assert.match(await p.locator('#panel [data-reto="reparto"] .ar-rec').textContent(), /^Récord: \d+ ◈ · \d+ trenes? llenos?$/, 'el récord del Reparto en el menú');
    await p.locator('#panel [data-reto="metroplus"]').tap();
    await p.waitForSelector('#panel [data-empezar]', { timeout: 20000 });
    await empezar(p, 'metroplus');
    assert.deepEqual(await medir(p), [], 'botones de 44 px o más y nada recortado (412 × 860): Metroplús');
    /* pasar el verde del cruce 1: el amarillo, el todo rojo si alguien iba cruzando, y el verde del otro eje. Lo que muestra el
       cruce se anota cuadro a cuadro. Si la avenida se acaba en medio (el turno corto pide pocos buses), se prueba en la siguiente */
    const pasarVerde = async (hacer, como) => {
      for (let intento = 0; intento < 3; intento++) {
        await p.waitForFunction(() => { const o = window.RUN_CITY.estado().oficios.metroplus; return o.activo && /^[hv]$/.test(o.tablero.luces[0]); }, null, { timeout: 15000 });
        const o = await oficio(p, 'metroplus'), i = o.vista.etapa.i, h = o.tablero.luces[0];
        /* el botón del cruce dice qué eje tiene el verde (el panel lo repinta en un cuarto de segundo, a lo sumo) */
        await p.waitForFunction(t => document.querySelector('#oficio [data-accion="boton-cruce1"]')?.textContent === t, '1 · ' + (h === 'h' ? '↔' : '↕') + ' verde', { timeout: 5000 });
        await p.evaluate(() => {
          const id = window.__lucesId = (window.__lucesId || 0) + 1, L = window.__luces = [];
          const f = () => { if (window.__lucesId !== id) return; const o = window.RUN_CITY.estado().oficios.metroplus; if (!o.activo) return; const l = o.tablero.luces[0]; if (L[L.length - 1] !== l) L.push(l); requestAnimationFrame(f); };
          f();
        });
        await hacer();
        const fin = await (await p.waitForFunction(([i, h]) => { const o = window.RUN_CITY.estado().oficios.metroplus; if (!o.activo || o.vista.etapa.i !== i) return 'otra'; const l = o.tablero.luces[0]; return l !== h && /^[hv]$/.test(l) ? l : false; }, [i, h], { timeout: 15000 })).jsonValue();
        if (fin === 'otra') continue;
        const L = await p.evaluate(() => window.__luces);
        assert.ok(L[0] === h && L[1] === 'y' && L[L.length - 1] === fin && L.every(l => [h, 'y', 'r', fin].includes(l)), `el cruce 1 pasó por el amarillo ${como}: ${L.join(' → ')}`);
        return [h, fin];
      }
      throw new Error('el cruce 1 no pasó el verde ' + como);
    };
    const [, h1] = await pasarVerde(async () => assert.ok(await tocar(p, '[data-accion="boton-cruce1"]'), 'se puede tocar el cruce 1'), 'con su botón');
    await p.waitForFunction(t => document.querySelector('#oficio [data-accion="boton-cruce1"]')?.textContent === t, '1 · ' + (h1 === 'h' ? '↔' : '↕') + ' verde', { timeout: 5000 });
    await foto(p, '8-metroplus');
    await pasarVerde(() => p.keyboard.press('Digit1'), 'con la tecla 1');
    await p.keyboard.press('Escape');
    await p.waitForFunction(() => /Toca ✕ otra vez para dejar los cruces/.test(document.getElementById('oficio').textContent), null, { timeout: 10000 });
    await p.keyboard.press('Escape');
    await p.waitForFunction(() => !window.RUN_CITY.estado().oficios.metroplus.activo, null, { timeout: 10000 });
    assert.equal(JSON.parse(await p.evaluate(() => localStorage.getItem('runcity.v1.metro'))).edicionProg.modos.metroplus.turnos, 0, 'salir no cuenta');
    console.log('✓ el Metroplús: el botón del cruce y la tecla 1 pasan el verde al otro eje, con su amarillo; Escape dos veces sale sin récord');
    await ctx.close();
  }
  assert.deepEqual(errores, [], 'sin errores de la página');
  console.log('✓ rompecabezas-navegador: sin errores de la página ni recursos que falten');
} finally { await nav.close(); srv.cerrar?.(); }
