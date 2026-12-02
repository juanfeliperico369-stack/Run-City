/* Registros espaciales por propietario. Los consumidores conservan sus Map de celdas;
   desmontar una malla desmonta también sus registros físicos y visuales. */
export class RegistroSectorial {
  constructor(celda=40){if(!Number.isFinite(celda)||celda<=0)throw RangeError('Celda inválida');this.celda=celda;this.porSector=new Map();}
  agregar(id,rej,obj,x0,z0,x1,z1){
    if(typeof id!=='string'||!id||!(rej instanceof Map)||![x0,z0,x1,z1].every(Number.isFinite)||x1<x0||z1<z0)throw RangeError('Registro sectorial inválido');
    let rs=this.porSector.get(id);if(!rs)this.porSector.set(id,rs=new Map());
    let celdas=rs.get(rej);if(!celdas)rs.set(rej,celdas=new Map());
    for(let i=Math.floor(x0/this.celda);i<=Math.floor(x1/this.celda);i++)for(let j=Math.floor(z0/this.celda);j<=Math.floor(z1/this.celda);j++){
      const k=i*100000+j;let l=rej.get(k);if(!l)rej.set(k,l=[]);let propios=celdas.get(k);if(!propios)celdas.set(k,propios=new Set());
      if(!propios.has(obj)){propios.add(obj);l.push(obj);}
    }
  }
  borrar(id){
    const rs=this.porSector.get(id);if(!rs)return false;
    for(const [rej,celdas] of rs)for(const [k,propios] of celdas){
      const l=(rej.get(k)||[]).filter(o=>!propios.has(o));if(l.length)rej.set(k,l);else rej.delete(k);
    }
    this.porSector.delete(id);return true;
  }
}
export function dependenciasDirectas(catalogo,ids){
 const out=new Set();for(const id of ids){const s=catalogo.get(id);if(!s)throw Error('Sector desconocido: '+id);out.add(id);for(const d of s.dependencias||[]){if(!catalogo.has(d))throw Error('Dependencia desconocida: '+d);out.add(d);}}
 return [...out];
}
export function nodosDisponibles(s,nodos){return !!s&&s.tramos.every(t=>nodos.has(t.desde)&&nodos.has(t.hasta));}
