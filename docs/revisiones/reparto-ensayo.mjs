/* Prototipo de diseño jugable: checkpoints sobre ciclovías existentes.
 * No escribe guardados, premios de campaña ni geometría; no altera juego/.
 * El consumidor aporta posiciones aceptadas por su física y dt de paso fijo.
 * Coordenadas en metros. No usa cronómetros de pared. */
const fin=Number.isFinite;
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const cmp=(a,b)=>a<b?-1:a>b?1:0;
export function redReparto(sectores){
 const nodos=new Map(),aristas=new Map(),vecinos=new Map();
 for(const s of sectores)for(const n of s.nodos){if(nodos.has(n.id))throw Error('Nodo duplicado');nodos.set(n.id,n);vecinos.set(n.id,[]);}
 for(const s of sectores)for(const t of s.tramos){
  if(t.red!=='ciclovia')continue;
  if(aristas.has(t.id)||!nodos.has(t.desde)||!nodos.has(t.hasta))throw Error('Tramo inválido');
  const l=t.puntos.slice(1).reduce((v,p,i)=>v+dist(p,t.puntos[i]),0);
  if(!(l>0))throw Error('Longitud inválida');
  const e={...t,largo:l};aristas.set(e.id,e);
  vecinos.get(e.desde).push({id:e.hasta,l,tramo:e.id});vecinos.get(e.hasta).push({id:e.desde,l,tramo:e.id});
 }
 for(const v of vecinos.values())v.sort((a,b)=>cmp(a.id,b.id)||cmp(a.tramo,b.tramo));
 const puntos=[];
 for(const e of aristas.values()){
  if(e.largo<40||e.nivel!==0||e.ancho_m<2.2)continue;
  let d=e.largo/2,i=1;while(i<e.puntos.length-1&&d>dist(e.puntos[i-1],e.puntos[i])){d-=dist(e.puntos[i-1],e.puntos[i]);i++;}
  const a=e.puntos[i-1],b=e.puntos[i],u=d/dist(a,b),posicion=[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];
  const y=(nodos.get(e.desde).altura_m+nodos.get(e.hasta).altura_m)/2+.035;
  puntos.push({id:e.id,posicion,y,desde:e.desde,hasta:e.hasta,medio:e.largo/2});
 }
 puntos.sort((a,b)=>cmp(a.id,b.id));
 function desde(n){
  const ds=new Map([[n,0]]),q=[[0,n]];
  while(q.length){q.sort((a,b)=>a[0]-b[0]||cmp(a[1],b[1]));const [d,id]=q.shift();if(d!==ds.get(id))continue;
   for(const v of vecinos.get(id)){const nd=d+v.l;if(nd<(ds.get(v.id)??Infinity)){ds.set(v.id,nd);q.push([nd,v.id]);}}
  }return ds;
 }
 const cache=new Map();
 const get=n=>{if(!cache.has(n))cache.set(n,desde(n));return cache.get(n);};
 const distancia=(a,b)=>a.id===b.id?0:a.medio+b.medio+Math.min(...[a.desde,a.hasta].flatMap(n=>[b.desde,b.hasta].map(m=>get(n).get(m)??Infinity)));
 return {puntos,distancia};
}
export function catalogoReparto(red,{min=100,max=450}={}){
 if(!fin(min)||!fin(max)||min<=0||max<min)throw RangeError('Rango inválido');
 const destinos=new Map();
 for(const a of red.puntos){const bs=[];for(const b of red.puntos){if(a.id===b.id)continue;const metros=red.distancia(a,b);if(metros>=min&&metros<=max)bs.push({punto:b,metros});}if(bs.length)destinos.set(a.id,bs);}
 return destinos;
}
export class RepartoEnsayo{
 constructor(red,{semilla=1,segundos=240,min=100,max=450,velocidadReferencia=7}={}){
  if(!Number.isInteger(semilla)||!fin(segundos)||segundos<=0||!fin(velocidadReferencia)||velocidadReferencia<=0)throw RangeError('Configuración inválida');
  this.red=red;this.destinos=catalogoReparto(red,{min,max});this.semilla=semilla>>>0;this.restante=segundos;this.velocidadReferencia=velocidadReferencia;this.entregas=0;this.puntos=0;this.fase='recoger';this.activo=false;this.objetivo=null;this.recogida=null;this.ultimo=null;this.eventos=[];
 }
 azar(n){this.semilla=(Math.imul(this.semilla,1664525)+1013904223)>>>0;return this.semilla%n;}
 iniciar(id){if(this.activo||this.objetivo||!this.destinos.has(id))return false;this.recogida=this.red.puntos.find(p=>p.id===id);this.objetivo=this.recogida;this.activo=true;return true;}
 paso(dt,cuerpo,{pausa=false}={}){
  if(!fin(dt)||dt<0||dt>.1||![cuerpo.x,cuerpo.y,cuerpo.z].every(fin))throw RangeError('Paso inválido');
  if(!this.activo||pausa)return this.estado();
  this.restante=Math.max(0,this.restante-dt);
  if(this.restante===0){this.activo=false;this.fase='fin';return this.estado();}
  const p=this.objetivo;
  if(Math.hypot(cuerpo.x-p.posicion[0],cuerpo.z-p.posicion[1])>4||Math.abs(cuerpo.y-p.y)>1.5)return this.estado();
  if(this.fase==='recoger'){
   const lista=this.destinos.get(p.id),d=lista[this.azar(lista.length)];this.objetivo=d.punto;this.metros=d.metros;this.fase='entregar';
   // Evita contratos que el reloj ya no permite completar a la velocidad de referencia.
   if(this.restante<d.metros/this.velocidadReferencia+8){this.fase='fin';this.activo=false;}
   else this.eventos.push({tipo:'recogida',id:p.id});
  }else if(this.fase==='entregar'){
   this.entregas++;this.puntos+=Math.round(this.metros/10)+20;this.eventos.push({tipo:'entrega',id:p.id,metros:this.metros});
   this.ultimo=p.id;this.recogida=p;this.fase='recoger';this.objetivo=p;
   if(!this.destinos.has(p.id)){this.activo=false;this.fase='fin';}
   // No activar recogida y entrega en el mismo paso.
  }
  return this.estado();
 }
 estado(){return {fase:this.fase,activo:this.activo,restante:this.restante,entregas:this.entregas,puntos:this.puntos,objetivo:this.objetivo?{...this.objetivo,posicion:[...this.objetivo.posicion]}:null,eventos:this.eventos.map(e=>({...e}))};}
}
