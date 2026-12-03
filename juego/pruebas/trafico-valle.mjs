import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { decodificar } from '../../comun/sector-formato.js';
import { TraficoPrincipal } from '../src/trafico-principal.js';
import { RedTrafico } from '../../motor/src/fisica/red-trafico.js';
import { muestraVial } from '../../motor/src/fisica/trafico.js';
import { pasoProtegidoJugador } from '../../motor/src/fisica/choques-trafico.js';

const carpeta = new URL('../../mundo/valle/ciudad/', import.meta.url);
const indice = JSON.parse(fs.readFileSync(new URL('indice.json', carpeta)));
const [x,z] = indice.puertas.find(p => p.id === 'parada_berrio').posicion;
const datos = new Map();
for (const nombre of fs.readdirSync(carpeta)) {
  const m = /^V(\d+)_(\d+)\.json$/.exec(nombre);
  if (!m || Math.abs(+m[1]*250-x)>=800 || Math.abs(+m[2]*250-z)>=800) continue;
  const s = decodificar(JSON.parse(fs.readFileSync(fileURLToPath(new URL(nombre,carpeta)))));
  datos.set(s.id,s);
}
class Capa { constructor() { this.raiz = {}; } }
const motor = { RedTrafico, muestraVial, pasoProtegidoJugador, CapaTrafico:Capa, MarcoTerritorial:class {} };
const mundo = {datos,sectores:new Map([...datos.keys()].map(id=>[id,{}])),revisionDatos:1};
const trafico = new TraficoPrincipal({motor,mundo,escena:{add(){}},calidad:'baja'});
const jugador = {x,y:1480,z};
for (let i=0;i<180;i++) trafico.paso(1/60,jugador);
assert.ok(trafico.actual.actores.length>0,'El Centro necesita tráfico en sus vías cargadas');
for (const a of trafico.actual.actores) assert.ok(a.ruta.every(id=>trafico.red.carriles.has(id)),'La ruta usa carriles reales cargados');
console.log('✓ El Centro genera tráfico en su red real:',trafico.actual.actores.length,'carros');
