/* Motor City 6: escena incremental de sectores v1, sin datos inventados.
 * Three.js es la misma copia fija 0.170 que utiliza el motor. Este módulo vive
 * en src/mundo/ e importa Three desde render/three.js (la única puerta), que el exportador reubica.
 */
import * as THREE from '../render/three.js';
import { CargadorSectores } from './sectores.js';
import { aplicarFachadas, ESTILOS_FACHADA } from '../render/fachadas.js';
import { aplicarVias, aplicarSuelo } from '../render/vias.js';
import { crearSilueta, soltarSilueta, motivoSiluetaInvalida } from '../render/silueta.js';

const fin = Number.isFinite;
const punto = p => Array.isArray(p) && p.length === 2 && p.every(fin);
const limite = (v,a,b) => Math.max(a,Math.min(b,v));
function caja(ps,m=0) {
  const b=[Infinity,Infinity,-Infinity,-Infinity];
  for(const [x,z] of ps){b[0]=Math.min(b[0],x-m);b[1]=Math.min(b[1],z-m);b[2]=Math.max(b[2],x+m);b[3]=Math.max(b[3],z+m);}
  return b;
}
const toca=(a,b)=>a[0]<=b[2]&&a[2]>=b[0]&&a[1]<=b[3]&&a[3]>=b[1];
const celda=(s,t)=>[s.x-t/2,s.z-t/2,s.x+t/2,s.z+t/2];

function relieveValido(s){
  const r=s.relieve;
  return !!r&&Number.isInteger(r.nx)&&Number.isInteger(r.nz)&&r.nx>=2&&r.nz>=2&&r.nx<=129&&r.nz<=129&&Array.isArray(r.alturas_m)&&r.alturas_m.length===r.nx*r.nz&&r.alturas_m.every(fin)&&typeof r.fuente==='string'&&!!r.fuente.trim();
}
/** Altura de la MISMA triangulación que la malla, no interpolación bilineal. */
export function alturaSector(s,x,z){
  if(!relieveValido(s)||!fin(x)||!fin(z)||!punto(s.origen)||!fin(s.tamano_m)||s.tamano_m<=0)return undefined;
  return alturaValidada(s,x,z);
}
function alturaValidada(s,x,z){
  if(!fin(x)||!fin(z))return undefined;
  const r=s.relieve,u=(x-s.origen[0])/s.tamano_m*(r.nx-1),v=(z-s.origen[1])/s.tamano_m*(r.nz-1);
  if(u<0||v<0||u>r.nx-1||v>r.nz-1)return undefined;
  const i=Math.min(r.nx-2,Math.floor(u)),j=Math.min(r.nz-2,Math.floor(v)),fx=u-i,fz=v-j,k=j*r.nx+i,h=r.alturas_m;
  const a=h[k],b=h[k+1],c=h[k+r.nx],d=h[k+r.nx+1];
  return fx+fz<=1?a+fx*(b-a)+fz*(c-a):d+(1-fx)*(c-d)+(1-fz)*(b-d);
}
function triangulo(dst,a,b,c,origen,max){
  if(dst.length/3+3>max)throw new RangeError('Límite de vértices de lote');
  for(const p of [a,b,c])dst.push(p[0]-origen[0],p[1]-origen[1],p[2]-origen[2]);
}
function geometria(dst){
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(dst,3));
  g.computeVertexNormals();g.computeBoundingSphere();return g;
}
function mallaRelieve(s,origen,max){
  const r=s.relieve;
  if(r.nx*r.nz>max)throw new RangeError('Límite de vértices de relieve');
  const posiciones=[],indices=[];
  for(let j=0;j<r.nz;j++)for(let i=0;i<r.nx;i++)posiciones.push(s.origen[0]+i*s.tamano_m/(r.nx-1)-origen[0],r.alturas_m[j*r.nx+i]-origen[1],s.origen[1]+j*s.tamano_m/(r.nz-1)-origen[2]);
  for(let j=0;j<r.nz-1;j++)for(let i=0;i<r.nx-1;i++){const a=j*r.nx+i,b=a+1,c=a+r.nx,d=c+1;indices.push(a,c,b,b,c,d);}
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(posiciones,3));g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();return g;
}
/* una vía: la cinta sobre su rasante, que nunca queda por debajo del relieve (cada 4 m mide el suelo en sus dos bordes y en
   el centro y sube lo que haga falta: así el terreno no la atraviesa en las lomas). Los puentes (nivel ≥ 1) van por su
   rasante. Lleva aVia (metros a lo largo, lado de −1 a 1, largo, cebras) para el asfalto y sus líneas (render/vias.js).
   La física hace lo mismo (mundo/superficie.js): lo que se ve es lo que se pisa. */
function cinta(t,a,b,dst,origen,max,terreno=null,cebras=0){
  const ps=t.puntos,dirs=[],dist=[0];
  if(!punto(a.posicion)||!punto(b.posicion)||!fin(a.altura_m)||!fin(b.altura_m)||!Array.isArray(ps)||ps.length<2||!ps.every(punto)||!fin(t.ancho_m)||t.ancho_m<=0)throw new Error('Tramo inválido');
  if(ps[0][0]!==a.posicion[0]||ps[0][1]!==a.posicion[1]||ps.at(-1)[0]!==b.posicion[0]||ps.at(-1)[1]!==b.posicion[1])throw new Error('Extremos de vía no coinciden');
  for(let i=1;i<ps.length;i++){
    const dx=ps[i][0]-ps[i-1][0],dz=ps[i][1]-ps[i-1][1],l=Math.hypot(dx,dz);
    if(!fin(l)||l<=0)throw new Error('Segmento degenerado');
    dirs.push([-dz/l,dx/l]);dist.push(dist.at(-1)+l);
  }
  const total=dist.at(-1),medio=t.ancho_m/2,sube=t.red==='ciclovia'?.035:.02,pegada=!(t.nivel>0)&&typeof terreno==='function';
  // Junta acotada al semiancho: no expande la huella de dependencias del índice.
  const offs=[];
  for(let i=0;i<ps.length;i++){
    const u=dirs[Math.max(0,i-1)],v=dirs[Math.min(dirs.length-1,i)],nx=u[0]+v[0],nz=u[1]+v[1],l=Math.hypot(nx,nz);
    if(l<1e-8)throw new Error('Retorno de 180 grados sin nodo intermedio');
    offs.push([nx/l*medio,nz/l*medio]);
  }
  const alto=(x,z,lin)=>{if(!pegada)return lin;const h=terreno(x,z);return fin(h)?Math.max(lin,h+sube):lin;};
  const fila=(x,z,ox,oz,sd)=>{const lin=a.altura_m+(b.altura_m-a.altura_m)*sd/total+sube;return [[x+ox,alto(x+ox,z+oz,lin),z+oz],[x,alto(x,z,lin),z],[x-ox,alto(x-ox,z-oz,lin),z-oz]];};
  /* cada vértice con su (metros a lo largo, lado): las tres columnas son borde (+1), centro (0) y el otro borde (−1); los
     triángulos giran como los de siempre (la cara hacia arriba) */
  const V=(p,sv,lado)=>{if(dst.p.length/3+1>max)throw new RangeError('Límite de vértices de lote');dst.p.push(p[0]-origen[0],p[1]-origen[1],p[2]-origen[2]);dst.v.push(sv,lado,total,cebras);};
  const LADO=[1,0,-1];
  let previa=null,sPrevia=0;
  const empujar=(f,sd)=>{
    if(previa)for(let k=0;k<2;k++){
      V(previa[k],sPrevia,LADO[k]);V(f[k],sd,LADO[k]);V(previa[k+1],sPrevia,LADO[k+1]);
      V(f[k],sd,LADO[k]);V(f[k+1],sd,LADO[k+1]);V(previa[k+1],sPrevia,LADO[k+1]);
    }
    previa=f;sPrevia=sd;
  };
  /* el remate redondo en cada extremo: tapa la cuña que dejan dos tramos que se juntan en ángulo (como la unión redonda
     de una línea); sin líneas pintadas (es el cruce) */
  const remate=(i,dirx,dirz,sd)=>{
    const c=ps[i],lin=a.altura_m+(b.altura_m-a.altura_m)*sd/total+sube,y=alto(c[0],c[1],lin),n=12,ang0=Math.atan2(dirz,dirx)-Math.PI/2;
    for(let k=0;k<n;k++){
      const a0=ang0+Math.PI*k/n,a1=ang0+Math.PI*(k+1)/n,p0=[c[0]+Math.cos(a0)*medio,c[1]+Math.sin(a0)*medio],p1=[c[0]+Math.cos(a1)*medio,c[1]+Math.sin(a1)*medio];
      const q0=[p0[0],alto(p0[0],p0[1],lin),p0[1]],q1=[p1[0],alto(p1[0],p1[1],lin),p1[1]];
      /* la cara hacia arriba */
      const ux=q0[0]-c[0],uz=q0[2]-c[1],vx=q1[0]-c[0],vz=q1[2]-c[1];
      if(uz*vx-ux*vz>0){V([c[0],y,c[1]],sd,0);V(q0,sd,.5);V(q1,sd,.5);}else{V([c[0],y,c[1]],sd,0);V(q1,sd,.5);V(q0,sd,.5);}   /* lado 0,5: ni bordillo ni línea en el cruce */
    }
  };
  {const d0=[ps[0][0]-ps[1][0],ps[0][1]-ps[1][1]],l0=Math.hypot(...d0),n1=ps.length-1,d1=[ps[n1][0]-ps[n1-1][0],ps[n1][1]-ps[n1-1][1]],l1=Math.hypot(...d1);
   remate(0,d0[0]/l0,d0[1]/l0,0);remate(n1,d1[0]/l1,d1[1]/l1,total);}
  for(let i=0;i<ps.length;i++){
    if(i>0){
      const l=dist[i]-dist[i-1],n=pegada?Math.max(1,Math.ceil(l/4)):1;
      for(let k=1;k<n;k++){const f=k/n,x=ps[i-1][0]+(ps[i][0]-ps[i-1][0])*f,z=ps[i-1][1]+(ps[i][1]-ps[i-1][1])*f,ox=offs[i-1][0]+(offs[i][0]-offs[i-1][0])*f,oz=offs[i-1][1]+(offs[i][1]-offs[i-1][1])*f;empujar(fila(x,z,ox,oz,dist[i-1]+l*f),dist[i-1]+l*f);}
    }
    empujar(fila(ps[i][0],ps[i][1],offs[i][0],offs[i][1],dist[i]),dist[i]);
  }
}
/* el suelo de un barrio: el de su paleta si la trae («suelo»); si no, un pasto o una tierra natural, con apenas el matiz del
   barrio. Los colores de «escenario» son del corredor 2D de Run Scooter: en el piso de un mundo 3D se ven de juguete. */
function sueloNatural(pz){
  if(pz?.suelo)return new THREE.Color(pz.suelo);
  const c=new THREE.Color(pz?.escenario?.[0]||'#6f7d4e'),h={};c.getHSL(h);
  const verde=h.h>0.13&&h.h<0.42;
  return new THREE.Color().setHSL(verde?h.h:0.2,Math.min(h.s,0.26),Math.max(0.27,Math.min(0.36,h.l)));
}
/* ---- los edificios: arquitectura que se cree (render/fachadas.js pone el detalle) ----
   Los muros llevan la distancia a lo largo de cada pared, para centrar las ventanas (ninguna se corta en una esquina), y el
   techo va según su forma: terraza con antepecho (y un tanque o el cuarto de la escalera), dos aguas con alero, o plano. */
function areaFirmada(ps){let a=0;for(let i=0;i<ps.length;i++){const p=ps[i],q=ps[(i+1)%ps.length];a+=p[0]*q[1]-q[0]*p[1];}return a/2;}
function esConvexo(ps){let s=0;for(let i=0;i<ps.length;i++){const a=ps[i],b=ps[(i+1)%ps.length],c=ps[(i+2)%ps.length],z=(b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]);if(Math.abs(z)<1e-9)continue;if(!s)s=Math.sign(z);else if(Math.sign(z)!==s)return false;}return true;}
/** El polígono convexo corrido d metros hacia adentro (cada arista por su normal; se cortan las vecinas), o null. */
function haciaAdentro(ps,d){
  const n=ps.length,sg=Math.sign(areaFirmada(ps)),lineas=[];
  for(let i=0;i<n;i++){const a=ps[i],b=ps[(i+1)%n],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<1e-6)return null;lineas.push([a[0]-dz/l*sg*d,a[1]+dx/l*sg*d,dx,dz]);}
  const out=[];
  for(let i=0;i<n;i++){const L1=lineas[(i+n-1)%n],L2=lineas[i],det=L1[2]*L2[3]-L1[3]*L2[2];if(Math.abs(det)<1e-9)return null;
    const t=((L2[0]-L1[0])*L2[3]-(L2[1]-L1[1])*L2[2])/det;out.push([L1[0]+L1[2]*t,L1[1]+L1[3]*t]);}
  const a=areaFirmada(out);return Math.sign(a)===sg&&Math.abs(a)>1?out:null;
}
const dentroConvexo=(ps,x,z)=>{const sg=Math.sign(areaFirmada(ps));for(let i=0;i<ps.length;i++){const a=ps[i],b=ps[(i+1)%ps.length];if(((b[0]-a[0])*(z-a[1])-(b[1]-a[1])*(x-a[0]))*sg<0)return false;}return true;};
const SIN_PARED=[0,0];
function vertice(dst,p,origen,max,col,fach,pared){
  if(dst.p.length/3+1>max)throw new RangeError('Límite de vértices de lote');
  dst.p.push(p[0]-origen[0],p[1]-origen[1],p[2]-origen[2]);dst.c.push(col.r,col.g,col.b);dst.f.push(fach[0],fach[1],fach[2],fach[3]);dst.w.push(pared[0],pared[1]);
}
/* un triángulo con su normal hacia donde se pide (n: [nx,ny,nz]); si queda al revés, se voltea */
function triHacia(dst,a,b,c,n,origen,max,col,fach,pa=SIN_PARED,pb=SIN_PARED,pc=SIN_PARED){
  const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
  const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
  if(nx*n[0]+ny*n[1]+nz*n[2]<0){vertice(dst,a,origen,max,col,fach,pa);vertice(dst,c,origen,max,col,fach,pc);vertice(dst,b,origen,max,col,fach,pb);}
  else{vertice(dst,a,origen,max,col,fach,pa);vertice(dst,b,origen,max,col,fach,pb);vertice(dst,c,origen,max,col,fach,pc);}
}
const ARRIBA=[0,1,0];
/** Un muro de a hasta b (en planta), de y0 a y1, mirando hacia n (en planta); la pared mide l y empieza en u0. */
function muro(dst,a,b,y0,y1,n,origen,max,col,fach,u0=0,l=Math.hypot(b[0]-a[0],b[1]-a[1])){
  const N=[n[0],0,n[1]],pa=[u0,l],pb=[u0+Math.hypot(b[0]-a[0],b[1]-a[1]),l];
  triHacia(dst,[a[0],y0,a[1]],[a[0],y1,a[1]],[b[0],y0,b[1]],N,origen,max,col,fach,pa,pa,pb);
  triHacia(dst,[b[0],y0,b[1]],[a[0],y1,a[1]],[b[0],y1,b[1]],N,origen,max,col,fach,pb,pa,pb);
}
function poligonoArriba(dst,ps,y,origen,max,col,fach){
  const caras=THREE.ShapeUtils.triangulateShape(ps.map(p=>new THREE.Vector2(p[0]-ps[0][0],p[1]-ps[0][1])),[]);
  if(caras.length!==ps.length-2)throw new Error('Triangulación incompleta');
  for(const [i,j,k] of caras)triHacia(dst,[ps[i][0],y,ps[i][1]],[ps[j][0],y,ps[j][1]],[ps[k][0],y,ps[k][1]],ARRIBA,origen,max,col,fach);
}
function cajaTecho(dst,cx,cz,y,a,b,h,ang,origen,max,col,fach){
  const c=Math.cos(ang),s=Math.sin(ang),p=[[-a,-b],[a,-b],[a,b],[-a,b]].map(([x,z])=>[cx+x*c-z*s,cz+x*s+z*c]);
  for(let i=0;i<4;i++){const q=p[i],r=p[(i+1)%4],mx=(q[0]+r[0])/2-cx,mz=(q[1]+r[1])/2-cz,l=Math.hypot(mx,mz)||1;muro(dst,q,r,y,y+h,[mx/l,mz/l],origen,max,col,fach);}
  poligonoArriba(dst,p,y+h,origen,max,col,fach);
}
/** El edificio o: sus muros y su techo. ap = {color, techo (color del techo), fach (los 4 datos de la fachada, ya relativos al
 *  origen en y), forma: 'terraza' | 'dos_aguas' | 'plano', semilla}. */
function edificio(o,base,dst,origen,max,ap){
  const ps=o.huella,h=o.altura_m;
  if(!Array.isArray(ps)||ps.length<3||ps.length>512||!ps.every(punto)||!fin(base)||!fin(h)||h<=0)throw new Error('Huella/altura inválida');
  const area=areaFirmada(ps);
  if(Math.abs(area)<1e-8)throw new Error('Huella sin área');
  const tope=base+h,sg=Math.sign(area),{color,techo,fach}=ap;
  /* los muros, mirando hacia afuera */
  for(let i=0;i<ps.length;i++){const a=ps[i],b=ps[(i+1)%ps.length],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;muro(dst,a,b,base,tope,[dz/l*sg,-dx/l*sg],origen,max,color,fach);}
  let forma=ap.forma;
  /* dos aguas: huella de 4 puntos casi rectangular; la cumbrera a lo largo del lado largo, con alero de 0,4 m */
  if(forma==='dos_aguas'){
    const e0=[ps[1][0]-ps[0][0],ps[1][1]-ps[0][1]],e1=[ps[2][0]-ps[1][0],ps[2][1]-ps[1][1]],l0=Math.hypot(...e0),l1=Math.hypot(...e1);
    if(ps.length!==4||Math.abs((e0[0]*e1[0]+e0[1]*e1[1])/(l0*l1))>0.08)forma='terraza';
    else{
      const cx=(ps[0][0]+ps[2][0])/2,cz=(ps[0][1]+ps[2][1])/2,[A,LA,B,LB]=l0>=l1?[[e0[0]/l0,e0[1]/l0],l0,[e1[0]/l1,e1[1]/l1],l1]:[[e1[0]/l1,e1[1]/l1],l1,[e0[0]/l0,e0[1]/l0],l0];
      const r=Math.min(3,LB*0.3),al=0.4,pend=r/(LB/2),P=(sa,sb,y)=>[cx+A[0]*sa+B[0]*sb,y,cz+A[1]*sa+B[1]*sb];
      const ea=LA/2+al,eb=LB/2+al,yAlero=tope-al*pend,yCum=tope+r;
      for(const lado of [-1,1]){
        const n=[B[0]*lado,0,B[1]*lado],N=[n[0]*pend,1,n[2]*pend];
        triHacia(dst,P(-ea,lado*eb,yAlero),P(ea,lado*eb,yAlero),P(ea,0,yCum),N,origen,max,techo,fach);
        triHacia(dst,P(-ea,lado*eb,yAlero),P(ea,0,yCum),P(-ea,0,yCum),N,origen,max,techo,fach);
        /* el piñón (muro) en cada extremo */
        const q=P(lado*LA/2,-LB/2,tope),w=P(lado*LA/2,LB/2,tope),c=P(lado*LA/2,0,yCum);
        triHacia(dst,q,w,c,[A[0]*lado,0,A[1]*lado],origen,max,color,fach,[0,LB],[LB,LB],[LB/2,LB]);
      }
      return;
    }
  }
  /* terraza: antepecho de 0,7 m alrededor (huellas convexas), y el tanque o el cuarto de la escalera */
  const adentro=forma==='terraza'&&esConvexo(ps)?haciaAdentro(ps,0.28):null;
  if(!adentro){poligonoArriba(dst,ps,tope,origen,max,techo,fach);return;}
  const piso=tope-0.7;
  for(let i=0;i<ps.length;i++){
    const a=ps[i],b=ps[(i+1)%ps.length],a2=adentro[i],b2=adentro[(i+1)%ps.length];
    triHacia(dst,[a[0],tope,a[1]],[b[0],tope,b[1]],[b2[0],tope,b2[1]],ARRIBA,origen,max,color,fach);
    triHacia(dst,[a[0],tope,a[1]],[b2[0],tope,b2[1]],[a2[0],tope,a2[1]],ARRIBA,origen,max,color,fach);
    const dx=b2[0]-a2[0],dz=b2[1]-a2[1],l=Math.hypot(dx,dz)||1;
    muro(dst,a2,b2,piso,tope,[-dz/l*sg,dx/l*sg],origen,max,color,[fach[0],fach[0],fach[0],0]);   /* la cara de adentro del antepecho, lisa */
  }
  poligonoArriba(dst,adentro,piso,origen,max,techo,fach);
  if(Math.abs(areaFirmada(adentro))>70&&(h>14||ap.semilla<.55)){
    let cx=0,cz=0;for(const [x,z] of adentro){cx+=x/adentro.length;cz+=z/adentro.length;}
    const alto=h>14,ang=Math.atan2(adentro[1][1]-adentro[0][1],adentro[1][0]-adentro[0][0]),sx=(ap.semilla*2-1)*2.2,sz=((ap.semilla*7)%1*2-1)*2.2;
    const x=cx+Math.cos(ang)*sx-Math.sin(ang)*sz,z=cz+Math.sin(ang)*sx+Math.cos(ang)*sz,[a,b,hh]=alto?[1.6,1.9,2.6]:[1.1,1.1,1.5];
    const esquinas=[[-a,-b],[a,-b],[a,b],[-a,b]].map(([u,v])=>[x+u*Math.cos(ang)-v*Math.sin(ang),z+u*Math.sin(ang)+v*Math.cos(ang)]);
    if(esquinas.every(([u,v])=>dentroConvexo(haciaAdentro(adentro,0.3)||adentro,u,v)))
      cajaTecho(dst,x,z,piso,a,b,hh,ang,origen,max,alto?new THREE.Color(0.62,0.61,0.58):new THREE.Color(0.24,0.25,0.26),[fach[0],fach[0],fach[0],0]);
  }
}
/* el color de un edificio: el de los datos, o el de las fachadas de su barrio (la paleta G‑3 de Antigravity, «fachadas»: 4
   colores calibrados); si el barrio no las trae, de su paleta de escenario. Lo genérico varía por tono. El ladrillo es
   ladrillo: su color es el del barro cocido, con su variación. */
const PALETA_BASE=['#3f8a4f','#5b4636','#0e6378','#e8e4c4','#ffd36b'];
const LADRILLOS=['#9c5a3c','#a8643f','#8f5236','#b06f4a'];
function colorEdificio(o,pz){
  if(o.color)return new THREE.Color(o.color);
  const t=fin(o.tono)?o.tono:.5;
  if(o.fachada==='ladrillo')return new THREE.Color(LADRILLOS[Math.floor(((t*5.3)%1)*LADRILLOS.length)]).offsetHSL(0,0,((t*11)%1-.5)*.05);
  const f=Array.isArray(pz?.fachadas)&&pz.fachadas.length?pz.fachadas:null,e=pz?.escenario||PALETA_BASE;
  if(!o.generico)return new THREE.Color(f?f[0]:e[3]);
  const c=(f?new THREE.Color(f[Math.min(f.length-1,Math.floor(t*f.length))]):new THREE.Color(t<.42?e[3]:t<.62?e[4]:t<.82?e[1]:e[2])).offsetHSL(0,0,((t*7)%1-.5)*(f?.08:.16));
  /* el tono es del barrio, pero la fachada siempre se lee: ni tan oscura que se pierdan las ventanas ni tan saturada que encandile */
  const h={};c.getHSL(h);return c.setHSL(h.h,Math.min(h.s,.36),Math.max(.36,Math.min(.8,h.l)));
}
const TEJA=new THREE.Color('#8a5442'),CONCRETO=new THREE.Color('#8e8a83');
/** El pie de un edificio (A‑P11): si su base de los datos queda apenas por encima del terreno más bajo de su huella (en la
 *  ladera de abajo), el zócalo baja hasta ese terreno, 0,3 m enterrado, y ya no flota. Una base a más de 1,5 m es a propósito
 *  (una pieza sobre otra, como la sede escalonada de EMSAY) y se respeta. */
export function pieEdificio(base,pie){return fin(pie)&&base-pie>0&&base-pie<1.5?pie-0.3:base;}
function edificioColor(o,dst,origen,max,color,suelo,pie){
  const t=fin(o.tono)?o.tono:((o.id?.length||7)*0.137)%1,estilo=ESTILOS_FACHADA[o.fachada]??(o.generico?ESTILOS_FACHADA.revoque:ESTILOS_FACHADA.revoque);
  const forma=o.techo||(o.generico?'terraza':'terraza'),techo=forma==='dos_aguas'?TEJA.clone().offsetHSL(((t*3.7)%1-.5)*.03,0,((t*9.1)%1-.5)*.08):CONCRETO.clone().lerp(color,.18);
  const base=pieEdificio(o.base_m,pie);
  const fach=[base-origen[1],o.base_m+o.altura_m-origen[1],Math.max(o.base_m,Math.min(o.base_m+o.altura_m-3,suelo))-origen[1],estilo+Math.min(.98,t)];
  edificio(o,base,dst,origen,max,{color,techo,fach,forma,semilla:t});
}
/* los árboles: dos formas facetadas (copa redonda y pino), con el tronco, en instancias */
let ARBOLES=null;
function formasArbol(){
  if(ARBOLES)return ARBOLES;
  const unir=(partes)=>{const pos=[],col=[];for(const [g,c] of partes){const n=g.index?g.toNonIndexed():g,a=n.attributes.position.array;for(let i=0;i<a.length;i+=3){pos.push(a[i],a[i+1],a[i+2]);col.push(c.r,c.g,c.b);}n.dispose();g.dispose();}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();g.computeBoundingSphere();return g;};
  const tronco=()=>new THREE.CylinderGeometry(.13,.2,1.8,5).translate(0,.9,0),cafe=new THREE.Color('#6b4a32'),verde=new THREE.Color('#ffffff');
  const copa=()=>{const g=new THREE.IcosahedronGeometry(1.75,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);p.setY(i,y*0.82);}return g.translate(0,3.2,0);};
  const sombra=new THREE.Color('#d8d8d8');
  ARBOLES=[unir([[tronco(),cafe],[copa(),verde],[new THREE.IcosahedronGeometry(1.1,0).translate(0.7,2.6,0.4),sombra]]),unir([[tronco(),cafe],[new THREE.ConeGeometry(1.6,3.2,8).translate(0,3.0,0),verde],[new THREE.ConeGeometry(1.15,2.6,8).translate(0,4.6,0),verde]])];
  return ARBOLES;
}
function soltar(g){
  g.removeFromParent();
  // Los árboles en instancias comparten su forma entre sectores: se sueltan sus instancias, no la forma.
  g.traverse(o=>{if(o.isInstancedMesh){o.dispose();return;}if(o.geometry)o.geometry.dispose();});
}

/** Escena por lotes: carga de datos separada de construcción GPU.
 * Índice completo v1; los sectores residentes son inmutables durante su vida.
 * Llamar actualizar con posición global y procesar una vez por frame.
 */
export class MundoSectores {
  constructor({indice,origenRender=[0,0,0],maxVerticesLote=120000,paletas=new Map(),opcionesCarga={},alCrearMalla=null,generico=null}){
    if(!indice||indice.version!==1||!fin(indice.tamano_m)||indice.tamano_m<250||indice.tamano_m>500||!Array.isArray(indice.sectores)||!indice.sectores.length||!Array.isArray(origenRender)||origenRender.length!==3||!origenRender.every(fin)||!Number.isInteger(maxVerticesLote)||maxVerticesLote<3)throw new RangeError('Índice u opciones de escena inválidos');
    this.indice=indice;this.origen=[...origenRender];this.maxVerticesLote=maxVerticesLote;this.alCrearMalla=alCrearMalla;
    // Lo genérico (mundo/generico.js): una función ({sector,vecinos,celda}) => {objetos,arboles}, una vez por versión de cada sector.
    this.generico=generico;this.genericos=new Map();
    this.catalogo=new Map(indice.sectores.map(s=>[s.id,s]));
    this.raiz=new THREE.Group();this.raiz.name='MundoSectoresV1';
    /* los materiales: el suelo natural con sus manchas, el asfalto con su señalización (render/vias.js), las fachadas
       (render/fachadas.js) y los árboles. La ciclorruta es de asfalto rojizo, como en Medellín (no de un color de juguete). */
    this.materiales={suelo:aplicarSuelo(new THREE.MeshStandardMaterial({color:0x6f7d4e,roughness:1})),vial:aplicarVias(new THREE.MeshStandardMaterial({color:0x4a4c50,roughness:.92})),ciclovia:aplicarVias(new THREE.MeshStandardMaterial({color:0x8a4a3c,roughness:.9}),{ciclovia:true}),edificio:aplicarFachadas(new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.85})),arbol:new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.95,flatShading:true})};
    this.paletas=paletas;this.materialesZona=new Map();this.lotes=new Map();this.versiones=new Map();this.secuencia=0;this.visibles=[];this.cola=[];this.errores=[];this.omisiones=[];this.faltantes=[];this.sucio=true;this.cerrado=false;
    this.recortados=null;this.seleccionVisible={modo:'sin-seleccion',candidatos:null,seleccionados:0,recortados:null,completa:null};
    /* la silueta lejana (render/silueta.js, O2‑A3): si el índice la trae, se ve el mundo entero más allá de lo cargado */
    this.silueta=null;this.siluetaInvalida=null;
    if(indice.silueta!==undefined){const motivo=motivoSiluetaInvalida(indice.silueta);if(motivo)this.siluetaInvalida=motivo;else{this.silueta=crearSilueta(indice.silueta,{origen:this.origen});this.raiz.add(this.silueta);}}
    const {alCargar,alExpulsar,...opts}=opcionesCarga;
    this.revision=0; // sube con cada sector que entra o sale: el juego compara un número en vez de armar una firma cada cuadro
    this.cargador=new CargadorSectores({...opts,catalogo:indice.sectores,alCargar:(id,s)=>{this.versiones.set(id,++this.secuencia);this.revision++;this.sucio=true;alCargar?.(id,s);},alExpulsar:(id,s)=>{this.versiones.delete(id);this.revision++;this.sucio=true;alExpulsar?.(id,s);}});
  }
  actualizar({x,z,rumbo=0,radio=500,radioVisible=160,visibles}){
    if(this.cerrado||![x,z,rumbo,radio,radioVisible].every(fin)||radioVisible<0)throw new RangeError('Escena cerrada o posición inválida');
    const t=this.indice.tamano_m;
    // Lo visible, del más cercano al más lejano, mientras quepa con sus dependencias en la caché del cargador: con la cámara
    // de lejos el radio crece, y los sectores más lejanos esperan en vez de romper la carga (this.recortados los cuenta).
    let ids,seleccion;
    if(visibles){ids=[...new Set(visibles)].sort();seleccion={modo:'explicita',candidatos:null,seleccionados:ids.length,recortados:null,completa:null};}
    else{
      const dist=s=>{const b=celda(s,t);return Math.hypot(Math.max(b[0]-x,0,x-b[2]),Math.max(b[1]-z,0,z-b[3]));};
      const cand=this.indice.sectores.map(s=>[s,dist(s)]).filter(([,d])=>d<=radioVisible).sort((a,b)=>a[1]-b[1]||a[0].id.localeCompare(b[0].id));
      const elegidos=new Set(),tope=this.cargador.tope;ids=[];
      for(const [s] of cand){const nuevos=[s.id,...(s.dependencias||[])].filter(d=>!elegidos.has(d));if(elegidos.size+nuevos.length>tope)continue;for(const d of nuevos)elegidos.add(d);ids.push(s.id);}
      ids.sort();const recortados=cand.length-ids.length;
      seleccion={modo:'radio',candidatos:cand.length,seleccionados:ids.length,recortados,completa:recortados===0};
    }
    this.cargador.actualizar({x,z,rumbo,radio,visibles:ids});
    this.seleccionVisible=seleccion;this.recortados=seleccion.recortados;
    if(ids.join('\0')!==this.visibles.join('\0')){this.visibles=ids;this.sucio=true;}
  }
  _planificar(){
    const datos=this.cargador.cache,t=this.indice.tamano_m,validas=[],propietarios=new Set();
    this.errores=[];this.omisiones=[];this.faltantes=[];
    for(const id of this.visibles){
      const c=this.catalogo.get(id),req=[id,...(c.dependencias||[])];
      if(req.some(d=>!datos.has(d))){this.faltantes.push(id);continue;}
      validas.push(c);for(const d of req)propietarios.add(d);
    }
    // Lo genérico de cada celda visible, con sus vecinos cargados; se rehace solo si cambia la versión de alguno.
    for(const id of [...this.genericos.keys()])if(!datos.has(id)){this.genericos.delete(id);this.revision++;}
    if(this.generico)for(const c of validas){
      const deps=c.dependencias||[],firma=[c.id,...deps].map(d=>this.versiones.get(d)).join(':'),previo=this.genericos.get(c.id);
      if(previo&&previo.firma===firma)continue;
      let r;try{r=this.generico({sector:datos.get(c.id),vecinos:deps.map(d=>datos.get(d)),celda:celda(c,t)})||{};}catch(e){r={};this.errores.push({id:'generico:'+c.id,error:String(e.message||e)});}
      this.genericos.set(c.id,{firma,objetos:Array.isArray(r.objetos)?r.objetos:[],arboles:Array.isArray(r.arboles)?r.arboles:[]});this.revision++;
    }
    const nodos=new Map(),planes=new Map(),idsTramo=new Set(),idsObjeto=new Set(),cajas=validas.map(s=>celda(s,t));
    for(const id of propietarios){
      const s=datos.get(id),c=this.catalogo.get(id);
      if(!s||s.id!==id||s.tamano_m!==t||!punto(s.origen)||s.origen[0]+t/2!==c.x||s.origen[1]+t/2!==c.z)throw new Error('Sector no coincide con índice: '+id);
      for(const n of s.nodos){if(nodos.has(n.id))throw new Error('Nodo global duplicado: '+n.id);nodos.set(n.id,{n,id});}
    }
    // Terrain only for visible cells; roads and objects owned by dependencies
    // are emitted once, when their conservative box intersects a ready cell.
    for(const c of validas){
      const s=datos.get(c.id);
      if(!relieveValido(s)){this.omisiones.push({id:c.id,tipo:'relieve_sin_datos'});continue;}
      planes.set('suelo:'+s.id,{tipo:'suelo',s,zona:s.zona,firma:String(this.versiones.get(s.id))});
    }
    for(const id of propietarios){
      const s=datos.get(id),partes={vial:[],ciclovia:[],edificio:[]},firmas={vial:[],ciclovia:[],edificio:[]};
      for(const tramo of s.tramos){
        if(idsTramo.has(tramo.id))throw new Error('Tramo global duplicado: '+tramo.id);idsTramo.add(tramo.id);
        const limites=caja(tramo.puntos,tramo.ancho_m/2);
        if(!cajas.some(b=>toca(b,limites)))continue;
        const a=nodos.get(tramo.desde),b=nodos.get(tramo.hasta);
        if(!a||!b){this.omisiones.push({id:tramo.id,tipo:'extremos_sin_datos'});continue;}
        if(!['vial','ciclovia'].includes(tramo.red))throw new Error('Red desconocida');
        partes[tramo.red].push({tramo,a:a.n,b:b.n});firmas[tramo.red].push([tramo.id,this.versiones.get(a.id),this.versiones.get(b.id)]);
      }
      for(const o of s.objetos){
        if(idsObjeto.has(o.id))throw new Error('Objeto global duplicado: '+o.id);idsObjeto.add(o.id);
        const limites=caja(o.huella);
        if(!cajas.some(b=>toca(b,limites)))continue;
        // Altura de edificio relativa a su base explícita. No adivinar niveles.
        if(!fin(o.altura_m)||o.altura_m<=0||!fin(o.base_m)){this.omisiones.push({id:o.id,tipo:'edificio_sin_alturas'});continue;}
        partes.edificio.push(o);firmas.edificio.push(o.id);
      }
      const gen=this.genericos.get(id);
      if(gen&&validas.some(c=>c.id===id)){
        for(const o of gen.objetos){if(idsObjeto.has(o.id))throw new Error('Objeto global duplicado: '+o.id);idsObjeto.add(o.id);partes.edificio.push(o);}
        firmas.edificio.push('generico:'+gen.firma);
        if(gen.arboles.length)planes.set('arboles:'+id,{tipo:'arboles',zona:s.zona,partes:gen.arboles,firma:gen.firma});
      }
      for(const tipo of Object.keys(partes))if(partes[tipo].length)planes.set(tipo+':'+id,{tipo,zona:s.zona,partes:partes[tipo],firma:JSON.stringify([this.versiones.get(id),firmas[tipo]])});
    }
    for(const [k,l] of this.lotes)if(planes.get(k)?.firma!==l.firma){soltar(l.grupo);this.lotes.delete(k);}
    this.cola=[...planes].filter(([k])=>!this.lotes.has(k));
  }
  _crear(k,p){
    const grupo=new THREE.Group();grupo.name=k;
    let g;
    try{
      const pz=this.paletas.get(p.zona);
      if(p.tipo==='arboles'){this._crearArboles(k,p,grupo,pz);return;}
      if(p.tipo==='suelo')g=mallaRelieve(p.s,this.origen,this.maxVerticesLote);
      else if(p.tipo==='edificio'){
        const dst={p:[],c:[],f:[],w:[]};
        for(const v of p.partes)edificioColor(v,dst,this.origen,this.maxVerticesLote,colorEdificio(v,pz),this._sueloDe(v),this._pieDe(v));
        g=geometria(dst.p);g.setAttribute('color',new THREE.Float32BufferAttribute(dst.c,3));g.setAttribute('aFachada',new THREE.Float32BufferAttribute(dst.f,4));g.setAttribute('aPared',new THREE.Float32BufferAttribute(dst.w,2));
      }else{
        const dst={p:[],v:[]},terreno=(x,z)=>this.altura(x,z),cebra=n=>n.cruce==='semaforo'||n.cruce==='cebra';
        for(const v of p.partes)cinta(v.tramo,v.a,v.b,dst,this.origen,this.maxVerticesLote,terreno,p.tipo==='vial'?(cebra(v.a)?1:0)+(cebra(v.b)?2:0):0);
        g=geometria(dst.p);g.setAttribute('aVia',new THREE.Float32BufferAttribute(dst.v,4));
      }
      let material=this.materiales[p.tipo];
      if(pz&&p.tipo==='suelo'){const key=p.zona+':'+p.tipo;if(!this.materialesZona.has(key))this.materialesZona.set(key,aplicarSuelo(new THREE.MeshStandardMaterial({color:sueloNatural(pz),roughness:1})));material=this.materialesZona.get(key);}
      const m=new THREE.Mesh(g,material);m.receiveShadow=true;m.castShadow=p.tipo==='edificio';grupo.add(m);
      // Aviso al juego (p. ej. la transparencia de render/oclusion.js en los edificios); un fallo suyo no tumba el lote.
      try{this.alCrearMalla?.(p.tipo,m,k);}catch(e){this.errores.push({id:k,error:'alCrearMalla: '+String(e.message||e)});}
      const vertices=g.attributes.position.count,triangulos=(g.index?.count??vertices)/3;
      const bytes=Object.values(g.attributes).reduce((s,a)=>s+a.array.byteLength,0)+(g.index?.array.byteLength??0);
      this.raiz.add(grupo);this.lotes.set(k,{grupo,firma:p.firma,vertices,triangulos,bytes});
    }catch(e){g?.dispose();grupo.removeFromParent();throw e;}
  }
  _crearArboles(k,p,grupo,pz){
    /* verdes naturales; el follaje del barrio (G‑3), si no es verde (el guayacán rosado o amarillo), de acento en uno de cada cuatro */
    const VERDES=['#4d6b37','#58763d','#41613a','#667f42','#527448'].map(c=>new THREE.Color(c)),acento=pz?.follaje_arbol?new THREE.Color(pz.follaje_arbol):null;
    if(acento){const h={};acento.getHSL(h);if(h.h>0.16&&h.h<0.45)VERDES.push(acento.clone().offsetHSL(0,-0.12,-0.04));}
    const esAcento=acento&&VERDES.at(-1)!==acento,formas=formasArbol(),tmp=new THREE.Object3D(),col=new THREE.Color(),hsl={};
    let n=0;
    for(const tipo of [0,1]){
      const lista=p.partes.filter(a=>a.tipo===tipo);if(!lista.length)continue;
      const im=new THREE.InstancedMesh(formas[tipo],this.materiales.arbol,lista.length);im.name='arboles-'+tipo;im.castShadow=true;im.receiveShadow=true;
      lista.forEach((a,i)=>{tmp.position.set(a.x-this.origen[0],a.y-this.origen[1],a.z-this.origen[2]);tmp.rotation.set(0,(a.x*12.9898+a.z*78.233)%6.283,0);tmp.scale.setScalar(a.escala);tmp.updateMatrix();im.setMatrixAt(i,tmp.matrix);
        const r=Math.abs((a.x*.731+a.z*.517)%1),base=esAcento&&tipo===0&&r<.25?acento:VERDES[Math.floor(Math.abs((a.x*.37+a.z*.11)%1)*VERDES.length)%VERDES.length];
        col.copy(base).offsetHSL(((a.x*.37+a.z*.11)%1-.5)*.03,0,((a.x*.53+a.z*.29)%1-.5)*.08-(tipo?.04:0));col.getHSL(hsl);col.setHSL(hsl.h,Math.min(hsl.s,.5),Math.max(.18,hsl.l));im.setColorAt(i,col);   /* nunca negro, nunca de juguete */});
      im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;im.computeBoundingSphere();
      grupo.add(im);n+=lista.length;
    }
    this.raiz.add(grupo);this.lotes.set(k,{grupo,firma:p.firma,vertices:0,triangulos:0,bytes:n*64,instancias:n,compartida:true});
  }
  /** Todos los edificios de los sectores cargados, de los datos y genéricos: un solo registro para la cámara y los choques. */
  *objetos(){
    for(const s of this.cargador.cache.values())for(const o of s.objetos)yield o;
    for(const g of this.genericos.values())for(const o of g.objetos)yield o;
  }
  /** Los árboles genéricos (para que el juego los haga chocar). */
  *arboles(){for(const g of this.genericos.values())for(const a of g.arboles)yield a;}
  procesar({maxLotes=1}={}){
    if(this.cerrado||!Number.isInteger(maxLotes)||maxLotes<1)throw new RangeError('Presupuesto de lotes inválido');
    if(this.sucio){
      this.sucio=false;
      try{this._planificar();}catch(e){for(const l of this.lotes.values())soltar(l.grupo);this.lotes.clear();this.cola=[];this.errores.push({id:'plan',error:String(e.message||e)});}
    }
    let hechos=0;
    while(hechos<maxLotes&&this.cola.length){const [k,p]=this.cola.shift();try{this._crear(k,p);}catch(e){this.errores.push({id:k,error:String(e.message||e)});}hechos++;}
    return this.estado();
  }
  /** El suelo de la planta baja de un edificio: el más alto bajo su huella (lo genérico ya lo trae; para los de los datos se
   *  mide en el relieve cargado). Debajo queda el zócalo. */
  _sueloDe(o){
    if(fin(o.suelo_m))return o.suelo_m;
    let s=-Infinity;for(const [x,z] of o.huella){const h=this.altura(x,z);if(fin(h))s=Math.max(s,h);}
    return fin(s)?s:o.base_m+0.3;
  }
  /** El terreno más bajo bajo la huella (sus esquinas y tres puntos por lado); lo genérico ya trae su base enterrada. */
  _pieDe(o){
    if(o.generico)return NaN;
    let s=Infinity;const H=o.huella;
    for(let i=0;i<H.length;i++){const a=H[i],b=H[(i+1)%H.length];for(const t of [0,.25,.5,.75]){const h=this.altura(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t);if(fin(h))s=Math.min(s,h);}}
    return s;
  }
  altura(x,z){
    // Preferir el suelo visible de celda semiabierta; el borde externo es válido.
    const t=this.indice.tamano_m,candidatos=this.visibles.map(id=>this.catalogo.get(id)).filter(c=>this.lotes.has('suelo:'+c.id));
    const dentro=c=>x>=c.x-t/2&&x<c.x+t/2&&z>=c.z-t/2&&z<c.z+t/2;
    for(const c of [...candidatos.filter(dentro),...candidatos.filter(c=>!dentro(c))]){
      const s=this.cargador.cache.get(c.id);if(!s)continue;
      const h=alturaValidada(s,x,z);if(h!==undefined)return h;
    }
    return undefined;
  }
  estado(){
    const carga=this.cargador.estado(),l=[...this.lotes.values()];
    return {carga,silueta:this.silueta?this.silueta.userData.silueta:this.siluetaInvalida?{invalida:this.siluetaInvalida}:null,visibles:[...this.visibles],seleccionVisible:{...this.seleccionVisible},faltantesDatos:[...this.faltantes],pendientesLotes:this.cola.length,lotes:l.length,vertices:l.reduce((n,v)=>n+v.vertices,0),triangulos:l.reduce((n,v)=>n+v.triangulos,0),bytesGeometria:l.reduce((n,v)=>n+v.bytes,0),omisiones:this.omisiones.map(o=>({...o})),errores:this.errores.map(e=>({...e})),listo:!this.cerrado&&!this.sucio&&!carga.fatal&&!carga.faltantes.length&&!this.faltantes.length&&!this.cola.length&&!this.errores.length&&!this.omisiones.length};
  }
  cerrar(){
    if(this.cerrado)return;
    this.cerrado=true;this.cargador.cerrar();
    for(const l of this.lotes.values())soltar(l.grupo);
    this.lotes.clear();this.cola=[];this.visibles=[];this.faltantes=[];this.omisiones=[];soltarSilueta(this.silueta);this.silueta=null;this.raiz.removeFromParent();
    for(const mat of [...Object.values(this.materiales),...this.materialesZona.values()])mat.dispose();this.materialesZona.clear();
  }
}
