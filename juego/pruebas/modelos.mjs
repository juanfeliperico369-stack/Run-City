/* Run City · prueba de los modelos rehechos de Run Scooter (comun/modelos), en Node con la copia de Three.js del motor:
   escala real (el repartidor de pie mide ~1,72 m y cada vehículo su largo), todo apoyado en el suelo, ruedas aparte que
   giran, ninguna coordenada inválida y todos los modelos de la ciudad, los objetos y los hitos se construyen. */
import assert from 'node:assert/strict';
import * as THREE from '../../comun/three.js';
import { crearPersonaje, ESCALA_CUERPO, pose } from '../../comun/modelos/personaje.js';
import { CIUDAD } from '../../comun/modelos/ciudad.js';
import { OBJETOS } from '../../comun/modelos/objetos.js';
import { HITOS } from '../../comun/modelos/hitos.js';

const caja = o => { o.updateMatrixWorld(true); return new THREE.Box3().setFromObject(o); };
/* de pie y derecho (sin inclinarse): la coronilla del casco a 1,72 m */
const quieto = crearPersonaje({ vehiculo: 'foot' });
quieto.posar({ rapidez: 0, enSuelo: true });
const b0 = caja(quieto.raiz), alto = b0.max.y - Math.max(0, b0.min.y);
assert.ok(alto > 1.66 && alto < 1.8, 'el repartidor mide ' + alto.toFixed(2) + ' m (1,72 m de pie)');
assert.ok(Math.abs(ESCALA_CUERPO - 1.72 / 1.95) < 1e-9);
/* largos reales (± 12 %): la bici como en Run Scooter, el auto de prensa y el camión EMSAY llevados a su tamaño */
const LARGO = { skate: 0.84, long: 1.1, scooter: 0.98, bike: 1.76, trike: 1.98, ebike: 1.78, escooter: 1.2, moped: 1.9, moto: 2.03, auto: 4.1, camion: 5.3 };
for (const [id, L] of Object.entries(LARGO)) {
  const p = crearPersonaje({ vehiculo: id }), b = caja(p.raiz), l = b.max.z - b.min.z;
  assert.ok(Math.abs(l - L) / L < 0.12, id + ': largo ' + l.toFixed(2) + ' m (esperado ~' + L + ')');
  assert.ok(Math.abs(b.min.y) < 0.03, id + ': apoyado en el suelo (' + b.min.y.toFixed(3) + ')');
}
/* las ruedas van aparte y giran con la velocidad: Δθ = v · dt / r */
const bici = crearPersonaje({ vehiculo: 'bike' });
assert.equal(bici.ruedas.length, 2, 'la bici tiene 2 ruedas aparte');
const r0 = bici.ruedas[0].malla.rotation.x; bici.posar({ rapidez: 11, dt: 0.1, enSuelo: true });
assert.ok(Math.abs((r0 - bici.ruedas[0].malla.rotation.x) - 11 * 0.1 / bici.ruedas[0].radio) < 1e-6, 'la rueda gira v·dt/r');
/* las poses de Run Scooter: todos los vehículos tienen pose y la pierna llega a su pedal */
for (const id of ['foot', 'quad', 'inline', 'skate', 'long', 'scooter', 'uni', 'bike', 'trike', 'ebike', 'escooter', 'euc', 'moped', 'moto', 'auto', 'camion', 'jetpack']) {
  const q = pose(id, { rapidez: 5, fase: 1, tiempo: 1, enSuelo: true });
  assert.ok(Number.isFinite(q.hy) && q.arms.length === 2, id + ': pose válida');
  const p = crearPersonaje({ vehiculo: id }); p.posar({ rapidez: 6, fase: 2, tiempo: 2, dt: 1 / 60, enSuelo: true });
  p.raiz.traverse(o => { if (o.isMesh) { const a = o.geometry.attributes.position.array; for (let i = 0; i < a.length; i++) assert.ok(Number.isFinite(a[i]), id + ': coordenada inválida'); } });
}
/* regla V8 (B-R2): cuerpo adulto articulado (sin cabeza gigante ni cajas planas) y con sombra propia */
let vertsCuerpo = 0, mallasSombra = 0;
quieto.raiz.traverse(o => {
  if (o.isMesh) {
    vertsCuerpo += o.geometry.attributes.position.count;
    if (o.castShadow) mallasSombra++;
  }
});
assert.ok(vertsCuerpo >= 1200, 'el personaje V8 debe tener extremidades y torso torneados (' + vertsCuerpo + ' vértices)');
assert.ok(mallasSombra >= 6, 'las partes articuladas del personaje proyectan sombra (' + mallasSombra + ')');
const anchoHombros = b0.max.x - b0.min.x;
assert.ok(anchoHombros >= 0.42 && anchoHombros <= 0.65, 'ancho adulto de hombros/brazos: ' + anchoHombros.toFixed(2) + ' m');
/* todos los peinados y accesorios de mentores construyen geometría limpia */
for (const pelo of ['corto', 'afro', 'coleta', 'moño', 'canoso', 'calvo']) {
  const pm = crearPersonaje({ vestuario: { pelo, accesorio: 'gafas', bigote: pelo === 'canoso' }, vehiculo: 'foot' });
  pm.posar({ rapidez: 4.2, fase: 1.4, enSuelo: true });
  const bm = caja(pm.raiz);
  assert.ok(bm.max.y - Math.max(0, bm.min.y) > 1.55, 'peinado ' + pelo + ' con estatura coherente');
}
for (const acc of ['gafas', 'aviador', 'banda', 'gorra', 'gorra2', 'boina', 'silbato']) {
  const pa = crearPersonaje({ vestuario: { casco: null, accesorio: acc }, vehiculo: 'foot' });
  assert.ok(caja(pa.raiz).max.y > 1.5, 'accesorio ' + acc + ' válido');
}
/* todos los modelos de la ciudad, los objetos y los hitos se construyen sin valores inválidos */
let n = 0;
for (const [nombre, f] of [...Object.entries(CIUDAD), ...Object.entries(OBJETOS), ...Object.entries(HITOS)]) {
  const g = f().geometria(), a = g.attributes.position.array;
  assert.ok(a.length > 0, nombre + ': vacío');
  for (let i = 0; i < a.length; i++) assert.ok(Number.isFinite(a[i]), nombre + ': coordenada inválida');
  assert.equal(g.attributes.color.count, g.attributes.position.count, nombre + ': un color por vértice'); n++;
}
console.log('✓ modelos (V8): el repartidor adulto mide ' + alto.toFixed(2) + ' m (' + vertsCuerpo + ' vért.), 11 vehículos a su largo real, ruedas que giran, 17 poses y ' + n + ' modelos de ciudad, objetos e hitos');
