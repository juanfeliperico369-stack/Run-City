#!/usr/bin/env node
/* Diagnóstico de una superficie hipotética: no modifica mundo ni motor. */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {decodificar} from '../comun/sector-formato.js';
const cruz=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
const eps=1e-8;
const enSegmento=(p,a,b)=>Math.abs(cruz(a,b,p))<=eps&&p[0]>=Math.min(a[0],b[0])-eps&&p[0]<=Math.max(a[0],b[0])+eps&&p[1]>=Math.min(a[1],b[1])-eps&&p[1]<=Math.max(a[1],b[1])+eps;
function dentro(p,poly){
  let v=false;
  for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length];
    if(enSegmento(p,a,b))return true;
    if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])v=!v;
  }return v;
}
function inter(a,b,c,d){
  return enSegmento(a,c,d)||enSegmento(b,c,d)||enSegmento(c,a,b)||enSegmento(d,a,b)||
    (cruz(a,b,c)*cruz(a,b,d)<0&&cruz(c,d,a)*cruz(c,d,b)<0);
}
export function intersectan(a,b){
  if(![a,b].every(p=>Array.isArray(p)&&p.length>=3&&p.every(q=>Array.isArray(q)&&q.length===2&&q.every(Number.isFinite))))throw RangeError('Polígono inválido');
  return a.some(q=>dentro(q,b))||b.some(q=>dentro(q,a))||
    a.some((q,i)=>b.some((v,j)=>inter(q,a[(i+1)%a.length],v,b[(j+1)%b.length])));
}
export function rasante(t,nodos,nodo,radio){
  const a=nodos.get(t.desde),b=nodos.get(t.hasta),n=nodos.get(nodo);
  if(!a||!b||!n||![t.pendiente,radio,a.altura_m,b.altura_m,n.altura_m].every(Number.isFinite)||radio<=0||![t.desde,t.hasta].includes(nodo))throw RangeError('Rasante inválida');
  const l=t.puntos.slice(1).reduce((s,q,i)=>s+Math.hypot(q[0]-t.puntos[i][0],q[1]-t.puntos[i][1]),0);
  if(radio>l)throw RangeError('Radio excede tramo');
  const inicio=t.desde===nodo,altura=s=>a.altura_m+t.pendiente*s+.1;
  const yNodo=altura(inicio?0:l),yEstacion=altura(inicio?radio:l-radio),plano=n.altura_m+.112;
  return {id:t.id,largo:l,pendiente:t.pendiente,errorFinal:a.altura_m+t.pendiente*l-b.altura_m,yNodo,yEstacion,deltaNodo:yNodo-plano,deltaEstacion:yEstacion-plano};
}
// Solo nodos de dos vías de igual ancho, casi rectos y a nivel.
// Se construye el triángulo exterior entre tapas planas, no un disco.
export function empalmeMinimo(a,b,nodos,nodo){
  const n=nodos.get(nodo);
  if(!n||a.nivel!==0||b.nivel!==0||a.red!=='vial'||b.red!=='vial'||a.id===b.id||
     !Number.isFinite(a.calzada_m)||a.calzada_m<=0||a.calzada_m!==b.calzada_m)throw RangeError('Vías incompatibles');
  const p=n.posicion,dir=t=>{
    if(![t.desde,t.hasta].includes(nodo)||t.puntos.length<2)throw RangeError('Extremo inválido');
    const start=t.desde===nodo,q=start?t.puntos[0]:t.puntos.at(-1),otro=start?t.puntos[1]:t.puntos.at(-2);
    if(q[0]!==p[0]||q[1]!==p[1])throw RangeError('Extremo no coincide');
    const dx=otro[0]-p[0],dz=otro[1]-p[1],l=Math.hypot(dx,dz);
    if(!(l>0))throw RangeError('Tangente degenerada');
    const y0=nodos.get(t.desde)?.altura_m,L=t.puntos.slice(1).reduce((s,v,i)=>s+Math.hypot(v[0]-t.puntos[i][0],v[1]-t.puntos[i][1]),0);
    if(![y0,L,t.pendiente].every(Number.isFinite))throw RangeError('Alturas inválidas');
    return {u:[dx/l,dz/l],y:y0+t.pendiente*(start?0:L)+.1};
  };
  const A=dir(a),B=dir(b),u=A.u,v=B.u,c=u[0]*v[1]-u[1]*v[0],dot=u[0]*v[0]+u[1]*v[1];
  const desviacion=Math.atan2(Math.abs(c),-dot)*180/Math.PI;
  if(dot>=0||desviacion>15)throw RangeError('No es unión casi recta');
  if(Math.abs(c)<1e-10)return null;
  const k=Math.sign(c),w=a.calzada_m/2;
  const e1=[p[0]+k*u[1]*w,p[1]-k*u[0]*w],e2=[p[0]-k*v[1]*w,p[1]+k*v[0]*w];
  const vertices=[p,e1,e2],alturas=[(A.y+B.y)/2,A.y,B.y];
  return {vertices,alturas,area:Math.abs(cruz(...vertices))/2,abertura:Math.hypot(e1[0]-e2[0],e1[1]-e2[1]),desviacion,desnivelNodo:Math.abs(A.y-B.y)};
}
// Misma triangulación del relieve que Mundo.altura. No se consulta
// la superficie de física ni los objetos generados proceduralmente.
export function alturaRelieve(s,x,z){
  const r=s.relieve,step=s.tamano_m/(r.nx-1),u=(x-s.origen[0])/step,v=(z-s.origen[1])/step;
  const i=Math.max(0,Math.min(r.nx-2,Math.floor(u))),j=Math.max(0,Math.min(r.nz-2,Math.floor(v)));
  const f=Math.min(1,Math.max(0,u-i)),g=Math.min(1,Math.max(0,v-j)),k=j*r.nx+i;
  const [a,b,c,d]=[r.alturas_m[k],r.alturas_m[k+1],r.alturas_m[k+r.nx],r.alturas_m[k+r.nx+1]];
  if(![step,u,v,a,b,c,d].every(Number.isFinite)||step<=0)throw RangeError('Relieve inválido');
  return f+g<=1?a+(b-a)*f+(c-a)*g:d+(c-d)*(1-f)+(b-d)*(1-g);
}
export function evaluarEmpalme(ss,a,b,nodos,nodo){
  const e=empalmeMinimo(a,b,nodos,nodo);
  if(!e)return {estado:'sin_abertura'};
  const objetos=ss.flatMap(s=>s.objetos.filter(o=>o.huella?.length>=3&&intersectan(e.vertices,o.huella)).map(o=>({id:o.id,uso:o.uso,sector:s.id})));
  const terreno=e.vertices.map((p,i)=>{
    const sectores=ss.filter(s=>p.every((v,j)=>v>=s.origen[j]&&v<=s.origen[j]+s.tamano_m));
    if(!sectores.length)throw Error('Vértice sin relieve');
    return {p,y:e.alturas[i],sectores:sectores.map(s=>({id:s.id,altura:alturaRelieve(s,...p),margen:e.alturas[i]-alturaRelieve(s,...p)}))};
  });
  const margenMinimo=Math.min(...terreno.flatMap(v=>v.sectores.map(s=>s.margen)));
  // Los vértices son suficientes para demostrar un contraejemplo,
  // pero no para aprobar cobertura completa de cualquier triángulo.
  return {...e,objetos,terreno,margenMinimo,estado:objetos.length||margenMinimo<0?'requiere_corregir_superficie':'candidato_pendiente'};
}
export function diagnosticar(ss){
  const nodos=new Map(ss.flatMap(s=>s.nodos.map(n=>[n.id,n]))),ts=ss.flatMap(s=>s.tramos);
  const a=ts.find(t=>t.id==='v2juzb83ly'),b=ts.find(t=>t.id==='v2jzzkt20r');
  if(!a||!b||b.hasta!==a.desde)throw Error('Tramos desconectados');
  const n=nodos.get(a.desde);if(!n)throw Error('Nodo ausente');
  const radio=Math.max(a.calzada_m,b.calzada_m)/2+.6,p=n.posicion;
  const poly=Array.from({length:14},(_,i)=>[p[0]+radio*Math.cos(i*2*Math.PI/14),p[1]+radio*Math.sin(i*2*Math.PI/14)]);
  const edificios=ss.flatMap(s=>s.objetos.filter(o=>o.uso==='edificio'&&o.huella?.length>=3&&intersectan(poly,o.huella)).map(o=>({id:o.id,base:o.base_m,altura:o.altura_m,sector:s.id})));
  return {nodo:n.id,radio,empalme:evaluarEmpalme(ss,a,b,nodos,n.id),rasantes:[rasante(a,nodos,n.id,radio),rasante(b,nodos,n.id,radio)],edificios,estado:edificios.length?'descartar_disco_plano':'pendiente_revision_3d'};
}
export function pruebas(){
  const ok=(v,m)=>{if(!v)throw Error(m)};
  const a=[[0,0],[2,0],[2,2],[0,2]],b=[[1,1],[3,1],[3,3],[1,3]];
  ok(intersectan(a,b),'Solape');ok(intersectan(a,[[2,0],[4,0],[4,2],[2,2]]),'Contacto');
  ok(!intersectan(a,[[3,0],[4,0],[4,1],[3,1]]),'Separación');
  ok(intersectan(a,[[.5,.5],[1,.5],[1,1]]),'Contención');
  const ns=new Map([['a',{altura_m:100}],['b',{altura_m:101}]]);
  const t={id:'t',desde:'a',hasta:'b',pendiente:.1,puntos:[[0,0],[10,0]]};
  const q=rasante(t,ns,'a',4);
  ok(Math.abs(q.errorFinal)<1e-9&&Math.abs(q.deltaEstacion-.388)<1e-9,'Rasante');
  const n2=new Map([['n',{posicion:[0,0],altura_m:100}],['x',{altura_m:100}],['y',{altura_m:100}]]);
  const a2={id:'a',red:'vial',nivel:0,desde:'n',hasta:'x',calzada_m:7,pendiente:0,puntos:[[0,0],[10,0]]};
  const b2={id:'b',red:'vial',nivel:0,desde:'n',hasta:'y',calzada_m:7,pendiente:0,puntos:[[0,0],[-10,1]]};
  const e=empalmeMinimo(a2,b2,n2,'n');
  ok(e.area>0&&e.desviacion<15&&e.alturas.every(y=>Math.abs(y-100.1)<1e-9),'Empalme exterior');
  ok(e.vertices.slice(1).every(p=>p[1]<0),'Lado exterior');
  ok(empalmeMinimo(a2,{...b2,puntos:[[0,0],[-10,0]]},n2,'n')===null,'Recta sin abertura');
  let rechazo=false;try{empalmeMinimo(a2,{...b2,nivel:1},n2,'n');}catch(e){rechazo=e instanceof RangeError;}
  ok(rechazo,'Rechazar otro nivel');
  const s={origen:[0,0],tamano_m:10,relieve:{nx:2,nz:2,alturas_m:[0,10,20,40]}};
  ok(Math.abs(alturaRelieve(s,2,3)-8)<1e-9,'Relieve triángulo inferior');
  ok(Math.abs(alturaRelieve(s,8,8)-30)<1e-9,'Relieve triángulo superior');
  return 11;
}
function ejecutar(){
  const args=process.argv.slice(2);
  const test=args.length===1&&args[0]==='--pruebas';
  if(args.length&&!test)throw Error('Uso: [--pruebas]');
  const base=fileURLToPath(new URL('../mundo/valle/ciudad/',import.meta.url));
  const ss=['V57_102','V57_103'].map(id=>decodificar(JSON.parse(fs.readFileSync(path.join(base,id+'.json'),'utf8'))));
  const r=diagnosticar(ss);
  if(test){
    const n=pruebas();
    if(r.empalme.estado!=='requiere_corregir_superficie'||r.empalme.objetos.length!==0||!(r.empalme.area>0&&r.empalme.area<.02)||!(r.empalme.margenMinimo<0))throw Error('Regresión territorial Berrío');
    console.log('✓ '+n+' pruebas de rasante, empalme y relieve; regresión territorial Berrío');
  }else console.log(JSON.stringify(r,null,2));
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))ejecutar();
