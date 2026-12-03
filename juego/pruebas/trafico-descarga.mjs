import assert from 'node:assert/strict';
import { TraficoPrincipal } from '../src/trafico-principal.js';
import { RedTrafico } from '../../motor/src/fisica/red-trafico.js';
import { muestraVial } from '../../motor/src/fisica/trafico.js';
import { pasoProtegidoJugador } from '../../motor/src/fisica/choques-trafico.js';

// Red y física reales. La capa gráfica queda fuera de esta prueba de descarga.
class Capa { constructor() { this.raiz = {}; } }
const motor = { RedTrafico, muestraVial, pasoProtegidoJugador, CapaTrafico: Capa, MarcoTerritorial: class {} };
const mundo = { datos: new Map(), sectores: new Map(), revisionDatos: 0 };
const trafico = new TraficoPrincipal({ motor, mundo, escena: { add() {} } });
const jugador = { x: -10000, y: 0, z: -10000 };
function sector(i) {
  const x = i * 1000;
  const nodos = [0, 1, 2].map(k => ({ id: `${i}n${k}`, posicion: [x + k * 100, 0], altura_m: 0 }));
  const tramos = [0, 1].map(k => ({ id: `${i}v${k}`, desde: nodos[k].id, hasta: nodos[k + 1].id,
    puntos: [nodos[k].posicion, nodos[k + 1].posicion], red: 'vial', nivel: 0, carriles: 2, calzada_m: 6 }));
  return { id: `s${i}`, nodos, tramos };
}
function cargar(i) {
  const s = sector(i);
  mundo.datos.clear(); mundo.datos.set(s.id, s);
  mundo.sectores.clear(); mundo.sectores.set(s.id, {});
  mundo.revisionDatos++;
  trafico.paso(1 / 60, jugador);
}
cargar(0);
trafico.sim.agregar({ id: 'en-viaje', ruta: ['0v0:1', '0v1:1'], s: 15 });
trafico.actual = trafico.sim.estado();
// Se reemplaza un sector por otro conservando la misma cantidad de datos.
for (let i = 1; i <= 60; i++) cargar(i);
console.log(JSON.stringify({ cambios: 60, carriles: trafico.red.carriles.size, nodos: trafico.red.nodos.size }));
assert.equal(trafico.red.carriles.size, 6, 'Sólo la red cargada y los dos carriles del viaje en curso');
assert.equal(trafico.red.nodos.size, 6, 'Se liberan los nodos que ninguna ruta necesita');
assert.equal(trafico.actual.actores[0].id, 'en-viaje');
for (let i = 0; i < 3600; i++) trafico.paso(1 / 60, jugador);
assert.equal(trafico.actual.actores.length, 0, 'El actor termina y se retira con la física habitual');
assert.ok(trafico.actual.cruces >= 1, 'La reserva del cruce sigue funcionando tras descargar el sector');
assert.equal(trafico.red.carriles.size, 4, 'La ruta terminada se libera sin otra carga de sectores');
assert.equal(trafico.red.nodos.size, 3);
cargar(0);
assert.ok(trafico.red.carriles.has('0v0:1'), 'El regreso reconstruye la red');
console.log('✓ Descarga de tráfico, viaje activo, cruce, limpieza y regreso');
