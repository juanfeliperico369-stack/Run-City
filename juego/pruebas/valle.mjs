#!/usr/bin/env node
/* Run City · F3‑B3/B4 · el valle en el navegador (prueba honesta, 412 × 860 táctil; el piloto solo oprime teclas en «Avanza
   solo» y el Metro se toma con el botón, como una persona). Revisa:
   1. la llegada: quien vuela de Orbe arranca en el Alto de Las Palmas, en bici; el Señor Lugares lo recibe y, al rodar por Las
      Palmas hacia el mirador, gana Hojas de Las Bicis (la primera la celebra Gómez), y el acto 1 le pide la bajada;
   2. el Centro: una partida guardada en la parada de los buses al aeropuerto, a dos cuadras del Parque Berrío, rueda hasta la
      estación Parque Berrío, frena, toca «🚇 Metro a …» y sigue de estación en estación: un Crédito por viaje, Rosalba la primera vez, el
      dato del Señor Lugares en cada llegada y, con tres estaciones, el acto 1 cumplido.
   Uso: node juego/pruebas/valle.mjs [carpeta-de-capturas] */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { servir } from '../herramientas/servidor.mjs';
import { conducir } from './piloto.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const AQUI = path.dirname(fileURLToPath(import.meta.url)), I = JSON.parse(fs.readFileSync(path.join(AQUI, '..', '..', 'mundo', 'valle', 'llegada', 'indice.json'), 'utf8'));
const capturas = process.argv[2] ? path.resolve(process.argv[2]) : null; if (capturas) fs.mkdirSync(capturas, { recursive: true });
const srv = await servir(0), nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], ...(process.env.MC_CHROMIUM ? { executablePath: process.env.MC_CHROMIUM } : {}) });
const errores = [];
async function pagina(guardado, url) {
  const ctx = await nav.newContext({ viewport: { width: 412, height: 860 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }), p = await ctx.newPage();
  p.on('pageerror', e => errores.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) errores.push(m.text()); });
  p.on('response', r => { if (r.status() >= 400) errores.push(r.status() + ' ' + new URL(r.url()).pathname); });
  await p.addInitScript(g => { if (!sessionStorage.getItem('s')) { sessionStorage.setItem('s', '1'); localStorage.clear(); localStorage.setItem('runcity.v1', g); } }, JSON.stringify(guardado));
  await p.goto(srv.url + url);
  await p.waitForFunction(() => window.RUN_CITY && window.RUN_CITY.listo, null, { timeout: 120000 });
  await p.locator('#p-jugar').tap();
  await p.waitForFunction(() => { const e = window.RUN_CITY.estado(); return !e.portada && !e.pausa && e.sectores.length > 0; }, null, { timeout: 120000 });
  const cerrarPaneles = async () => { for (let k = 0; k < 4 && await p.evaluate(() => window.RUN_CITY.estado().pausa && !document.getElementById('panel').hidden); k++) { await p.locator('#panel-cerrar').tap(); await p.waitForTimeout(150); } };
  return { ctx, p, cerrarPaneles, valle: () => p.evaluate(() => window.RUN_CITY.valle()) };
}
const foto = async (p, n) => { if (capturas) await p.screenshot({ path: path.join(capturas, n + '.png') }); };
const AJUSTES = { manejo: 'avanza', hora: 'dia', clima: 'despejado' };
try {
  /* ---- 1. la llegada al Alto de Las Palmas y las primeras Hojas, cuesta abajo ---- */
  {
    const { ctx, p, cerrarPaneles, valle } = await pagina({ prologoVisto: true, mundo: 'valle', vehiculo: 'bike', comprados: ['foot', 'bike'], ajustes: AJUSTES }, '/juego/?mundo=valle&depurar');
    const v0 = await valle(), e0 = await p.evaluate(() => window.RUN_CITY.estado());
    assert.ok(Math.hypot(e0.x - I.inicio.posicion[0], e0.z - I.inicio.posicion[1]) < 3, 'arranca en el Alto de Las Palmas');
    assert.ok(v0.vistos.includes('llegada_rionegro_eleccion'), 'el Señor Lugares da la bienvenida');
    assert.equal(await p.locator('#dialogo-quien').textContent(), 'Señor Lugares');
    assert.equal(v0.acto.id, 'bajada', 'el acto 1 empieza por la bajada');
    await p.waitForFunction(()=>document.getElementById('mision-nombre').textContent==='Acto 1 · El recién llegado',null,{timeout:30000});
    assert.equal(await p.locator('#mision-nombre').textContent(), 'Acto 1 · El recién llegado');
    const bi = await p.locator('#billetera').boundingBox(), ad = await p.locator('#arriba-der').boundingBox();
    assert.ok(bi.x + bi.width <= ad.x, 'la billetera no queda bajo los botones de arriba (nada recortado)');
    assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('.moneda')].filter(m => !m.hidden).map(m => m.className.split(' ')[1])), ['paginas', 'hojas', 'creditos'], 'las 3 monedas del valle (las estrellas se quedan en Orbe)');
    await foto(p, 'valle-01-alto-de-las-palmas');
    /* un punto de la vía a unos 300 m, el más cercano al mirador: la bajada por Las Palmas, hacia Medellín */
    const mirador = I.escenas.find(s => s.id === 'mirador_valle_despeje').posicion;
    const destino = await p.evaluate(M => { const m = window.RUN_CITY._mundo, e = window.RUN_CITY.estado(); let b = null; for (const s of m.datos.values()) for (const n of s.nodos) { const d = Math.hypot(n.posicion[0] - e.x, n.posicion[1] - e.z), k = Math.hypot(n.posicion[0] - M[0], n.posicion[1] - M[1]); if (d > 240 && d < 340 && (!b || k < b.k)) b = { p: n.posicion, k, h: n.altura_m }; } return b; }, mirador);
    assert.ok(destino, 'hay vía hacia el mirador');   // desde la parada del bus, la vía sube unos 20 m hasta el alto antes de bajar
    const t = await conducir(p, cerrarPaneles, destino.p, 15, null, 150000);
    await p.waitForFunction(() => window.RUN_CITY.valle().hojas >= 2, null, { timeout: 30000 });
    const v1 = await valle();
    assert.ok(v1.vistos.includes('bienvenida_gomez_hojas'), 'Gómez celebra la primera Hoja');
    assert.equal(await p.locator('#m-hojas').isVisible(), true, 'las Hojas se ven en la billetera');
    await foto(p, 'valle-02-las-palmas');
    console.log(`✓ la llegada: el Señor Lugares en el Alto de Las Palmas y ${v1.hojas} Hojas de Las Bicis en ${t.recorrido} m por Las Palmas hacia el mirador (${Math.round(destino.h - e0.y)} m de desnivel, ${t.juego_s} s de juego, tope ${t.vmax} m/s; Gómez celebra la primera)`);
    await ctx.close();
  }
  /* ---- 2. el Centro: de la parada de los buses al aeropuerto a Parque Berrío y en Metro de estación en estación ---- */
  {
    const parada = I.puertas.find(q => q.id === 'parada_berrio').posicion, berrio = I.estaciones.find(s => s.nombre === 'Parque Berrío');
    const { ctx, p, cerrarPaneles, valle } = await pagina({ prologoVisto: true, mundo: 'valle', posValle: parada, vehiculo: 'bike', comprados: ['foot', 'bike'], valleVistos: ['llegada_rionegro_eleccion'], ajustes: AJUSTES }, '/juego/?mundo=valle');
    const t = await conducir(p, cerrarPaneles, berrio.posicion, 22, null, 150000);
    await p.keyboard.down('KeyA'); await p.keyboard.down('KeyD');   // frena (en «Avanza solo», las dos)
    await p.waitForFunction(() => { const e = window.RUN_CITY.estado(); return e.velocidad < 0.3 && window.RUN_CITY.valle().estacion; }, null, { timeout: 30000 });
    const viajes = [];
    for (let n = 1; n <= 3; n++) {
      const texto = await p.locator('#b-accion').textContent();
      assert.match(texto, /^🚇 (Metro|Tranvía) a /, 'el botón ofrece el Metro: ' + texto);
      await p.locator('#b-accion').tap();
      await p.waitForFunction(k => { const e = window.RUN_CITY.estado(), v = window.RUN_CITY.valle(); return v.creditos >= k && !e.pausa; }, n, { timeout: 60000 });
      const v = await valle(); viajes.push(texto.replace(/^🚇 (Metro|Tranvía) a /, '') + (v.estacion ? '' : ' (?)'));
      assert.equal(v.estacion, texto.replace(/^🚇 (Metro|Tranvía) a /, ''), 'llega a la estación que dice el botón');
      if (n === 1) { assert.ok(v.vistos.includes('bienvenida_rosalba_creditos'), 'Rosalba celebra el primer Crédito'); await foto(p, 'valle-03-metro'); }
    }
    await p.keyboard.up('KeyA'); await p.keyboard.up('KeyD');
    await p.waitForFunction(() => window.RUN_CITY.valle().acto.terminado, null, { timeout: 30000 });
    const v = await valle(), g = await p.evaluate(() => JSON.parse(localStorage.getItem('runcity.v1')));
    assert.equal(v.creditos, 3); assert.ok(v.hojas >= 1, 'rodó en bici hasta Parque Berrío: ' + v.hojas + ' Hojas');
    assert.equal(g.creditos, 3, 'los Créditos quedan guardados'); assert.equal(g.acto1.terminado, true, 'el acto 1 queda guardado');
    assert.equal(await p.locator('#mision').isVisible(), false, 'el panel del acto se esconde al cumplirlo');
    await foto(p, 'valle-04-acto-1');
    console.log(`✓ el Centro: ${t.recorrido} m en bici de la parada de los buses al aeropuerto a la estación Parque Berrío, y en Metro a ${viajes.join(', ')}: ${v.creditos} Créditos de El Transporte Público (Rosalba celebra el primero), el dato del Señor Lugares en cada estación y el acto 1 cumplido (${v.acto.estaciones.join(', ')})`);
    await ctx.close();
  }
  assert.deepEqual(errores, [], 'sin errores en la consola');
} finally { await nav.close(); await srv.cerrar(); }
