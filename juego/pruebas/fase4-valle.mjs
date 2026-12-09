#!/usr/bin/env node
/* Run City · prueba rápida (sin navegador) de la Fase 4 (§ 7 y R13 de docs/PLAN-RUN-CITY.md):
   1. Contenido JSON (implementos-seguridad.json, actos-2-3-valle.json, guion-actos-2-3-valle.json): cero marcas ajenas,
      cero nombres de IA, todas las líneas de guion y estaciones reales del valle existen.
   2. Progresión completa Acto 1 -> Acto 2 -> Acto 3 en Valle (incluyendo pasos de implemento, cable y encargo al paso).
   3. Efectos reales de los 3 implementos de seguridad (casco_pro amortigua caída, luz_led enciende faro y da +12 % agarre
      con lluvia, chaleco_reflectivo suma +20 % en encargos al paso).
   4. Los 4 vehículos acuáticos (lancha, moto_agua, kayak, pedales) con velocidades, modelos 3D exclusivos y animaciones.
   5. Migración limpia de guardado viejo en guardado.js. */
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import * as THREE from '../../comun/three.js';
import { normalizarIndice } from '../../comun/sector-formato.js';
import { Jugador, ACUATICOS } from '../src/jugador.js';
import { Valle } from '../src/valle.js';
import { EncargosVivos } from '../src/encargos-vivos.js';
import { GuatapePostales, POSTALES_GUATAPE } from '../src/guatape-postales.js';
import { HITOS } from '../../comun/modelos/hitos.js';
import * as G from '../src/guardado.js';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const leer = rel => JSON.parse(fs.readFileSync(path.join(RAIZ, rel), 'utf8'));

const cfgSeg = leer('contenido/run-city/implementos-seguridad.json');
const actos23 = leer('contenido/run-city/actos-2-3-valle.json');
const guion23 = leer('contenido/run-city/guion-actos-2-3-valle.json');
const acto1 = leer('contenido/run-city/acto1-llegada.json');
const vehiculos = leer('contenido/run-city/vehiculos.json');
const vidaCiudad = leer('contenido/run-city/vida-ciudad.json');
const indice = normalizarIndice(leer('mundo/valle/ciudad/indice.json'));

/* 1. Contenido limpio: cero marcas ajenas y cero nombres de IA */
const PROHIBIDOS = [
  /\bencicla\b/i, /\bmetro de medell[ií]n\b/i, /\bcoltejer\b/i, /\bbancolombia\b/i, /\b[eé]xito\b/i, /\brappi\b/i, /\buber\b/i,
  /\bclaude\b/i, /\bgemini\b/i, /\bcodex\b/i, /\bantigravity\b/i, /\bopenai\b/i, /\banthropic\b/i, /\bchatgpt\b/i
];
for (const [nombre, obj] of [['implementos-seguridad', cfgSeg], ['actos-2-3-valle', actos23], ['guion-actos-2-3-valle', guion23]]) {
  const txt = JSON.stringify(obj);
  for (const rx of PROHIBIDOS) assert.ok(!rx.test(txt), `Texto prohibido en ${nombre}: ${rx}`);
}
assert.equal(vehiculos.vehiculos.length, 17, 'el catálogo de 17 vehículos terrestres sigue intacto');
assert.equal(cfgSeg.seguridad.length, 3, '3 implementos de seguridad');
assert.equal(cfgSeg.acuaticos.length, 4, '4 vehículos acuáticos');

const idsGuion = new Set(guion23.lineas.map(l => l.id));
const nombresEst = new Set((indice.estaciones || []).map(e => e.nombre));
for (const A of actos23.actos) {
  for (const m of A.misiones) {
    for (const id of [...(m.al_empezar || []), ...(m.al_terminar || [])]) assert.ok(idsGuion.has(id), `falta línea ${id} en guion-actos-2-3-valle.json`);
  }
  for (const s of A.pasos) {
    for (const id of (s.al_cumplir || [])) assert.ok(idsGuion.has(id), `falta línea ${id} en paso ${s.id}`);
    if (s.tipo === 'estacion_destino') assert.ok(nombresEst.has(s.estacion), `estación inexistente en índice del valle: ${s.estacion}`);
  }
}

/* 2. Progresión encadenada Acto 1 -> Acto 2 -> Acto 3 */
{
  const avisos = [], dialogos = [];
  const hud = { avisar: t => avisos.push(t), hablar: ls => dialogos.push(...ls), mision: () => {} };
  const guardado = G.cargar({ getItem: () => null, setItem: () => {} });
  guardado.acto1.v = acto1.version; guardado.acto1.terminado = true; guardado.acto1.paso = acto1.pasos.length;
  const valle = new Valle({ indice, guardado, hud, lineas: guion23.lineas, acto: acto1, actos: actos23.actos });
  const estDe = nombre => valle.estaciones.find(e => e.nombre === nombre);
  const M = indice.marco;
  const aXZ = d => [(d.lon - M.origen[0]) * M.escala_m_por_grado[0], (d.lat - M.origen[1]) * M.escala_m_por_grado[1]];

  /* Acto 2 arranca automáticamente tras terminar Acto 1 */
  valle.cuadro({ x: 0, z: 0, rumbo: 0, velocidad: 0, enSuelo: true }, 'foot', 0.1);
  assert.equal(valle.estado().acto.actoId, 'acto2', 'al terminar Acto 1 pasa al Acto 2');
  assert.equal(valle.estado().acto.id, 'sede_rio');

  /* M-10: llegar al Edificio Inteligente del Río y a la estación Universidad */
  const [rx, rz] = aXZ(actos23.actos[0].pasos[0].donde);
  valle.cuadro({ x: rx, z: rz, rumbo: 0, velocidad: 0, enSuelo: true }, 'foot', 0.1);
  assert.equal(valle.estado().acto.id, 'ruta_universidad');
  valle.llegarA(estDe('Universidad'));
  valle.cuadro({ x: rx, z: rz, rumbo: 0, velocidad: 0, enSuelo: true }, 'foot', 0.1);
  assert.equal(valle.estado().acto.id, 'primer_implemento');

  /* M-11: equipar primer implemento, rodar 150 m en carrera y llegar al Estadio */
  guardado.seguridad.push('casco_pro');
  valle.cuadro({ x: rx, z: rz, rumbo: 0, velocidad: 0, enSuelo: true }, 'bike', 0.1);
  assert.equal(valle.estado().acto.id, 'carrera_valle');
  valle.cuadro({ x: rx, z: rz, rumbo: 0, velocidad: 10, enSuelo: true }, 'bike', 0.1, { distancia: 160 });
  assert.equal(valle.estado().acto.id, 'visita_estadio');
  const [ex, ez] = aXZ(actos23.actos[0].pasos[4].donde);
  valle.cuadro({ x: ex, z: ez, rumbo: 0, velocidad: 0, enSuelo: true }, 'bike', 0.1);
  assert.equal(valle.estado().acto.id, 'viaje_cable');

  /* M-12: viaje en cable aéreo + encargo al paso */
  valle.llegarA({ nombre: 'Santo Domingo', linea: 'K', orden: 3, cable: true, posicion: [0, 0] });
  valle.cuadro({ x: ex, z: ez, rumbo: 0, velocidad: 0, enSuelo: true }, 'foot', 0.1);
  assert.equal(valle.estado().acto.id, 'encargo_barrio');
  guardado.encargosHechos = 1;
  valle.cuadro({ x: ex, z: ez, rumbo: 0, velocidad: 0, enSuelo: true }, 'foot', 0.1);

  /* Acto 2 completo -> transiciona automáticamente a Acto 3 */
  assert.equal(guardado.acto2.terminado, true, 'Acto 2 completado');
  assert.equal(valle.estado().acto.actoId, 'acto3', 'arranca Acto 3 automáticamente');
  assert.equal(valle.estado().acto.id, 'extremo_norte');

  /* Acto 3: Niquía -> La Estrella -> Poblado -> Envigado -> Sabaneta -> Parque Berrío */
  for (const estNombre of ['Niquía', 'La Estrella', 'Poblado', 'Envigado', 'Sabaneta']) {
    valle.llegarA(estDe(estNombre));
    valle.cuadro({ x: ex, z: ez, rumbo: 0, velocidad: 0, enSuelo: true }, 'foot', 0.1);
  }
  assert.equal(valle.estado().acto.id, 'meta_berrio');
  const [bx, bz] = aXZ(actos23.actos[1].pasos[5].donde);
  valle.cuadro({ x: bx, z: bz, rumbo: 0, velocidad: 0, enSuelo: true }, 'foot', 0.1);
  assert.equal(guardado.acto3.terminado, true, 'Acto 3 completado');
  assert.deepEqual(valle.estado().actosTerminados, ['acto1', 'acto2', 'acto3']);
  assert.ok(guardado.paginas >= 510 && guardado.hojas >= 65 && guardado.creditos >= 45, 'premios acumulados de Actos 2 y 3');
}

/* 3. Efectos reales de los 3 implementos de seguridad */
{
  const M = { datos: new Map(), rejObs: new Map(), idSector: () => 'S0', *_cerca() {}, superficie: () => ({ h: 0, puente: false }), agua: () => false, nivelAgua: () => 0, resolver: (x, z) => [x, z] };
  /* casco_pro reduce caída dura a <= 0.45 */
  const J1 = new Jugador({ escena: new THREE.Scene(), mundo: M, vehiculos, x: 0, z: 0, rumbo: 0 });
  J1.cambiarVehiculo('bike'); J1.aplicarSeguridad(['casco_pro']);
  J1.e.y = 14; J1.e.enSuelo = false; J1.e.vy = -16;
  for (let i = 0; i < 60 && !J1.e.enSuelo; i++) J1.paso(1 / 60, { mx: 0, my: 0, correr: false, saltar: false, freno: false }, 0);
  assert.ok(J1.e.caida > 0 && J1.e.caida <= 0.46, `casco_pro amortigua caída (${J1.e.caida.toFixed(2)})`);

  /* luz_led da +12 % agarre en lluvia y enciende el haz de noche */
  const manejoBase = J1.perfil().manejo;
  J1.lluvia = true; J1.aplicarSeguridad(['luz_led']);
  const manejoLed = J1.perfil().manejo;
  assert.ok(manejoLed > manejoBase * 1.11, `luz_led mejora manejo bajo lluvia (${manejoLed.toFixed(2)} vs ${manejoBase.toFixed(2)})`);
  J1.oscuro = true; J1.dibujar(1, 1 / 60);
  assert.equal(J1.faroLed?.visible, true, 'luz_led enciende faro frontal de noche');
  J1.oscuro = false; J1.lluvia = false; J1.dibujar(1, 1 / 60);
  assert.equal(J1.faroLed?.visible, false, 'luz_led se apaga de día despejado');

  /* chaleco_reflectivo da +20 % en encargos al paso y suma encargosHechos */
  const nodos = new Map([['n1', { id: 'n1', posicion: [240, 0] }]]);
  const mundoEnc = { nodos, agua: () => false, superficie: () => ({ h: 0 }) };
  const gSin = { paginas: 0, hojas: 0, seguridad: [] }, gCon = { paginas: 0, hojas: 0, seguridad: ['chaleco_reflectivo'] };
  const hudStub = { avisar: () => {}, hablar: () => {}, mision: () => {} };
  const eSin = new EncargosVivos({ datos: vidaCiudad, escena: new THREE.Scene(), mundo: mundoEnc, hud: hudStub, guardado: gSin, enValle: true });
  const eCon = new EncargosVivos({ datos: vidaCiudad, escena: new THREE.Scene(), mundo: mundoEnc, hud: hudStub, guardado: gCon, enValle: true });
  const a1 = eSin.iniciar({ x: 0, z: 0 }); eSin.paso(0.1, { x: a1.destino[0], z: a1.destino[1], rumbo: 0 }, false);
  const a2 = eCon.iniciar({ x: 0, z: 0 }); eCon.paso(0.1, { x: a2.destino[0], z: a2.destino[1], rumbo: 0 }, false);
  assert.ok(gCon.paginas > gSin.paginas, `chaleco_reflectivo da bono en encargos (${gCon.paginas} > ${gSin.paginas})`);
  assert.equal(gCon.encargosHechos, 1, 'incrementa encargosHechos al completar');

  /* visibilidad 3D real en el repartidor al equipar casco_pro, chaleco_reflectivo y luz_led */
  const contarVerts = r => { let n = 0; r.traverse(o => { if (o.isMesh) n += o.geometry.attributes.position.count; }); return n; };
  J1.cambiarVehiculo('foot');
  J1.aplicarSeguridad([]);
  const vertsBase = contarVerts(J1.modelo.raiz);
  J1.aplicarSeguridad(['casco_pro', 'chaleco_reflectivo', 'luz_led']);
  const vertsSeg = contarVerts(J1.modelo.raiz);
  assert.ok(vertsSeg > vertsBase + 150, `equipo de seguridad 3D suma geometría real (${vertsSeg} > ${vertsBase})`);
  J1.vestir({ casco: null });
  J1.aplicarSeguridad(['luz_led']);
  const vertsLedPecho = contarVerts(J1.modelo.raiz);
  assert.ok(vertsLedPecho > 1200, 'luz_led sin casco se monta en el arnés pectoral sin errores');
  J1.aplicarSeguridad(['casco_pro']);
  assert.ok(contarVerts(J1.modelo.raiz) > vertsLedPecho, 'casco_pro renderiza casco certificado aunque el vestuario no lleve casco');
}

/* 4. Los 4 vehículos acuáticos (lancha, moto_agua, kayak, pedales) */
{
  const escena = new THREE.Scene();
  const M = { datos: new Map(), rejObs: new Map(), idSector: () => 'S0', *_cerca() {}, superficie: () => ({ h: -2, puente: false }), agua: () => true, nivelAgua: () => 0, resolver: (x, z) => [x, z] };
  const J = new Jugador({ escena, mundo: M, vehiculos, x: 0, z: 0, rumbo: 0 });
  J.lancha = true; J.correr = true;
  const vels = {};
  for (const tipo of Object.keys(ACUATICOS)) {
    J.elegirAcuatico(tipo);
    vels[tipo] = J.perfil().velocidadMax;
    J.e.velocidad = vels[tipo] * 0.7; J.e.fase += 1;
    J.dibujar(1, 1 / 30);
    const visibles = Object.entries(J.embarcaciones).filter(([, m]) => m.visible).map(([k]) => k);
    assert.deepEqual(visibles, [tipo], `solo se muestra la embarcación activa (${tipo})`);
  }
  assert.ok(vels.moto_agua > vels.lancha && vels.lancha > vels.kayak && vels.kayak > vels.pedales, 'jerarquía real de velocidades acuáticas');
  assert.ok(J.embarcaciones.kayak.userData.pala && J.embarcaciones.pedales.userData.rueda, 'kayak tiene pala animada y bote de pedales tiene rueda giratoria');
  /* al bajarse, todas las embarcaciones quedan ocultas */
  J.lancha = false; J.dibujar(1, 1 / 30);
  assert.equal(Object.values(J.embarcaciones).some(m => m.visible), false, 'al salir del agua oculta todas las embarcaciones');
}

/* 5. Migración limpia de guardado viejo */
{
  const viejo = JSON.stringify({ v: 1, paginas: 120, hojas: 18, creditos: 9, acto1: { v: 2, paso: 13, terminado: true } });
  const g = G.cargar({ getItem: () => viejo, setItem: () => {} });
  assert.deepEqual(g.seguridad, []);
  assert.equal(g.acuatico, 'lancha');
  assert.equal(g.encargosHechos, 0);
  assert.equal(g.cablesUsados, 0);
  assert.equal(g.acto2.terminado, false);
  assert.equal(g.acto3.terminado, false);
  assert.equal(g.posGuatape, null);
}

/* 6. Guatapé y la Piedra del Peñol (80 sectores formato 2, embalse navegable, hitos 3D y red GPS) */
{
  const gInd = normalizarIndice(leer('mundo/guatape/ciudad/indice.json'));
  assert.equal(gInd.tipo, 'embalse', 'Guatapé es tipo embalse');
  assert.equal(gInd.sectores.length, 80, 'Guatapé trae 80 sectores (10 × 8)');
  assert.ok(gInd.puertas.length >= 2, 'Guatapé trae puertas de regreso');
  const txtInd = JSON.stringify(gInd);
  for (const rx of PROHIBIDOS) assert.ok(!rx.test(txtInd), `Texto prohibido en índice de Guatapé: ${rx}`);
  for (const s of gInd.sectores) {
    const f = path.join(RAIZ, 'mundo/guatape/ciudad', s.url);
    assert.ok(fs.existsSync(f), `falta sector de Guatapé ${s.url}`);
    assert.ok(fs.statSync(f).size <= 200000, `sector de Guatapé pesado: ${s.url}`);
  }
  const redGps = leer('mundo/guatape/ciudad/red-gps.json');
  assert.equal(redGps.version, 1);
  assert.ok(redGps.hitos.some(h => h[0] === 'piedra_penol') && redGps.hitos.some(h => h[0] === 'muelle_guatape'), 'red-gps de Guatapé incluye La Piedra del Peñol y el Malecón');
  assert.ok(redGps.vias.length >= 200, `red-gps de Guatapé trae vías reales (${redGps.vias.length})`);
  const terreno = redGps.terreno, bits = Buffer.from(terreno.tierra, 'base64');
  assert.equal(bits.length, Math.ceil(terreno.ancho * terreno.alto / 8));
  const tierra = (x,z) => { const i = Math.floor((terreno.norte_m-z)/terreno.paso_m)*terreno.ancho + Math.floor(x/terreno.paso_m); return !!(bits[i>>3] & (1<<(i&7))); };
  assert.ok(tierra(2915,2284) && tierra(700,875), 'el mapa marca tierra en el malecón y la Piedra');
  assert.equal(tierra(2000,2000), false, 'el mapa marca agua en el embalse');
  const gPiedra = HITOS.piedra_penol(128, 104).geometria();
  const gMuelle = HITOS.muelle_guatape(28, 18).geometria();
  assert.ok(gPiedra.attributes.position.count > 300 && gPiedra.boundingBox.max.y > 120, 'La Piedra del Peñol tiene silueta monumental > 120 m');
  assert.ok(gMuelle.attributes.position.count > 100, 'Malecón y Muelle de Guatapé esculpido');

  /* 7. Las 3 postales anfibias (easter eggs R13) en aguas abiertas del embalse */
  const guionExt = leer('contenido/run-city/guion-valle-guatape-extendido.json');
  const txtExt = JSON.stringify(guionExt);
  for (const rx of PROHIBIDOS) assert.ok(!rx.test(txtExt), `Texto prohibido en guion-valle-guatape-extendido: ${rx}`);
  const { decodificar } = await import('../../comun/sector-formato.js');
  for (const p of POSTALES_GUATAPE) {
    const [x, z] = p.posicion, i = Math.floor(x / 500), j = Math.floor(z / 500);
    const s = decodificar(leer(`mundo/guatape/ciudad/V${i}_${j}.json`));
    const r = s.relieve, paso = 500 / (r.nx - 1);
    const u = Math.min(r.nx - 1, Math.max(0, Math.round((x - s.origen[0]) / paso)));
    const v = Math.min(r.nz - 1, Math.max(0, Math.round((z - s.origen[1]) / paso)));
    assert.ok(r.alturas_m[v * r.nx + u] < -1.5, `${p.id} debe flotar en aguas abiertas del embalse`);
  }
  const gP = G.cargar({ getItem: () => null, setItem: () => {} });
  const dlgP = [], avP = [];
  const postales = new GuatapePostales({ escena: new THREE.Scene(), guardado: gP, hud: { hablar: ls => dlgP.push(...ls), avisar: t => avP.push(t) }, guion: guionExt.lineas });
  assert.equal(postales.estado().halladas, 0);
  for (const p of POSTALES_GUATAPE) postales.paso(0.05, { x: p.posicion[0], z: p.posicion[1] });
  assert.equal(postales.estado().halladas, 3, 'las 3 postales anfibias se descubren al acercarse');
  assert.equal(dlgP.length, 3, 'cada postal dispara su diálogo sellado');
  assert.equal(gP.paginas, 75, 'las 3 postales premian +75 Páginas');
  /* al recargar con el mismo guardado, no se disparan de nuevo */
  const dlgP2 = [];
  const postales2 = new GuatapePostales({ escena: new THREE.Scene(), guardado: gP, hud: { hablar: ls => dlgP2.push(...ls), avisar: () => {} }, guion: guionExt.lineas });
  for (const p of POSTALES_GUATAPE) postales2.paso(0.05, { x: p.posicion[0], z: p.posicion[1] });
  assert.equal(postales2.estado().halladas, 3);
  assert.equal(dlgP2.length, 0, 'las postales ya descubiertas persisten y no se repiten');
}

/* 8. Hitos 3D del corredor Universidad (Acto 2), creador de personaje (vestuario EMSAY) y crónica completa */
{
  const gCiencia = HITOS.parque_ciencia(36, 36).geometria();
  const gOrq = HITOS.orquideorama(46, 46).geometria();
  assert.ok(gCiencia.attributes.position.count > 120 && gCiencia.boundingBox.min.y >= -0.05 && gCiencia.boundingBox.max.y >= 12, 'Parque de la Ciencia esculpido con 4 cajas elevadas');
  assert.ok(gOrq.attributes.position.count > 150 && gOrq.boundingBox.min.y >= -0.05 && gOrq.boundingBox.max.y >= 12, 'Orquideorama esculpido con 7 flores hexagonales');
  const gRio = HITOS.edificio_rio(82, 106, 49).geometria();
  const gEstadio = HITOS.estadio_atanasio(158, 196, 32).geometria();
  assert.ok(gRio.attributes.position.count > 200 && gRio.boundingBox.min.y <= -9.5 && gRio.boundingBox.max.y >= 49, 'Edificio Inteligente del Río esculpido con cimentación profunda (-10 m) y terrazas hasta 49 m');
  assert.ok(gEstadio.attributes.position.count > 400 && gEstadio.boundingBox.min.y <= -7.5 && gEstadio.boundingBox.max.y >= 44, 'Estadio Atanasio Girardot esculpido con cimentación (-8 m), tribunas, cubierta y 4 torres de luz');
  const secRio = leer('mundo/valle/ciudad/V54_101.json');
  const secEst = leer('mundo/valle/ciudad/V48_106.json');
  const secNut = leer('mundo/valle/ciudad/V53_97.json');
  const secOla = leer('mundo/valle/ciudad/V49_90.json');
  assert.ok(secRio.objetos.some(o => o.id === 'ed310e8ea3c4f4b'), 'ed310e8ea3c4f4b presente en sector real V54_101');
  assert.ok(secEst.objetos.some(o => o.id === 'e23410bbd5bfd4e'), 'e23410bbd5bfd4e presente en sector real V48_106');
  assert.ok(secNut.objetos.some(o => o.id === 'e393bfb66c53d44'), 'e393bfb66c53d44 presente en sector real V53_97');
  assert.ok(secOla.objetos.some(o => o.id === 'e3111dfec278a4a'), 'e3111dfec278a4a presente en sector real V49_90');
  const gPueblito = HITOS.pueblito_paisa(32, 32, 21).geometria();
  const gOlaya = HITOS.terminal_olaya_artdeco(176, 42, 28).geometria();
  assert.ok(gPueblito.attributes.position.count > 400 && gPueblito.boundingBox.min.y <= -9.5 && gPueblito.boundingBox.max.y >= 20, 'Pueblito Paisa esculpido con muro profundo (-10 m), capilla, campanario, fuente y casitas');
  assert.ok(gOlaya.attributes.position.count > 350 && gOlaya.boundingBox.min.y <= -5.5 && gOlaya.boundingBox.max.y >= 28, 'Terminal Olaya Herrera esculpida con cimentación (-6 m), alas Art-Deco, torre de control y manga de viento');
  const cos = leer('contenido/run-city/cosmeticos.json');
  assert.equal(cos.categorias.piel.filter(x => x.precio === 0).length, 5, '5 tonos de piel gratuitos disponibles');
  assert.ok(cos.categorias.pelo.filter(x => x.precio === 0).length >= 2, 'peinados iniciales gratuitos disponibles');
  const { vestuarioDe } = await import('../../comun/modelos/personaje.js');
  const v = vestuarioDe({ piel: 's3', pelo: 'k2', casco: 'h2', ropa: 'r7', pintura: 'p6' }, cos);
  assert.ok(v.piel && v.camisa && v.pintura, 'vestuarioDe resuelve todas las categorías del creador');
  /* (9‑dic) los emblemáticos viven en valle-compartido.js, que usan Run City (principal.js) y las ediciones 3D */
  const principalSrc = fs.readFileSync(path.join(RAIZ, 'juego/src/principal.js'), 'utf8'), compartidoSrc = fs.readFileSync(path.join(RAIZ, 'juego/src/valle-compartido.js'), 'utf8');
  assert.ok(/conEmblematicos\(/.test(principalSrc), 'principal.js pone los emblemáticos del valle (conEmblematicos)');
  for (const k of ['parque_ciencia', 'orquideorama', 'edificio_rio', 'estadio_atanasio', 'pueblito_paisa', 'terminal_olaya_artdeco', 'parque_luces', 'biblioteca_piramide', 'monumento_raza', 'planetario', 'biblioteca_espana', 'teatro_metropolitano'])
    assert.ok(compartidoSrc.includes(`modelo: '${k}'`) && typeof HITOS[k] === 'function', `el valle activa el hito 3D ${k}`);
  assert.ok(principalSrc.includes('cronicaHistoria') && principalSrc.includes('z-historia'), 'principal.js conecta crónica de Actos 1-3 + Guatapé en portada y pausa');
}

console.log('✓ Fase 4 (Actos 2–3, seguridad 3D, flota acuática, Guatapé, postales R13, creador de personaje e hitos del Valle) en verde');

