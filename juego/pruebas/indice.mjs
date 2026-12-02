#!/usr/bin/env node
/* Run City · el índice de sectores sin constantes (O2‑B1 de Orbe II):
   - con el índice de Orbe de hoy da lo mismo que la regla vieja ('ABCDEF'[i] + (4 − j)) en 5000 puntos al azar;
   - con un índice de Orbe II (11 × 9, ids A–K y filas 4..1 y N1..N5, como «J-N4») encuentra cada celda, su rectángulo y su
     distancia, y fuera del mundo devuelve null;
   - con el Orbe II armado (mundo/orbe/expansion-v2/ciudad) cada celda del territorio de Eón cae en su sector. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { indexarSectores } from '../src/indice-sectores.js';

const raiz = fileURLToPath(new URL('../../', import.meta.url));
const viejo = (x, z) => { const i = Math.floor(x / 500), j = Math.floor(z / 500); if (i < 0 || i > 5 || j < 0 || j > 3) return null; return 'ABCDEF'[i] + (4 - j); };
const legado = indexarSectores(JSON.parse(fs.readFileSync(raiz + 'mundo/orbe/ciudad/indice.json', 'utf8')));
let a = 7; const azar = () => (a = (a * 16807) % 2147483647) / 2147483647;
for (let k = 0; k < 5000; k++) { const x = -200 + azar() * 3400, z = -200 + azar() * 2400; assert.equal(legado.sectorEn(x, z)?.id ?? null, viejo(x, z), `(${x.toFixed(1)}, ${z.toFixed(1)})`); }
assert.deepEqual(legado.rectDe('A4'), [0, 0, 500, 500]); assert.deepEqual(legado.rectDe('F1'), [2500, 1500, 3000, 2000]);
assert.equal(legado.distanciaA('C2', 1250, 1250), 0); assert.equal(legado.distanciaA('A4', 600, 250), 100);
/* Orbe II: 11 columnas A–K y 9 filas (4..1 al sur, como hoy, y N1..N5 al norte) */
const filas = ['4', '3', '2', '1', 'N1', 'N2', 'N3', 'N4', 'N5'], sectores = [];
for (let j = 0; j < 9; j++) for (let i = 0; i < 11; i++) sectores.push({ id: 'ABCDEFGHIJK'[i] + (j > 3 ? '-' : '') + filas[j], x: i * 500 + 250, z: j * 500 + 250 });
const v2 = indexarSectores({ tamano_m: 500, sectores });
assert.equal(v2.porId.size, 99);
assert.equal(v2.sectorEn(4550, 3650).id, 'J-N4', 'Brisamar (Plaza del Viento) cae en J-N4');
assert.equal(v2.sectorEn(1350, 1099).id, 'C2', 'el Kilómetro Cero sigue en C2');
assert.equal(v2.sectorEn(5499, 4499).id, 'K-N5'); assert.equal(v2.sectorEn(5500, 100), null); assert.equal(v2.sectorEn(-1, 100), null);
assert.deepEqual(v2.rectDe('G-N1'), [3000, 2000, 3500, 2500]);
/* y con el índice armado de verdad (mundo/orbe/expansion-v2/ciudad, con los ids del territorio de Eón): las 94 celdas con
   tierra, lo de hoy donde estaba y el mar puro sin sector */
const real = indexarSectores(JSON.parse(fs.readFileSync(raiz + 'mundo/orbe/expansion-v2/ciudad/indice.json', 'utf8')));
const territorio = JSON.parse(fs.readFileSync(raiz + 'mundo/orbe/expansion-v2/territorio.json', 'utf8'));
assert.equal(real.porId.size, territorio.sectores.filter(c => c.estado !== 'mar').length);
for (const c of territorio.sectores) assert.equal(real.sectorEn(c.origen[0] + 250, c.origen[1] + 250)?.id ?? null, c.estado === 'mar' ? null : c.id, c.id);
for (let k = 0; k < 2000; k++) { const x = azar() * 3000, z = azar() * 2000; assert.equal(real.sectorEn(x, z)?.id, legado.sectorEn(x, z)?.id, 'lo de hoy sigue en su celda'); }
assert.equal(real.sectorEn(4550, 3650).id, 'J-N4');
/* cerca(x, z, r) (2‑dic): los mismos sectores que recorrer el índice entero, en Orbe II y en el valle (3 797 sectores de 250 m) */
const valle = JSON.parse(fs.readFileSync(raiz + 'mundo/valle/ciudad/indice.json', 'utf8')), T = valle.tamano_m || 250;
valle.sectores = valle.sectores.map(e => { const id = typeof e === 'string' ? e : e.id, m = /^V(\d+)_(\d+)$/.exec(id); return { id, x: (+m[1] + 0.5) * T, z: (+m[2] + 0.5) * T }; });
let consultas = 0;
for (const [ind, w] of [[real, 5500], [indexarSectores(valle), 31000]]) for (let k = 0; k < 400; k++) {
  const x = azar() * w, z = azar() * (w * 1.3), r = 200 + azar() * 900, todos = [...ind.porId.values()].filter(s => Math.hypot(s.x - x, s.z - z) < r).map(s => s.id).sort();
  assert.deepEqual(ind.cerca(x, z, r).map(s => s.id).sort(), todos, 'cerca() no da los mismos sectores'); consultas++;
}
console.log(`✓ índice de sectores: igual a la regla vieja en Orbe (5000 puntos); con una rejilla de 11 × 9 y con el Orbe II armado (${real.porId.size} celdas con tierra, Brisamar en J-N4, lo de hoy en su celda); cerca() igual al índice entero en ${consultas} consultas`);
