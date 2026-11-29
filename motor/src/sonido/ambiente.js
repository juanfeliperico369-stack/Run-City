/* E-P10 · Paisaje sonoro procedural original. Sin red ni muestras externas.
   El consumidor activa desde gesto y actualiza hora/clima/presencia local. */
import {guardian as guardianPagina} from './guardian.js';
const clamp=x=>Math.max(0,Math.min(1,x));
const tipos=['llovizna','palomas','gaviotas','grillos','plaza'];
const duraciones=[4,3,5,4,6];
export function mezclaAmbiente({hora=12,llovizna=0,palomas=0,gaviotas=0,plaza=0}={}){
  if(!Number.isFinite(hora)||hora<0||hora>=24||![llovizna,palomas,gaviotas,plaza].every(Number.isFinite))throw RangeError('Ambiente inválido');
  const noche=clamp(Math.max(6-hora,hora-18)/2);
  return {llovizna:.12*clamp(llovizna),palomas:.08*clamp(palomas)*(1-noche),gaviotas:.07*clamp(gaviotas)*(1-noche),grillos:.055*noche*(1-.7*clamp(llovizna)),plaza:.09*clamp(plaza)*(1-.65*noche)};
}
export function muestraAmbiente(tipo,sr=16000,semilla=7){
  const k=tipos.indexOf(tipo);
  if(k<0||!Number.isInteger(sr)||sr<8000||sr>48000)throw RangeError('Muestra inválida');
  let s=semilla>>>0||1,low=0,prev=0;
  const d=duraciones[k],a=new Float32Array(sr*d);
  const ruido=()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return (s>>>0)/2147483648-1;};
  const sin=(f,t)=>Math.sin(2*Math.PI*f*t);
  for(let i=0;i<a.length;i++){
    const t=i/sr,w=ruido();low+=.04*(w-low);let v=0;
    if(tipo==='llovizna')v=.45*(w-prev)+.3*low;
    if(tipo==='palomas'){const u=t%1.5;v=(w*.4+low*.7)*Math.pow(Math.max(0,sin(7,u)),2)*Math.max(0,1-u/.65);}
    if(tipo==='gaviotas'){const u=(t+.4)%2.5;v=(sin(640+180*u,u)+.35*sin(1240-90*u,u))*.35*Math.max(0,1-u/.8)*Math.min(1,u*18);}
    if(tipo==='grillos')v=.42*sin(2850,t)*Math.pow(Math.max(0,sin(8,t)),5)*Math.max(0,sin(.5,t));
    if(tipo==='plaza')v=.65*low*(.6+.4*sin(.7,t))+.045*sin(137,t)*sin(2.2,t)+.03*sin(173,t)*sin(3.1,t);
    prev=w;
    // bordes en silencio: no clic al cerrar el bucle.
    const f=Math.min(1,i/(sr*.035),(a.length-1-i)/(sr*.035));
    a[i]=f===0?0:Math.max(-1,Math.min(1,v))*f;
  }
  return a;
}
export class SonidoAmbiente{
  constructor({guardian,semilla=7}={}){this.g=guardian||null;this.semilla=semilla;this.ctx=null;this.capas={};this.activa=false;this.pausada=false;this.cerrada=false;this.rev=0;}
  async activar(){
    if(this.cerrada)throw Error('Ambiente cerrado');
    const rev=++this.rev;
    try{
      const g=this.g||(this.g=guardianPagina());
      if(!this.ctx){
        this.ctx=g.contexto();if(!this.ctx)return false;
        this.salida=this.ctx.createGain();this.salida.gain.value=0;this.salida.connect(this.ctx.destination);
        for(const [i,tipo] of tipos.entries()){
          const samples=muestraAmbiente(tipo,16000,this.semilla+i),buf=this.ctx.createBuffer(1,samples.length,16000);
          buf.getChannelData(0).set(samples);
          const src=this.ctx.createBufferSource(),gain=this.ctx.createGain();src.buffer=buf;src.loop=true;gain.gain.value=0;
          src.connect(gain);gain.connect(this.salida);src.start();this.capas[tipo]={src,gain};
        }
      }
      const ok=await g.despertar(this.ctx);
      if(rev!==this.rev||this.cerrada)return false;
      this.activa=ok;this._silencio();return ok;
    }catch{if(rev===this.rev){this.activa=false;this._silencio();}return false;}
  }
  _silencio(){if(this.salida){const p=this.salida.gain,t=this.ctx.currentTime;p.cancelScheduledValues(t);p.setValueAtTime(this.activa&&!this.pausada&&!this.g?.fuera?1:0,t);}}
  actualizar(datos={}){
    const mezcla=mezclaAmbiente(datos);
    if(!this.activa||this.pausada||this.g?.fuera||this.ctx?.state!=='running')return mezcla;
    this._silencio();
    const t=this.ctx.currentTime;
    for(const tipo of tipos){const p=this.capas[tipo].gain.gain;p.setTargetAtTime(mezcla[tipo],t,.15);}
    return mezcla;
  }
  pausar(si=true){this.pausada=!!si;this._silencio();}
  desactivar(){this.rev++;this.activa=false;this._silencio();}
  async cerrar(){
    if(this.cerrada)return;this.desactivar();this.cerrada=true;
    for(const {src,gain} of Object.values(this.capas)){try{src.stop();}catch{}src.disconnect();gain.disconnect();}
    this.capas={};this.salida?.disconnect();
    if(this.ctx){this.g?.contextos?.delete(this.ctx);await this.ctx.close();}
  }
}
