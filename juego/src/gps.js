import {RedGPS,progreso,instruccion,rutaRestante} from './gps-red.js';
import {proyeccionMapa} from './gps-mapa.js';
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export class GPS{
 constructor({indice,base,hud,posicion,pausar}){
  Object.assign(this,{indice,base,hud,posicion,pausar});this.red=null;this.destino=null;this.ruta=null;this.reloj=0;this.recalculos=0;this.mensaje='';this.activo=false;this.avance=null;this.guia=null;this.restante=null;
  const el=document.createElement('button');el.id='b-gps';el.className='b48';el.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-6-5.2-6-10a6 6 0 1 1 12 0c0 4.8-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/></svg><span>Mapa</span>';el.setAttribute('aria-label','Abrir mapa y GPS');document.getElementById('hud').append(el);el.onclick=()=>this.abrir();
  this.el=el;const mini=document.createElement('div');mini.id='gps-mini';mini.hidden=true;mini.innerHTML='<canvas width="170" height="108" aria-label="Minimapa de navegación"></canvas><span></span>';document.getElementById('hud').append(mini);this.mini=mini;this.mapaMini=mini.querySelector('canvas');this.label=mini.querySelector('span');
 }
 async cargar(){
  if(this.red)return this.red;if(this.promesa)return this.promesa;
  this.promesa=(async()=>{const ss=[];for(let i=0;i<this.indice.sectores.length;i+=3){const lote=await Promise.all(this.indice.sectores.slice(i,i+3).map(async s=>{const r=await fetch(this.base+s.url);if(!r.ok)throw Error('Sector '+s.id);const d=await r.json();return {hitos:(d.hitos||[]).map(({id,nombre,posicion})=>({id,nombre,posicion})),tramos:(d.tramos||[]).filter(t=>t.red==='vial').map(({id,desde,hasta,puntos,red,nivel,sentido,oneway})=>({id,desde,hasta,puntos,red,nivel,sentido,oneway}))};}));ss.push(...lote);}return this.red=new RedGPS(ss);})().catch(e=>{this.promesa=null;throw e;});return this.promesa;
 }
 marcar(p,nombre='Destino del mapa'){this.tRecalculo=0;this.entroRuta=false;this.avance=null;this.guia=null;this.restante=null;this.destino={p,nombre};this.ruta=this.red.ruta(this.posicion(),p);this.activo=!!this.ruta;this.restante=this.ruta?this.ruta.metros:null;this.mensaje=this.ruta?'Ruta lista':'No hay conexión vial próxima';return this.activo;}
 cancelar(){this.destino=null;this.ruta=null;this.activo=false;this.avance=null;this.guia=null;this.restante=null;this.mini.hidden=true;this.mensaje='';}
 async abrir(){
  if(this.bloqueado?.()||this.hud.panelAbierto)return;
  this.pausar(true);
  const titulo=this.titulo||'Mapa de Orbe',panel=this.hud.abrirPanel(titulo,'<div class="lista"><p id="gps-estado">Cargando red de calles…</p><canvas id="gps-mapa" width="600" height="400" aria-label="'+titulo+': toca para marcar destino"></canvas><label>Lugar <select id="gps-lugar"><option value="">Selecciona un lugar</option></select></label><button id="gps-ir" class="b56 primario" disabled>Seguir ruta</button>'+(this.irAqui?'<button id="gps-saltar" class="b48" disabled>🚀 Ir aquí</button>':'')+(this.viaje?'<button id="gps-viaje" class="b48">'+this.viaje.texto+'</button>':'')+'<button id="gps-cancelar" class="b48">Quitar destino</button></div>',()=>this.pausar(false));
  const mapa=panel.querySelector('#gps-mapa'),estado=panel.querySelector('#gps-estado'),sel=panel.querySelector('#gps-lugar'),ir=panel.querySelector('#gps-ir'),saltar=panel.querySelector('#gps-saltar'),viaje=panel.querySelector('#gps-viaje');
  /* el viaje del mapa (pedido del autor del 30‑nov: libertad desde el principio): volar al otro mundo sin pasar por la terminal */
  if(viaje)viaje.onclick=()=>{this.hud.alCerrarPanel=null;this.hud.cerrarPanel();this.viaje.accion();};
  try{await this.cargar();if(!mapa.isConnected||!this.hud.panelAbierto)return;
   if(!this._conectados)this._conectados=this.red.hitos.filter(h=>{const c=this.red.cerca(h.p);return c&&c.m<=80;}).sort((a,b)=>a.nombre.localeCompare(b.nombre,'es-CO'));
   for(const h of this._conectados){const o=document.createElement('option');o.value=h.id;o.textContent=h.nombre;sel.append(o);}
   if(this.destino){const act=this._conectados.find(h=>h.nombre===this.destino.nombre);if(act)sel.value=act.id;}
   const actualizar=()=>{this.dibujar(mapa,this.posicion(),true);estado.textContent=this.ruta?this.destino.nombre+' · '+Math.round(this.ruta.metros)+' m por calles (acceso final '+Math.round(this.ruta.acceso_destino)+' m)':'Toca el mapa o elige un lugar. '+this.mensaje;ir.disabled=!this.activo;if(saltar)saltar.disabled=!this.destino;};
   sel.onchange=()=>{const h=this.red.hitos.find(h=>h.id===sel.value);if(h){this.marcar(h.p,h.nombre);actualizar();}};
   mapa.onclick=e=>{const r=mapa.getBoundingClientRect();const punto=proyeccionMapa(this.indice.limites,mapa.width,mapa.height).punto((e.clientX-r.left)/r.width*mapa.width,(e.clientY-r.top)/r.height*mapa.height);if(punto){this.marcar(punto);actualizar();}};
   /* «🚀 Ir aquí»: el viaje rápido a la calle más cercana del punto marcado (lo hace el juego con irAqui; es del jugador) */
   if(saltar)saltar.onclick=()=>{const c=this.destino&&this.red.cerca(this.destino.p);if(!c||c.m>250){estado.textContent='No hay una calle cerca de ese punto: marca otro.';return;}const nombre=this.destino.nombre;this.cancelar();this.hud.alCerrarPanel=null;this.hud.cerrarPanel();this.irAqui(c.q,nombre);};
   ir.onclick=()=>this.hud.cerrarPanel();panel.querySelector('#gps-cancelar').onclick=()=>{this.cancelar();actualizar();};actualizar();
  }catch(e){estado.textContent='No se pudo cargar el mapa. Cierra y vuelve a intentar.';}
 }
 dibujar(canvas,p,full=false,rumbo=0,g=null){
  const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height,s=w/160;
  const {X,Y}=full?proyeccionMapa(this.indice.limites,w,h):{X:x=>(x-p[0])*s+w/2,Y:z=>h/2-(z-p[1])*s};
  const trazo=(pts,color,grosor)=>{if(!pts.length)return;ctx.beginPath();for(let i=0;i<pts.length;i++){const v=pts[i];i?ctx.lineTo(X(v[0]),Y(v[1])):ctx.moveTo(X(v[0]),Y(v[1]));}ctx.strokeStyle=color;ctx.lineWidth=grosor;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke();};
  const marGrad=ctx.createLinearGradient(0,0,0,h);marGrad.addColorStop(0,'#102636');marGrad.addColorStop(1,'#18364a');
  ctx.fillStyle=marGrad;ctx.fillRect(0,0,w,h);
  const costa=this.indice.costa;
  if(costa?.length){
   ctx.beginPath();costa.forEach((v,i)=>i?ctx.lineTo(X(v[0]),Y(v[1])):ctx.moveTo(X(v[0]),Y(v[1])));ctx.closePath();
   ctx.fillStyle='#3b5552';ctx.fill();
   ctx.strokeStyle='#7cb4bd';ctx.lineWidth=full?2.2:3;ctx.stroke();
  }
  for(const t of this.red.tramos){if(!full&&!t.puntos.some(v=>Math.abs(v[0]-p[0])<160&&Math.abs(v[1]-p[1])<100))continue;trazo(t.puntos,t.nivel===1?'#d2e3e8':'#95aab5',full?(t.nivel===1?2:1.15):(t.nivel===1?3.2:2.2));}
  const dot=(v,c,r)=>{ctx.beginPath();ctx.arc(X(v[0]),Y(v[1]),r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();};
  if(full){for(const ht of (this._conectados||this.red.hitos))dot(ht.p,'rgba(243,239,224,0.48)',2.5);}
  if(this.ruta){const pts=full?this.ruta.puntos:rutaRestante(this.ruta,g);trazo(pts,'#111c24',full?8:7.5);trazo(pts,'#ffcf57',full?4.6:4.2);trazo(pts,'#fff6d1',full?1.4:1.2);}
  if(this.destino){
   const dp=this.ruta?.destino||this.destino.p;
   ctx.beginPath();ctx.arc(X(dp[0]),Y(dp[1]),full?10:8,0,Math.PI*2);ctx.strokeStyle='rgba(255,207,87,0.6)';ctx.lineWidth=2;ctx.stroke();
   dot(this.destino.p,'#f5e4aa',3.2);dot(dp,'#ffcf57',5.5);dot(dp,'#c4452b',2.5);
  }
  ctx.save();ctx.translate(X(p[0]),Y(p[1]));ctx.rotate(rumbo);
  ctx.beginPath();ctx.arc(0,0,full?11:9,0,Math.PI*2);ctx.fillStyle='rgba(114,216,255,0.22)';ctx.fill();
  ctx.beginPath();ctx.moveTo(0,-9);ctx.lineTo(-5.5,6.5);ctx.lineTo(0,3.2);ctx.lineTo(5.5,6.5);ctx.closePath();ctx.fillStyle='#72d8ff';ctx.fill();ctx.strokeStyle='#0d1f2b';ctx.lineWidth=1.8;ctx.stroke();ctx.restore();
  /* brújula norte nítida en la esquina superior izquierda */
  const br=full?14:11,bx=full?22:16,by=full?22:16;
  ctx.beginPath();ctx.arc(bx,by,br,0,Math.PI*2);ctx.fillStyle='rgba(15,24,34,0.84)';ctx.fill();ctx.strokeStyle='#ffd166';ctx.lineWidth=1.5;ctx.stroke();
  ctx.fillStyle='#faf8f5';ctx.font='900 '+(full?12:10)+'px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('N',bx,by+1);ctx.textAlign='start';ctx.textBaseline='alphabetic';
 }
 paso(dt,p,rumbo,visible,pausado=false){
  this.el.hidden=!visible;this.mini.hidden=!visible||!this.activo;if(!visible||!this.activo||pausado)return;
  if((this.reloj-=dt)>0)return;this.reloj=.5;
  this.tRecalculo=Math.max(0,(this.tRecalculo??0)-.5);let g=progreso(this.ruta,p,this.avance);
  // No recalcular una y otra vez cuando el jugador aún busca el acceso inicial.
  if(g.desvio<=12)this.entroRuta=true;
  if(g.desvio>(this.entroRuta?24:Math.max(24,this.ruta.acceso_inicio+8))&&this.tRecalculo<=0){
   this.tRecalculo=2;const nueva=this.red.ruta(p,this.destino.p);this.recalculos++;
   if(nueva){this.ruta=nueva;this.entroRuta=false;this.avance=null;g=progreso(nueva,p);}
  }
  this.avance=g.avance;this.restante=g.restante;this.guia=instruccion(this.ruta,p,rumbo,g);
  if(this.guia.tipo==='llegada'){this.hud.avisar('GPS: llegaste al acceso de '+this.destino.nombre);this.cancelar();return;}
  this.mensaje=this.guia.texto+' · '+Math.round(g.restante)+' m de ruta';
  this.label.textContent=this.mensaje;this.dibujar(this.mapaMini,p,false,rumbo,g);
 }
 estado(){return {activo:this.activo,destino:this.destino?.nombre||null,punto:this.destino?this.destino.p:null,metros:this.ruta?Math.round(this.ruta.metros):null,restante:this.restante===null?null:Math.round(this.restante),guia:this.guia,recalculos:this.recalculos,mensaje:this.mensaje};}
}
