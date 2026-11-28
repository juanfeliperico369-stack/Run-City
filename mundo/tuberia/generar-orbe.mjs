// Fuente determinista de la primera conversión técnica de G-0.
// No modifica la edición fuente ni el motor exportado.
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
function construirOrbe(){
  const fuente="G-0 docs/orbe/diseno.md @ 92ec2c46cb330a865a9c00384fa596287cbe0c81";
  // La tabla métrica tiene prioridad sobre el SVG conceptual.
  const filas=[["zona_15","zona_09","zona_10","zona_14","zona_06","mar"],["zona_12","zona_04","zona_01","zona_02","zona_06","zona_13"],["zona_03","zona_05","zona_11","zona_07","zona_13","zona_13"],["zona_12","zona_08","zona_08","zona_08","zona_12","mar"]];
  const nombres=["","Plaza de la Rotativa","Barrio Tinta","Puerto Viejo","Barrio Brújula","Pequeña Lagos","Parque de las Hojas","Alameda del Correo","Malecón del Caribe","Loma Alta","Mirador del Río","Ribera Central","Ruta de la Costa","Distrito Pista","Colina del Viento","Bosque de Lagos"];
  const sectores=[],mapa=new Map();
  for(let j=0;j<4;j++)for(let i=0;i<6;i++){const id="ABCDEF"[i]+(4-j),zona=filas[3-j][i];const s={id,version:1,unidad:"m",origen:[500*i,500*j],tamano_m:500,barrio:zona==="mar"?"Mar":nombres[Number(zona.slice(-2))],zona,fuente,nodos:[],tramos:[],objetos:[],hitos:[]};sectores.push(s);mapa.set(id,s);}
  const celda=([x,z])=>mapa.get("ABCDEF"[Math.floor(x/500)]+(4-Math.floor(z/500)));
  const coords=[
    ["n_km0",1350,1110,15,"semaforo"],["n_puente_n",1350,830,22,"semaforo"],["n_puente_s",1350,670,20,"semaforo"],["n_malecon_o",750,220,2.5,"prioridad"],["n_malecon_c",1350,220,2,"cebra"],["n_malecon_e",1850,220,2.5,"prioridad"],["n_puerto_v",280,750,3,"semaforo"],["n_astillero",280,1250,6,"prioridad"],["n_lagos_can",750,750,6,"semaforo"],["n_brujula",750,1250,18,"cebra"],["n_loma_alta",750,1720,68,"cebra"],["n_mirador",1350,1750,98,"prioridad"],["n_colina_v",1750,1750,118,"prioridad"],["n_tinta_sak",1750,1250,18,"semaforo"],["n_alameda_n",1750,750,9,"semaforo"],["n_parque_h",2250,1250,28,"semaforo"],["n_dist_pista",2250,750,11,"semaforo"],["n_terminal_e",2645,880,12,"semaforo"],
    ["n_bosque_lagos",350,1650,40,"prioridad"],["n_sabana_n",2250,1750,70,"prioridad"],["n_terminal_n",2645,1250,12,"prioridad"],["n_faro",2250,220,3,"prioridad"],["n_acceso_km0",1290,1110,15,"semaforo"]
  ];
  const nodos=new Map();
  for(const [id,x,z,h,cruce] of coords){const n={id,posicion:[x,z],altura_m:h,cruce,fuente:id==="n_terminal_e"?"G-0: acceso desplazado 25 m al este fuera de huella; punto original se conserva como hito interior":coords.findIndex(a=>a[0]===id)<18?fuente:"Conexión técnica inferida del corredor y barrio descritos en G-0"};nodos.set(id,n);celda(n.posicion).nodos.push(n);}
  const links=[
    ["n_malecon_o","n_puerto_v"],["n_puerto_v","n_astillero"],["n_astillero","n_bosque_lagos"],["n_bosque_lagos","n_loma_alta"],["n_loma_alta","n_mirador"],["n_mirador","n_colina_v"],["n_colina_v","n_sabana_n"],["n_sabana_n","n_parque_h"],["n_parque_h","n_terminal_n"],["n_terminal_n","n_terminal_e"],["n_terminal_e","n_dist_pista",[[2645,790],[2535,790]]],["n_dist_pista","n_faro"],["n_faro","n_malecon_e"],["n_malecon_e","n_malecon_c"],["n_malecon_c","n_malecon_o"],
    ["n_astillero","n_brujula"],["n_brujula","n_acceso_km0"],["n_acceso_km0","n_km0"],["n_km0","n_tinta_sak"],["n_tinta_sak","n_parque_h"],
    ["n_mirador","n_acceso_km0",[[1160,1610],[1160,1450],[1290,1320]]],["n_km0","n_puente_n"],["n_puente_n","n_puente_s",[],1],["n_puente_s","n_alameda_n"],["n_puente_s","n_malecon_c"],["n_alameda_n","n_malecon_e"],
    ["n_puerto_v","n_lagos_can",[],0,2.2],["n_lagos_can","n_brujula"],["n_brujula","n_loma_alta"],["n_lagos_can","n_malecon_o"],["n_lagos_can","n_puente_n"],["n_tinta_sak","n_alameda_n"],["n_alameda_n","n_dist_pista"],["n_parque_h","n_dist_pista"]
  ];
  const segs=[];
  for(let i=0;i<links.length;i++){const [de,ha,inter=[],nivel=0,ancho=4.5]=links[i],a=nodos.get(de),b=nodos.get(ha),puntos=[a.posicion,...inter,b.posicion];const long=puntos.slice(1).reduce((s,q,k)=>s+Math.hypot(q[0]-puntos[k][0],q[1]-puntos[k][1]),0);
    const base={desde:de,hasta:ha,puntos,pendiente:(b.altura_m-a.altura_m)/long,nivel,fuente:"Trazado técnico entre referencias G-0; corredor compartido, no carril lateral definitivo"};
    const owner=celda(a.posicion),id=String(i+1).padStart(2,"0");
    owner.tramos.push({id:"c"+id,red:"ciclovia",ancho_m:ancho,...base});
    if(ancho!==2.2&&inter.length===0)owner.tramos.push({id:"v"+id,red:"vial",ancho_m:10,...base});
    let dist=0;for(let k=1;k<puntos.length;k++){const u=puntos[k-1],v=puntos[k],l=Math.hypot(v[0]-u[0],v[1]-u[1]);segs.push({u,v,l,h0:a.altura_m+(b.altura_m-a.altura_m)*dist/long,h1:a.altura_m+(b.altura_m-a.altura_m)*(dist+l)/long,nivel});dist+=l;}
  }
  function objeto(id,huella,base_m,altura_m,fuenteAltura){const cx=huella.reduce((s,p)=>s+p[0],0)/huella.length,cz=huella.reduce((s,p)=>s+p[1],0)/huella.length;celda([cx,cz]).objetos.push({id,huella,base_m,altura_m,fuente,fuenteAltura});}
  objeto("emsay",[[1310,1150],[1395,1150],[1395,1225],[1310,1225]],15,28,"G-0 §2");
  objeto("cine_aire",[[1620,150],[1690,150],[1690,190],[1620,190]],2,4,"altura técnica inicial (G-0 no define altura del edificio)");
  objeto("bodega_postal",[[165,580],[245,580],[245,670],[165,670]],3,8,"altura técnica inicial (G-0 no define altura del edificio)");
  objeto("terminal_orbe",[[2560,820],[2630,820],[2630,940],[2560,940]],12,9,"altura técnica inicial (G-0 no define altura del edificio)");
  // El puente es una infraestructura transitable, no un obstáculo sólido sobre el camino.
  // Conservar huella exacta en hitos; los soportes laterales están pendientes de arte.
  const hitos=[["puente_rio_mundo",[1350,750],24,[[1325,680],[1375,680],[1375,820],[1325,820]]],["terminal_interior",[2620,880],12],["kilometro_cero",[1350,1110],15],["pista_aeropuerto",[2740,1000],12],["orbe_pista_01",[1350,1140],15],["orbe_pista_02",[1350,665],20],["orbe_pista_03",[255,740],3],["orbe_pista_04",[1760,1765],118],["orbe_pista_05",[2610,885],12],["orbe_pista_06",[1360,1200],23],["orbe_pista_07",[755,760],6]];
  for(const [id,posicion,altura_m,huella] of hitos){const h={id,posicion,altura_m,fuente};if(huella)h.huella=huella;if(id==="pista_aeropuerto")h.puntos=[[2740,620],[2740,1380]];celda(posicion).hitos.push(h);}
  // Elevaciones ficticias derivadas exclusivamente de cotas de G-0 y
  // conexiones técnicas. Muestreo GLOBAL a 10 m, idéntico en bordes.
  const anchors=[...nodos.values()].map(n=>[...n.posicion,n.altura_m]);
  anchors.push([0,0,0],[0,1000,0],[0,2000,0],[1500,0,0],[1500,2000,0],[3000,0,0],[3000,1000,0],[3000,2000,0],[1750,1850,135],[1100,1750,58]);
  function altura(x,z){
    let sum=0,w=0;for(const [a,b,h] of anchors){const d2=(a-x)**2+(b-z)**2;if(d2===0)return h;const k=1/d2;sum+=k*h;w+=k;}
    const fondo=sum/w;
    let mejor=Infinity,h=0;for(const s of segs){if(s.nivel!==0)continue;const dx=s.v[0]-s.u[0],dz=s.v[1]-s.u[1],t=Math.max(0,Math.min(1,((x-s.u[0])*dx+(z-s.u[1])*dz)/(s.l*s.l))),d=Math.hypot(x-s.u[0]-t*dx,z-s.u[1]-t*dz);if(d<mejor){mejor=d;h=s.h0+(s.h1-s.h0)*t;}}
    const k=Math.max(0,Math.min(1,(50-mejor)/30));
    return Math.round((fondo*(1-k)+h*k)*100)/100;
  }
  const indice={version:1,tamano_m:500,sectores:sectores.map(s=>({id:s.id,url:s.id+".json",x:s.origen[0]+250,z:s.origen[1]+250,dependencias:[]}))};
  const deps=new Map(indice.sectores.map(s=>[s.id,new Set()]));
  function caja(ps,m=0){return [Math.min(...ps.map(p=>p[0]))-m,Math.min(...ps.map(p=>p[1]))-m,Math.max(...ps.map(p=>p[0]))+m,Math.max(...ps.map(p=>p[1]))+m];}
  function registrar(b,id,extra=[]){for(const c of indice.sectores){if(b[2]<c.x-250||b[0]>c.x+250||b[3]<c.z-250||b[1]>c.z+250)continue;for(const d of [id,...extra])if(d!==c.id)deps.get(c.id).add(d);}}
  for(const s of sectores){
    const alturas_m=[];for(let j=0;j<51;j++)for(let i=0;i<51;i++)alturas_m.push(altura(s.origen[0]+10*i,s.origen[1]+10*j));
    s.relieve={nx:51,nz:51,alturas_m,fuente:"DEM de diseño ficticio G-0: cotas de nodos, interpolación IDW y ajuste de corredores; no geografía medida"};
    for(const t of s.tramos){const a=celda(nodos.get(t.desde).posicion).id,b=celda(nodos.get(t.hasta).posicion).id;registrar(caja(t.puntos,t.ancho_m/2),s.id,[a,b]);for(const d of [a,b])if(d!==s.id)deps.get(s.id).add(d);}
    for(const o of s.objetos)registrar(caja(o.huella),s.id);
  }
  for(const c of indice.sectores)c.dependencias=[...deps.get(c.id)].sort();
  return {sectores,indice};
}
export { construirOrbe };
if (process.argv[2]) {
  const out=resolve(process.argv[2]);mkdirSync(out,{recursive:false});
  const {sectores,indice}=construirOrbe();
  for(const s of sectores)writeFileSync(resolve(out,s.id+'.json'),JSON.stringify(s)+'\n',{flag:'wx'});
  writeFileSync(resolve(out,'indice.json'),JSON.stringify(indice,null,2)+'\n',{flag:'wx'});
}
