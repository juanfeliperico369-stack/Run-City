#!/usr/bin/env node
/* Run City · el mapa nuevo (A3 del pedido del autor del 12‑dic, Claude A), sin navegador:
   1. los íconos de los lugares son de una sola familia (claseIcono, iconoEn, iconosLugares): cada clase dibuja su disco y su aro
      del color de su clase, los que chocan no se pisan (queda el de menor rango) y el acercamiento decide cuáles se ven;
   2. el archivo liviano del GPS del valle (red-gps.json, de mundo/tuberia/valle/red_gps.py) trae las ciclorrutas enteras, los
      verdes grandes y la clase de cada lugar, y sigue cabiendo en el paquete sin conexión (menos de 5 MB).
   La prueba en el navegador (el radar nítido y las ciclorrutas verdes en el radar y en el mapa): juego/pruebas/mapa-navegador.mjs */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ICONOS, CICLO, claseIcono, iconoEn, iconosLugares } from '../src/gps.js';
import { CICLORRUTA } from '../src/mundo.js';
import { puntosCompactos } from '../src/motor.js';

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

/* un lienzo de mentira que anota lo que se pinta */
const lienzo = () => { const c = { hechos: [], trazos: [] }; return new Proxy(c, { get: (o, k) => k in o ? o[k] : typeof k === 'string' && /^(save|restore|translate|beginPath|arc|moveTo|lineTo|closePath|rect|ellipse|quadraticCurveTo|bezierCurveTo|strokeText|fillText)$/.test(k) ? () => {} : k === 'fill' ? () => o.hechos.push(['fill', o.fillStyle]) : k === 'stroke' ? () => o.hechos.push(['stroke', o.strokeStyle]) : undefined, set: (o, k, v) => { o[k] = v; return true; } }); };

/* 1. la familia */
assert.equal(CICLO[1], CICLORRUTA, 'el verde de las ciclorrutas del mapa es el del mundo (#2e9d55)');
for (const [t, k] of [['estacion_bicis', 'bicis'], ['mirador_valle', 'mirador'], ['mirador_cerro', 'mirador'], ['skatepark_4sur', 'skate'], ['campus_universidad', 'universidad'], ['estadio_abierto', 'estadio'], ['parque', 'parque'], ['uva', 'uva'], ['plaza', 'plaza'], ['edificio', 'emblema']]) assert.equal(claseIcono(t), k, t);
assert.equal(claseIcono('verde'), null, 'los verdes no llevan ícono (son su mancha)');
assert.equal(claseIcono('estacion_transporte'), null, 'las estaciones del Metro ya van con el Transporte Público');
for (const [clase, I] of Object.entries(ICONOS)) {
  const c = lienzo(); assert.equal(iconoEn(c, clase, 10, 10, 8), 1, clase);
  assert.deepEqual(c.hechos.slice(0, 2), [['fill', '#ffffff'], ['stroke', I.color]], clase + ': el disco blanco y el aro de su color');
  assert.ok(c.hechos.slice(2).length >= 1 && c.hechos.slice(2).every(([, col]) => col === I.color), clase + ': el dibujo, de un solo color, el de su clase');
}
const colores = Object.values(ICONOS).map(I => I.color);
assert.equal(new Set(colores).size, colores.length, 'cada clase con su color');
/* no se pisan: de dos en el mismo sitio queda el de menor rango; el acercamiento decide cuáles */
const proy = v => v, L = [{ p: [50, 50], clase: 'bicis', nombre: 'a' }, { p: [52, 51], clase: 'estadio', nombre: 'b' }, { p: [150, 50], clase: 'cancha', nombre: 'c' }, { p: [250, 50], clase: 'mirador', nombre: 'd' }];
let c = lienzo(); assert.equal(iconosLugares(c, L, proy, 8, 3, 400, 200), 3, 'el estadio y la estación en el mismo sitio: uno solo');
assert.equal(c.hechos[1][1], ICONOS.estadio.color, 'queda el de menor rango (el estadio)');
c = lienzo(); assert.equal(iconosLugares(c, L, proy, 8, 1, 400, 200), 2, 'de lejos (rango 1) no salen la estación ni la cancha');
c = lienzo(); assert.equal(iconosLugares(c, L, proy, 8, 3, 200, 200), 2, 'lo que cae fuera del lienzo no se dibuja');
console.log('✓ la familia de íconos: ' + Object.keys(ICONOS).length + ' clases, disco blanco, aro y dibujo de un color; sin pisarse y según el acercamiento');

/* 2. el archivo liviano del GPS del valle */
const f = path.join(RAIZ, 'mundo/valle/ciudad/red-gps.json'), R = JSON.parse(fs.readFileSync(f, 'utf8')), I = JSON.parse(fs.readFileSync(path.join(RAIZ, 'mundo/valle/ciudad/indice.json'), 'utf8'));
assert.ok(fs.statSync(f).size < 5e6, 'red-gps.json cabe en el paquete sin conexión (menos de 5 MB): ' + fs.statSync(f).size);
const resumen = JSON.parse(fs.readFileSync(path.join(RAIZ, 'mundo/valle/ciudad/resumen.json'), 'utf8'));
assert.equal(R.ciclo.length, resumen.tramos_ciclovia, 'todas las ciclorrutas del valle (' + resumen.tramos_ciclovia + ' tramos)');
const [x0, z0, x1, z1] = I.limites; let km = 0;
for (const v of R.ciclo) { const q = puntosCompactos(v, 0); assert.ok(q.length >= 2 && q.every(([x, z]) => x >= x0 - 5 && x <= x1 + 5 && z >= z0 - 5 && z <= z1 + 5), 'cada ciclorruta dentro del valle'); for (let i = 1; i < q.length; i++) km += Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]) / 1000; }
assert.ok(Math.abs(km - resumen.km_ciclovia) < 2, 'los kilómetros de ciclorruta del mapa son los del mundo: ' + km.toFixed(1) + ' de ' + resumen.km_ciclovia);
assert.ok(R.verdes.length > 3000, 'los verdes grandes: ' + R.verdes.length);
assert.ok(R.hitos.every(h => h.length === 5 && typeof h[4] === 'string'), 'cada lugar con su clase');
assert.ok(R.hitos.every(h => h[4] !== 'verde' && h[4] !== 'cancha'), 'la lista de lugares, sin los verdes ni las canchas');
const conIcono = R.hitos.filter(h => claseIcono(h[4])).length;
assert.ok(conIcono >= 400, 'los lugares con ícono: ' + conIcono);
console.log(`✓ red-gps.json: ${R.ciclo.length} tramos de ciclorruta (${km.toFixed(1)} km), ${R.verdes.length} verdes grandes y ${conIcono} lugares con ícono, en ${(fs.statSync(f).size / 1e6).toFixed(1)} MB`);
