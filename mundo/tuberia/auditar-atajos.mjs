#!/usr/bin/env node
// Auditor de alternativas sobre la ciudad existente. Firma documental: Eón.
// No crea vías, no etiqueta automáticamente y no modifica archivos fuente.
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const largo = t => t.puntos.slice(1).reduce((s,p,i)=>s+Math.hypot(p[0]-t.puntos[i][0],p[1]-t.puntos[i][1]),0);
function dentro(p,pol){
  let ok=false;
  for(let i=0,j=pol.length-1;i<pol.length;j=i++){
    const [x,y]=pol[i],[u,v]=pol[j];
    if((y>p[1])!==(v>p[1])&&p[0]<(u-x)*(p[1]-y)/(v-y)+x)ok=!ok;
  }
  return ok;
}
function mitad(t,L){
  let d=L/2;
  for(let i=1;i<t.puntos.length;i++){
    const a=t.puntos[i-1],b=t.puntos[i],m=Math.hypot(b[0]-a[0],b[1]-a[1]);
    if(d<=m)return [a[0]+(b[0]-a[0])*d/m,a[1]+(b[1]-a[1])*d/m];
    d-=m;
  }
  return t.puntos.at(-1);
}
function alterna(ady,origen,destino,excluir){
  const dist=new Map([[origen,0]]),prev=new Map(),pend=new Set([origen]);
  while(pend.size){
    let u=null,best=Infinity;
    for(const k of pend){if(dist.get(k)<best){u=k;best=dist.get(k);}}
    pend.delete(u);
    if(u===destino){
      const ruta=[];let v=u;
      while(v!==origen){const p=prev.get(v);ruta.push(p.id);v=p.u;}
      return {m:best,ruta:ruta.reverse()};
    }
    for(const e of ady.get(u)||[]){
      if(e.id===excluir)continue;
      const nd=best+e.L;
      if(nd<(dist.get(e.v)??Infinity)){dist.set(e.v,nd);prev.set(e.v,{u,id:e.id});pend.add(e.v);}
    }
  }
  return null;
}
const redondear=n=>Math.round(n*100)/100;
export function auditar(sectores,barrios,{ahorroMin=30,ratioMin=1.25,alternativaMax=600,directoMin=15}={}){
  if(!Number.isFinite(ahorroMin)||ahorroMin<0||!Number.isFinite(ratioMin)||ratioMin<1||!Number.isFinite(alternativaMax)||alternativaMax<=0||!Number.isFinite(directoMin)||directoMin<=0)throw Error('umbrales inválidos');
  const nodos=new Map(),ids=new Set(),ady=new Map(),tramos=[];
  for(const s of sectores)for(const n of s.nodos){
    if(nodos.has(n.id))throw Error('Nodo duplicado '+n.id);
    nodos.set(n.id,n);ady.set(n.id,[]);
  }
  for(const s of sectores)for(const t of s.tramos){
    if(t.red!=='ciclovia')continue;
    if(ids.has(t.id)||!nodos.has(t.desde)||!nodos.has(t.hasta))throw Error('Tramo inválido '+t.id);
    const L=largo(t);if(!Number.isFinite(L)||L<=0)throw Error('Longitud inválida '+t.id);
    ids.add(t.id);tramos.push({t,L,sector:s.id});
    ady.get(t.desde).push({id:t.id,L,v:t.hasta});
    ady.get(t.hasta).push({id:t.id,L,v:t.desde});
  }
  for(const a of ady.values())a.sort((x,y)=>x.id.localeCompare(y.id));
  const candidatos=[],puentes=[];
  for(const {t,L,sector} of tramos){
    const alt=alterna(ady,t.desde,t.hasta,t.id);
    if(!alt){puentes.push(t.id);continue;}
    if(alt.m-L<ahorroMin||alt.m/L<ratioMin)continue;
    const p=mitad(t,L),bs=barrios.filter(b=>dentro(p,b.poligono));
    candidatos.push({id:t.id,sector,barrio:bs.length===1?bs[0].id:null,barrios_posibles:bs.map(b=>b.id),nombre:t.nombre||null,
      desde:t.desde,hasta:t.hasta,nivel:t.nivel,ancho_m:t.ancho_m,pendiente:t.pendiente,
      medio:p.map(redondear),directo_m:redondear(L),alternativa_m:redondear(alt.m),ahorro_m:redondear(alt.m-L),
      ratio:redondear(alt.m/L),local:L>=directoMin&&alt.m<=alternativaMax,alternativa_tramos:alt.ruta,etiqueta_existente:t.atajo||null});
  }
  candidatos.sort((a,b)=>b.ahorro_m-a.ahorro_m||a.id.localeCompare(b.id));
  return {version:1,criterio:'desvío ciclista bidireccional sin arista; distancia horizontal; no tiempo ni atajo nuevo',
    umbrales:{ahorro_m:ahorroMin,ratio:ratioMin,alternativa_max_m:alternativaMax,directo_min_m:directoMin},tramos:tramos.length,aristas_sin_alternativa:puentes.sort(),
    barrios:barrios.map(b=>({id:b.id,nombre:b.nombre,candidatos:candidatos.filter(c=>c.barrio===b.id).map(c=>c.id),locales:candidatos.filter(c=>c.barrio===b.id&&c.local).map(c=>c.id)})),
    sin_barrio:candidatos.filter(c=>!c.barrio).map(c=>c.id),locales:candidatos.filter(c=>c.local).map(c=>c.id),candidatos};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
  const dir=process.argv[2]||'mundo/orbe/ciudad';
  const indice=JSON.parse(fs.readFileSync(path.join(dir,'indice.json'),'utf8'));
  const sectores=indice.sectores.map(s=>JSON.parse(fs.readFileSync(path.join(dir,s.id+'.json'),'utf8')));
  const r=auditar(sectores,indice.barrios);
  console.log('ATAJOS-ORBE '+JSON.stringify({tramos:r.tramos,candidatos:r.candidatos.length,locales:r.locales.length,sin_alternativa:r.aristas_sin_alternativa.length,barrios:r.barrios.map(b=>[b.id,b.candidatos.length,b.locales.length]),sin_barrio:r.sin_barrio.length,primeros_locales:r.candidatos.filter(c=>c.local).slice(0,5)}));
  if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(r,null,2)+'\n',{flag:'wx'});
}
