/* Orbe · dirección cinematográfica y vida ambiental de proximidad.
   No modifica economía, colisiones, objetivos, controles ni coordenadas de sectores.
   La capa se puede desactivar con ?cine=0; bolsillo conserva sus colores. */
import { persona, queHace } from './procedural.js';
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
const cil=(r1,r2,h,s=7)=>new THREE.CylinderGeometry(r1,r2,h,s);
const esfera=(r)=>new THREE.SphereGeometry(r,9,6);
function humano(){
 return figura([
  [cil(.17,.14,.48,8),0,1.08,0,'#b5b8bf'],[cil(.145,.15,.15,8),0,.78,0,'#989ea8'],[caja(.22,.26,.11),0,1.09,-.16,'#5c6d7a'],
  [cil(.055,.062,.1,7),0,1.36,0,'#c7a184'],[esfera(.125),0,1.52,0,'#c9a284'],[esfera(.13),0,1.57,-.015,'#3d342b'],
  [cil(.072,.056,.58,7),-.095,.42,0,'#42546a',1],[cil(.072,.056,.58,7),.095,.42,0,'#42546a',-1],
  [caja(.12,.09,.24),-.095,.055,.04,'#2d333c',1],[caja(.12,.09,.24),.095,.055,.04,'#2d333c',-1],
  [cil(.054,.044,.48,6),-.22,1.04,0,'#c19a7e',-2],[cil(.054,.044,.48,6),.22,1.04,0,'#c19a7e',2]
 ]);
}
function perro(){
 return figura([
  [cil(.135,.15,.54,8).rotateX(Math.PI/2),0,.38,0,'#bd8c59'],[esfera(.14),0,.54,.31,'#b57f4d'],[caja(.14,.1,.18),0,.48,.45,'#dfb78b'],
  [caja(.05,.04,.04),0,.51,.54,'#2b2420'],[caja(.07,.16,.08),-.11,.6,.26,'#6e4d38'],[caja(.07,.16,.08),.11,.6,.26,'#6e4d38'],
  ...[-.095,.095].flatMap(x=>[-.2,.2].map(z=>[cil(.038,.03,.26,6),x,.13,z,'#8c6045',(x*z>0?1:-1)*3])),
  [cil(.025,.04,.24,6).rotateX(-0.55),0,.49,-.34,'#9d6a48']
 ]);
}
export function seguro(m,x,z){
 if(!m.datos.has(m.idSector(x,z)))return false;
 if(m.enRecintoAeropuerto&&m.enRecintoAeropuerto(x,z))return false;   // nadie camina por el aeropuerto
 const s=m.sueloEn(x,z);
 if(!['pasto','tierra','anden','arena'].includes(s.tipo))return false;
 // sueloEn prioriza andén al borde de huella. Recorrer las cajas originales
 // evita crear un arreglo y objetos de escena por cada peatón en cada cuadro.
 for(const o of m._cerca(m.rejObs,x,z,2)){
  const b=o.caja;
  if(x>b[0]-.35&&x<b[2]+.35&&z>b[1]-.35&&z<b[3]+.35)return false;
 }
 return true;
}
function rutaSegura(m,a,b){
 const L=Math.hypot(b.x-a.x,b.z-a.z),n=Math.max(1,Math.ceil(L/.45));
 for(let i=0;i<=n;i++){const f=i/n;if(!seguro(m,a.x+(b.x-a.x)*f,a.z+(b.z-a.z)*f))return false;}
 return true;
}
const tintes=['#ffffff','#e6d8c6','#bcccdc','#e8c9ad','#c5d9c4','#d9bac8'];
export class Cine{
 constructor({render,escena,mundo,calidad='media',semilla=17,activo=true,gente=false,personalidades=null,peatones=true}){
  Object.assign(this,{render,escena,mundo,calidad,activo,gente,P:personalidades,peatones});   /* peatones:false (B5, 13‑dic): la gente la lleva personas.js; aquí quedan los perros y las motas */
  this.exposicionOriginal=render.toneMappingExposure;this.tonoOriginal=render.toneMapping;
  this.exposicion=1;this.cuenta={peatones:0,perros:0,reacciones:0,particulas:0};this.t=0;this.reloj=0;this.agentes=[];
  let s=semilla>>>0||1;this.azar=()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)/4294967296;};
  this._m=new THREE.Matrix4();this._o=new THREE.Object3D();
  if(!activo&&!gente)return;   /* gente: solo los peatones, los perros y las motas, sin la luz ni el cielo de cine (1‑dic: el valle con vida por defecto) */
  if(activo){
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
    this.matsFach=[mundo.mat.edificio,mundo.mat.volumen,mundo.mat.fantasma,mundo.mat.edificioLejos,mundo.mat.volumenLejos].filter(m=>m?.map===tex);for(const m of this.matsFach)m.map=this.fach;
  }
  }
  if(activo&&calidad==='baja')return;
  if(activo){
  const cielomat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{cenit:{value:new THREE.Color()},horizonte:{value:new THREE.Color()},sol:{value:new THREE.Vector3()},brillo:{value:0},tiempo:{value:0},noche:{value:0}},
   vertexShader:'varying vec3 vCielo; void main(){vCielo=normalize(position);vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.0);gl_Position=p;gl_Position.z=gl_Position.w;}',
   fragmentShader:'varying vec3 vCielo;uniform vec3 cenit,horizonte,sol;uniform float brillo,tiempo,noche;float nh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(nh(i),nh(i+vec2(1,0)),f.x),mix(nh(i+vec2(0,1)),nh(i+vec2(1,1)),f.x),f.y);}void main(){vec3 d=normalize(vCielo);float h=pow(clamp(d.y,0.0,1.0),0.62);vec3 c=mix(horizonte,cenit,h);float g=pow(max(0.0,dot(d,sol)),16.0)*brillo;c+=vec3(0.20,0.095,0.03)*g;if(d.y>0.06){vec2 uv=d.xz/(d.y+0.28)*1.5+vec2(tiempo*0.008,tiempo*0.003);float nube=nn(uv)*0.65+nn(uv*2.3+4.1)*0.35;float banda=smoothstep(0.54,0.82,nube)*smoothstep(0.06,0.28,d.y)*(1.0-smoothstep(0.75,0.98,d.y));vec3 colNube=mix(vec3(0.97,0.95,0.91)+vec3(0.18,0.08,0.02)*brillo,vec3(0.16,0.22,0.32),noche);c=mix(c,colNube,banda*mix(0.32,0.16,noche));}gl_FragColor=vec4(c,1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
  this.cielo=new THREE.Mesh(new THREE.SphereGeometry(1,24,12),cielomat);this.cielo.name='cielo-cinematografico';this.cielo.renderOrder=-10;this.cielo.frustumCulled=false;this.cielo.scale.setScalar(1600);escena.add(this.cielo);
  }
  /* la ciudad con gente (pedido del autor del 1‑dic: «el juego sigue sin muchos NPCs y las ciudades ... casi vacías»): van en una
     sola malla instanciada, así que más gente no suma llamadas de dibujo */
  this.maxHuman=calidad==='alta'?54:calidad==='baja'?24:40;this.maxDog=calidad==='alta'?8:calidad==='baja'?3:5;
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
  const max=(this.peatones?this.maxHuman:0)+this.maxDog;
  // Descartar sólo fuera de 115 m (más lejos que el área de aparición).
  this.agentes=this.agentes.filter(a=>Math.hypot(a.x-p.x,a.z-p.z)<115&&seguro(this.mundo,a.x,a.z));
  for(let i=0;i<50&&this.agentes.length<max;i++){
    const dog=this.agentes.filter(a=>a.dog).length<this.maxDog&&this.azar()<.23;
    if(!dog&&(!this.peatones||this.agentes.filter(a=>!a.dog).length>=this.maxHuman))continue;
    const an=this.azar()*Math.PI*2,r=34+this.azar()*24,x=p.x+Math.cos(an)*r,z=p.z+Math.sin(an)*r;
    if(!seguro(this.mundo,x,z)||this.agentes.some(a=>Math.hypot(a.x-x,a.z-z)<1.4))continue;
    this.agentes.push({x,z,dog,ang:an,t:1+this.azar()*3,meta:null,fase:this.azar()*6,huida:false,accion:'observa',y:null,persona:!dog&&this.P?this._quienSale():null});   /* 1‑dic: cada peatón con su personalidad, según su rutina y la hora */
  }
 }
 paso(dt,p,amb,{bolsillo=false,menosMovimiento=false}={}){
  if(!this.activo&&!this.gente)return;
  const f=perfilCine(amb.hora,amb.lluvia,amb.neblina),original=bolsillo||this.calidad==='baja';
  if(this.activo){this.render.toneMapping=original?this.tonoOriginal:THREE.ACESFilmicToneMapping;
  this.exposicion+=(f.exposicion-this.exposicion)*Math.min(1,Math.max(dt,.016)*1.5);
  this.render.toneMappingExposure=original?this.exposicionOriginal:this.exposicion;
  this.grano.value=original?0:f.grano;}
  if(!this.human)return;
  this.human.visible=this.dog.visible=!bolsillo;if(this.cielo)this.cielo.visible=!bolsillo;
  if(amb.camara&&this.cielo){this.cielo.position.copy(amb.camara.position);this.cielo.scale.setScalar(Math.min(1600,amb.camara.far*.8));}
  if(this.cielo){const u=this.cielo.material.uniforms;u.cenit.value.copy(this.escena.background);u.horizonte.value.copy(this.escena.fog.color);u.sol.value.set(amb.dir.x,amb.dir.y,-amb.dir.z);u.brillo.value=(1-f.noche)*(1-amb.nubes)*(.35+.65*f.dorado);u.tiempo.value=menosMovimiento?0:this.t;u.noche.value=f.noche;}
  this.motas.visible=!bolsillo&&!menosMovimiento&&amb.lluvia<.25;
  this.motas.material.color.setHex(f.noche>.45?0xffd875:0xf6d894);this.motas.material.opacity=f.noche>.45?.55:.35;
  if(bolsillo)return;
  dt=clamp(dt,0,.05);this.t+=dt;this.tAnim.value=this.t;
  this.hora=amb.hora;   /* la hora del juego: la rutina de cada persona decide si anda en la calle */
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
    if(a.y===null||a.meta)a.y=this.mundo.superficie(a.x,a.z,0).h;const y=a.y;if(!Number.isFinite(y)||this.despejar?.(a.x,a.z))continue;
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
 /* quién sale a la calle a esta hora (1‑dic: la gente con vida propia): de noche (de las 21 a las 5) casi solo anda quien tiene
    algo que hacer tarde en su rutina (el artista que pinta, el hincha, el domiciliario, el turista que baila); los demás ya están
    en la casa. Hasta 6 intentos; si nadie encaja, sale el último (la calle nunca queda vacía del todo) */
 _quienSale(){let q=null;const h=this.hora??12,noche=h>=21||h<5;for(let k=0;k<6;k++){q=persona(Math.floor(this.azar()*4294967296),this.P);if(!noche||q.rutina[q.rutina.length-1].hora>=19)break;}return q;}
 /* qué está haciendo ahora una persona (para que lo cuente al hablar) */
 haciendo(q){return q?queHace(q,this.hora??12):null;}
 /* la persona más cercana a p (a menos de r m), para que hable */
 cercana(p,r){let m=null,d=r;for(const a of this.agentes)if(a.persona){const k=Math.hypot(a.x-p.x,a.z-p.z);if(k<d){d=k;m=a;}}return m;}
 estado(){return {...this.cuenta,activo:this.activo,gente:!!this.gente,personas:this.agentes.filter(a=>a.persona).length,exposicion:Math.round(this.exposicion*100)/100};}
 cerrar(){
   if(!this.activo)return;
   this.render.toneMapping=this.tonoOriginal;this.render.toneMappingExposure=this.exposicionOriginal;
   this.via.onBeforeCompile=this.prevCompile;this.via.customProgramCacheKey=this.prevKey;this.via.needsUpdate=true;
   for(const m of this.matsFach||[])m.map=this.originalFach;this.fach?.dispose();
   for(const o of [this.human,this.dog,this.motas,this.cielo])if(o){this.escena.remove(o);o.geometry.dispose();}
   this.human?.material.dispose();this.motas?.material.dispose();this.cielo?.material.dispose();
 }
}
