// Red de navegación independiente de la distancia de renderizado; sólo vial.
const d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const largo=p=>p.slice(1).reduce((n,v,i)=>n+d(v,p[i]),0);
export function proyectar(p,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy,t=l?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l)):0;const q=[a[0]+t*dx,a[1]+t*dy];return {q,t,m:d(p,q)};}
export class RedGPS{
 constructor(sectores){
  this.ady=new Map();this.tramos=[];this.hitos=[];const ids=new Set();
  const add=(a,b,p)=>{if(!this.ady.has(a))this.ady.set(a,[]);this.ady.get(a).push({b,p,L:largo(p)});};
  for(const s of sectores){
   for(const h of s.hitos||[])if(h.posicion&&h.nombre&&!this.hitos.some(x=>x.id===h.id))this.hitos.push({id:h.id,nombre:h.nombre,p:h.posicion});
   for(const t of s.tramos||[]){
    if(t.red!=='vial'||ids.has(t.id)||!t.desde||!t.hasta||t.puntos.length<2)continue;
    ids.add(t.id);this.tramos.push(t);add(t.desde,t.hasta,t.puntos);
    if(t.sentido!=='unico'&&t.oneway!==true)add(t.hasta,t.desde,[...t.puntos].reverse());
   }
  }
 }
 cerca(p){let m=null;for(const t of this.tramos)for(let i=0;i<t.puntos.length-1;i++){const s=proyectar(p,t.puntos[i],t.puntos[i+1]);if(!m||s.m<m.m)m={...s,i,tramo:t};}return m;}
 ruta(a,b){
  const A=this.cerca(a),B=this.cerca(b);if(!A||!B||A.m>80||B.m>80)return null;
  const uno=t=>t.sentido==='unico'||t.oneway===true;
  const ta=A.tramo,tb=B.tramo;
  const salida=[{b:ta.hasta,p:[A.q,...ta.puntos.slice(A.i+1)]}];
  if(!uno(ta))salida.push({b:ta.desde,p:[A.q,...ta.puntos.slice(0,A.i+1).reverse()]});
  const llegada=[{b:tb.desde,p:[...tb.puntos.slice(0,B.i+1),B.q]}];
  if(!uno(tb))llegada.push({b:tb.hasta,p:[...tb.puntos.slice(B.i+1).reverse(),B.q]});
  let mejor=null;
  if(ta.id===tb.id){const x=A.i+A.t,y=B.i+B.t;if(x<=y)mejor=[A.q,...ta.puntos.slice(A.i+1,B.i+1),B.q];else if(!uno(ta))mejor=[B.q,...ta.puntos.slice(B.i+1,A.i+1),A.q].reverse();}
  const g=new Map(),prev=new Map(),q=new Set();
  for(const e of salida){const L=largo(e.p);if(L<(g.get(e.b)??Infinity)){g.set(e.b,L);prev.set(e.b,{p:e.p,ant:null});q.add(e.b);}}
  while(q.size){let u=null,min=Infinity;for(const k of q)if(g.get(k)<min){u=k;min=g.get(k);}q.delete(u);
   for(const e of this.ady.get(u)||[]){const L=min+e.L;if(L<(g.get(e.b)??Infinity)){g.set(e.b,L);prev.set(e.b,{p:e.p,ant:u});q.add(e.b);}}
  }
  for(const e of llegada){if(!g.has(e.b)||g.get(e.b)+largo(e.p)>=(mejor?largo(mejor):Infinity))continue;let u=e.b,partes=[e.p];while(u!==null){const v=prev.get(u);partes.unshift(v.p);u=v.ant;}mejor=partes.flat();}
  if(!mejor)return null;const puntos=mejor.filter((p,i)=>!i||d(p,mejor[i-1])>.001);
  return {puntos,metros:largo(puntos),acceso_inicio:A.m,acceso_destino:B.m,destino:B.q};
 }
}
// Seguimiento métrico de la polilínea: la proyección devuelve distancia acumulada.
export function progreso(r,p,anterior=null){
 if(!r||r.puntos.length<2)return {restante:0,avance:0,desvio:r?d(p,r.destino):Infinity,proximo:r?.destino,indice:0,q:r?.destino};
 let m=null,ac=0;
 for(let i=0;i<r.puntos.length-1;i++){
  const a=r.puntos[i],b=r.puntos[i+1],v=proyectar(p,a,b),L=d(a,b),avance=ac+v.t*L;
  // Sólo desempatar pasos prácticamente iguales por continuidad, no ocultar una desviación real.
  if(!m||v.m<m.desvio-.25||(Math.abs(v.m-m.desvio)<=.25&&Number.isFinite(anterior)&&Math.abs(avance-anterior)<Math.abs(m.avance-anterior)))m={desvio:v.m,restante:Math.max(0,r.metros-avance),avance,proximo:b,indice:i,q:v.q};
  ac+=L;
 }
 return m;
}
const ang=(a,b)=>Math.atan2(b[0]-a[0],b[1]-a[1]);
const diferencia=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
export function instruccion(r,p,rumbo,g=progreso(r,p)){
 if(!r||!g.q)return {tipo:'sin-ruta',texto:'Sin ruta',metros:0};
 if(g.restante<=8&&d(p,r.destino)<=8)return {tipo:'llegada',texto:'Llegaste al acceso',metros:0};
 const dif=diferencia(ang(p,g.q),rumbo);
 if(g.desvio>12)return {tipo:'acceso',texto:Math.abs(dif)>2.3?'Da la vuelta hacia la ruta':dif>.55?'Acércate por la derecha':dif<-.55?'Acércate por la izquierda':'Acércate a la ruta',metros:Math.round(g.desvio)};
 const pts=r.puntos;let acum=0,desde=g.q;
 // Buscar un cambio de rumbo significativo por delante, no cada vértice de una curva suave.
 for(let i=g.indice;i<pts.length-1;i++){
  const b=pts[i+1];acum+=d(desde,b);desde=b;
  if(i+2>=pts.length)break;
  const antes=pts[Math.max(g.indice,i-1)],despues=pts[Math.min(pts.length-1,i+3)];
  if(d(antes,b)<.01||d(b,despues)<.01)continue;
  const delta=diferencia(ang(b,despues),ang(antes,b));
  if(Math.abs(delta)>.65){
   const tipo=Math.abs(delta)>2.5?'retorno':delta>0?'derecha':'izquierda',giro=tipo==='retorno'?'Da la vuelta':tipo==='derecha'?'Gira a la derecha':'Gira a la izquierda';
   return {tipo,metros:Math.round(acum),texto:acum<15?giro:'En '+Math.round(acum)+' m, '+giro.toLowerCase()};
  }
  if(acum>160)break;
 }
 return {tipo:'recto',texto:g.restante<30?'Acceso al destino cerca':'Sigue por la ruta',metros:Math.round(g.restante)};
}
export function rutaRestante(r,g){return r&&g?.q?[g.q,...r.puntos.slice(g.indice+1)]:r?.puntos||[];}
