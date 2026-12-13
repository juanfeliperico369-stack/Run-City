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
  const ids=idsHalo(centro),cargados=new Set(ss.map(s=>s.id));
  if(ss.length!==9||cargados.size!==9||!ids.every(id=>cargados.has(id)))throw Error('Halo incompleto o duplicado');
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
// Regresiones de los tres sectores centrales, no autorización de parches.
// (8‑dic) con la rasante y el corte y relleno bajo las vías del § 3.1: Berrío pasó de 1 empalme bajo el relieve a 0, y el Alto de
// Las Palmas de 2 a 1 (el que queda, n35lsl4w3s, de −0,6 m y el 98 % enterrado a −0,32 m y el 46 %). Se cuida lo mejorado.
// (13‑dic) la 0.38 «Calles a ras» corta el relieve bajo cada vía y cada cruce (herramientas/aplanar-valle.mjs): n35lsl4w3s queda
// 0,59 m por encima, y las tres zonas quedan sin ningún empalme bajo el relieve. El contraejemplo ya no sale de los datos: se arma
// con un lomo de 1 m bajo ese mismo empalme (comprobarLomo), y el detector tiene que verlo enterrado.
const zonas=[
  {id:'parada_berrio',centro:'V57_103',nodos:16,empalmes:5,candidatos:5,bloqueados:0},
  {id:'alto_palmas',centro:'V71_61',nodos:10,empalmes:4,candidatos:4,bloqueados:0},
  {id:'aeropuerto_rionegro',centro:'V120_68',nodos:2,empalmes:1,candidatos:1,bloqueados:0}
];
export function comprobarTresZonas(resultados){
  if(resultados.length!==zonas.length)throw Error('Faltan zonas');
  for(const z of zonas){
    const r=resultados.find(x=>x.centro===z.centro);
    if(!r)throw Error('Zona ausente: '+z.id);
    comprobarZona(r);
    if(r.sectores!==9||r.nodosCentro!==z.nodos||r.rows.length!==z.empalmes||
      (r.motivos.candidato_pendiente||0)!==z.candidatos||(r.motivos.bajo_relieve||0)!==z.bloqueados)
      throw Error('Regresión territorial: '+z.id);
  }
  const berrio=resultados.find(x=>x.centro==='V57_103').rows.find(x=>x.id==='n2jwqnicbc');
  const palmas=resultados.find(x=>x.centro==='V71_61').rows.find(x=>x.id==='n35lsl4w3s');
  if(berrio?.estado!=='candidato_pendiente'||!(berrio.min>=0)||palmas?.estado!=='candidato_pendiente'||!(palmas.min>=0))throw Error('Contraejemplos de relieve');
  return true;
}
/* (13‑dic) El contraejemplo de relieve, armado: una copia del halo con el relieve 1 m más alto a 15 m o menos del nodo. Cada vértice
   se sube por su posición, así queda igual en los sectores que lo comparten. */
export function conLomo(ss,nodoId,alto=1,radio=15){
  let p=null;
  for(const s of ss)for(const n of s.nodos)if(n.id===nodoId)p=n.posicion;
  if(!p)throw Error('Nodo ausente: '+nodoId);
  return ss.map(s=>{
    const r=s.relieve,paso=s.tamano_m/(r.nx-1),h=r.alturas_m.slice();
    for(let j=0;j<r.nz;j++)for(let i=0;i<r.nx;i++)if(Math.hypot(s.origen[0]+i*paso-p[0],s.origen[1]+j*paso-p[1])<=radio)h[j*r.nx+i]+=alto;
    return {...s,relieve:{...r,alturas_m:h}};
  });
}
export function comprobarLomo(ss){
  const antes=auditarZona(ss,'V71_61').rows.find(x=>x.id==='n35lsl4w3s');
  const r=auditarZona(conLomo(ss,'n35lsl4w3s'),'V71_61');comprobarZona(r);
  const x=r.rows.find(x=>x.id==='n35lsl4w3s');
  if(antes?.estado!=='candidato_pendiente'||x?.estado!=='bajo_relieve'||!(x.min<0&&x.fraccion>.3)||(r.motivos.bajo_relieve||0)<1)throw Error('Contraejemplo de relieve: el detector no ve el lomo');
  return x;
}
function ejecutar(){
  const args=process.argv.slice(2),test=args.length===1&&args[0]==='--pruebas',todas=args.length===1&&args[0]==='--zonas';
  if(args.length>1)throw Error('Uso: [V57_103 | --zonas | --pruebas]');
  const base=fileURLToPath(new URL('../mundo/valle/ciudad/',import.meta.url));
  const leer=centro=>idsHalo(centro).map(id=>decodificar(JSON.parse(fs.readFileSync(path.join(base,id+'.json'),'utf8'))));
  const cargar=centro=>{
    const r=auditarZona(leer(centro),centro);comprobarZona(r);return r;
  };
  if(test||todas){
    const resultados=zonas.map(z=>cargar(z.centro));
    if(test){
      comprobarTresZonas(resultados);
      comprobarLomo(leer('V71_61'));
      let veto=false;try{auditarZona([{id:'V57_103'}],'V57_103');}catch(e){veto=e.message==='Halo incompleto o duplicado';}
      if(!veto)throw Error('Falta veto de halo incompleto');
      console.log('✓ Auditoría de empalmes: tres zonas, 27 sectores cargados y contraejemplos de relieve');
    }else console.log(JSON.stringify(resultados,null,2));
  }else console.log(JSON.stringify(cargar(args[0]||'V57_103'),null,2));
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))ejecutar();
