import assert from 'node:assert/strict';
import { GPS } from '../src/gps.js';
const muestras = [];
const gps = {
  el: {}, mini: { classList: { toggle() {} } }, mapaMini: {}, activo: true,
  relojRadar: 0, reloj: .4, tRecalculo: .6, destino: { p: [100, 100] },
  ruta: { metros: 400 }, restante: 390, recalculos: 0, _g: { avance: 5 },
  dibujar: (...argumentos) => muestras.push(argumentos)
};
GPS.prototype.paso.call(gps, .1, [0, 0], 0, true, false, 0, true);
assert.equal(gps.mini.hidden, false, 'el radar sigue visible');
assert.equal(muestras.length, 1);
assert.equal(muestras[0].at(-1), false, 'no se dibuja una guía ajena a la carrera');
assert.equal(gps.reloj, .4, 'la guía espera a que termine la carrera');
assert.equal(gps.tRecalculo, .6);
assert.equal(gps.restante, 390);
assert.equal(gps.recalculos, 0);
console.log('✓ Radar en carrera: calles visibles y GPS suspendido');
