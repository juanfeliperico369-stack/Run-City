import assert from 'node:assert/strict';
import { ResolucionDinamica } from '../src/resolucion-dinamica.js';
const r=new ResolucionDinamica({activo:true,base:1.5});
let t=0;const paso=(dt,n,ctx='maqueta')=>{const cambios=[];for(let i=0;i<n;i++){t+=dt;const v=r.cuadro(t,ctx);if(v!==null)cambios.push(v);}return cambios;};
assert.deepEqual(paso(45,50),[1.275]);
assert.equal(r.nivel,1);
paso(45,150);assert.equal(r.nivel,3);assert.ok(Math.abs(r.ratio-.975)<1e-8);
paso(16,150);assert.equal(r.nivel,3);
r.cuadro(t+=16,null);paso(16,150);assert.equal(r.nivel,3);
paso(16,320);assert.equal(r.nivel,2);
const antes=r.estado().cambios;r.cuadro(t+=1500,'maqueta');paso(16,12,'justa');assert.equal(r.estado().cambios,antes);
const fijo=new ResolucionDinamica({base:1.5});for(let i=0;i<1000;i++)assert.equal(fijo.cuadro(i*50,'maqueta'),null);
assert.equal(fijo.ratio,1.5);
const irregular=new ResolucionDinamica({activo:true});let ti=0;for(let i=0;i<120;i++){ti+=i%10===0?80:16;irregular.cuadro(ti,'maqueta');}
assert.ok(irregular.nivel>0,'p95 detecta tirones que el promedio puede ocultar');
console.log('Resolución: caída gradual, piso, recuperación lenta, pausa, cambio de contexto, p95 y modo fijo verificados.');
