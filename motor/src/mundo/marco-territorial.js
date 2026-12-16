export class MarcoTerritorial {
constructor({norteCorrecto=false}={}){this.signo=norteCorrecto?-1:1;}
punto(p){return {x:p.x,y:p.y,z:this.signo*p.z};}
rumbo(r){return this.signo===-1?Math.PI-r:r;}
raiz(THREE,escena){const g=new THREE.Group();g.name='mundo-territorial';g.scale.z=this.signo;escena.add(g);return g;}
colocarModelo(o,p,r){o.position.set(p.x,p.y,this.signo*p.z);o.rotation.y=this.rumbo(r);return o;}
rayo(r){return {...r,origin:this.punto(r.origin),direction:this.punto(r.direction)};}
oclusion(oc){return oc?.activa?{...oc,ojo:this.punto(oc.ojo),jugador:this.punto(oc.jugador)}:oc;}
pose(p){return {...p,ojo:this.punto(p.ojo),blanco:this.punto(p.blanco),...(p.arriba?{arriba:this.punto(p.arriba)}:{})};}
}
