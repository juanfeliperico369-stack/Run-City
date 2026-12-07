import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MundoOrbe } from '../src/mundo.js';

const p = JSON.parse(fs.readFileSync(new URL('../../contenido/run-city/hitos-valle.json', import.meta.url))).piezas.find(x => x.modelo === 'estadio_abierto');
assert.ok(p && Number.isFinite(p.base_m));
const m = Object.create(MundoOrbe.prototype);
m.altura = () => p.base_m - 5;
m.rejVia = new Map(); m.rejPuente = new Map(); m.rejObs = new Map();
m.datos = new Map([[p.sector, {}]]); m.estadiosValle = [p];
const [x, z] = p.centro;
assert.equal(m.superficie(x, z, p.base_m + 5).h, p.base_m + .2, 'aterriza en el césped');
assert.equal(m.superficie(x, z, p.base_m - 5).h, p.base_m - 5, 'no salta desde el terreno bajo la cancha');
assert.equal(m.superficie(x + 1000, z, p.base_m + 5).h, p.base_m - 5, 'no crea suelo fuera');
assert.equal(m.superficie(x, z, p.base_m + 5, true, false).h, p.base_m - 5, 'se puede consultar el relieve sin techos');
m.datos.clear();
assert.equal(m.superficie(x, z, p.base_m + 5).h, p.base_m - 5, 'no existe superficie sin cargar el sector');
console.log('✓ el césped elevado se pisa desde arriba sin mover a quien pasa debajo');
