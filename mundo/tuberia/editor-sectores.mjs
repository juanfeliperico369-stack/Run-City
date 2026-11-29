function exigir(ok,msg){if(!ok)throw new Error(msg);}

function esPunto(p){return Array.isArray(p)&&p.length===2&&p.every(Number.isFinite);}

function longitud(p){return p.slice(1).reduce((s,b,i)=>s+Math.hypot(b[0]-p[i][0],b[1]-p[i][1]),0);}

function contiene(s,p){return p.every((v,i)=>v>=s.origen[i]&&v<s.origen[i]+s.tamano_m);}

function editar(entrada,ordenes){
  const sectores=JSON.parse(JSON.stringify(entrada));
  exigir(Array.isArray(ordenes)&&ordenes.length>0,"Se requieren operaciones");
  const nodos=new Map(),tramos=new Map();
  for(const s of sectores){
    for(const n of s.nodos){exigir(!nodos.has(n.id),"Nodo repetido: "+n.id);nodos.set(n.id,{n,s});}
    for(const t of s.tramos){exigir(!tramos.has(t.id),"Tramo repetido: "+t.id);tramos.set(t.id,t);}
  }
  function ajustar(t){
    const a=nodos.get(t.desde)?.n,b=nodos.get(t.hasta)?.n;
    exigir(a&&b,"Extremo ausente: "+t.id);
    t.puntos[0]=a.posicion.slice();t.puntos[t.puntos.length-1]=b.posicion.slice();
    exigir(t.puntos.slice(1).every((p,i)=>Math.hypot(p[0]-t.puntos[i][0],p[1]-t.puntos[i][1])>1e-8),"Segmento degenerado: "+t.id);
    t.pendiente=(b.altura_m-a.altura_m)/longitud(t.puntos);
  }
  for(const o of ordenes){
    if(o.tipo==="mover-nodo"){
      const registro=nodos.get(o.id);
      exigir(registro&&esPunto(o.posicion),"Nodo o posición inválidos: "+o.id);
      exigir(o.altura_m===undefined||Number.isFinite(o.altura_m),"Altura inválida");
      const destinos=sectores.filter(s=>contiene(s,o.posicion));
      exigir(destinos.length===1,"La posición requiere exactamente un sector existente");
      const destino=destinos[0],n=registro.n;
      if(destino!==registro.s){registro.s.nodos=registro.s.nodos.filter(x=>x!==n);destino.nodos.push(n);registro.s=destino;}
      n.posicion=o.posicion.slice();if(o.altura_m!==undefined)n.altura_m=o.altura_m;
      for(const t of tramos.values())if(t.desde===n.id||t.hasta===n.id)ajustar(t);
    }else if(o.tipo==="ancho"){
      const t=tramos.get(o.id);exigir(t&&Number.isFinite(o.ancho_m)&&o.ancho_m>0,"Tramo o ancho inválido: "+o.id);t.ancho_m=o.ancho_m;
    }else if(o.tipo==="atajo"){
      const t=tramos.get(o.id);exigir(t,"Tramo inexistente: "+o.id);
      if(o.atajo===null){delete t.atajo;}
      else{
        const a=o.atajo;
        exigir(a&&typeof a==="object"&&!Array.isArray(a)&&Object.keys(a).length===2&&Object.hasOwn(a,"tipo")&&Object.hasOwn(a,"recompensa")&&["pasillo","plaza","rampa"].includes(a.tipo)&&Number.isFinite(a.recompensa)&&a.recompensa>=1&&a.recompensa<=3,"Atajo inválido: "+o.id);
        t.atajo={tipo:a.tipo,recompensa:a.recompensa};
      }
    }else if(o.tipo==="cruce"){
      const n=nodos.get(o.id)?.n;exigir(n&&["ninguno","semaforo","cebra","prioridad"].includes(o.cruce),"Nodo o cruce inválido: "+o.id);n.cruce=o.cruce;
    }else throw new Error("Operación desconocida: "+o.tipo);
  }
  return sectores;
}

function caja(puntos,margen=0){
  exigir(puntos.length>0&&puntos.every(esPunto)&&Number.isFinite(margen)&&margen>=0,"Geometría inválida");
  const b=[Infinity,Infinity,-Infinity,-Infinity];
  for(const p of puntos){b[0]=Math.min(b[0],p[0]-margen);b[1]=Math.min(b[1],p[1]-margen);b[2]=Math.max(b[2],p[0]+margen);b[3]=Math.max(b[3],p[1]+margen);}
  return b;
}

function construirIndice(sectores){
  exigir(Array.isArray(sectores)&&sectores.length>0,"Mundo vacío");
  const ids=new Set(),tam=sectores[0].tamano_m,base=sectores[0].origen,grid=new Map(),nodos=new Map();
  exigir(Number.isFinite(tam)&&tam>=250&&tam<=500&&esPunto(base),"Cuadrícula inválida");
  for(const s of sectores){
    exigir(typeof s.id==="string"&&/^[A-Za-z0-9_-]+$/.test(s.id)&&!ids.has(s.id),"ID de sector inseguro o duplicado");
    exigir(s.tamano_m===tam&&esPunto(s.origen),"Tamaño de cuadrícula inconsistente");
    const g=s.origen.map((v,i)=>(v-base[i])/tam);
    exigir(g.every(Number.isInteger),"Origen no alineado: "+s.id);
    const key=g.join(",");exigir(!grid.has(key),"Sectores superpuestos");
    grid.set(key,{id:s.id,url:s.id+".json",x:s.origen[0]+tam/2,z:s.origen[1]+tam/2,dependencias:new Set()});ids.add(s.id);
    for(const n of s.nodos){exigir(!nodos.has(n.id),"Nodo duplicado");nodos.set(n.id,s.id);}
  }
  function registrar(b,propietario,extras=[]){
    for(const v of grid.values()){
      if(b[2]<v.x-tam/2||b[0]>v.x+tam/2||b[3]<v.z-tam/2||b[1]>v.z+tam/2)continue;
      for(const id of [propietario,...extras])if(id!==v.id)v.dependencias.add(id);
    }
  }
  for(const s of sectores){
    for(const t of s.tramos){
      const a=nodos.get(t.desde),b=nodos.get(t.hasta);exigir(a&&b,"Extremo ausente: "+t.id);
      exigir(Number.isFinite(t.ancho_m)&&t.ancho_m>0,"Ancho inválido");
      registrar(caja(t.puntos,t.ancho_m/2),s.id,[a,b]);
      // El sector propietario también necesita resolver los dos nodos.
      const v=grid.get(s.origen.map((x,i)=>(x-base[i])/tam).join(","));
      for(const id of [a,b])if(id!==s.id)v.dependencias.add(id);
    }
    for(const o of s.objetos)registrar(caja(o.huella),s.id);
  }
  return {version:1,tamano_m:tam,sectores:[...grid.values()].sort((a,b)=>a.id.localeCompare(b.id)).map(s=>({...s,dependencias:[...s.dependencias].sort()}))};
}

export { editar, construirIndice };
