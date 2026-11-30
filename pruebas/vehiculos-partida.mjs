/* Pruebas del garaje de Orbe (juego/orbe/vehiculos.js y garaje-3d.js) y de la partida (juego/orbe/partida.js).
   Uso: node pruebas/vehiculos-partida.mjs */
import assert from 'node:assert/strict';
import { VEHICULOS, perfilVehiculo, admiteCarrera, radioVehiculo, aPie } from '../juego/orbe/vehiculos.js';
import { crearGaraje } from '../juego/orbe/garaje-3d.js';
import { partida, CLAVE_V1, validarPartida } from '../juego/orbe/partida.js';
import { MULTIPLICADORES, moverArcade } from '../motor/src/fisica/arcade.js';
import { MemoriaLocal } from '../motor/src/nucleo/guardado.js';

let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
/* el garaje: los 17 de Run Scooter más correr, cada uno con su modelo y su física dentro de las metas del § 12 */
ok(VEHICULOS.length === 18, '18 opciones en el garaje');
assert.deepEqual(VEHICULOS.filter(v => v.id !== 'correr').map(v => v.id).sort(), Object.keys(MULTIPLICADORES).sort()); n++;
const modelos = crearGaraje(); ok(modelos.size === 18, '18 modelos 3D');
for (const v of VEHICULOS) {
  const P = perfilVehiculo(v); ok(radioVehiculo(v) >= 0.36 && modelos.get(v.id).children.length > 0, v.id + ': modelo y radio');
  let s = { x: 0, z: 0, rumbo: 0, velocidad: 0, w: 0 }, t = 0;
  while (s.velocidad < P.velocidadMax - 1e-9 && t < 600) { s = moverArcade(s, { direccion: 0, magnitud: 1 }, 1 / 60, P); t++; }
  ok(aPie(v) ? t / 60 <= 0.3 + 1e-9 : t / 60 >= 1.5 - 1e-9 && t / 60 <= 2 + 1e-9, `${v.id}: llega a su máxima en ${(t / 60).toFixed(2)} s`);
}
ok(!admiteCarrera(VEHICULOS.find(v => v.id === 'camion')) && admiteCarrera(VEHICULOS.find(v => v.id === 'bike')), 'a la ciclorruta van la bici y lo liviano, no el camión');
ok(perfilVehiculo(VEHICULOS.find(v => v.id === 'foot')).velocidadMax === 3.5 && perfilVehiculo(VEHICULOS.find(v => v.id === 'correr')).velocidadMax === 7, 'caminar a 3,5 m/s y correr a 7 m/s');

/* la partida: versionada, y la de la primera escena se importa una vez */
const ids = VEHICULOS.map(v => v.id), mem = new MemoriaLocal();
const p = partida(ids, { almacenamiento: mem });
ok(p.leer() === null, 'sin partida, nada');
mem.setItem(CLAVE_V1, JSON.stringify({ version: 1, mundo: 'orbe-g0', x: 1400, z: 900, rumbo: 1, vehiculo: 'skate', distancia: 12, cruces: 2 }));
const importada = p.leer(); ok(importada && importada.vehiculo === 'skate' && importada.cruces === 2, 'la partida de la primera escena (v1) se importa');
ok(JSON.parse(mem.getItem('run-city.orbe')).v === 2, 'y queda en la versión 2');
ok(p.escribir({ ...importada, x: 1500 }) && partida(ids, { almacenamiento: mem }).leer().x === 1500, 'guarda y vuelve a leer');
for (const malo of [{ x: -1 }, { z: 2000 }, { vehiculo: 'nave' }, { distancia: -2 }, { cruces: 0.5 }, { rumbo: Infinity }]) ok(validarPartida({ ...importada, ...malo }, ids) === null, 'rechaza ' + JSON.stringify(malo));
ok(!p.escribir({ ...importada, vehiculo: 'nave' }) && partida(ids, { almacenamiento: mem }).leer().x === 1500, 'lo inválido no pisa la partida buena');
/* O2‑A1: los límites salen del índice del mundo (Orbe II mide 5500 × 4500 m); sin ellos, los de la isla de hoy */
const enBrisamar = { ...importada, x: 4550, z: 3650 };
ok(validarPartida(enBrisamar, ids) === null && validarPartida(enBrisamar, ids, [0, 0, 5500, 4500])?.x === 4550, 'con los límites de Orbe II vale una partida en Brisamar, y con los de hoy no');
ok(validarPartida(importada, ids, 'malos') !== null && validarPartida(enBrisamar, ids, [0, 0, -1, 1]) === null, 'unos límites malos caen en los de la isla de hoy');
const mem2 = new MemoriaLocal(), p2 = partida(ids, { almacenamiento: mem2, limites: [0, 0, 5500, 4500] });
ok(p2.escribir(enBrisamar) && partida(ids, { almacenamiento: mem2, limites: [0, 0, 5500, 4500] }).leer().z === 3650, 'la partida de Orbe II se guarda y se lee con sus límites');
console.log(`✓ el garaje y la partida de Orbe: ${n} pruebas`);
