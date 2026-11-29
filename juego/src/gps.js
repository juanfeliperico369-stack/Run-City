import {RedGPS,progreso} from './gps-red.js';
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export class GPS{
 constructor({indice,base,hud,posicion,pausar}){
  Object.assign(this,{indice,base,hud,posicion,pausar});this.red=null;this.destino=null;this.ruta=null;this.reloj=0;this.recalculos=0;this.mensaje='';this.activo=false;
  const el=document.createElement('button');el.id='b-gps';el.className='b48';el.textContent='Mapa';el.setAttribute('aria-label','Abrir mapa y GPS');document.getElementById('hud').append(el);el.onclick=()=>this.abrir();
  this.el=el;const mini=document.createElement('div');mini.id='gps-mini';mini.hidden=true;mini.innerHTML='<canvas width="170" height="108" aria-label="Minimapa de navegación"></canvas><span></span>';document.getElementById('hud').append(mini);this.mini=mini;this.mapaMini=mini.querySelector('canvas');this.label=mini.querySelector('span');
 }
 async cargar(){
  if(this.red)return this.red;if(this.promesa)return this.promesa;
  this.promesa=(async()=>{const ss=[];for(let i=0;i<this.indice.sectores.length;i+=3){const lote=await Promise.all(this.indice.sectores.slice(i,i+3).map(async s=>{const r=await fetch(this.base+s.url);if(!r.ok)throw Error('Sector '+s.id);return r.json();}));ss.push(...lote);}return this.red=new RedGPS(ss);})().catch(e=>{this.promesa=null;throw e;});return this.promesa;
 }
 marcar(p,nombre='Destino del mapa'){this.tRecalculo=0;this.destino={p,nombre};this.ruta=this.red.ruta(this.posicion(),p);this.activo=!!this.ruta;this.mensaje=this.ruta?'Ruta lista':'No hay conexión vial próxima';return this.activo;}
 cancelar(){this.destino=null;this.ruta=null;this.activo=false;this.mini.hidden=true;this.mensaje='';}
 async abrir(){
  if(this.bloqueado?.()||this.hud.panelAbierto)return;
  this.pausar(true);
  const panel=this.hud.abrirPanel('Mapa de Orbe','<div class="lista"><p id="gps-estado">Cargando red de calles…</p><canvas id="gps-mapa" width="600" height="400" aria-label="Mapa de Orbe: toca para marcar destino"></canvas><label>Lugar <select id="gps-lugar"><option value="">Selecciona un lugar</option></select></label><button id="gps-ir" class="b56 primario" disabled>Seguir ruta</button><button id="gps-cancelar" class="b48">Quitar destino</button></div>',()=>this.pausar(false));
  const mapa=panel.querySelector('#gps-mapa'),estado=panel.querySelector('#gps-estado'),sel=panel.querySelector('#gps-lugar'),ir=panel.querySelector('#gps-ir');
  try{await this.cargar();if(!mapa.isConnected||!this.hud.panelAbierto)return;
   for(const h of this.red.hitos){const o=document.createElement('option');o.value=h.id;o.textContent=h.nombre;sel.append(o);}
   const actualizar=()=>{this.dibujar(mapa,this.posicion(),true);estado.textContent=this.ruta?this.destino.nombre+' · '+Math.round(this.ruta.metros)+' m por calles (acceso final '+Math.round(this.ruta.acceso_destino)+' m)':'Toca el mapa o elige un lugar. '+this.mensaje;ir.disabled=!this.activo;};
   sel.onchange=()=>{const h=this.red.hitos.find(h=>h.id===sel.value);if(h){this.marcar(h.p,h.nombre);actualizar();}};
   mapa.onclick=e=>{const r=mapa.getBoundingClientRect();this.marcar([(e.clientX-r.left)/r.width*3000,2000-(e.clientY-r.top)/r.height*2000]);actualizar();};
   ir.onclick=()=>this.hud.cerrarPanel();panel.querySelector('#gps-cancelar').onclick=()=>{this.cancelar();actualizar();};actualizar();
  }catch(e){estado.textContent='No se pudo cargar el mapa. Cierra y vuelve a intentar.';}
 }
 dibujar(canvas,p,full=false){
  const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height,s=full?w/3000:w/160;
  const X=x=>full?x/3000*w:(x-p[0])*s+w/2,Y=z=>full?h-z/2000*h:h/2-(z-p[1])*s;
  const trazo=(pts,color,grosor)=>{if(!pts.length)return;ctx.beginPath();for(let i=0;i<pts.length;i++){const v=pts[i];i?ctx.lineTo(X(v[0]),Y(v[1])):ctx.moveTo(X(v[0]),Y(v[1]));}ctx.strokeStyle=color;ctx.lineWidth=grosor;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke();};
  ctx.fillStyle='#132735';ctx.fillRect(0,0,w,h);
  const costa=this.indice.costa;if(costa?.length){ctx.beginPath();costa.forEach((v,i)=>i?ctx.lineTo(X(v[0]),Y(v[1])):ctx.moveTo(X(v[0]),Y(v[1])));ctx.closePath();ctx.fillStyle='#344b4d';ctx.fill();}
  for(const t of this.red.tramos){if(!full&&!t.puntos.some(v=>Math.abs(v[0]-p[0])<120&&Math.abs(v[1]-p[1])<100))continue;trazo(t.puntos,'#889ba5',full?1:2);}
  if(this.ruta)trazo(this.ruta.puntos,'#ffcf57',full?4:4);
  const dot=(v,c,r)=>{ctx.beginPath();ctx.arc(X(v[0]),Y(v[1]),r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();};
  if(this.destino)dot(this.ruta?.destino||this.destino.p,'#ffcf57',5);dot(p,'#72d8ff',5);
 }
 paso(dt,p,rumbo,visible){
  this.el.hidden=!visible;this.mini.hidden=!visible||!this.activo;if(!visible||!this.activo)return;
  if((this.reloj-=dt)>0)return;this.reloj=.5;
  this.tRecalculo=Math.max(0,(this.tRecalculo??0)-.5);let g=progreso(this.ruta,p);
  if(g.desvio>24&&((this.tRecalculo??0)<=0)){this.tRecalculo=2;const nueva=this.red.ruta(p,this.destino.p);this.recalculos++;if(nueva){this.ruta=nueva;g=progreso(nueva,p);}else{this.mensaje='Vuelve a una calle';this.label.textContent=this.mensaje;this.dibujar(this.mapaMini,p);return;}}
  if(dist(p,this.ruta.destino)<8){this.hud.avisar('GPS: llegaste al acceso de '+this.destino.nombre);this.cancelar();return;}
  const ang=Math.atan2(g.proximo[0]-p[0],g.proximo[1]-p[1]),dif=Math.atan2(Math.sin(ang-rumbo),Math.cos(ang-rumbo));
  this.mensaje=(g.desvio>10?'Vuelve a la ruta':Math.abs(dif)>2.3?'Da la vuelta':dif>.55?'Gira a la derecha':dif<-.55?'Gira a la izquierda':'Sigue recto')+' · '+Math.round(g.restante)+' m';
  this.label.textContent=this.mensaje;this.dibujar(this.mapaMini,p);
 }
 estado(){return {activo:this.activo,destino:this.destino?.nombre||null,metros:this.ruta?Math.round(this.ruta.metros):null,recalculos:this.recalculos,mensaje:this.mensaje};}
}
