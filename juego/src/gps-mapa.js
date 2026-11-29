/* Proyección uniforme norte arriba. Usa los límites del índice, no la extensión de la isla histórica. */
export function proyeccionMapa(limites,w,h){
 const [x0,z0,x1,z1]=limites;
 if(!limites.every(Number.isFinite)||x1<=x0||z1<=z0||!(w>0&&h>0))throw RangeError('Límites de mapa inválidos');
 const s=Math.min(w/(x1-x0),h/(z1-z0)),ox=(w-(x1-x0)*s)/2,oy=(h-(z1-z0)*s)/2;
 return {X:x=>ox+(x-x0)*s,Y:z=>oy+(z1-z)*s,punto:(x,y)=>{const p=[x0+(x-ox)/s,z1-(y-oy)/s];return p[0]>=x0&&p[0]<=x1&&p[1]>=z0&&p[1]<=z1?p:null;}};
}
