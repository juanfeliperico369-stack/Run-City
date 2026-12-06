#!/usr/bin/env node
/* Ensayo fuera de la jugabilidad: desplazar los dos carriles hacia el eje.
 * No certifica seguridad continua ni modifica el motor o el mapa.
 * Uso: node herramientas/ensayar-separacion-curvas.mjs */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {decodificar} from '../comun/sector-formato.js';
import {prepararTrayectoriaVial} from '../motor/src/fisica/trayectoria-vial.js';
import {muestraVial} from '../motor/src/fisica/trafico.js';
import {triangulosCinta,huellaFueraCinta,distanciasCinta} from './diagnosticar-curvas.mjs';

const ejes=q=>[[Math.sin(q.rumbo),Math.cos(q.rumbo)],[Math.cos(q.rumbo),-Math.sin(q.rumbo)]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
// SAT: cuatro ejes de separación. El margen infla cada rectángulo
// en margen/2 por lado; es una reserva rectangular, no distancia euclídea.
export function solapaHuella(a,b,margen=0){
  if(![a.x,a.z,a.rumbo,b.x,b.z,b.rumbo,margen].every(Number.isFinite)||margen<0)throw RangeError('Huella o margen inválidos');
  const A=ejes(a),B=ejes(b),dx=b.x-a.x,dz=b.z-a.z;
  const radio=(e,u)=>(2.2+margen/2)*Math.abs(dot(e[0],u))+(.95+margen/2)*Math.abs(dot(e[1],u));
  return [...A,...B].every(u=>Math.abs(dx*u[0]+dz*u[1])<=radio(A,u)+radio(B,u)+1e-9);
}
export function ensayarTramo(t,factores=[1,.95,.9,.85,.8,.75,.7,.65,.6]){
  const g=prepararTrayectoriaVial(t.puntos),tri=triangulosCinta(t.puntos,t.calzada_m),tr=Math.min(10,g.largo*.2);
  if(g.largo<35||!factores.every(f=>Number.isFinite(f)&&f>0&&f<=1))throw RangeError('Tramo o factores inválidos');
  return factores.map(factor=>{
    const c=sentido=>({trayectoria:g,largo:g.largo,sentido,offset_m:-sentido*t.calzada_m/4*factor,transicion_m:tr,y0:0,y1:0,nivel:0});
    const a=c(1),b=c(-1);
    const aa=distanciasCinta(g,1).map(s=>[s,muestraVial(a,s)]),bb=distanciasCinta(g,-1).map(s=>[g.largo-s,muestraVial(b,s)]);
    let fuera=0,pares=0,solapes=0,conMargen=0;
    for(const [,q] of [...aa,...bb])if(huellaFueraCinta(q,tri))fuera++;
    // Se excluyen las convergencias de los extremos para no confundirlas
    // con los problemas interiores. 5,5 m supera la suma de radios de
    // las huellas infladas (2*hypot(2.35,1.10) < 5.5).
    for(const [u,p] of aa){
      if(u<tr||u>g.largo-tr)continue;
      for(const [v,q] of bb){
        if(v<tr||v>g.largo-tr||Math.hypot(q.x-p.x,q.z-p.z)>5.5)continue;
        pares++;
        if(solapaHuella(p,q))solapes++;
        if(solapaHuella(p,q,.3))conMargen++;
      }
    }
    return {factor,fuera,pares,solapes,conMargen};
  });
}
function ejecutar(){
  const targets=[['V57_102','v2juzb83ly'],['V57_103','v2jzzkt20r'],['V71_62','v35xs8fe78'],['V72_61','v37cyc60y1']];
  const base=fileURLToPath(new URL('../mundo/valle/ciudad/',import.meta.url));
  for(const [sector,id] of targets){
    const s=decodificar(JSON.parse(fs.readFileSync(path.join(base,sector+'.json'),'utf8')));
    const t=s.tramos.find(t=>t.id===id);
    if(!t)throw Error('Tramo no disponible: '+id);
    console.log(JSON.stringify({sector,id,rows:ensayarTramo(t)}));
  }
  console.log('Muestreo discreto XZ, huellas de 4,4 × 1,9 m; pares potenciales, no choques observados. No incluye cruces ni seguridad continua.');
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))ejecutar();
