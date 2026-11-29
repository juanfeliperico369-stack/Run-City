/* F3 · corredor condensado de diseño, no cartografía real.
 * Unidades SI; x este, z norte. La ruta se mide por distancia acumulada.
 * Salida compatible con el contrato sectorial v1 de Motor City / Run City. */
export const PERFIL=Object.freeze([{s:0,y:290},{s:600,y:272},{s:1800,y:206},{s:3200,y:94},{s:4500,y:0}]);
const round=n=>Math.round(n*100)/100;
export function cota(s){
 if(!Number.isFinite(s)||s<0||s>4500)throw RangeError('Distancia fuera del corredor');
 const i=PERFIL.findIndex((v,i)=>i>0&&s<=v.s),a=PERFIL[i-1],b=PERFIL[i];return a.y+(b.y-a.y)*(s-a.s)/(b.s-a.s);
}
export function trazado(){
 const p=[{s:0,x:4800,z:750,y:290}];
 for(let i=1;i<=90;i++){
  const s=i*50,an=.27*Math.sin((i-.5)*Math.PI/12)+.09*Math.sin((i-.5)*Math.PI/4),a=p.at(-1);
  p.push({s,x:a.x-50*Math.cos(an),z:a.z+50*Math.sin(an),y:cota(s)});
 }
 return p;
}
export function muestra(r,s){
 if(!Number.isFinite(s)||s<0||s>4500)throw RangeError('Distancia inválida');
 const i=Math.min(89,Math.floor(s/50)),a=r[i],b=r[i+1],t=(s-a.s)/50;
 return {x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,y:a.y+(b.y-a.y)*t,rumbo:Math.atan2(b.x-a.x,b.z-a.z)};
}
export function alturaTerreno(r,x,z){
 let mejor=Infinity,y=0;
 for(let i=1;i<r.length;i++){
  const a=r[i-1],b=r[i],dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz)));
  const d=Math.hypot(x-a.x-dx*t,z-a.z-dz*t);
  if(d<mejor){mejor=d;y=a.y+(b.y-a.y)*t;}
 }
 // El hombro de la vía comparte rasante; fuera se eleva de manera continua.
 return round(y+Math.min(38,Math.max(0,mejor-18)*.075));
}
const fuente='Diseño condensado F3, sin DEM ni OSM importados; cotas relativas de juego.';
const size=500,xy=p=>[round(p.x),round(p.z)],id=(x,z)=>'V'+Math.floor(x/size)+'-'+Math.floor(z/size);
export function generar(){
 const r=trazado(),map=new Map();
 const celda=(x,z)=>{const k=id(x,z);if(!map.has(k))map.set(k,{id:k,version:1,unidad:'m',origen:[Math.floor(x/size)*size,Math.floor(z/size)*size],tamano_m:size,nombre:'Corredor de Las Palmas',barrio:'Corredor de Oriente',zona:'zona_15',fuente,nodos:[],tramos:[],objetos:[],hitos:[],agua:[],relieve:null});return map.get(k);};
 // Banda vecina suficiente para cámara y terreno continuo a ambos lados.
 for(const p of r)for(const dx of [-250,0,250])for(const dz of [-250,0,250])celda(p.x+dx,p.z+dz);
 const nodos=r.map((p,i)=>({id:'f3-n'+i,posicion:xy(p),altura_m:round(p.y),cruce:i===0||i===90?'prioridad':'ninguno'}));
 for(const n of nodos)celda(...n.posicion).nodos.push(n);
 for(let i=1;i<nodos.length;i++){
  const a=nodos[i-1],b=nodos[i],puntos=[a.posicion,b.posicion],L=Math.hypot(b.posicion[0]-a.posicion[0],b.posicion[1]-a.posicion[1]),sector=celda(...a.posicion),pendiente=(b.altura_m-a.altura_m)/L;
  sector.tramos.push({id:'f3-v'+i,red:'vial',desde:a.id,hasta:b.id,ancho_m:12.5,calzada_m:8,anden_m:2.25,carriles:2,pendiente,nivel:0,puntos,tipo:'carretera',nombre:'Corredor de Oriente'});
  sector.tramos.push({id:'f3-c'+i,red:'ciclovia',desde:a.id,hasta:b.id,ancho_m:4.5,pendiente,nivel:0,puntos,tipo:'troncal',nombre:'Ciclovía de Las Palmas',carriles_carrera:4,circulacion:{tipo:'lateral',vial:'f3-v'+i,offset_m:4,transicion_m:10}});
 }
 for(const [s,key,nombre,tipo] of [[0,'aeropuerto_oriente','Aeropuerto de Oriente','aeropuerto'],[600,'salida_oriente','Salida de Oriente','mirador'],[1800,'mirador_valle','Gran Ventana del Valle','mirador'],[3200,'mirador_sur','Segundo Mirador','mirador'],[4500,'entrada_poblado','Entrada a El Poblado','plaza']]){
  const p=muestra(r,s);celda(p.x,p.z).hitos.push({id:key,nombre,tipo,posicion:xy(p),altura_m:round(p.y),nota:'Hito de diseño, ubicación real pendiente de cotejo.'});
 }
 const sectores=[...map.values()].sort((a,b)=>a.id.localeCompare(b.id)),prop=new Map(nodos.map(n=>[n.id,id(...n.posicion)]));
 for(const s of sectores){
  const [x,z]=s.origen,alturas_m=[];
  for(let j=0;j<=50;j++)for(let i=0;i<=50;i++)alturas_m.push(alturaTerreno(r,x+i*10,z+j*10));
  s.relieve={nx:51,nz:51,alturas_m,fuente};
 }
 const limites=[Math.min(...sectores.map(s=>s.origen[0])),Math.min(...sectores.map(s=>s.origen[1])),Math.max(...sectores.map(s=>s.origen[0]+size)),Math.max(...sectores.map(s=>s.origen[1]+size))];
 const indice={version:1,tamano_m:size,nombre:'Corredor Oriente F3 (diseño)',descripcion:fuente,limites,costa:[],barrios:[],inicio:{posicion:nodos[0].posicion},sectores:sectores.map(s=>({id:s.id,url:s.id+'.json',x:s.origen[0]+250,z:s.origen[1]+250,dependencias:[...new Set(s.tramos.flatMap(t=>[prop.get(t.desde),prop.get(t.hasta)]))].filter(k=>k!==s.id).sort()}))};
 return {indice,sectores,ruta:r};
}
