#!/usr/bin/env node
/* Diagnóstico conservador de huellas sobre una aproximación del corredor vial.
 * No habilita tráfico y no certifica colisiones, cruces, pendiente ni visibilidad.
 * Uso: node herramientas/diagnosticar-curvas.mjs [--motorcity ../motorcity]
 * Por defecto usa el motor vendorizado, sin modificarlo. */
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
// Proyección XZ de la cinta de asfalto de mundo.js (cinta). A diferencia
// del corredor circular, los extremos son planos y las uniones tienen inglete.
// Es una réplica de diagnóstico; no modifica el render ni la física.
export function triangulosCinta(puntos,ancho) {
  if(!Array.isArray(puntos)||puntos.length<2||!Number.isFinite(ancho)||ancho<=0||
    puntos.some(p=>!Array.isArray(p)||p.length<2||!p.slice(0,2).every(Number.isFinite)))throw RangeError('Cinta inválida');
  const L=[],R=[];
  for(let i=0;i<puntos.length;i++){
    const p=puntos[i],a=puntos[Math.max(0,i-1)],b=puntos[Math.min(puntos.length-1,i+1)];
    const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,nx=-dz/l,nz=dx/l;
    let k=1;
    if(i>0&&i<puntos.length-1){
      const ux=p[0]-a[0],uz=p[1]-a[1],u=Math.hypot(ux,uz)||1;
      k=1/Math.max(.55,-uz/u*nx+ux/u*nz);
    }
    const w=ancho/2*Math.min(k,2.2);
    L.push([p[0]+nx*w,p[1]+nz*w]);R.push([p[0]-nx*w,p[1]-nz*w]);
  }
  const tris=[];
  for(let i=1;i<L.length;i++)tris.push([L[i-1],R[i-1],R[i]],[L[i-1],R[i],L[i]]);
  return tris;
}
const cruz=(a,b,p)=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);
export function dentroCinta(x,z,triangulos) {
  const p=[x,z],eps=1e-8;
  if(!p.every(Number.isFinite))return false;
  return triangulos.some(([a,b,c])=>{
    const area=cruz(a,b,c);if(Math.abs(area)<=eps)return false;
    const s=Math.sign(area);
    return s*cruz(a,b,p)>=-eps&&s*cruz(b,c,p)>=-eps&&s*cruz(c,a,p)>=-eps;
  });
}
// Malla de puntos del rectángulo, incluidos su interior y sus bordes.
// Es muestreo discreto, no una demostración de cobertura continua.
export function huellaFueraCinta(q,triangulos,soloEsquinas=false) {
  if(![q.x,q.z,q.rumbo].every(Number.isFinite))return true;
  const fx=Math.sin(q.rumbo),fz=Math.cos(q.rumbo),rx=Math.cos(q.rumbo),rz=-Math.sin(q.rumbo);
  for(let i=0;i<=10;i+=soloEsquinas?10:1)for(let j=0;j<=4;j+=soloEsquinas?4:1){
    const a=-2.2+4.4*i/10,b=-.95+1.9*j/4;
    if(!dentroCinta(q.x+a*fx+b*rx,q.z+a*fz+b*rz,triangulos))return true;
  }
  return false;
}
// Comparar modelos sobre la misma posición y separar el aporte de densidad
// temporal, forma de la calzada y puntos de la huella.
export function compararHuella(q,puntos,ancho,triangulos) {
  return {corredor4:huellaFuera(q,puntos,ancho),
    cinta4:huellaFueraCinta(q,triangulos,true),cinta55:huellaFueraCinta(q,triangulos)};
}
export function distanciasCinta(g,sentido) {
  const a=2.5,b=g.largo-2.5,d=new Set([a,b]);
  for(let s=a;s<b;s+=.5)d.add(s);
  for(const u of g.distancias){
    const s=sentido===1?u:g.largo-u;
    for(const delta of [-.05,0,.05])if(s+delta>=a&&s+delta<=b)d.add(s+delta);
  }
  return [...d].sort((x,y)=>x-y);
}
export function errorAlturaFinal(pendiente,largo,y0,y1) {
  return [pendiente,largo,y0,y1].every(Number.isFinite)?Math.abs(y0+pendiente*largo-y1):null;
}

async function ejecutar() {
  const args=process.argv.slice(2),i=args.indexOf('--motorcity');
  if(args.length&&(i!==0||!args[1]||args.length!==2))throw Error('Uso: node herramientas/diagnosticar-curvas.mjs [--motorcity <ruta al repositorio motorcity>]');
  const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
  const motor=args.length?path.resolve(args[1],'motor-v6'):path.join(root,'motor');
  const geo=path.join(motor,'src/fisica/trayectoria-vial.js'),traf=path.join(motor,'src/fisica/trafico.js');
  if(!fs.existsSync(geo))throw Error('La copia del motor indicada no contiene trayectoria-vial.js');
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
    const resumen={puerta:id,preseleccionadas:0,preparadas:0,descartadasGeometria:0,muestras:0,huellaFuera:0,sinSalidaDetectada:0,ejemplos:[],muestrasCinta:0,huellaFueraCinta:0,soloCinta:0,soloCorredor:0,alturaDesconocida:0,desfaseAlturaMayor15cm:0,ejemplosCinta:[],ejemplosAltura:[],comparacionFina:{corredor4:0,cinta4:0,cinta55:0,ambos4:0,soloCinta4:0,soloCorredor4:0,soloInteriorCinta:0},viasCorredorFino:0,recuperadasPorDensidad:0};
    for(const s of sectores)for(const t of s.tramos) {
      if(t.red!=='vial'||t.nivel!==0||t.carriles!==2||t.tipo==='peatonal'||t.tipo==='glorieta'||t.sentido||t.oneway||exclusivos.has(t.id)||!Number.isFinite(t.calzada_m)||t.calzada_m<5.2||t.puntos.length<3||!t.puntos.some(p=>Math.hypot(p[0]-x,p[1]-z)<250))continue;
      const a=nodos.get(t.desde),b=nodos.get(t.hasta);if(!a||!b||![a.altura_m,b.altura_m].every(Number.isFinite))continue;
      const primero=t.puntos[0],ultimo=t.puntos.at(-1);
      if(Math.hypot(primero[0]-a.posicion[0],primero[1]-a.posicion[1])>.05||Math.hypot(ultimo[0]-b.posicion[0],ultimo[1]-b.posicion[1])>.05)continue;
      resumen.preseleccionadas++;let g;try {g=prepararTrayectoriaVial(t.puntos);} catch(e) {if(!(e instanceof RangeError))throw e;resumen.descartadasGeometria++;continue;}
      if(g.largo<35){resumen.descartadasGeometria++;continue;}resumen.preparadas++;
      let fuera=false,fueraCinta=false,fueraCorredorFino=false;
      const tris=triangulosCinta(t.puntos,t.calzada_m),errorY=errorAlturaFinal(t.pendiente,g.largo,a.altura_m,b.altura_m);
      if(errorY===null)resumen.alturaDesconocida++;
      else if(errorY>.15){resumen.desfaseAlturaMayor15cm++;if(resumen.ejemplosAltura.length<5)resumen.ejemplosAltura.push({id:t.id,error_m:+errorY.toFixed(3)});}
      for(const sentido of [1,-1]) {
        const c={trayectoria:g,largo:g.largo,sentido,offset_m:-sentido*t.calzada_m/4,transicion_m:Math.min(10,g.largo*.2),y0:a.altura_m,y1:b.altura_m,nivel:0};
        for(let d=2.5;d<g.largo-2.5;d+=2) {const q=muestraVial(c,d);resumen.muestras++;if(huellaFuera(q,t.puntos,t.calzada_m))fuera=true;}
        for(const d of distanciasCinta(g,sentido)){
          const q=muestraVial(c,d),h=compararHuella(q,t.puntos,t.calzada_m,tris),f=resumen.comparacionFina;
          resumen.muestrasCinta++;
          if(h.corredor4){f.corredor4++;fueraCorredorFino=true;}
          if(h.cinta4)f.cinta4++;
          if(h.cinta55){f.cinta55++;fueraCinta=true;if(resumen.ejemplosCinta.length<5&&!resumen.ejemplosCinta.some(e=>e.id===t.id))resumen.ejemplosCinta.push({id:t.id,sentido,s_m:+d.toFixed(2)});}
          if(h.corredor4&&h.cinta4)f.ambos4++;
          if(h.cinta4&&!h.corredor4)f.soloCinta4++;
          if(h.corredor4&&!h.cinta4)f.soloCorredor4++;
          if(h.cinta55&&!h.cinta4)f.soloInteriorCinta++;
        }
      }
      if(fueraCorredorFino){resumen.viasCorredorFino++;if(!fuera)resumen.recuperadasPorDensidad++;}
      if(fueraCinta)resumen.huellaFueraCinta++;
      if(fueraCinta&&!fuera)resumen.soloCinta++;
      if(fuera&&!fueraCinta)resumen.soloCorredor++;
      if(fuera){resumen.huellaFuera++;if(resumen.ejemplos.length<5)resumen.ejemplos.push({id:t.id,ancho_m:t.calzada_m,largo_m:Math.round(g.largo)});} else resumen.sinSalidaDetectada++;
    }
    console.log(JSON.stringify(resumen));
  }
  console.log('Corredor histórico: 2 m y 4 esquinas. Cinta XZ: 0,5 m, entorno de vértices y 55 puntos por huella. soloCinta/soloCorredor comparan dos muestreos distintos. comparacionFina cuenta posiciones iguales (incluye ambos sentidos); recuperadasPorDensidad cuenta vías detectadas por el corredor fino pero no por el histórico. Altura: diferencia al final entre pendiente de render y nodos, umbral de diagnóstico 0,15 m. Sin salida detectada NO certifica cobertura continua, obstáculos, separadores, cruces, terreno ni jugabilidad.');
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) ejecutar().catch(e=>{console.error(e.message);process.exitCode=1;});
