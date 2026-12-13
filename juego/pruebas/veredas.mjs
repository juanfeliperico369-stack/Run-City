#!/usr/bin/env node
/* Run City · las veredas del valle (A4, 13‑dic‑2026). El craqueo trae todos los barrios oficiales como urbanos, y muchos son
   veredas: el juego les pintaba el piso de la ciudad y desde los cerros se veían como manchas beige sobre el monte. La tubería
   las marca rurales (herramientas/rural-valle.mjs) por lo que se mide en sus sectores: pocos edificios de verdad y pocas calles.
   1. El valle entero: ninguna vereda sigue urbana (la comprobación de la herramienta).
   2. Los casos que se conocen:
      - son veredas o cerros verdes, rurales: La Veta, El Noral, Juan Cojo, Piedras Blancas, Las Palmas y el Cerro El Volador;
      - son ciudad y siguen urbanos: Niquía, Laureles, Caldas, La Estrella, Bellavista, Girardota, El Tesoro, Prado y La Candelaria.
   3. Lo que escribe: en un índice de juguete (con dos barrios del mismo id, como en el valle) cambia solo "rural":false por
      "rural":true en los barrios pedidos, y nada más del texto; si el barrio no lo trae antes de su polígono, falla.
   4. El juego lo pinta: en el valle, el suelo de una vereda es el de su vegetación (pasto) y el de un barrio de ciudad, el piso.
   Uso: node juego/pruebas/veredas.mjs */
import assert from 'node:assert/strict';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { medir, esVereda, marcar, AREA_MIN, COBERTURA_MAX, VIAS_MAX } from '../../herramientas/rural-valle.mjs';
import { MundoOrbe } from '../src/mundo.js';

const raiz = fileURLToPath(new URL('../..', import.meta.url)), CIUDAD = path.join(raiz, 'mundo/valle/ciudad');

/* 1. el valle entero */
const r = spawnSync(process.execPath, [path.join(raiz, 'herramientas/rural-valle.mjs'), '--comprobar'], { cwd: raiz, encoding: 'utf8' });
assert.equal(r.status, 0, 'ninguna vereda sigue urbana: ' + (r.stderr || r.stdout));

/* 2. los casos que se conocen */
const M = medir(CIUDAD), por = new Map(M.map(m => [m.id, m]));
const veredas = ['b_la_veta', 'b_el_noral', 'b_juan_cojo', 'b_piedras_blancas', 'b_las_palmas', 'b_b_cerro_el_volador'];
const ciudad = ['b_niquia', 'b_laureles', 'b_caldas', 'b_la_estrella', 'b_bellavista', 'b_girardota', 'b_el_tesoro', 'b_prado', 'b_la_candelaria'];
for (const id of veredas) { const m = por.get(id); assert.ok(m, 'está ' + id); assert.ok(m.rural && esVereda(m), `${m.nombre} es vereda y queda rural (${(100 * m.cobertura).toFixed(1)} %, ${m.vias.toFixed(1)} km/km²)`); }
for (const id of ciudad) { const m = por.get(id); assert.ok(m, 'está ' + id); assert.ok(!m.rural && !esVereda(m), `${m.nombre} es ciudad y sigue urbano (${(100 * m.cobertura).toFixed(1)} %, ${m.vias.toFixed(1)} km/km²)`); }
const rurales = M.filter(m => m.rural);

/* 3. lo que escribe */
const juguete = '{"version":1,"barrios":[{"id":"b_a","nombre":"A","zona":0,"rural":false,"poligono":[[0,0],[1,0],[1,1]]},{"id":"b_a","nombre":"A","zona":0,"rural":false,"poligono":[[2,2],[3,2],[3,3]]},{"id":"b_b","nombre":"B","zona":0,"rural":true,"poligono":[[0,0],[1,1],[0,1]]},{"id":"b_c","nombre":"C · \\"x\\"","zona":1,"rural":false,"poligono":[[5,5],[6,5],[6,6]]}],"sectores":[{"id":"V1_1","rural":false}]}';
const hecho = marcar(juguete, [1, 3]);
assert.equal(hecho, juguete.replace('"zona":0,"rural":false,"poligono":[[2,2]', '"zona":0,"rural":true,"poligono":[[2,2]').replace('"zona":1,"rural":false', '"zona":1,"rural":true'), 'solo cambia "rural" en los barrios pedidos');
const J = JSON.parse(hecho); assert.deepEqual(J.barrios.map(b => b.rural), [false, true, true, true]); assert.equal(J.sectores[0].rural, false, 'fuera de los barrios no toca nada');
assert.equal(marcar(juguete, []), juguete, 'sin barrios pedidos, el mismo texto');
assert.throws(() => marcar(juguete, [2]), /no trae "rural":false/, 'un barrio ya rural no se toca');

/* 4. el juego lo pinta */
const zona = { via: ['#3d4148', '#5b5f66', '#8a8f96'], escenario: ['#5f8a4a'] }, suelo = b => MundoOrbe.prototype._colorSuelo.call({ denso: true }, zona, b);
const verde = c => c[1] - Math.max(c[0], c[2]) > 0.03;   // como sueloEn: pasto o tierra
assert.ok(verde(suelo({ nombre: 'La Veta', rural: true })), 'el suelo de una vereda es pasto');
assert.ok(!verde(suelo({ nombre: 'Niquía', rural: false })), 'el de un barrio de ciudad, el piso');

console.log(`✓ las veredas: ${rurales.length} barrios rurales (${(rurales.reduce((a, m) => a + m.area, 0) / 1e6).toFixed(1)} km²; vereda si mide más de ${AREA_MIN / 1e4} ha, sus edificios cubren menos del ${100 * COBERTURA_MAX} % y tiene menos de ${VIAS_MAX} km de calle por km²), las seis conocidas rurales y los nueve barrios de ciudad urbanos; la herramienta cambia solo "rural" y el juego pinta pasto en la vereda`);
