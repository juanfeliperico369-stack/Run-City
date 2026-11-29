/* Adaptador transaccional de la política de #46 al guardado compartido de #48. */
const mundos=['orbe','valle'],vacio=()=>({id:0,origen:'',destino:''});
export function pendiente(g){const v=g?.vuelo;return v&&Number.isSafeInteger(v.id)&&v.id>0&&mundos.includes(v.origen)&&mundos.includes(v.destino)&&v.origen!==v.destino?v:null;}
export function prepararVuelo(g,origen,destino,guardar){
 if(!mundos.includes(origen)||!mundos.includes(destino)||origen===destino||pendiente(g)||!Number.isSafeInteger(g.vueloSecuencia)||g.vueloSecuencia<0||g.vueloSecuencia>=Number.MAX_SAFE_INTEGER)return false;
 const n={...g,mundo:origen,vueloSecuencia:g.vueloSecuencia+1,vuelo:{id:g.vueloSecuencia+1,origen,destino}};
 if(!guardar(n))return false;Object.assign(g,n);return true;
}
export function resolverVuelo(g,mundo,guardar){
 const v=pendiente(g);if(!v)return 'ninguno';if(mundo!==v.destino&&mundo!==v.origen)return 'ajeno';
 const n={...g,mundo,vuelo:vacio()};if(!guardar(n))return 'error';Object.assign(g,n);return mundo===v.destino?'confirmado':'cancelado';
}
export function distanciaRodada(a,b,dt){
 if(!a||!b||!Number.isFinite(dt)||dt<=0||dt>.25||!['bike','ebike'].includes(a.vehiculo)||a.vehiculo!==b.vehiculo||!a.enSuelo||!b.enSuelo)return 0;
 const d=Math.hypot(b.x-a.x,b.z-a.z);return Number.isFinite(d)&&d<=Math.max(1,Math.max(a.velocidad||0,b.velocidad||0)*dt+.15)?d:0;
}
