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
export function diagnosticar(ss){
  const nodos=new Map(ss.flatMap(s=>s.nodos.map(n=>[n.id,n]))),ts=ss.flatMap(s=>s.tramos);
  const a=ts.find(t=>t.id==='v2juzb83ly'),b=ts.find(t=>t.id==='v2jzzkt20r');
  if(!a||!b||b.hasta!==a.desde)throw Error('Tramos desconectados');
  const n=nodos.get(a.desde);if(!n)throw Error('Nodo ausente');
  const radio=Math.max(a.calzada_m,b.calzada_m)/2+.6,p=n.posicion;
  const poly=Array.from({length:14},(_,i)=>[p[0]+radio*Math.cos(i*2*Math.PI/14),p[1]+radio*Math.sin(i*2*Math.PI/14)]);
  const edificios=ss.flatMap(s=>s.objetos.filter(o=>o.uso==='edificio'&&o.huella?.length>=3&&intersectan(poly,o.huella)).map(o=>({id:o.id,base:o.base_m,altura:o.altura_m,sector:s.id})));
  return {nodo:n.id,radio,rasantes:[rasante(a,nodos,n.id,radio),rasante(b,nodos,n.id,radio)],edificios,estado:edificios.length?'descartar_disco_plano':'pendiente_revision_3d'};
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
  return 5;
}
function ejecutar(){
  const args=process.argv.slice(2);
  if(args.length===1&&args[0]==='--pruebas'){console.log('✓ '+pruebas()+' pruebas de rasante y polígonos');return;}
  if(args.length)throw Error('Uso: [--pruebas]');
  const base=fileURLToPath(new URL('../mundo/valle/ciudad/',import.meta.url));
  const ss=['V57_102','V57_103'].map(id=>decodificar(JSON.parse(fs.readFileSync(path.join(base,id+'.json'),'utf8'))));
  console.log(JSON.stringify(diagnosticar(ss),null,2));
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))ejecutar();
