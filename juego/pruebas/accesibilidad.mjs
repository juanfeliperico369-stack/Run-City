#!/usr/bin/env node
/* Run City · la accesibilidad de la F7 (A‑1, A‑2 y A‑5), en el navegador a 412 × 860, con teclas y toques reales y esperas
   por estado (cuadros dibujados o el estado del juego, nunca segundos de reloj):
   A‑1 · los paneles son un diálogo (role="dialog" y aria-modal):
         - se llega con Tab al botón de pausa y se abre con Enter; el foco entra al panel y lo de atrás queda inerte;
         - Tab y Mayús+Tab dan la vuelta sin salirse del panel;
         - las teclas del juego (V cambia de vehículo) no llegan al juego de atrás;
         - la barra espaciadora activa los botones del panel (antes el juego se la comía);
         - Escape cierra los ajustes y vuelve a la pausa; otro Escape cierra la pausa, y el foco vuelve al botón que la abrió;
         - P abre y cierra la pausa.
   A‑2 · con el guardado vacío, «Menos movimiento» empieza como lo pide el sistema: con reducedMotion 'reduce', encendido y la
         cámara de la portada quieta; sin la preferencia, apagado y la portada girando. El ajuste lo muestra.
   A‑5 · con «Volar sin sostener», un toque a saltar enciende el jetpack y otro lo apaga; la barra espaciadora, igual. Sin
         combustible se apaga solo y no vuelve a despegar al aterrizar. Con la pausa abierta, la barra no toca el jetpack.
   Uso: node juego/pruebas/accesibilidad.mjs [carpeta-de-capturas] */
import assert from 'node:assert/strict';
import path from 'node:path';
import { createRequire } from 'node:module';
import { servir } from '../herramientas/servidor.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const capturas = process.argv[2] || null;
const srv = await servir(0), nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], ...(process.env.MC_CHROMIUM ? { executablePath: process.env.MC_CHROMIUM } : {}) });
const errores = [];

/* una página nueva, con el guardado dado (null: vacío, como la primera vez) */
async function abrir(opciones, guardado) {
  const ctx = await nav.newContext({ viewport: { width: 412, height: 860 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, ...opciones }), p = await ctx.newPage();
  p.on('pageerror', e => errores.push(String(e)));
  p.on('console', m => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) errores.push(m.text().slice(0, 300)); });
  if (guardado) await p.addInitScript(g => { if (!sessionStorage.getItem('s')) { sessionStorage.setItem('s', '1'); localStorage.clear(); localStorage.setItem('runcity.v1.orbe-ii', g); } }, JSON.stringify(guardado));
  await p.goto(srv.url + '/juego/?mundo=orbe-ii&depurar');
  await p.waitForFunction(() => window.RUN_CITY?.listo, null, { timeout: 180000 });
  return { ctx, p };
}
const estado = p => p.evaluate(() => window.RUN_CITY.estado());
/* espera n cuadros dibujados */
const cuadros = (p, n) => p.evaluate(n => new Promise(ok => { let i = 0; const f = () => (++i >= n ? ok() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
const foco = p => p.evaluate(() => { const a = document.activeElement; return { id: a?.id || '', etiqueta: (a?.textContent || '').trim().slice(0, 30), dentro: !!a && document.getElementById('panel').contains(a) }; });
const titulo = p => p.evaluate(() => document.getElementById('panel').hidden ? null : document.getElementById('panel-titulo').textContent);
const panelAbierto = (p, t) => p.waitForFunction(t => !document.getElementById('panel').hidden && (!t || document.getElementById('panel-titulo').textContent === t), t, { timeout: 30000 });
const panelCerrado = p => p.waitForFunction(() => document.getElementById('panel').hidden, null, { timeout: 30000 });
const empezar = async p => {
  await p.locator('#p-jugar').tap();
  await p.waitForFunction(() => { const e = window.RUN_CITY.estado(); return !e.portada && !e.pausa && e.sectores.length > 3; }, null, { timeout: 180000 });
};
const giroEntre = (a, b) => Math.abs(Math.atan2(Math.sin(b - a), Math.cos(b - a)));

try {
  /* ---------- A‑2: menos movimiento desde el principio, si el sistema lo pide ---------- */
  const a2 = {};
  for (const [pref, esperado] of [['reduce', true], ['no-preference', false]]) {
    const { ctx, p } = await abrir({ reducedMotion: pref }, null);
    const e0 = await estado(p);
    assert.equal(e0.portada, true, 'la primera vez se ve la portada');
    assert.equal(e0.menosMovimiento, esperado, `con prefers-reduced-motion «${pref}» y el guardado vacío, «Menos movimiento» empieza ${esperado ? 'encendido' : 'apagado'}`);
    await cuadros(p, 20);
    const yaw0 = (await estado(p)).camara.yaw;
    await cuadros(p, 90);
    const giro = giroEntre(yaw0, (await estado(p)).camara.yaw);
    if (esperado) assert.ok(giro < 0.002, `la portada queda quieta con menos movimiento (giró ${giro.toFixed(4)} rad)`);
    else assert.ok(giro > 0.01, `sin la preferencia, la cámara de la portada gira (giró ${giro.toFixed(4)} rad)`);
    /* el ajuste lo muestra: se abre con el dedo */
    await p.locator('#p-ajustes').tap();
    await panelAbierto(p, 'Ajustes');
    assert.equal(await p.locator('#a-menos').isChecked(), esperado, 'la casilla de «Menos movimiento» lo muestra');
    await p.locator('#panel-cerrar').tap();
    await panelCerrado(p);
    a2[pref] = { menosMovimiento: e0.menosMovimiento, giro: +giro.toFixed(4) };
    await ctx.close();
  }

  /* ---------- A‑1: los paneles son un diálogo ---------- */
  const a1 = {};
  {
    const { ctx, p } = await abrir({}, { prologoVisto: true, mundo: 'orbe-ii' });
    await empezar(p);
    /* con Tab hasta la pausa, como alguien con teclado */
    let llego = false;
    for (let i = 0; i < 40 && !llego; i++) { await p.keyboard.press('Tab'); llego = (await foco(p)).id === 'b-pausa'; }
    assert.ok(llego, 'Tab llega al botón de pausa');
    await p.keyboard.press('Enter');
    await panelAbierto(p, 'Pausa');
    await p.waitForFunction(() => window.RUN_CITY.estado().pausa, null, { timeout: 30000 });
    const d = await p.evaluate(() => {
      const pn = document.getElementById('panel');
      return { rol: pn.getAttribute('role'), modal: pn.getAttribute('aria-modal'), nombre: document.getElementById(pn.getAttribute('aria-labelledby'))?.textContent,
        hud: document.getElementById('hud').inert, lienzo: document.getElementById('lienzo').inert, portada: document.getElementById('portada').inert, panel: pn.inert };
    });
    assert.deepEqual(d, { rol: 'dialog', modal: 'true', nombre: 'Pausa', hud: true, lienzo: true, portada: true, panel: false }, 'el panel es un diálogo modal y lo de atrás queda inerte');
    const f0 = await foco(p);
    assert.equal(f0.id, 'z-seguir', 'al abrir, el foco entra al primer control del panel');
    if (capturas) await p.screenshot({ path: path.join(capturas, 'a1-pausa-teclado-412x860.png') });
    /* Tab da la vuelta completa sin salirse */
    const n = await p.evaluate(() => [...document.querySelectorAll('#panel button, #panel [href], #panel input, #panel select, #panel textarea, #panel summary')].filter(e => !e.disabled && e.getClientRects().length).length);
    const recorrido = [];
    for (let i = 0; i < n; i++) { await p.keyboard.press('Tab'); recorrido.push(await foco(p)); }
    assert.ok(recorrido.every(f => f.dentro), 'Tab no se sale del panel: ' + JSON.stringify(recorrido));
    assert.equal(recorrido[n - 1].id, 'z-seguir', `tras ${n} Tab se vuelve al principio`);
    await p.keyboard.press('Shift+Tab'); const atras1 = await foco(p);
    await p.keyboard.press('Shift+Tab'); const atras2 = await foco(p);
    assert.equal(atras1.id, 'panel-cerrar', 'Mayús+Tab va al ✕');
    assert.ok(atras2.dentro && atras2.id !== 'panel-cerrar', 'Mayús+Tab desde el primero da la vuelta al último');
    /* las teclas del juego no llegan al juego de atrás */
    const v0 = (await estado(p)).vehiculo;
    await p.keyboard.press('KeyV');
    assert.equal((await estado(p)).vehiculo, v0, 'con el panel abierto, V no cambia de vehículo');
    /* la barra espaciadora activa un botón del panel: Ajustes */
    let enAjustes = false;
    for (let i = 0; i < 12 && !enAjustes; i++) { await p.keyboard.press('Tab'); enAjustes = (await foco(p)).id === 'z-ajustes'; }
    assert.ok(enAjustes, 'Tab llega a «Ajustes»');
    await p.keyboard.press('Space');
    await panelAbierto(p, 'Ajustes');
    const fA = await foco(p);
    assert.ok(fA.dentro, 'en los ajustes, el foco sigue dentro del panel');
    /* Escape: de los ajustes a la pausa; otro Escape cierra y el foco vuelve a la pausa */
    await p.keyboard.press('Escape');
    await panelAbierto(p, 'Pausa');
    assert.ok((await estado(p)).pausa, 'Escape en los ajustes vuelve a la pausa');
    assert.ok((await foco(p)).dentro, 'de vuelta en la pausa, el foco está en el panel');
    await p.keyboard.press('Escape');
    await panelCerrado(p);
    await p.waitForFunction(() => !window.RUN_CITY.estado().pausa, null, { timeout: 30000 });
    const fin = await p.evaluate(() => ({ foco: document.activeElement?.id, hud: document.getElementById('hud').inert, lienzo: document.getElementById('lienzo').inert }));
    assert.deepEqual(fin, { foco: 'b-pausa', hud: false, lienzo: false }, 'al cerrar, el foco vuelve al botón que abrió la pausa y el juego deja de estar inerte');
    /* P abre y cierra la pausa */
    await p.keyboard.press('KeyP');
    await panelAbierto(p, 'Pausa');
    await p.keyboard.press('KeyP');
    await panelCerrado(p);
    assert.equal((await foco(p)).id, 'b-pausa', 'P cierra la pausa y el foco vuelve');
    /* y la barra activa «Seguir», que cierra la pausa */
    await p.keyboard.press('Enter');
    await panelAbierto(p, 'Pausa');
    assert.equal((await foco(p)).id, 'z-seguir');
    await p.keyboard.press('Space');
    await panelCerrado(p);
    await p.waitForFunction(() => !window.RUN_CITY.estado().pausa, null, { timeout: 30000 });
    a1.tab = recorrido.map(f => f.id || f.etiqueta);
    a1.foco = fin.foco;
    await ctx.close();
  }

  /* ---------- A‑5: volar sin sostener ---------- */
  const a5 = {};
  {
    const { ctx, p } = await abrir({}, { prologoVisto: true, mundo: 'orbe-ii', vehiculo: 'jetpack', comprados: ['foot', 'jetpack'], ajustes: { vueloFijo: true } });
    await empezar(p);
    await p.waitForFunction(() => window.RUN_CITY._jugador.e.enSuelo, null, { timeout: 60000 });
    const alto = () => p.evaluate(() => { const J = window.RUN_CITY._jugador, M = window.RUN_CITY._mundo; return J.e.y - M.superficie(J.e.x, J.e.z, J.e.y, false).h; });
    const s0 = await estado(p);
    assert.equal(s0.vehiculo, 'jetpack'); assert.equal(s0.vueloFijo, true);
    await cuadros(p, 3);
    assert.equal(await p.getAttribute('#b-saltar', 'aria-pressed'), 'false', 'en el jetpack, saltar es un interruptor apagado');
    /* un toque: enciende y sube sin sostener el dedo */
    await p.locator('#b-saltar').tap();
    await p.waitForFunction(() => { const J = window.RUN_CITY._jugador, M = window.RUN_CITY._mundo; return J.sosteniendo && J.e.y - M.superficie(J.e.x, J.e.z, J.e.y, false).h > 6; }, null, { timeout: 60000 });
    a5.toque = +(await alto()).toFixed(1);
    await cuadros(p, 2);
    assert.equal(await p.getAttribute('#b-saltar', 'aria-pressed'), 'true', 'encendido, el botón lo dice');
    if (capturas) await p.screenshot({ path: path.join(capturas, 'a5-vuelo-encendido-412x860.png') });
    /* otro toque: apaga y baja planeando */
    await p.locator('#b-saltar').tap();
    await p.waitForFunction(() => !window.RUN_CITY._jugador.sosteniendo && window.RUN_CITY._jugador.e.vy < -0.5, null, { timeout: 30000 });
    await cuadros(p, 2);
    assert.equal(await p.getAttribute('#b-saltar', 'aria-pressed'), 'false', 'apagado, el botón lo dice');
    /* en el suelo y con el tanque casi lleno, la barra espaciadora: un toque enciende y sube */
    await p.waitForFunction(() => { const J = window.RUN_CITY._jugador; return J.e.enSuelo && J.combustible >= 5.5; }, null, { timeout: 120000 });
    await p.keyboard.press('Space');
    await p.waitForFunction(() => { const J = window.RUN_CITY._jugador, M = window.RUN_CITY._mundo; return J.sosteniendo && J.e.y - M.superficie(J.e.x, J.e.z, J.e.y, false).h > 6; }, null, { timeout: 60000 });
    a5.barra = +(await alto()).toFixed(1);
    /* sin tocar nada más, el combustible se acaba y el vuelo se apaga solo. Se espera el 0 exacto: el juego apaga el vuelo en el
       mismo paso en que el combustible llega a 0, y con «0,001» la prueba a veces miraba un paso antes (falló así el 6‑dic) */
    await p.waitForFunction(() => window.RUN_CITY._jugador.combustible <= 0, null, { timeout: 120000 });
    assert.equal((await estado(p)).sosteniendo, false, 'sin combustible, el vuelo se apaga solo');
    a5.techo = +(await alto()).toFixed(1);
    /* aterriza y no vuelve a despegar */
    await p.waitForFunction(() => window.RUN_CITY._jugador.e.enSuelo, null, { timeout: 120000 });
    await cuadros(p, 60);
    const quieto = await p.evaluate(() => ({ enSuelo: window.RUN_CITY._jugador.e.enSuelo, sosteniendo: !!window.RUN_CITY._jugador.sosteniendo }));
    assert.deepEqual(quieto, { enSuelo: true, sosteniendo: false }, 'al aterrizar sin combustible no vuelve a despegar');
    /* con la pausa abierta, la barra es del diálogo («Seguir») y no enciende el jetpack */
    await p.keyboard.press('KeyP');
    await panelAbierto(p, 'Pausa');
    await p.keyboard.press('Space');
    await panelCerrado(p);
    await p.waitForFunction(() => !window.RUN_CITY.estado().pausa, null, { timeout: 30000 });
    assert.equal((await estado(p)).sosteniendo, false, 'la barra en la pausa no tocó el jetpack');
    await ctx.close();
  }

  assert.deepEqual(errores, [], 'sin errores');
  console.log(`✓ accesibilidad F7: A‑1 diálogo (Tab da la vuelta por ${a1.tab.length}: ${a1.tab.join(' → ')}; Escape y P cierran; la barra activa; el foco vuelve a #${a1.foco}) · A‑2 ${JSON.stringify(a2)} · A‑5 un toque sube ${a5.toque} m, la barra ${a5.barra} m, se apaga sin combustible a ${a5.techo} m y no redespega; sin errores`);
} finally { await nav.close(); await srv.cerrar(); }
