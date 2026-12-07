#!/usr/bin/env node
/* Diagnóstico territorial de conexiones, no agrega carriles al juego. */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {decodificar} from '../comun/sector-formato.js';
import {prepararTrayectoriaVial} from '../motor/src/fisica/trayectoria-vial.js';
import {muestraVial} from '../motor/src/fisica/trafico.js';
import {ampliarRedRecta} from '../juego/src/trafico-principal.js';
import {splineCarril,seguirCentro} from './ensayar-separacion-curvas.mjs';

export function medirUnion(a,b){
  if(a.hasta!==b.desde||![a.end.x,a.end.z,a.end.rumbo,b.start.x,b.start.z,b.start.rumbo,a.yFinal,b.yInicial].every(Number.isFinite))throw RangeError('Unión inválida');
  const giro=b.start.rumbo-a.end.rumbo;
  return {angulo:Math.abs(Math.atan2(Math.sin(giro),Math.cos(giro)))*180/Math.PI,gap:Math.hypot(a.end.x-b.start.x,a.end.z-b.start.z),dy:Math.abs(a.yFinal-b.yInicial)};
}
export function conexionesCandidatas(carriles,nodos){
  const out=[];
  for(const node of nodos){
    const entrada=carriles.filter(c=>c.hasta===node),salida=carriles.filter(c=>c.desde===node),pairs=[];
    for(const a of entrada)for(const b of salida){
      if(a.tramo===b.tramo||(a.tipo==='recta'&&b.tipo==='recta'))continue;
      pairs.push({a:a.id,b:b.id,tipo:a.tipo+'→'+b.tipo,...medirUnion(a,b)});
    }
    out.push({node,pairs});
  }
  return out;
}
const sectores=['V57_102','V57_103','V71_62','V72_61','V72_62','V56_102','V56_103','V58_102','V58_103','V71_61','V73_61','V73_62'];
const cfg={v2juzb83ly:[[8,.9,6,.25],[10,1,20,-.5]],v2jzzkt20r:[[12,1,0,0],[12,1,0,0]],v35xs8fe78:[[10,.9,6,1],[6,.9,6,.75]],v37cyc60y1:[[10,1,0,0],[10,1,0,0]]};
const alturas=c=>({yInicial:c.sentido===1?c.y0:c.y1,yFinal:c.sentido===1?c.y1:c.y0});
export function diagnosticarUniones(ss){
  const red=ampliarRedRecta({nodos:new Map(),carriles:new Map()},ss);
  const all=new Map(ss.flatMap(s=>s.tramos.map(t=>[t.id,t]))),experimental=[];
  for(const [id,cs] of Object.entries(cfg)){
    const t=all.get(id);if(!t)throw Error('Tramo ausente: '+id);
    const g=prepararTrayectoriaVial(t.puntos),tr=Math.min(10,g.largo*.2);
    const n0=red.nodos.get(t.desde),n1=red.nodos.get(t.hasta);
    if(!n0||!n1)throw Error('Nodo ausente: '+id);
    for(const sentido of [1,-1]){
      const [step,factor,radio,amp]=cs[sentido===1?0:1],centro=id==='v2juzb83ly'?g.largo/2:sentido===1?101:65;
      const c={id:id+':'+sentido,tramo:id,trayectoria:g,largo:g.largo,sentido,offset_m:-sentido*t.calzada_m/4*factor,transicion_m:tr,y0:n0.altura_m,y1:n1.altura_m,nivel:0,desde:sentido===1?t.desde:t.hasta,hasta:sentido===1?t.hasta:t.desde};
      const sp=splineCarril(c,step,radio?{centro,radio,amp}:null),p=seguirCentro(sp,.05).poses;
      experimental.push({...c,...alturas(c),start:p[0],end:p.at(-1),tipo:'experimental'});
    }
  }
  const rectas=[...red.carriles.values()].map(c=>({...c,...alturas(c),tipo:'recta',start:muestraVial(c,0),end:muestraVial(c,c.largo)}));
  const nodes=new Set(experimental.flatMap(c=>[c.desde,c.hasta]));
  const out=conexionesCandidatas([...rectas,...experimental],nodes).map(o=>({...o,nodo:red.nodos.get(o.node),viales:[...all.values()].filter(t=>t.red==='vial'&&[t.desde,t.hasta].includes(o.node)).map(t=>({id:t.id,recta:red.carriles.has(t.id+':1'),largo:prepararTrayectoriaVial(t.puntos).largo}))}));
  return {sectores:ss.length,rectas:rectas.length,experimental:experimental.length,out};
}
function ejecutar(){
  const base=fileURLToPath(new URL('../mundo/valle/ciudad/',import.meta.url));
  const ss=sectores.map(id=>decodificar(JSON.parse(fs.readFileSync(path.join(base,id+'.json'),'utf8'))));
  console.log(JSON.stringify(diagnosticarUniones(ss),null,2));
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))ejecutar();
