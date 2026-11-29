/* Orbe · dirección cinematográfica y vida ambiental de proximidad.
   No modifica economía, colisiones, objetivos, controles ni coordenadas de sectores.
   La capa se puede desactivar con ?cine=0; bolsillo conserva sus colores. */
import { THREE } from './motor.js';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const suave=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
export function perfilCine(hora,lluvia=0,neblina=0){
  if(![hora,lluvia,neblina].every(Number.isFinite))throw RangeError('Ambiente inválido');
  const h=((hora%24)+24)%24,sol=Math.sin((h-6)*Math.PI/12),dia=suave(-.12,.25,sol),dorado=Math.exp(-Math.pow(sol/.22,2));
  const agua=clamp(lluvia),niebla=clamp(neblina);
  return {exposicion:1.04+.12*(1-dia)+.035*dorado-.05*agua,grano:.07+.045*agua,bruma:niebla, noche:1-dia,dorado, viento:.4+.8*agua};
}
function figura(partes){
  const pos=[],norm=[],colors=[],mov=[];
  for(const [g,x,y,z,c,miembro=0] of partes){
    const a=g.index?g.toNonIndexed():g; a.translate(x,y,z);
    pos.push(...a.attributes.position.array);norm.push(...a.attributes.normal.array);
    const col=new THREE.Color(c);for(let i=0;i<a.attributes.position.count;i++){colors.push(col.r,col.g,col.b);mov.push(miembro);}
    if(a!==g)a.dispose();g.dispose();
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(norm,3));g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.setAttribute('miembro',new THREE.Float32BufferAttribute(mov,1));return g;
}
const caja=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
const esfera=(r)=>new THREE.SphereGeometry(r,8,5);
function humano(){
 return figura([[caja(.38,.6,.24),0,1.05,0,'#b5b8bf'],[esfera(.17),0,1.56,0,'#c7a184'],[caja(.28,.07,.25),0,1.67,0,'#40382e'],
 [caja(.13,.58,.17),-.105,.37,0,'#435368',1],[caja(.13,.58,.17),.105,.37,0,'#435368',-1],[caja(.16,.12,.27),-.105,.06,.04,'#333942',1],[caja(.16,.12,.27),.105,.06,.04,'#333942',-1],[caja(.11,.48,.12),-.26,1.02,0,'#bd977d',-2],[caja(.11,.48,.12),.26,1.02,0,'#bd977d',2]]);
}
function perro(){
 return figura([[caja(.28,.32,.62),0,.36,0,'#bd8c59'],[esfera(.16),0,.54,.34,'#b78250'],[caja(.18,.13,.21),0,.47,.48,'#e0b78a'],[caja(.085,.19,.1),-.13,.62,.28,'#72503c'],[caja(.085,.19,.1),.13,.62,.28,'#72503c'],...[-.1,.1].flatMap(x=>[-.22,.22].map(z=>[caja(.08,.24,.09),x,.12,z,'#8e6247',(x*z>0?1:-1)*3])),[caja(.08,.23,.08),0,.46,-.36,'#9d6a48']]);
}
function seguro(m,x,z){
 if(!m.datos.has(m.idSector(x,z)))return false;
 const s=m.sueloEn(x,z);
 if(!['pasto','tierra','anden','arena'].includes(s.tipo))return false;
 // sueloEn prioriza andén al borde de huella; comprobar volumen con un margen prudente.
 return !m.cajasCerca(x,z,2).some(b=>x>b.minX-.35&&x<b.maxX+.35&&-z>b.minZ-.35&&-z<b.maxZ+.35);
}
function rutaSegura(m,a,b){
 const L=Math.hypot(b.x-a.x,b.z-a.z),n=Math.max(1,Math.ceil(L/.45));
 for(let i=0;i<=n;i++){const f=i/n;if(!seguro(m,a.x+(b.x-a.x)*f,a.z+(b.z-a.z)*f))return false;}
 return true;
}
const tintes=['#ffffff','#e6d8c6','#bcccdc','#e8c9ad','#c5d9c4','#d9bac8'];
export class Cine{
 constructor({render,escena,mundo,calidad='media',semilla=17,activo=true}){
  Object.assign(this,{render,escena,mundo,calidad,activo});
  this.exposicionOriginal=render.toneMappingExposure;this.tonoOriginal=render.toneMapping;
  this.exposicion=1;this.cuenta={peatones:0,perros:0,reacciones:0,particulas:0};this.t=0;this.reloj=0;this.agentes=[];
  let s=semilla>>>0||1;this.azar=()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)/4294967296;};
  this._m=new THREE.Matrix4();this._o=new THREE.Object3D();
  if(!activo)return;
  this.grano={value:0};this.via=mundo.mat.via;
  this.prevCompile=this.via.onBeforeCompile;this.prevKey=this.via.customProgramCacheKey;
  const u=this.grano,prev=this.prevCompile,prevKey=this.prevKey;
  this.via.onBeforeCompile=function(sh,r){
    prev.call(this,sh,r);sh.uniforms.uCineGrano=u;
    sh.vertexShader='varying vec3 vCinePos;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvCinePos=(modelMatrix*vec4(position,1.0)).xyz;');
    sh.fragmentShader='varying vec3 vCinePos; uniform float uCineGrano;\n'+sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nfloat cg=fract(sin(dot(floor(vCinePos.xz*16.0),vec2(12.9898,78.233)))*43758.5453); float cf=1.0-smoothstep(0.03,0.20,length(fwidth(vCinePos.xz))); diffuseColor.rgb*=1.0+(cg-0.5)*uCineGrano*cf;');
  };
  this.via.customProgramCacheKey=function(){return prevKey.call(this)+'-cine-grano-v1';};this.via.needsUpdate=true;
  // Grano de fachada: no sustituye ventanas o mapa emisivo, ni altera UV.
  const tex=mundo.mat.edificio.map,src=tex?.image;
  if(src&&src.width&&src.height&&typeof document!=='undefined'){
    const c=document.createElement('canvas');c.width=src.width;c.height=src.height;
    const ctx=c.getContext('2d');ctx.drawImage(src,0,0);const pix=ctx.getImageData(0,0,c.width,c.height);
    for(let i=0;i<pix.data.length;i+=4){
      const R=pix.data[i],G=pix.data[i+1],B=pix.data[i+2];
      // Sólo el mortero claro y neutro; las ventanas tintadas se conservan.
      if(Math.max(R,G,B)-Math.min(R,G,B)<22&&Math.min(R,G,B)>180){
        const v=Math.round((this.azar()-.5)*12);for(let k=0;k<3;k++)pix.data[i+k]=clamp(pix.data[i+k]+v,0,255);
      }
    }
    ctx.putImageData(pix,0,0);this.originalFach=tex;this.fach=new THREE.CanvasTexture(c);for(const k of ['wrapS','wrapT','magFilter','minFilter','anisotropy','colorSpace','generateMipmaps','flipY'])this.fach[k]=tex[k];this.fach.repeat.copy(tex.repeat);this.fach.offset.copy(tex.offset);this.fach.needsUpdate=true;
    this.matsFach=[mundo.mat.edificio,mundo.mat.fantasma].filter(m=>m?.map===tex);for(const m of this.matsFach)m.map=this.fach;
  }
  if(calidad==='baja')return;
  const cielomat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{cenit:{value:new THREE.Color()},horizonte:{value:new THREE.Color()},sol:{value:new THREE.Vector3()},brillo:{value:0}},
   vertexShader:'varying vec3 vCielo; void main(){vCielo=normalize(position);vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.0);gl_Position=p;gl_Position.z=gl_Position.w;}',
   fragmentShader:'varying vec3 vCielo;uniform vec3 cenit,horizonte,sol;uniform float brillo;void main(){vec3 d=normalize(vCielo);float h=pow(clamp(d.y,0.0,1.0),0.65);vec3 c=mix(horizonte,cenit,h);float g=pow(max(0.0,dot(d,sol)),18.0)*brillo;c+=vec3(0.18,0.085,0.025)*g;gl_FragColor=vec4(c,1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
  this.cielo=new THREE.Mesh(new THREE.SphereGeometry(1,24,12),cielomat);this.cielo.name='cielo-cinematografico';this.cielo.renderOrder=-10;this.cielo.frustumCulled=false;this.cielo.scale.setScalar(1600);escena.add(this.cielo);
  this.maxHuman=calidad==='alta'?18:10;this.maxDog=calidad==='alta'?6:3;
  const mat=new THREE.MeshLambertMaterial({vertexColors:true});
  this.tAnim={value:0};const relojAnim=this.tAnim;
  mat.onBeforeCompile=sh=>{
   sh.uniforms.uPaso=relojAnim;
   sh.vertexShader='attribute float miembro; attribute vec2 pasoAgente; uniform float uPaso;\n'+sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat piv=abs(miembro)<1.5?0.66:abs(miembro)<2.5?1.25:0.25; float a=sin(uPaso*7.0+pasoAgente.x)*pasoAgente.y*sign(miembro)*0.35; if(abs(miembro)>0.5){float yy=transformed.y-piv;float zz=transformed.z; transformed.y=piv+cos(a)*yy-sin(a)*zz;transformed.z=sin(a)*yy+cos(a)*zz;}');
  };
  mat.customProgramCacheKey=()=> 'cine-paseo-1';
  this.human=new THREE.InstancedMesh(humano(),mat,this.maxHuman);this.dog=new THREE.InstancedMesh(perro(),mat,this.maxDog);
  for(const [m,n] of [[this.human,this.maxHuman],[this.dog,this.maxDog]]){m.count=0;m.frustumCulled=false;m.geometry.setAttribute('pasoAgente',new THREE.InstancedBufferAttribute(new Float32Array(n*2),2));for(let i=0;i<n;i++)m.setColorAt(i,new THREE.Color(tintes[i%tintes.length]));escena.add(m);}
  this.human.name='peatones-ambiente';this.dog.name='perros-ambiente';
  // Un solo lote de motas ambientales, sin luces, sin planos en el piso.
  const n=calidad==='alta'?72:36,g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setDrawRange(0,0);
  this.motas=new THREE.Points(g,new THREE.PointsMaterial({color:'#f6d894',size:.075,transparent:true,opacity:.35,depthWrite:false}));this.motas.frustumCulled=false;this.motas.name='motas-ambiente';escena.add(this.motas);
  this.semillas=Array.from({length:n},()=>[this.azar()*Math.PI*2,8+this.azar()*18,.3+this.azar()*2,this.azar()*6]);
 }
 _meta(a,p,huir){
  for(let i=0;i<10;i++){
    const ang=huir?Math.atan2(a.z-p.z,a.x-p.x)+(this.azar()-.5)*1.3:this.azar()*Math.PI*2;
    const r=huir?2+this.azar()*3:1+this.azar()*4,b={x:a.x+Math.cos(ang)*r,z:a.z+Math.sin(ang)*r};
    if(rutaSegura(this.mundo,a,b)){a.meta=b;return true;}
  }
  a.meta=null;return false;
 }
 _poblar(p,noche,lluvia){
  const max=this.maxHuman+this.maxDog;
  // Descartar sólo fuera de 115 m (más lejos que el área de aparición).
  this.agentes=this.agentes.filter(a=>Math.hypot(a.x-p.x,a.z-p.z)<115&&seguro(this.mundo,a.x,a.z));
  for(let i=0;i<50&&this.agentes.length<max;i++){
    const dog=this.agentes.filter(a=>a.dog).length<this.maxDog&&this.azar()<.23;
    if(!dog&&this.agentes.filter(a=>!a.dog).length>=this.maxHuman)continue;
    const an=this.azar()*Math.PI*2,r=34+this.azar()*24,x=p.x+Math.cos(an)*r,z=p.z+Math.sin(an)*r;
    if(!seguro(this.mundo,x,z)||this.agentes.some(a=>Math.hypot(a.x-x,a.z-z)<1.4))continue;
    this.agentes.push({x,z,dog,ang:an,t:1+this.azar()*3,meta:null,fase:this.azar()*6,huida:false,accion:'observa',y:null});
  }
 }
 paso(dt,p,amb,{bolsillo=false,menosMovimiento=false}={}){
  if(!this.activo)return;
  const f=perfilCine(amb.hora,amb.lluvia,amb.neblina),original=bolsillo||this.calidad==='baja';
  this.render.toneMapping=original?this.tonoOriginal:THREE.ACESFilmicToneMapping;
  this.exposicion+=(f.exposicion-this.exposicion)*Math.min(1,Math.max(dt,.016)*1.5);
  this.render.toneMappingExposure=original?this.exposicionOriginal:this.exposicion;
  this.grano.value=original?0:f.grano;
  if(!this.human)return;
  this.human.visible=this.dog.visible=this.cielo.visible=!bolsillo;
  if(amb.camara){this.cielo.position.copy(amb.camara.position);this.cielo.scale.setScalar(Math.min(1600,amb.camara.far*.8));}
  const u=this.cielo.material.uniforms;u.cenit.value.copy(this.escena.background);u.horizonte.value.copy(this.escena.fog.color);u.sol.value.set(amb.dir.x,amb.dir.y,-amb.dir.z);u.brillo.value=(1-f.noche)*(1-amb.nubes)*(.35+.65*f.dorado);
  this.motas.visible=!bolsillo&&!menosMovimiento&&amb.lluvia<.25;
  if(bolsillo)return;
  dt=clamp(dt,0,.05);this.t+=dt;this.tAnim.value=this.t;
  if((this.reloj-=dt)<=0){this.reloj=1.5;this._poblar(p,f.noche,amb.lluvia);}
  let h=0,d=0;
  for(const a of this.agentes){
    const dis=Math.hypot(a.x-p.x,a.z-p.z),rap=Math.max(0,p.velocidad||0),alarma=dis<2+Math.min(6,rap*.5);
    if(dt>0&&alarma&&!a.huida){a.huida=true;a.t=2;a.accion='se-aparta';this._meta(a,p,true);this.cuenta.reacciones++;}
    if(dt>0&&(a.t-=dt)<=0){a.huida=false;a.t=1+this.azar()*4;const r=this.azar();if(r<(amb.lluvia>.5?.55:.25)){a.meta=null;a.accion=a.dog?'olfatea':'observa';}else{a.accion='pasea';this._meta(a,p,false);}}
    if(a.meta&&dt){
      const dx=a.meta.x-a.x,dz=a.meta.z-a.z,L=Math.hypot(dx,dz),v=(a.dog?1.15:.8)*(a.huida?1.9:1)*(amb.lluvia>.5?.75:1);
      if(L<.08)a.meta=null;
      else{
        const k=Math.min(1,dt*v/L),x=a.x+dx*k,z=a.z+dz*k;
        if(seguro(this.mundo,x,z)&&!this.agentes.some(b=>b!==a&&Math.hypot(b.x-x,b.z-z)<.65)){a.x=x;a.z=z;a.ang=Math.atan2(dx,-dz);}else a.meta=null;
      }
    }
    if(a.y===null||a.meta)a.y=this.mundo.superficie(a.x,a.z,0).h;const y=a.y;if(!Number.isFinite(y))continue;
    const m=a.dog?this.dog:this.human,i=a.dog?d++:h++;
    this._o.position.set(a.x,y+(a.meta&&!menosMovimiento?Math.abs(Math.sin(this.t*8+a.fase))*.015:0),-a.z);m.geometry.attributes.pasoAgente.setXY(i,a.fase,a.meta&&!menosMovimiento?(a.huida?1.2:1):0);
    this._o.rotation.set(0,a.ang,0);this._o.scale.setScalar(1);this._o.updateMatrix();m.setMatrixAt(i,this._o.matrix);
  }
  this.human.count=h;this.dog.count=d;this.human.instanceMatrix.needsUpdate=this.dog.instanceMatrix.needsUpdate=true;this.human.geometry.attributes.pasoAgente.needsUpdate=this.dog.geometry.attributes.pasoAgente.needsUpdate=true;
  this.cuenta.peatones=h;this.cuenta.perros=d;this.cuenta.paseando=this.agentes.filter(a=>a.meta).length;this.cuenta.observando=this.agentes.filter(a=>!a.meta).length;
  if(!this.motas.visible){this.cuenta.particulas=0;return;}
  if((this.tMotas??-1)>this.t)return;this.tMotas=this.t+.18;
  const attr=this.motas.geometry.attributes.position;
  let n=0;
  if(this.motas.visible&&this.mundo.sueloEn(p.x,p.z).tipo!=='agua'){
    for(const [a,r,y,fase] of this.semillas){
      const cx=Math.floor(p.x/20)*20+10,cz=Math.floor(p.z/20)*20+10;
      const x=cx+Math.cos(a+this.t*.035)*r,z=cz+Math.sin(a+this.t*.035)*r;
      if(!this.mundo.datos.has(this.mundo.idSector(x,z))||!['pasto','tierra'].includes(this.mundo.sueloEn(x,z).tipo))continue;
      attr.setXYZ(n++,x,this.mundo.altura(x,z)+y+.2*Math.sin(this.t+fase),-z);
    }
  }
  attr.needsUpdate=true;this.motas.geometry.setDrawRange(0,n);this.cuenta.particulas=n;
 }
 estado(){return {...this.cuenta,activo:this.activo,exposicion:Math.round(this.exposicion*100)/100};}
 cerrar(){
   if(!this.activo)return;
   this.render.toneMapping=this.tonoOriginal;this.render.toneMappingExposure=this.exposicionOriginal;
   this.via.onBeforeCompile=this.prevCompile;this.via.customProgramCacheKey=this.prevKey;this.via.needsUpdate=true;
   for(const m of this.matsFach||[])m.map=this.originalFach;this.fach?.dispose();
   for(const o of [this.human,this.dog,this.motas,this.cielo])if(o){this.escena.remove(o);o.geometry.dispose();}
   this.human?.material.dispose();this.motas?.material.dispose();this.cielo?.material.dispose();
 }
}
