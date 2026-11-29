/* Motor City 6 · superficies procedurales periódicas, sin imágenes externas.
   Datos lineales RGB + rugosidad A; no modifica alturas ni física. */
import * as THREE from './three.js';
export const MATERIALES=Object.freeze(['asfalto','adoquin','ladrillo','panete','madera','teja','arena','pasto']);
const clamp=v=>Math.max(0,Math.min(1,v)),mix=(a,b,t)=>a+(b-a)*t;
const suave=t=>t*t*(3-2*t);
function hash(x,y,s){let h=Math.imul(x+1,0x9e3779b1)^Math.imul(y+1,0x85ebca6b)^s;h=Math.imul(h^(h>>>16),0x7feb352d);h=Math.imul(h^(h>>>15),0x846ca68b);return ((h^(h>>>16))>>>0)/4294967295;}
function ruido(u,v,k,s){
 const x=u*k,y=v*k,i=Math.floor(x),j=Math.floor(y),a=suave(x-i),b=suave(y-j),m=n=>((n%k)+k)%k;
 return mix(mix(hash(m(i),m(j),s),hash(m(i+1),m(j),s),a),mix(hash(m(i),m(j+1),s),hash(m(i+1),m(j+1),s),a),b);
}
const frac=x=>x-Math.floor(x);
export function muestraMaterial(tipo,u,v,semilla=1){
 if(!MATERIALES.includes(tipo)||![u,v,semilla].every(Number.isFinite))throw RangeError('Material inválido');
 u=frac(u);v=frac(v);
 const n=ruido(u,v,8,semilla),f=ruido(u,v,64,semilla+3),m=ruido(u,v,4,semilla+5);
 let l=.8,r=.8,t=[1,1,1];
 const junta=(x,y)=>Math.min(frac(x),1-frac(x),frac(y),1-frac(y));
 switch(tipo){
 case 'asfalto':l=.69+.15*n+.13*f;r=.86+.1*f;break;
 case 'adoquin':{const fila=Math.floor(v*8),j=junta(u*6+(fila%2)*.5,v*8);l=mix(.53,.88,suave(clamp(j/.075)))+.09*n+.04*f;r=.78+.13*f;break;}
 case 'ladrillo':{const fila=Math.floor(v*8),j=junta(u*4+(fila%2)*.5,v*8);const piedra=suave(clamp(j/.045));l=mix(.72,.88,piedra)+.08*n+.04*f;r=.83+.09*f;t=[1,mix(.94,.77,piedra),mix(.88,.66,piedra)];break;}
 case 'panete':l=.9+.06*n+.03*f;r=.8+.15*f;break;
 case 'madera':{const veta=Math.sin(2*Math.PI*(u*12+ruido(u,v,4,semilla)*.7));l=.8+.09*veta+.08*n+.025*f;r=.66+.18*n;t=[1,.91,.8];break;}
 case 'teja':{const onda=Math.sin(2*Math.PI*(u*8));l=.75+.14*onda+.06*f;r=.74+.17*n;t=[1,.86,.75];break;}
 case 'arena':l=.88+.08*m+.06*f;r=.88+.1*f;t=[1,.98,.9];break;
 case 'pasto':l=.72+.18*m+.1*f;r=.9;t=[.91,1,.87];break;
 }
 return [clamp(l*t[0]),clamp(l*t[1]),clamp(l*t[2]),clamp(r)];
}
export function crearDetalleMaterial(tipo,{tam=128,semilla=1}={}){
 if(![32,64,128,256].includes(tam)||!Number.isInteger(semilla))throw RangeError('Tamaño/semilla inválidos');
 const datos=new Uint8Array(tam*tam*4);
 for(let y=0;y<tam;y++)for(let x=0;x<tam;x++){
  const p=muestraMaterial(tipo,(x+.5)/tam,(y+.5)/tam,semilla),i=(y*tam+x)*4;
  for(let k=0;k<4;k++)datos[i+k]=Math.round(255*p[k]);
 }
 const textura=new THREE.DataTexture(datos,tam,tam,THREE.RGBAFormat,THREE.UnsignedByteType);
 textura.wrapS=textura.wrapT=THREE.RepeatWrapping;
 textura.colorSpace=THREE.NoColorSpace;textura.generateMipmaps=true;textura.minFilter=THREE.LinearMipmapLinearFilter;textura.magFilter=THREE.LinearFilter;textura.needsUpdate=true;
 return textura;
}
/** Caché acotada por capacidad: propiedad del consumidor hasta cerrar, sin expulsar mapas activos. */
export class BancoMateriales{
 constructor({tam=128,semilla=1,max=8}={}){
  if(![32,64,128,256].includes(tam)||!Number.isInteger(semilla)||!Number.isInteger(max)||max<1||max>8)throw RangeError('Banco inválido');
  Object.assign(this,{tam,semilla,max});this.mapas=new Map();this.cerrado=false;
 }
 obtener(tipo){if(this.cerrado)throw Error('Banco cerrado');if(this.mapas.has(tipo))return this.mapas.get(tipo);if(this.mapas.size>=this.max)throw Error('Capacidad de materiales');const t=crearDetalleMaterial(tipo,this);this.mapas.set(tipo,t);return t;}
 estado(){return {texturas:this.mapas.size,bytesCPU:this.mapas.size*this.tam*this.tam*4,bytesGPUEstimados:Math.ceil(this.mapas.size*this.tam*this.tam*4*4/3)};}
 cerrar(){for(const t of this.mapas.values())t.dispose();this.mapas.clear();this.cerrado=true;}
}

/** Una muestra por fragmento, proyección por eje dominante, compatible con lotes sin UV.
 * Aplica DESPUÉS de configurar cualquier shader de fachadas. El consumidor mantiene
 * vivo el banco hasta quitar el adaptador; el adaptador no posee la textura.
 * En geometrías curvas se puede notar la transición de eje; usar en suelos/fachadas planas. */
export function aplicarDetalle(material,textura,{metros=3,intensidad=.5}={}){
 if(!material?.isMeshStandardMaterial&&!material?.isMeshLambertMaterial)throw TypeError('Material no compatible');
 if(!textura?.isDataTexture||!Number.isFinite(metros)||metros<=0||!Number.isFinite(intensidad)||intensidad<0||intensidad>1)throw RangeError('Detalle inválido');
 if(material.userData.detalleCine)throw Error('Material ya tiene detalle');
 const previo=material.onBeforeCompile,clave=material.customProgramCacheKey,claveBase=clave.call(material);
 const uniforms={uDetalleCine:{value:textura},uMetrosCine:{value:metros},uFuerzaCine:{value:intensidad}};
 const v='varying vec3 vDetallePos; varying vec3 vDetalleNor;\n';
 const f=v+'uniform sampler2D uDetalleCine; uniform float uMetrosCine; uniform float uFuerzaCine;\n';
 const vert='#include <project_vertex>\n#ifdef USE_INSTANCING\nvDetallePos=(modelMatrix*instanceMatrix*vec4(transformed,1.0)).xyz;\nvDetalleNor=mat3(modelMatrix*instanceMatrix)*objectNormal;\n#else\nvDetallePos=(modelMatrix*vec4(transformed,1.0)).xyz;\nvDetalleNor=mat3(modelMatrix)*objectNormal;\n#endif';
 const frag='#include <color_fragment>\nvec3 nd=abs(normalize(vDetalleNor)); vec2 dc=nd.y>=max(nd.x,nd.z)?vDetallePos.xz:(nd.x>=nd.z?vDetallePos.zy:vDetallePos.xy); vec4 dm=texture2D(uDetalleCine,dc/uMetrosCine); diffuseColor.rgb*=mix(vec3(1.0),dm.rgb,uFuerzaCine);';
 const adaptar=(sh,r)=>{
  previo.call(material,sh,r);Object.assign(sh.uniforms,uniforms);
  if(!sh.vertexShader.includes('#include <project_vertex>')||!sh.fragmentShader.includes('#include <color_fragment>'))throw Error('Shader incompatible con detalle');
  sh.vertexShader=v+sh.vertexShader.replace('#include <project_vertex>',vert);
  sh.fragmentShader=f+sh.fragmentShader.replace('#include <color_fragment>',frag);
  if(material.isMeshStandardMaterial)sh.fragmentShader=sh.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(mix(roughnessFactor,dm.a,uFuerzaCine),0.04,1.0);');
 };
 const k=()=>claveBase+'|detalle-cine-v1';
 material.onBeforeCompile=adaptar;material.customProgramCacheKey=k;material.userData.detalleCine=true;material.needsUpdate=true;
 return {
  ajustar({metros:m=uniforms.uMetrosCine.value,intensidad:i=uniforms.uFuerzaCine.value}={}){
   if(!Number.isFinite(m)||m<=0||!Number.isFinite(i)||i<0||i>1)throw RangeError('Detalle inválido');
   uniforms.uMetrosCine.value=m;uniforms.uFuerzaCine.value=i;
  },
  quitar(){if(material.onBeforeCompile!==adaptar)throw Error('Quitar adaptadores en orden inverso');material.onBeforeCompile=previo;material.customProgramCacheKey=clave;delete material.userData.detalleCine;material.needsUpdate=true;}
 };
}
