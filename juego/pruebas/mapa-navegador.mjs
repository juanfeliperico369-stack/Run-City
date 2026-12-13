#!/usr/bin/env node
/* Run City · el mapa nuevo en el navegador (A3 del pedido del autor del 12‑dic, Claude A), a 412 × 860, táctil y con los
   píxeles de un celular (2,625 por punto), con toques reales:
   1. el radar es nítido: su lienzo tiene los píxeles del celular, no 150 × 150 estirado;
   2. en el Centro del valle, junto al Parque Bolívar, el radar pinta la ciclorruta verde (el verde del mundo, #2e9d55) y los
      lugares de cerca con su ícono;
   3. el mapa grande (el botón «Mapa») pinta las ciclorrutas verdes y los lugares con su ícono, y de cerca, con su nombre;
   4. en Orbe también: su red de ciclorrutas y sus lugares.
   Lo que se cuenta en los lienzos son píxeles del verde de las ciclorrutas (la prueba sin navegador, juego/pruebas/mapa-a3.mjs,
   revisa la familia de íconos y el archivo del GPS).
   Uso: node juego/pruebas/mapa-navegador.mjs [carpeta-de-capturas] */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { servir } from '../herramientas/servidor.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const AQUI = path.dirname(fileURLToPath(import.meta.url)), ACTO = JSON.parse(fs.readFileSync(path.join(AQUI, '..', '..', 'contenido', 'run-city', 'acto1-llegada.json'), 'utf8'));
const pasoDe = id => ACTO.pasos.findIndex(s => s.id === id);
const capturas = process.argv[2] ? path.resolve(process.argv[2]) : null; if (capturas) fs.mkdirSync(capturas, { recursive: true });
const srv = await servir(0), nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], ...(process.env.MC_CHROMIUM ? { executablePath: process.env.MC_CHROMIUM } : {}) });
const errores = [], DPR = 2.625;
/* los píxeles del verde de las ciclorrutas en un lienzo (el centro del trazo es el verde exacto; los bordes, mezclados) */
const verdes = (p, sel) => p.evaluate(s => { const c = document.querySelector(s), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200 && Math.abs(d[i] - 46) < 14 && Math.abs(d[i + 1] - 157) < 14 && Math.abs(d[i + 2] - 85) < 14) n++; return n; }, sel);
async function pagina(guardado, url) {
  const ctx = await nav.newContext({ viewport: { width: 412, height: 860 }, isMobile: true, hasTouch: true, deviceScaleFactor: DPR }), p = await ctx.newPage();
  p.on('pageerror', e => errores.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) errores.push(m.text()); });
  p.on('response', r => { if (r.status() >= 400) errores.push(r.status() + ' ' + new URL(r.url()).pathname); });
  await p.addInitScript(g => { if (!sessionStorage.getItem('s')) { sessionStorage.setItem('s', '1'); localStorage.clear(); localStorage.setItem('runcity.v1', g); } }, JSON.stringify(guardado));
  await p.goto(srv.url + url);
  await p.waitForFunction(() => window.RUN_CITY && window.RUN_CITY.listo, null, { timeout: 120000 });
  await p.locator('#p-jugar').tap();
  await p.waitForFunction(() => { const e = window.RUN_CITY.estado(); return !e.portada && !e.pausa && e.sectores.length >= 9; }, null, { timeout: 120000 });
  return { ctx, p };
}
const foto = async (p, n) => { if (capturas) await p.screenshot({ path: path.join(capturas, n + '.png') }); };
/* el mapa grande: lo abre con el botón y espera la red entera */
async function abrirMapa(p) {
  await p.locator('#b-gps').tap();
  await p.waitForFunction(() => window.RUN_CITY.estado().gps.red === true && window.RUN_CITY.estado().gps.iconos.mapa > 0, null, { timeout: 120000 });
}
try {
  /* ---- 1 a 3. el valle: el Centro, junto al Parque Bolívar y su estación de Las Bicis ---- */
  const AJ = { manejo: 'avanza', hora: 'dia', clima: 'despejado' };
  { const { ctx, p } = await pagina({ prologoVisto: true, mundo: 'valle', posValle: [15056.8, 26362.6], vehiculo: 'bike', comprados: ['foot', 'bike'], paginas: 40, hojas: 5, valleVistos: ['llegada_rionegro_eleccion', 'mirador_valle_despeje', 'bienvenida_gomez_hojas'], acto1: { v: 2, paso: pasoDe('las_bicis'), estaciones: [], terminado: false, carrera: 0, empezadas: ['M-06'], misiones: ['M-06'] }, ajustes: AJ }, '/juego/?mundo=valle');
    /* el radar se dibuja 12 veces por segundo: se espera a que lleve los íconos de cerca (los sectores ya cargados) */
    await p.waitForFunction(() => window.RUN_CITY.estado().gps.iconos.radar > 0, null, { timeout: 60000 });
    const lado = await p.evaluate(() => { const c = document.querySelector('#gps-mini canvas'); return { w: c.width, css: c.getBoundingClientRect().width }; });
    assert.ok(lado.w >= Math.round(lado.css * 2.6) - 1, 'el radar es nítido: ' + lado.w + ' píxeles para ' + lado.css + ' puntos');
    const vr = await verdes(p, '#gps-mini canvas');
    assert.ok(vr > 40, 'el radar pinta la ciclorruta de la Catedral con su verde: ' + vr + ' píxeles');
    const ir = (await p.evaluate(() => window.RUN_CITY.estado().gps)).iconos.radar;
    await foto(p, 'mapa-01-radar');
    await abrirMapa(p);
    /* (13‑dic) la base del mapa (mundo/tuberia/mapa_base.py) y, de cerca, sus teselas de detalle de la ciudad: que lleguen y se pinten */
    await p.waitForFunction(() => { const b = window.RUN_CITY.estado().gps.base; return b && b.imagen && b.detalle && b.teselas > 0; }, null, { timeout: 60000 });
    const vm = await verdes(p, '#gps-mapa'), e1 = (await p.evaluate(() => window.RUN_CITY.estado().gps));
    assert.ok(vm > 400, 'el mapa grande pinta las ciclorrutas verdes: ' + vm + ' píxeles');
    await foto(p, 'mapa-02-valle');
    for (let k = 0; k < 2; k++) { const m = (await p.evaluate(() => window.RUN_CITY.estado().gps.vista.mpp)); await p.locator('#gps-mas').tap(); await p.waitForFunction(m => window.RUN_CITY.estado().gps.vista.mpp < m, m); }
    const e2 = await p.evaluate(() => window.RUN_CITY.estado().gps);
    assert.ok(e2.vista.mpp < 1.2 && e2.iconos.mapa >= 2, 'de cerca, los lugares con su ícono y su nombre: ' + JSON.stringify(e2.iconos));
    await foto(p, 'mapa-03-valle-cerca');
    for (let k = 0; k < 6; k++) { const m = (await p.evaluate(() => window.RUN_CITY.estado().gps.vista.mpp)); await p.locator('#gps-menos').tap(); await p.waitForFunction(m => window.RUN_CITY.estado().gps.vista.mpp > m, m); }
    const vl = await verdes(p, '#gps-mapa'), e3 = await p.evaluate(() => window.RUN_CITY.estado().gps);
    assert.ok(vl > 2000, 'de lejos se ve la red de ciclorrutas del valle: ' + vl + ' píxeles a ' + e3.vista.mpp + ' m por punto');
    await foto(p, 'mapa-04-valle-lejos');
    await p.locator('#panel-cerrar').tap(); await p.waitForFunction(() => !window.RUN_CITY.estado().pausa);
    console.log(`✓ el valle: el radar nítido (${lado.w} píxeles para ${Math.round(lado.css)} puntos) con la ciclorruta verde (${vr} píxeles) y ${ir} lugares con ícono; el mapa grande sobre su base (${e1.base.teselas} teselas de detalle de cerca) con las ciclorrutas (${vm} píxeles; ${vl} de lejos) y ${e1.iconos.mapa} íconos (${e2.iconos.mapa} de cerca, con su nombre)`);
    await ctx.close(); }
  /* ---- 4. Orbe ---- */
  { const { ctx, p } = await pagina({ prologoVisto: true, vehiculo: 'bike', comprados: ['foot', 'bike'], ajustes: AJ }, '/juego/');
    await abrirMapa(p);
    /* dos toques a «−»: de 2,4 a 6,7 m por punto, la isla casi entera (el tope es unos 8,7) */
    for (let k = 0; k < 2; k++) { const m = (await p.evaluate(() => window.RUN_CITY.estado().gps.vista.mpp)); await p.locator('#gps-menos').tap(); await p.waitForFunction(m => window.RUN_CITY.estado().gps.vista.mpp > m, m); }
    const vo = await verdes(p, '#gps-mapa'), eo = await p.evaluate(() => window.RUN_CITY.estado().gps);
    assert.ok(vo > 300, 'Orbe: el mapa grande pinta sus ciclorrutas verdes: ' + vo + ' píxeles');
    assert.ok(eo.iconos.mapa >= 1, 'Orbe: sus lugares con ícono');
    await foto(p, 'mapa-05-orbe');
    console.log(`✓ Orbe: el mapa grande con sus ciclorrutas verdes (${vo} píxeles) y ${eo.iconos.mapa} lugares con ícono`);
    await ctx.close(); }
  assert.deepEqual(errores, [], 'sin errores en la consola');
} finally { await nav.close(); await srv.cerrar?.(); }
