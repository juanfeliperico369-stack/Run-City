/* Resolución dinámica: sólo píxeles 3D, nunca física ni HUD.
   Firma documental: Eón. El navegador informa intervalos entre renders, no tiempo GPU aislado.
   (6‑dic, la pasada medida de rendimiento) Memoria contra el vaivén: un celular que va lento con todos los píxeles y sobrado un
   escalón abajo subía y bajaba cada ~8 s, y se nota. Desde la segunda vez que un nivel falla, no se vuelve a él durante 15
   ventanas (unos 30 s de juego), y ese plazo se dobla cada vez que vuelve a fallar (hasta 240 ventanas, unos 8 minutos). */
export class ResolucionDinamica {
  constructor({base=1,activo=false,ventanaMs=2000}={}){
    if(!Number.isFinite(base)||base<=0||!Number.isFinite(ventanaMs)||ventanaMs<1000)throw RangeError('Presupuesto de resolución inválido');
    Object.assign(this,{base,activo,ventanaMs});
    this.escalas=[1,.85,.72,.65];this.nivel=0;this.muestras=new Float64Array(1024);
    this.cambios=0;this.ventanas=0;this.ultimo=null;this.fallos=this.escalas.map(()=>0);this.veda=this.escalas.map(()=>0);this.limpia();
  }
  get ratio(){return this.base*this.escalas[this.nivel];}
  limpia(){this.anterior=null;this.contexto=null;this.n=0;this.ms=0;this.rapidas=0;}
  cuadro(ahora,contexto){
    if(!this.activo||!contexto||!Number.isFinite(ahora)){this.limpia();return null;}
    if(contexto!==this.contexto||this.anterior===null){this.limpia();this.contexto=contexto;this.anterior=ahora;return null;}
    const dt=ahora-this.anterior;this.anterior=ahora;
    if(dt<=0||dt>1000){this.limpia();return null;}
    if(this.n>=this.muestras.length){this.limpia();return null;}
    this.muestras[this.n++]=dt;this.ms+=dt;
    if(this.ms<this.ventanaMs||this.n<8)return null;
    const orden=this.muestras.slice(0,this.n).sort(),p95=orden[Math.ceil(this.n*.95)-1],fps=this.n*1000/this.ms;
    this.ultimo={contexto,fps,p95,cuadros:this.n,ratio:this.ratio};this.ventanas++;
    for(let i=0;i<this.veda.length;i++)if(this.veda[i]>0)this.veda[i]--;
    let nuevo=this.nivel;
    if(p95>1000/30||fps<30){
      nuevo=Math.min(this.escalas.length-1,this.nivel+1);this.rapidas=0;
      if(nuevo>this.nivel){const f=++this.fallos[this.nivel];if(f>=2)this.veda[this.nivel]=15*2**Math.min(f-2,4);}
    }
    else if(p95<24&&fps>=45){if(++this.rapidas>=3){this.rapidas=0;if(this.nivel>0&&this.veda[this.nivel-1]<=0)nuevo=this.nivel-1;}}
    else this.rapidas=0;
    this.n=0;this.ms=0;
    if(nuevo===this.nivel)return null;
    this.nivel=nuevo;this.cambios++;this.limpia();return this.ratio;
  }
  estado(){return {activo:this.activo,ratio:this.ratio,base:this.base,nivel:this.nivel,cambios:this.cambios,ventanas:this.ventanas,veda:[...this.veda],ultimo:this.ultimo?{...this.ultimo}:null};}
}
