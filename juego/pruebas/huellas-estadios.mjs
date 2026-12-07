import assert from 'node:assert/strict';
import fs from 'node:fs';
import { dentroEstadio } from '../src/huellas-estadios.js';

const estadio = JSON.parse(fs.readFileSync(new URL('../../contenido/run-city/hitos-valle.json', import.meta.url))).piezas.find(p => p.modelo === 'estadio_abierto');
assert.ok(estadio, 'el valle tiene estadio abierto');
assert.ok(dentroEstadio(...estadio.centro, [estadio], 3), 'se reserva el centro del estadio real');
assert.ok(!dentroEstadio(estadio.centro[0] + 1000, estadio.centro[1], [estadio], 3), 'el parque lejano se conserva');
const girado = { modelo: 'estadio_abierto', centro: [0, 0], frente: [1, 0], ancho: 20, fondo: 40 };
assert.ok(dentroEstadio(19, 9, [girado]));
assert.ok(!dentroEstadio(21, 0, [girado]));
assert.ok(!dentroEstadio(0, 11, [girado]));
assert.ok(dentroEstadio(22, 0, [girado], 3), 'el margen protege el borde');
console.log('✓ las huellas de estadios: estadio real, orientación y margen');
