#!/usr/bin/env node
/* Diagnóstico conservador de huellas sobre una aproximación del corredor vial.
 * No habilita tráfico y no certifica colisiones, cruces, pendiente ni visibilidad.
 * Uso: node herramientas/diagnosticar-curvas.mjs --motorcity ../motorcity
 * Requiere una copia de motorcity que contenga la trayectoria del PR #66. */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { decodificar } from '../comun/sector-formato.js';

export function distanciaSegmento(x,z,a,b) {
  const vx=b[0]-a[0],vz=b[1]-a[1],l2=vx*vx+vz*vz;
  if(l2===0)return Math.hypot(x-a[0],z-a[1]);
  const u=Math.max(0,Math.min(1,((x-a[0])*vx+(z-a[1])*vz)/l2));
  return Math.hypot(x-a[0]-u*vx,z-a[1]-u*vz);
}
// Cuatro esquinas aproximadas de un carro de 4,4 × 1,9 m. El corredor es
// la unión de bandas circulares de semiancho constante alrededor del eje.
export function huellaFuera(q,puntos,ancho) {
  const fx=Math.sin(q.rumbo),fz=Math.cos(q.rumbo),rx=Math.cos(q.rumbo),rz=-Math.sin(q.rumbo);
  for(const adelante of [-2.2,2.2])for(const lateral of [-.95,.95]) {
    const x=q.x+adelante*fx+lateral*rx,z=q.z+adelante*fz+lateral*rz;
    let minimo=Infinity;
    for(let k=1;k<puntos.length;k++)minimo=Math.min(minimo,distanciaSegmento(x,z,puntos[k-1],puntos[k]));
    if(minimo>ancho/2+1e-6)return true;
  }
  return false;
}
async function ejecutar() {
  const args=process.argv.slice(2),i=args.indexOf('--motorcity');
  if(i<0||!args[i+1]||args.length!==2)throw Error('Uso: node herramientas/diagnosticar-curvas.mjs --motorcity <ruta al repositorio motorcity>');
  const mc=path.resolve(args[i+1]),root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
  const geo=path.join(mc,'motor-v6/src/fisica/trayectoria-vial.js'),traf=path.join(mc,'motor-v6/src/fisica/trafico.js');
  if(!fs.existsSync(geo))throw Error('El motor indicado no contiene trayectoria-vial.js; se necesita el PR #66, sin editar motor/ del juego');
  const {prepararTrayectoriaVial}=await import(pathToFileURL(geo));
  const {muestraVial}=await import(pathToFileURL(traf));
  const base=path.join(root,'mundo/valle/ciudad'),idx=JSON.parse(fs.readFileSync(path.join(base,'indice.json'),'utf8'));
  const archivos=fs.readdirSync(base);
  for(const id of ['parada_berrio','alto_palmas','aeropuerto_rionegro']) {
    const puerta=idx.puertas.find(p=>p.id===id);if(!puerta)throw Error('Falta puerta '+id);
    const [x,z]=puerta.posicion,nodos=new Map(),sectores=[];
    for(const f of archivos) {
      const m=/^V(\d+)_(\d+)\.json$/.exec(f);if(!m||Math.abs(+m[1]*250-x)>600||Math.abs(+m[2]*250-z)>600)continue;
      const s=decodificar(JSON.parse(fs.readFileSync(path.join(base,f),'utf8')));sectores.push(s);for(const nd of s.nodos)nodos.set(nd.id,nd);
    }
    const exclusivos=new Set(sectores.flatMap(s=>s.tramos).filter(t=>t.red==='ciclovia'&&t.circulacion?.tipo==='lateral').map(t=>t.circulacion.vial));
    const resumen={puerta:id,preseleccionadas:0,preparadas:0,descartadasGeometria:0,muestras:0,huellaFuera:0,sinSalidaDetectada:0,ejemplos:[]};
    for(const s of sectores)for(const t of s.tramos) {
      if(t.red!=='vial'||t.nivel!==0||t.carriles!==2||t.tipo==='peatonal'||t.tipo==='glorieta'||t.sentido||t.oneway||exclusivos.has(t.id)||!Number.isFinite(t.calzada_m)||t.calzada_m<5.2||t.puntos.length<3||!t.puntos.some(p=>Math.hypot(p[0]-x,p[1]-z)<250))continue;
      const a=nodos.get(t.desde),b=nodos.get(t.hasta);if(!a||!b||![a.altura_m,b.altura_m].every(Number.isFinite))continue;
      const primero=t.puntos[0],ultimo=t.puntos.at(-1);
      if(Math.hypot(primero[0]-a.posicion[0],primero[1]-a.posicion[1])>.05||Math.hypot(ultimo[0]-b.posicion[0],ultimo[1]-b.posicion[1])>.05)continue;
      resumen.preseleccionadas++;let g;try {g=prepararTrayectoriaVial(t.puntos);} catch(e) {if(!(e instanceof RangeError))throw e;resumen.descartadasGeometria++;continue;}
      if(g.largo<35){resumen.descartadasGeometria++;continue;}resumen.preparadas++;
      let fuera=false;
      for(const sentido of [1,-1]) {
        const c={trayectoria:g,largo:g.largo,sentido,offset_m:-sentido*t.calzada_m/4,transicion_m:Math.min(10,g.largo*.2),y0:a.altura_m,y1:b.altura_m,nivel:0};
        for(let d=2.5;d<g.largo-2.5;d+=2) {const q=muestraVial(c,d);resumen.muestras++;if(huellaFuera(q,t.puntos,t.calzada_m))fuera=true;}
      }
      if(fuera){resumen.huellaFuera++;if(resumen.ejemplos.length<5)resumen.ejemplos.push({id:t.id,ancho_m:t.calzada_m,largo_m:Math.round(g.largo)});} else resumen.sinSalidaDetectada++;
    }
    console.log(JSON.stringify(resumen));
  }
  console.log('Muestreo cada 2 m y 4 esquinas; sinSalidaDetectada NO certifica seguridad, bordes reales, edificios, cruces, pendiente ni jugabilidad.');
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) ejecutar().catch(e=>{console.error(e.message);process.exitCode=1;});
