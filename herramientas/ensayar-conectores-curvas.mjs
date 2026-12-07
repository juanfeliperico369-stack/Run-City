#!/usr/bin/env node
/* Diagnóstico XZ de conexión C2; no activa tráfico ni implementa reservas. */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {decodificar} from '../comun/sector-formato.js';
import {prepararTrayectoriaVial} from '../motor/src/fisica/trayectoria-vial.js';
import {triangulosCinta,huellaFueraCinta} from './diagnosticar-curvas.mjs';
import {splineCarril,muestraSpline,solapaHuella} from './ensayar-separacion-curvas.mjs';

export function construirUnion(a,b,cutA,cutB){
  if(![cutA,cutB].every(v=>Number.isFinite(v)&&v>0)||cutA>=a.largo||cutB>=b.largo)throw RangeError('Recorte inválido');
  const start=a.largo-cutA,end=a.largo+cutB,H=cutA+cutB,p=muestraSpline(a,start),q=muestraSpline(b,cutB);
  const coeff=(x0,x1,d0,d1,dd0,dd1)=>{
    const B=d0*H,C=dd0*H*H/2,D=(x1-x0)-B-C,E=d1*H-B-2*C,F=dd1*H*H-2*C;
    return [x0,B,C,10*D-4*E+F/2,-15*D+7*E-F,6*D-3*E+F/2];
  };
  const x=coeff(p.x,q.x,p.dx,q.dx,p.ddx,q.ddx),z=coeff(p.z,q.z,p.dz,q.dz,p.ddz,q.ddz);
  const ev=(v,u)=>{let pos=0,d=0,dd=0;for(let i=0;i<6;i++){pos+=v[i]*u**i;if(i)d+=i*v[i]*u**(i-1);if(i>1)dd+=i*(i-1)*v[i]*u**(i-2);}return [pos,d/H,dd/H**2];};
  const largo=a.largo+b.largo;
  return {largo,nodo:a.largo,start,end,muestra:s=>{
    if(!Number.isFinite(s)||s<0||s>largo)throw RangeError('Estación inválida');
    if(s<start)return muestraSpline(a,s);
    if(s>end)return muestraSpline(b,Math.min(b.largo,s-a.largo));
    const u=(s-start)/H,[px,dx,ddx]=ev(x,u),[pz,dz,ddz]=ev(z,u),speed=Math.hypot(dx,dz);
    return {x:px,z:pz,dx,dz,ddx,ddz,speed,rumbo:Math.atan2(dx,dz),k:speed>1e-12?Math.abs(dx*ddz-dz*ddx)/speed**3:Infinity};
  }};
}
export function seguirUnion(g,delta=.25,batalla=2.6){
  if(!Number.isFinite(delta)||delta<=0||!Number.isFinite(batalla)||batalla<=0||Math.ceil(g.largo/delta)>50000)throw RangeError('Muestreo inválido');
  const n=Math.ceil(g.largo/delta),h=g.largo/n,a=batalla/2;
  let theta=g.muestra(0).rumbo,max=0,retroceso=0;const poses=[];
  const f=(s,t)=>{const q=g.muestra(Math.min(g.largo,Math.max(0,s)));return q.speed*Math.sin(q.rumbo-t)/a;};
  for(let i=0;i<=n;i++){
    const s=g.largo*i/n,q=g.muestra(s),beta=Math.atan2(Math.sin(q.rumbo-theta),Math.cos(q.rumbo-theta)),ang=Math.abs(Math.atan2(batalla*Math.sin(beta),a*Math.cos(beta)))*180/Math.PI;
    max=Math.max(max,ang);if(Math.cos(beta)<=0||q.speed<.1)retroceso++;
    poses.push({s,x:q.x,z:q.z,rumbo:theta,ang});
    if(i<n){const k1=f(s,theta),k2=f(s+h/2,theta+h*k1/2),k3=f(s+h/2,theta+h*k2/2),k4=f(s+h,theta+h*k3);theta+=h*(k1+2*k2+2*k3+k4)/6;}
  }
  return {poses,max,retroceso};
}
export function evaluarUnion(g,tri,delta=.25){
  const r=seguirUnion(g,delta);
  return {n:r.poses.length,max:r.max,retroceso:r.retroceso,fuera:r.poses.filter(q=>q.s>=2.5&&q.s<=g.largo-2.5&&huellaFueraCinta(q,tri)).length};
}
// Excluye solo los extremos externos (12 m); contabiliza todos los
// conflictos del nodo compartido. Distancia en estación, no radio XZ.
export function medirConflictos(a,b,delta=.05){
  const aa=seguirUnion(a,delta).poses.filter(q=>q.s>=12&&q.s<=a.largo-12),bb=seguirUnion(b,delta).poses.filter(q=>q.s>=12&&q.s<=b.largo-12);
  let pairs=0,conflicts=0,worst=0;const rows=[10,12,14,16,18,20].map(r=>({r,fuera:0,ambosDentro:0}));
  const bins=new Map(),key=(x,z)=>x+','+z;
  for(const q of bb){const k=key(Math.floor(q.x/5.5),Math.floor(q.z/5.5));if(!bins.has(k))bins.set(k,[]);bins.get(k).push(q);}
  for(const p of aa){
    const x=Math.floor(p.x/5.5),z=Math.floor(p.z/5.5);
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const q of bins.get(key(x+i,z+j))||[]){
      if(Math.hypot(p.x-q.x,p.z-q.z)>5.5)continue;
      pairs++;if(!solapaHuella(p,q,.3))continue;
      conflicts++;const d=Math.max(Math.abs(p.s-a.nodo),Math.abs(q.s-b.nodo));worst=Math.max(worst,d);
      for(const row of rows){if(d>row.r)row.fuera++;else row.ambosDentro++;}
    }
  }
  return {pairs,conflicts,worst,rows,n:[aa.length,bb.length]};
}
export function ensayarBerrio(ss){
  const ts=ss.flatMap(s=>s.tramos).filter(t=>['v2juzb83ly','v2jzzkt20r'].includes(t.id));
  const t1=ts.find(t=>t.id==='v2juzb83ly'),t2=ts.find(t=>t.id==='v2jzzkt20r');
  if(!t1||!t2||t2.hasta!==t1.desde)throw Error('Tramos de Berrío no conectados');
  const tri=ts.flatMap(t=>triangulosCinta(t.puntos,t.calzada_m));
  function spl(t,dir){
    const g=prepararTrayectoriaVial(t.puntos),one=t.id===t1.id;
    const c={trayectoria:g,largo:g.largo,sentido:dir,offset_m:-dir*t.calzada_m/4*(one&&dir===1?.9:1),transicion_m:Math.min(10,g.largo*.2),y0:0,y1:0,nivel:0};
    return splineCarril(c,one?(dir===1?8:10):12,one?{centro:g.largo/2,radio:dir===1?6:20,amp:dir===1?.25:-.5}:null);
  }
  const resultados=[],seleccion=[];
  for(const dir of [1,-1]){
    const a=spl(dir===1?t2:t1,dir),b=spl(dir===1?t1:t2,dir),rows=[];
    for(const cutA of [2,3,4,5,6,7,8,9,10,12])for(const cutB of [2,3,4,5,6,7,8,9,10,12])rows.push({cutA,cutB,...evaluarUnion(construirUnion(a,b,cutA,cutB),tri)});
    const cut=dir===1?10:2,g=construirUnion(a,b,cut,cut);seleccion.push(g);
    resultados.push({dir,total:rows.length,favorables:rows.filter(x=>!x.fuera&&!x.retroceso&&x.max<=35).length,seleccion:{cutA:cut,cutB:cut,...evaluarUnion(g,tri,.05)}});
  }
  return {resultados,conflictos:medirConflictos(...seleccion)};
}
function ejecutar(){
  const base=fileURLToPath(new URL('../mundo/valle/ciudad/',import.meta.url));
  const ss=['V57_102','V57_103'].map(id=>decodificar(JSON.parse(fs.readFileSync(path.join(base,id+'.json'),'utf8'))));
  console.log(JSON.stringify(ensayarBerrio(ss),null,2));
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))ejecutar();
