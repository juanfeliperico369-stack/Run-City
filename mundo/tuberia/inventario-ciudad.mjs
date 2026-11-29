#!/usr/bin/env node
// Inventario métrico de la ciudad jugable; lectura solamente. Firma documental: Eón.
import { readFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const dirBase = fileURLToPath(new URL('../orbe/ciudad/', import.meta.url));
export function superficie(poligono) {
  return Math.abs(poligono.reduce((s, p, i) => {
    const q = poligono[(i + 1) % poligono.length];
    return s + p[0] * q[1] - q[0] * p[1];
  }, 0)) / 2;
}
export function longitud(puntos) {
  return puntos.slice(1).reduce((s,p,i) => s + Math.hypot(p[0]-puntos[i][0],p[1]-puntos[i][1]),0);
}
const inc = (obj,k,n=1) => { obj[k] = (obj[k] || 0) + n; };
const redondear = n => Math.round(n*1000)/1000;
export function inventariar(dir=dirBase) {
  const leer = p => JSON.parse(readFileSync(join(dir,p),'utf8'));
  const idx=leer('indice.json');
  const [x0,z0,x1,z1]=idx.limites;
  const salida={
    nombre:idx.nombre, limites_m:idx.limites, ancho_m:x1-x0, fondo_m:z1-z0,
    rectangulo_m2:(x1-x0)*(z1-z0), costa_m2:superficie(idx.costa),
    perimetro_costa_m:redondear(longitud([...idx.costa,idx.costa[0]])),
    barrios:idx.barrios.map(b=>({id:b.id,nombre:b.nombre,zona:b.zona,rural:b.rural,area_poligono_m2:superficie(b.poligono)})),
    zonas:[...new Set(idx.barrios.map(b=>b.zona))].sort((a,b)=>a-b),
    totales:{nodos:0,tramos:0,objetos:0,edificios_genericos:0,hitos_con_huella:0,hitos:0,bytes_sectores:0},
    usos:{},redes:{},hitos_por_tipo:{},agua:[],hitos:[],sectores:[],vias_con_nombre:[],
    relieve_m:{min:Infinity,max:-Infinity},altura_objetos_m:{min:Infinity,max:-Infinity},
  };
  const aguas=new Map(), hitos=new Map(), vias=new Map(), ids=new Set();
  for(const s of idx.sectores){
    if(ids.has(s.id)) throw Error('Sector repetido: '+s.id);
    ids.add(s.id);
    const raw=readFileSync(join(dir,s.url),'utf8'), sec=JSON.parse(raw);
    if(sec.id!==s.id)throw Error('Sector no coincide: '+s.id);
    const bytes=Buffer.byteLength(raw);
    const fila={id:s.id,bytes,nodos:sec.nodos.length,tramos:sec.tramos.length,objetos:sec.objetos.length,hitos:sec.hitos.length};
    salida.sectores.push(fila);
    for(const k of ['nodos','tramos','objetos','hitos'])salida.totales[k]+=fila[k];
    salida.totales.bytes_sectores+=bytes;
    for(const h of sec.relieve.alturas_m){
      if(!Number.isFinite(h))throw Error('Cota no finita: '+s.id);
      salida.relieve_m.min=Math.min(salida.relieve_m.min,h);
      salida.relieve_m.max=Math.max(salida.relieve_m.max,h);
    }
    for(const o of sec.objetos){
      inc(salida.usos,o.uso||'sin uso');
      salida.totales[o.hito?'hitos_con_huella':'edificios_genericos']++;
      if(Number.isFinite(o.altura_m)){
        salida.altura_objetos_m.min=Math.min(salida.altura_objetos_m.min,o.altura_m);
        salida.altura_objetos_m.max=Math.max(salida.altura_objetos_m.max,o.altura_m);
      }
    }
    for(const t of sec.tramos){
      const k=t.red;
      const d=longitud(t.puntos);
      const registro=salida.redes[k]??={tramos:0,longitud_m:0,tipos:{},pendiente_abs_max:0};
      registro.tramos++;registro.longitud_m+=d;inc(registro.tipos,t.tipo||'sin tipo');
      if(Number.isFinite(t.pendiente))registro.pendiente_abs_max=Math.max(registro.pendiente_abs_max,Math.abs(t.pendiente));
      if(t.nombre){
        const key=k+'|'+t.nombre;
        const v=vias.get(key)||{red:k,nombre:t.nombre,tramos:0,longitud_m:0,pendiente_abs_max:0};
        v.tramos++;v.longitud_m+=d;
        if(Number.isFinite(t.pendiente))v.pendiente_abs_max=Math.max(v.pendiente_abs_max,Math.abs(t.pendiente));
        vias.set(key,v);
      }
    }
    for(const h of sec.hitos){
      if(!hitos.has(h.id))hitos.set(h.id,{id:h.id,nombre:h.nombre,tipo:h.tipo,sector:s.id});
    }
    for(const a of sec.agua){
      const reg=aguas.get(a.id)||{id:a.id,tipo:a.tipo,sectores:[]};
      reg.sectores.push(s.id);aguas.set(a.id,reg);
    }
  }
  salida.hitos=[...hitos.values()].sort((a,b)=>a.id.localeCompare(b.id));
  for(const h of salida.hitos)inc(salida.hitos_por_tipo,h.tipo);
  salida.agua=[...aguas.values()].sort((a,b)=>a.id.localeCompare(b.id));
  salida.vias_con_nombre=[...vias.values()].map(v=>({...v,longitud_m:redondear(v.longitud_m)})).sort((a,b)=>b.longitud_m-a.longitud_m);
  for(const v of Object.values(salida.redes))v.longitud_m=redondear(v.longitud_m);
  salida.sector_mas_pesado=salida.sectores.reduce((a,b)=>a.bytes>=b.bytes?a:b);
  salida.sector_mas_edificado=salida.sectores.reduce((a,b)=>a.objetos>=b.objetos?a:b);
  return salida;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  console.log(JSON.stringify(inventariar(process.argv[2]||dirBase),null,2));
}
