import assert from 'node:assert/strict';
import {RegistroSectorial,dependenciasDirectas,nodosDisponibles} from '../src/registro-sectorial.js';
const rej=new Map(),vias=new Map(),reg=new RegistroSectorial(),a={id:'edificio-a'},b={id:'edificio-b'},v={id:'via-a'};
reg.agregar('B',rej,b,10,10,55,55);
for(let i=0;i<50;i++){
 reg.agregar('A',rej,a,5,5,55,55);reg.agregar('A',rej,a,5,5,55,55);reg.agregar('A',vias,v,5,5,55,55);
 assert.equal(rej.get(0).length,2);assert.equal(vias.get(0).length,1);
 assert.equal(reg.borrar('A'),true);assert.deepEqual(rej.get(0),[b]);assert.equal(vias.size,0);assert.equal(reg.borrar('A'),false);
}
assert.equal(reg.borrar('B'),true);assert.equal(rej.size,0);assert.equal(reg.porSector.size,0);
const c=new Map([['A',{dependencias:['B']}],['B',{dependencias:['C']}],['C',{}]]);
assert.deepEqual(dependenciasDirectas(c,['A']),['A','B']);assert.deepEqual(dependenciasDirectas(c,['A','B']),['A','B','C']);assert.throws(()=>dependenciasDirectas(c,['D']));
const s={tramos:[{desde:'n1',hasta:'n2'}]},n=new Map([['n1',{}]]);assert.equal(nodosDisponibles(s,n),false);n.set('n2',{});assert.equal(nodosDisponibles(s,n),true);
console.log('✓ 50 desmontajes/recargas sin duplicar registros; vecinos compartidos y dependencias directas intactos.');
