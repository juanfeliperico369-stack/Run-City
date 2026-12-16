import { muestraVial } from './trafico.js';
const fin=Number.isFinite;
const altoVehiculo=a=>Math.min(2.1,Math.max(1.35,a.largo_m*.34));
function cuerpo(a){
if(!a||![a.x,a.y,a.z,a.radio,a.alto].every(fin)||a.radio<0||a.alto<=0)throw RangeError('Cuerpo dinámico inválido');
if(a.medio!==undefined&&(!fin(a.medio)||a.medio<0||(a.medio>0&&!fin(a.rumbo))))throw RangeError('Cuerpo dinámico inválido');
return a;
}
function puntoSegmento(px,pz,ax,az,bx,bz){
const vx=bx-ax,vz=bz-az,l=vx*vx+vz*vz,u=l?Math.max(0,Math.min(1,((px-ax)*vx+(pz-az)*vz)/l)):0;
return Math.hypot(px-ax-u*vx,pz-az-u*vz);
}
const lado=(ax,az,bx,bz,cx,cz)=>Math.sign((bx-ax)*(cz-az)-(bz-az)*(cx-ax));
function segmentos(a,b){
const [a0x,a0z,a1x,a1z]=a,[b0x,b0z,b1x,b1z]=b;
const s1=lado(a0x,a0z,a1x,a1z,b0x,b0z),s2=lado(a0x,a0z,a1x,a1z,b1x,b1z),s3=lado(b0x,b0z,b1x,b1z,a0x,a0z),s4=lado(b0x,b0z,b1x,b1z,a1x,a1z);
if(s1*s2<0&&s3*s4<0)return 0;
return Math.min(puntoSegmento(a0x,a0z,b0x,b0z,b1x,b1z),puntoSegmento(a1x,a1z,b0x,b0z,b1x,b1z),puntoSegmento(b0x,b0z,a0x,a0z,a1x,a1z),puntoSegmento(b1x,b1z,a0x,a0z,a1x,a1z));
}
const giro=(r0,r1)=>Math.atan2(Math.sin(r1-r0),Math.cos(r1-r0));
function eje(c0,c1,t){
const x=c0.x+(c1.x-c0.x)*t,z=c0.z+(c1.z-c0.z)*t,m=Math.max(c0.medio||0,c1.medio||0);
if(!m)return [x,z,x,z];
const r=(c0.medio>0?c0.rumbo:c1.rumbo)+(c0.medio>0&&c1.medio>0?giro(c0.rumbo,c1.rumbo)*t:0),sx=Math.sin(r)*m,sz=Math.cos(r)*m;
return [x-sx,z-sz,x+sx,z+sz];
}
export function choqueRelativo(a0,a1,b0,b1){
[a0,a1,b0,b1].forEach(cuerpo);
if(Math.max(a0.y+a0.alto,a1.y+a1.alto)<Math.min(b0.y,b1.y)||Math.max(b0.y+b0.alto,b1.y+b1.alto)<Math.min(a0.y,a1.y))return false;
const R=Math.max(a0.radio,a1.radio)+Math.max(b0.radio,b1.radio);
if(!(a0.medio||a1.medio||b0.medio||b1.medio)){
const x=a0.x-b0.x,z=a0.z-b0.z,dx=a1.x-b1.x-x,dz=a1.z-b1.z-z,den=dx*dx+dz*dz,d0=Math.hypot(x,z);
if(!den)return d0<=R;
const u=Math.max(0,Math.min(1,-(x*dx+z*dz)/den)),dmin=Math.hypot(x+u*dx,z+u*dz);
return d0<=R?dmin<d0-1e-6:dmin<=R;
}
const rot=c=>c.medio>0?c.medio:0;
const mov=Math.hypot(a1.x-a0.x-(b1.x-b0.x),a1.z-a0.z-(b1.z-b0.z))+Math.max(rot(a0),rot(a1))*(a0.medio>0&&a1.medio>0?Math.abs(giro(a0.rumbo,a1.rumbo)):0)+Math.max(rot(b0),rot(b1))*(b0.medio>0&&b1.medio>0?Math.abs(giro(b0.rumbo,b1.rumbo)):0);
const h=Math.max(.02,Math.min(a0.radio,a1.radio,b0.radio,b1.radio)*.25),n=Math.min(64,Math.max(1,Math.ceil(mov/h))),margen=mov/n/2;
const d0=segmentos(eje(a0,a1,0),eje(b0,b1,0));
if(!mov)return d0<=R;
for(let k=1;k<=n;k++){
const d=segmentos(eje(a0,a1,k/n),eje(b0,b1,k/n));
if(d0<=R+margen?d<d0-1e-6:d<=R+margen)return true;
}
return false;
}
export function cuerpoVehiculo(a){
if(!a||![a.ancho_m,a.largo_m].every(fin)||a.ancho_m<=0||a.largo_m<=0)throw RangeError('Dimensiones inválidas');
if(!fin(a.rumbo))return cuerpo({...a,radio:Math.hypot(a.ancho_m,a.largo_m)/2,alto:altoVehiculo(a)});
return cuerpo({...a,radio:a.ancho_m/2,medio:Math.max(0,(a.largo_m-a.ancho_m)/2),alto:altoVehiculo(a)});
}
export function bloqueaJugador(actores,desde,hasta){
cuerpo(desde);cuerpo(hasta);
for(const a of actores){const b=cuerpoVehiculo(a);if(choqueRelativo(desde,hasta,b,b))return a.id;}
return null;
}
export function pasoProtegidoJugador(sim,dt,jugador,opciones={}){
cuerpo(jugador);
const previo=sim.estado();
const ocupados=new Map(previo.actores.map(a=>{const b=cuerpoVehiculo(a);return [a.id,{antes:b,despues:b}];}));
const anterior=opciones.autorizarPaso??(()=>true);
const libreAnterior=opciones.libre??(()=>true);
return sim.paso(dt,{...opciones,libre:(n,a,entrada,salida)=>{
if(!libreAnterior(n,a,entrada,salida))return false;
let anterior=null;
for(const [c,inicio,fin] of [[entrada,Math.max(sim._parada(entrada,a),a.s),entrada.largo],[salida,0,sim._salida(salida,a)]]){
if(!(fin>inicio))continue;
const pasos=Math.ceil((fin-inicio)/.5);
for(let i=0;i<=pasos;i++){
const siguiente=cuerpoVehiculo({...a,...muestraVial(c,inicio+(fin-inicio)*i/pasos)});
if(anterior&&choqueRelativo(anterior,siguiente,jugador,jugador))return false;
anterior=siguiente;
}
}
return true;
},autorizarPaso:(a,b,c)=>{
if(!anterior(a,b,c))return false;
const p=cuerpoVehiculo({...a,...muestraVial(c,a.s)}),q=cuerpoVehiculo({...b,...muestraVial(c,b.s)});
if(choqueRelativo(p,q,jugador,jugador))return false;
for(const [id,o] of ocupados){
if(id===a.id||o.antes.carril===a.carril)continue;
const otro=sim.red.carriles.get(o.antes.carril);
const interior=(c,b)=>b.s-b.largo_m/2>=c.transicion_m&&b.s+b.largo_m/2<=c.largo-c.transicion_m;
if(otro?.tramo===c.tramo&&interior(c,p)&&interior(c,q)&&interior(otro,o.antes)&&interior(otro,o.despues))continue;
if(choqueRelativo(p,q,o.antes,o.despues))return false;
}
ocupados.set(a.id,{antes:p,despues:q});
return true;
}});
}
