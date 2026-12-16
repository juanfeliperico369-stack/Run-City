import {RedGPS,progreso,instruccion,rutaRestante,puntosCompactos} from './motor.js';   /* el GPS común del motor (5.7.0) */
import {decodificar,normalizarIndice} from '../../comun/sector-formato.js';
import {contraste} from './tema.js';
const ESCALAS=[10,20,50,100,200,500,1000,2000,5000];
/* colores del mapa grande (13‑dic): los del mapa de EnCicla, que el autor puso de ejemplo («el de EnCicla o el del Metro sí son
   buenos mapas, así que recrea lo igual y mejor»). La noche azul alrededor; el relieve verde sombreado y la ciudad de ladrillo y
   pizarra en la base (mapa-base.webp, de mundo/tuberia/mapa_base.py); encima, las vías claras y la carretera amarilla, el río
   azul, las líneas con su halo, la ruta rosada y los nombres en blanco con su borde azul. Antes (30‑nov a 12‑dic) era claro,
   como los de papel */
const C={noche:'#0b1a30',mar:['#164a78','#0f355c'],tierra:'#2f5a34',orilla:'#cfc4a6',parque:'#4f8f45',parqueBorde:'#3d7a37',agua:'#3f86c8',
 edificio:['#8a4a30','#805a4a','#56657c'],edificioBorde:'rgba(10,20,34,0.5)',
 local:['#141c28','#2b3240'],aeropuerto:['#1c2430','#9aa2ac'],avenida:['#0f1824','#e6e2d6'],carretera:['#2c2208','#f0d27a'],puente:['#2a3442','#ffffff'],
 ruta:['#0a2342','#ff2fb3'],tinta:'#ffffff',halo:'#0a2342',linea:'#0a2342',ciclo:['#f4f6f0','#2e9d55']};
const mismoMundo=(a,b)=>a===b;
/* ── A3 del pedido del autor del 12‑dic: el mapa nuevo de Run City (EnCicla 3D y El Metro 3D conservan su GPS) ──
   - las ciclorrutas verdes con su borde blanco, como se ven en el mundo (CICLORRUTA de mundo.js), en el mapa grande y en el radar;
   - el radar con los verdes, el agua y los lugares de cerca, y nítido: su lienzo del tamaño que tiene en la pantalla por los
     píxeles del celular (antes, 150 × 150 estirado a unos 124 puntos: con 2,6 píxeles por punto se veía borroso);
   - los lugares con íconos de una sola familia: un disco blanco con el aro y el dibujo del color de su clase, del mismo trazo.
     Se ven más o menos según el acercamiento (rango 0, de lejos; 3, solo de cerca) y no se pisan: si dos chocan, queda el de
     menor rango */
export const CICLO=['#f4f6f0','#2e9d55'];
export const ICONOS=Object.freeze({
 emblema:{color:'#8a5a2b',rango:0,nombre:'Lugar emblemático'},estadio:{color:'#c8453b',rango:0,nombre:'Estadio'},
 universidad:{color:'#2c6fbf',rango:1,nombre:'Universidad'},mirador:{color:'#7b5ea7',rango:1,nombre:'Mirador'},
 uva:{color:'#1f8fa3',rango:1,nombre:'UVA'},plaza:{color:'#a8762c',rango:1,nombre:'Plaza'},
 parque:{color:'#3f8a3a',rango:2,nombre:'Parque'},skate:{color:'#e07a2e',rango:2,nombre:'Skatepark'},bicis:{color:'#2e9d55',rango:2,nombre:'Estación de Las Bicis'},
 punto:{color:'#6b6b6b',rango:3,nombre:'Lugar'},cancha:{color:'#5a9a3c',rango:3,nombre:'Cancha'}});
/* la clase de ícono de un hito (su tipo) o de una pieza del valle (su modelo); null si no lleva */
const DE_TIPO={estacion_bicis:'bicis',mirador_valle:'mirador',mirador_cerro:'mirador',skatepark_4sur:'skate',campus_universidad:'universidad',estadio_abierto:'estadio',plaza_esculturas:'plaza',
 parque:'parque',uva:'uva',plaza:'plaza',edificio:'emblema',monumento:'emblema',punto:'punto',cancha:'cancha'};
export const claseIcono=t=>DE_TIPO[t]||null;
/* un ícono de la familia en (x, y), de radio r (px). Devuelve 1 (para las pruebas) */
export function iconoEn(ctx,clase,x,y,r){
 const I=ICONOS[clase];if(!I)return 0;const s=r*.62,c=I.color;
 ctx.save();ctx.translate(x,y);ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fillStyle='#ffffff';ctx.fill();ctx.lineWidth=Math.max(1.2,r*.2);ctx.strokeStyle=c;ctx.stroke();
 ctx.fillStyle=c;ctx.strokeStyle=c;ctx.lineWidth=Math.max(1,r*.17);ctx.lineJoin='round';ctx.lineCap='round';ctx.beginPath();
 switch(clase){
  case 'bicis':ctx.arc(-.48*s,.28*s,.36*s,0,Math.PI*2);ctx.moveTo(.84*s,.28*s);ctx.arc(.48*s,.28*s,.36*s,0,Math.PI*2);ctx.moveTo(-.48*s,.28*s);ctx.lineTo(-.08*s,-.42*s);ctx.lineTo(.48*s,.28*s);ctx.moveTo(-.48*s,.28*s);ctx.lineTo(.12*s,.28*s);ctx.lineTo(-.08*s,-.42*s);ctx.stroke();break;
  case 'parque':ctx.arc(0,-.2*s,.56*s,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.moveTo(0,.2*s);ctx.lineTo(0,.8*s);ctx.stroke();break;
  case 'mirador':ctx.moveTo(-.82*s,.6*s);ctx.lineTo(-.18*s,-.62*s);ctx.lineTo(.2*s,.04*s);ctx.lineTo(.42*s,-.3*s);ctx.lineTo(.86*s,.6*s);ctx.closePath();ctx.fill();break;
  case 'skate':ctx.moveTo(-.8*s,-.02*s);ctx.quadraticCurveTo(-.86*s,.2*s,-.62*s,.2*s);ctx.lineTo(.62*s,.2*s);ctx.quadraticCurveTo(.86*s,.2*s,.8*s,-.02*s);ctx.stroke();ctx.beginPath();ctx.arc(-.4*s,.5*s,.17*s,0,Math.PI*2);ctx.arc(.4*s,.5*s,.17*s,0,Math.PI*2);ctx.fill();break;
  case 'universidad':ctx.moveTo(0,-.62*s);ctx.lineTo(.86*s,-.18*s);ctx.lineTo(0,.24*s);ctx.lineTo(-.86*s,-.18*s);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(-.46*s,.02*s);ctx.lineTo(-.46*s,.5*s);ctx.quadraticCurveTo(0,.8*s,.46*s,.5*s);ctx.lineTo(.46*s,.02*s);ctx.stroke();break;
  case 'estadio':ctx.ellipse(0,0,.8*s,.54*s,0,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.ellipse(0,0,.34*s,.2*s,0,0,Math.PI*2);ctx.fill();break;
  case 'plaza':ctx.rect(-.6*s,-.6*s,1.2*s,1.2*s);ctx.stroke();ctx.beginPath();ctx.arc(0,0,.24*s,0,Math.PI*2);ctx.fill();break;
  case 'uva':ctx.moveTo(0,-.8*s);ctx.bezierCurveTo(.3*s,-.32*s,.62*s,-.02*s,.62*s,.3*s);ctx.arc(0,.3*s,.62*s,0,Math.PI);ctx.bezierCurveTo(-.62*s,-.02*s,-.3*s,-.32*s,0,-.8*s);ctx.fill();break;
  case 'emblema':ctx.moveTo(-.82*s,-.22*s);ctx.lineTo(0,-.78*s);ctx.lineTo(.82*s,-.22*s);ctx.closePath();ctx.fill();ctx.beginPath();for(const u of [-.5,0,.5]){ctx.moveTo(u*s,-.08*s);ctx.lineTo(u*s,.5*s);}ctx.moveTo(-.8*s,.68*s);ctx.lineTo(.8*s,.68*s);ctx.stroke();break;
  case 'cancha':ctx.rect(-.78*s,-.52*s,1.56*s,1.04*s);ctx.moveTo(0,-.52*s);ctx.lineTo(0,.52*s);ctx.stroke();break;
  default:ctx.arc(0,0,.36*s,0,Math.PI*2);ctx.fill();
 }
 ctx.restore();return 1;
}
/* los íconos de una lista de lugares {p:[x,z], clase, nombre}, sin pisarse: primero los de menor rango; proyectar(p) → [px, py].
   «hasta»: el rango más alto que se dibuja; «rotulos»: con su nombre debajo (de cerca). Devuelve cuántos dibujó */
export function iconosLugares(ctx,lugares,proyectar,r,hasta,ancho,alto,rotulos=false,ocupado=[]){
 const lista=lugares.filter(l=>ICONOS[l.clase]&&ICONOS[l.clase].rango<=hasta).sort((a,b)=>ICONOS[a.clase].rango-ICONOS[b.clase].rango);
 let n=0;const hechos=ocupado.slice(),lejos=(r*2.3)**2,nombres=[];
 for(const l of lista){const [x,y]=proyectar(l.p);if(x<-r||y<-r||x>ancho+r||y>alto+r)continue;
  if(hechos.some(h=>(h[0]-x)**2+(h[1]-y)**2<lejos))continue;hechos.push([x,y]);n+=iconoEn(ctx,l.clase,x,y,r);
  if(rotulos&&l.nombre){ctx.save();ctx.font='600 '+Math.round(r*1.05)+'px system-ui,sans-serif';
   /* el nombre, debajo, si no pisa otro nombre */
   const an=(ctx.measureText?.(l.nombre).width||l.nombre.length*r*.6)/2,caja=[x-an,y+r*1.2,x+an,y+r*2.5];
   if(!nombres.some(c=>c[0]<caja[2]&&caja[0]<c[2]&&c[1]<caja[3]&&caja[1]<c[3])){nombres.push(caja);ctx.textAlign='center';ctx.textBaseline='top';ctx.lineJoin='round';ctx.lineWidth=r*.46;ctx.strokeStyle=C.halo;ctx.strokeText(l.nombre,x,y+r*1.25);ctx.fillStyle=C.tinta;ctx.fillText(l.nombre,x,y+r*1.25);}
   ctx.restore();}}
 return n;
}
/* ── A‑4 de la F7 (6‑dic‑2026): el mapa y el radar también por la forma, no solo por el color ──
   - la ruta lleva flechas a lo largo: dicen hacia dónde ir y la separan de las avenidas, que también son amarillas;
   - el destino es un alfiler en el mapa y en el radar (antes, en el radar, un punto amarillo con el centro rojo);
   - cada línea del Transporte Público lleva su letra en el mapa (A, B, T, H, J, K, M y P), además de su color.
   Las tres devuelven cuántas marcas dibujaron (para las pruebas). */
export function flechasRuta(ctx,pts,proyectar,paso,tam,color,ancho,alto){
 if(!pts||pts.length<2)return 0;let resto=paso*.5,a=proyectar(pts[0]),n=0;
 ctx.save();ctx.lineJoin='round';ctx.lineCap='round';ctx.strokeStyle=color;ctx.lineWidth=Math.max(1,tam*.5);
 for(let i=1;i<pts.length;i++){
  const b=proyectar(pts[i]),dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);let s=resto;
  for(;s<=l;s+=paso){const x=a[0]+dx*s/l,y=a[1]+dy*s/l;if(x<-tam||y<-tam||x>ancho+tam||y>alto+tam)continue;
   const ux=dx/l,uy=dy/l;ctx.beginPath();ctx.moveTo(x-ux*tam*.55-uy*tam*.6,y-uy*tam*.55+ux*tam*.6);ctx.lineTo(x+ux*tam*.45,y+uy*tam*.45);ctx.lineTo(x-ux*tam*.55+uy*tam*.6,y-uy*tam*.55-ux*tam*.6);ctx.stroke();n++;}
  resto=s-l;a=b;
 }
 ctx.restore();return n;
}
export function alfilerEn(ctx,px,py,k=1){ctx.save();ctx.translate(px,py);ctx.scale(k,k);ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(-3,-7,-9,-10,-9,-17);ctx.arc(0,-17,9,Math.PI,0);ctx.bezierCurveTo(9,-10,3,-7,0,0);ctx.fillStyle='#d6402b';ctx.fill();ctx.strokeStyle='#ffffff';ctx.lineWidth=1.5;ctx.stroke();ctx.beginPath();ctx.arc(0,-17,3.4,0,Math.PI*2);ctx.fillStyle='#ffffff';ctx.fill();ctx.restore();return 1;}
export function placasLinea(ctx,pts,proyectar,letra,color,tam,paso,ancho,alto){
 if(!pts||pts.length<2||!letra)return 0;let resto=paso*.35,a=proyectar(pts[0]),n=0;
 const texto=contraste(color,'#ffffff')>=contraste(color,'#111111')?'#ffffff':'#111111';
 for(let i=1;i<pts.length;i++){
  const b=proyectar(pts[i]),dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);let s=resto;
  for(;s<=l;s+=paso){const x=a[0]+dx*s/l,y=a[1]+dy*s/l;if(x<tam||y<tam||x>ancho-tam||y>alto-tam)continue;
   ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x-tam/2,y-tam/2,tam,tam,tam*.25);else ctx.rect(x-tam/2,y-tam/2,tam,tam);
   ctx.fillStyle=color;ctx.fill();ctx.lineWidth=Math.max(1,tam*.1);ctx.strokeStyle='#ffffff';ctx.stroke();
   ctx.fillStyle=texto;ctx.font='900 '+Math.round(tam*.68)+'px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(letra,x,y+tam*.04);n++;}
  resto=s-l;a=b;
 }
 return n;
}
/* suaviza un polígono (Chaikin, dos pasadas): los barrios vienen de una rejilla de 80 m y se verían a escalones */
const suave=pts=>{let p=pts;for(let k=0;k<2;k++){const q=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];q.push([a[0]*0.75+b[0]*0.25,a[1]*0.75+b[1]*0.25],[a[0]*0.25+b[0]*0.75,a[1]*0.25+b[1]*0.75]);}p=q;}return p;};
/* ¿el punto está dentro del polígono? (el rayo par‑impar) */
const dentro=(p,pol)=>{let d=false;for(let i=0,j=pol.length-1;i<pol.length;j=i++){const [xi,zi]=pol[i],[xj,zj]=pol[j];if((zi>p[1])!==(zj>p[1])&&p[0]<(xj-xi)*(p[1]-zi)/(zj-zi)+xi)d=!d;}return d;};
/* los pedazos de un mismo lugar: con la misma clave (el nombre, o el id sin su «__sector»), los que quedan a menos de «r»
   metros uno de otro (en cadena) van juntos, y de cada grupo queda el pedazo más cercano a su promedio.
   Devuelve [{nombre, rep}] en el orden del abecedario */
const juntar=(cosas,pos,r,clave=c=>c.nombre)=>{const porClave=new Map(),out=[];for(const c of cosas){const k=clave(c),g=porClave.get(k);if(g)g.push(c);else porClave.set(k,[c]);}
 for(const g of porClave.values()){const nombre=g[0].nombre,sin=new Set(g);for(const semilla of g){if(!sin.has(semilla))continue;sin.delete(semilla);const grupo=[semilla];
  for(let i=0;i<grupo.length;i++){const a=pos(grupo[i]);for(const c of [...sin]){const b=pos(c);if(Math.hypot(a[0]-b[0],a[1]-b[1])<r){sin.delete(c);grupo.push(c);}}}
  const mx=grupo.reduce((s,c)=>s+pos(c)[0],0)/grupo.length,mz=grupo.reduce((s,c)=>s+pos(c)[1],0)/grupo.length,d=c=>Math.hypot(pos(c)[0]-mx,pos(c)[1]-mz);
  out.push({nombre,rep:grupo.reduce((a,c)=>d(c)<d(a)?c:a)});}}
 return out.sort((a,b)=>a.nombre.localeCompare(b.nombre,'es-CO'));};
/* los lugares distintos que se llaman igual: «· su barrio» (si lo tiene y los distingue) y si no, un número */
const rotular=(lista,barrio)=>{const veces=new Map(),ya=new Set();for(const x of lista)veces.set(x.nombre,(veces.get(x.nombre)||0)+1);
 return lista.map(x=>{let t=x.nombre;if(veces.get(t)>1){const b=barrio(x.rep);if(b&&b!==t&&!ya.has(t+' · '+b))t+=' · '+b;}let n=t,k=2;while(ya.has(n))n=t+' ('+(k++)+')';ya.add(n);return {nombre:n,rep:x.rep};});};
const barriosDe=ind=>(ind?.barrios||[]).filter(b=>b.poligono&&b.poligono.length>2).map((b,i)=>({id:b.id,nombre:b.nombre,poligono:suave(b.poligono),c:[b.poligono.reduce((s,p)=>s+p[0],0)/b.poligono.length,b.poligono.reduce((s,p)=>s+p[1],0)/b.poligono.length],tinte:i%4}));
/* el GPS: el botón «Mapa», el mapa grande y el minimapa de navegación.
   El mapa grande (pedidos del autor del 30‑nov):
   - abre al instante, centrado en el repartidor, con las calles que el juego ya cargó; la red completa llega después;
   - se arrastra con un dedo, se acerca pellizcando, con + y − o la rueda; ◎ vuelve al repartidor; un toque marca;
   - «🚀 Ir aquí» viaja a la calle más cercana del punto (irAqui);
   - arriba se elige la ciudad (Orbe o el Valle de Aburrá): se ve su mapa, se toca a dónde llegar y se viaja «✈ en avión» o
     «⛴ en barco», viendo el viaje (viajarA), sin ir antes al aeropuerto ni al puerto. */
export class GPS{
 constructor({indice,base,hud,posicion,pausar,mundos=null,mundoActual='aqui'}){
  Object.assign(this,{indice,base,hud,posicion,pausar,mundos,mundoActual});this.red=null;this.destino=null;this.destinoOtro=null;this.ruta=null;this.reloj=0;this.recalculos=0;this.mensaje='';this.activo=false;this.avance=null;this.guia=null;this.restante=null;
  this.porMundo=new Map();const W=this._datos(mundoActual);W.indice=indice;W.base=base;W.barrios=barriosDe(indice);this.barrios=W.barrios;this.mundoVista=mundoActual;
  this._transporte(W).catch(()=>{});   /* en el valle, las líneas del Transporte Público para el radar y el mapa (dos archivos pequeños) */
  const el=document.createElement('button');el.id='b-gps';el.className='b48';el.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-6-5.2-6-10a6 6 0 1 1 12 0c0 4.8-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/></svg><span>Mapa</span>';el.setAttribute('aria-label','Abrir mapa y GPS');document.getElementById('hud').append(el);el.onclick=()=>this.abrir();
  this.el=el;const mini=document.createElement('div');mini.id='gps-mini';mini.hidden=true;mini.innerHTML='<canvas width="150" height="150" aria-label="Radar: el mapa de las calles alrededor; tócalo para abrir el mapa"></canvas><span></span>';mini.onclick=()=>this.abrir();document.getElementById('hud').append(mini);this.mini=mini;this.mapaMini=mini.querySelector('canvas');this.label=mini.querySelector('span');
 }
 _datos(id){let W=this.porMundo.get(id);if(W)return W;const m=this.mundos?.find(m=>m.id===id);W={id,nombre:m?.nombre||'',icono:m?.icono||'',base:m?.base||null,indice:null,red:null,promesa:null,barrios:[],agua:[],parques:[],ciclo:[],lugares:[],vista:null};this.porMundo.set(id,W);return W;}
 async _indice(W){if(W.indice)return W.indice;const r=await fetch(W.base+'indice.json');if(!r.ok)throw Error('Índice de '+W.id);W.indice=normalizarIndice(await r.json());W.barrios=barriosDe(W.indice);return W.indice;}
 /* el Transporte Público en el mapa del valle (2‑dic): las líneas del Metro y del tranvía (rieles.json, con su color), los cables
    (cables.json) y sus estaciones; si un archivo no está, el mapa sigue sin él */
 async _transporte(W){if(W.transporte!==undefined||W.indice?.tipo!=='valle')return;W.transporte=null;
  const leer=async f=>{try{const r=await fetch(W.base+f);return r.ok?await r.json():null;}catch{return null;}};
  const [R,K,B]=await Promise.all([leer('rieles.json'),leer('cables.json'),leer('buses.json')]),col=R?.colores||{},gris='#5a6470',lineas=[],estaciones=[];
  for(const [id,ts] of Object.entries(R?.lineas||{}))for(const pts of ts)lineas.push({id,color:col[id]||gris,pts,cable:false});
  for(const e of W.indice.estaciones||[])estaciones.push({nombre:e.nombre,p:e.posicion,color:col[e.linea]||gris});
  for(const L of K?.lineas||[]){lineas.push({id:L.id,color:L.color||gris,pts:L.apoyos.map(a=>[a.x,a.z]),cable:true});for(const a of L.apoyos)if(a.estacion)estaciones.push({nombre:a.estacion,p:[a.x,a.z],color:L.color||gris});}
  /* (16‑dic) los buses (buses.json): las líneas, más delgadas; las estaciones, solo las del carril exclusivo (las paradas de los alimentadores no) */
  for(const L of B?.lineas||[]){const cor=L.tipo==='corredor';lineas.push({id:cor?L.id.replace(/^MP/,''):'',color:L.color||gris,pts:L.puntos.map(q=>[q[0],q[1]]),cable:false,bus:true,sinPlaca:!cor});if(cor)for(const q of L.paradas)estaciones.push({nombre:q.nombre,p:q.p,color:L.color||gris});}
  W.transporte={lineas,estaciones};}
 /* la red de calles de todos los sectores de un mundo (12 a la vez): las rutas, los lugares con calle, el agua y los parques */
 async cargar(W=this._datos(this.mundoActual)){
  if(W.red)return W.red;if(W.promesa)return W.promesa;
  W.promesa=(async()=>{const ind=await this._indice(W),ss=[],S=ind.sectores;await this._transporte(W);
   /* el valle (2‑dic): la red del GPS viene en un solo archivo liviano (red-gps.json, de mundo/tuberia/valle/red_gps.py), unas 20 veces
      más liviano que bajar los sectores enteros con sus edificios (166 MB con el valle urbano); si no está, se baja por sectores */
   if(ind.red_gps){const r=await fetch(W.base+ind.red_gps);if(r.ok){const d=await r.json();const pts=puntosCompactos;
    if(ind.tipo==='embalse'&&d.terreno){
     const t=d.terreno,bytes=atob(t.tierra),c=document.createElement('canvas');c.width=t.ancho;c.height=t.alto;
     const ctx=c.getContext('2d'),im=ctx.createImageData(t.ancho,t.alto);
     for(let i=0;i<t.ancho*t.alto;i++){if(!(bytes.charCodeAt(i>>3)&(1<<(i&7))))continue;const j=i*4;im.data[j]=47;im.data[j+1]=90;im.data[j+2]=52;im.data[j+3]=255;}
     ctx.putImageData(im,0,0);W.terreno={imagen:c,...t};
    }
    for(const p of d.parques||[])W.parques.push(pts(p,0));for(const a of d.agua||[])W.agua.push(a.poligono?{poligono:a.poligono}:{puntos:pts(a.p,0),ancho:a.a});
    for(const v of d.verdes||[])W.parques.push(pts(v,0));for(const c of d.ciclo||[])W.ciclo.push(pts(c,0));   /* (12‑dic, A3) */
    for(const h of d.hitos||[]){const k=claseIcono(h[4]);if(k)W.lugares.push({nombre:h[1],p:[h[2],h[3]],clase:k});}
    W.red=RedGPS.desdeArchivo(d);if(W.id===this.mundoActual)this.red=W.red;return W.red;}}
const vistosC=new Set();
for(let i=0;i<S.length;i+=12){const lote=await Promise.all(S.slice(i,i+12).map(async s=>{const r=await fetch(W.base+s.url);if(!r.ok)throw Error('Sector '+s.id);const d=decodificar(await r.json());
    for(const t of d.tramos||[])if(t.red==='ciclovia'&&t.puntos?.length>1&&!vistosC.has(t.id)){vistosC.add(t.id);W.ciclo.push(t.puntos.map(p=>[p[0],p[1]]));}
    for(const h of d.hitos||[]){const k=h.nombre&&h.posicion?claseIcono(h.tipo):null;if(k)W.lugares.push({nombre:h.nombre,p:h.posicion,clase:k});}
    for(const h of d.hitos||[])if((h.tipo==='parque'||(h.tipo==='verde'&&(h.area_m2||0)>=300))&&h.poligono)W.parques.push(h.poligono);   /* (9‑dic) y el verde del valle (verde.py) */
    for(const a of d.agua||[]){if(a.tipo==='laguna'&&a.poligono)W.agua.push({poligono:a.poligono});else if(a.puntos)W.agua.push({puntos:a.puntos.map(p=>[p[0],p[1]]),ancho:a.ancho_m||Math.max(...a.puntos.map(p=>p[3]||0))||8});}
    return {hitos:(d.hitos||[]).map(({id,nombre,posicion})=>({id,nombre,posicion})),tramos:(d.tramos||[]).filter(t=>t.red==='vial').map(({id,desde,hasta,puntos,red,nivel,sentido,oneway,ancho_m,tipo})=>({id,desde,hasta,puntos,red,nivel,sentido,oneway,ancho_m,tipo}))};}));ss.push(...lote);}
   W.red=new RedGPS(ss);if(W.id===this.mundoActual)this.red=W.red;return W.red;})().catch(e=>{W.promesa=null;throw e;});return W.promesa;
 }
 marcar(p,nombre='Punto del mapa'){this.tRecalculo=0;this.entroRuta=false;this.avance=null;this.guia=null;this._g=null;this.destino={p,nombre};this._rutear();return this.activo;}
 _rutear(){if(!this.destino)return;this.ruta=this.red?this.red.ruta(this.posicion(),this.destino.p):null;this.activo=!!this.ruta;this.restante=this.ruta?this.ruta.metros:null;this.mensaje=this.ruta?'Ruta lista':this.red?'No hay conexión vial próxima':'Cargando la red de calles…';}
 cancelar(){this.destino=null;this.ruta=null;this.activo=false;this.avance=null;this.guia=null;this.restante=null;this._g=null;this.mini.classList.remove('con-ruta');this.mensaje='';}
 async abrir(){
  if(this.bloqueado?.()||this.hud.panelAbierto)return;
  this.pausar(true);this.mundoVista=this.mundoActual;this.destinoOtro=null;
  const varios=(this.mundos?.length||0)>1;
  /* (13‑dic) a pantalla completa, como el de EnCicla: el mapa arriba, con +, − y ◎ a la derecha y el aviso abajo; debajo (o al lado,
     con el celular de lado) la hoja con las ciudades, la lista de lugares y lo que se hace con el destino */
  const panel=this.hud.abrirPanel('Mapa','<div class="gps-lista">'
   +'<div id="gps-marco"><canvas id="gps-mapa" aria-label="Mapa: arrastra para moverte, pellizca para acercarte y toca para marcar"></canvas>'
   +'<div class="gps-zoom"><button id="gps-mas" class="b48" aria-label="Acercar">+</button><button id="gps-menos" class="b48" aria-label="Alejar">−</button><button id="gps-yo" class="b48" aria-label="Centrar en mí">◎</button></div>'
   +'<p id="gps-estado" aria-live="polite"></p></div>'
   +'<div class="gps-hoja">'
   +(varios?'<div class="gps-mundos" role="tablist" aria-label="Elige la ciudad">'+this.mundos.map(m=>'<button role="tab" id="gps-mundo-'+m.id+'" class="b48" data-mundo="'+m.id+'">'+m.icono+' '+m.nombre+'</button>').join('')+'</div>':'')
   +'<div class="gps-buscar"><input id="gps-buscar" type="search" placeholder="Buscar un lugar" aria-label="Buscar un lugar" autocomplete="off" enterkeyhint="search"><div id="gps-resultados" role="list" aria-label="Lugares que coinciden" hidden></div></div>'
   +'<label class="gps-lugar"><span>Lugar</span><select id="gps-lugar"></select></label>'
   +'<div class="gps-acciones">'
   +(this.irAqui?'<button id="gps-saltar" class="b48 primario" disabled>🚀 Ir aquí</button>':'')
   +'<div class="gps-fila" id="gps-aqui"><button id="gps-ir" class="b48 seguir" disabled>▶ Seguir ruta</button><button id="gps-cancelar" class="b48">Quitar destino</button></div>'
   +(varios&&this.viajarA?'<div class="gps-fila" id="gps-viajes" hidden><button id="gps-avion" class="b48 primario">✈ En avión</button><button id="gps-barco" class="b48 primario">⛴ En barco</button></div>':'')
   +'</div></div></div>',()=>{this._repintar=null;this.pausar(false);},'mapa');
  const $=s=>panel.querySelector(s),mapa=$('#gps-mapa'),estado=$('#gps-estado'),sel=$('#gps-lugar'),ir=$('#gps-ir'),saltar=$('#gps-saltar'),viajes=$('#gps-viajes'),aqui=$('#gps-aqui');
  const dpr=Math.min(3,devicePixelRatio||1),MIN=0.35;
  /* la vista de cada ciudad: la propia, centrada en el repartidor; la otra, entera (sus barrios se ven de una vez) */
  const W=()=>this._datos(this.mundoVista),V=()=>{const w=W();if(!w.vista){if(mismoMundo(w.id,this.mundoActual)){const p=this.posicion();w.vista={cx:p[0],cz:p[1],mpp:2.4};}else{const L=w.indice.limites;w.vista={cx:(L[0]+L[2])/2,cz:(L[1]+L[3])/2,mpp:max()};}}return w.vista;};
  const max=()=>{const L=W().indice.limites;return Math.max((L[2]-L[0])/(mapa.clientWidth||300),(L[3]-L[1])/(mapa.clientHeight||200))*1.15;};
  { const w=this._datos(this.mundoActual),yo=this.posicion();if(w.vista){w.vista.cx=yo[0];w.vista.cz=yo[1];} }
  this.capas=this.capasCargadas?.()||{vias:[],edificios:[],parques:[],agua:[],ciclo:[],lugares:[],verdes:[]};
  const pintar=()=>{if(!W().indice||!mapa.isConnected)return;const r=mapa.getBoundingClientRect(),w=Math.round(r.width*dpr),h=Math.round(r.height*dpr);if(w>0&&h>0&&(mapa.width!==w||mapa.height!==h)){mapa.width=w;mapa.height=h;}this.pintarMapa(mapa,V(),dpr,W());};
  this._repintar=()=>pintar();
  const alCambiar=()=>{if(mapa.isConnected)requestAnimationFrame(pintar);else removeEventListener('resize',alCambiar);};addEventListener('resize',alCambiar);
  const aMundo=(px,py)=>{const r=mapa.getBoundingClientRect(),v=V();return [v.cx+(px-r.left-r.width/2)*v.mpp,v.cz-(py-r.top-r.height/2)*v.mpp];};
  const zoom=(f,px,py)=>{const r=mapa.getBoundingClientRect(),v=V();if(px===undefined){px=r.left+r.width/2;py=r.top+r.height/2;}const a=aMundo(px,py);v.mpp=Math.min(max(),Math.max(MIN,v.mpp*f));const b=aMundo(px,py);v.cx+=a[0]-b[0];v.cz+=a[1]-b[1];pintar();};
  const aqui_=()=>mismoMundo(this.mundoVista,this.mundoActual);
  const actualizar=()=>{
   pintar();const w=W();
   for(const b of panel.querySelectorAll('[data-mundo]')){const on=b.dataset.mundo===this.mundoVista;b.classList.toggle('activo',on);b.setAttribute('aria-selected',on?'true':'false');}
   if(saltar)saltar.hidden=!aqui_();aqui.hidden=!aqui_();if(viajes)viajes.hidden=aqui_();
   /* el aviso de abajo, como el de EnCicla: qué hacer, o a dónde va la ruta y cuánto falta */
   const dist=m=>m>=1000?(m/1000).toLocaleString('es-CO',{maximumFractionDigits:1})+' km':Math.round(m)+' m';
   if(aqui_()){estado.textContent=this.destino?'📍 '+this.destino.nombre+(this.ruta?' · '+dist(this.ruta.metros)+' por calles':this.red?' · sin ruta por calles: usa «Ir aquí»':''):'Toca el mapa para marcar a dónde ir';ir.disabled=!this.activo;if(saltar)saltar.disabled=!this.destino;}
   else estado.textContent=this.destinoOtro?'📍 Llegas a '+this.destinoOtro.nombre+': elige avión o barco':'Toca a dónde llegar en '+w.nombre+', o viaja a su llegada';
  };
  /* la lista de lugares del mundo que se ve: los barrios ya; los lugares con calle cuando llega su red.
     (5‑dic) Sin nombres repetidos: en Orbe II un barrio va partido en varios sectores (la Cordillera de la Bruma en 9 pedazos)
     y una playa en 3; los pedazos cercanos van en una sola opción, a su pedazo del centro. Los lugares distintos que se llaman
     igual (los barrios homónimos del valle, las 7 «Pista del Señor Lugares») se distinguen por su barrio o por un número */
  /* (14‑dic, el autor) además de la lista, un buscador: se escribe parte del nombre (sin importar tildes ni mayúsculas) y se toca el lugar */
  const buscador=$('#gps-buscar'),resultados=$('#gps-resultados'),plano=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  /* (16‑dic) la lista se pone al día sin rehacerse: cuando llega la red del GPS con más lugares, los botones que ya estaban siguen
     siendo los mismos y en su sitio (el toque que iba a uno no se pierde ni cae en otro) y los nuevos se suman */
  const buscar=()=>{const q=plano(buscador.value.trim());if(!q){resultados.replaceChildren();resultados.hidden=true;return;}const palabras=q.split(/\s+/);
   const hallados=[...sel.options].filter(o=>o.value&&palabras.every(w=>plano(o.textContent).includes(w))).slice(0,8);
   const ya=new Map([...resultados.querySelectorAll('button')].map(b=>[b.dataset.v,b]));
   const filas=hallados.map(o=>{let b=ya.get(o.value);if(!b){b=document.createElement('button');b.type='button';b.setAttribute('role','listitem');b.dataset.v=o.value;}
    if(b.textContent!==o.textContent)b.textContent=o.textContent;b.onclick=()=>{sel.value=o.value;sel.onchange();resultados.hidden=true;};return b;});
   if(!hallados.length){const t=resultados.querySelector('p')||document.createElement('p');t.textContent='Ningún lugar se llama así';filas.push(t);}
   filas.forEach((f,i)=>{const actual=resultados.children[i];if(actual!==f)resultados.insertBefore(f,actual||null);});
   while(resultados.children.length>filas.length)resultados.lastElementChild.remove();
   resultados.hidden=false;};
  buscador.oninput=buscar;buscador.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();resultados.querySelector('button')?.click();}};
  const llenar=()=>{const w=W();sel.innerHTML='';const op=(v,t)=>{const o=document.createElement('option');o.value=v;o.textContent=t;sel.append(o);};op('','Selecciona un lugar');
   for(const {nombre,rep} of rotular(juntar(w.barrios,b=>b.c,800),()=>''))op('barrio:'+rep.id,'Barrio · '+nombre);
   /* (2‑dic) las estaciones del Metro, del tranvía y de los cables, una por nombre: el GPS lleva hasta ellas */
   if(w.transporte){const ya=new Set();for(const e of [...w.transporte.estaciones].sort((a,b)=>a.nombre.localeCompare(b.nombre,'es-CO'))){if(ya.has(e.nombre))continue;ya.add(e.nombre);op('estacion:'+e.nombre,'Estación · '+e.nombre);}}
   if(w.red){if(!w.conectados)w.conectados=w.red.hitos.filter(h=>{const c=w.red.cerca(h.p);return c&&c.m<=80;}).sort((a,b)=>a.nombre.localeCompare(b.nombre,'es-CO'));
    for(const {nombre,rep} of rotular(juntar(w.conectados,h=>h.p,Infinity,h=>String(h.id).split('__')[0]),h=>w.barrios.find(b=>dentro(h.p,b.poligono))?.nombre||''))op(rep.id,nombre);}if(buscador.value)buscar();};
  sel.onchange=()=>{const v=sel.value,w=W();let h=null;if(v.startsWith('barrio:')){const b=w.barrios.find(b=>'barrio:'+b.id===v);if(b)h={p:b.c,nombre:b.nombre};}
   else if(v.startsWith('estacion:')){const e=w.transporte?.estaciones.find(e=>'estacion:'+e.nombre===v);if(e)h={p:e.p,nombre:'Estación '+e.nombre};}else{const x=w.red&&w.red.hitos.find(x=>x.id===v);if(x)h={p:x.p,nombre:x.nombre};}
   if(!h)return;if(aqui_())this.marcar(h.p,h.nombre);else this.destinoOtro={mundo:w.id,p:h.p,nombre:h.nombre};const vv=V();vv.cx=h.p[0];vv.cz=h.p[1];actualizar();};
  const traerRed=w=>{this.cargar(w).then(()=>{if(!mapa.isConnected)return;if(w.id===this.mundoActual)this._rutear();if(w.id===this.mundoVista){const val=sel.value;llenar();sel.value=val;if(aqui_()&&this.destino&&w.conectados){const act=w.conectados.find(h=>h.nombre===this.destino.nombre);if(act)sel.value=act.id;}}actualizar();}).catch(()=>{if(mapa.isConnected&&w.id===this.mundoVista)estado.textContent='La red de calles no cargó: el mapa y los viajes siguen sirviendo.';});};
  const verMundo=async id=>{this.mundoVista=id;const w=W();try{await this._indice(w);}catch(e){estado.textContent='No se pudo abrir el mapa de '+w.nombre+'.';return;}if(!mapa.isConnected)return;llenar();actualizar();traerRed(w);};
  for(const b of panel.querySelectorAll('[data-mundo]'))b.onclick=()=>verMundo(b.dataset.mundo);
  /* los gestos: un dedo mueve, dos acercan (alrededor del punto medio), un toque sin moverse marca */
  const dedos=new Map();let gesto=null;
  const empezar=movio=>{const v=V();gesto={inicio:[...dedos.values()].map(p=>({...p})),cx:v.cx,cz:v.cz,mpp:v.mpp,movio};};
  mapa.onpointerdown=e=>{try{mapa.setPointerCapture(e.pointerId);}catch(err){}dedos.set(e.pointerId,{x:e.clientX,y:e.clientY});empezar(dedos.size>1);};
  mapa.onpointermove=e=>{
   if(!dedos.has(e.pointerId)||!gesto)return;dedos.set(e.pointerId,{x:e.clientX,y:e.clientY});const ps=[...dedos.values()],r=mapa.getBoundingClientRect(),v=V();
   if(ps.length===1&&gesto.inicio.length===1){const dx=ps[0].x-gesto.inicio[0].x,dy=ps[0].y-gesto.inicio[0].y;if(Math.hypot(dx,dy)>7)gesto.movio=true;if(gesto.movio){v.cx=gesto.cx-dx*v.mpp;v.cz=gesto.cz+dy*v.mpp;pintar();}}
   else if(ps.length>=2&&gesto.inicio.length>=2){
    const [a0,b0]=gesto.inicio,d0=Math.hypot(a0.x-b0.x,a0.y-b0.y)||1,d1=Math.hypot(ps[0].x-ps[1].x,ps[0].y-ps[1].y)||1,m0={x:(a0.x+b0.x)/2,y:(a0.y+b0.y)/2},m1={x:(ps[0].x+ps[1].x)/2,y:(ps[0].y+ps[1].y)/2};
    const wx=gesto.cx+(m0.x-r.left-r.width/2)*gesto.mpp,wz=gesto.cz-(m0.y-r.top-r.height/2)*gesto.mpp;
    v.mpp=Math.min(max(),Math.max(MIN,gesto.mpp*d0/d1));v.cx=wx-(m1.x-r.left-r.width/2)*v.mpp;v.cz=wz+(m1.y-r.top-r.height/2)*v.mpp;gesto.movio=true;pintar();
   }
  };
  const soltar=e=>{if(!dedos.has(e.pointerId))return;const era=gesto;dedos.delete(e.pointerId);
   if(era&&!era.movio&&!dedos.size&&e.type==='pointerup'){const p=aMundo(e.clientX,e.clientY);if(aqui_())this.marcar(p);else this.destinoOtro={mundo:this.mundoVista,p,nombre:'el punto marcado'};actualizar();}
   if(dedos.size)empezar(true);else gesto=null;};
  mapa.onpointerup=soltar;mapa.onpointercancel=soltar;
  mapa.onwheel=e=>{e.preventDefault();zoom(e.deltaY>0?1.25:0.8,e.clientX,e.clientY);};
  $('#gps-mas').onclick=()=>zoom(0.6);$('#gps-menos').onclick=()=>zoom(1/0.6);
  $('#gps-yo').onclick=()=>{if(!aqui_()){verMundo(this.mundoActual);return;}const p=this.posicion(),v=V();v.cx=p[0];v.cz=p[1];pintar();};
  /* «🚀 Ir aquí»: el juego carga el lugar y deja al repartidor en la calle más cercana del punto (no espera la red) */
  if(saltar)saltar.onclick=()=>{if(!this.destino)return;const {p,nombre}=this.destino;this.cancelar();this.hud.alCerrarPanel=null;this.hud.cerrarPanel();this.irAqui(p,nombre);};
  const viajar=modo=>{const w=W(),d=this.destinoOtro;this.hud.alCerrarPanel=null;this.hud.cerrarPanel();this.viajarA({mundo:w.id,punto:d?d.p:null,nombre:d?d.nombre:'',modo});};
  if(viajes){$('#gps-avion').onclick=()=>viajar('avion');$('#gps-barco').onclick=()=>viajar('barco');}
  ir.onclick=()=>this.hud.cerrarPanel();$('#gps-cancelar').onclick=()=>{this.cancelar();actualizar();};
  llenar();actualizar();requestAnimationFrame(()=>{if(mapa.isConnected)actualizar();});
  traerRed(this._datos(this.mundoActual));
 }
 /* el mapa grande del mundo W con la vista V: tierra y mar (o solo tierra en el valle), los barrios, los parques, el agua, los
    edificios (de cerca), las calles por jerarquía, la ruta, el destino, el repartidor, los nombres, la brújula y la escala */
 pintarMapa(c,V,dpr,W){
  const ctx=c.getContext('2d'),w=c.width,h=c.height,k=dpr/V.mpp,X=x=>w/2+(x-V.cx)*k,Y=z=>h/2-(z-V.cz)*k;
  const ancho=w/k,alto=h/k,x0=V.cx-ancho/2,x1=V.cx+ancho/2,z0=V.cz-alto/2,z1=V.cz+alto/2;
  const caja=(o,pts)=>{let b=o._caja;if(!b){b=o._caja=[Infinity,Infinity,-Infinity,-Infinity];for(const p of pts){if(p[0]<b[0])b[0]=p[0];if(p[1]<b[1])b[1]=p[1];if(p[0]>b[2])b[2]=p[0];if(p[1]>b[3])b[3]=p[1];}}return b[2]>=x0&&b[0]<=x1&&b[3]>=z0&&b[1]<=z1;};
  const camino=(pts,cerrar)=>{ctx.beginPath();for(let i=0;i<pts.length;i++){const v=pts[i];i?ctx.lineTo(X(v[0]),Y(v[1])):ctx.moveTo(X(v[0]),Y(v[1]));}if(cerrar)ctx.closePath();};
  const trazo=(pts,color,grosor)=>{if(pts.length<2)return;camino(pts,false);ctx.strokeStyle=color;ctx.lineWidth=grosor;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke();};
  const aqui=mismoMundo(W.id,this.mundoActual),valle=W.indice.tipo==='valle',B=this._base(W),conBase=!!B?.img,lejos=V.mpp>=5;
  /* el fondo: la noche azul del mapa de EnCicla; las islas y el embalse, con su mar */
  ctx.fillStyle=C.noche;ctx.fillRect(0,0,w,h);
  if(!valle){const g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,C.mar[0]);g.addColorStop(1,C.mar[1]);ctx.fillStyle=g;ctx.fillRect(0,0,w,h);}
  /* (13‑dic) la base: el relieve verde sombreado, la ciudad de ladrillo y pizarra con sus calles, los verdes y el agua, de una imagen
     (mundo/tuberia/mapa_base.py); mientras llega, la tierra lisa */
  if(conBase){const m=B.m;ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(B.img,X(m.x0),Y(m.z1),m.ancho*m.m_px*k,m.alto*m.m_px*k);ctx.restore();}
  else if(valle){ctx.fillStyle=C.tierra;ctx.fillRect(0,0,w,h);}
  /* (13‑dic) de cerca, la ciudad nítida: las teselas de detalle (5 m por píxel) encima de la base; entran de a poco entre 6 y 4,5 m
     por píxel, y las que faltan se bajan al verlas */
  if(conBase&&B.m.detalle&&V.mpp<6){const m=B.m,d=m.detalle,lado=d.m_px*d.tesela;ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.globalAlpha=Math.min(1,(6-V.mpp)/1.5);
   for(let j=Math.floor((m.z1-z1)/lado);j<=Math.floor((m.z1-z0)/lado);j++)for(let i=Math.floor((x0-m.x0)/lado);i<=Math.floor((x1-m.x0)/lado);i++){const t=this._tesela(W,B,i,j);if(!t)continue;
    const a=Math.floor(X(m.x0+i*lado)),b=Math.floor(Y(m.z1-j*lado));ctx.drawImage(t,a,b,Math.ceil(X(m.x0+(i+1)*lado))-a,Math.ceil(Y(m.z1-(j+1)*lado))-b);}
   ctx.restore();}
  else{if(W.indice.tipo==='embalse'&&W.terreno){const t=W.terreno;ctx.save();ctx.imageSmoothingEnabled=true;ctx.drawImage(t.imagen,X(0),Y(t.norte_m),t.ancho*t.paso_m*k,t.alto*t.paso_m*k);ctx.restore();}
   const costa=W.indice.costa;if(costa?.length){camino(costa,true);ctx.fillStyle=C.tierra;ctx.fill();ctx.strokeStyle=C.orilla;ctx.lineWidth=3*dpr;ctx.stroke();}}
  /* los parques y los verdes: de lejos ya van en la base; de cerca, nítidos */
  if(!conBase||!lejos){const parques=W.red?W.parques:aqui?this.capas.parques:[];
   for(const p of parques){if(!caja(p,p))continue;camino(p,true);ctx.fillStyle=C.parque;ctx.fill();if(V.mpp<2.5){ctx.strokeStyle=C.parqueBorde;ctx.lineWidth=1*dpr;ctx.stroke();}}
   /* (12‑dic, A3) de cerca, también los verdes chicos de lo cargado (el archivo liviano solo trae los de 2 000 m² o más) */
   if(aqui&&V.mpp<4)for(const p of this.capas.verdes||[]){if(!caja(p,p))continue;camino(p,true);ctx.fillStyle=C.parque;ctx.fill();}}
  const agua=W.red?W.agua:aqui?this.capas.agua:[];
  for(const a of agua){if(!a.poligono||!caja(a,a.poligono))continue;camino(a.poligono,true);ctx.fillStyle=C.agua;ctx.fill();}
  /* los ríos van encima de las calles y debajo de los puentes: de lejos, las autopistas de las orillas los tapaban */
  const rios=agua.filter(a=>!a.poligono&&caja(a,a.puntos)),pintarRios=()=>{for(const a of rios)trazo(a.puntos,C.agua,Math.max(3.2*dpr,a.ancho*k));};
  /* los edificios de lo cargado, de cerca: el ladrillo de las casas, el de los medianos y la pizarra de las torres */
  if(aqui&&V.mpp<1.6)for(const e of this.capas.edificios){if(!caja(e,e))continue;camino(e,true);const p=e.pisos||1;ctx.fillStyle=C.edificio[p<=3?0:p<=7?1:2];ctx.fill();if(V.mpp<0.9){ctx.strokeStyle=C.edificioBorde;ctx.lineWidth=1*dpr;ctx.stroke();}}
  /* las calles: primero los bordes y luego el relleno, de las locales a las carreteras; los puentes encima. De lejos, con la base,
     solo las principales, como en EnCicla (las locales ya van en la base) */
  const tramos=(W.red?W.red.tramos:aqui?this.capas.vias:[]).filter(t=>caja(t,t.puntos));
  const clase=t=>t.nivel>=1?'puente':t.tipo==='pista'||t.tipo==='rodaje'||t.tipo==='plataforma'?'aeropuerto':t.tipo==='carretera'?'carretera':t.tipo==='avenida'?'avenida':'local';
  const anchoDe=t=>clase(t)==='aeropuerto'?Math.max(2.2*dpr,(t.ancho_m||20)*k):Math.min(11*dpr,Math.max((clase(t)==='local'?1:clase(t)==='carretera'?2.2:1.7)*dpr,(t.ancho_m||7)*k*0.85));
  for(const capa of ['aeropuerto','local','avenida','carretera','puente']){if(capa==='puente')pintarRios();if(capa==='local'&&conBase&&lejos)continue;const ts=tramos.filter(t=>clase(t)===capa&&!(capa==='puente'&&conBase&&lejos&&t.tipo!=='avenida'&&t.tipo!=='carretera'));if(!ts.length)continue;const [borde,relleno]=C[capa];
   /* (13‑dic, minimalista) sin bordes, como las vías del mapa de EnCicla: las locales oscuras entre las manzanas, las principales
      claras y las carreteras amarillas; solo los puentes y el aeropuerto llevan su borde */
   if(capa==='puente'||capa==='aeropuerto')for(const t of ts)trazo(t.puntos,borde,anchoDe(t)+2*dpr);for(const t of ts)trazo(t.puntos,relleno,anchoDe(t));}
  /* (12‑dic, A3) las ciclorrutas: verdes con su borde blanco, encima de las calles (van por el separador o el andén de las avenidas) */
  const ciclo=(W.red?W.ciclo:aqui?this.capas.ciclo||[]:[]).filter(c=>caja(c,c));
  if(ciclo.length){const g=Math.max(1.8*dpr,Math.min(4.5*dpr,2.5*k));for(const c of ciclo)trazo(c,C.ciclo[0],g+1.6*dpr);for(const c of ciclo)trazo(c,C.ciclo[1],g);}
  /* el Transporte Público: cada línea de su color sobre el halo azul (los cables, a trazos), las estaciones y sus nombres de cerca */
  const T=W.transporte;
  if(T){for(const l of T.lineas){if(!caja(l,l.pts))continue;const g=(l.cable?2.6:l.bus?2.2:4)*dpr;trazo(l.pts,C.linea,g+3*dpr);if(l.cable)ctx.setLineDash([6*dpr,4*dpr]);trazo(l.pts,l.color,g);ctx.setLineDash([]);}
   if(V.mpp<10){const r=(V.mpp<3?4.5:3)*dpr,ya=new Set();for(const e of T.estaciones){const px=X(e.p[0]),py=Y(e.p[1]);if(px<-20||px>w+20||py<-20||py>h+20)continue;
     ctx.beginPath();ctx.arc(px,py,r,0,Math.PI*2);ctx.fillStyle='#ffffff';ctx.fill();ctx.lineWidth=2*dpr;ctx.strokeStyle=e.color;ctx.stroke();
     if(V.mpp<2.5&&!ya.has(e.nombre)){ya.add(e.nombre);ctx.font='700 '+Math.round(10.5*dpr)+'px system-ui,sans-serif';ctx.textAlign='left';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.lineWidth=3.2*dpr;ctx.strokeStyle=C.halo;ctx.strokeText(e.nombre,px+r+3*dpr,py);ctx.fillStyle=C.tinta;ctx.fillText(e.nombre,px+r+3*dpr,py);}}}}
  /* la letra de cada línea, cada tanto a lo largo (A‑4): para quien no distingue el naranja de la B del verde del tranvía */
  if(T)for(const l of T.lineas){if(l.sinPlaca||!caja(l,l.pts))continue;placasLinea(ctx,l.pts,v=>[X(v[0]),Y(v[1])],String(l.id||'').slice(0,2),l.color,15*dpr,240*dpr,w,h);}
  /* (12‑dic, A3) los lugares, con los íconos de la familia: de lejos los grandes; de cerca todos, con su nombre */
  { const L=[...(W.red?W.lugares:aqui?this.capas.lugares||[]:[]),...(aqui?this.piezasMapa||[]:[])],hasta=V.mpp<1.2?3:V.mpp<3?2:V.mpp<9?1:0;
   this._iconosMapa=iconosLugares(ctx,L,v=>[X(v[0]),Y(v[1])],(V.mpp<1.5?9:7.5)*dpr,hasta,w,h,V.mpp<1.2); }
  /* la ruta: rosada, como la de EnCicla, sobre su borde azul y con las flechas blancas (A‑4) */
  if(aqui&&this.ruta){const pts=this.ruta.puntos;trazo(pts,C.ruta[0],9*dpr);trazo(pts,C.ruta[1],5.5*dpr);flechasRuta(ctx,pts,v=>[X(v[0]),Y(v[1])],34*dpr,3.6*dpr,'#ffffff',w,h);}
  /* los nombres: de cerca, los barrios; de lejos, los municipios en mayúsculas (los de EnCicla) */
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
  /* (13‑dic, minimalista) los barrios solo de cerca y sin montarse uno sobre otro (como el «room» del mapa de EnCicla) */
  if(V.mpp<3.2){ctx.font='700 '+Math.round(10.5*dpr)+'px system-ui,sans-serif';const ya=[];
   for(const b of W.barrios){const px=X(b.c[0]),py=Y(b.c[1]);if(px<0||px>w||py<0||py>h)continue;const bw=ctx.measureText(b.nombre).width+8*dpr,bh=16*dpr;
    if(ya.some(r=>Math.abs(r[0]-px)<(r[2]+bw)/2&&Math.abs(r[1]-py)<(r[3]+bh)/2))continue;ya.push([px,py,bw,bh]);
    ctx.lineWidth=3*dpr;ctx.strokeStyle=C.halo;ctx.strokeText(b.nombre,px,py);ctx.fillStyle='#e9eef5';ctx.fillText(b.nombre,px,py);}}
  const munis=W.indice.mapa_base?.municipios;
  if(munis&&V.mpp>=9){ctx.font='900 '+Math.round(14*dpr)+'px system-ui,sans-serif';
   for(const [n,x,z] of munis){const px=X(x),py=Y(z);if(px<-60*dpr||px>w+60*dpr||py<0||py>h)continue;const t=n.toLocaleUpperCase('es-CO');ctx.lineWidth=4.5*dpr;ctx.strokeStyle=C.halo;ctx.strokeText(t,px,py);ctx.fillStyle='#ffffff';ctx.fillText(t,px,py);}}
  /* el destino: un alfiler rojo */
  const alfiler=p=>alfilerEn(ctx,X(p[0]),Y(p[1]),dpr);
  if(aqui&&this.destino)alfiler(this.ruta?.destino||this.destino.p);
  if(!aqui&&this.destinoOtro&&this.destinoOtro.mundo===W.id)alfiler(this.destinoOtro.p);
  /* el repartidor: la flecha blanca de borde azul de EnCicla, hacia su rumbo, con un halo para hallarla de lejos */
  if(aqui){const p=this.posicion();ctx.save();ctx.translate(X(p[0]),Y(p[1]));ctx.scale(dpr,dpr);
   ctx.beginPath();ctx.arc(0,0,17,0,Math.PI*2);ctx.fillStyle='rgba(255,255,255,0.22)';ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle='rgba(255,255,255,0.55)';ctx.stroke();
   ctx.rotate(this.rumbo?.()||0);ctx.beginPath();ctx.moveTo(0,-12);ctx.lineTo(-8,9);ctx.lineTo(0,4.5);ctx.lineTo(8,9);ctx.closePath();ctx.fillStyle='#ffffff';ctx.fill();ctx.lineJoin='round';ctx.lineWidth=2.6;ctx.strokeStyle=C.halo;ctx.stroke();ctx.restore();}
  /* mientras llegan las calles de la otra ciudad, se dice */
  if(!aqui&&!W.red){ctx.font='700 '+Math.round(12*dpr)+'px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='top';ctx.lineWidth=4*dpr;ctx.strokeStyle=C.halo;ctx.strokeText('Cargando las calles…',w/2,12*dpr);ctx.fillStyle=C.tinta;ctx.fillText('Cargando las calles…',w/2,12*dpr);}
  /* la brújula y, a su lado, la escala (abajo va el aviso del mapa) */
  const br=14*dpr,bx=22*dpr,by=22*dpr;ctx.beginPath();ctx.arc(bx,by,br,0,Math.PI*2);ctx.fillStyle='rgba(14,45,85,0.92)';ctx.fill();ctx.strokeStyle='rgba(255,255,255,0.6)';ctx.lineWidth=1.5*dpr;ctx.stroke();
  ctx.fillStyle='#ffffff';ctx.font='900 '+Math.round(12*dpr)+'px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('N',bx,by+dpr);
  const m=ESCALAS.find(e=>e*k>=70*dpr)||ESCALAS[ESCALAS.length-1],lx=44*dpr,ly=30*dpr;ctx.lineCap='butt';ctx.strokeStyle=C.halo;ctx.lineWidth=6*dpr;ctx.beginPath();ctx.moveTo(lx,ly);ctx.lineTo(lx+m*k,ly);ctx.stroke();ctx.strokeStyle='#ffffff';ctx.lineWidth=2.5*dpr;ctx.beginPath();ctx.moveTo(lx,ly);ctx.lineTo(lx+m*k,ly);ctx.stroke();
  ctx.textAlign='left';ctx.textBaseline='bottom';ctx.font='700 '+Math.round(11*dpr)+'px system-ui,sans-serif';ctx.lineWidth=3*dpr;ctx.strokeStyle=C.halo;const et=m>=1000?m/1000+' km':m+' m';ctx.strokeText(et,lx,ly-5*dpr);ctx.fillStyle='#ffffff';ctx.fillText(et,lx,ly-5*dpr);ctx.textBaseline='alphabetic';
 }
 /* (13‑dic) la base del mapa de un mundo, si su índice la nombra (mapa_base): se baja una vez, y al llegar se vuelve a pintar */
 _base(W){const mb=W.indice?.mapa_base;if(!mb||!W.base)return null;if(W._base)return W._base;
  const b=W._base={img:null,m:mb},img=new Image();img.decoding='async';img.onload=()=>{b.img=img;this._repintarLuego();};img.onerror=()=>{};img.src=W.base+mb.imagen;return b;}
 /* una tesela de detalle de la base (i al oriente, j al sur, desde la esquina noroeste), si existe: la primera vez se pide y se
    devuelve null; al llegar, el mapa se vuelve a pintar. Se guardan las últimas 24 (unos 25 MB) */
 _tesela(W,B,i,j){const d=B.m.detalle,id=i+'_'+j,lista=B.lista||(B.lista=new Set(d.teselas.map(t=>t[0]+'_'+t[1])));if(!lista.has(id))return null;
  const cache=B.cache||(B.cache=new Map());let t=cache.get(id);if(t){cache.delete(id);cache.set(id,t);return t.img;}
  t={img:null};cache.set(id,t);const img=new Image();img.decoding='async';img.onload=()=>{t.img=img;this._repintarLuego();};img.onerror=()=>{};img.src=W.base+d.carpeta+id+'.webp';
  while(cache.size>24)cache.delete(cache.keys().next().value);return null;}
 /* lo que llega en tanda (la base y varias teselas) se pinta una sola vez, en el siguiente cuadro */
 _repintarLuego(){if(this._rafMapa)return;this._rafMapa=requestAnimationFrame(()=>{this._rafMapa=0;this._repintar?.();});}
 /* el minimapa de navegación (de cerca, centrado en el repartidor) */
 dibujar(canvas,p,full=false,rumbo=0,g=null,yaw=null,mostrarRuta=true){
  /* el radar (pedido del autor del 1‑dic: «como en GTA»): redondo, translúcido y girando con la cámara (arriba es hacia donde
     mira), unos 240 m de lado a lado; las calles por jerarquía, la ruta que queda, el destino (con su flecha en el borde si
     está lejos), el repartidor en el centro y la N que da la vuelta por el borde */
  /* (12‑dic, A3) nítido: el lienzo, del tamaño en la pantalla por los píxeles del celular; se dibuja en sus 150 unidades de siempre */
  if(!canvas._oyeTam&&typeof addEventListener==='function'){canvas._oyeTam=true;addEventListener('resize',()=>{canvas._lado=0;});}
  if(!canvas._lado&&canvas.getBoundingClientRect){const r=canvas.getBoundingClientRect(),n=r.width>0?Math.max(150,Math.min(480,Math.round(r.width*(devicePixelRatio||1)))):0;if(n){canvas._lado=n;if(canvas.width!==n){canvas.width=n;canvas.height=n;}}}
  const ctx=canvas.getContext('2d'),q=canvas.width/150,w=150,h=150,R=w/2,s=w/240,phi=yaw==null?rumbo:-yaw;ctx.setTransform(q,0,0,q,0,0);
  const fx=Math.sin(phi),fz=Math.cos(phi),rx=Math.cos(phi),rz=-Math.sin(phi);
  const X=(x,z)=>R+((x-p[0])*rx+(z-p[1])*rz)*s,Y=(x,z)=>R-((x-p[0])*fx+(z-p[1])*fz)*s;
  const trazo=(pts,color,grosor)=>{if(!pts.length)return;ctx.beginPath();for(let i=0;i<pts.length;i++){const v=pts[i];i?ctx.lineTo(X(v[0],v[1]),Y(v[0],v[1])):ctx.moveTo(X(v[0],v[1]),Y(v[0],v[1]));}ctx.strokeStyle=color;ctx.lineWidth=grosor;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke();};
  ctx.clearRect(0,0,w,h);ctx.save();ctx.beginPath();ctx.arc(R,R,R-1,0,Math.PI*2);ctx.clip();
  ctx.fillStyle='rgba(11,26,48,0.5)';ctx.fillRect(0,0,w,h);   /* (13‑dic) la noche azul del mapa, translúcida */
  const F=this.fondoRadar?.(p),cerca=pts=>{let b=pts._bbR;if(!b){b=pts._bbR=[Infinity,Infinity,-Infinity,-Infinity];for(const v of pts){b[0]=Math.min(b[0],v[0]);b[1]=Math.min(b[1],v[1]);b[2]=Math.max(b[2],v[0]);b[3]=Math.max(b[3],v[1]);}}return !(b[2]<p[0]-alcanceF||b[0]>p[0]+alcanceF||b[3]<p[1]-alcanceF||b[1]>p[1]+alcanceF);},alcanceF=R/s+20;
  const relleno=(pts,color)=>{ctx.beginPath();for(let i=0;i<pts.length;i++){const v=pts[i];i?ctx.lineTo(X(v[0],v[1]),Y(v[0],v[1])):ctx.moveTo(X(v[0],v[1]),Y(v[0],v[1]));}ctx.closePath();ctx.fillStyle=color;ctx.fill();};
  /* (12‑dic, A3) los verdes y el agua, debajo de todo */
  if(F){for(const v of F.verde)if(cerca(v))relleno(v,'rgba(79,143,69,0.55)');
   for(const a of F.agua){if(a.poligono){if(cerca(a.poligono))relleno(a.poligono,'rgba(63,134,200,0.75)');}else if(a.puntos&&cerca(a.puntos))trazo(a.puntos,'rgba(63,134,200,0.82)',Math.max(2,(a.ancho||8)*s));}}
  /* la pista, el rodaje y la plataforma del aeropuerto (ruta 2a): primero, en gris y a su ancho de verdad */
  const alcance=R/s+20,cls=t=>t.nivel>=1?3:t.tipo==='pista'||t.tipo==='rodaje'||t.tipo==='plataforma'?4:t.tipo==='carretera'?2:t.tipo==='avenida'?1:0;
  const ANCHO=[2.4,3.6,4.2,3],COLOR=['rgba(207,201,187,0.72)','rgba(244,241,232,0.9)','rgba(240,210,122,0.92)','rgba(255,255,255,0.88)','rgba(154,162,172,0.75)'],ORDEN=[4,0,1,2,3];   /* (13‑dic) los del mapa grande */
  const fuente=this.fuenteRadar?this.fuenteRadar(p):this.red?this.red.tramos:[];   /* las calles de los sectores ya cargados alrededor (sin bajar el valle entero) */
  for(const c of ORDEN)for(const t of fuente){
   if(cls(t)!==c)continue;let b=t._bb;if(!b){b=t._bb=[Infinity,Infinity,-Infinity,-Infinity];for(const v of t.puntos){b[0]=Math.min(b[0],v[0]);b[1]=Math.min(b[1],v[1]);b[2]=Math.max(b[2],v[0]);b[3]=Math.max(b[3],v[1]);}}
   if(b[2]<p[0]-alcance||b[0]>p[0]+alcance||b[3]<p[1]-alcance||b[1]>p[1]+alcance)continue;trazo(t.puntos,COLOR[c],c===4?Math.max(2.4,Math.min(90,(t.ancho_m||20)*s)):ANCHO[c]);}
  /* (12‑dic, A3) las ciclorrutas, verdes con su borde blanco, encima de las calles */
  if(F){const vis=F.ciclo.filter(t=>cerca(t.puntos||t));for(const t of vis)trazo(t.puntos||t,'rgba(244,246,240,0.85)',3.4);for(const t of vis)trazo(t.puntos||t,CICLO[1],2);}
  /* el Transporte Público (2‑dic): las líneas con su color (los cables a trazos) y las estaciones, para ver dónde tomarlos */
  const TP=this.porMundo.get(this.mundoActual)?.transporte;
  if(TP){for(const l of TP.lineas){let b=l._bbR;if(!b){b=l._bbR=[Infinity,Infinity,-Infinity,-Infinity];for(const v of l.pts){b[0]=Math.min(b[0],v[0]);b[1]=Math.min(b[1],v[1]);b[2]=Math.max(b[2],v[0]);b[3]=Math.max(b[3],v[1]);}}
    if(b[2]<p[0]-alcance||b[0]>p[0]+alcance||b[3]<p[1]-alcance||b[1]>p[1]+alcance)continue;trazo(l.pts,'rgba(10,35,66,0.7)',l.cable?3.4:l.bus?3:4.6);if(l.cable)ctx.setLineDash([4,3]);trazo(l.pts,l.color,l.cable?2:l.bus?1.6:3);ctx.setLineDash([]);}
   for(const e of TP.estaciones){const x=X(e.p[0],e.p[1]),y=Y(e.p[0],e.p[1]);if(Math.hypot(x-R,y-R)>R-4)continue;ctx.beginPath();ctx.arc(x,y,3.3,0,Math.PI*2);ctx.fillStyle='#ffffff';ctx.fill();ctx.lineWidth=1.7;ctx.strokeStyle=e.color;ctx.stroke();}}
  /* (12‑dic, A3) los lugares de cerca, con los íconos de la familia (los del Transporte Público ya van arriba) */
  if(F)this._iconosRadar=iconosLugares(ctx,[...F.lugares,...(this.piezasMapa||[]).filter(l=>Math.abs(l.p[0]-p[0])<alcanceF&&Math.abs(l.p[1]-p[1])<alcanceF)],v=>[X(v[0],v[1]),Y(v[0],v[1])],5.6,2,w,h);
  /* (13‑dic, N4) la carrera: el circuito en crema con su borde, y los rivales con su pintura (un tono en el radar, nada en el suelo) */
  if(this.circuito){trazo(this.circuito.pts,'rgba(10,35,66,0.85)',6.4);trazo(this.circuito.pts,'#e8e4c4',3.4);
   for(const q of this.circuito.puntos?.()||[]){const x=X(q[0],q[1]),y=Y(q[0],q[1]);if(Math.hypot(x-R,y-R)>R-4)continue;ctx.beginPath();ctx.arc(x,y,3.6,0,Math.PI*2);ctx.fillStyle=q[2];ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle='#111';ctx.stroke();}}
  if(mostrarRuta&&this.ruta){const pts=rutaRestante(this.ruta,g);trazo(pts,'rgba(10,35,66,0.85)',7.4);trazo(pts,C.ruta[1],4.4);flechasRuta(ctx,pts,v=>[X(v[0],v[1]),Y(v[0],v[1])],20,3.4,'#3d362c',w,h);}   /* (13‑dic) rosada, como en el mapa */
  if(mostrarRuta&&this.destino){const dp=this.ruta?.destino||this.destino.p,dx=X(dp[0],dp[1])-R,dy=Y(dp[0],dp[1])-R,d=Math.hypot(dx,dy);
   if(d<R-10)alfilerEn(ctx,R+dx,R+dy,0.7);
   else{const ux=dx/d,uy=dy/d,ex=R+ux*(R-9),ey=R+uy*(R-9);ctx.save();ctx.translate(ex,ey);ctx.rotate(Math.atan2(uy,ux));ctx.beginPath();ctx.moveTo(8,0);ctx.lineTo(-5,-6);ctx.lineTo(-5,6);ctx.closePath();ctx.fillStyle=C.ruta[1];ctx.fill();ctx.strokeStyle='#ffffff';ctx.lineWidth=1.5;ctx.stroke();ctx.restore();}}
  ctx.restore();
  /* el repartidor: la flecha apunta a su rumbo, relativo a la cámara */
  const ax=Math.sin(rumbo)*rx+Math.cos(rumbo)*rz,ay=Math.sin(rumbo)*fx+Math.cos(rumbo)*fz;
  ctx.save();ctx.translate(R,R);ctx.rotate(Math.atan2(ax,ay));ctx.beginPath();ctx.arc(0,0,10,0,Math.PI*2);ctx.fillStyle='rgba(255,255,255,0.24)';ctx.fill();
  ctx.beginPath();ctx.moveTo(0,-9);ctx.lineTo(-5.5,6.5);ctx.lineTo(0,3.2);ctx.lineTo(5.5,6.5);ctx.closePath();ctx.fillStyle='#ffffff';ctx.fill();ctx.lineJoin='round';ctx.strokeStyle=C.halo;ctx.lineWidth=1.9;ctx.stroke();ctx.restore();   /* (13‑dic) la flecha del mapa grande */
  /* el borde y la N, que da la vuelta según hacia dónde mira la cámara */
  ctx.beginPath();ctx.arc(R,R,R-1.5,0,Math.PI*2);ctx.strokeStyle='rgba(250,248,245,0.55)';ctx.lineWidth=2;ctx.stroke();
  const nx=R+(0*rx+1*rz)*(R-11),ny=R-(0*fx+1*fz)*(R-11);ctx.beginPath();ctx.arc(nx,ny,8.5,0,Math.PI*2);ctx.fillStyle='rgba(15,24,34,0.72)';ctx.fill();ctx.strokeStyle='#ffd166';ctx.lineWidth=1.4;ctx.stroke();
  ctx.fillStyle='#faf8f5';ctx.font='900 10px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('N',nx,ny+0.5);ctx.textAlign='start';ctx.textBaseline='alphabetic';
 }
 paso(dt,p,rumbo,visible,pausado=false,yaw=null,soloRadar=false){
  this.el.hidden=!visible;this.mini.hidden=!visible;this.mini.classList.toggle('con-ruta',!!this.activo);if(!visible||pausado)return;
  if((this.relojRadar=(this.relojRadar??0)-dt)<=0){this.relojRadar=1/12;this.dibujar(this.mapaMini,p,false,rumbo,this._g,yaw,!soloRadar);}
  if(!this.activo||soloRadar)return;
  if((this.reloj-=dt)>0)return;this.reloj=.5;
  this.tRecalculo=Math.max(0,(this.tRecalculo??0)-.5);let g=progreso(this.ruta,p,this.avance);
  // No recalcular una y otra vez cuando el jugador aún busca el acceso inicial.
  if(g.desvio<=12)this.entroRuta=true;
  if(g.desvio>(this.entroRuta?24:Math.max(24,this.ruta.acceso_inicio+8))&&this.tRecalculo<=0){
   this.tRecalculo=2;const nueva=this.red.ruta(p,this.destino.p);this.recalculos++;
   if(nueva){this.ruta=nueva;this.entroRuta=false;this.avance=null;g=progreso(nueva,p);}
  }
  this.avance=g.avance;this.restante=g.restante;this.guia=instruccion(this.ruta,p,rumbo,g);
  if(this.guia.tipo==='llegada'){this.hud.avisar('GPS: llegaste al acceso de '+this.destino.nombre);this.cancelar();return;}
  this.mensaje=this.guia.texto+' · '+Math.round(g.restante)+' m de ruta';
  this.label.textContent=this.mensaje;this._g=g;
 }
 estado(){const v=this._datos(this.mundoVista).vista;return {activo:this.activo,destino:this.destino?.nombre||null,punto:this.destino?this.destino.p:null,metros:this.ruta?Math.round(this.ruta.metros):null,restante:this.restante===null?null:Math.round(this.restante),guia:this.guia,recalculos:this.recalculos,mensaje:this.mensaje,mundoVista:this.mundoVista,destinoOtro:this.destinoOtro,vista:v?{cx:Math.round(v.cx),cz:Math.round(v.cz),mpp:+v.mpp.toFixed(2)}:null,red:!!this.red,iconos:{radar:this._iconosRadar||0,mapa:this._iconosMapa||0},base:this._estadoBase()};}
 /* (13‑dic) la base del mapa del mundo que se mira: si llegó su imagen y cuántas teselas de detalle hay listas */
 _estadoBase(){const B=this.porMundo.get(this.mundoVista)?._base;if(!B)return null;let n=0;for(const t of B.cache?.values()||[])if(t.img)n++;return {imagen:!!B.img,detalle:!!B.m.detalle,teselas:n};}
}
