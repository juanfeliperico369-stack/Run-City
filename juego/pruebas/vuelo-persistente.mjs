/* Run City · el viaje que no deja la partida a medias y la distancia rodada (de Eón, #53; adaptada el 2‑dic a los ids de hoy) */
import assert from 'node:assert/strict';
import { pendiente, prepararVuelo, resolverVuelo, distanciaRodada } from '../src/vuelo-persistente.js';
const g = { mundo: 'orbe-ii', vueloSecuencia: 0, vuelo: { id: 0, origen: '', destino: '' }, paginas: 21, estrellas: 4, pos: [1, 2], posValle: null };
let persistido; const save = x => { persistido = JSON.parse(JSON.stringify(x)); return true; };
/* si no se puede guardar, no se sale y nada cambia */
const antes = JSON.stringify(g); assert.equal(prepararVuelo(g, 'orbe-ii', 'valle', () => false), false); assert.equal(JSON.stringify(g), antes);
/* se guarda pendiente, con el mundo de origen; un segundo toque no lo duplica */
assert.ok(prepararVuelo(g, 'orbe-ii', 'valle', save)); assert.equal(persistido.mundo, 'orbe-ii'); assert.equal(pendiente(g).destino, 'valle');
assert.equal(prepararVuelo(g, 'orbe-ii', 'valle', save), false);
/* al volver al origen se cancela, sin tocar el progreso */
assert.equal(resolverVuelo(g, 'valle', () => false), 'error'); assert.equal(g.mundo, 'orbe-ii');
assert.equal(resolverVuelo(g, 'orbe-ii', save), 'cancelado'); assert.equal(g.mundo, 'orbe-ii'); assert.equal(g.vuelo.id, 0);
/* ida y vuelta confirmadas; el progreso viaja entero */
assert.ok(prepararVuelo(g, 'orbe-ii', 'valle', save)); assert.equal(resolverVuelo(g, 'valle', save), 'confirmado'); assert.equal(g.mundo, 'valle');
assert.equal(g.estrellas, 4); assert.equal(g.paginas, 21);
assert.ok(prepararVuelo(g, 'valle', 'orbe-ii', save)); assert.equal(resolverVuelo(g, 'orbe-ii', save), 'confirmado'); assert.equal(persistido.vuelo.id, 0);
/* en un tercer mundo el pendiente se descarta (nunca queda atascado) y el mundo no cambia */
assert.ok(prepararVuelo(g, 'orbe-ii', 'valle', save)); assert.equal(resolverVuelo(g, 'orbe', save), 'ajeno'); assert.equal(pendiente(g), null); assert.equal(g.mundo, 'orbe-ii');
assert.equal(prepararVuelo(g, 'Orbe II', 'valle', save), false, 'un id raro no se guarda');
/* la distancia rodada: lo que de verdad se movió la bici, sin premio por un bloqueo, un salto o a pie */
const a = { x: 0, z: 0, vehiculo: 'bike', enSuelo: true, velocidad: 8 };
assert.equal(distanciaRodada(a, { ...a, x: 0 }, 1 / 60), 0); assert.equal(distanciaRodada(a, { ...a, x: 0.13 }, 1 / 60), 0.13);
assert.equal(distanciaRodada(a, { ...a, x: 100 }, 1 / 60), 0); assert.equal(distanciaRodada(a, { ...a, x: 0.1, vehiculo: 'foot' }, 1 / 60), 0);
console.log('✓ el viaje pendiente (se confirma al llegar, se cancela al volver, se descarta en otro mundo) y la distancia rodada de verdad');
