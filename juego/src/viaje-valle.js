/* Estado de viaje F3: la escena sólo cambia tras cargar y validar el destino.
 * Las páginas, hojas y créditos son globales. Las estrellas y el progreso local
 * permanecen en Orbe. Ningún premio se concede por repetir un vuelo. */
const aeropuertos=Object.freeze({orbe:Object.freeze({orbe:'rionegro'}),valle:Object.freeze({rionegro:'orbe',olaya:'orbe'})});
const entero=n=>Number.isSafeInteger(n)&&n>=0;
const copia=x=>JSON.parse(JSON.stringify(x));
export function nuevoViaje(guardado={}){
 const saldo={};for(const k of ['paginas','hojas','creditos'])saldo[k]=entero(guardado[k])?guardado[k]:0;
 return {version:1,mundo:'orbe',saldo,orbe:{estrellas:entero(guardado.estrellas)?guardado.estrellas:0,progreso:copia(guardado.prologo||{}),pos:guardado.pos?copia(guardado.pos):null},valle:{acto1:false,pos:null},prologoCompleto:guardado.prologo?.terminado===true,pendiente:null,secuencia:0};
}
export function solicitarViaje(e,{aeropuerto,distancia_m}){
 if(e.pendiente)throw Error('Ya hay un viaje en curso');
 if(!e.prologoCompleto)throw Error('Termina el prólogo de Orbe');
 if(!Number.isFinite(distancia_m)||distancia_m<0||distancia_m>30)throw Error('Acércate a la terminal');
 const destino=aeropuertos[e.mundo]?.[aeropuerto];if(!destino)throw Error('Terminal sin enlace');
 if(e.mundo==='valle'&&!e.valle.acto1)throw Error('Completa el acto 1 antes de regresar');
 const n=copia(e);n.secuencia++;n.pendiente={id:n.secuencia,origen:e.mundo,destino:destino==='orbe'?'orbe':'valle',terminal:destino};return n;
}
export function confirmarViaje(e,{id,destinoCargado,pos}){
 if(!e.pendiente||id!==e.pendiente.id)throw Error('Viaje no vigente');
 if(destinoCargado!==true||!Array.isArray(pos)||pos.length!==2||!pos.every(Number.isFinite))throw Error('Destino no disponible');
 const n=copia(e);n.mundo=n.pendiente.destino;n[n.mundo].pos=[...pos];n.pendiente=null;return n;
}
export function cancelarViaje(e,id){if(!e.pendiente||id!==e.pendiente.id)throw Error('Viaje no vigente');const n=copia(e);n.pendiente=null;return n;}
export function billetera(e){return e.mundo==='orbe'?{paginas:e.saldo.paginas,estrellas:e.orbe.estrellas}:{...e.saldo};}
