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
// Spline cúbico sujeto a derivadas unilaterales estimadas en extremos.
// Resuelve el sistema tridiagonal de segundas derivadas para x,z.
// C2 en la estación, salvo posibles singularidades de la curva geométrica
// si se anula la primera derivada: esas configuraciones se descartan.
export function splineCarril(c,paso,local=null){
  if(!Number.isFinite(paso)||paso<=0||!Number.isFinite(c.largo)||c.largo<=0||Math.ceil(c.largo/paso)>50000)throw RangeError('Spline inválido');
  if(local&&(![local.centro,local.radio,local.amp].every(Number.isFinite)||local.radio<=0||local.centro<0||local.centro>c.largo||Math.abs(local.amp)>1))throw RangeError('Ajuste local inválido');
  const n=Math.max(2,Math.ceil(c.largo/paso)),h=c.largo/n,p=Array.from({length:n+1},(_,i)=>{
    const s=Math.min(c.largo,i*h),q=muestraVial(c,s);
    if(!local||i===0||i===n)return q;
    const u=(s-local.centro)/local.radio,amp=Math.abs(u)<1?local.amp*(1-u*u)**2:0;
    return {...q,x:q.x+Math.cos(q.rumbo)*amp,z:q.z-Math.sin(q.rumbo)*amp};
  });
  const eps=Math.min(.001,h/10),p0=muestraVial(c,eps),pn=muestraVial(c,c.largo-eps);
  const solve=key=>{
    const y=p.map(q=>q[key]),a=Array(n+1).fill(1),b=Array(n+1).fill(4),d=Array(n+1).fill(1),v=Array(n+1).fill(0);
    a[0]=0;b[0]=2;b[n]=2;d[n]=0;
    v[0]=6*((y[1]-y[0])/h-(p0[key]-y[0])/eps)/h;
    v[n]=6*((y[n]-pn[key])/eps-(y[n]-y[n-1])/h)/h;
    for(let i=1;i<n;i++)v[i]=6*(y[i+1]-2*y[i]+y[i-1])/(h*h);
    for(let i=1;i<=n;i++){const f=a[i]/b[i-1];b[i]-=f*d[i-1];v[i]-=f*v[i-1];}
    const m=Array(n+1);m[n]=v[n]/b[n];for(let i=n-1;i>=0;i--)m[i]=(v[i]-d[i]*m[i+1])/b[i];
    return {y,m};
  };
  return {n,h,largo:c.largo,x:solve('x'),z:solve('z')};
}
export function muestraSpline(g,s){
  if(!Number.isFinite(s)||s<0||s>g.largo)throw RangeError('Estación inválida');
  const i=Math.min(g.n-1,Math.floor(s/g.h)),u=(s-i*g.h)/g.h,v=1-u,h=g.h;
  const calc=({y,m})=>({p:v*y[i]+u*y[i+1]+((v*v*v-v)*m[i]+(u*u*u-u)*m[i+1])*h*h/6,d:(y[i+1]-y[i])/h+((-3*v*v+1)*m[i]+(3*u*u-1)*m[i+1])*h/6,dd:v*m[i]+u*m[i+1]});
  const x=calc(g.x),z=calc(g.z),speed=Math.hypot(x.d,z.d),k=speed>1e-12?Math.abs(x.d*z.dd-z.d*x.dd)/speed**3:Infinity;
  return {x:x.p,z:z.p,rumbo:Math.atan2(x.d,z.d),k,speed,dx:x.d,dz:z.d,ddx:x.dd,ddz:z.dd};
}
export function evaluarSpline(t,step,a,b,delta=.25){
  const g=prepararTrayectoriaVial(t.puntos),tri=triangulosCinta(t.puntos,t.calzada_m),tr=Math.min(10,g.largo*.2);
  if(g.largo<35||![step,a,b,delta].every(v=>Number.isFinite(v)&&v>0)||Math.ceil(g.largo/delta)>50000)throw RangeError('Ensayo spline inválido');
  const preparar=(sentido,factor)=>{
    const c={trayectoria:g,largo:g.largo,sentido,offset_m:-sentido*t.calzada_m/4*factor,transicion_m:tr,y0:0,y1:0,nivel:0},sp=splineCarril(c,step);
    const n=Math.ceil(g.largo/delta),poses=[],all=[];
    for(let i=0;i<=n;i++){const s=g.largo*i/n,u=sentido===1?s:g.largo-s,q=muestraSpline(sp,s);all.push(q);if(u>=2.5&&u<=g.largo-2.5)poses.push([u,q]);}
    // Los nudos también se evalúan. Los recuentos incluyen las repeticiones
    // si una estación uniforme coincide exactamente con un nudo.
    for(let i=1;i<sp.n;i++){const s=i*sp.h,u=sentido===1?s:g.largo-s,q=muestraSpline(sp,s);all.push(q);if(u>=2.5&&u<=g.largo-2.5)poses.push([u,q]);}
    let k=0,minSpeed=Infinity;
    for(const q of all){k=Math.max(k,q.k);minSpeed=Math.min(minSpeed,q.speed);}
    return {n:poses.length,k,minSpeed,fuera:poses.filter(([,q])=>huellaFueraCinta(q,tri)).length,poses:poses.filter(([u])=>u>=tr&&u<=g.largo-tr).map(([,q])=>q)};
  };
  const p=preparar(1,a),q=preparar(-1,b);let solapes=0,reserva=0,pares=0;
  for(const x of p.poses)for(const y of q.poses){if(Math.hypot(x.x-y.x,x.z-y.z)>5.5)continue;pares++;if(solapaHuella(x,y))solapes++;if(solapaHuella(x,y,.3))reserva++;}
  return {step,a,b,n:p.n+q.n,fuera:p.fuera+q.fuera,solapes,reserva,pares,k:Math.max(p.k,q.k),minSpeed:Math.min(p.minSpeed,q.minSpeed)};
}
// Proxy de dirección de bicicleta cinemática si k se interpretara como
// curvatura del eje trasero. Nuestro spline sigue el centro del actor:
// no es un cálculo exacto de Ackermann ni un controlador físico.
export function giroProxy(k,batalla=2.6){
  if(!(k>=0)||!Number.isFinite(batalla)||batalla<=0)throw RangeError('Giro inválido');
  return Math.atan(batalla*k)*180/Math.PI;
}
export function evaluarGiro(t,step,delta=.05,{batalla=2.6,limite=35}={}){
  if(!Number.isFinite(delta)||delta<=0||!Number.isFinite(limite)||limite<=0||limite>=90)throw RangeError('Muestreo o límite inválidos');
  const g=prepararTrayectoriaVial(t.puntos),tr=Math.min(10,g.largo*.2),out=[];
  if(g.largo<35||Math.ceil(g.largo/delta)>50000)throw RangeError('Tramo o muestreo inválido');
  for(const sentido of [1,-1]){
    const c={trayectoria:g,largo:g.largo,sentido,offset_m:-sentido*t.calzada_m/4,transicion_m:tr,y0:0,y1:0,nivel:0},sp=splineCarril(c,step);
    const n=Math.ceil(g.largo/delta),ds=new Set(Array.from({length:n+1},(_,i)=>g.largo*i/n));
    for(let i=1;i<sp.n;i++)ds.add(i*sp.h);
    let max=0,sMax=0,interior=0,transicion=0,total=0,arco=0,arcoSobreLimite=0,prev=null;
    for(const s of [...ds].sort((a,b)=>a-b)){
      const q=muestraSpline(sp,s),ang=giroProxy(q.k,batalla);
      if(ang>max){max=ang;sMax=s;}
      const dentro=s>=tr&&s<=g.largo-tr;
      if(ang>limite){if(dentro)interior++;else transicion++;}
      total++;
      if(prev){const d=Math.hypot(q.x-prev.x,q.z-prev.z);arco+=d;if(ang>limite||prev.ang>limite)arcoSobreLimite+=d;}
      prev={...q,ang};
    }
    out.push({sentido,max,sMax,zona:sMax>=tr&&sMax<=g.largo-tr?'interior':'transicion',interior,transicion,total,arco,arcoSobreLimite});
  }
  return out;
}
// Bicicleta cinemática ideal sin deslizamiento trasero, centro prescrito.
// El centro está a media batalla del eje trasero. Se integra el rumbo
// respecto a la estación del spline por RK4. No es el controlador real.
export function seguirCentro(sp,delta=.1,batalla=2.6){
  if(![sp.largo,delta,batalla].every(v=>Number.isFinite(v)&&v>0)||Math.ceil(sp.largo/delta)>50000)throw RangeError('Seguimiento inválido');
  const n=Math.ceil(sp.largo/delta),h=sp.largo/n,a=batalla/2,poses=[];
  let theta=muestraSpline(sp,0).rumbo,max=0,retroceso=0;
  const f=(s,t)=>{const q=muestraSpline(sp,Math.min(sp.largo,Math.max(0,s)));return q.speed*Math.sin(q.rumbo-t)/a;};
  for(let i=0;i<=n;i++){
    const s=sp.largo*i/n,q=muestraSpline(sp,s),beta=Math.atan2(Math.sin(q.rumbo-theta),Math.cos(q.rumbo-theta));
    const ang=Math.abs(Math.atan2(batalla*Math.sin(beta),a*Math.cos(beta)))*180/Math.PI;
    max=Math.max(max,ang);if(Math.cos(beta)<=0||q.speed<.1)retroceso++;
    poses.push({s,x:q.x,z:q.z,rumbo:theta,ang,beta});
    if(i<n){
      const k1=f(s,theta),k2=f(s+h/2,theta+h*k1/2),k3=f(s+h/2,theta+h*k2/2),k4=f(s+h,theta+h*k3);
      theta+=h*(k1+2*k2+2*k3+k4)/6;
    }
  }
  return {poses,max,retroceso,final:Math.abs(poses.at(-1).beta)*180/Math.PI};
}
export function evaluarCentro(t,step,a,b,delta=.1,limite=35){
  const g=prepararTrayectoriaVial(t.puntos),tri=triangulosCinta(t.puntos,t.calzada_m),tr=Math.min(10,g.largo*.2);
  if(g.largo<35||![a,b,limite].every(v=>Number.isFinite(v)&&v>0)||limite>=90)throw RangeError('Ensayo de centro inválido');
  const preparar=(sentido,factor)=>{
    const c={trayectoria:g,largo:g.largo,sentido,offset_m:-sentido*t.calzada_m/4*factor,transicion_m:tr,y0:0,y1:0,nivel:0},sp=splineCarril(c,step);
    const r=seguirCentro(sp,delta);let fuera=0;
    for(const q of r.poses)if(q.s>=2.5&&q.s<=g.largo-2.5&&huellaFueraCinta(q,tri))fuera++;
    return {...r,fuera,interior:r.poses.filter(q=>q.s>=tr&&q.s<=g.largo-tr)};
  };
  const p=preparar(1,a),q=preparar(-1,b);let solapes=0,reserva=0,pares=0;
  const evaluado=p.fuera+q.fuera===0&&Math.max(p.max,q.max)<=limite&&!p.retroceso&&!q.retroceso;
  if(evaluado){
    for(const x of p.interior)for(const y of q.interior){
      if(Math.hypot(x.x-y.x,x.z-y.z)>5.5)continue;
      pares++;if(solapaHuella(x,y))solapes++;if(solapaHuella(x,y,.3))reserva++;
    }
  }
  return {step,a,b,fuera:p.fuera+q.fuera,max:Math.max(p.max,q.max),final:Math.max(p.final,q.final),retroceso:p.retroceso+q.retroceso,solapes:evaluado?solapes:null,reserva:evaluado?reserva:null,pares,evaluado};
}
// Índice espacial de poses interiores. Celdas de 5,5 m: todo par
// dentro del radio de prefiltro pertenece a la misma celda o a una vecina.
export function paresLocales(a,b){
  let pares=0;const bins=new Map(),key=(x,z)=>x+','+z;
  for(const q of b){
    const k=key(Math.floor(q.x/5.5),Math.floor(q.z/5.5));
    if(!bins.has(k))bins.set(k,[]);bins.get(k).push(q);
  }
  for(const p of a){
    const x=Math.floor(p.x/5.5),z=Math.floor(p.z/5.5);
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const q of bins.get(key(x+i,z+j))||[]){
      if(Math.hypot(p.x-q.x,p.z-q.z)>5.5)continue;
      pares++;if(solapaHuella(p,q,.3))return {ok:false,pares};
    }
  }
  return {ok:pares>0,pares};
}
export function prepararLocal(t,sentido,config,delta=.25){
  const g=prepararTrayectoriaVial(t.puntos),tri=triangulosCinta(t.puntos,t.calzada_m),tr=Math.min(10,g.largo*.2);
  const {step,factor,local}=config;
  if(![1,-1].includes(sentido)||!Number.isFinite(factor)||factor<=0||g.largo<35)throw RangeError('Carril inválido');
  const c={trayectoria:g,largo:g.largo,sentido,offset_m:-sentido*t.calzada_m/4*factor,transicion_m:tr,y0:0,y1:0,nivel:0};
  const sp=splineCarril(c,step,local),r=seguirCentro(sp,delta);
  return {step,factor,local,max:r.max,fuera:r.poses.filter(q=>q.s>=2.5&&q.s<=g.largo-2.5&&huellaFueraCinta(q,tri)).length,retroceso:r.retroceso,final:r.final,interior:r.poses.filter(q=>q.s>=tr&&q.s<=g.largo-tr)};
}
const aptoLocal=q=>!q.fuera&&!q.retroceso&&q.max<=35;
const resumenLocal=({interior,...q})=>q;
export function buscarLocales(t,centros){
  const dirs=[];
  for(const sentido of [1,-1]){
    const centro=centros[sentido===1?0:1],good=[];let total=0;
    for(const step of [4,5,6,7,8,9,10,12,14])for(const factor of [.9,1,1.1])for(const amp of [-1,-.75,-.5,-.25,0,.25,.5,.75,1])for(const radio of [6,12,20]){
      if(!amp&&radio!==6)continue;
      total++;
      const q=prepararLocal(t,sentido,{step,factor,local:{centro,radio,amp}},.25);
      if(aptoLocal(q))good.push(q);
    }
    good.sort((a,b)=>b.local.amp-a.local.amp||b.factor-a.factor||a.max-b.max);
    dirs.push({good,total});
  }
  let tried=0,passed=0,dense=0,found=null;
  outer:for(const a of dirs[0].good)for(const b of dirs[1].good){
    tried++;if(!paresLocales(a.interior,b.interior).ok)continue;passed++;
    const p=prepararLocal(t,1,a,.05),q=prepararLocal(t,-1,b,.05);dense++;
    if(!aptoLocal(p)||!aptoLocal(q))continue;
    const pair=paresLocales(p.interior,q.interior);if(!pair.ok)continue;
    found={p:resumenLocal(p),q:resumenLocal(q),pares:pair.pares};break outer;
  }
  return {total:dirs.map(x=>x.total),good:dirs.map(x=>x.good.length),maxPairs:dirs[0].good.length*dirs[1].good.length,tried,passed,dense,found};
}
function ejecutar(){
  const args=process.argv.slice(2);
  if(args.length&&(args.length!==1||!['--independientes','--suavizado','--verificar-suavizado','--dinamica','--spline','--verificar-spline','--giro','--centro','--verificar-centro','--locales'].includes(args[0])))throw Error('Uso: node herramientas/ensayar-separacion-curvas.mjs [--independientes|--suavizado|--verificar-suavizado|--dinamica|--spline|--verificar-spline|--giro|--centro|--verificar-centro|--locales]');
  const targets=[['V57_102','v2juzb83ly'],['V57_103','v2jzzkt20r'],['V71_62','v35xs8fe78'],['V72_61','v37cyc60y1']];
  const base=fileURLToPath(new URL('../mundo/valle/ciudad/',import.meta.url));
  for(const [sector,id] of targets){
    const s=decodificar(JSON.parse(fs.readFileSync(path.join(base,sector+'.json'),'utf8')));
    const t=s.tramos.find(t=>t.id===id);
    if(!t)throw Error('Tramo no disponible: '+id);
    if(args[0]==='--locales'){
      if(!['v2juzb83ly','v35xs8fe78'].includes(id))continue;
      const mitad=prepararTrayectoriaVial(t.puntos).largo/2;
      console.log(JSON.stringify({sector,id,...buscarLocales(t,id==='v2juzb83ly'?[mitad,mitad]:[101,65])}));continue;
    }
    if(args[0]==='--centro'||args[0]==='--verificar-centro'){
      const rows=[];
      if(args[0]==='--verificar-centro'){
        const config=({v2juzb83ly:[5,1,1],v2jzzkt20r:[12,1,1],v35xs8fe78:[6,1,1],v37cyc60y1:[10,1,1]})[id];
        rows.push(evaluarCentro(t,...config,.05));
      }else{
        for(const paso of [3,4,5,6,7,8,9,10,12,14,16])for(const [a,b] of [[1,1],[.9,1],[1,.9],[1.1,1],[1,1.1],[1.1,1.1]])rows.push(evaluarCentro(t,paso,a,b,.25));
      }
      console.log(JSON.stringify({sector,id,rows}));continue;
    }
    if(args[0]==='--giro'){
      const paso=({v2juzb83ly:5,v2jzzkt20r:8,v35xs8fe78:6,v37cyc60y1:10})[id];
      console.log(JSON.stringify({sector,id,paso,batalla:2.6,limite:35,rows:evaluarGiro(t,paso)}));continue;
    }
    if(args[0]==='--spline'||args[0]==='--verificar-spline'){
      const rows=[];
      if(args[0]==='--verificar-spline'){
        const paso=({v2juzb83ly:5,v2jzzkt20r:8,v35xs8fe78:6,v37cyc60y1:10})[id];
        rows.push(evaluarSpline(t,paso,1,1,.05));
      }else{
        for(const paso of [.5,1,2,3,4,5,6,8,10])for(const [a,b] of [[1,1],[1.1,1],[1.2,1],[1,1.1],[1,1.2],[1.1,1.1]])rows.push(evaluarSpline(t,paso,a,b));
      }
      console.log(JSON.stringify({sector,id,rows}));continue;
    }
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
