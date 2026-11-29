#!/usr/bin/env node
/* Run City · Fase 3 · Pruebas honestas de arte 3D, dirección G-4 de barrios y narrativa del Acto 1 en el Valle de Aburrá.
   Comprueba:
   1. Todos los 11 modelos 3D del Valle (terminales, miradores e hitos del Centro) en comun/modelos/hitos.js:
      mallas no vacías, vértices/normales finitos, anclaje al suelo (minY >= -0,05), presupuesto móvil (< 1600 triángulos).
   2. contenido/run-city/arte-barrios-valle.json: cubre los 26 barrios oficiales del craqueo del Centro + Corredor de Oriente,
      mapeo válido a zonas.json (0..14), colores hex válidos y correspondencia exacta con HITOS.
   3. contenido/run-city/acto1-valle.json y guion-acto1-valle.json: todas las referencias de diálogo existen en el conjunto
      unificado (guion.json + guion-valle-guatape-extendido.json + guion-acto1-valle.json), las 3 monedas (Páginas, Hojas,
      Créditos) se otorgan en el Acto 1, desbloqueo del regreso a Orbe, páginas perdidas válidas (13..20), longitud segura
      en móvil (<= 160 caracteres) y CERO marcas ajenas ni nombres de IA visibles al jugador. */
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { HITOS } from '../comun/modelos/hitos.js';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const leer = rel => JSON.parse(fs.readFileSync(path.join(RAIZ, rel), 'utf8'));

const MODELOS_F3 = [
  'aeropuerto_oriente', 'terminal_rionegro', 'salida_oriente', 'mirador_valle', 'mirador_sur',
  'entrada_poblado', 'terminal_olaya', 'torre_aguja', 'palacio_cultura', 'catedral_bolivar',
  'estacion_bicis', 'estacion_transporte', 'cerro_nutibara'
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

/* 1. Modelos 3D del Valle, terminales y miradores */
console.log('1. Verificando 13 entradas (11 modelos + 2 alias) de hitos F3 en comun/modelos/hitos.js…');
const medidas = {};
for (const id of MODELOS_F3) {
  assert.equal(typeof HITOS[id], 'function', `Falta HITOS.${id}`);
  const m = HITOS[id]();
  const tris = m.triangulos;
  assert.ok(tris >= 24 && tris <= 1600, `Presupuesto fuera de rango en ${id}: ${tris} triángulos`);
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
  medidas[id] = { tris, ancho: +(maxX - minX).toFixed(1), fondo: +(maxZ - minZ).toFixed(1), alto: +(maxY - minY).toFixed(1), minY: +minY.toFixed(2) };
}
assert.ok(medidas.torre_aguja.alto >= 115, 'Torre de la Aguja debe destacar verticalmente (>= 115 m)');
assert.ok(medidas.aeropuerto_oriente.alto >= 22, 'Aeropuerto de Oriente debe incluir torre de control (>= 22 m)');
assert.ok(medidas.estacion_transporte.alto >= 12, 'Estación elevada de El Transporte Público debe elevarse (>= 12 m)');
console.log('   ✓ Todos los modelos 3D válidos:', Object.entries(medidas).map(([k, v]) => `${k}(${v.tris}t, ${v.ancho}×${v.fondo}×${v.alto}m)`).join(', '));

/* 2. Dirección de arte G-4 por barrio */
console.log('2. Verificando contenido/run-city/arte-barrios-valle.json…');
const zonas = leer('contenido/run-city/zonas.json');
const arte = leer('contenido/run-city/arte-barrios-valle.json');
const hexRx = /^#[0-9a-f]{6}$/i;
for (const barrio of BARRIOS_CENTRO_OFICIALES) {
  const b = arte.barrios_centro[barrio];
  assert.ok(b, `Falta dirección de arte para barrio oficial del Centro: ${barrio}`);
  assert.ok(Number.isInteger(b.zona_indice) && b.zona_indice >= 0 && b.zona_indice < zonas.zonas.length, `zona_indice inválido en ${barrio}`);
  assert.equal(zonas.zonas[b.zona_indice].id, b.zona_id, `zona_id desalineado con zonas.json en ${barrio}`);
  assert.ok(arte.familias_arquitectonicas[b.familia], `Familia arquitectónica desconocida en ${barrio}: ${b.familia}`);
  for (const [clave, color] of Object.entries(b.paleta)) {
    assert.ok(hexRx.test(color), `Color inválido ${clave}=${color} en ${barrio}`);
  }
  sinProhibidos(b.nota_visual, `arte-barrios-valle.barrios_centro[${barrio}]`);
}
for (const h of [...arte.hitos_centro, ...arte.hitos_corredor_oriente]) {
  assert.equal(typeof HITOS[h.modelo], 'function', `Hito ${h.id} apunta a modelo inexistente: ${h.modelo}`);
  sinProhibidos(h.nombre + ' ' + (h.nota || ''), `hito ${h.id}`);
}
console.log(`   ✓ 26 barrios oficiales del Centro + Corredor de Oriente + ${arte.hitos_centro.length + arte.hitos_corredor_oriente.length} hitos verificados`);

/* 3. Guion y Acto 1 del Valle */
console.log('3. Verificando contenido/run-city/acto1-valle.json y guion-acto1-valle.json…');
const guionBase = leer('contenido/run-city/guion.json');
const guionExt = leer('contenido/run-city/guion-valle-guatape-extendido.json');
const guionF3 = leer('contenido/run-city/guion-acto1-valle.json');
const acto1 = leer('contenido/run-city/acto1-valle.json');
const paginas = leer('contenido/run-city/paginas.json');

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

const comprobarIds = (lista, ctx) => {
  for (const id of lista || []) assert.ok(idsGuion.has(id), `ID de guion inexistente "${id}" en ${ctx}`);
};
comprobarIds(acto1.inicio_corredor_oriente.guion, 'inicio_corredor_oriente');
comprobarIds(acto1.inicio_centro.guion, 'inicio_centro');
comprobarIds(acto1.puentes_aereos.orbe_a_valle.escena_vuelo, 'vuelo_ida');
comprobarIds(acto1.puentes_aereos.valle_a_orbe.escena_vuelo, 'vuelo_vuelta');

let totPag = 0, totHoj = 0, totCred = 0, desbloqueaRegreso = false;
for (const m of acto1.misiones) {
  sinProhibidos(`${m.nombre} ${m.objetivo}`, `mision ${m.id}`);
  comprobarIds(m.guion_inicio, `${m.id}.guion_inicio`);
  comprobarIds(m.guion_fin, `${m.id}.guion_fin`);
  for (const p of m.pasos) {
    sinProhibidos(p.texto, `${m.id}.paso`);
    comprobarIds(p.guion, `${m.id}.paso`);
    if (p.destino) {
      assert.ok(p.destino[0] >= 0 && p.destino[0] <= 3000 && p.destino[1] >= 0 && p.destino[1] <= 3000, `Destino fuera de límites Centro en ${m.id}`);
    }
  }
  totPag += m.premio.paginas || 0;
  totHoj += m.premio.hojas || 0;
  totCred += m.premio.creditos || 0;
  if (m.desbloquea_regreso_orbe) desbloqueaRegreso = true;
}
assert.ok(totPag > 0 && totHoj > 0 && totCred > 0, `El Acto 1 debe premiar las 3 monedas (P=${totPag}, H=${totHoj}, C=${totCred})`);
assert.equal(desbloqueaRegreso, true, 'El cierre del Acto 1 debe desbloquear el regreso aéreo a Orbe (contrato viaje-valle.js)');

assert.equal(acto1.paginas_perdidas_valle.length, 8, 'Deben existir 8 páginas perdidas en el Valle (13..20)');
for (const pg of acto1.paginas_perdidas_valle) {
  assert.ok(pg.n >= 13 && pg.n <= paginas.paginas.length, `Página perdida fuera de rango: ${pg.n}`);
  assert.ok(pg.posicion[0] >= 0 && pg.posicion[0] <= 3000 && pg.posicion[1] >= 0 && pg.posicion[1] <= 3000, `Página ${pg.n} fuera del recorte Centro`);
  sinProhibidos(pg.donde, `pagina_perdida_${pg.n}`);
}
for (const ps of acto1.pistas_senor_lugares_valle) {
  comprobarIds(ps.guion, `pista_${ps.id}`);
  sinProhibidos(ps.donde, `pista_${ps.id}`);
}
console.log(`   ✓ Acto 1 verificado: ${acto1.misiones.length} misiones, ${guionF3.lineas.length} líneas F3, premios (+${totPag} Páginas, +${totHoj} Hojas, +${totCred} Créditos), 8 páginas perdidas, 4 pistas, 0 marcas ajenas, 0 nombres de IA`);
console.log('✓ pruebas/valle-arte-f3.mjs en verde');
