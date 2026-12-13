import { salidaDe } from './calzadas.js';
/* Adaptación de la red diseñada: sólo calzadas bidireccionales de dos carriles,
 * rectas o desviación lateral <= 15 cm. No inventa calles ni ocupa ciclovías.
 * Física, reserva de cruces, choque y malla pertenecen a Motor City. */
export function ampliarRedRecta(red,sectores){
 for(const s of sectores)for(const n of s.nodos)red.nodos.set(n.id,n);
 const exclusivos=new Set(sectores.flatMap(s=>s.tramos).filter(t=>t.red==='ciclovia'&&t.circulacion?.tipo==='lateral').map(t=>t.circulacion.vial));
 for(const s of sectores)for(const t of s.tramos){
  if(t.red!=='vial'||t.nivel!==0||t.carriles!==2||t.tipo==='peatonal'||t.tipo==='glorieta'||t.sentido||t.oneway||exclusivos.has(t.id)||!Number.isFinite(t.calzada_m)||t.calzada_m<5.2||t.puntos.length<2)continue;
  const a=red.nodos.get(t.desde),b=red.nodos.get(t.hasta);if(!a||!b)continue;
  const [x,z]=t.puntos[0],q=t.puntos.at(-1),vx=q[0]-x,vz=q[1]-z,largo=Math.hypot(vx,vz);
  if(largo<35||Math.hypot(x-a.posicion[0],z-a.posicion[1])>.05||Math.hypot(q[0]-b.posicion[0],q[1]-b.posicion[1])>.05)continue;
  const dx=vx/largo,dz=vz/largo;
  let anterior=-1;
  if(t.puntos.some(p=>{const u=(p[0]-x)*dx+(p[1]-z)*dz,d=Math.abs((p[0]-x)*dz-(p[1]-z)*dx),malo=d>.15||u<anterior-1e-6||u>largo+1e-6;anterior=u;return malo;}))continue;
  const ancho=t.calzada_m/2;
  for(const sentido of [1,-1]){
   const id=t.id+':'+sentido;
   if(red.carriles.has(id))continue;
   // Circulación por la derecha en coordenadas x este, z norte.
   red.carriles.set(id,{id,tramo:t.id,sentido,ancho_m:ancho,offset_m:-sentido*ancho/2,x,z,dx,dz,largo,y0:a.altura_m,y1:b.altura_m,nivel:0,desde:sentido===1?t.desde:t.hasta,hasta:sentido===1?t.hasta:t.desde,transicion_m:Math.min(10,largo*.2),sector:s.id});
  }
 }
 return red;
}
/* La fase de un semáforo, una sola para los carros y para las luces de las esquinas (semaforos.js, A‑4 de la F7):
 * un ciclo de 12,4 s por cruce, desfasado por su posición; verde 5 s, ámbar 1,5 s y rojo 5,9 s. En el ámbar los carros
 * todavía pasan, como en la calle: para ellos es verde mientras la fase vaya por debajo de 6,5 s. */
export const CICLO_CRUCE=12.4,VERDE_HASTA=5,AMBAR_HASTA=6.5;
/* 7‑dic, pedido del autor: «cada juego debe tener su propio circuito de funcionamiento». Cada juego trae su ciclo:
 * - Run City (Orbe): el de siempre, el de arriba.
 * - EnCicla 3D: es arcade, y el rojo dura poco (4 s) para que pedalear no se sienta lento (R10).
 * - El Metro 3D: es simulación, con un ámbar de 3 s, el valor común en las ciudades, y un ciclo más largo, de 20 s. Los
 *   tiempos de Medellín están por confirmar con la Secretaría de Movilidad.
 * Es provisional (M‑19 de docs/PREGUNTAS-PENDIENTES.md): faltan los tiempos de verdad. Desde el 13‑dic cada cruce tiene dos
 * fases (abajo). principal.js escoge el ciclo con usarCicloCruce(), y los carros y las luces leen la misma fase. */
/* 13‑dic, el autor: «recuerden terminar el trabajo de los semáforos y orden de movimiento de la ciudad». Las dos fases del cruce, el
 * circuito de verdad (§ 2.1 de docs/RELEVO-8DIC-PENDIENTES.md):
 * - el eje 0 de cada cruce es el de su vía de carros más ancha, la avenida (referenciaCruce), y el eje 1 el de las vías que la
 *   cruzan, a más de 45° de ella (ejeDe);
 * - el eje 0 lleva el ciclo del juego de siempre: verde, ámbar y rojo, con los mismos tiempos;
 * - el eje 1 espera un rojo total (todoRojo, medio segundo) después del ámbar del eje 0; tiene su verde y su ámbar, y deja otro rojo
 *   total antes de que vuelva el verde del eje 0. Su verde es lo que queda del ciclo: 3,4 s en Run City, 1,5 s en EnCicla y 4 s en
 *   El Metro. La avenida tiene el verde largo, como en la calle.
 * Nunca hay dos ejes en verde o en ámbar a la vez. Los carros (TraficoPrincipal.paso), las luces de las esquinas (semaforos.js) y la
 * carrera de Run City (carrera.js) leen la misma fase: faseEje con el eje de la vía por donde se llega (ejeCruce). */
export const TODO_ROJO=.5,CEDE_M=30;   // CEDE_M: hasta dónde mira la calle si viene alguien por la avenida (ceder el paso)
export const CICLOS_CRUCE=Object.freeze({'run-city':Object.freeze({ciclo:CICLO_CRUCE,verde:VERDE_HASTA,ambar:AMBAR_HASTA-VERDE_HASTA,todoRojo:TODO_ROJO}),encicla:Object.freeze({ciclo:11,verde:5.5,ambar:1.5,todoRojo:TODO_ROJO}),metro:Object.freeze({ciclo:20,verde:9,ambar:3,todoRojo:TODO_ROJO})});
let cicloCruce=CICLOS_CRUCE['run-city'];
export function usarCicloCruce(juego){cicloCruce=CICLOS_CRUCE[juego]||CICLOS_CRUCE['run-city'];return cicloCruce;}
export const cicloCruceActual=()=>cicloCruce;
/* el verde del eje 1: lo que queda del ciclo después del verde y el ámbar del eje 0, su propio ámbar y los dos rojos totales */
export const verdeEje1=C=>C.ciclo-C.verde-2*C.ambar-2*(C.todoRojo??TODO_ROJO);
// En JS % conserva el signo: normalizar solo los restos negativos evita un verde inicial espurio.
export function faseEje(t,posicion,eje=0,C=cicloCruce){
 const L=C.ciclo;let f=(t+(posicion[0]*7+posicion[1]*3)%L)%L;if(f<0)f+=L;
 let verde=C.verde;
 // el eje 1 es el mismo reloj corrido hasta su verde, que empieza tras el ámbar del eje 0 y un rojo total
 if(eje===1){f=((f-C.verde-C.ambar-(C.todoRojo??TODO_ROJO))%L+L)%L;verde=verdeEje1(C);}
 return f<verde?'verde':f<verde+C.ambar?'ambar':'rojo';
}
/* la fase del eje 0 (la avenida): la de siempre */
export function faseCruce(t,posicion,C=cicloCruce){return faseEje(t,posicion,0,C);}
/* el rumbo de una vía sin su sentido: un ángulo en [0, π), con x al este y z al norte */
const rumboEje=(dx,dz)=>{let a=Math.atan2(dx,dz)%Math.PI;if(a<0)a+=Math.PI;return a;};
/* el eje (0 o 1) de una vía de rumbo (dx, dz) en un cruce cuyo eje 0 tiene el rumbo ref */
export function ejeDe(ref,dx,dz){let d=Math.abs(rumboEje(dx,dz)-ref);if(d>Math.PI/2)d=Math.PI-d;return d<Math.PI/4?0:1;}
/* el rumbo del eje 0 de un cruce: el de su vía de carros más ancha (con el mismo ancho, la de id menor), como sale del nodo. Se
 * guarda la primera vez para todos: los carros, las luces y la carrera ven el mismo eje aunque después llegue el sector vecino */
const REFERENCIAS=new Map();
export function referenciaCruce(n,tramos){
 const p=n.posicion||[0,0],k=n.id+'@'+Math.round(p[0])+','+Math.round(p[1]),ya=REFERENCIAS.get(k);if(ya!==undefined)return ya;
 let mejor=null,ancho=-1;
 for(const t of tramos||[]){
  if(t.red!=='vial'||!t.puntos||t.puntos.length<2||t.desde===t.hasta||(t.desde!==n.id&&t.hasta!==n.id))continue;
  const w=t.calzada_m??t.ancho_m??0;
  if(!mejor||w>ancho+1e-6||(Math.abs(w-ancho)<=1e-6&&String(t.id)<String(mejor.id))){mejor=t;ancho=w;}
 }
 if(!mejor)return 0;   // sin vías todavía: norte‑sur, y no se guarda
 const u=salidaDe(mejor,n.id),ref=rumboEje(u[0],u[1]);REFERENCIAS.set(k,ref);return ref;
}
/* el eje de la vía de rumbo (dx, dz) en el cruce n del mundo */
export const ejeCruce=(mundo,n,dx,dz)=>ejeDe(referenciaCruce(n,mundo?._tramosDeNodo?mundo._tramosDeNodo(n.id):[]),dx,dz);
export class TraficoPrincipal{
 constructor({motor,escena,mundo,calidad='media',activo=true}){
  this.api=motor;this.mundo=mundo;this.activo=!!(activo&&motor);this.red={nodos:new Map(),carriles:new Map()};this.tope=calidad==='baja'?8:16;/* 1‑dic: más carros en la calle (el autor: «las ciudades ... casi vacías») */this.actual={actores:[],cruces:0};this.visual={visibles:0,lotes:0};this.cuenta=0;this.bloqueos=0;this.cargados=-1;this.t=0;this.proximo=0;this.fin=new Map();this.vivo=null;/* B6: el tráfico del resto de la ciudad (trafico-vivo.js), que se respeta con este */
  if(this.activo){this.sim=new motor.RedTrafico(this.red,{maxActores:this.tope,limite:7});this.capa=new motor.CapaTrafico({tope:this.tope,marco:new motor.MarcoTerritorial({norteCorrecto:true})});escena.add(this.capa.raiz);}
 }
 cuerpo(p,radio=.45){return {x:p.x,y:p.y,z:p.z,radio,alto:radio>1?2.3:1.72};}
 bloquea(a,b,radio){if(!this.activo)return false;const r=this.api.bloqueaJugador(this.actual.actores,this.cuerpo(a,radio),this.cuerpo(b,radio));if(r)this.bloqueos++;return !!r;}
 _alta(p,radio){
  const api=this.api,cs=[...this.red.carriles.values()];
  // Reutilizar el grafo cargado; la elección es determinista y sólo en calles visibles del mundo.
  const posibles=cs.filter(c=>this.mundo.sectores.has(c.sector)).flatMap(c=>{
   const min=c.transicion_m+5,max=c.largo-c.transicion_m-3;
   if(max<min)return [];
   // Conservar el punto histórico y probar ambos lados del jugador en vías largas.
   const proyeccion=(p.x-c.x)*c.dx+(p.z-c.z)*c.dz;
   const centro=c.sentido===1?proyeccion:c.largo-proyeccion;
   const muestras=[...new Set([c.largo*.35,centro-110,centro+110].map(s=>Math.max(min,Math.min(max,s))))];
   const candidatos=muestras.map(s=>{const q=api.muestraVial(c,s);return {c,s,q,d:Math.hypot(q.x-p.x,q.z-p.z)};}).filter(v=>v.d>=65&&v.d<=185).sort((a,b)=>a.d-b.d||a.s-b.s);
   return candidatos;
  }).sort((a,b)=>a.d-b.d||a.c.id.localeCompare(b.c.id)||a.s-b.s);
  for(const v of posibles.slice(0,30)){
   const ruta=[v.c.id];let ultimo=v.c,metros=ultimo.largo;
   for(let i=0;i<3&&metros<220;i++){
    const sig=cs.filter(c=>c.desde===ultimo.hasta&&c.tramo!==ultimo.tramo&&!ruta.includes(c.id)&&this.mundo.sectores.has(c.sector)).sort((a,b)=>(b.dx*b.sentido*ultimo.dx*ultimo.sentido+b.dz*b.sentido*ultimo.dz*ultimo.sentido)-(a.dx*a.sentido*ultimo.dx*ultimo.sentido+a.dz*a.sentido*ultimo.dz*ultimo.sentido)||a.id.localeCompare(b.id))[0];
    if(!sig)break;ruta.push(sig.id);metros+=sig.largo;ultimo=sig;
   }
   // Una vía larga también permite un recorrido real, aunque sus cruces
   // vecinos no tengan carriles aptos para el tráfico.
   if(metros<90)continue;
   if(this.actual.actores.some(a=>Math.hypot(a.x-v.q.x,a.z-v.q.z)<12)||this.vivo?.ocupado(v.q.x,v.q.z,12)||Math.hypot(p.x-v.q.x,p.z-v.q.z)<radio+4)continue;
   try{this.sim.agregar({id:'orbe-carro-'+(this.cuenta+1),ruta,s:v.s});this.cuenta++;this.actual=this.sim.estado();return;}catch(e){if(!(e instanceof RangeError))throw e;}
  }
 }
 _depurarRed() {
  // Los carros conservan su itinerario y sus reservas hasta terminar el viaje.
  const necesarios = new Set(this.actual.actores.flatMap(a => a.ruta));
  for (const [id, carril] of this.red.carriles) {
   if (!this.mundo.datos.has(carril.sector) && !necesarios.has(id)) this.red.carriles.delete(id);
  }
  const nodos = new Set();
  for (const sector of this.mundo.datos.values()) for (const nodo of sector.nodos) nodos.add(nodo.id);
  for (const carril of this.red.carriles.values()) {
   nodos.add(carril.desde);
   nodos.add(carril.hasta);
  }
  for (const id of this.red.nodos.keys()) if (!nodos.has(id)) this.red.nodos.delete(id);
 }
 paso(dt,p,radio=.45){
  if(!this.activo)return;
  this.t+=dt;
  const rev=this.mundo.revisionDatos??this.mundo.datos.size;let depurar=this.cargados!==rev;if(depurar){this.cargados=rev;ampliarRedRecta(this.red,[...this.mundo.datos.values()]);}   /* la revisión de los datos (2‑dic): los sectores lejanos ya se sueltan */
  for(const a of this.actual.actores)if(a.terminado){if(!this.fin.has(a.id))this.fin.set(a.id,this.t);if(this.t-this.fin.get(a.id)>2||Math.hypot(a.x-p.x,a.z-p.z)>180){depurar=this.sim.quitar(a.id)||depurar;this.fin.delete(a.id);}}
  this.actual=this.sim.estado();
  if(depurar)this._depurarRed();
  if(this.t>=this.proximo){this.proximo=this.t+(this.actual.actores.length<this.tope/2?.45:1.1);if(this.actual.actores.length<this.tope)this._alta(p,radio);}
  // cada carro pide paso con la fase del eje de su carril: la avenida y la calle que la cruza se turnan (13‑dic)
  // B6 (13‑dic): no entra a un cruce donde va un vehículo del tráfico vivo, y no se mete en ninguno de ellos (autorizarPaso)
  this.actual=this.api.pasoProtegidoJugador(this.sim,dt,this.cuerpo(p,radio),{verde:(id,a,c)=>{const n=this.red.nodos.get(id);if(n?.cruce!=='semaforo')return true;return faseEje(this.t,n.posicion,ejeCruce(this.mundo,n,c.dx,c.dz))!=='rojo';},libre:(id,a,c)=>this._cede(id,a,c)&&!this.vivo?.ocupaCruce(id),autorizarPaso:(a,b,c)=>!this.vivo?.obstaculo(a,b,c)});
 }
 /* ceder el paso (13‑dic, el orden del tráfico): en un cruce sin semáforo de tres vías o más, quien llega por la calle (el eje 1)
  * espera mientras un carro de la avenida (el eje 0, la vía más ancha) viene a menos de CEDE_M metros del cruce, andando o ya en
  * su línea. Mientras el de la calle no haya entrado al cruce, su reserva también se suelta si aparece uno de la avenida (así
  * lo vuelve a preguntar el motor), y el de la avenida pasa primero. En los semáforos manda la luz */
 _cede(id,a,c){
  const n=this.red.nodos.get(id);
  if(!n||n.cruce==='semaforo'||!c||(this.mundo._tramosDeNodo?.(id)||[]).filter(t=>t.red==='vial').length<3||ejeCruce(this.mundo,n,c.dx,c.dz)!==1)return true;
  if(this.vivo?.vieneEje0(id))return false;   // B6: también cede a los del tráfico vivo que vienen por la avenida
  for(const b of this.actual.actores){
   if(b.id===a.id||b.terminado)continue;
   const cb=this.red.carriles.get(b.carril);
   if(cb?.hasta===id&&cb.largo-b.s<CEDE_M&&ejeCruce(this.mundo,n,cb.dx,cb.dz)===0)return false;
  }
  return true;
 }
 dibujar(p,noche){
  if(!this.activo)return;
  this.capa.luces(noche);
  this.visual=this.capa.actualizar(this.actual.actores,{x:p.x,z:p.z,radio:250,suelo:(x,z,y)=>this.mundo.datos.has(this.mundo.idSector(x,z))?this.mundo.superficie(x,z,y).h:undefined});
 }
 estado(){return {activo:this.activo,carriles:this.red.carriles.size,actores:this.actual.actores.length,cruces:this.actual.cruces,bloqueos:this.bloqueos,visibles:this.visual.visibles,lotes:this.visual.lotes,altas:this.cuenta,tick:this.actual.tick||0};}
}
