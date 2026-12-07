#!/usr/bin/env node
/* Auditoría local conservadora: un sector interior y halo de 8 vecinos.
 * No certifica conectividad global ni habilita tráfico o cambios de mapa. */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {decodificar} from '../comun/sector-formato.js';
import {evaluarEmpalme,medirTerrenoExacto,coberturaExtremos} from './diagnosticar-rasante-berrio.mjs';

export function auditarZona(ss,centro){
  const central=ss.find(s=>s.id===centro);
  if(!central)throw Error('Sector central ausente');
  const nodos=new Map(),vias=new Map(),inc=new Map();
  for(const s of ss){
    for(const n of s.nodos){
      const old=nodos.get(n.id);
      if(old&&(old.altura_m!==n.altura_m||old.posicion.some((v,i)=>v!==n.posicion[i])))throw Error('Nodo duplicado incompatible '+n.id);
      nodos.set(n.id,n);
    }
    for(const t of s.tramos){
      const old=vias.get(t.id);
      if(old&&JSON.stringify(old)!==JSON.stringify(t))throw Error('Tramo duplicado incompatible '+t.id);
      vias.set(t.id,t);
    }
  }
  for(const t of vias.values())for(const id of new Set([t.desde,t.hasta])){
    if(!inc.has(id))inc.set(id,[]);
    inc.get(id).push(t);
  }
  const dentro=s=>s.posicion.every((v,i)=>v>=central.origen[i]&&v<central.origen[i]+central.tamano_m);
  const rows=[],motivos={};
  const contar=k=>motivos[k]=(motivos[k]||0)+1;
  for(const n of nodos.values()){
    if(!dentro(n))continue;
    const all=inc.get(n.id)||[],ts=all.filter(t=>t.red==='vial');
    if(ts.length!==2){contar('grado_vial_distinto_de_2');continue;}
    if(all.length!==2){contar('otras_redes');continue;}
    if(n.cruce!=='ninguno'){contar('cruce_especial');continue;}
    const [a,b]=ts;
    if([a,b].some(t=>t.nivel!==0||!['local','avenida','carretera'].includes(t.tipo))){contar('tipo_o_nivel');continue;}
    if(!Number.isFinite(a.calzada_m)||a.calzada_m<=0||a.calzada_m!==b.calzada_m){contar('ancho_distinto_o_invalido');continue;}
    if([a,b].some(t=>!nodos.has(t.desde)||!nodos.has(t.hasta))){contar('extremo_no_cargado');continue;}
    let e;
    try{e=evaluarEmpalme(ss,a,b,nodos,n.id);}
    catch(err){if(!(err instanceof RangeError))throw err;contar('geometria_fuera_del_filtro');continue;}
    if(!e.vertices){contar('sin_abertura');continue;}
    const terr=medirTerrenoExacto(ss,e),caps=coberturaExtremos(e,ts,n.id);
    const estado=!terr.coberturaCompleta?'sin_cobertura':e.objetos.length?'intersecta_huella':terr.min<0?'bajo_relieve':e.desnivelNodo>.001?'desnivel_nodal':!caps.every(c=>c.cubreXZ)?'sin_cobertura_fisica_xz':'candidato_pendiente';
    contar(estado);
    rows.push({id:n.id,vias:ts.map(t=>t.id),area:e.area,angulo:e.desviacion,abertura:e.abertura,desnivel:e.desnivelNodo,objetos:e.objetos.length,min:terr.min,fraccion:terr.fraccionBajo,estado});
  }
  return {centro,sectores:ss.length,nodos:nodos.size,tramos:vias.size,nodosCentro:[...nodos.values()].filter(dentro).length,motivos,rows};
}
export function idsHalo(centro){
  const m=/^V(\d+)_(\d+)$/.exec(centro);
  if(!m)throw RangeError('ID de sector inválido');
  const x=Number(m[1]),z=Number(m[2]),out=[];
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)out.push('V'+(x+i)+'_'+(z+j));
  return out;
}
export function comprobarZona(r){
  if(Object.values(r.motivos).reduce((a,b)=>a+b,0)!==r.nodosCentro)throw Error('Clasificación incompleta');
  if(r.rows.some(x=>!Number.isFinite(x.area)||x.area<=0||!Number.isFinite(x.min)||x.fraccion<0||x.fraccion>1+1e-7))throw Error('Resultado geométrico inválido');
  if(r.rows.some(x=>x.estado==='candidato_pendiente'&&(x.objetos||x.min<0||x.desnivel>.001)))throw Error('Candidato incoherente');
  return true;
}
function ejecutar(){
  const args=process.argv.slice(2),test=args.length===1&&args[0]==='--pruebas';
  if(args.length>1)throw Error('Uso: [V57_103 | --pruebas]');
  const centro=test||!args.length?'V57_103':args[0],base=fileURLToPath(new URL('../mundo/valle/ciudad/',import.meta.url));
  const ss=idsHalo(centro).map(id=>decodificar(JSON.parse(fs.readFileSync(path.join(base,id+'.json'),'utf8'))));
  const r=auditarZona(ss,centro);comprobarZona(r);
  if(test){
    const b=r.rows.find(x=>x.id==='n2jwqnicbc');
    if(r.sectores!==9||r.nodosCentro!==16||r.rows.length!==5||r.motivos.candidato_pendiente!==4||b?.estado!=='bajo_relieve')throw Error('Regresión territorial de Berrío');
    console.log('✓ Auditoría de empalmes: nueve sectores, clasificación completa y veto Berrío');
  }else console.log(JSON.stringify(r,null,2));
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))ejecutar();
