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

// Una calle larga puede estar cerca aunque el punto fijo al 35 % esté lejos.
const largo = {id:'largo:1',tramo:'largo',sentido:1,ancho_m:3,offset_m:-1.5,x:0,z:0,dx:1,dz:0,largo:600,y0:0,y1:0,nivel:0,desde:'a',hasta:'b',transicion_m:10,sector:'real'};
const prueba = Object.create(TraficoPrincipal.prototype);
prueba.api={muestraVial}; prueba.red={carriles:new Map([[largo.id,largo]])};
prueba.mundo={sectores:new Map([['real',{}]])}; prueba.actual={actores:[]}; prueba.cuenta=0;
let alta; prueba.sim={agregar(v){alta=v;},estado(){return {actores:[]}}};
prueba._alta({x:0,z:0},.45);
assert.ok(alta,'Una calle larga cercana debe poder generar tráfico sin colocar carros junto al jugador');
const spawn=muestraVial(largo,alta.s), distancia=Math.hypot(spawn.x,spawn.z);
assert.ok(distancia>=65 && distancia<=185, 'El carro debe aparecer dentro del anillo seguro');
assert.ok(alta.s>=largo.transicion_m+5 && alta.s<=largo.largo-largo.transicion_m-3,'Debe evitar las transiciones de cruce');
console.log('✓ Tráfico en vía larga: alta en tramo cercano y fuera del cruce');
const inverso={...largo,id:'largo:-1',sentido:-1,offset_m:1.5,desde:'b',hasta:'a'};
prueba.red.carriles=new Map([[inverso.id,inverso]]);alta=undefined;
prueba._alta({x:600,z:0},.45);
assert.ok(alta,'La búsqueda debe funcionar en el sentido contrario');
const vuelta=muestraVial(inverso,alta.s);
assert.ok(Math.hypot(vuelta.x-600,vuelta.z)>=65 && Math.hypot(vuelta.x-600,vuelta.z)<=185);
prueba.mundo.sectores.clear();alta=undefined;prueba._alta({x:600,z:0},.45);
assert.equal(alta,undefined,'No debe aparecer tráfico en sectores que no están visibles');

// Si el primer punto está ocupado, buscar otra posición del mismo carril.
prueba.mundo.sectores.set('real',{});prueba.red.carriles=new Map([[largo.id,largo]]);
const ocupado=muestraVial(largo,210);prueba.actual={actores:[ocupado]};alta=undefined;
prueba._alta({x:300,z:0},.45);
assert.ok(alta,'Debe intentar otra posición si la primera está ocupada');
const alternativo=muestraVial(largo,alta.s);assert.ok(Math.hypot(alternativo.x-ocupado.x,alternativo.z-ocupado.z)>=12);
