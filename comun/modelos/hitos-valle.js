/* Run City · los modelos «hero» del valle (F3 § 2c: los hizo Eón, #57; el Claude central los trajo el 2‑dic). En metros, sin marcas
 * gráficas, con dos niveles de detalle (lod 0 y 1), anclados a una sola huella real:
 * - estadio_atanasio: el Estadio Atanasio Girardot, la variante histórica anterior a la modernización de 2026, sin interior;
 * - inteligente_rio: el Edificio Inteligente del Río (nombre del juego), anclado a su huella real de 100 × 134 m en V54_101;
 * - torre_aguja_175: una versión alterna de la Torre de la Aguja (nombre del juego) con su altura oficial de 175 m y sus dos remates
 *   asimétricos. Sin usar todavía: el modelo que va es el de Gemini (#49, hitos.js); se elige uno viéndolos juntos.
 * Las proporciones son estilizadas, no un levantamiento de fachada. */
import {Malla} from './malla.js';
const C={marfil:'#e6e2d8',piedra:'#b9b5aa',cristal:'#253e49',oscuro:'#39464c',luz:'#ffe4a5',verde:'#377a40',plata:'#cdd3d8',azul:'#274d59'};
const limitado=(n,d)=>Number.isFinite(n)&&n>0?n:d;
export function torreAguja175(ancho=52,fondo=45,{lod=0}={}){
 const m=new Malla(),w=limitado(ancho,52),d=limitado(fondo,45),a=w*.72,b=d*.67;
 m.caja(0,5.5,0,w,11,d,C.piedra);m.caja(0,11.5,0,w,1,d,C.marfil);
 m.caja(0,76,0,a,128,b,C.cristal);
 // Costillas perimetrales, sin apliques sueltos por cada ventana.
 const costillas=lod?7:15;
 for(let i=0;i<costillas;i++){
  const x=-a*.47+a*.94*i/(costillas-1);
  for(const z of [-b*.5,b*.5])m.caja(x,76,z,a*.028,128,b*.025,C.marfil);
 }
 for(const x of [-a*.5,a*.5])m.caja(x,76,0,a*.035,128,b,C.marfil);
 for(let y=18;y<139;y+=lod?16:8)for(const z of [-b*.51,b*.51])m.caja(0,y,z,a*.95,.8,b*.009,C.luz,(Math.round(y/8)%3===0)?.65:.16);
 // Dos cuchillas asimétricas, norte 175 m, sur 166 m; cubierta abierta de lectura geométrica.
 const x0=-a*.5,x1=a*.5,zt=-b*.5,zb=b*.5;
 const q=(x,y,z)=>[x,y,z],topN=q(a*.04,175,zb),topS=q(-a*.08,166,zt);
 m.tri(q(x0,140,zb),q(x1,140,zb),topN,C.marfil);
 m.tri(q(x0,140,zt),topS,q(x1,140,zt),C.marfil);
 m.quad(q(x0,140,zt),q(x0,140,zb),topN,topS,C.piedra);
 m.quad(q(x1,140,zb),q(x1,140,zt),topS,topN,C.piedra);
 // Ventanal del remate sur; plano de vidrio, no hueco de navegación.
 m.caja(-a*.06,149,zt-.04,a*.20,9,.08,C.cristal,.35);
 return m;
}
export function inteligenteRio(ancho=100,fondo=134,{lod=0}={}){
 const m=new Malla(),w=limitado(ancho,100),d=limitado(fondo,134);
 m.caja(0,.35,0,w,.7,d,'#89969b');
 m.caja(0,2.3,0,w*.78,3.9,d*.68,C.azul);
 // Volúmenes escalonados, bandas acristaladas y jardines elevados.
 for(let i=0;i<4;i++){
  const x=(i-1.5)*w*.19,base=4.4,alto=52-i*6,ww=w*.26,dd=d*(.70-i*.095);
  m.caja(x,base+alto/2,0,ww,alto,dd,C.azul);
  for(let y=base+4;y<base+alto;y+=lod?8:4){
   m.caja(x,y,0,ww+.35,.7,dd+.35,C.plata);
   for(const z of [-dd*.501,dd*.501])m.caja(x,y-1.35,z,ww*.84,.64,.1,'#a8d5e2',((i+Math.round(y))%4===0)?.65:.12);
  }
  m.caja(x,base+alto+.18,0,ww+.35,.36,dd+.35,C.plata);
  m.caja(x,base+alto+.48,0,ww*.88,.24,dd*.75,C.verde);
 }
 return m;
}
export function atanasio(ancho=197,fondo=213,{lod=0}={}){
 const m=new Malla(),w=limitado(ancho,197),d=limitado(fondo,213),N=lod?16:32;
 const p=(i,r,y)=>[Math.cos(i*2*Math.PI/N)*w*.5*r,y,Math.sin(i*2*Math.PI/N)*d*.5*r];
 const anillo=(r0,r1,y0,y1,col)=>{for(let i=0;i<N;i++)m.quad(p(i,r0,y0),p(i+1,r0,y0),p(i+1,r1,y1),p(i,r1,y1),col);};
 anillo(.61,.99,0,0,'#b85a3f');anillo(.58,.87,2,22,'#7e91a0');anillo(.87,.99,22,18,C.plata);anillo(.99,.99,0,18,C.piedra);
 for(let t=0;t<(lod?3:5);t++)anillo(.61+t*.052,.64+t*.052,3+t*3.6,4+t*3.6,t%2?'#55789a':'#879db4');
 const cw=w*.54,cd=d*.47;
 m.caja(0,.12,0,cw,.24,cd,'#368446');m.caja(0,.26,0,.18,.04,cd,'#e7eae0');
 for(const x of [-cw*.5,cw*.5])m.caja(x,.26,0,.20,.04,cd,'#e7eae0');
 for(const z of [-cd*.5,cd*.5])m.caja(0,.26,z,cw,.04,.2,'#e7eae0');
 // Cubierta de tribuna occidental estilizada, estadio histórico.
 for(let i=Math.floor(N*.30);i<Math.ceil(N*.70);i++)m.quad(p(i,.72,27),p(i+1,.72,27),p(i+1,.99,30),p(i,.99,30),'#e3e3df');
 for(let i=0;i<N;i+=lod?4:2){const [x,,z]=p(i,.965,0);m.caja(x,9,z,1.1,18,1.1,C.plata);}
 for(const [sx,sz] of [[-1,-1],[-1,1],[1,-1],[1,1]]){
  const x=sx*w*.34,z=sz*d*.34;
  m.caja(x,20,z,1.1,40,1.1,C.oscuro);m.caja(x,42,z,7,4,1.1,C.plata);
  m.caja(x,42,z+.60,6.6,3.4,.1,'#f5faff',.9);
 }
 return m;
}
/* Un estadio abierto de municipio o de barrio (Claude A, 6‑dic, la fidelidad del § 5 de docs/RONDA-6DIC-NOCHE.md): la cancha con sus
   líneas y sus arcos, la pista atlética, la tribuna principal con su cubierta, la de enfrente más baja y sin cubierta, el
   cerramiento y las cuatro torres de luz. A escala real: el ancho y el fondo salen del polígono del estadio en los datos abiertos (el
   rectángulo que lo encierra, en herramientas/hitos-valle.mjs), con la cancha reglamentaria de 105 × 68 m si cabe. Sin nombres ni
   escudos: el juego lo llama por un nombre descriptivo. Todo son cajas cerradas: con los edificios por una cara no lleva espalda. */
export function estadioAbierto(ancho = 150, fondo = 110) {
 const m = new Malla(), w = Math.min(220, Math.max(90, limitado(ancho, 150))), d = Math.min(170, Math.max(64, limitado(fondo, 110)));
 const muro = 1, hueco = 1.5, paso = 1.6, alto = .8;
 const pista = Math.min(8, Math.max(3, (d - 64) * .1));
 /* las gradas que caben a cada lado; si no caben dos, la cancha se encoge */
 const libreZ = d * .5 - muro - pista - hueco;
 const cd = Math.min(68, (libreZ - 2 * paso) * 2), cw = Math.min(105, w - 2 * (pista + 6));
 const pasos = Math.max(2, Math.min(7, Math.floor((libreZ - cd * .5) / paso)));
 m.caja(0, .06, 0, cw + pista * 2, .12, cd + pista * 2, '#b85a3f');   // la pista, de arcilla
 m.caja(0, .14, 0, cw, .12, cd, '#368446');                           // el césped
 const linea = '#e7eae0';
 for (const x of [-cw * .5 + .1, 0, cw * .5 - .1]) m.caja(x, .22, 0, .2, .04, cd - .2, linea);
 for (const z of [-cd * .5 + .1, cd * .5 - .1]) m.caja(0, .22, z, cw - .2, .04, .2, linea);
 const area = Math.min(40.3, cd * .6), fondoArea = Math.min(16.5, cw * .16);
 for (const s of [-1, 1]) {
  m.caja(s * (cw * .5 - fondoArea), .22, 0, .2, .04, area, linea);
  for (const z of [-area * .5, area * .5]) m.caja(s * (cw * .5 - fondoArea * .5), .22, z, fondoArea, .04, .2, linea);
  /* el arco: dos palos y el travesaño, de 7,32 × 2,44 m */
  for (const z of [-3.66, 3.66]) m.caja(s * cw * .5, 1.22, z, .12, 2.44, .12, '#f4f6f2');
  m.caja(s * cw * .5, 2.44, 0, .12, .12, 7.44, '#f4f6f2');
 }
 /* las tribunas, a lo largo de la cancha: la principal (−Z, hacia el frente) y la de enfrente, dos gradas más baja */
 const largo = Math.min(cw * .92, w - 2 * (muro + 4)), z0 = cd * .5 + pista + hueco;
 for (const s of [-1, 1]) {
  const n = s < 0 ? pasos : Math.max(2, pasos - 2);
  for (let i = 0; i < n; i++) { const h = alto * (i + 1); m.caja(0, h / 2, s * (z0 + (i + .5) * paso), largo, h, paso, i % 2 ? '#879db4' : '#7e91a0'); }
 }
 /* la cubierta de la principal, sobre columnas en la espalda */
 const fondoT = pasos * paso, yT = alto * pasos + 3.2;
 m.caja(0, yT, -(z0 + fondoT * .45), largo * .8, .35, fondoT * 1.1, '#e3e3df');
 for (let i = 0; i < 5; i++) m.caja(-largo * .4 + largo * .8 * i / 4, yT / 2, -(z0 + fondoT - .3), .5, yT, .5, '#cdd3d8');
 /* el cerramiento */
 for (const z of [-d * .5 + muro / 2, d * .5 - muro / 2]) m.caja(0, 1.4, z, w, 2.8, muro, '#b9b5aa');
 for (const x of [-w * .5 + muro / 2, w * .5 - muro / 2]) m.caja(x, 1.4, 0, muro, 2.8, d - 2 * muro, '#b9b5aa');
 /* las cuatro torres de luz, en las esquinas, con el reflector encendido */
 for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
  const x = sx * (w * .5 - 5), z = sz * (d * .5 - 5);
  m.caja(x, 14, z, 1, 28, 1, '#39464c');
  m.caja(x, 29.5, z, 5, 3, .6, '#f5faff', .9);
 }
 return m;
}
export const HITOS_VALLE=Object.freeze({torre_aguja_175:torreAguja175,inteligente_rio:inteligenteRio,estadio_atanasio:atanasio});
/* Caja orientada mínima de la huella. En escena z se refleja una sola vez. */
export function marcoHito(hp){
 if(!Array.isArray(hp)||hp.length<3)return null;
 let mejor=null;
 for(let i=0;i<hp.length;i++){
  const a=hp[i],b=hp[(i+1)%hp.length],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);if(len<.01)continue;
  const ux=dx/len,uz=dz/len,vx=-uz,vz=ux,u=hp.map(p=>p[0]*ux+p[1]*uz),v=hp.map(p=>p[0]*vx+p[1]*vz);
  const u0=Math.min(...u),u1=Math.max(...u),v0=Math.min(...v),v1=Math.max(...v),w=u1-u0,d=v1-v0,area=w*d;
  if(!mejor||area<mejor.area){const cu=(u0+u1)/2,cv=(v0+v1)/2;mejor={area,cx:cu*ux+cv*vx,cz:cu*uz+cv*vz,ancho:w,fondo:d,rumbo:Math.atan2(uz,ux)};}
 }
 return mejor&&mejor.ancho>0&&mejor.fondo>0?mejor:null;
}

/* El lado local +z de la torre alterna lleva la cuchilla alta. +z de escena apunta al sur sin giro. */
export function rumboNorte(rumbo){return Math.cos(rumbo)>0?rumbo+Math.PI:rumbo;}
