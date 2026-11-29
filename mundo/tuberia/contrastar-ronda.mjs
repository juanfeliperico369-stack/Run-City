// Contraste de diseños con ciudad jugable. Firma documental: Eón.
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {auditar} from './auditar-atajos.mjs';
const distancia=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const red=n=>Math.round(n*100)/100;
function puntoSegmento(p,a,b){
  const dx=b[0]-a[0],dy=b[1]-a[1],d=dx*dx+dy*dy;
  const t=d?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/d)):0;
  const q=[a[0]+dx*t,a[1]+dy*t];
  return {m:distancia(p,q),p:q};
}
function dentro(p,pol){
  let d=false;
  for(let i=0,j=pol.length-1;i<pol.length;j=i++){
    const a=pol[i],b=pol[j];
    if(puntoSegmento(p,a,b).m<1e-7)return true;
    if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])d=!d;
  }
  return d;
}
function cerca(p,lista,dist){
  let mejor=null;
  for(const x of lista){const m=dist(p,x);if(!mejor||m<mejor.m||(m===mejor.m&&x.id<mejor.id))mejor={id:x.id,m};}
  return mejor&&{id:mejor.id,m:red(mejor.m)};
}
export function contrastar({indice,sectores,g0,atajos,agenda,arquetipos,vehiculos}){
  const nodos=sectores.flatMap(s=>s.nodos.map(n=>({...n,sector:s.id})));
  const tramos=sectores.flatMap(s=>s.tramos);
  const ciclos=tramos.filter(t=>t.red==='ciclovia');
  const objetos=sectores.flatMap(s=>s.objetos||[]);
  const prelim=new Map(g0.flatMap(s=>s.nodos.map(n=>[n.id,n])));
  const reales=new Map(nodos.map(n=>[n.id,n]));
  const geo=auditar(sectores,indice.barrios);
  const distanciaTramo=(p,t)=>Math.min(...t.puntos.slice(1).map((b,i)=>puntoSegmento(p,t.puntos[i],b).m));
  const localizar=p=>({sectores:sectores.filter(s=>p[0]>=s.origen[0]&&p[0]<s.origen[0]+s.tamano_m&&p[1]>=s.origen[1]&&p[1]<s.origen[1]+s.tamano_m).map(s=>s.id),
    barrios:indice.barrios.filter(b=>dentro(p,b.poligono)).map(b=>({id:b.id,zona:b.zona})),
    huellas:objetos.filter(o=>Array.isArray(o.huella)&&dentro(p,o.huella)).map(o=>o.id),
    nodo:cerca(p,nodos,(p,n)=>distancia(p,n.posicion)),
    ciclovia:cerca(p,ciclos,distanciaTramo),via:cerca(p,tramos.filter(t=>t.red==='vial'),distanciaTramo)});
  const ids=new Set(),zonaCounts=new Map();
  const filas=atajos.atajos.map(a=>{
    if(ids.has(a.id))throw Error('Atajo duplicado '+a.id);ids.add(a.id);
    const zona=Number(a.zona.slice(-2))-1;zonaCounts.set(zona,(zonaCounts.get(zona)||0)+1);
    if(!['pasillo','plaza','rampa'].includes(a.atajo?.tipo)||!Number.isFinite(a.atajo.recompensa)||a.atajo.recompensa<1||a.atajo.recompensa>3)throw Error('Contrato inválido '+a.id);
    const n=reales.get(a.nodo_ref)||prelim.get(a.nodo_ref),p=n?.posicion;
    const ubicacion=p?localizar(p):null;
    const propuestas=p?geo.candidatos.filter(c=>c.local&&c.ancho_m>=2.4&&indice.barrios.some(b=>b.id===c.barrio&&b.zona===zona)).map(c=>({id:c.id,distancia_ref_m:red(distancia(p,c.medio)),ahorro_m:c.ahorro_m,ancho_m:c.ancho_m,pendiente:c.pendiente})).filter(c=>c.distancia_ref_m<=300).sort((a,b)=>a.distancia_ref_m-b.distancia_ref_m||a.id.localeCompare(b.id)).slice(0,3):[];
    return {id:a.id,nombre:a.nombre,zona:a.zona,nodo_ref:a.nodo_ref,referencia_en_ciudad:reales.has(a.nodo_ref),referencia_g0:prelim.has(a.nodo_ref),punto:p||null,ubicacion,
      sector_coincide:ubicacion?.sectores.includes(a.sector)??false,zona_coincide:ubicacion?.barrios.some(b=>b.zona===zona)??false,
      candidatos_cercanos:propuestas,estado:'diseño_sin_tramo_conectado'};
  });
  const eventos=new Map(agenda.eventos_horarios_orbe.map(e=>[e.id,e]));
  const mentores=agenda.actividades_mentores.map(a=>{
    const e=eventos.get(a.evento_id),u=localizar(a.punto_encuentro_ref);
    return {id:a.mentor_id,actividad:a.actividad_id,punto:a.punto_encuentro_ref,ubicacion:u,sector_coincide:u.sectores.includes(a.sector),
      horario_coincide:!!e&&a.horario.inicio_h===e.hora_inicio&&a.horario.fin_h===e.hora_fin&&e.mentores.includes(a.mentor_id),
      avisos:[...(u.huellas.length?['punto_dentro_de_huella']:[]),...(!u.ciclovia||u.ciclovia.m>30?['ciclovia_a_mas_de_30m']:[]),...(!u.sectores.includes(a.sector)?['sector_distinto']:[])]};
  });
  const vehIds=new Set(vehiculos.vehiculos.map(v=>v.id)),arqIds=new Set(arquetipos.arquetipos.map(a=>a.id));
  const veh=arquetipos.vehiculos.map(v=>({id:v.id,existe:vehIds.has(v.id),arquetipo_valido:arqIds.has(v.arquetipo),barras_validas:['velocidad','giro','estabilidad'].every(k=>Number.isInteger(v.barras?.[k])&&v.barras[k]>=1&&v.barras[k]<=10)}));
  const sinArquetipo=[...vehIds].filter(id=>!veh.some(v=>v.id===id));
  return {firma:'Eón',nota:'Las proximidades son sugerencias de integración, no accesos comprobados. No se conecta ni concede ningún atajo. Huellas revisadas en plano, sin niveles ni navegación peatonal.',resumen:{atajos:filas.length,zonas:zonaCounts.size,referencias_ciudad:filas.filter(a=>a.referencia_en_ciudad).length,referencias_g0:filas.filter(a=>a.referencia_g0).length,sector_coincide:filas.filter(a=>a.sector_coincide).length,zona_coincide:filas.filter(a=>a.zona_coincide).length,con_candidato:filas.filter(a=>a.candidatos_cercanos.length).length,atajos_conectados_verificados:0,mentores:mentores.length,mentores_con_avisos:mentores.filter(m=>m.avisos.length).length,vehiculos_validos:veh.filter(v=>v.existe&&v.arquetipo_valido&&v.barras_validas).length},zonas:[...zonaCounts],atajos:filas,mentores,vehiculos:veh,sinArquetipo};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
  const [dir,cat,ag,arq,out]=process.argv.slice(2);
  if(!out)throw Error('Uso: node contrastar-ronda.mjs mundo/orbe catálogo agenda arquetipos salida');
  const leer=f=>JSON.parse(fs.readFileSync(f,'utf8'));
  const indice=leer(path.join(dir,'ciudad/indice.json'));
  const sectores=indice.sectores.map(s=>leer(path.join(dir,'ciudad',s.id+'.json')));
  const g0=fs.readdirSync(dir).filter(f=>/^[A-F][1-4]\.json$/.test(f)).map(f=>leer(path.join(dir,f)));
  const r=contrastar({indice,sectores,g0,atajos:leer(cat),agenda:leer(ag),arquetipos:leer(arq),vehiculos:leer('contenido/run-city/vehiculos.json')});
  fs.writeFileSync(out,JSON.stringify(r,null,2)+'\n',{flag:'wx'});
  console.log('CONTRASTE-RONDA '+JSON.stringify(r.resumen));
  console.log('MENTORES '+JSON.stringify(r.mentores.map(m=>({id:m.id,avisos:m.avisos,huellas:m.ubicacion.huellas,ciclovia:m.ubicacion.ciclovia}))));
}
