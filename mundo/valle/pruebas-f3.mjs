import assert from 'node:assert/strict';
import {generar,muestra,cota,alturaTerreno} from './corredor.mjs';
import {nuevoViaje,solicitarViaje,confirmarViaje,cancelarViaje,billetera} from '../../juego/src/viaje-valle.js';
const a=generar(),b=generar();assert.deepEqual(a,b);
assert.equal(a.ruta.length,91);assert.equal(cota(0),290);assert.equal(cota(4500),0);
const nodos=new Map(a.sectores.flatMap(s=>s.nodos).map(n=>[n.id,n]));assert.equal(nodos.size,91);assert.ok([...nodos.values()].every(n=>n.cruce==='prioridad'),'Continuidad compartida señalizada según v1');
const tramos=a.sectores.flatMap(s=>s.tramos);assert.equal(tramos.length,180);
const largo=ts=>ts.reduce((v,t)=>v+Math.hypot(t.puntos[1][0]-t.puntos[0][0],t.puntos[1][1]-t.puntos[0][1]),0);
for(const red of ['vial','ciclovia'])assert.ok(Math.abs(largo(tramos.filter(t=>t.red===red))-4500)<1);
for(const t of tramos){assert.deepEqual(t.puntos[0],nodos.get(t.desde).posicion);assert.deepEqual(t.puntos[1],nodos.get(t.hasta).posicion);assert.ok(t.pendiente<=0&&t.pendiente>=-.0801);}
for(const s of a.sectores){assert.ok(Buffer.byteLength(JSON.stringify(s))<200000);assert.equal(s.relieve.alturas_m.length,2601);for(const n of s.nodos)assert.ok(n.posicion.every((v,i)=>v>=s.origen[i]&&v<s.origen[i]+500));}
for(let s=0;s<=4500;s+=5){const p=muestra(a.ruta,s);assert.ok(Math.abs(alturaTerreno(a.ruta,p.x,p.z)-p.y)<.02);}
for(const s of a.indice.sectores)for(const d of s.dependencias)assert.ok(a.indice.sectores.some(v=>v.id===d));
const original=nuevoViaje({paginas:12,hojas:2,creditos:3,estrellas:9,prologo:{terminado:true},pos:[1,2]});
assert.throws(()=>solicitarViaje(original,{aeropuerto:'orbe',distancia_m:31}));
const p=solicitarViaje(original,{aeropuerto:'orbe',distancia_m:5});assert.throws(()=>confirmarViaje(p,{id:1,destinoCargado:false,pos:[3,4]}));assert.deepEqual(cancelarViaje(p,1).orbe,original.orbe);
const v=confirmarViaje(p,{id:1,destinoCargado:true,pos:[3,4]});assert.equal(v.mundo,'valle');assert.deepEqual(billetera(v),{paginas:12,hojas:2,creditos:3});assert.throws(()=>solicitarViaje(v,{aeropuerto:'olaya',distancia_m:0}));assert.throws(()=>confirmarViaje(v,{id:1,destinoCargado:true,pos:[3,4]}));
v.valle.acto1=true;const r=solicitarViaje(v,{aeropuerto:'olaya',distancia_m:0}),fin=confirmarViaje(r,{id:r.pendiente.id,destinoCargado:true,pos:[1,2]});assert.deepEqual(billetera(fin),{paginas:12,estrellas:9});assert.equal(original.pendiente,null);
console.log(JSON.stringify({sectores:a.sectores.length,nodos:nodos.size,tramos:tramos.length,vial_m:largo(tramos.filter(t=>t.red==='vial')),desnivel_m:290,max_bytes:Math.max(...a.sectores.map(s=>Buffer.byteLength(JSON.stringify(s)))),viaje:'ok'}));
