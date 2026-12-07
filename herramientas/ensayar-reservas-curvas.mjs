#!/usr/bin/env node
/* Ensayo aislado de arbitraje de un nodo. No es controlador de producción:
 * avance a velocidad fija con detención instantánea, sin dinámica física. */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {decodificar} from '../comun/sector-formato.js';
import {prepararTrayectoriaVial} from '../motor/src/fisica/trayectoria-vial.js';
import {splineCarril,solapaHuella} from './ensayar-separacion-curvas.mjs';
import {construirUnion,seguirUnion} from './ensayar-conectores-curvas.mjs';

export function tablaRuta(g){
  if(g.nodo<25||g.largo-g.nodo<25)throw RangeError('Ruta demasiado corta');
  const p=seguirUnion(g,.05).poses,arc=[0];
  for(let i=1;i<p.length;i++){
    const d=Math.hypot(p[i].x-p[i-1].x,p[i].z-p[i-1].z);
    if(!(d>0))throw RangeError('Arco degenerado');
    arc.push(arc.at(-1)+d);
  }
  const buscar=(arr,v)=>{
    if(!Number.isFinite(v)||v<arr[0]||v>arr.at(-1))throw RangeError('Fuera de tabla');
    let lo=0,hi=arr.length-1;
    while(hi-lo>1){const m=(hi+lo)>>1;if(arr[m]<=v)lo=m;else hi=m;}
    return [lo,(v-arr[lo])/(arr[hi]-arr[lo])];
  };
  const stations=p.map(q=>q.s);
  const arco=s=>{const [i,u]=buscar(stations,s);return arc[i]+u*(arc[i+1]-arc[i]);};
  const pose=d=>{
    const [i,u]=buscar(arc,d),a=p[i],b=p[i+1],dr=Math.atan2(Math.sin(b.rumbo-a.rumbo),Math.cos(b.rumbo-a.rumbo));
    return {x:a.x+u*(b.x-a.x),z:a.z+u*(b.z-a.z),rumbo:a.rumbo+u*dr};
  };
  // Zona conflictiva de ±10 m en estación original y 2,5 m adicionales
  // de arco a cada lado para el centro del vehículo. No es certificado.
  let giroPorMetro=0;
  for(let i=1;i<p.length;i++)giroPorMetro=Math.max(giroPorMetro,Math.abs(Math.atan2(Math.sin(p[i].rumbo-p[i-1].rumbo),Math.cos(p[i].rumbo-p[i-1].rumbo)))/(arc[i]-arc[i-1]));
  return {giroPorMetro,inicio:arco(12),fin:arco(g.largo-12),entrada:arco(g.nodo-10)-2.5,salida:arco(g.nodo+10)+2.5,pose};
}
export function simular(rutas,{dt=.1,n=8,intervalo=1,bloqueos=[],maxT=600}={}){
  if(rutas.length!==2||!rutas.every(r=>[r.inicio,r.entrada,r.salida,r.fin].every(Number.isFinite)&&r.inicio<r.entrada&&r.entrada<r.salida&&r.salida<r.fin&&typeof r.pose==='function')||
    !Number.isFinite(dt)||dt<=0||dt>.1||!Number.isInteger(n)||n<1||n>100||!Number.isFinite(intervalo)||intervalo<0||!Number.isFinite(maxT)||maxT<=0||maxT/dt>100000||
    !bloqueos.every(b=>Array.isArray(b)&&b.length===2&&b.every(Number.isFinite)&&b[0]>=0&&b[1]>b[0]))throw RangeError('Escenario inválido');
  const activos=[],pendientes=Array.from({length:n*2},(_,i)=>({id:i,dir:i%2,arr:Math.floor(i/2)*intervalo})),orden=[],terminados=[];
  let owner=null,tick=0,maxEspera=0,conflictos=0,intrusos=0,retencion=0,maxOcup=0,ultimo=0;
  const gap=6.4,eps=1e-7,vel=4;
  for(;tick*dt<maxT&&(pendientes.length||activos.length);tick++){
    const t=tick*dt,blocked=bloqueos.some(([a,b])=>t>=a&&t<b);
    for(const dir of [0,1]){
      const idx=pendientes.findIndex(p=>p.dir===dir&&p.arr<=t+eps);
      if(idx>=0&&activos.every(p=>p.dir!==dir||p.d>=rutas[dir].inicio+gap-eps)){
        const p=pendientes.splice(idx,1)[0];activos.push({...p,d:rutas[dir].inicio,llegada:null,grant:null});
      }
    }
    if(owner!==null){
      const p=activos.find(p=>p.id===owner);
      if(!p)throw Error('Reserva huérfana');
      if(p.d>=rutas[p.dir].salida-eps)owner=null;
    }
    if(owner===null&&!blocked){
      const elig=activos.filter(p=>p.llegada!==null&&p.grant===null&&activos.every(q=>q.dir!==p.dir||q.d<=p.d||q.d>=rutas[p.dir].salida+gap-eps)).sort((a,b)=>a.llegada-b.llegada||a.id-b.id);
      if(elig.length){const p=elig[0];owner=p.id;p.grant=t;orden.push(p.id);maxEspera=Math.max(maxEspera,t-p.llegada);}
    }
    for(const dir of [0,1]){
      const route=rutas[dir],list=activos.filter(p=>p.dir===dir).sort((a,b)=>b.d-a.d);let front=Infinity;
      for(const p of list){
        let cap=Math.min(route.fin,front-gap);
        if(p.grant===null)cap=Math.min(cap,route.entrada);
        if(blocked&&p.id===owner&&p.d<route.salida-eps){cap=Math.min(cap,p.d);retencion++;}
        p.d=Math.max(p.d,Math.min(p.d+vel*dt,cap));front=p.d;
        if(p.grant===null&&p.llegada===null&&p.d>=route.entrada-eps)p.llegada=t+dt;
      }
    }
    const inZone=activos.filter(p=>p.d>rutas[p.dir].entrada+eps&&p.d<rutas[p.dir].salida-eps);
    maxOcup=Math.max(maxOcup,inZone.length);
    intrusos+=inZone.filter(p=>p.id!==owner).length;
    for(let i=0;i<activos.length;i++)for(let j=i+1;j<activos.length;j++){
      const a=activos[i],b=activos[j],p=rutas[a.dir].pose(a.d),q=rutas[b.dir].pose(b.d);
      if(Math.hypot(p.x-q.x,p.z-q.z)<=5.5&&solapaHuella(p,q,.3))conflictos++;
    }
    for(let i=activos.length-1;i>=0;i--){
      const p=activos[i];
      if(p.d>=rutas[p.dir].fin-eps){
        if(owner===p.id)throw Error('Salida con reserva');
        terminados.push(p.id);activos.splice(i,1);ultimo=t+dt;
      }
    }
  }
  return {dt,n,terminados:terminados.length,pendientes:pendientes.length,activos:activos.length,orden,conflictos,intrusos,maxOcup,maxEspera,retencion,tiempo:ultimo};
}
// Límite de velocidad del próximo paso que deja distancia suficiente
// para frenar incluso si el líder queda inmóvil. Si se detiene antes de
// terminar dt, se integra solo hasta la parada (no durante todo dt).
export function avanzarFrenado(d,v,cap,dt,vmax=4,ac=2.2,fr=4){
  if(![d,v,cap,dt,vmax,ac,fr].every(Number.isFinite)||v<0||dt<=0||vmax<0||ac<=0||fr<=0)throw RangeError('Paso inválido');
  const dist=Math.max(0,cap-d),stop=v*v/(2*fr);
  const upper=Math.max(0,(-fr*dt+Math.sqrt(Math.max(0,(fr*dt)**2+8*fr*dist-4*fr*v*dt)))/2);
  const target=Math.min(vmax,v+ac*dt,upper),next=Math.max(0,v-fr*dt,target);
  const moved=next===0&&v<fr*dt?stop:(v+next)*dt/2;
  return {d:d+moved,v:next,exceso:Math.max(0,moved-dist)};
}
// Certificado conservador de separación sobre la tabla interpolada.
// Cada centro recorre a lo sumo media longitud del intervalo desde su
// punto medio; el rumbo tiene cota de Lipschitz giroPorMetro. La suma
// de desplazamiento y radio*variación angular acota cada punto de huella.
// Se prueban todas las combinaciones de estaciones, no solo simultáneas.
// 0=separado; 1=solape en una pareja de poses; 2=no resuelto.
export function barridoReserva(ra,a0,a1,rb,b0,b1,depth=0){
  if(![a0,a1,b0,b1,ra.giroPorMetro,rb.giroPorMetro].every(Number.isFinite)||
     a1<a0||b1<b0||ra.giroPorMetro<0||rb.giroPorMetro<0)throw RangeError('Intervalo inválido');
  const am=(a0+a1)/2,bm=(b0+b1)/2,p=ra.pose(am),q=rb.pose(bm);
  const A=(a1-a0)/2,B=(b1-b0)/2,R=Math.hypot(2.35,1.1);
  const ea=A*(1+R*ra.giroPorMetro),eb=B*(1+R*rb.giroPorMetro);
  if(Math.hypot(p.x-q.x,p.z-q.z)>2*R+A+B+1e-8)return 0;
  if(!solapaHuella(p,q,.3+2*Math.max(ea,eb)))return 0;
  if(solapaHuella(p,q,.3))return 1;
  if(depth>=6||Math.max(A,B)<.001)return 2;
  const as=A>0?[[a0,am],[am,a1]]:[[a0,a1]],bs=B>0?[[b0,bm],[bm,b1]]:[[b0,b1]];
  let uncertain=0;
  for(const [x,y] of as)for(const [u,v] of bs){
    const z=barridoReserva(ra,x,y,rb,u,v,depth+1);
    if(z===1)return 1;uncertain=Math.max(uncertain,z);
  }
  return uncertain;
}
export function simFisica(rutas,{dt=.1,n=8,intervalo=1,bloqueos=[],maxT=600,barrido=false}={}){
  if(rutas.length!==2||!rutas.every(r=>[r.inicio,r.entrada,r.salida,r.fin].every(Number.isFinite)&&r.inicio<r.entrada&&r.entrada<r.salida&&r.salida<r.fin&&typeof r.pose==='function')||
    !Number.isFinite(dt)||dt<=0||dt>.1||!Number.isInteger(n)||n<1||n>100||!Number.isFinite(intervalo)||intervalo<0||!Number.isFinite(maxT)||maxT<=0||maxT/dt>100000||
    !bloqueos.every(b=>Array.isArray(b)&&b.length===2&&b.every(Number.isFinite)&&b[0]>=0&&b[1]>b[0]))throw RangeError('Escenario inválido');
  const activos=[],pendientes=Array.from({length:n*2},(_,i)=>({id:i,dir:i%2,arr:Math.floor(i/2)*intervalo})),orden=[],terminados=[];
  let owner=null,tick=0,maxEspera=0,conflictos=0,intrusos=0,retencion=0,maxOcup=0,ultimo=0,excesos=0,maxA=0,maxF=0,minGap=Infinity,barridos=0,inciertos=0,positivos=0;
  const gap=6.4,eps=1e-6;
  for(;tick*dt<maxT&&(pendientes.length||activos.length);tick++){
    const t=tick*dt,blocked=bloqueos.some(([a,b])=>t>=a&&t<b);
    for(const dir of [0,1]){
      const idx=pendientes.findIndex(p=>p.dir===dir&&p.arr<=t+eps);
      if(idx>=0&&activos.every(p=>p.dir!==dir||p.d>=rutas[dir].inicio+gap-eps)){
        const p=pendientes.splice(idx,1)[0];activos.push({...p,d:rutas[dir].inicio,v:0,llegada:null,grant:null});
      }
    }
    if(owner!==null){
      const p=activos.find(p=>p.id===owner);
      if(!p)throw Error('Reserva huérfana');
      if(p.d>=rutas[p.dir].salida-eps)owner=null;
    }
    if(owner===null&&!blocked){
      const elig=activos.filter(p=>p.llegada!==null&&p.grant===null&&activos.every(q=>q.dir!==p.dir||q.d<=p.d||q.d>=rutas[p.dir].salida+gap-eps)).sort((a,b)=>a.llegada-b.llegada||a.id-b.id);
      if(elig.length){const p=elig[0];owner=p.id;p.grant=t;orden.push(p.id);maxEspera=Math.max(maxEspera,t-p.llegada);}
    }
    for(const dir of [0,1]){
      const route=rutas[dir],list=activos.filter(p=>p.dir===dir).sort((a,b)=>b.d-a.d);let front=Infinity;
      for(const p of list){
        const before=p.d;p.antes=before;let cap=Math.min(route.fin,front-gap);
        if(p.grant===null)cap=Math.min(cap,route.entrada);
        const braking=blocked&&p.id===owner&&p.d<route.salida-eps;
        if(braking)retencion++;
        const old=p.v,step=avanzarFrenado(p.d,p.v,cap,dt,braking?0:4);
        if(step.exceso>eps)excesos++;
        p.d=step.d;p.v=step.v;maxA=Math.max(maxA,(p.v-old)/dt);maxF=Math.max(maxF,(old-p.v)/dt);
        if(Number.isFinite(front))minGap=Math.min(minGap,front-p.d);
        front=before;
        if(p.grant===null&&p.llegada===null&&p.d>=route.entrada-eps&&p.v<eps)p.llegada=t+dt;
      }
    }
    const inZone=activos.filter(p=>p.d>rutas[p.dir].entrada+eps&&p.d<rutas[p.dir].salida-eps);
    maxOcup=Math.max(maxOcup,inZone.length);
    intrusos+=inZone.filter(p=>p.id!==owner).length;
    for(let i=0;i<activos.length;i++)for(let j=i+1;j<activos.length;j++){
      const a=activos[i],b=activos[j],p=rutas[a.dir].pose(Math.min(a.d,rutas[a.dir].fin)),q=rutas[b.dir].pose(Math.min(b.d,rutas[b.dir].fin));
      if(Math.hypot(p.x-q.x,p.z-q.z)<=5.5&&solapaHuella(p,q,.3))conflictos++;
      if(barrido){
        const v=barridoReserva(rutas[a.dir],a.antes,a.d,rutas[b.dir],b.antes,b.d);
        barridos++;if(v===1)positivos++;if(v===2)inciertos++;
      }
    }
    for(let i=activos.length-1;i>=0;i--){
      const p=activos[i];
      if(p.d>=rutas[p.dir].fin-eps&&p.v<eps){
        if(owner===p.id)throw Error('Salida con reserva');
        terminados.push(p.id);activos.splice(i,1);ultimo=t+dt;
      }
    }
  }
  return {dt,n,terminados:terminados.length,pendientes:pendientes.length,activos:activos.length,orden,conflictos,intrusos,maxOcup,maxEspera,retencion,tiempo:ultimo,excesos,maxA,maxF,minGap:Number.isFinite(minGap)?minGap:null,barridos,positivos,inciertos};
}
export function rutasBerrio(ss){
  const ts=ss.flatMap(s=>s.tramos),t1=ts.find(t=>t.id==='v2juzb83ly'),t2=ts.find(t=>t.id==='v2jzzkt20r');
  if(!t1||!t2||t2.hasta!==t1.desde)throw Error('Tramos no conectados');
  function spl(t,dir){
    const g=prepararTrayectoriaVial(t.puntos),one=t.id===t1.id,c={trayectoria:g,largo:g.largo,sentido:dir,offset_m:-dir*t.calzada_m/4*(one&&dir===1?.9:1),transicion_m:Math.min(10,g.largo*.2),y0:0,y1:0,nivel:0};
    return splineCarril(c,one?(dir===1?8:10):12,one?{centro:g.largo/2,radio:dir===1?6:20,amp:dir===1?.25:-.5}:null);
  }
  return [construirUnion(spl(t2,1),spl(t1,1),10,10),construirUnion(spl(t1,-1),spl(t2,-1),2,2)].map(tablaRuta);
}
function ejecutar(){
  const base=fileURLToPath(new URL('../mundo/valle/ciudad/',import.meta.url));
  const ss=['V57_102','V57_103'].map(id=>decodificar(JSON.parse(fs.readFileSync(path.join(base,id+'.json'),'utf8'))));
  const rutas=rutasBerrio(ss),bloqueos=[[0,12],[20,32],[65,78]];
  const args=process.argv.slice(2);
  if(args.length>1||args.length&&!['--fisica','--barrido'].includes(args[0]))throw RangeError('Uso: --fisica o --barrido opcional');
  const ensayo=args.length?simFisica:simular;
  const rows=[{dt:.1,n:8},{dt:.05,n:8},{dt:.1,n:12,bloqueos},{dt:.05,n:12,bloqueos},{dt:.1,n:4,bloqueos:[[0,600]],maxT:120}].map(c=>ensayo(rutas,{...c,barrido:args[0]==='--barrido'}));
  console.log(JSON.stringify({rutas:rutas.map(({pose,...r})=>r),rows},null,2));
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))ejecutar();
