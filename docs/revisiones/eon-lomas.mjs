// E-P12: ensayo aislado del relieve del Faro. No escribe mapa de producción.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
const root=fileURLToPath(new URL('../../',import.meta.url));
const dest=process.argv[2]?path.resolve(process.argv[2]):null;
if(dest&&fs.existsSync(dest))throw Error('La salida debe ser nueva');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'orbe-lomas-'));
const local=path.join(tmp,'mundo/orbe/diseno');
const run=(p,...args)=>{const r=spawnSync(process.execPath,[p,...args],{encoding:'utf8',maxBuffer:8*1024*1024});console.log(r.stdout||'');if(r.status!==0)throw Error(r.stderr||'Falló '+p);};
const resumen=dir=>{
 const i=JSON.parse(fs.readFileSync(path.join(dir,'indice.json')));
 const sectores=i.sectores.map(s=>JSON.parse(fs.readFileSync(path.join(dir,s.id+'.json'))));
 const nodos=new Map(sectores.flatMap(s=>s.nodos).map(n=>[n.id,n]));
 const vias=sectores.flatMap(s=>s.tramos).filter(t=>t.red==='vial');
 const muestra=t=>{const a=nodos.get(t.desde),b=nodos.get(t.hasta);return {id:t.id,nombre:t.nombre||null,desde:a.posicion,hasta:b.posicion,alturas:[a.altura_m,b.altura_m],pendiente:t.pendiente,longitud_m:t.puntos.slice(1).reduce((n,p,i)=>n+Math.hypot(p[0]-t.puntos[i][0],p[1]-t.puntos[i][1]),0)};};
 const mirador=vias.filter(t=>t.nombre==='Subida del Mirador').map(muestra);
 const faro=vias.filter(t=>t.puntos.some(p=>p[0]>=2100&&p[0]<=2490&&p[1]>=270&&p[1]<=540)).map(muestra);
 const region=a=>({tramos:a.length,max_pendiente:Math.max(0,...a.map(t=>Math.abs(t.pendiente))),longitud_m:a.reduce((s,t)=>s+t.longitud_m,0),max_descenso_m:Math.max(0,...a.map(t=>Math.abs(t.alturas[0]-t.alturas[1]))),muestras:a});
 return {mapa:JSON.parse(fs.readFileSync(path.join(dir,'resumen.json'))),mirador:region(mirador),faro:region(faro)};
};
try{
 fs.mkdirSync(path.dirname(local),{recursive:true});fs.cpSync(path.join(root,'mundo/orbe/diseno'),local,{recursive:true});
 fs.mkdirSync(path.join(tmp,'contenido/run-city'),{recursive:true});fs.copyFileSync(path.join(root,'contenido/run-city/zonas.json'),path.join(tmp,'contenido/run-city/zonas.json'));
 const original=path.join(tmp,'base'),variante=path.join(tmp,'variante'),generador=path.join(local,'generar.mjs'),validador=path.join(local,'validar.mjs'),fuente=path.join(local,'orbe.mjs');
 run(generador,original);run(validador,original);
 const old=fs.readFileSync(fuente,'utf8'),needle='export const COLINAS = [';
 assert.ok(old.includes(needle));fs.writeFileSync(fuente,old.replace(needle,needle+'\n  [2350, 420, 14, 120], // ensayo Faro, no producción'));
 run(generador,variante);run(validador,variante);
 const a=resumen(original),b=resumen(variante);
 assert.ok(a.mirador.tramos>0&&b.mirador.tramos>0&&a.faro.tramos>0&&b.faro.tramos>0);
 assert.ok(b.mapa.pendiente_max_vial<=.2&&b.mapa.pendiente_max_ciclovia<=.2&&b.mapa.sector_mas_pesado_bytes<=200000);
 const r={firma:'Eón',propuesta:[2350,420,14,120],nota:'Colina sintética. La región Faro no equivale a una única ruta continua. Mirador conserva la carretera existente; falta validar jugabilidad, costuras y la ruta exacta hasta el hito.',base:a,variante:b};
 console.log('LOMAS '+JSON.stringify({base:{faro:a.faro.max_pendiente,mirador:a.mirador.max_pendiente},variante:{faro:b.faro.max_pendiente,mirador:b.mirador.max_pendiente},max:b.mapa.pendiente_max_vial,bytes:b.mapa.sector_mas_pesado_bytes}));
 if(dest){fs.mkdirSync(dest,{recursive:true});fs.writeFileSync(path.join(dest,'informe.json'),JSON.stringify(r,null,2));fs.cpSync(variante,path.join(dest,'sectores-propuestos'),{recursive:true});fs.copyFileSync(fuente,path.join(dest,'orbe-propuesto.mjs'));}
}finally{fs.rmSync(tmp,{recursive:true,force:true});}
