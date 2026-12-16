#!/usr/bin/env node
/* Run City · F3‑B3/B4 · el valle en el navegador (prueba honesta, 412 × 860 táctil; el piloto solo oprime teclas en «Avanza
   solo» y el Metro se toma con el botón, como una persona). Revisa:
   1. la llegada: quien vuela de Orbe arranca en el Alto de Las Palmas, en bici; el Señor Lugares lo recibe y, al rodar por Las
      Palmas hacia el mirador, gana Hojas de Las Bicis (la primera la celebra Gómez), y el acto 1 le pide la bajada;
   2. el Centro, misión M-07 de Gómez (el acto 1 único, acto1-llegada.json): una partida guardada en la parada de los buses al
      aeropuerto corre la carrera de Las Bicis por la ciclorruta más cercana (50 m), rueda hasta la estación de Las Bicis del
      Parque Berrío (el destino del paso, en lat/lon) y el acto sigue al Parque Bolívar; luego, en la estación Parque Berrío,
      toca «🚇 Metro a …» y en San Antonio (A, B y T) la taquilla deja elegir la línea y toma el tranvía: un Crédito por viaje,
      Rosalba la primera vez y el dato del Señor Lugares en cada llegada;
   3. la misión M-08 de Rosalba: llega a San Antonio, toma la línea A en la taquilla hasta Parque Berrío y sigue en Metro a
      Prado; Rosalba da sus Créditos y la Editora abre la última misión.
   (La lógica del acto entero, con las entregas con reloj y los premios, la prueba juego/pruebas/acto1.mjs.)
   Uso: node juego/pruebas/valle.mjs [carpeta-de-capturas] */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { servir } from '../herramientas/servidor.mjs';
import { conducir } from './piloto.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const AQUI = path.dirname(fileURLToPath(import.meta.url)), I = JSON.parse(fs.readFileSync(path.join(AQUI, '..', '..', 'mundo', 'valle', 'ciudad', 'indice.json'), 'utf8'));
const ACTO = JSON.parse(fs.readFileSync(path.join(AQUI, '..', '..', 'contenido', 'run-city', 'acto1-llegada.json'), 'utf8'));
const pasoDe = id => ACTO.pasos.findIndex(s => s.id === id);
/* VALLE_PARTES=2,3 corre solo esas partes (por defecto, todas) */
const PARTES = process.env.VALLE_PARTES ? new Set(process.env.VALLE_PARTES.split(',').map(Number)) : null, parte = n => !PARTES || PARTES.has(n);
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
/* (16‑dic) al llegar, el tren o la cabina se queda en la estación y el juego pregunta: el repartidor se baja con «🚶 Bajarse en …».
   Si un aviso del acto tapó la pregunta, se cierra y el botón del contexto («🚉 …: seguir o bajarse») la abre otra vez */
const bajarseEn = async p => {
  await p.waitForFunction(() => { const s = window.RUN_CITY.estado().paseo; return s.activo && s.enEstacion; }, null, { timeout: 150000 });
  const boton = '🚶 Bajarse en ' + await p.evaluate(() => window.RUN_CITY.estado().paseo.hasta);
  for (let k = 0; k < 8; k++) {
    if (await p.locator('#panel .viaje', { hasText: boton }).count() && await p.evaluate(() => !document.getElementById('panel').hidden)) { await p.locator('#panel .viaje', { hasText: boton }).tap(); break; }
    if (await p.evaluate(() => !document.getElementById('panel').hidden)) { await p.locator('#panel-cerrar').tap(); await p.waitForTimeout(200); continue; }
    await p.waitForFunction(() => /^🚉 /.test(document.getElementById('b-accion').textContent) && !document.getElementById('b-accion').hidden, null, { timeout: 10000 });
    await p.locator('#b-accion').tap(); await p.waitForFunction(() => !document.getElementById('panel').hidden, null, { timeout: 10000 });
  }
  await p.waitForFunction(() => { const e = window.RUN_CITY.estado(); return !e.paseo?.activo && !e.pausa; }, null, { timeout: 150000 });
};
const AJUSTES = { manejo: 'avanza', hora: 'dia', clima: 'despejado' };
try {
  /* ---- 1. la llegada al Alto de Las Palmas y las primeras Hojas, cuesta abajo ---- */
  if (parte(1)) {
    const { ctx, p, cerrarPaneles, valle } = await pagina({ prologoVisto: true, mundo: 'valle', vehiculo: 'bike', comprados: ['foot', 'bike'], ajustes: { ...AJUSTES, clima: 'cambia' } }, '/juego/?mundo=valle&depurar');   // el tiempo sin fijar: el Alto pone su neblina
    const v0 = await valle(), e0 = await p.evaluate(() => window.RUN_CITY.estado());
    assert.ok(Math.hypot(e0.x - I.inicio.posicion[0], e0.z - I.inicio.posicion[1]) < 3, 'arranca en el Alto de Las Palmas');
    assert.ok(v0.vistos.includes('llegada_rionegro_eleccion'), 'el Señor Lugares da la bienvenida');
    assert.equal(await p.locator('#dialogo-quien').textContent(), 'Señor Lugares');
    assert.equal(v0.acto.id, 'bajada', 'el acto 1 empieza por la bajada');
    assert.equal(v0.neblina, true, 'en el Alto de Las Palmas hay neblina (se abre en el mirador)');
    assert.equal(await p.locator('#mision-nombre').textContent(), 'Acto 1 · La bajada por Las Palmas', 'el panel dice la misión M-06');
    const bi = await p.locator('#billetera').boundingBox(), ad = await p.locator('#arriba-der').boundingBox();
    assert.ok(bi.x + bi.width <= ad.x, 'la billetera no queda bajo los botones de arriba (nada recortado)');
    assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('.moneda')].filter(m => !m.hidden).map(m => m.className.split(' ')[1])), ['paginas', 'hojas', 'creditos'], 'las 3 monedas del valle (las estrellas se quedan en Orbe)');
    await foto(p, 'valle-01-alto-de-las-palmas');
    /* un punto de la vía a unos 300 m, el más cercano al mirador: la bajada por Las Palmas, hacia Medellín */
    const mirador = I.escenas.find(s => s.id === 'mirador_valle_despeje').posicion;
    const destino = await p.evaluate(M => { const m = window.RUN_CITY._mundo, e = window.RUN_CITY.estado(); let b = null; for (const s of m.datos.values()) for (const n of s.nodos) { const d = Math.hypot(n.posicion[0] - e.x, n.posicion[1] - e.z), k = Math.hypot(n.posicion[0] - M[0], n.posicion[1] - M[1]); if (d > 240 && d < 340 && (!b || k < b.k)) b = { p: n.posicion, k, h: n.altura_m }; } return b; }, mirador);
    assert.ok(destino, 'hay vía hacia el mirador');   // desde la parada del bus, la vía sube unos 20 m hasta el alto antes de bajar
    /* (12‑dic) 240 s de juego, como las demás del valle: la ruta mide 849 m y sube 38 m, y con la física real de los vehículos (el
       pedido del autor del 3‑dic, en el juego desde el 8‑dic) la bici sube Las Palmas a 11-17 km/h, como en la calle: llega en unos
       140 a 165 s. Los 150 s eran de la física arcade, con la que llegaba en 80 */
    const t = await conducir(p, cerrarPaneles, destino.p, 15, null, 240000);
    await p.waitForFunction(() => window.RUN_CITY.valle().hojas >= 2, null, { timeout: 30000 });
    const v1 = await valle();
    assert.ok(v1.vistos.includes('bienvenida_gomez_hojas'), 'Gómez celebra la primera Hoja');
    assert.equal(await p.locator('#m-hojas').isVisible(), true, 'las Hojas se ven en la billetera');
    await foto(p, 'valle-02-las-palmas');
    console.log(`✓ la llegada: el Señor Lugares en el Alto de Las Palmas y ${v1.hojas} Hojas de Las Bicis en ${t.recorrido} m por Las Palmas hacia el mirador (${Math.round(destino.h - e0.y)} m de desnivel, ${t.juego_s} s de juego, tope ${t.vmax} m/s; Gómez celebra la primera)`);
    await ctx.close();
  }
  /* ---- 2. el Centro, la misión M-07 de Gómez («Estación por estación»), desde un guardado que ya cumplió la bajada (M-06):
     la primera Hoja, la carrera por una ciclorruta, la estación de Las Bicis del Parque Berrío y, de paso, el Metro de
     estación en estación con el transbordo en San Antonio (la taquilla: se elige el tranvía) ---- */
  if (parte(2)) {
    const parada = I.puertas.find(q => q.id === 'parada_berrio').posicion, berrio = I.estaciones.find(s => s.nombre === 'Parque Berrío');
    const { ctx, p, cerrarPaneles, valle } = await pagina({ prologoVisto: true, mundo: 'valle', posValle: parada, vehiculo: 'bike', comprados: ['foot', 'bike'], paginas: 40, hojas: 5, valleVistos: ['llegada_rionegro_eleccion', 'mirador_valle_despeje'], acto1: { v: 2, paso: pasoDe('las_bicis'), estaciones: [], terminado: false, carrera: 0, empezadas: ['M-06'], misiones: ['M-06'] }, ajustes: AJUSTES }, '/juego/?mundo=valle');
    const frenar = async () => { await p.keyboard.down('KeyA'); await p.keyboard.down('KeyD'); await p.waitForFunction(() => window.RUN_CITY.estado().velocidad < 0.3, null, { timeout: 30000 }); };
    const soltar = async () => { await p.keyboard.up('KeyA'); await p.keyboard.up('KeyD'); };
    await p.waitForFunction(() => window.RUN_CITY.valle().acto.mision === 'M-07', null, { timeout: 30000 });
    assert.equal(await p.locator('#mision-nombre').textContent(), 'Acto 1 · Estación por estación', 'el panel dice la misión M-07');
    await p.waitForFunction(() => document.getElementById('dialogo-quien').textContent === 'Gómez', null, { timeout: 15000 });   // Gómez se presenta (valle_01)
    /* la carrera de Las Bicis: llegar a la ciclorruta más cercana, quedarse quieto sobre ella y tocar «➜ Seguir la ciclorruta»
       (si la inercia lo saca del borde o la carrera se acaba antes de 50 m, vuelve a intentarlo, como una persona) */
    let ciclo = null;
    for (let intento = 0; intento < 4; intento++) {
      ciclo = await p.evaluate(() => window.RUN_CITY.cicloviaMasCercana(400)); assert.ok(ciclo, 'hay una ciclorruta cerca de la parada');
      await conducir(p, cerrarPaneles, ciclo.punto, 3, null, 120000); await frenar();
      if (!(await p.evaluate(() => window.RUN_CITY.cicloviaMasCercana(4.5)))) { await soltar(); continue; }
      await p.waitForFunction(() => document.getElementById('b-accion').textContent === '➜ Seguir la ciclorruta', null, { timeout: 10000 });
      await soltar(); await p.locator('#b-accion').tap();
      await p.waitForFunction(() => window.RUN_CITY.estado().carrera?.fase === 'carrera', null, { timeout: 10000 });
      await p.waitForFunction(() => window.RUN_CITY.valle().acto.carrera >= 50 || window.RUN_CITY.estado().carrera === null, null, { timeout: 60000 });
      /* salir con «✕ Salir de la carrera»; si el toque no alcanzó (la carrera iba en un golpe o terminaba sola), se toca otra vez */
      for (let k = 0; k < 4 && await p.evaluate(() => window.RUN_CITY.estado().carrera !== null); k++) {
        if (!k) await foto(p, 'valle-03-carrera');
        if ((await p.locator('#b-accion').textContent()) === '✕ Salir de la carrera') await p.locator('#b-accion').tap();
        await p.waitForFunction(() => window.RUN_CITY.estado().carrera === null, null, { timeout: 8000 }).catch(() => {});
      }
      assert.equal(await p.evaluate(() => window.RUN_CITY.estado().carrera), null, 'sale de la carrera con el botón');
      if ((await valle()).acto.carrera >= 50) break;
    }
    const vc = await valle(); assert.ok(vc.acto.carrera >= 50, 'la carrera por la ciclorruta llega a 50 m: ' + vc.acto.carrera);
    assert.equal(vc.acto.id, 'bicis_berrio', 'con la primera Hoja, el paso es la estación de Las Bicis del Parque Berrío');
    assert.ok(Array.isArray(vc.acto.destino), 'el paso tiene destino (lat/lon del acto, en metros del valle)');
    /* la estación de Las Bicis del Parque Berrío: al llegar, la carrera ya hecha cuenta sola y sigue el Parque Bolívar */
    const tb = await conducir(p, cerrarPaneles, vc.acto.destino, 18, null, 150000);
    await p.waitForFunction(() => window.RUN_CITY.valle().acto.id === 'bicis_bolivar', null, { timeout: 30000 });
    assert.ok(/m [↑↗→↘↓↙←↖]/.test(await p.locator('#mision-dist').textContent()), 'el panel muestra la distancia y la flecha hacia el Parque Bolívar');
    await foto(p, 'valle-04-las-bicis-berrio');
    const t = await conducir(p, cerrarPaneles, berrio.posicion, 22, null, 150000);
    await frenar(); await p.waitForFunction(() => window.RUN_CITY.valle().estacion, null, { timeout: 30000 });
    const viajes = [];
    const viajar = async (k, boton) => {
      if (boton) { await p.locator('#panel .viaje', { hasText: boton }).tap(); }
      else await p.locator('#b-accion').tap();
      /* el viaje es un paseo en el tren (2‑dic): se espera la llegada, con su Crédito, y el repartidor se baja en la estación */
      await p.waitForFunction(n => { const e = window.RUN_CITY.estado(), v = window.RUN_CITY.valle(); return v.creditos >= n && e.paseo?.enEstacion; }, k, { timeout: 150000 });
      await bajarseEn(p);
      const v = await valle(); viajes.push(v.estacion); return v;
    };
    /* 1. Parque Berrío → San Antonio, con el botón (la línea A sigue su sentido) */
    let texto = await p.locator('#b-accion').textContent(); assert.equal(texto, '🚇 Metro a San Antonio');
    let v = await viajar(1); assert.equal(v.estacion, 'San Antonio'); assert.ok(v.vistos.includes('bienvenida_rosalba_creditos'), 'Rosalba celebra el primer Crédito');
    /* 2. San Antonio es transbordo (A, B y T): el botón abre la taquilla y se elige el tranvía hacia San José */
    texto = await p.locator('#b-accion').textContent(); assert.equal(texto, '🚇 Elegir línea');
    await p.locator('#b-accion').tap(); await p.waitForFunction(() => !document.getElementById('panel').hidden, null, { timeout: 10000 });
    const ops = await p.locator('#panel .viaje').allTextContents();
    for (const o of ['Línea A → Alpujarra', 'Línea A → Parque Berrío', 'Línea B → Cisneros', 'Tranvía → San José']) assert.ok(ops.includes(o), 'la taquilla ofrece ' + o + ': ' + ops.join(' · '));
    for (const b of await p.locator('#panel .viaje').all()) { const caja = await b.boundingBox(); assert.ok(caja.height >= 44, 'botón de la taquilla de 44 px o más'); }
    await foto(p, 'valle-05-taquilla');
    v = await viajar(2, 'Tranvía → San José'); assert.equal(v.estacion, 'San José'); assert.equal(v.linea, 'T', 'quedó en el tranvía');
    /* 3. San José → Pabellón del Agua, en el tranvía (el sentido que se eligió en la taquilla). La parada del bus de la línea 2
       queda a 65 m, pero el botón del tranvía sigue derecho: el bus se toma en su parada o desde el panel de la llegada */
    texto = await p.locator('#b-accion').textContent(); assert.equal(texto, '🚇 Tranvía a Pabellón del Agua');
    v = await viajar(3); assert.equal(v.estacion, 'Pabellón del Agua');
    await soltar();
    v = await valle(); const g = await p.evaluate(() => JSON.parse(localStorage.getItem('runcity.v1')));
    assert.equal(v.creditos, 3); assert.ok(v.hojas >= 6, 'rodó en bici: ' + v.hojas + ' Hojas');
    assert.equal(v.acto.id, 'bicis_bolivar', 'los viajes no cumplen la misión de Gómez: sigue el Parque Bolívar');
    assert.equal(g.creditos, 3, 'los Créditos quedan guardados'); assert.ok(g.acto1.carrera >= 50, 'la carrera queda guardada');
    assert.equal(g.acto1.v, 2); assert.ok(g.acto1.empezadas.includes('M-07'), 'la misión de Gómez queda empezada en el guardado');
    assert.equal(g.acto1.paso, pasoDe('bicis_bolivar'), 'el paso del acto queda guardado');
    console.log(`✓ M-07 de Gómez: la carrera de Las Bicis por ${ciclo.tramo ? 'una ciclorruta real' : 'la ciclorruta'} (${vc.acto.carrera} m), ${tb.recorrido} m hasta Las Bicis del Parque Berrío (el paso siguiente: el Parque Bolívar), ${t.recorrido} m hasta el Metro y en Metro y tranvía a ${viajes.join(', ')}, con el transbordo en la taquilla de San Antonio`);
    await ctx.close();
  }
  /* ---- 3. la misión M-08 de Rosalba («Como relojito»), desde un guardado con M-06 y M-07 cumplidas: llegar a San Antonio,
     el primer viaje (en la taquilla, la línea A hacia Parque Berrío) y la llegada en Metro a Prado. Al cumplirla, Rosalba da
     sus Créditos y la Editora abre la última misión (M-09) ---- */
  if (parte(3)) {
    const parada = I.puertas.find(q => q.id === 'parada_berrio').posicion, sa = I.estaciones.find(s => s.nombre === 'San Antonio' && s.linea === 'A');
    const { ctx, p, cerrarPaneles, valle } = await pagina({ prologoVisto: true, mundo: 'valle', posValle: parada, vehiculo: 'bike', comprados: ['foot', 'bike'], paginas: 85, hojas: 20, valleVistos: ['llegada_rionegro_eleccion', 'mirador_valle_despeje', 'bienvenida_gomez_hojas'], acto1: { v: 2, paso: pasoDe('san_antonio'), estaciones: [], terminado: false, carrera: 60, empezadas: ['M-06', 'M-07'], misiones: ['M-06', 'M-07'] }, ajustes: AJUSTES }, '/juego/?mundo=valle&depurar');
    const frenar = async () => { await p.keyboard.down('KeyA'); await p.keyboard.down('KeyD'); await p.waitForFunction(() => window.RUN_CITY.estado().velocidad < 0.3, null, { timeout: 30000 }); };
    const soltar = async () => { await p.keyboard.up('KeyA'); await p.keyboard.up('KeyD'); };
    await p.waitForFunction(() => window.RUN_CITY.valle().acto.id === 'san_antonio', null, { timeout: 30000 });
    assert.equal(await p.locator('#mision-nombre').textContent(), 'Acto 1 · Como relojito', 'el panel dice la misión M-08');
    /* Rosalba espera en el andén, a 26 m de la estación. Como una persona que ve la flecha, se llega por la calle que pasa a su
       lado (el punto de la calzada más cercano a ella): el piloto va derecho desde la última esquina de su ruta y no le da la
       vuelta a una manzana */
    const meta = (await valle()).acto.destino;
    const calle = await p.evaluate(M => { const m = window.RUN_CITY._mundo; let b = null; for (const s of m.datos.values()) for (const t of s.tramos) if (t.red === 'vial') for (let i = 1; i < t.puntos.length; i++) { const a = t.puntos[i - 1], c = t.puntos[i], ux = c[0] - a[0], uz = c[1] - a[1], L = ux * ux + uz * uz || 1, k = Math.max(0, Math.min(1, ((M[0] - a[0]) * ux + (M[1] - a[1]) * uz) / L)), q = [a[0] + k * ux, a[1] + k * uz], d = Math.hypot(q[0] - M[0], q[1] - M[1]); if (!b || d < b.d) b = { q, d, nombre: t.nombre }; } return b; }, meta);
    assert.ok(calle && calle.d < 24, 'hay una calle junto a Rosalba: ' + JSON.stringify(calle));
    const t = await conducir(p, cerrarPaneles, calle.q, 5, null, 150000);
    await p.waitForFunction(() => window.RUN_CITY.valle().acto.id === 'transporte', null, { timeout: 30000 });
    await p.waitForFunction(() => document.getElementById('dialogo-quien').textContent === 'Rosalba', null, { timeout: 15000 });   // Rosalba se presenta (valle_05)
    await foto(p, 'valle-06-rosalba');
    await conducir(p, cerrarPaneles, sa.posicion, 22, null, 120000);
    await frenar(); await p.waitForFunction(() => window.RUN_CITY.valle().estacion === 'San Antonio', null, { timeout: 30000 });
    assert.equal(await p.locator('#b-accion').textContent(), '🚇 Elegir línea');
    await p.locator('#b-accion').tap(); await p.waitForFunction(() => !document.getElementById('panel').hidden, null, { timeout: 10000 });
    await p.locator('#panel .viaje', { hasText: 'Línea A → Parque Berrío' }).tap();
    await p.waitForFunction(() => { const e = window.RUN_CITY.estado(), v = window.RUN_CITY.valle(); return v.creditos >= 1 && e.paseo?.enEstacion; }, null, { timeout: 150000 });
    await bajarseEn(p);
    /* el paso del acto avanza en el cuadro siguiente a la llegada (con el salto de antes coincidía por suerte): se espera por el estado */
    await p.waitForFunction(() => window.RUN_CITY.valle().acto.id !== 'transporte', null, { timeout: 15000 });
    let v = await valle(); assert.equal(v.estacion, 'Parque Berrío'); assert.equal(v.acto.id, 'prado', 'el primer viaje cumple «toma el Metro»; sigue llegar a Prado');
    assert.equal(await p.locator('#b-accion').textContent(), '🚇 Metro a Prado', 'la línea A sigue hacia Prado');
    await p.locator('#b-accion').tap();
    await p.waitForFunction(() => window.RUN_CITY.valle().acto.misiones.includes('M-08'), null, { timeout: 150000 });
    await bajarseEn(p);
    await soltar();
    v = await valle(); const g = await p.evaluate(() => JSON.parse(localStorage.getItem('runcity.v1')));
    assert.equal(v.estacion, 'Prado'); assert.equal(v.acto.mision, 'M-09', 'la Editora abre la última misión');
    assert.equal(v.acto.id, 'entrega_gomez');
    assert.equal(v.creditos, 2 + 5, 'dos viajes y el premio de Rosalba (5 Créditos)');
    assert.equal(g.creditos, 7);
    assert.ok(g.paginas >= 85 + 55, 'las páginas del premio quedan guardadas (y las que recogió rodando): ' + g.paginas);
    assert.ok(g.acto1.misiones.includes('M-08'), 'M-08 queda cumplida en el guardado');
    await foto(p, 'valle-07-como-relojito');
    console.log(`✓ M-08 de Rosalba: ${t.recorrido} m hasta San Antonio, la taquilla (línea A) a Parque Berrío y el Metro a Prado; +5 Créditos y +55 páginas, y la Editora abre M-09`);
    await ctx.close();
  }
  assert.deepEqual(errores, [], 'sin errores en la consola');
} finally { await nav.close(); await srv.cerrar(); }
