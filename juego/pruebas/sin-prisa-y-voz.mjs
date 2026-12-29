#!/usr/bin/env node
/* Run City · A‑8 «Sin prisa» y A‑9 «Leer en voz alta» de la F7, en el navegador a 412 × 860, con toques reales y esperas
   por estado (el estado del juego, el DOM o el reloj de la página; nunca segundos de reloj en la prueba):
   A‑8 · con el guardado de siempre viene apagado (factor 1). En la racha, con el juego en pausa, encenderlo dobla el reloj
         que va corriendo y apagarlo lo devuelve. Encendido, el reloj sigue bajando al jugar, el ajuste se guarda y, al volver
         a abrir el juego, una racha nueva empieza con el doble de tiempo (240 s en vez de 120), y el HUD lo muestra.
   A‑9 · la voz del teléfono se reemplaza por una de mentiras (la CI no trae voces), que anota lo que se le pide leer:
         - sin voz en español, el ajuste no aparece y las páginas no traen el botón «🔊 Leer»;
         - con voces en inglés, de España y de Colombia, escoge la de Colombia;
         - viene apagada, y nada se lee solo;
         - el botón «🔊 Leer» de una página perdida encontrada la lee aunque la lectura esté apagada; mide 44 px o más, y
           cerrar el panel calla la voz;
         - encendida, el diálogo del prólogo se lee con quién habla; no sigue solo mientras la voz lee, aunque pase su tiempo
           de siempre; al terminar de leer, sigue y lee lo siguiente;
         - abrir la pausa calla la voz y el diálogo espera callado; al cerrarla, la página cortada se lee otra vez;
         - el ajuste se guarda; apagarla calla la voz.
   Uso: node juego/pruebas/sin-prisa-y-voz.mjs [carpeta-de-capturas] */
import assert from 'node:assert/strict';
import path from 'node:path';
import { createRequire } from 'node:module';
import { servir } from '../herramientas/servidor.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const capturas = process.argv[2] || null;
const srv = await servir(0), nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], ...(process.env.MC_CHROMIUM ? { executablePath: process.env.MC_CHROMIUM } : {}) });
const errores = [];

/* la voz de mentiras: reemplaza speechSynthesis antes de que cargue el juego y anota lo que se le pide leer */
function vozDeMentiras(voces) {
  const dichos = [], cancelados = [];
  let actual = null;
  class Enunciado { constructor(t) { this.text = t; this.voice = null; this.lang = ''; this.rate = 1; this.pitch = 1; this.onend = null; this.onerror = null; } }
  const s = new EventTarget();
  Object.assign(s, {
    speaking: false, pending: false, paused: false,
    getVoices: () => voces.map(v => ({ ...v, localService: true, default: false, voiceURI: v.name })),
    speak(u) { dichos.push({ texto: u.text, voz: u.voice ? u.voice.name : null, lang: u.lang, rate: u.rate }); actual = u; this.speaking = true; },
    cancel() { const u = actual; actual = null; this.speaking = false; if (u) { cancelados.push(u.text); if (u.onerror) setTimeout(() => u.onerror({ error: 'canceled' }), 0); } },
    pause() {}, resume() {}
  });
  Object.defineProperty(window, 'speechSynthesis', { value: s, configurable: true });
  window.SpeechSynthesisUtterance = Enunciado;
  window.__voz = { dichos, cancelados, get hablando() { return !!actual; }, terminar() { const u = actual; actual = null; s.speaking = false; if (u && u.onend) u.onend({}); } };
}

/* una página nueva con el guardado dado y la voz de mentiras con estas voces */
async function abrir(guardado, voces, idioma = '') {
  const ctx = await nav.newContext({ viewport: { width: 412, height: 860 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }), p = await ctx.newPage();
  p.on('pageerror', e => errores.push(String(e)));
  p.on('console', m => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) errores.push(m.text().slice(0, 300)); });
  await p.addInitScript(vozDeMentiras, voces);
  await p.addInitScript(g => { if (!sessionStorage.getItem('s')) { sessionStorage.setItem('s', '1'); localStorage.clear(); localStorage.setItem('runcity.v1.orbe-ii', g); } }, JSON.stringify(guardado));
  await p.goto(srv.url + '/juego/?mundo=orbe-ii&depurar' + (idioma && '&idioma=' + idioma));
  await listo(p);
  return { ctx, p };
}
const listo = p => p.waitForFunction(() => window.RUN_CITY?.listo, null, { timeout: 180000 });
const estado = p => p.evaluate(() => window.RUN_CITY.estado());
const voz = p => p.evaluate(() => ({ dichos: window.__voz.dichos.slice(), cancelados: window.__voz.cancelados.length, hablando: window.__voz.hablando }));
/* espera n cuadros dibujados */
const cuadros = (p, n) => p.evaluate(n => new Promise(ok => { let i = 0; const f = () => (++i >= n ? ok() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
const panelAbierto = (p, t) => p.waitForFunction(t => !document.getElementById('panel').hidden && (!t || document.getElementById('panel-titulo').textContent === t), t, { timeout: 30000 });
const panelCerrado = p => p.waitForFunction(() => document.getElementById('panel').hidden, null, { timeout: 30000 });
const dialogo = p => p.evaluate(() => ({ visible: !document.getElementById('dialogo').hidden, quien: document.getElementById('dialogo-quien').textContent, texto: document.getElementById('dialogo-texto').textContent }));
const sinPuntos = t => t.replace(/\s…$/, '');
const cerca = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg} (${a} frente a ${b})`);

try {
  /* ---------- A‑8: «Sin prisa», en la racha, sin voz en español en el teléfono ---------- */
  const a8 = {};
  {
    const { ctx, p } = await abrir({ prologoVisto: true, mundo: 'orbe-ii', perdidas: [1] }, [{ name: 'Prueba en-US', lang: 'en-US' }]);
    const e0 = await estado(p);
    assert.equal(e0.sinPrisa, false, 'con el guardado de siempre, «Sin prisa» viene apagado');
    assert.equal(e0.factorPlazo, 1, 'el factor de los relojes es 1');
    /* A‑9, sin voz en español: ni el ajuste ni el botón de las páginas */
    assert.equal(e0.vozDisponible, false, 'con solo una voz en inglés no hay voz para leer');
    await p.locator('#p-ajustes').tap();
    await panelAbierto(p, 'Ajustes');
    assert.equal(await p.locator('#a-voz').count(), 0, 'sin voz en español, el ajuste de leer en voz alta no aparece');
    assert.equal(await p.locator('#a-prisa').isChecked(), false, 'la casilla de «Sin prisa» empieza sin marcar');
    await p.locator('#panel-cerrar').tap();
    await panelCerrado(p);
    await p.locator('#p-mas').tap(); await p.locator('#p-historia').tap();
    await panelAbierto(p, 'Historia');
    assert.equal(await p.locator('#panel button[data-leer]').count(), 0, 'sin voz, las páginas encontradas no traen el botón «🔊 Leer»');
    await p.locator('#panel-cerrar').tap();
    await panelCerrado(p);

    /* la racha: 120 s de reloj al empezar */
    await p.locator('#p-mas').tap(); await p.locator('#p-racha').tap();
    await p.waitForFunction(() => { const e = window.RUN_CITY.estado(); return !e.portada && !e.pausa && e.racha.activa && e.sectores.length > 3; }, null, { timeout: 180000 });
    const r0 = (await estado(p)).racha.reloj;
    assert.ok(r0 > 100 && r0 <= 120, `la racha empieza con 120 s (${r0})`);
    a8.inicio = r0;
    /* en pausa el reloj no corre; encender «Sin prisa» lo dobla y apagarlo lo devuelve */
    await p.locator('#b-pausa').tap();
    await panelAbierto(p, 'Pausa');
    await p.waitForFunction(() => window.RUN_CITY.estado().pausa, null, { timeout: 30000 });
    const rA = (await estado(p)).racha.reloj;
    await cuadros(p, 20);
    assert.equal((await estado(p)).racha.reloj, rA, 'con la pausa abierta, el reloj de la racha no corre');
    await p.locator('#z-ajustes').tap();
    await panelAbierto(p, 'Ajustes');
    await p.locator('#a-prisa').tap();
    await p.waitForFunction(() => window.RUN_CITY.estado().sinPrisa, null, { timeout: 30000 });
    const eB = await estado(p);
    assert.equal(eB.factorPlazo, 2, 'encendido, el factor es 2');
    cerca(eB.racha.reloj, 2 * rA, 0.2, 'encender «Sin prisa» dobla el reloj que va corriendo');
    await p.locator('#a-prisa').tap();
    await p.waitForFunction(() => !window.RUN_CITY.estado().sinPrisa, null, { timeout: 30000 });
    cerca((await estado(p)).racha.reloj, rA, 0.2, 'apagarlo lo devuelve');
    await p.locator('#a-prisa').tap();
    await p.waitForFunction(() => window.RUN_CITY.estado().sinPrisa, null, { timeout: 30000 });
    const rD = (await estado(p)).racha.reloj;
    cerca(rD, 2 * rA, 0.2, 'y encenderlo otra vez lo vuelve a doblar');
    a8.pausa = rA; a8.doble = rD;
    /* se cierran los ajustes (vuelve la pausa) y se sigue: el reloj corre otra vez */
    await p.locator('#panel-cerrar').tap();
    await panelAbierto(p, 'Pausa');
    await p.locator('#z-seguir').tap();
    await panelCerrado(p);
    await p.waitForFunction(r => { const e = window.RUN_CITY.estado(); return !e.pausa && e.racha.activa && e.racha.reloj < r - 1; }, rD, { timeout: 60000 });
    if (capturas) await p.screenshot({ path: path.join(capturas, 'a8-sin-prisa-racha-412x860.png') });

    /* el ajuste se guardó: al volver a abrir el juego sigue encendido y una racha nueva da 240 s */
    await p.reload();
    await listo(p);
    const e1 = await estado(p);
    assert.equal(e1.sinPrisa, true, 'al volver a abrir el juego, «Sin prisa» sigue encendido');
    assert.equal(e1.factorPlazo, 2);
    await p.locator('#p-racha').tap();
    await p.waitForFunction(() => { const e = window.RUN_CITY.estado(); return !e.portada && !e.pausa && e.racha.activa && e.sectores.length > 3; }, null, { timeout: 180000 });
    const r1 = (await estado(p)).racha.reloj;
    assert.ok(r1 > 220 && r1 <= 240, `con «Sin prisa», la racha nueva empieza con 240 s (${r1})`);
    a8.nueva = r1;
    /* el HUD muestra los segundos de verdad: más de tres minutos */
    await p.waitForFunction(() => { const e = window.RUN_CITY.estado(); return e.racha.reloj < 235 && e.racha.reloj > 180 && /⏱ 3:\d\d/.test(document.getElementById('mision').textContent); }, null, { timeout: 60000 });
    a8.hud = (await p.locator('#mision').textContent()).match(/⏱ \d:\d\d/)[0];
    await ctx.close();
  }

  /* ---------- (0.68) en inglés, la página se lee en inglés y con una voz en inglés ---------- */
  {
    const { ctx, p } = await abrir({ mundo: 'orbe-ii', perdidas: [1] }, [{ name: 'Prueba es-CO', lang: 'es-CO' }, { name: 'Prueba en-US', lang: 'en-US' }], 'en');
    await p.locator('#p-mas').tap(); await p.locator('#p-historia').tap(); await p.locator('#panel button[data-leer]').first().tap();
    await p.waitForFunction(() => window.__voz.dichos.length === 1, null, { timeout: 30000 });
    const d = (await voz(p)).dichos[0]; assert.match(d.texto, /^Page 1\. The blank press\. Sunday/, 'lee la página en inglés'); assert.equal(d.voz, 'Prueba en-US', 'con una voz en inglés');
    await ctx.close();
  }

  /* ---------- A‑9: «Leer en voz alta», con voces en inglés, de España y de Colombia ---------- */
  const a9 = {};
  {
    const { ctx, p } = await abrir({ mundo: 'orbe-ii', perdidas: [1] }, [{ name: 'Prueba en-US', lang: 'en-US' }, { name: 'Prueba es-ES', lang: 'es-ES' }, { name: 'Prueba es-CO', lang: 'es-CO' }]);
    const e0 = await estado(p);
    assert.equal(e0.vozDisponible, true, 'con voces en español hay voz para leer');
    assert.equal(e0.leerEnVoz, false, 'la lectura viene apagada');
    assert.equal(e0.sinPrisa, false);
    assert.equal((await voz(p)).dichos.length, 0, 'apagada, nada se lee solo');

    /* el botón «🔊 Leer» de la página perdida encontrada la lee, aunque la lectura esté apagada */
    await p.locator('#p-mas').tap(); await p.locator('#p-historia').tap();
    await panelAbierto(p, 'Historia');
    const botones = p.locator('#panel button[data-leer]');
    assert.equal(await botones.count(), 1, 'una página encontrada, un botón «🔊 Leer»');
    const caja = await botones.first().boundingBox();
    assert.ok(caja && caja.width >= 44 && caja.height >= 44, `el botón «🔊 Leer» mide 44 px o más (${caja && Math.round(caja.width)} × ${caja && Math.round(caja.height)})`);
    if (capturas) await p.screenshot({ path: path.join(capturas, 'a9-historia-leer-412x860.png') });
    await botones.first().tap();
    await p.waitForFunction(() => window.__voz.dichos.length === 1, null, { timeout: 30000 });
    const v1 = await voz(p);
    assert.match(v1.dichos[0].texto, /^Página 1\. /, 'lee la página con su número y su título');
    assert.equal(v1.dichos[0].voz, 'Prueba es-CO', 'escoge la voz de Colombia');
    assert.equal(v1.dichos[0].lang, 'es-CO');
    a9.pagina = v1.dichos[0].texto.slice(0, 60);
    await p.locator('#panel-cerrar').tap();
    await panelCerrado(p);
    assert.equal((await voz(p)).hablando, false, 'cerrar el panel calla la voz');

    /* se enciende en los ajustes de la portada */
    await p.locator('#p-ajustes').tap();
    await panelAbierto(p, 'Ajustes');
    assert.equal(await p.locator('#a-voz').isChecked(), false, 'la casilla de leer en voz alta empieza sin marcar');
    await p.locator('#a-voz').tap();
    await p.waitForFunction(() => window.RUN_CITY.estado().leerEnVoz, null, { timeout: 30000 });
    await p.locator('#panel-cerrar').tap();
    await panelCerrado(p);
    const antes = (await voz(p)).dichos.length;

    /* el prólogo: el primer diálogo se lee con quién habla */
    await p.locator('#p-jugar').tap();
    await p.waitForFunction(n => !document.getElementById('dialogo').hidden && window.__voz.dichos.length > n, antes, { timeout: 180000 });
    const d1 = await dialogo(p), t1 = await p.evaluate(() => performance.now());
    const v2 = await voz(p), dicho1 = v2.dichos[antes];
    assert.equal(dicho1.texto, d1.quien + '. ' + sinPuntos(d1.texto), 'lee quién habla y lo que dice la página del diálogo');
    assert.equal(dicho1.voz, 'Prueba es-CO');
    a9.dialogo = dicho1.texto.slice(0, 60);
    if (capturas) await p.screenshot({ path: path.join(capturas, 'a9-dialogo-leyendo-412x860.png') });
    /* mientras la voz lee, el diálogo no sigue solo aunque pase su tiempo de siempre */
    const deSiempre = Math.max(3500, d1.texto.length * 60);
    await p.waitForFunction(t => performance.now() > t, t1 + deSiempre + 1000, { timeout: 60000 });
    await cuadros(p, 3);
    assert.equal((await dialogo(p)).texto, d1.texto, 'mientras lee, el diálogo espera');
    assert.equal((await voz(p)).hablando, true, 'y la voz sigue leyendo');
    /* termina de leer: el diálogo sigue y se lee lo siguiente */
    await p.evaluate(() => window.__voz.terminar());
    await p.waitForFunction(n => window.__voz.dichos.length > n + 1, antes, { timeout: 30000 });
    const d2 = await dialogo(p), v3 = await voz(p), dicho2 = v3.dichos[antes + 1];
    assert.notEqual(d2.texto, d1.texto, 'al terminar de leer, el diálogo sigue');
    assert.ok(dicho2.texto.endsWith(sinPuntos(d2.texto)), 'y se lee la página nueva');
    /* la pausa calla la voz y el diálogo espera callado, aunque pase su tiempo; al cerrarla, la página cortada se lee otra vez */
    const cancelados = v3.cancelados;
    await p.locator('#b-pausa').tap();
    await panelAbierto(p, 'Pausa');
    const v4 = await voz(p), tPausa = await p.evaluate(() => performance.now());
    assert.equal(v4.hablando, false, 'abrir la pausa calla la voz');
    assert.ok(v4.cancelados > cancelados, 'la voz se cortó');
    const n4 = v4.dichos.length;
    await p.waitForFunction(t => performance.now() > t, tPausa + Math.max(3500, d2.texto.length * 60) + 1000, { timeout: 60000 });
    await cuadros(p, 3);
    assert.equal((await dialogo(p)).texto, d2.texto, 'con la pausa abierta, el diálogo espera');
    const v5 = await voz(p);
    assert.equal(v5.dichos.length, n4, 'y no se lee nada por encima de la pausa');
    await p.locator('#z-seguir').tap();
    await panelCerrado(p);
    await p.waitForFunction(n => window.__voz.dichos.length > n, n4, { timeout: 30000 });
    const v6 = await voz(p);
    assert.equal(v6.dichos[n4].texto, dicho2.texto, 'al cerrar la pausa, la página cortada se lee otra vez desde el principio');
    assert.equal((await dialogo(p)).texto, d2.texto, 'y el diálogo sigue en esa página');
    a9.dichos = v6.dichos.length;

    /* el ajuste se guardó: al volver a abrir el juego sigue encendido; apagarlo calla la voz */
    await p.reload();
    await listo(p);
    assert.equal((await estado(p)).leerEnVoz, true, 'al volver a abrir el juego, la lectura sigue encendida');
    await p.locator('#p-mas').tap(); await p.locator('#p-historia').tap();
    await panelAbierto(p, 'Historia');
    await p.locator('#panel button[data-leer]').first().tap();
    await p.waitForFunction(() => window.__voz.hablando, null, { timeout: 30000 });
    await p.locator('#panel-cerrar').tap();
    await panelCerrado(p);
    await p.locator('#p-ajustes').tap();
    await panelAbierto(p, 'Ajustes');
    await p.locator('#a-voz').tap();
    await p.waitForFunction(() => !window.RUN_CITY.estado().leerEnVoz, null, { timeout: 30000 });
    assert.equal((await voz(p)).hablando, false, 'apagada, la voz se calla');
    await p.locator('#panel-cerrar').tap();
    await panelCerrado(p);
    await ctx.close();
  }

  assert.deepEqual(errores, [], 'sin errores');
  console.log(`✓ «Sin prisa» y «Leer en voz alta» (F7): A‑8 racha ${a8.inicio} s → en pausa ${a8.pausa} s, doblado a ${a8.doble} s; al volver a abrir, una racha nueva da ${a8.nueva} s y el HUD dice «${a8.hud}» · A‑9 voz de Colombia; la página: «${a9.pagina}…»; el diálogo: «${a9.dialogo}…»; espera a la voz, la pausa la calla y ${a9.dichos} lecturas; sin voz en español, ni ajuste ni botón; sin errores`);
} finally { await nav.close(); await srv.cerrar(); }
