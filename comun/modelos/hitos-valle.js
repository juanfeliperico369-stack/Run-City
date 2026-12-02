/* Run City · los modelos «hero» del valle (F3 § 2c: los hizo Eón, #57; el Claude central los trajo el 2‑dic). En metros, sin marcas
 * gráficas, con dos niveles de detalle (lod 0 y 1), anclados a una sola huella real:
 * - estadio_atanasio: el Estadio Atanasio Girardot, la variante histórica anterior a la modernización de 2026, sin interior;
 * - inteligente_rio: el Edificio Inteligente del Río (nombre del juego), una versión exterior interpretada. Falta ubicarlo: la huella
 *   de cerca no tiene el tamaño del edificio real;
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
