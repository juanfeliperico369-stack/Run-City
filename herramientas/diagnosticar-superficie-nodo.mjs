#!/usr/bin/env node
/* Contrafactual XZ de superficie de unión, NO aplica parche al mundo. */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {decodificar} from '../comun/sector-formato.js';
import {geometriaPerfiles,PERFILES_CURVAS,huellaPerfil} from './ensayar-perfiles-curvas.mjs';
import {seguirUnion} from './ensayar-conectores-curvas.mjs';

export function discoHipotetico(p,r,n=14){
  if(!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite)||!Number.isFinite(r)||r<=0||!Number.isInteger(n)||n<3||n>128)throw RangeError('Disco inválido');
  const borde=Array.from({length:n},(_,i)=>[p[0]+r*Math.cos(i*2*Math.PI/n),p[1]+r*Math.sin(i*2*Math.PI/n)]);
  return borde.map((q,i)=>[p,q,borde[(i+1)%n]]);
}
export function medirSuperficieLocal(poses,tri,parche,perfil,m,nodo){
  if(!Number.isFinite(m)||m<0||!Number.isFinite(nodo))throw RangeError('Margen o nodo inválido');
  const pp={...perfil,largo:perfil.largo+2*m,ancho:perfil.ancho+2*m};
  const superficie=[...tri,...parche];
  let original=0,restantes=0,recuperadas=0,min=Infinity,max=-Infinity;
  for(const q of poses){
    if(huellaPerfil(q,tri,pp,2)){
      original++;min=Math.min(min,q.s-nodo);max=Math.max(max,q.s-nodo);
      if(huellaPerfil(q,superficie,pp,2))restantes++;
      else recuperadas++;
    }
  }
  return {m,n:poses.length,original,parche:restantes,soloParche:recuperadas,min:original?min:null,max:original?max:null};
}
export function diagnosticarSuperficieNodo(ss){
  const {tri,ida,regreso}=geometriaPerfiles(ss),ts=ss.flatMap(s=>s.tramos);
  const a=ts.find(t=>t.id==='v2juzb83ly'),b=ts.find(t=>t.id==='v2jzzkt20r');
  if(!a||!b||b.hasta!==a.desde)throw Error('Nodo desconectado');
  const p=a.puntos[0],node=a.desde,radio=Math.max(a.calzada_m,b.calzada_m)/2+.6,disco=discoHipotetico(p,radio);
  const vecinos=[...new Set(ts.filter(t=>t.red==='vial'&&[t.desde,t.hasta].includes(node)).map(t=>t.id))];
  const out=[];
  for(const [dir,g] of [[1,ida],[-1,regreso(2,2)],[-2,regreso(2,5)]]){
    for(const perfil of PERFILES_CURVAS.slice(0,2)){
      const poses=seguirUnion(g,.0125,perfil.batalla).poses.filter(q=>Math.abs(q.s-g.nodo)<=6);
      for(const m of [0,.1,.2])out.push({dir,id:perfil.id,...medirSuperficieLocal(poses,tri,disco,perfil,m,g.nodo)});
    }
  }
  return {node,p,vecinos,radio,lados:14,ventanaEstacion:6,out};
}
function ejecutar(){
  const base=fileURLToPath(new URL('../mundo/valle/ciudad/',import.meta.url));
  const ss=['V57_102','V57_103'].map(id=>decodificar(JSON.parse(fs.readFileSync(path.join(base,id+'.json'),'utf8'))));
  console.log(JSON.stringify(diagnosticarSuperficieNodo(ss),null,2));
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))ejecutar();
