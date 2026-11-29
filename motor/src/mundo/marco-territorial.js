/* A-P8: conversión sólo en el límite de render. Física y datos permanecen x este, z norte.
 Firma documental: Eón. El reflejo es involutivo; los modelos con lado quedan fuera de la raíz reflejada. */
export class MarcoTerritorial {
 constructor({norteCorrecto=false}={}){this.signo=norteCorrecto?-1:1;}
 punto(p){return {x:p.x,y:p.y,z:this.signo*p.z};}
 rumbo(r){return this.signo===-1?Math.PI-r:r;}
 raiz(THREE,escena){const g=new THREE.Group();g.name='mundo-territorial';g.scale.z=this.signo;escena.add(g);return g;}
 colocarModelo(o,p,r){o.position.set(p.x,p.y,this.signo*p.z);o.rotation.y=this.rumbo(r);return o;}
 // Inversa de un rayo de pantalla: el reflejo es su propia inversa y no altera su longitud.
 rayo(r){return {...r,origin:this.punto(r.origin),direction:this.punto(r.direction)};}
 // El shader y la esfera de oclusión trabajan en coordenadas de escena, no en datos.
 oclusion(oc){return oc?.activa?{...oc,ojo:this.punto(oc.ojo),jugador:this.punto(oc.jugador)}:oc;}
 pose(p){return {...p,ojo:this.punto(p.ojo),blanco:this.punto(p.blanco),...(p.arriba?{arriba:this.punto(p.arriba)}:{})};}
}
