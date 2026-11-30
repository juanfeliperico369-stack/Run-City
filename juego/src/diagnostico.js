/* Informe local de QA: sin historial, coordenadas reales, IDs de dispositivo ni transmisión automática. */
export function informePrueba({estado,build,motor,pantalla,calidad,fallos=[]}){
 const e=estado||{},f=Number.isFinite;
 return {edicion:'F2',build:String(build||'desarrollo'),motor:String(motor||'desconocido'),mundo:e.mundo||null,pantalla:{ancho:pantalla.ancho,alto:pantalla.alto,dpr:pantalla.dpr},calidad:{activa:calidad.activa,configurada:calidad.configurada},estado:{barrio:e.barrioNombre||null,posicion:[e.x,e.z].map(v=>f(v)?Math.round(v):null),vehiculo:e.vehiculo||null,fps:f(e.fps)?Math.round(e.fps):null,triangulos:e.triangulos??null,dibujos:e.dibujos??null,pixeles:e.pixeles??null,sectores:e.sectores?.length??null,pausa:!!e.pausa,pasos:e.pasos??null,ambiente:e.ambiente||null,trafico:e.trafico||null,fallos:e.fallos??null,ultimoFallo:e.ultimoFallo||null},errores:fallos.slice(-8).map(s=>String(s).slice(0,250))};
}
export function posicionEnIndice(pos,indice){
 if(!Array.isArray(pos)||pos.length!==2||!pos.every(Number.isFinite))return false;
 const l=indice.limites,t=indice.tamano_m||500;
 return Array.isArray(l)&&l.length===4&&pos[0]>=l[0]&&pos[1]>=l[1]&&pos[0]<l[2]&&pos[1]<l[3]&&indice.sectores.some(s=>pos[0]>=s.x-t/2&&pos[0]<s.x+t/2&&pos[1]>=s.z-t/2&&pos[1]<s.z+t/2);
}
