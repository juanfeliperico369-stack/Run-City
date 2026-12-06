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
// Factores independientes por sentido: conserva las transiciones y el ancho
// del mapa. Las poses se calculan una vez por factor y sentido.
export function ensayarIndependientes(t,factores=[.6,.65,.7,.75,.8,.85,.9,.95,1,1.05,1.1,1.15,1.2]){
  const g=prepararTrayectoriaVial(t.puntos),tri=triangulosCinta(t.puntos,t.calzada_m),tr=Math.min(10,g.largo*.2);
  if(g.largo<35||!factores.length||!factores.every(f=>Number.isFinite(f)&&f>0&&f<=1.2))throw RangeError('Tramo o factores inválidos');
  const preparar=(sentido,factor)=>{
    const c={trayectoria:g,largo:g.largo,sentido,offset_m:-sentido*t.calzada_m/4*factor,transicion_m:tr,y0:0,y1:0,nivel:0};
    const poses=distanciasCinta(g,sentido).map(s=>[sentido===1?s:g.largo-s,muestraVial(c,s)]);
    return {factor,fuera:poses.filter(([,q])=>huellaFueraCinta(q,tri)).length,poses:poses.filter(([u])=>u>=tr&&u<=g.largo-tr).map(([,q])=>q)};
  };
  const a=factores.map(f=>preparar(1,f)),b=factores.map(f=>preparar(-1,f)),result=[];
  for(const p of a)for(const q of b){
    let solapes=0,reserva=0,pares=0;
    for(const x of p.poses)for(const y of q.poses){
      if(Math.hypot(x.x-y.x,x.z-y.z)>5.5)continue;
      pares++;if(solapaHuella(x,y))solapes++;if(solapaHuella(x,y,.3))reserva++;
    }
    result.push({a:p.factor,b:q.factor,fuera:p.fuera+q.fuera,solapes,reserva,pares});
  }
  return result;
}
// Suavizado experimental de la trayectoria del motor: media ponderada
// simétrica de cinco posiciones. No se modifica la calzada. La ventana
// se reduce a cero dentro de las transiciones reservadas para los cruces.
export function muestraSuave(c,s,r){
  if(!Number.isFinite(r)||r<0||!Number.isFinite(s)||s<0||s>c.largo)throw RangeError('Muestra suave inválida');
  if(!r)return muestraVial(c,s);
  const point=d=>{
    d=Math.max(0,Math.min(c.largo,d));
    const rad=Math.min(r,Math.max(0,d-c.transicion_m),Math.max(0,c.largo-c.transicion_m-d));
    let x=0,z=0;
    for(const [f,w] of [[-1,1],[-.5,2],[0,3],[.5,2],[1,1]]){
      const p=muestraVial(c,d+f*rad);x+=w*p.x;z+=w*p.z;
    }
    return {x:x/9,z:z/9};
  };
  const q=point(s),a=point(s-.05),b=point(s+.05);
  return {...q,rumbo:Math.atan2(b.x-a.x,b.z-a.z)};
}
export function ensayarSuavizado(t,{denso=false,config=null}={}){
  const g=prepararTrayectoriaVial(t.puntos),tri=triangulosCinta(t.puntos,t.calzada_m),tr=Math.min(10,g.largo*.2);
  if(g.largo<35)throw RangeError('Tramo corto');
  if(config&&(!Array.isArray(config)||config.length!==4||!config.every(Number.isFinite)||config[0]<=0||config[1]<=0||config[2]<0||config[3]<0))throw RangeError('Configuración inválida');
  const radii=[0,.5,1,2,3,4,6,8],factors=[.85,.95,1,1.05,1.2];
  const preparar=(sentido,factor,r)=>{
    const c={trayectoria:g,largo:g.largo,sentido,offset_m:-sentido*t.calzada_m/4*factor,transicion_m:tr,y0:0,y1:0,nivel:0};
    let ds=distanciasCinta(g,sentido);
    if(denso){
      const d=new Set([2.5,g.largo-2.5]);
      for(let s=2.5;s<g.largo-2.5;s+=.1)d.add(s);
      for(const v of g.distancias){
        const u=sentido===1?v:g.largo-v;
        for(const x of [-.025,0,.025])if(u+x>=2.5&&u+x<=g.largo-2.5)d.add(u+x);
      }
      ds=[...d];
    }
    const poses=ds.map(s=>[sentido===1?s:g.largo-s,muestraSuave(c,s,r)]);
    return {factor,r,n:poses.length,fuera:poses.filter(([,q])=>huellaFueraCinta(q,tri)).length,poses:poses.filter(([u])=>u>=tr&&u<=g.largo-tr).map(([,q])=>q)};
  };
  const a=config?[preparar(1,config[0],config[2])]:factors.flatMap(f=>radii.map(r=>preparar(1,f,r)));
  const b=config?[preparar(-1,config[1],config[3])]:factors.flatMap(f=>radii.map(r=>preparar(-1,f,r)));
  const result=[];
  for(const p of a)for(const q of b){
    if(!config&&p.r!==q.r&&!(p.factor===1&&q.factor===1))continue;
    let solapes=0,reserva=0,pares=0;
    for(const x of p.poses)for(const y of q.poses){
      if(Math.hypot(x.x-y.x,x.z-y.z)>5.5)continue;
      pares++;if(solapaHuella(x,y))solapes++;if(solapaHuella(x,y,.3))reserva++;
    }
    result.push({a:p.factor,b:q.factor,ra:p.r,rb:q.r,n:p.n+q.n,fuera:p.fuera+q.fuera,solapes,reserva,pares});
  }
  return result;
}
// Perfil cinemático experimental sobre distancia de arco XZ, no sobre
// la estación del eje. Limita aceleración lateral y propaga límites de
// aceleración y frenado longitudinal. No es un controlador del juego.
export function perfilDinamico(c,r,{paso=.1,maxV=8.33,lat=2.5,ac=2.2,fr=4}={}){
  if(![paso,maxV,lat,ac,fr,c.largo].every(v=>Number.isFinite(v)&&v>0)||paso<.001||Math.ceil(c.largo/paso)>50000)throw RangeError('Perfil inválido');
  const n=Math.max(2,Math.ceil(c.largo/paso)),q=Array.from({length:n+1},(_,i)=>muestraSuave(c,c.largo*i/n,r));
  const L=[0],K=Array(n+1).fill(0),V=Array(n+1).fill(maxV);
  for(let i=1;i<=n;i++){
    const d=Math.hypot(q[i].x-q[i-1].x,q[i].z-q[i-1].z);
    if(!Number.isFinite(d)||d<1e-8)throw RangeError('Paso de arco degenerado');
    L.push(L.at(-1)+d);
  }
  for(let i=1;i<n;i++){
    const a=q[i-1],b=q[i],d=q[i+1],x=b.x-a.x,z=b.z-a.z,u=d.x-b.x,v=d.z-b.z;
    const theta=Math.abs(Math.atan2(x*v-z*u,x*u+z*v));
    K[i]=theta/((L[i+1]-L[i-1])/2);
    V[i]=Math.min(maxV,Math.sqrt(lat/Math.max(K[i],1e-12)));
  }
  V[0]=V[n]=0;
  for(let i=1;i<=n;i++)V[i]=Math.min(V[i],Math.sqrt(V[i-1]**2+2*ac*(L[i]-L[i-1])));
  for(let i=n-1;i>=0;i--)V[i]=Math.min(V[i],Math.sqrt(V[i+1]**2+2*fr*(L[i+1]-L[i])));
  let tiempo=0,maxA=0,maxF=0,maxLat=0,k=0,indiceK=0,minVcurva=maxV;
  for(let i=0;i<=n;i++){
    if(K[i]>k){k=K[i];indiceK=i;}
    minVcurva=Math.min(minVcurva,Math.sqrt(lat/Math.max(K[i],1e-12)));
    maxLat=Math.max(maxLat,K[i]*V[i]**2);
    if(i){
      const d=L[i]-L[i-1],a=(V[i]**2-V[i-1]**2)/(2*d);
      maxA=Math.max(maxA,a);maxF=Math.max(maxF,-a);tiempo+=2*d/(V[i]+V[i-1]);
    }
  }
  return {n:n+1,arco:L.at(-1),k,estacionK:c.largo*indiceK/n,radio:k?1/k:null,minVcurva,tiempo,maxA,maxF,maxLat};
}
function ejecutar(){
  const args=process.argv.slice(2);
  if(args.length&&(args.length!==1||!['--independientes','--suavizado','--verificar-suavizado','--dinamica'].includes(args[0])))throw Error('Uso: node herramientas/ensayar-separacion-curvas.mjs [--independientes|--suavizado|--verificar-suavizado|--dinamica]');
  const targets=[['V57_102','v2juzb83ly'],['V57_103','v2jzzkt20r'],['V71_62','v35xs8fe78'],['V72_61','v37cyc60y1']];
  const base=fileURLToPath(new URL('../mundo/valle/ciudad/',import.meta.url));
  for(const [sector,id] of targets){
    const s=decodificar(JSON.parse(fs.readFileSync(path.join(base,sector+'.json'),'utf8')));
    const t=s.tramos.find(t=>t.id===id);
    if(!t)throw Error('Tramo no disponible: '+id);
    if(args[0]==='--dinamica'){
      const [a,b,ra,rb]=({v2juzb83ly:[1,1,1,1],v2jzzkt20r:[1.2,1,4,4],v35xs8fe78:[1,1,3,3],v37cyc60y1:[1,1,.5,.5]})[id];
      const g=prepararTrayectoriaVial(t.puntos),tr=Math.min(10,g.largo*.2);
      const rows=[1,-1].map(sentido=>{
        const c={trayectoria:g,largo:g.largo,sentido,offset_m:-sentido*t.calzada_m/4,transicion_m:tr,y0:0,y1:0,nivel:0};
        const base=perfilDinamico(c,0);
        c.offset_m*=sentido===1?a:b;
        const radio=sentido===1?ra:rb;
        return {sentido,base,suave:perfilDinamico(c,radio),fino:perfilDinamico(c,radio,{paso:.05})};
      });
      console.log(JSON.stringify({sector,id,rows}));continue;
    }
    console.log(JSON.stringify({sector,id,rows:args[0]==='--verificar-suavizado'?ensayarSuavizado(t,{denso:true,config:({v2juzb83ly:[1,1,1,1],v2jzzkt20r:[1.2,1,4,4],v35xs8fe78:[1,1,3,3],v37cyc60y1:[1,1,.5,.5]})[id]}):args[0]==='--suavizado'?ensayarSuavizado(t):args.length?ensayarIndependientes(t):ensayarTramo(t)}));
  }
  console.log('Muestreo discreto XZ, huellas de 4,4 × 1,9 m; pares potenciales, no choques observados. No incluye cruces ni seguridad continua.');
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))ejecutar();
