/* Entrada en ciclovía desde la proyección real, conservando la posición en ambos sentidos.
   Cuando queda menos de medio metro hacia delante, elegir el sentido útil, sin fabricar puntos. */
export function inicioCarrera(puntos,alturas,i,t,rumbo){
 if(!Array.isArray(puntos)||puntos.length<2||alturas.length!==puntos.length||!Number.isInteger(i)||i<1||i>=puntos.length||!Number.isFinite(t))return null;
 const a=puntos[i-1],b=puntos[i],dir=Math.atan2(b[0]-a[0],b[1]-a[1]);t=Math.max(0,Math.min(1,t));
 const ini=[a[0]+(b[0]-a[0])*t,alturas[i-1]+(alturas[i]-alturas[i-1])*t,a[1]+(b[1]-a[1])*t],p=puntos.map((q,k)=>[q[0],alturas[k],q[1]]);
 const armar=alFrente=>{const ruta=[ini,...(alFrente?p.slice(i):p.slice(0,i).reverse())].filter((q,k,l)=>!k||Math.hypot(q[0]-l[k-1][0],q[2]-l[k-1][2])>1e-6);const largo=ruta.slice(1).reduce((s,q,k)=>s+Math.hypot(q[0]-ruta[k][0],q[2]-ruta[k][2]),0);return {ruta,largo,alFrente};};
 let r=armar(Math.cos(dir-rumbo)>=0);if(r.largo<.5)r=armar(!r.alFrente);return r.largo>=.5?r:null;
}
