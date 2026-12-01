#!/usr/bin/env node
/* Run City · lo procedural del valle (pedido del autor del 1‑dic): las 20 tipologías de Medellín y las 20 personalidades combinables.
   Sin navegador: los datos, el reparto por familias, que la tipología respete lo que dio el craqueo (pisos y área), que la misma
   semilla dé lo mismo, que salgan muchas personas distintas y que no haya marcas ni nombres de IA. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { tipologia, persona, queHace } from '../src/procedural.js';
const leer = n => JSON.parse(fs.readFileSync(new URL('../../contenido/run-city/' + n + '.json', import.meta.url), 'utf8'));
const T = leer('tipologias-medellin'), P = leer('personalidades-valle');
const hex = /^#[0-9a-f]{6}$/i, PROHIBIDO = /claude|chatgpt|gemini|codex|openai|anthropic|coltejer|epm\b|bancolombia|postob|nacional\b|independiente|metro de medell|encicla/i;

/* las tipologías: 20, de las 5 familias, con sus rangos y colores */
assert.equal(T.tipologias.length, 20, 'son 20 tipologías');
const familias = Object.keys(T.familias);
for (const f of familias) assert.ok(T.tipologias.filter(t => t.familias[f]).length >= 3, 'la familia ' + f + ' tiene al menos 3 tipologías');
for (const t of T.tipologias) {
  assert.ok(t.pisos[0] >= 1 && t.pisos[0] <= t.pisos[1] && t.area[0] < t.area[1], 'rangos de ' + t.id);
  assert.ok(t.fachadas.length && t.fachadas.every(c => hex.test(c)) && hex.test(t.techo), 'colores de ' + t.id);
  assert.ok(['azotea', 'teja', 'varillas'].includes(t.remate), 'remate de ' + t.id);
  assert.ok(Object.keys(t.familias).every(f => familias.includes(f)), 'familias de ' + t.id);
}
/* la tipología respeta el craqueo: un edificio de 18 pisos en El Poblado sale torre; una casa de 2 pisos en la ladera, casa */
const cuadro = (L, H) => ({ huella: [[0, 0], [L, 0], [L, L], [0, L]], altura_m: H });
const torre = tipologia(cuadro(25, 54), 'torres', T, 7), casa = tipologia(cuadro(8, 6), 'ladrillo', T, 7);
assert.ok(torre.t.pisos[1] >= 18 && /torre|oficinas/.test(torre.t.id), 'una torre de 18 pisos: ' + torre.t.id);
assert.ok(casa.t.pisos[0] <= 2 && casa.t.pisos[1] >= 2, 'una casa de 2 pisos: ' + casa.t.id);
assert.deepEqual(tipologia(cuadro(12, 9), 'centro', T, 42), tipologia(cuadro(12, 9), 'centro', T, 42), 'la misma semilla, la misma tipología');
const usadas = new Set(); for (const f of familias) for (let s = 0; s < 400; s++) { const L = 6 + (s % 40) * 2, H = 3 + (s * 7 % 90); usadas.add(tipologia(cuadro(L, H), f, T, s * 2654435761).t.id); }
assert.ok(usadas.size >= 18, 'el reparto usa casi todas las tipologías: ' + usadas.size);

/* las personas: 20 arquetipos completos; miles de combinaciones; deterministas; sin marcas ni nombres de IA */
assert.equal(P.arquetipos.length, 20, 'son 20 arquetipos');
for (const a of P.arquetipos) for (const k of ['oficios', 'rasgos', 'suenos', 'pasatiempos', 'rutina', 'frases']) assert.ok(Array.isArray(a[k]) && a[k].length, k + ' de ' + a.id);
assert.ok(!PROHIBIDO.test(JSON.stringify(P)) && !PROHIBIDO.test(JSON.stringify(T)), 'sin marcas ni nombres de IA');
assert.deepEqual(persona(12345, P), persona(12345, P), 'la misma semilla, la misma persona');
const firmas = new Set(), tipos = new Set();
for (let s = 1; s <= 600; s++) { const q = persona(s * 7919, P); tipos.add(q.arquetipo); firmas.add([q.nombre, q.oficio, q.rasgos.join('+'), q.suenos.join('+'), q.pasatiempos.join('+')].join('|')); assert.ok(q.edad >= 18 && q.rutina.length >= 3 && q.frase); }
assert.ok(tipos.size === 20, 'salen los 20 arquetipos');
assert.ok(firmas.size >= 500, 'muchas personas distintas: ' + firmas.size + ' de 600');
const una = persona(99, P);
assert.ok(typeof queHace(una, 13) === 'string', 'la rutina dice qué hace a cada hora');
console.log(`✓ lo procedural: 20 tipologías en ${familias.length} familias (el reparto usa ${usadas.size}), una torre «${torre.t.nombre}» y una casa «${casa.t.nombre}»; 20 arquetipos y ${firmas.size} personas distintas de 600, p. ej. ${una.nombre}, ${una.edad} años, ${una.oficio}: «${una.frase}»`);
