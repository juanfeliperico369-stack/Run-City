import {RedGPS,progreso,instruccion,rutaRestante} from './gps-red.js';
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const ESCALAS=[10,20,50,100,200,500,1000,2000,5000];
/* el GPS: el botón «Mapa», el mapa grande y el minimapa de navegación.
   El mapa grande (pedido del autor del 30‑nov: «el mapa no deja acercarse ni moverse, ni teletransportarse ni cambiar de ciudad»):
   - abre al instante, centrado en el repartidor, con las calles ya cargadas por el juego; la red completa (para «Seguir ruta» y la
     lista de lugares con calle) llega después, sin bloquear nada;
   - se mueve arrastrando con un dedo, se acerca pellizcando con dos (o con + y −, o la rueda del ratón) y ◎ vuelve al repartidor;
   - un toque marca el punto; «🚀 Ir aquí» viaja a la calle más cercana de ese punto (lo resuelve el juego con irAqui);
   - el viaje a la otra ciudad (viaje) va arriba, a la vista. */
export class GPS{
 constructor({indice,base,hud,posicion,pausar}){
  Object.assign(this,{indice,base,hud,posicion,pausar});this.red=null;this.destino=null;this.ruta=null;this.reloj=0;this.recalculos=0;this.mensaje='';this.activo=false;this.avance=null;this.guia=null;this.restante=null;this.vista=null;
  const el=document.createElement('button');el.id='b-gps';el.className='b48';el.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-6-5.2-6-10a6 6 0 1 1 12 0c0 4.8-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/></svg><span>Mapa</span>';el.setAttribute('aria-label','Abrir mapa y GPS');document.getElementById('hud').append(el);el.onclick=()=>this.abrir();
  this.el=el;const mini=document.createElement('div');mini.id='gps-mini';mini.hidden=true;mini.innerHTML='<canvas width="170" height="108" aria-label="Minimapa de navegación"></canvas><span></span>';document.getElementById('hud').append(mini);this.mini=mini;this.mapaMini=mini.querySelector('canvas');this.label=mini.querySelector('span');
  /* los barrios del índice, con su centro, para dibujarlos y elegirlos sin esperar la red */
  this.barrios=(indice.barrios||[]).filter(b=>b.poligono&&b.poligono.length>2).map(b=>({id:b.id,nombre:b.nombre,poligono:b.poligono,c:[b.poligono.reduce((s,p)=>s+p[0],0)/b.poligono.length,b.poligono.reduce((s,p)=>s+p[1],0)/b.poligono.length]}));
 }
 /* la red de calles de todos los sectores (12 a la vez): para las rutas y los lugares con calle */
 async cargar(){
  if(this.red)return this.red;if(this.promesa)return this.promesa;
  this.promesa=(async()=>{const ss=[],S=this.indice.sectores;for(let i=0;i<S.length;i+=12){const lote=await Promise.all(S.slice(i,i+12).map(async s=>{const r=await fetch(this.base+s.url);if(!r.ok)throw Error('Sector '+s.id);const d=await r.json();return {hitos:(d.hitos||[]).map(({id,nombre,posicion})=>({id,nombre,posicion})),tramos:(d.tramos||[]).filter(t=>t.red==='vial').map(({id,desde,hasta,puntos,red,nivel,sentido,oneway,ancho_m})=>({id,desde,hasta,puntos,red,nivel,sentido,oneway,ancho_m}))};}));ss.push(...lote);}return this.red=new RedGPS(ss);})().catch(e=>{this.promesa=null;throw e;});return this.promesa;
 }
 marcar(p,nombre='Punto del mapa'){this.tRecalculo=0;this.entroRuta=false;this.avance=null;this.guia=null;this.destino={p,nombre};this._rutear();return this.activo;}
 _rutear(){if(!this.destino)return;this.ruta=this.red?this.red.ruta(this.posicion(),this.destino.p):null;this.activo=!!this.ruta;this.restante=this.ruta?this.ruta.metros:null;this.mensaje=this.ruta?'Ruta lista':this.red?'No hay conexión vial próxima':'Cargando la red de calles…';}
 cancelar(){this.destino=null;this.ruta=null;this.activo=false;this.avance=null;this.guia=null;this.restante=null;this.mini.hidden=true;this.mensaje='';}
 async abrir(){
  if(this.bloqueado?.()||this.hud.panelAbierto)return;
  this.pausar(true);
  const titulo=this.titulo||'Mapa de Orbe';
  const panel=this.hud.abrirPanel(titulo,'<div class="lista">'
   +(this.viaje?'<button id="gps-viaje" class="b48">'+this.viaje.texto+'</button>':'')
   +'<p id="gps-estado"></p>'
   +'<div id="gps-marco"><canvas id="gps-mapa" aria-label="'+titulo+': arrastra para moverte, pellizca para acercarte y toca para marcar"></canvas>'
   +'<div class="gps-zoom"><button id="gps-mas" class="b48" aria-label="Acercar">+</button><button id="gps-menos" class="b48" aria-label="Alejar">−</button><button id="gps-yo" class="b48" aria-label="Centrar en mí">◎</button></div></div>'
   +'<label>Lugar <select id="gps-lugar"><option value="">Selecciona un lugar</option></select></label>'
   +(this.irAqui?'<button id="gps-saltar" class="b56 primario" disabled>🚀 Ir aquí</button>':'')
   +'<div class="gps-fila"><button id="gps-ir" class="b48" disabled>Seguir ruta</button><button id="gps-cancelar" class="b48">Quitar destino</button></div></div>',()=>this.pausar(false));
  const $=s=>panel.querySelector(s),mapa=$('#gps-mapa'),estado=$('#gps-estado'),sel=$('#gps-lugar'),ir=$('#gps-ir'),saltar=$('#gps-saltar'),viaje=$('#gps-viaje');
  if(viaje)viaje.onclick=()=>{this.hud.alCerrarPanel=null;this.hud.cerrarPanel();this.viaje.accion();};
  /* la vista: centro en el mundo y metros por píxel de pantalla */
  const dpr=Math.min(2,devicePixelRatio||1),L=this.indice.limites,yo=this.posicion();
  if(!this.vista)this.vista={cx:yo[0],cz:yo[1],mpp:2.4};else{this.vista.cx=yo[0];this.vista.cz=yo[1];}
  const V=this.vista,MIN=0.35,max=()=>Math.max((L[2]-L[0])/(mapa.clientWidth||300),(L[3]-L[1])/(mapa.clientHeight||200))*1.15;
  this.vias=this.viasCargadas?.()||[];
  const pintar=()=>{const r=mapa.getBoundingClientRect(),w=Math.round(r.width*dpr),h=Math.round(r.height*dpr);if(w>0&&h>0&&(mapa.width!==w||mapa.height!==h)){mapa.width=w;mapa.height=h;}this.pintarMapa(mapa,V,dpr);};
  const aMundo=(px,py)=>{const r=mapa.getBoundingClientRect();return [V.cx+(px-r.left-r.width/2)*V.mpp,V.cz-(py-r.top-r.height/2)*V.mpp];};
  const zoom=(f,px,py)=>{const r=mapa.getBoundingClientRect();if(px===undefined){px=r.left+r.width/2;py=r.top+r.height/2;}const a=aMundo(px,py);V.mpp=Math.min(max(),Math.max(MIN,V.mpp*f));const b=aMundo(px,py);V.cx+=a[0]-b[0];V.cz+=a[1]-b[1];pintar();};
  const actualizar=()=>{pintar();estado.textContent=this.destino?this.destino.nombre+(this.ruta?' · '+Math.round(this.ruta.metros)+' m por calles':this.red?' · sin ruta por calles: usa «Ir aquí»':''):'Arrastra para moverte, pellizca o usa + y − para acercarte, y toca un punto.';ir.disabled=!this.activo;if(saltar)saltar.disabled=!this.destino;};
  /* los gestos: un dedo mueve, dos acercan (alrededor del punto medio), un toque sin moverse marca */
  const dedos=new Map();let gesto=null;
  const empezar=movio=>{gesto={inicio:[...dedos.values()].map(p=>({...p})),cx:V.cx,cz:V.cz,mpp:V.mpp,movio};};
  mapa.onpointerdown=e=>{try{mapa.setPointerCapture(e.pointerId);}catch(err){}dedos.set(e.pointerId,{x:e.clientX,y:e.clientY});empezar(dedos.size>1);};
  mapa.onpointermove=e=>{
   if(!dedos.has(e.pointerId)||!gesto)return;dedos.set(e.pointerId,{x:e.clientX,y:e.clientY});const ps=[...dedos.values()],r=mapa.getBoundingClientRect();
   if(ps.length===1&&gesto.inicio.length===1){const dx=ps[0].x-gesto.inicio[0].x,dy=ps[0].y-gesto.inicio[0].y;if(Math.hypot(dx,dy)>7)gesto.movio=true;if(gesto.movio){V.cx=gesto.cx-dx*V.mpp;V.cz=gesto.cz+dy*V.mpp;pintar();}}
   else if(ps.length>=2&&gesto.inicio.length>=2){
    const [a0,b0]=gesto.inicio,d0=Math.hypot(a0.x-b0.x,a0.y-b0.y)||1,d1=Math.hypot(ps[0].x-ps[1].x,ps[0].y-ps[1].y)||1,m0={x:(a0.x+b0.x)/2,y:(a0.y+b0.y)/2},m1={x:(ps[0].x+ps[1].x)/2,y:(ps[0].y+ps[1].y)/2};
    const wx=gesto.cx+(m0.x-r.left-r.width/2)*gesto.mpp,wz=gesto.cz-(m0.y-r.top-r.height/2)*gesto.mpp;
    V.mpp=Math.min(max(),Math.max(MIN,gesto.mpp*d0/d1));V.cx=wx-(m1.x-r.left-r.width/2)*V.mpp;V.cz=wz+(m1.y-r.top-r.height/2)*V.mpp;gesto.movio=true;pintar();
   }
  };
  const soltar=e=>{if(!dedos.has(e.pointerId))return;const era=gesto;dedos.delete(e.pointerId);
   if(era&&!era.movio&&!dedos.size&&e.type==='pointerup'){this.marcar(aMundo(e.clientX,e.clientY));actualizar();}
   if(dedos.size)empezar(true);else gesto=null;};
  mapa.onpointerup=soltar;mapa.onpointercancel=soltar;
  mapa.onwheel=e=>{e.preventDefault();zoom(e.deltaY>0?1.25:0.8,e.clientX,e.clientY);};
  $('#gps-mas').onclick=()=>zoom(0.6);$('#gps-menos').onclick=()=>zoom(1/0.6);
  $('#gps-yo').onclick=()=>{const p=this.posicion();V.cx=p[0];V.cz=p[1];pintar();};
  /* la lista de lugares: los barrios ya; los lugares con calle cuando llega la red */
  const opcion=(v,t)=>{const o=document.createElement('option');o.value=v;o.textContent=t;sel.append(o);};
  for(const b of [...this.barrios].sort((a,b)=>a.nombre.localeCompare(b.nombre,'es-CO')))if(!sel.querySelector('option[value="barrio:'+b.id+'"]'))opcion('barrio:'+b.id,'Barrio · '+b.nombre);
  sel.onchange=()=>{const v=sel.value;let h=null;if(v.startsWith('barrio:')){const b=this.barrios.find(b=>'barrio:'+b.id===v);if(b)h={p:b.c,nombre:b.nombre};}else{const x=this.red&&this.red.hitos.find(x=>x.id===v);if(x)h={p:x.p,nombre:x.nombre};}
   if(h){this.marcar(h.p,h.nombre);V.cx=h.p[0];V.cz=h.p[1];actualizar();}};
  /* «🚀 Ir aquí»: el juego carga el lugar y deja al repartidor en la calle más cercana del punto (no espera la red) */
  if(saltar)saltar.onclick=()=>{if(!this.destino)return;const {p,nombre}=this.destino;this.cancelar();this.hud.alCerrarPanel=null;this.hud.cerrarPanel();this.irAqui(p,nombre);};
  ir.onclick=()=>this.hud.cerrarPanel();$('#gps-cancelar').onclick=()=>{this.cancelar();actualizar();};
  actualizar();requestAnimationFrame(()=>{if(mapa.isConnected)actualizar();});
  try{await this.cargar();if(!mapa.isConnected)return;
   if(!this._conectados)this._conectados=this.red.hitos.filter(h=>{const c=this.red.cerca(h.p);return c&&c.m<=80;}).sort((a,b)=>a.nombre.localeCompare(b.nombre,'es-CO'));
   for(const h of this._conectados)opcion(h.id,h.nombre);
   if(this.destino){this._rutear();const act=this._conectados.find(h=>h.nombre===this.destino.nombre);if(act)sel.value=act.id;}
   actualizar();
  }catch(e){if(mapa.isConnected)estado.textContent='La red de calles no cargó: el mapa y «Ir aquí» siguen sirviendo.';}
 }
 /* el mapa grande con la vista V: el mar, la costa, los barrios, las calles, la ruta, el destino, el repartidor y la escala */
 pintarMapa(c,V,dpr){
  const ctx=c.getContext('2d'),w=c.width,h=c.height,k=dpr/V.mpp,X=x=>w/2+(x-V.cx)*k,Y=z=>h/2-(z-V.cz)*k;
  const ancho=w/k,alto=h/k,x0=V.cx-ancho/2,x1=V.cx+ancho/2,z0=V.cz-alto/2,z1=V.cz+alto/2;
  const ve=t=>{let b=t._caja;if(!b){b=t._caja=[Infinity,Infinity,-Infinity,-Infinity];for(const p of t.puntos){if(p[0]<b[0])b[0]=p[0];if(p[1]<b[1])b[1]=p[1];if(p[0]>b[2])b[2]=p[0];if(p[1]>b[3])b[3]=p[1];}}return b[2]>=x0&&b[0]<=x1&&b[3]>=z0&&b[1]<=z1;};
  const trazo=(pts,color,grosor)=>{if(pts.length<2)return;ctx.beginPath();for(let i=0;i<pts.length;i++){const v=pts[i];i?ctx.lineTo(X(v[0]),Y(v[1])):ctx.moveTo(X(v[0]),Y(v[1]));}ctx.strokeStyle=color;ctx.lineWidth=grosor;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke();};
  const g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,'#102636');g.addColorStop(1,'#18364a');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  const costa=this.indice.costa;
  if(costa?.length){ctx.beginPath();costa.forEach((v,i)=>i?ctx.lineTo(X(v[0]),Y(v[1])):ctx.moveTo(X(v[0]),Y(v[1])));ctx.closePath();ctx.fillStyle='#3b5552';ctx.fill();ctx.strokeStyle='#7cb4bd';ctx.lineWidth=2*dpr;ctx.stroke();}
  for(const b of this.barrios){ctx.beginPath();b.poligono.forEach((v,i)=>i?ctx.lineTo(X(v[0]),Y(v[1])):ctx.moveTo(X(v[0]),Y(v[1])));ctx.closePath();ctx.strokeStyle='rgba(208,226,214,0.22)';ctx.lineWidth=1*dpr;ctx.stroke();}
  const tramos=this.red?this.red.tramos:this.vias||[];
  for(const t of tramos){if(!ve(t))continue;const an=Math.min(9*dpr,Math.max(1.1*dpr,(t.ancho_m||7)*k*0.8));trazo(t.puntos,t.nivel>=1?'#d2e3e8':'#9fb3be',an);}
  if(V.mpp<4){ctx.font='700 '+Math.round(11*dpr)+'px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
   for(const b of this.barrios){const px=X(b.c[0]),py=Y(b.c[1]);if(px<0||px>w||py<0||py>h)continue;ctx.lineWidth=3*dpr;ctx.strokeStyle='rgba(15,24,34,0.85)';ctx.strokeText(b.nombre,px,py);ctx.fillStyle='#f3efe0';ctx.fillText(b.nombre,px,py);}}
  if(this.ruta){const pts=this.ruta.puntos;trazo(pts,'#111c24',8*dpr);trazo(pts,'#ffcf57',4.6*dpr);trazo(pts,'#fff6d1',1.4*dpr);}
  const dot=(v,col,r)=>{ctx.beginPath();ctx.arc(X(v[0]),Y(v[1]),r*dpr,0,Math.PI*2);ctx.fillStyle=col;ctx.fill();};
  if(this.destino){const dp=this.ruta?.destino||this.destino.p;ctx.beginPath();ctx.arc(X(dp[0]),Y(dp[1]),11*dpr,0,Math.PI*2);ctx.strokeStyle='rgba(255,207,87,0.75)';ctx.lineWidth=2.5*dpr;ctx.stroke();dot(this.destino.p,'#f5e4aa',3.2);dot(dp,'#ffcf57',6);dot(dp,'#c4452b',2.6);}
  const p=this.posicion();ctx.save();ctx.translate(X(p[0]),Y(p[1]));ctx.rotate(this.rumbo?.()||0);ctx.scale(dpr,dpr);
  ctx.beginPath();ctx.arc(0,0,12,0,Math.PI*2);ctx.fillStyle='rgba(114,216,255,0.22)';ctx.fill();
  ctx.beginPath();ctx.moveTo(0,-10);ctx.lineTo(-6,7);ctx.lineTo(0,3.5);ctx.lineTo(6,7);ctx.closePath();ctx.fillStyle='#72d8ff';ctx.fill();ctx.strokeStyle='#0d1f2b';ctx.lineWidth=1.8;ctx.stroke();ctx.restore();
  /* la brújula y la escala */
  const br=14*dpr,bx=22*dpr,by=22*dpr;ctx.beginPath();ctx.arc(bx,by,br,0,Math.PI*2);ctx.fillStyle='rgba(15,24,34,0.84)';ctx.fill();ctx.strokeStyle='#ffd166';ctx.lineWidth=1.5*dpr;ctx.stroke();
  ctx.fillStyle='#faf8f5';ctx.font='900 '+Math.round(12*dpr)+'px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('N',bx,by+dpr);
  const m=ESCALAS.find(e=>e*k>=70*dpr)||ESCALAS[ESCALAS.length-1],lx=12*dpr,ly=h-14*dpr;ctx.strokeStyle='#faf8f5';ctx.lineWidth=2.5*dpr;ctx.beginPath();ctx.moveTo(lx,ly);ctx.lineTo(lx+m*k,ly);ctx.stroke();
  ctx.textAlign='left';ctx.textBaseline='bottom';ctx.font='700 '+Math.round(11*dpr)+'px system-ui,sans-serif';ctx.fillText(m>=1000?m/1000+' km':m+' m',lx,ly-4*dpr);ctx.textBaseline='alphabetic';
 }
 /* el minimapa de navegación (de cerca, centrado en el repartidor) */
 dibujar(canvas,p,full=false,rumbo=0,g=null){
  const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height,s=w/160;
  const X=x=>(x-p[0])*s+w/2,Y=z=>h/2-(z-p[1])*s;
  const trazo=(pts,color,grosor)=>{if(!pts.length)return;ctx.beginPath();for(let i=0;i<pts.length;i++){const v=pts[i];i?ctx.lineTo(X(v[0]),Y(v[1])):ctx.moveTo(X(v[0]),Y(v[1]));}ctx.strokeStyle=color;ctx.lineWidth=grosor;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke();};
  const marGrad=ctx.createLinearGradient(0,0,0,h);marGrad.addColorStop(0,'#102636');marGrad.addColorStop(1,'#18364a');
  ctx.fillStyle=marGrad;ctx.fillRect(0,0,w,h);
  const costa=this.indice.costa;
  if(costa?.length){ctx.beginPath();costa.forEach((v,i)=>i?ctx.lineTo(X(v[0]),Y(v[1])):ctx.moveTo(X(v[0]),Y(v[1])));ctx.closePath();ctx.fillStyle='#3b5552';ctx.fill();ctx.strokeStyle='#7cb4bd';ctx.lineWidth=3;ctx.stroke();}
  for(const t of this.red.tramos){if(!t.puntos.some(v=>Math.abs(v[0]-p[0])<160&&Math.abs(v[1]-p[1])<100))continue;trazo(t.puntos,t.nivel===1?'#d2e3e8':'#95aab5',t.nivel===1?3.2:2.2);}
  if(this.ruta){const pts=rutaRestante(this.ruta,g);trazo(pts,'#111c24',7.5);trazo(pts,'#ffcf57',4.2);trazo(pts,'#fff6d1',1.2);}
  const dot=(v,c,r)=>{ctx.beginPath();ctx.arc(X(v[0]),Y(v[1]),r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();};
  if(this.destino){const dp=this.ruta?.destino||this.destino.p;ctx.beginPath();ctx.arc(X(dp[0]),Y(dp[1]),8,0,Math.PI*2);ctx.strokeStyle='rgba(255,207,87,0.6)';ctx.lineWidth=2;ctx.stroke();dot(this.destino.p,'#f5e4aa',3.2);dot(dp,'#ffcf57',5.5);dot(dp,'#c4452b',2.5);}
  ctx.save();ctx.translate(X(p[0]),Y(p[1]));ctx.rotate(rumbo);
  ctx.beginPath();ctx.arc(0,0,9,0,Math.PI*2);ctx.fillStyle='rgba(114,216,255,0.22)';ctx.fill();
  ctx.beginPath();ctx.moveTo(0,-9);ctx.lineTo(-5.5,6.5);ctx.lineTo(0,3.2);ctx.lineTo(5.5,6.5);ctx.closePath();ctx.fillStyle='#72d8ff';ctx.fill();ctx.strokeStyle='#0d1f2b';ctx.lineWidth=1.8;ctx.stroke();ctx.restore();
  const br=11,bx=16,by=16;
  ctx.beginPath();ctx.arc(bx,by,br,0,Math.PI*2);ctx.fillStyle='rgba(15,24,34,0.84)';ctx.fill();ctx.strokeStyle='#ffd166';ctx.lineWidth=1.5;ctx.stroke();
  ctx.fillStyle='#faf8f5';ctx.font='900 10px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('N',bx,by+1);ctx.textAlign='start';ctx.textBaseline='alphabetic';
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
 estado(){return {activo:this.activo,destino:this.destino?.nombre||null,punto:this.destino?this.destino.p:null,metros:this.ruta?Math.round(this.ruta.metros):null,restante:this.restante===null?null:Math.round(this.restante),guia:this.guia,recalculos:this.recalculos,mensaje:this.mensaje,vista:this.vista?{cx:Math.round(this.vista.cx),cz:Math.round(this.vista.cz),mpp:+this.vista.mpp.toFixed(2)}:null,red:!!this.red};}
}
