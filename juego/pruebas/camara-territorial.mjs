import assert from 'node:assert/strict';
import * as THREE from '../../motor/vendor/three.module.min.js';
import {Camara} from '../../motor/src/camara/camara.js';
import {aplicarPose} from '../../motor/src/camara/three.js';
import {Obstaculos} from '../../motor/src/camara/geometria.js';
import {MarcoTerritorial} from '../../motor/src/mundo/marco-territorial.js';
import {CamaraSeccion5} from '../src/camara-seccion5.js';
const terreno=(x,z)=>5+.02*x+.01*z;
const fabricar=moderno=>new CamaraSeccion5({Camara,aplicarPose,Obstaculos,MarcoTerritorial:moderno?MarcoTerritorial:null,camara3:new THREE.PerspectiveCamera(50,.5,.3,2000),terreno,aspecto:.5});
const eq=(a,b,etiqueta)=>assert.ok(Math.abs(a-b)<1e-6,etiqueta+': '+a+' != '+b);
const angular=(a,b)=>eq(Math.atan2(Math.sin(a-b),Math.cos(a-b)),0,'yaw');
const pared={id:'pared',huella:[[106,70],[111,70],[111,110],[106,110]],base:5,alto:20};
let mundo={revisionObs:1,nObs:1,edificios:()=>[pared]};
const comparar=(a,b)=>{const p=a.dibujar(1),q=b.dibujar(1);for(const k of ['ojo','blanco'])for(const j of ['x','y','z'])eq(p[k][j],q[k][j],k+'.'+j);eq(p.fov,q.fov,'fov');angular(a.yaw,b.yaw);eq(a.cam.position.z,b.cam.position.z,'Three z');assert.deepEqual(p.oclusion.ids,q.oclusion.ids);};
for(const rumbo of [0,Math.PI/2,Math.PI,Math.PI*1.5]){
 const a=fabricar(false),b=fabricar(true),p={x:100,y:8,z:100,rumbo,velocidad:5};a.obstaculosDe(mundo);b.obstaculosDe(mundo);
 a.perspectiva('justa');b.perspectiva('justa');a.colocar(p);b.colocar(p);comparar(a,b);
 a.orbitarManual(.3,.05);b.orbitarManual(.3,.05);
 for(let i=0;i<60;i++){const q={...p,x:p.x+i*.04,z:p.z+i*.03,rumbo:p.rumbo+.25};a.paso(1/60,q);b.paso(1/60,q);}
 comparar(a,b);assert.equal(b.estado().marcoTerritorial,true);
 b.obstaculosDe({revisionObs:2,nObs:1,edificios:()=>[{...pared,id:'otra',huella:[[190,190],[195,190],[195,195],[190,195]]}]});
 assert.equal(b.obst.contiene({x:108,y:10,z:80},0),null,'obstáculo descargado');assert.notEqual(b.obst.contiene({x:192,y:10,z:192},0),null);
}
console.log('✓ Cámara de producción: 4 rumbos, seguimiento, giro manual, reflejo de escena y revisión de obstáculos equivalentes.');
