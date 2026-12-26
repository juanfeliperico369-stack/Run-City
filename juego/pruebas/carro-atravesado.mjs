#!/usr/bin/env node
/* Run City · el carro atravesado (25‑dic). Un carro parado de lado en la calle y el jugador que sigue derecho a un punto que está
   detrás, como lo hace quien juega con «Avanza solo» o el piloto de las pruebas. Antes el deslizamiento lo devolvía siempre al
   centro del costado y ahí se quedaba (240 s pegado en Orbe II, con el carro cediéndole el paso para siempre). Ahora escoge un
   lado y lo rodea. Nunca lo atraviesa, tampoco con una pared por un lado. Sin navegador, con el jugador y el choque de verdad. */
import fs from 'node:fs'; import path from 'node:path'; import assert from 'node:assert/strict'; import { fileURLToPath } from 'node:url';
import * as THREE from '../../comun/three.js';
import { Jugador } from '../src/jugador.js';
import { pasoArcade, choquePared } from '../../motor/src/fisica/arcade.js';
import { bloqueaJugador, cuerpoVehiculo } from '../../motor/src/fisica/choques-trafico.js';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), dt = 1 / 60;
const vehiculos = JSON.parse(fs.readFileSync(path.join(RAIZ, 'contenido/run-city/vehiculos.json'), 'utf8'));
const carro = (x, z, rumbo) => ({ id: 'c', x, y: 0, z, rumbo, ancho_m: 1.8, largo_m: 4.4 });
function rodear({ vehiculo, carros, meta = [0, 40], paredes = [-Infinity, Infinity], x = 0.3, segundos = 30 }) {
  const mundo = { datos: new Map(), rejObs: new Map(), idSector: () => 'S0', *_cerca() {}, superficie: () => ({ h: 0, puente: false }), agua: () => false, puedeNadar: () => false, nivelAgua: () => 0,
    resolver: (px, pz, r) => [Math.max(paredes[0] + r, Math.min(paredes[1] - r, px)), pz], enRecintoAeropuerto: () => false, sueloEn: () => ({ tipo: 'via', color: [0.5, 0.5, 0.5] }) };
  const J = new Jugador({ escena: new THREE.Scene(), mundo, vehiculos, x, z: 0, rumbo: 0, pasoArcade, choquePared }); if (vehiculo !== 'foot') J.cambiarVehiculo(vehiculo);
  const c = p => ({ x: p.x, y: p.y || 0, z: p.z, radio: J.radio, alto: 1.72 }); J.bloqueaMovimiento = (a, b) => !!bloqueaJugador(carros, c(a), c(b));
  let cerca = Infinity, t = 0;
  for (; t < segundos && Math.hypot(J.e.x - meta[0], J.e.z - meta[1]) > 4; t += dt) {
    const d = Math.atan2(meta[0] - J.e.x, meta[1] - J.e.z) - J.e.rumbo, err = Math.atan2(Math.sin(d), Math.cos(d));   /* apunta siempre a la meta */
    J.paso(dt, { mx: err > 0.12 ? 1 : err < -0.12 ? -1 : 0, my: 1, manejo: 'manubrio', correr: false, saltar: false, freno: false }, 0);
    for (const v of carros) { const b = cuerpoVehiculo(v), s = Math.sin(v.rumbo), k = Math.cos(v.rumbo), u = Math.max(-b.medio, Math.min(b.medio, (J.e.x - v.x) * s + (J.e.z - v.z) * k)); cerca = Math.min(cerca, Math.hypot(J.e.x - v.x - u * s, J.e.z - v.z - u * k) - b.radio - J.radio); }
  }
  return { llego: Math.hypot(J.e.x - meta[0], J.e.z - meta[1]) <= 4, t, cerca, x: J.e.x, z: J.e.z };
}
const L = Math.PI / 2, casos = {
  'atravesado': { carros: [carro(0, 14, L)] },
  'atravesado, con pared a la izquierda': { carros: [carro(0, 14, L)], paredes: [-2.4, Infinity] },
  'atravesado, con pared a la derecha': { carros: [carro(0, 14, L)], paredes: [-Infinity, 2.4] },
  'dos seguidos, atravesados': { carros: [carro(-2.4, 14, L), carro(2.4, 14, L)] },
  'en diagonal': { carros: [carro(0, 14, 1.1)] },
  'de frente': { carros: [carro(0, 14, Math.PI)] }
};
const malos = [];
for (const vehiculo of ['foot', 'scooter', 'bike', 'moto']) for (const [n, C] of Object.entries(casos)) {
  const r = rodear({ vehiculo, ...C }); if (process.argv.includes('--detalle')) console.log(vehiculo, n, JSON.stringify(r));
  if (!r.llego) malos.push(`${vehiculo}, ${n}: se quedó en (${r.x.toFixed(1)}, ${r.z.toFixed(1)}) tras ${r.t.toFixed(0)} s`);
  if (r.cerca < -0.02) malos.push(`${vehiculo}, ${n}: se metió ${(-r.cerca).toFixed(2)} m en el carro`);
}
assert.deepEqual(malos, [], 'el jugador rodea el carro sin atravesarlo');
console.log(`✓ el carro atravesado: ${Object.keys(casos).length} casos con 4 vehículos, todos lo rodean sin atravesarlo`);
