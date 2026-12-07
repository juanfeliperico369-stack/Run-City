#!/usr/bin/env node
/* Run City · prueba honesta de la entrega auxiliar de la Ronda 6-dic (noche) (§ 8.2 de docs/RONDA-6DIC-NOCHE.md):
   1. contenido/metro/miradores-fuentes.json: 11 vistas con id, datos, fuente y verificación (marca los 2 datos a corregir), y
      cada corrección ya está en el juego (juego/src/modos/perspectivas.js).
   2. contenido/metro/guion.json: conserva metro_01..metro_10 intactos y suma metro_maq_* y metro_mir_*.
   3. contenido/encicla/guion.json: conserva encicla_01..encicla_11 intactos y suma encicla_pre_*, encicla_pal_* y encicla_apo_*.
   4. contenido/encicla/novedades.json: las 7 novedades del día con nombre, qué cambia y aviso corto.
   5. Cero nombres de IA en todo el contenido para el jugador. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const leer = rel => JSON.parse(fs.readFileSync(path.join(RAIZ, rel), 'utf8'));
const PROHIBIDOS_IA = /\b(Claude|Gemini|ChatGPT|Codex|Antigravity|OpenAI|Anthropic|Cursor)\b/i;

/* 1. Fuentes de las 11 vistas de Miradores */
const mir = leer('contenido/metro/miradores-fuentes.json');
const idsEsperados = ['valle', 'aire-centro', 'aire-rio', 'aire-poblado', 'nutibara', 'volador', 'asomadera', 'tres-cruces', 'picacho', 'calasanz', 'palmas'];
assert.equal(mir.vistas.length, 11, 'miradores-fuentes.json debe cubrir las 11 vistas');
assert.deepEqual(mir.vistas.map(v => v.id), idsEsperados, 'los 11 ids de miradores coinciden con VISTAS');
for (const v of mir.vistas) {
  assert.ok(v.fuente && v.fuente.length > 20, `falta fuente verificada en ${v.id}`);
  assert.equal(typeof v.cierto, 'boolean', `falta booleano cierto en ${v.id}`);
  if (!v.cierto) assert.ok(v.propuesta_pocos && v.propuesta_pocos.length > 20, `vista ${v.id} marcada incierta debe traer propuesta_pocos`);
}
assert.equal(mir.vistas.find(v => v.id === 'valle').cierto, false, 'valle debe señalar el ingreso de Envigado en 2016');
assert.equal(mir.vistas.find(v => v.id === 'nutibara').cierto, false, 'nutibara debe señalar el origen catío del cacique');
/* lo corregido en el juego (7‑dic, Run City 0.30.0): el texto aplicado está en VISTAS y el dato viejo de las vistas inciertas ya no */
const persp = fs.readFileSync(path.join(RAIZ, 'juego/src/modos/perspectivas.js'), 'utf8');
for (const v of mir.vistas.filter(v => v.aplicado)) {
  assert.ok(persp.includes("pocos: '" + v.aplicado.pocos + "'"), `el texto aplicado de ${v.id} está en perspectivas.js`);
  if (!v.cierto) assert.ok(!persp.includes(v.dato_pocos), `el dato viejo de ${v.id} ya no está en perspectivas.js`);
}
assert.ok(mir.vistas.filter(v => !v.cierto).every(v => v.aplicado), 'cada dato incierto ya se corrigió en el juego');

/* 2. Guion de El Metro (conserva metro_01..10 y suma metro_maq_* y metro_mir_*) */
const gMet = leer('contenido/metro/guion.json');
const idsMet = new Set(gMet.map(l => l.id));
for (let i = 1; i <= 10; i++) assert.ok(idsMet.has('metro_' + String(i).padStart(2, '0')), `falta metro_${i}`);
assert.ok(gMet.filter(l => l.id.startsWith('metro_maq_')).length >= 5, 'faltan líneas metro_maq_* de Rosalba');
assert.ok(gMet.filter(l => l.id.startsWith('metro_mir_')).length >= 4, 'faltan líneas metro_mir_* de Rosalba');
assert.ok(!PROHIBIDOS_IA.test(JSON.stringify(gMet)), 'nombre de IA prohibido en contenido/metro/guion.json');

/* 3. Guion de EnCicla (conserva encicla_01..11 y suma encicla_pre_*, encicla_pal_* y encicla_apo_*) */
const gEnc = leer('contenido/encicla/guion.json');
const idsEnc = new Set(gEnc.map(l => l.id));
for (let i = 1; i <= 11; i++) assert.ok(idsEnc.has('encicla_' + String(i).padStart(2, '0')), `falta encicla_${i}`);
assert.ok(gEnc.filter(l => l.id.startsWith('encicla_pre_')).length >= 5, 'faltan líneas encicla_pre_* de Gómez');
assert.ok(gEnc.filter(l => l.id.startsWith('encicla_pal_')).length >= 5, 'faltan líneas encicla_pal_* de Gómez');
assert.ok(gEnc.filter(l => l.id.startsWith('encicla_apo_')).length >= 4, 'faltan líneas encicla_apo_* de Gómez');
assert.ok(!PROHIBIDOS_IA.test(JSON.stringify(gEnc)), 'nombre de IA prohibido en contenido/encicla/guion.json');

/* 4. Novedades del día de EnCicla (7 eventos completos) */
const nov = leer('contenido/encicla/novedades.json');
const novEsperadas = ['lluvia', 'dia_sin_carro', 'pico_y_placa', 'partido_atanasio', 'feria_flores', 'ciclovia', 'alumbrados'];
assert.deepEqual(nov.novedades.map(n => n.id), novEsperadas, 'novedades.json debe traer las 7 novedades del día');
for (const n of nov.novedades) {
  assert.ok(n.nombre && n.aviso && n.aviso.length <= 120, `novedad ${n.id}: falta nombre o aviso corto`);
  assert.ok(n.que_cambia && n.que_cambia.resumen, `novedad ${n.id}: falta que_cambia.resumen`);
}
assert.ok(!PROHIBIDOS_IA.test(JSON.stringify(nov)), 'nombre de IA prohibido en contenido/encicla/novedades.json');

console.log(`✓ ronda-6dic-contenido: 11/11 miradores verificados (2 correcciones propuestas), ${gMet.length} líneas El Metro, ${gEnc.length} líneas EnCicla y 7 novedades del día en verde`);
