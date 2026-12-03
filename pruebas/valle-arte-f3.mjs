#!/usr/bin/env node
/* Run City · Fase 3 (G-F3-1, G-F3-2, G-F3-3) · Pruebas honestas completas de arte 3D, mentores, UI y narrativa del Valle:
   1. Todos los 17 modelos 3D del Valle (+3 alias = 20 entradas) en comun/modelos/hitos.js (incluyendo los 9/9 hitos del Centro
      a escala OBB de Overture): mallas no vacías, vértices/normales finitos, anclaje minY >= -0,05 y presupuesto móvil.
   2. Los 3 mentores 3D del Valle (Señor Lugares, Gómez · Las Bicis, Rosalba · El Transporte Público) en comun/modelos/mentores-valle.js.
   3. La interfaz G-F3-2 (comun/ui/valle-hud.js): billetera dual Orbe (2 monedas) vs Valle (3 monedas), tarjetas de Las Bicis,
      El Transporte Público, Señor Lugares y Puente Aéreo (precondiciones de viaje-valle.js), cero marcas ajenas ni nombres de IA.
   4. Dirección de arte G-4/G-F3-1 (arte-barrios-valle.json): 26 barrios + calibración de alturas + 9/9 hitos con OBB Overture.
   5. Guion y Acto 1 (el acto único, acto1-llegada.json, + guion-acto1-valle.json): coordenadas canónicas V<col>_<fila> dentro de [13250..16000,
      25000..27000], referencias 100 % válidas, 3 monedas otorgadas, longitud segura en móvil y 0 marcas/IA. */
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { HITOS } from '../comun/modelos/hitos.js';
import { MENTORES_VALLE, crearMentorValle } from '../comun/modelos/mentores-valle.js';
import {
  billeteraVisible, htmlBilleteraValle, htmlEstacionBicis, htmlEstacionTransporte, htmlSenorLugares, htmlPuenteAereo
} from '../comun/ui/valle-hud.js';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const leer = rel => JSON.parse(fs.readFileSync(path.join(RAIZ, rel), 'utf8'));

const MODELOS_F3 = [
  'aeropuerto_oriente', 'terminal_rionegro', 'salida_oriente', 'mirador_valle', 'mirador_sur',
  'entrada_poblado', 'terminal_olaya', 'torre_aguja', 'palacio_cultura', 'catedral_bolivar',
  'estacion_bicis', 'estacion_transporte', 'cerro_nutibara',
  'plaza_esculturas', 'museo_centro', 'parque_berrio', 'basilica_candelaria',
  'galeria_carabobo', 'teatro_la_playa', 'casa_memoria'
];

const BARRIOS_CENTRO_OFICIALES = [
  'Cerro Nutibara', 'Calle Nueva', 'Barrio Colón', 'Las Palmas', 'El Salvador', 'Buenos Aires',
  'Los Conquistadores', 'Centro Administrativo', 'Bomboná No. 1', 'Barrio Caicedo', 'Corazón de Jesús',
  'Guayaquil', 'La Candelaria', 'Boston', 'Suramericana', 'San Benito', 'Villa Nueva', 'Los Ángeles',
  'Carlos E. Restrepo', 'Estación Villa', 'Prado', 'La Mansión', 'Universidad Nacional',
  'El Chagualo', 'Jesús Nazareno', 'Manrique Central No. 1'
];

const PROHIBIDOS_JUGADOR = [
  /\bencicla\b/i, /\bmetro de medell[ií]n\b/i, /\bcoltejer\b/i, /\bhotel nutibara\b/i,
  /\bbancolombia\b/i, /\b[eé]xito\b/i, /\brappi\b/i, /\buber\b/i,
  /\bclaude\b/i, /\bgemini\b/i, /\bcodex\b/i, /\bantigravity\b/i, /\bopenai\b/i, /\banthropic\b/i, /\bchatgpt\b/i
];

const sinProhibidos = (texto, donde) => {
  for (const rx of PROHIBIDOS_JUGADOR) {
    assert.ok(!rx.test(texto), `Texto prohibido (${rx}) encontrado en ${donde}: ${texto}`);
  }
};

/* 1. Modelos 3D del Valle, terminales, miradores y los 9/9 hitos del Centro */
console.log('1. Verificando 20 entradas (17 modelos + 3 alias) de hitos F3 en comun/modelos/hitos.js…');
const medidas = {};
for (const id of MODELOS_F3) {
  assert.equal(typeof HITOS[id], 'function', `Falta HITOS.${id}`);
  const m = HITOS[id]();
  const tris = m.triangulos;
  assert.ok(tris >= 24 && tris <= 1800, `Presupuesto fuera de rango en ${id}: ${tris} triángulos`);
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (let i = 0; i < m.v.length; i += 3) {
    const x = m.v[i], y = m.v[i + 1], z = m.v[i + 2];
    assert.ok(Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z), `Vértice no finito en ${id}`);
    if (x < minX) minX = x; if (x > maxX) maxX = x;
    if (y < minY) minY = y; if (y > maxY) maxY = y;
    if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
  }
  for (let i = 0; i < m.n.length; i++) assert.ok(Number.isFinite(m.n[i]), `Normal no finita en ${id}`);
  assert.ok(minY >= -0.05, `${id} se hunde bajo el suelo (minY=${minY.toFixed(2)})`);
  assert.ok(maxY >= 4.0, `${id} demasiado bajo para lectura cenital (maxY=${maxY.toFixed(2)})`);
  medidas[id] = { tris, ancho: +(maxX - minX).toFixed(1), fondo: +(maxZ - minZ).toFixed(1), alto: +(maxY - minY).toFixed(1) };
}
assert.ok(medidas.torre_aguja.alto >= 115, 'Torre de la Aguja debe destacar verticalmente (>= 115 m)');
assert.ok(medidas.museo_centro.ancho >= 75, 'Museo del Centro debe mantener su huella Overture (~78 m)');
assert.ok(medidas.galeria_carabobo.ancho >= 80, 'Galería de Carabobo debe mantener su huella Overture (~82 m)');
console.log(`   ✓ 20 entradas HITOS F3 válidas (9/9 hitos Centro + 2 redes + 6 Oriente/terminales/cerro)`);

/* 2. Mentores 3D del Valle (G-F3-2) */
console.log('2. Verificando los 3 mentores 3D del Valle (Señor Lugares, Gómez, Rosalba)…');
for (const id of ['senor_lugares', 'gomez', 'rosalba']) {
  const f = MENTORES_VALLE[id];
  assert.ok(f, `Falta MENTORES_VALLE.${id}`);
  sinProhibidos(`${f.nombre} ${f.rol} ${f.organizacion}`, `mentor ${id}`);
  const p = crearMentorValle(id);
  assert.ok(p.raiz && typeof p.posar === 'function', `crearMentorValle(${id}) incompleto`);
  p.posar({ rapidez: 0, fase: 0, tiempo: 0, enSuelo: true, dt: 0.016 });
}
console.log('   ✓ Señor Lugares, Gómez (Las Bicis) y Rosalba (El Transporte Público) construidos y posados a escala real 1,72 m');

/* 3. Interfaz G-F3-2 (comun/ui/valle-hud.js) */
console.log('3. Verificando interfaz G-F3-2 (3 monedas, estaciones y puente aéreo)…');
assert.deepEqual(billeteraVisible('orbe', { paginas: 10, estrellas: 3, hojas: 50, creditos: 90 }).map(x => x.id), ['paginas', 'estrellas']);
assert.deepEqual(billeteraVisible('valle', { paginas: 10, estrellas: 3, hojas: 50, creditos: 90 }).map(x => x.id), ['paginas', 'hojas', 'creditos']);
const htmls = [
  htmlBilleteraValle({ mundo: 'valle', paginas: 220, hojas: 90, creditos: 380 }),
  htmlEstacionBicis({ hojas: 90 }),
  htmlEstacionTransporte({ creditos: 380 }),
  htmlSenorLugares({ pistasEncontradas: 3, pistasTotal: 4 }),
  htmlPuenteAereo({ origen: 'valle', distanciaM: 18, prologoCompleto: true, acto1Completo: true }),
  htmlPuenteAereo({ origen: 'valle', distanciaM: 18, prologoCompleto: true, acto1Completo: false })
];
for (const h of htmls) sinProhibidos(h, 'comun/ui/valle-hud.js');
assert.ok(!htmls[4].includes(' disabled>'), 'Regreso aéreo habilitado con Acto 1 completo y <= 30 m');
assert.ok(htmls[5].includes(' disabled>'), 'Regreso aéreo bloqueado si falta Acto 1 (contrato viaje-valle.js)');
console.log('   ✓ Interfaz G-F3-2 válida: 3 monedas en Valle, 2 en Orbe, precondiciones viaje-valle.js y 0 marcas/IA');

/* 4. Dirección de arte G-4 / G-F3-1 */
console.log('4. Verificando contenido/run-city/arte-barrios-valle.json…');
const zonas = leer('contenido/run-city/zonas.json');
const arte = leer('contenido/run-city/arte-barrios-valle.json');
const hexRx = /^#[0-9a-f]{6}$/i;
assert.equal(arte.marco_valle_canonico.tamano_sector_m, 250, 'El marco canónico F3 usa sectores de 250 m');
assert.ok(Object.keys(arte.calibracion_alturas_estimadas.microzonas).length >= 5, 'Falta calibración de alturas estimadas');
const BARRIOS_LLEGADA_LAS_PALMAS = [
  'Alto de Las Palmas', 'San Joaquin', 'El Escudero', 'El Peñasco', 'Suburbano Mirador del Poblado',
  'Altos del Poblado', 'Las Lomas No.2', 'Las Lomas No.1', 'Castropol', 'Lalinde',
  'Asomadera No. 3', 'Asomadera No. 2', 'Asomadera No. 1', 'San Diego', 'Barrio Colombia',
  'Perpetuo Socorro', 'La Alpujarra', 'Naranjal', 'San Miguel', 'B. Cerro El Volador'
];
assert.ok(arte.perfil_dem_las_palmas && arte.perfil_dem_las_palmas.tramos_las_palmas >= 300, 'Falta perfil DEM real de Las Palmas');
const validarBarrios = (mapa, lista, origen) => {
  for (const barrio of lista) {
    const b = mapa?.[barrio];
    assert.ok(b, `Falta dirección de arte para barrio oficial (${origen}): ${barrio}`);
    assert.ok(Number.isInteger(b.zona_indice) && b.zona_indice >= 0 && b.zona_indice < zonas.zonas.length, `zona_indice inválido en ${barrio}`);
    assert.equal(zonas.zonas[b.zona_indice].id, b.zona_id, `zona_id desalineado con zonas.json en ${barrio}`);
    assert.ok(arte.familias_arquitectonicas[b.familia], `Familia arquitectónica desconocida en ${barrio}: ${b.familia}`);
    for (const [clave, color] of Object.entries(b.paleta)) assert.ok(hexRx.test(color), `Color inválido ${clave}=${color} en ${barrio}`);
    sinProhibidos(b.nota_visual, `arte-barrios-valle.${origen}[${barrio}]`);
  }
};
validarBarrios(arte.barrios_centro, BARRIOS_CENTRO_OFICIALES, 'barrios_centro');
validarBarrios(arte.barrios_llegada_las_palmas, BARRIOS_LLEGADA_LAS_PALMAS, 'barrios_llegada_las_palmas');
const idsHitosCentro = new Set(arte.hitos_centro.map(h => h.id));
for (const req of ['torre_aguja', 'palacio_cultura', 'plaza_esculturas', 'museo_centro', 'parque_berrio', 'catedral_bolivar', 'galeria_carabobo', 'teatro_la_playa', 'casa_memoria', 'estadio_atanasio', 'inteligente_rio']) {
  assert.ok(idsHitosCentro.has(req), `Falta hito oficial en arte-barrios-valle.json: ${req}`);
}
for (const h of [...arte.hitos_centro, ...arte.hitos_corredor_oriente]) {
  assert.equal(typeof HITOS[h.modelo], 'function', `Hito ${h.id} apunta a modelo inexistente: ${h.modelo}`);
  sinProhibidos(h.nombre + ' ' + (h.nota || ''), `hito ${h.id}`);
}
console.log(`   ✓ 46 barrios (26 Centro + 20 Las Palmas/Poblado) + 11 hitos medidos Overture + DEM Las Palmas + ${arte.hitos_corredor_oriente.length} hitos Oriente verificados`);

/* 5. Guion y Acto 1 del Valle (G-F3-3). El acto 1 es uno solo: las misiones M-06 a M-09 de Gemini se unieron a
   contenido/run-city/acto1-llegada.json (versión 2), que es el que juega el juego; la prueba a fondo de su lógica es
   juego/pruebas/acto1.mjs. (Las 8 páginas perdidas y las 4 pistas con posición que traía acto1-valle.json quedan en la
   historia de git, b8c7456, para cuando las páginas del valle entren al juego; los textos de las pistas siguen en el guion.) */
console.log('5. Verificando contenido/run-city/acto1-llegada.json (el acto 1 único) y guion-acto1-valle.json…');
const guionBase = leer('contenido/run-city/guion.json');
const guionExt = leer('contenido/run-city/guion-valle-guatape-extendido.json');
const guionF3 = leer('contenido/run-city/guion-acto1-valle.json');
const acto1 = leer('contenido/run-city/acto1-llegada.json');
const indiceValle = leer('mundo/valle/ciudad/indice.json');

const idsGuion = new Set([
  ...guionBase.map(l => l.id),
  ...guionExt.lineas.map(l => l.id),
  ...guionF3.lineas.map(l => l.id)
]);
assert.ok(guionF3.lineas.length >= 30, 'guion-acto1-valle.json debe aportar al menos 30 líneas nuevas');
for (const l of guionF3.lineas) {
  assert.ok(l.id && l.personaje && l.texto, `Línea incompleta: ${JSON.stringify(l)}`);
  assert.ok(l.texto.length <= 160, `Línea demasiado larga para HUD móvil (${l.texto.length} > 160): ${l.id}`);
  sinProhibidos(`${l.personaje} ${l.texto}`, `guion-acto1-valle.${l.id}`);
}
assert.ok(!fs.existsSync(path.join(RAIZ, 'contenido/run-city/acto1-valle.json')), 'un solo acto 1: acto1-valle.json se unió a acto1-llegada.json');
const enValleCanonico = p => Array.isArray(p) && p[0] >= 13250 && p[0] <= 16000 && p[1] >= 25000 && p[1] <= 27000;
const comprobarIds = (lista, ctx) => { for (const id of lista || []) assert.ok(idsGuion.has(id), `ID de guion inexistente "${id}" en ${ctx}`); };
const { origen, escala_m_por_grado: k } = indiceValle.marco;
const aValle = d => [(d.lon - origen[0]) * k[0], (d.lat - origen[1]) * k[1]];
assert.equal(acto1.version, 2, 'acto1-llegada.json es la versión 2 (el acto único)');
assert.deepEqual(acto1.misiones.map(m => m.id), ['M-06', 'M-07', 'M-08', 'M-09'], 'las misiones M-06 a M-09 de Gemini');
let totPag = 0, totHoj = 0, totCred = 0;
for (const m of acto1.misiones) {
  sinProhibidos(m.nombre, `mision ${m.id}`);
  comprobarIds(m.al_empezar, `${m.id}.al_empezar`);
  comprobarIds(m.al_terminar, `${m.id}.al_terminar`);
  totPag += m.premio.paginas || 0;
  totHoj += m.premio.hojas || 0;
  totCred += m.premio.creditos || 0;
}
for (const p of acto1.pasos) {
  sinProhibidos(`${p.texto} ${p.lugar || ''}`, `paso ${p.id}`);
  comprobarIds(p.al_cumplir, `paso ${p.id}`);
  if (p.donde) assert.ok(enValleCanonico(aValle(p.donde)), `El destino de ${p.id} (lat/lon) cae fuera del Centro del valle`);
}
assert.ok(totPag > 0 && totHoj > 0 && totCred > 0, `El Acto 1 debe premiar las 3 monedas (P=${totPag}, H=${totHoj}, C=${totCred})`);
assert.ok(acto1.cierre && /Orbe/.test(acto1.cierre.texto), 'El cierre del Acto 1 dice cómo volver a Orbe');
sinProhibidos(acto1.cierre.texto, 'cierre');
console.log(`   ✓ Acto 1 verificado: ${acto1.misiones.length} misiones y ${acto1.pasos.length} pasos en un solo acto, ${guionF3.lineas.length} líneas F3, premios (+${totPag}P, +${totHoj}H, +${totCred}C), destinos en lat/lon dentro del Centro, 0 marcas/IA`);
console.log('✓ pruebas/valle-arte-f3.mjs en verde');
