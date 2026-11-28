import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {redReparto,catalogoReparto,RepartoEnsayo} from './reparto-ensayo.mjs';
const raiz=path.resolve(process.argv[2]||'mundo/orbe/ciudad'),idx=JSON.parse(fs.readFileSync(path.join(raiz,'indice.json')));
const ss=idx.sectores.map(s=>JSON.parse(fs.readFileSync(path.join(raiz,s.url))));
const red=redReparto(ss),catalogo=catalogoReparto(red);
assert.ok(catalogo.size>=5);let pares=0;
for(const [id,ds] of catalogo){for(const d of ds){assert.notEqual(id,d.punto.id);assert.ok(d.metros>=100&&d.metros<=450);pares++;}}
const id=[...catalogo.keys()][0],a=new RepartoEnsayo(red,{semilla:42}),b=new RepartoEnsayo(red,{semilla:42});assert.ok(a.iniciar(id));assert.ok(b.iniciar(id));
const cuerpo=p=>({x:p.posicion[0],y:p.y,z:p.posicion[1]});
const p=cuerpo(a.estado().objetivo);const e=a.paso(.016,p,{pausa:true});assert.equal(e.restante,240);assert.equal(e.fase,'recoger');
assert.equal(a.paso(.016,{...p,y:p.y+5}).fase,'recoger');
const q=a.paso(.016,p);b.paso(.016,{...p,y:p.y+5});assert.deepEqual(q,b.paso(.016,p));assert.equal(q.fase,'entregar');assert.equal(q.entregas,0);assert.ok(q.ruta.puntos.length>=2);
const destino=cuerpo(q.objetivo);
assert.equal(a.paso(.016,p).entregas,0);
// Avance continuo simulado sobre la polilínea. No es control del juego real.
const recorrido=q.ruta.puntos;
let longitud=0,fin=q,pasos=0;
for(let i=1;i<recorrido.length;i++){
 const a0=recorrido[i-1],b0=recorrido[i],d=Math.hypot(b0.x-a0.x,b0.z-a0.z);longitud+=d;
 const n=Math.max(1,Math.ceil(d/(7/60)));
 for(let k=1;k<=n;k++){const u=k/n;fin=a.paso(1/60,{x:a0.x+(b0.x-a0.x)*u,y:a0.y+(b0.y-a0.y)*u,z:a0.z+(b0.z-a0.z)*u});pasos++;if(fin.entregas===1)break;}
 if(fin.entregas===1){for(let j=i+1;j<recorrido.length;j++)longitud+=Math.hypot(recorrido[j].x-recorrido[j-1].x,recorrido[j].z-recorrido[j-1].z);break;}
}
assert.ok(Math.abs(longitud-q.ruta.metros)<.01);assert.equal(fin.entregas,1);assert.ok(fin.puntos>0);assert.ok(pasos>100);
const min=Math.min(...catalogo.get(id).map(d=>d.metros)),viable=new RepartoEnsayo(red,{semilla:99,segundos:min/7+8.1});
viable.iniciar(id);const v=viable.paso(.016,p);assert.equal(v.fase,'entregar');assert.ok(v.ruta.metros<=v.restante*7);
assert.equal(a.paso(.016,{...destino,y:destino.y+5}).entregas,1);
const corto=new RepartoEnsayo(red,{segundos:1});corto.iniciar(id);assert.equal(corto.paso(.1,p).fase,'fin');
const reloj=new RepartoEnsayo(red,{segundos:.15});reloj.iniciar(id);reloj.paso(.1,{x:-1,y:0,z:-1});assert.equal(reloj.paso(.1,{x:-1,y:0,z:-1}).fase,'fin');
console.log('REPARTO ENSAYO: '+ss.length+' sectores; '+red.puntos.length+' candidatos, '+catalogo.size+' puntos con destinos, '+pares+' pares por distancia de red. Máquina de estados, reloj y polilínea recorrida en '+pasos+' pasos simulados; no es juego real.');
