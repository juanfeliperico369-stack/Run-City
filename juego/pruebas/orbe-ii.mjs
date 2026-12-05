#!/usr/bin/env node
/* Run City · Orbe II en el navegador (prueba honesta, Chromium 412 × 860 táctil). El prototipo de la expansión de Eón (PR #35,
   armado por mundo/orbe/expansion-v2/generar.mjs) se abre con ?mundo=orbe-ii. Nada se teletransporta y todo espera por el
   estado del juego (window.RUN_CITY.estado()); el piloto solo oprime teclas, como una persona, en «Avanza solo». Revisa:
   1. el guardado (O2‑B1): sin ranura de Orbe II, el juego arranca de una copia del guardado de hoy (el mismo lugar y el mismo
      progreso, porque lo de hoy no se movió) y guarda aparte; el guardado de hoy no cambia;
   2. Brisamar (O2‑B2), con un guardado hecho en la ranura de Orbe II en la Calle de la Brisa: cargan sus sectores (de la
      rejilla nueva, como J-N4), el barrio se llama Brisamar, hay casas del deco tropical y la playa está vestida, sin errores;
   3. el viaje al muelle (O2‑B4): el piloto sigue la ruta por las calles (RUN_CITY.ruta) hasta la orilla del Muelle de la Sal;
   4. la vuelta: del muelle a la Plaza del Viento por la misma red; el presupuesto de la escena en Brisamar; y de noche, los
      faroles de sus calles encendidos;
   5. con --largo (O2‑B4, larga para la CI): la ida y la vuelta de la capital al pueblo, del Kilómetro Cero a la Plaza del
      Viento y de regreso en moto (5,3 km por trayecto), siguiendo la ruta por las vías que se calcula con los sectores
      armados; mide el tiempo de juego, la velocidad media y los sectores que se cargan y se sueltan por el camino.
   Uso: node juego/pruebas/orbe-ii.mjs [carpeta de capturas] [--largo]   (MC_CPU=3: la página 3 veces más lenta) */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { servir } from '../herramientas/servidor.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const args = process.argv.slice(2).filter(a => !a.startsWith('--')), LARGO = process.argv.includes('--largo');
const capturas = args[0] ? path.resolve(args[0]) : null;
if (capturas) fs.mkdirSync(capturas, { recursive: true });
const srv = await servir(0);
const nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], ...(process.env.MC_CHROMIUM ? { executablePath: process.env.MC_CHROMIUM } : {}) });
const errores = [];
const HOY = 'runcity.v1', II = 'runcity.v1.orbe-ii';
async function pagina(semilla) {
  const ctx = await nav.newContext({ viewport: { width: 412, height: 860 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  if (process.env.MC_CPU) await (await ctx.newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate: Number(process.env.MC_CPU) });
  p.on('pageerror', e => errores.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) errores.push(m.text()); });
  p.on('response', r => { if (r.status() >= 400) errores.push(r.status() + ' ' + new URL(r.url()).pathname); });
  /* el guardado sembrado una sola vez (al recargar no se vuelve a sembrar) */
  await p.addInitScript(s => { if (!sessionStorage.getItem('sembrado')) { sessionStorage.setItem('sembrado', '1'); localStorage.clear(); for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v); } }, semilla);
  return { ctx, p };
}
const esperar = (p, fn, arg, ms = 90000) => p.waitForFunction(fn, arg, { timeout: ms });
const foto = async (p, n) => { if (capturas) await p.screenshot({ path: path.join(capturas, n + '.png') }); };
try {
  /* ---- 1. el guardado: la primera vez en Orbe II arranca de una copia del de hoy ---- */
  {
    const deHoy = JSON.stringify({ prologoVisto: true, paginas: 7, estrellas: 3, pos: [1350, 1099], vehiculo: 'foot', ajustes: { manejo: 'avanza' } });
    const { ctx, p } = await pagina({ [HOY]: deHoy });
    await p.goto(srv.url + '/juego/?mundo=orbe-ii');
    await esperar(p, () => window.RUN_CITY && window.RUN_CITY.listo);
    const r = await p.evaluate(() => ({ mundo: window.RUN_CITY.mundo, e: window.RUN_CITY.estado() }));
    assert.equal(r.mundo, 'orbe-ii', 'abre el mundo de Orbe II');
    assert.equal(r.e.paginas, 7, 'trae el progreso del guardado de hoy');
    assert.ok(Math.hypot(r.e.x - 1350, r.e.z - 1099) < 3, 'arranca en el mismo lugar del guardado de hoy: ' + Math.round(r.e.x) + ', ' + Math.round(r.e.z));
    await p.evaluate(() => dispatchEvent(new Event('pagehide')));
    const g = await p.evaluate(([a, b]) => [localStorage.getItem(a), localStorage.getItem(b)], [HOY, II]);
    assert.equal(g[0], deHoy, 'el guardado de hoy no cambia');
    assert.ok(g[1] && JSON.parse(g[1]).paginas === 7, 'Orbe II guarda en su propia ranura');
    await ctx.close();
    console.log('✓ el guardado: Orbe II arranca de una copia del de hoy (7 páginas, Kilómetro Cero) y guarda aparte; el de hoy no cambia');
  }
  /* Tráfico real en la escena principal: sin modificar posiciones desde las pruebas. */
  { const {ctx,p}=await pagina({[II]:JSON.stringify({prologoVisto:true,pos:[4610,3620],hora:10,ajustes:{manejo:'libre',clima:'despejado',calidad:'baja'}})});
    await p.goto(srv.url+'/juego/?mundo=orbe-ii');await esperar(p,()=>window.RUN_CITY?.listo);await p.locator('#p-jugar').tap();
    await esperar(p,()=>{const t=window.RUN_CITY.estado().trafico;return t.activo&&t.actores>0&&t.visibles>0&&t.lotes===1;});
    const antes=await p.evaluate(()=>window.RUN_CITY.estado().trafico);assert.ok(antes.carriles>0&&antes.actores<=3);
    await p.locator('#b-pausa').tap();await esperar(p,()=>window.RUN_CITY.estado().pausa);const pausa=await p.evaluate(()=>window.RUN_CITY.estado().trafico.tick);await p.waitForTimeout(500);assert.equal(await p.evaluate(()=>window.RUN_CITY.estado().trafico.tick),pausa);
    await foto(p,'orbe-ii-trafico');await ctx.close();console.log('✓ Tráfico del motor en Orbe II: malla instanciada, actores y pausa real'); }
  /* La nueva red ciclista: entrar por la interfaz en una calle del circuito, correr y salir. */
  {const {ctx,p}=await pagina({[II]:JSON.stringify({prologoVisto:true,pos:[4550,3620],vehiculo:'bike',comprados:['foot','bike'],hora:10,ajustes:{manejo:'libre',calidad:'baja',clima:'despejado'}})});
   await p.goto(srv.url+'/juego/?mundo=orbe-ii');await esperar(p,()=>window.RUN_CITY?.listo);await p.locator('#p-carrera').tap();
   await esperar(p,()=>window.RUN_CITY.estado().carrera?.fase==='carrera');await esperar(p,()=>window.RUN_CITY.estado().carrera?.distancia>15);
   const e=await p.evaluate(()=>window.RUN_CITY.estado());assert.equal(e.carrera.carriles,4);assert.equal(e.barrioNombre,'Brisamar');await p.locator('#b-accion').tap();await esperar(p,()=>window.RUN_CITY.estado().carrera===null);
   await foto(p,'orbe-ii-ciclovia');await ctx.close();console.log('✓ Carrera en la nueva Ciclovía del Viento, 4 carriles, entrada y salida reales');}
  /* ---- 2. Brisamar ---- */
  const enBrisamar = JSON.stringify({ prologoVisto: true, paginas: 2, pos: [4610, 3620], vehiculo: 'scooter', comprados: ['foot', 'scooter'], hora: 10, ajustes: { manejo: 'avanza', hora: 'dia', clima: 'despejado' } });
  const { ctx: ctxBrisamar, p } = await pagina({ [II]: enBrisamar });
  await p.goto(srv.url + '/juego/?mundo=orbe-ii&depurar');
  await esperar(p, () => window.RUN_CITY && window.RUN_CITY.listo);
  await p.locator('#p-jugar').tap();
  await esperar(p, () => { const e = window.RUN_CITY.estado(); return !e.portada && !e.pausa && e.sectores.includes('J-N4') && e.sectores.includes('I-N4'); });
  /* si el prólogo o un aviso abrió un panel, se cierra con el ✕, como haría una persona */
  const cerrarPaneles = async () => { for (let k = 0; k < 4 && await p.evaluate(() => window.RUN_CITY.estado().pausa && !document.getElementById('panel').hidden); k++) { await p.locator('#panel-cerrar').tap(); await p.waitForTimeout(150); } };
  await cerrarPaneles();
  const b = await p.evaluate(() => {
    const m = window.RUN_CITY._mundo, e = window.RUN_CITY.estado(), datos = [...m.datos.values()];
    const deco = datos.flatMap(s => s.objetos).filter(o => o.estilo === 'deco_tropical').length;
    const playa = datos.flatMap(s => s.hitos).filter(h => h.tipo === 'playa').length;
    const muelle = datos.flatMap(s => s.hitos).find(h => h.id === 'muelle_brisamar'), plaza = datos.flatMap(s => s.hitos).find(h => h.id === 'plaza_brisamar');
    /* vestidos: los sectores al alcance del detalle (el 72 % del sector más el extra de la calidad, la misma regla de
       actualizar() y, desde el 5‑dic, del arranque) tienen su decorado; los de más lejos nacen con el volumen y se visten al llegar */
    const J = window.RUN_CITY._jugador.e, alcance = m.idx.tamano * 0.72 + m.detalleExtra;
    const alAlcance = [...m.sectores.keys()].filter(id => { const s = m.idx.porId.get(id); return s && Math.hypot(s.x - J.x, s.z - J.z) < alcance; });
    const vestidos = alAlcance.filter(id => m.sectores.get(id).getObjectByName('decorado')).length;
    return { barrio: e.barrioNombre, deco, playa, muelle: muelle && muelle.posicion, plaza: plaza && plaza.posicion, vestidos, alAlcance: alAlcance.length, sectores: e.sectores.length, vehiculo: e.vehiculo };
  });
  assert.equal(b.barrio, 'Brisamar', 'el barrio se llama Brisamar');
  assert.ok(b.deco >= 40, 'hay casas del deco tropical: ' + b.deco);
  assert.ok(b.playa >= 1, 'la Playa de la Brisa está cargada');
  assert.ok(b.muelle && b.plaza, 'el muelle y la plaza están en los sectores cargados');
  assert.ok(b.alAlcance >= 3 && b.vestidos === b.alAlcance, `los sectores cercanos están vestidos: ${b.vestidos} de los ${b.alAlcance} al alcance del detalle`);
  await foto(p, 'orbe-ii-01-brisamar');
  console.log(`✓ Brisamar: ${b.sectores} sectores cargados, ${b.deco} casas del deco tropical, la playa y el muelle; en ${b.vehiculo}`);
  /* ---- 3 y 4. el viaje al muelle y la vuelta a la plaza (el piloto de la racha: persecución pura a 14 m, solo teclas) ---- */
  const conducirHasta = (destino, radio, limite) => conducir(p, cerrarPaneles, destino, radio, null, limite);
  /* (el piloto está abajo, en conducir) */
  const ida = await conducirHasta(b.muelle, 22);
  await foto(p, 'orbe-ii-02-muelle');
  console.log(`✓ el viaje al Muelle de la Sal por las calles: ${ida.recorrido} m en ${ida.juego_s} s de juego (sin teletransportes)`);
  const presupuesto = await p.evaluate(() => { const e = window.RUN_CITY.estado(); return { tri: e.triangulos, dib: e.dibujos }; });
  const vuelta = await conducirHasta(b.plaza, 40);
  await foto(p, 'orbe-ii-03-plaza');
  console.log(`✓ la vuelta a la Plaza del Viento: ${vuelta.recorrido} m en ${vuelta.juego_s} s de juego`);
  /* el presupuesto de la escena en Brisamar (SwiftShader no sirve para medir los cuadros por segundo; sí los triángulos) */
  assert.ok(presupuesto.tri < 400000 && presupuesto.dib < 90, 'la escena en el muelle pasa el presupuesto: ' + JSON.stringify(presupuesto));
  console.log(`✓ el presupuesto en el muelle: ${Math.round(presupuesto.tri / 1000)} mil triángulos y ${presupuesto.dib} llamadas de dibujo`);
  await ctxBrisamar.close();
  /* ---- 4 bis. la noche en Brisamar (O2‑B4: el anochecer): los faroles de sus calles nuevas encienden luz de verdad ---- */
  {
    const { ctx, p: q } = await pagina({ [II]: JSON.stringify({ prologoVisto: true, pos: [4610, 3620], hora: 21, ajustes: { manejo: 'avanza', hora: 'noche', clima: 'despejado', calidad:'media' } }) });
    await q.goto(srv.url + '/juego/?mundo=orbe-ii');
    await esperar(q, () => window.RUN_CITY && window.RUN_CITY.listo);
    await q.locator('#p-jugar').tap();
    try { await esperar(q, () => { const e = window.RUN_CITY.estado(), a = e.ambiente; return e.barrioNombre === 'Brisamar' && a.noche > 0.9 && a.luces >= 1; }); } catch(e) { console.error('NOCHE-BRISAMAR',await q.evaluate(()=>window.RUN_CITY.estado())); throw e; }
    await foto(q, 'orbe-ii-04-noche');
    await ctx.close();
    console.log('✓ la noche en Brisamar: los faroles de sus calles encienden luz de verdad');
  }
  if (LARGO) await capitalPueblo();
  assert.deepEqual(errores, [], 'sin errores en la página');
  console.log('✓ Orbe II en el navegador: guardado aparte, Brisamar, el muelle y la vuelta' + (LARGO ? ', y la capital y el pueblo ida y vuelta' : '') + ', sin errores');
} finally {
  await nav.close(); await srv.cerrar();
}

/* el piloto (el mismo de la racha): maneja en «Avanza solo», tocando A o D según hacia dónde queda el punto de la ruta que va
   adelante (persecución pura: 14 m, o más a más velocidad) y frena con los dos antes de una curva cerrada. La ruta es la del
   juego (RUN_CITY.ruta, por lo cargado) o, en el viaje largo, una polilínea calculada antes con todos los sectores. El límite
   es en tiempo del juego (los pasos de 60 Hz), con el reloj de la pared solo como tope (3 veces) */
async function conducir(p, cerrarPaneles, destino, radio, polilinea = null, limite = 240000) {
    const estado = () => p.evaluate(() => window.RUN_CITY.estado());
    const t0 = Date.now(), paso0 = (await estado()).pasos, abajo = new Set(), dif = (a, c) => Math.atan2(Math.sin(a - c), Math.cos(a - c)); let ruta = polilinea, i = 0, recorrido = 0, antes = null, vmax = 0;
    const sectoresVistos = new Set();
    const apretar = async teclas => { for (const k of [...abajo]) if (!teclas.includes(k)) { await p.keyboard.up(k); abajo.delete(k); } for (const k of teclas) if (!abajo.has(k)) { await p.keyboard.down(k); abajo.add(k); } };
    const llego = e => Math.hypot(e.x - destino[0], e.z - destino[1]) < radio;
    while (Date.now() - t0 < limite * 3) {
      const e = await estado(); if (antes) recorrido += Math.hypot(e.x - antes.x, e.z - antes.z); antes = e; vmax = Math.max(vmax, e.velocidad); for (const id of e.sectores) sectoresVistos.add(id);
      if (llego(e) || (e.pasos - paso0) / 60 > limite / 1000) break;
      if (e.pausa) { await apretar([]); await cerrarPaneles(); continue; }
      if (!ruta) { ruta = await p.evaluate(([x, z]) => window.RUN_CITY.ruta(x, z), destino); i = 0; if (!ruta) { await p.waitForTimeout(200); continue; } }
      const adelante = Math.max(14, e.velocidad * 1.5);
      let j = i; while (j < ruta.length - 1 && Math.hypot(ruta[j][0] - e.x, ruta[j][1] - e.z) < adelante) j++; i = Math.max(i, j);
      const w = ruta[j], err = dif(Math.atan2(w[0] - e.x, w[1] - e.z), e.rumbo);
      const alFinal = j === ruta.length - 1 && Math.hypot(w[0] - e.x, w[1] - e.z) < 22 && Math.abs(err) > 0.45 && e.velocidad > 2.5;
      await apretar((Math.abs(err) > 1.1 && e.velocidad > 5) || alFinal ? ['KeyA', 'KeyD'] : err > 0.12 ? ['KeyD'] : err < -0.12 ? ['KeyA'] : []);
      await p.waitForTimeout(90);
    }
    await apretar([]);
    const fin = await estado();
    /* si no llega, el mensaje dice cómo quedó, como el de piloto.mjs (5‑dic: se trabó de vuelta a la Plaza del Viento) */
    assert.ok(llego(fin), 'el piloto no llegó: ' + JSON.stringify({ x: Math.round(fin.x), z: Math.round(fin.z), destino, juego_s: Math.round((fin.pasos - paso0) / 60), punto: i + '/' + (ruta ? ruta.length : 0), vel: +(+fin.velocidad || 0).toFixed(1), vmax, pausa: fin.pausa, caida: fin.caida, vehiculo: fin.vehiculo, trafico: fin.trafico || null }));
    return { juego_s: Math.round((fin.pasos - paso0) / 60), pared_s: Math.round((Date.now() - t0) / 1000), recorrido: Math.round(recorrido), ruta: ruta ? ruta.length : 0, vmax: Math.round(vmax * 10) / 10, sectores: sectoresVistos.size };
}

/* ---- 5. la capital y el pueblo, ida y vuelta (--largo) ---- */
/* la ruta por las vías con todos los sectores armados (Dijkstra sobre los tramos), como polilínea para el piloto */
function rutaPorVias(desde, hasta) {
  const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../mundo/orbe/expansion-v2/ciudad');
  const I = JSON.parse(fs.readFileSync(path.join(dir, 'indice.json'), 'utf8')), nodos = new Map(), ady = new Map();
  for (const e of I.sectores) { const s = JSON.parse(fs.readFileSync(path.join(dir, e.url), 'utf8')); for (const n of s.nodos) nodos.set(n.id, n.posicion); for (const t of s.tramos) if (t.red === 'vial') { let L = 0; for (let k = 1; k < t.puntos.length; k++) L += Math.hypot(t.puntos[k][0] - t.puntos[k - 1][0], t.puntos[k][1] - t.puntos[k - 1][1]); for (const [u, v, pts] of [[t.desde, t.hasta, t.puntos], [t.hasta, t.desde, [...t.puntos].reverse()]]) { if (!ady.has(u)) ady.set(u, []); ady.get(u).push({ v, L, pts }); } } }
  const cerca = q => { let m = null, d = Infinity; for (const [id, pp] of nodos) if (ady.has(id)) { const k = Math.hypot(pp[0] - q[0], pp[1] - q[1]); if (k < d) { d = k; m = id; } } return m; };
  const a = cerca(desde), z = cerca(hasta), D = new Map([[a, 0]]), de = new Map(), abiertos = new Set([a]);
  while (abiertos.size) { let u = null, f = Infinity; for (const x of abiertos) if (D.get(x) < f) { f = D.get(x); u = x; } if (u === z) break; abiertos.delete(u); for (const e of ady.get(u) || []) if (f + e.L < (D.get(e.v) ?? Infinity)) { D.set(e.v, f + e.L); de.set(e.v, { u, pts: e.pts }); abiertos.add(e.v); } }
  assert.ok(a && z && Number.isFinite(D.get(z)), 'no hay ruta vial entre origen y destino');
  const out = []; let c = z; while (c !== a) { const s = de.get(c); assert.ok(s, 'ruta vial incompleta en ' + c); out.unshift(...s.pts.slice(1)); c = s.u; } out.unshift(nodos.get(a)); out.push(hasta);
  return { puntos: out, largo: Math.round(D.get(z)) };
}
async function capitalPueblo() {
  const KM0 = [1350, 1099], PLAZA = [4550, 3650];
  const { p } = await pagina({ [II]: JSON.stringify({ prologoVisto: true, pos: KM0, vehiculo: 'moto', comprados: ['foot', 'moto'], hora: 9, ajustes: { manejo: 'avanza', hora: 'manana', clima: 'despejado' } }) });
  await p.goto(srv.url + '/juego/?mundo=orbe-ii');
  await esperar(p, () => window.RUN_CITY && window.RUN_CITY.listo);
  await p.locator('#p-jugar').tap();
  await esperar(p, () => { const e = window.RUN_CITY.estado(); return !e.portada && !e.pausa && e.sectores.length >= 4; });
  const cerrar = async () => { for (let k = 0; k < 4 && await p.evaluate(() => window.RUN_CITY.estado().pausa && !document.getElementById('panel').hidden); k++) { await p.locator('#panel-cerrar').tap(); await p.waitForTimeout(150); } };
  await cerrar();
  for (const [de, a, nombre] of [[KM0, PLAZA, 'la ida, del Kilómetro Cero a la Plaza del Viento'], [PLAZA, KM0, 'la vuelta, de la Plaza del Viento al Kilómetro Cero']]) {
    const e0 = await p.evaluate(() => window.RUN_CITY.estado()), r = rutaPorVias([e0.x, e0.z], a);
    const t = await conducir(p, cerrar, a, 45, r.puntos, 900000);
    assert.ok(r.largo >= 4500 && t.recorrido >= 4000, 'recorrido interurbano demasiado corto: ' + JSON.stringify({ ruta_m:r.largo, recorrido_m:t.recorrido }));
    assert.ok(t.sectores > 4, 'el viaje largo no cargó suficientes sectores: ' + t.sectores);
    await foto(p, 'orbe-ii-largo-' + (a === PLAZA ? 'ida' : 'vuelta'));
    console.log(`✓ ${nombre}: ${t.recorrido} m por las vías (la ruta mide ${r.largo} m) en ${t.juego_s} s de juego (${t.pared_s} s de reloj), media ${(t.recorrido / Math.max(1, t.juego_s)).toFixed(1)} m/s, tope ${t.vmax} m/s, ${t.sectores} sectores cargados por el camino`);
  }
}
