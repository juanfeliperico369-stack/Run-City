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
// Intersección de polígonos convexos mediante semiplanos; las alturas
// del terreno y del empalme son afines en cada pieza de intersección.
const areaPol=p=>{
  let a=0;for(let i=1;i<p.length-1;i++)a+=cruz(p[0],p[i],p[i+1]);
  return Math.abs(a)/2;
};
function cortarSigno(p,f){
  const out=[];
  for(let j=0;j<p.length;j++){
    const u=p[j],v=p[(j+1)%p.length],du=f(u),dv=f(v);
    if(du>=0)out.push(u);
    if((du>=0)!==(dv>=0)){
      const t=du/(du-dv);
      out.push([u[0]+t*(v[0]-u[0]),u[1]+t*(v[1]-u[1])]);
    }
  }
  return out;
}
function cortarConvexo(p,tri){
  let out=p;const sign=Math.sign(cruz(...tri));
  for(let i=0;i<3;i++)out=cortarSigno(out,q=>sign*cruz(tri[i],tri[(i+1)%3],q));
  return out;
}
function planoY(p,tri,h){
  const den=cruz(...tri),u=cruz(tri[0],p,tri[2])/den,v=cruz(tri[0],tri[1],p)/den;
  return h[0]+u*(h[1]-h[0])+v*(h[2]-h[0]);
}
export function medirTerrenoExacto(ss,e){
  if(!e||e.vertices?.length!==3||e.alturas?.length!==3||!e.alturas.every(Number.isFinite)||!(areaPol(e.vertices)>1e-12))throw RangeError('Empalme degenerado');
  let area=0,bajo=0,min=Infinity,max=-Infinity,piezas=0;
  const detalles=[],xs=e.vertices.map(p=>p[0]),zs=e.vertices.map(p=>p[1]);
  const [x0,x1,z0,z1]=[Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs)];
  for(const s of ss){
    const r=s.relieve,paso=s.tamano_m/(r.nx-1);
    if(!(paso>0)||r.nx!==r.nz||r.alturas_m.length!==r.nx*r.nz)throw RangeError('Malla inválida');
    for(let j=0;j<r.nz-1;j++)for(let i=0;i<r.nx-1;i++){
      const x=s.origen[0]+i*paso,z=s.origen[1]+j*paso,k=j*r.nx+i;
      if(x>x1||x+paso<x0||z>z1||z+paso<z0)continue;
      const a=[x,z],b=[x+paso,z],c=[x,z+paso],d=[x+paso,z+paso],h=r.alturas_m;
      for(const [t,y] of [[[a,b,c],[h[k],h[k+1],h[k+r.nx]]],[[b,d,c],[h[k+1],h[k+r.nx+1],h[k+r.nx]]]]){
        if(!y.every(Number.isFinite))throw RangeError('Altura inválida');
        const p=cortarConvexo(e.vertices,t),ar=areaPol(p);
        if(ar<1e-12)continue;
        area+=ar;piezas++;
        const f=q=>planoY(q,e.vertices,e.alturas)-planoY(q,t,y),vals=p.map(f);
        min=Math.min(min,...vals);max=Math.max(max,...vals);
        const buried=areaPol(cortarSigno(p,q=>-f(q)));
        // Un plano exactamente coincidente no se cuenta como enterrado.
        const realBajo=Math.min(...vals)<0?buried:0;
        bajo+=realBajo;
        detalles.push({sector:s.id,i,j,area:ar,bajo:realBajo,min:Math.min(...vals),max:Math.max(...vals)});
      }
    }
  }
  const areaEsperada=areaPol(e.vertices),error=Math.abs(area-areaEsperada);
  return {area,areaEsperada,error,coberturaCompleta:error<=Math.max(1e-10,areaEsperada*1e-7),bajo,fraccionBajo:bajo/areaEsperada,min:Number.isFinite(min)?min:null,max:Number.isFinite(max)?max:null,piezas,detalles};
}
// La cápsula usada por Mundo.superficie contiene el disco de cada
// extremo. Todo el triángulo queda en ese disco si sus tres vértices
// están dentro: convexidad, no muestreo. Solo cobertura XZ; no altura.
export function coberturaExtremos(e,ts,nodo){
  const p=e.vertices[0],dist=Math.max(...e.vertices.map(v=>Math.hypot(v[0]-p[0],v[1]-p[1])));
  return ts.map(t=>{
    const q=t.desde===nodo?t.puntos[0]:t.hasta===nodo?t.puntos.at(-1):null;
    if(!q||q[0]!==p[0]||q[1]!==p[1]||t.nivel!==0||t.red!=='vial'||!Number.isFinite(t.ancho_m)||t.ancho_m<=0)throw RangeError('Corredor incompatible');
    const radio=t.ancho_m/2;
    return {id:t.id,radio,margen:radio-dist,cubreXZ:radio>=dist};
  });
}
export function diagnosticar(ss){
  const nodos=new Map(ss.flatMap(s=>s.nodos.map(n=>[n.id,n]))),ts=ss.flatMap(s=>s.tramos);
  const a=ts.find(t=>t.id==='v2juzb83ly'),b=ts.find(t=>t.id==='v2jzzkt20r');
  if(!a||!b||b.hasta!==a.desde)throw Error('Tramos desconectados');
  const n=nodos.get(a.desde);if(!n)throw Error('Nodo ausente');
  const radio=Math.max(a.calzada_m,b.calzada_m)/2+.6,p=n.posicion;
  const poly=Array.from({length:14},(_,i)=>[p[0]+radio*Math.cos(i*2*Math.PI/14),p[1]+radio*Math.sin(i*2*Math.PI/14)]);
  const edificios=ss.flatMap(s=>s.objetos.filter(o=>o.uso==='edificio'&&o.huella?.length>=3&&intersectan(poly,o.huella)).map(o=>({id:o.id,base:o.base_m,altura:o.altura_m,sector:s.id})));
  const empalme=evaluarEmpalme(ss,a,b,nodos,n.id);
  const comparacion=empalme.vertices?{terreno:medirTerrenoExacto(ss,empalme),fisicaXZ:coberturaExtremos(empalme,[a,b],n.id)}:null;
  return {nodo:n.id,radio,empalme,comparacion,rasantes:[rasante(a,nodos,n.id,radio),rasante(b,nodos,n.id,radio)],edificios,estado:edificios.length?'descartar_disco_plano':'pendiente_revision_3d'};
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
  const sueloPlano={origen:[0,0],tamano_m:10,relieve:{nx:2,nz:2,alturas_m:[0,0,0,0]}};
  const tr={vertices:[[1,1],[3,1],[1,3]],alturas:[-1,1,1]};
  const m=medirTerrenoExacto([sueloPlano],tr);
  ok(m.coberturaCompleta&&Math.abs(m.area-2)<1e-9,'Cobertura de triángulo');
  ok(Math.abs(m.bajo-.5)<1e-9&&Math.abs(m.min+1)<1e-9&&Math.abs(m.max-1)<1e-9,'Área enterrada exacta');
  const multi=medirTerrenoExacto([sueloPlano],{vertices:[[2,2],[9,2],[2,9]],alturas:[1,1,1]});
  ok(multi.coberturaCompleta&&multi.piezas===2&&multi.bajo===0,'Cruce de diagonal');
  ok(!medirTerrenoExacto([] ,tr).coberturaCompleta,'Sin sector no certifica');
  const igual=medirTerrenoExacto([sueloPlano],{...tr,alturas:[0,0,0]});
  ok(igual.bajo===0,'Coincidencia no enterrada');
  const caps=coberturaExtremos(e,[{...a2,ancho_m:7.04},{...b2,ancho_m:6}],'n');
  ok(caps[0].cubreXZ&&!caps[1].cubreXZ,'Cobertura por disco de extremo');
  return 17;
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
    /* (8‑dic) el empalme de Berrío ya no queda bajo el relieve: con la rasante y el corte y relleno bajo las vías del § 3.1, su margen
       pasó de negativo a +0,35 m y lo enterrado, del 28 % a 0. La regresión cuida ahora lo corregido: un candidato sin objetos encima,
       sobre el relieve (margen de 0 o más) y sin nada enterrado */
    if(r.empalme.estado!=='candidato_pendiente'||r.empalme.objetos.length!==0||!(r.empalme.area>0&&r.empalme.area<.02)||!(r.empalme.margenMinimo>=0))throw Error('Regresión territorial Berrío');
    const c=r.comparacion;
    if(!c.terreno.coberturaCompleta||c.terreno.fraccionBajo!==0||!c.fisicaXZ.every(x=>x.cubreXZ))throw Error('Regresión de superficie y física');
    console.log('✓ '+n+' pruebas de rasante, empalme, relieve y cobertura física XZ; regresión territorial Berrío');
  }else console.log(JSON.stringify(r,null,2));
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))ejecutar();
