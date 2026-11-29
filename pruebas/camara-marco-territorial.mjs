import assert from 'node:assert/strict';
import { CamaraSeccion5 } from '../juego/src/camara-seccion5.js';
import { Camara } from '../motor/src/camara/camara.js';
import { Obstaculos } from '../motor/src/camara/geometria.js';
import { MarcoTerritorial } from '../motor/src/mundo/marco-territorial.js';

// Compara la cámara real con el marco y la ruta histórica: posición, obstáculos,
// terreno, seguimiento, giro manual y carrera deben conservar la misma pose.
const opciones = { Camara, Obstaculos, aplicarPose: (cam, pose) => { cam.pose = pose; }, terreno: (x, z) => 2 + x / 1000 + z / 2000, aspecto: 412 / 860 };
const anterior = new CamaraSeccion5({ ...opciones, camara3: {} });
const actual = new CamaraSeccion5({ ...opciones, MarcoTerritorial, camara3: {} });
const mundo = { nObs: 1, edificios: () => [{ id: 'muro', huella: [[12, 5], [17, 5], [17, 11], [12, 11]], base: 1, alto: 20 }] };
for (const c of [anterior, actual]) c.obstaculosDe(mundo);
assert.deepEqual(actual.obst.contiene({ x: 14, y: 3, z: -8 }), anterior.obst.contiene({ x: 14, y: 3, z: -8 }));
assert.ok(actual.obst.contiene({ x: 14, y: 3, z: -8 }));
assert.equal(actual.motor.terreno(14, -8), opciones.terreno(14, 8));

for (let i = 0; i < 240; i++) {
  const e = { x: 10 + i / 40, z: 20 + i / 30, y: 3, rumbo: Math.sin(i / 45), velocidad: 5 };
  if (i === 40) for (const c of [anterior, actual]) c.orbitarManual(0.3, -0.1);
  if (i === 80) for (const c of [anterior, actual]) c.alEntrarCarrera();
  if (i === 180) for (const c of [anterior, actual]) c.alSalirCarrera();
  anterior.paso(1 / 60, e); actual.paso(1 / 60, e);
  assert.deepEqual(actual.dibujar(0.5), anterior.dibujar(0.5));
  assert.equal(actual.yaw, anterior.yaw);
}
console.log('Cámara principal: marco territorial equivalente a la ruta anterior, con terreno y obstáculos');
