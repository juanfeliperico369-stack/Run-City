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
/* (6‑dic) memoria contra el vaivén: un celular lento con todos los píxeles (45 ms) y sobrado un escalón abajo (16 ms). Sin la
   memoria subía y bajaba cada ~8 s (unas 37 veces en 5 minutos, una cuarta parte del tiempo lento); con ella, a lo sumo 5 */
const vaiven=new ResolucionDinamica({activo:true,base:1});let tv=0,subidas=0,lento=0;
while(tv<300000){const dt=vaiven.nivel===0?45:16;tv+=dt;if(vaiven.nivel===0)lento+=dt;const v=vaiven.cuadro(tv,'maqueta');if(v!==null&&vaiven.nivel===0)subidas++;}
assert.ok(subidas>=1&&subidas<=5,'vuelve a probar la resolución completa, pero no a cada rato: '+subidas);
assert.ok(lento/tv<.06,'casi todo el tiempo en el nivel que le alcanza: '+(lento/tv*100).toFixed(1)+' %');
assert.ok(vaiven.estado().veda[0]>0&&vaiven.estado().veda[1]===0,'la veda es solo del nivel que falló');
console.log('Resolución: caída gradual, piso, recuperación lenta, pausa, cambio de contexto, p95, modo fijo y memoria contra el vaivén verificados.');
