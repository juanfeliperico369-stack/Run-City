import assert from 'node:assert/strict';
import {inicioCarrera} from '../src/inicio-carrera.js';
const p=[[0,0],[0,60],[60,60]],h=[1,2,3];
for(const [i,t,r] of [[1,0,Math.PI],[1,1,0],[2,1,Math.PI/2],[2,0,-Math.PI/2],[2,.5,Math.PI/2]]){
 const a=inicioCarrera(p,h,i,t,r);assert.ok(a&&a.ruta.length>=2&&a.largo>=.5);
 const b=p[i-1],c=p[i];assert.ok(Math.hypot(a.ruta[0][0]-(b[0]+(c[0]-b[0])*t),a.ruta[0][2]-(b[1]+(c[1]-b[1])*t))<1e-7);
 assert.ok(a.ruta.slice(1).every((q,k)=>Math.hypot(q[0]-a.ruta[k][0],q[2]-a.ruta[k][2])>0));
}
assert.equal(inicioCarrera([[0,0],[0,0]],[0,0],1,1,0),null);
console.log('✓ Entrada de carrera desde extremo y bifurcación sin saltos ni rutas de longitud cero.');
