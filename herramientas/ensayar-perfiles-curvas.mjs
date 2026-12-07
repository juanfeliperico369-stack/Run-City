#!/usr/bin/env node
/* Cribado dimensional experimental. No autoriza vehículos ni cambia el mapa. */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {decodificar} from '../comun/sector-formato.js';
import {prepararTrayectoriaVial} from '../motor/src/fisica/trayectoria-vial.js';
import {triangulosCinta,dentroCinta} from './diagnosticar-curvas.mjs';
import {splineCarril} from './ensayar-separacion-curvas.mjs';
import {construirUnion,seguirUnion} from './ensayar-conectores-curvas.mjs';

// Dimensiones ilustrativas, no catálogo del juego. Auto usa huella
// conservadora previa; batalla 2,6 m corresponde al modelo visual.
export const PERFILES_CURVAS=Object.freeze([
  {id:'moto',largo:2.2,ancho:.85,batalla:1.45},
  {id:'auto',largo:4.4,ancho:1.9,batalla:2.6},
  {id:'camioneta',largo:4.8,ancho:2,batalla:2.85},
  {id:'bus',largo:10.5,ancho:2.5,batalla:5.5},
  {id:'camion',largo:8,ancho:2.5,batalla:4.5}
].map(Object.freeze));
function validarPerfil(p){
  if(!p||![p.largo,p.ancho,p.batalla].every(v=>Number.isFinite(v)&&v>0&&v<=25)||p.batalla>p.largo)throw RangeError('Perfil inválido');
}
export function huellaPerfil(q,tri,p,densidad=1){
  validarPerfil(p);
  if(![1,2].includes(densidad))throw RangeError('Densidad inválida');
  if(![q.x,q.z,q.rumbo].every(Number.isFinite))return true;
  const nx=Math.max(10*densidad,Math.ceil(p.largo/.44*densidad)),ny=Math.max(4*densidad,Math.ceil(p.ancho/.475*densidad));
  const fx=Math.sin(q.rumbo),fz=Math.cos(q.rumbo),rx=Math.cos(q.rumbo),rz=-Math.sin(q.rumbo);
  for(let i=0;i<=nx;i++)for(let j=0;j<=ny;j++){
    const a=p.largo*(i/nx-.5),b=p.ancho*(j/ny-.5);
    if(!dentroCinta(q.x+a*fx+b*rx,q.z+a*fz+b*rz,tri))return true;
  }
  return false;
}
export function medirPerfil(g,tri,p,delta=.05,densidad=1){
  validarPerfil(p);
  const r=seguirUnion(g,delta,p.batalla),checked=r.poses.filter(q=>q.s>=12&&q.s<=g.largo-12);
  if(!checked.length)throw RangeError('Sin poses interiores');
  let fuera=0,primera=null;
  for(const q of checked)if(huellaPerfil(q,tri,p,densidad)){fuera++;primera??=q.s;}
  return {poses:checked.length,fuera,primera,max:r.max,retroceso:r.retroceso};
}
// Nunca devuelve "autorizado": incluso un cribado sin incidencias
// requiere cobertura continua, pares, altura y controlador real.
export function clasificarPerfil(rows){
  if(!Array.isArray(rows)||!rows.length||rows.some(r=>!Number.isFinite(r.max)||!Number.isInteger(r.fuera)||r.fuera<0||!Number.isInteger(r.retroceso)||r.retroceso<0))throw RangeError('Resultados inválidos');
  return rows.some(r=>r.fuera||r.retroceso||r.max>35)?'rechazado_en_ensayo':'candidato_pendiente';
}
export function geometriaPerfiles(ss){
  const ts=ss.flatMap(s=>s.tramos),t1=ts.find(t=>t.id==='v2juzb83ly'),t2=ts.find(t=>t.id==='v2jzzkt20r');
  if(!t1||!t2||t2.hasta!==t1.desde)throw Error('Tramos no conectados');
  const tri=[t1,t2].flatMap(t=>triangulosCinta(t.puntos,t.calzada_m));
  function spl(t,dir){
    const g=prepararTrayectoriaVial(t.puntos),one=t.id===t1.id;
    const c={trayectoria:g,largo:g.largo,sentido:dir,offset_m:-dir*t.calzada_m/4*(one&&dir===1?.9:1),transicion_m:Math.min(10,g.largo*.2),y0:0,y1:0,nivel:0};
    return splineCarril(c,one?(dir===1?8:10):12,one?{centro:g.largo/2,radio:dir===1?6:20,amp:dir===1?.25:-.5}:null);
  }
  const a=spl(t1,-1),b=spl(t2,-1);
  return {tri,ida:construirUnion(spl(t2,1),spl(t1,1),10,10),regreso:(x,y)=>construirUnion(a,b,x,y)};
}
export function ensayarPerfiles(ss){
  const {tri,ida,regreso}=geometriaPerfiles(ss),base=regreso(2,2);
  const perfiles=PERFILES_CURVAS.map(p=>{
    const rows=[ida,base].map((g,i)=>({dir:i?-1:1,coarse:medirPerfil(g,tri,p,.05),fine:medirPerfil(g,tri,p,.025)}));
    return {p,rows,estado:clasificarPerfil(rows.flatMap(r=>[r.coarse,r.fine]))};
  });
  const ligeros=PERFILES_CURVAS.slice(0,2);
  const ajustes=[[2,3],[2,5],[2,6],[2,8],[3,3],[4,4],[5,5],[6,6],[8,8],[10,10],[12,12]].map(([x,y])=>{
    const g=regreso(x,y);
    return {x,y,rows:ligeros.map(p=>({id:p.id,...medirPerfil(g,tri,p,.025)}))};
  });
  const refinado=[ida,regreso(2,5)].flatMap((g,i)=>ligeros.map(p=>({dir:i?-1:1,id:p.id,...medirPerfil(g,tri,p,.0125,2)})));
  return {perfiles,ajustes,refinado};
}
function ejecutar(){
  const base=fileURLToPath(new URL('../mundo/valle/ciudad/',import.meta.url));
  const ss=['V57_102','V57_103'].map(id=>decodificar(JSON.parse(fs.readFileSync(path.join(base,id+'.json'),'utf8'))));
  console.log(JSON.stringify(ensayarPerfiles(ss),null,2));
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))ejecutar();
