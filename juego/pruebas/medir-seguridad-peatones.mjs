import { seguro } from '../src/cine.js';
const objetos=Array.from({length:20},(_,i)=>({caja:[i*6,0,i*6+4,4]}));
const m={datos:new Map([['s',{}]]),idSector:()=> 's',rejObs:{},sueloEn:()=>({tipo:'anden'}),*_cerca(){for(const o of objetos)yield o},cajasCerca(x,z,r){return [...this._cerca(this.rejObs,x,z,r)].map(o=>({minX:o.caja[0],maxX:o.caja[2],minZ:-o.caja[3],maxZ:-o.caja[1]}))}};
const viejo=(x,z)=>{if(!m.datos.has(m.idSector(x,z)))return false;if(m.enRecintoAeropuerto&&m.enRecintoAeropuerto(x,z))return false;if(!['pasto','tierra','anden','arena'].includes(m.sueloEn(x,z).tipo))return false;return !m.cajasCerca(x,z,2).some(b=>x>b.minX-.35&&x<b.maxX+.35&&-z>b.minZ-.35&&-z<b.maxZ+.35);};
const puntos=Array.from({length:1000},(_,i)=>[(i*31%150)-10,(i*13%20)-5]);
function medir(f){let iguales=0,t=performance.now();for(let k=0;k<60;k++)for(const [x,z] of puntos)iguales+=f(x,z);return {ms:+(performance.now()-t).toFixed(1),seguros:iguales};}
for(let i=0;i<2;i++){medir(viejo);medir((x,z)=>seguro(m,x,z));}const antes=medir(viejo),despues=medir((x,z)=>seguro(m,x,z));console.log(JSON.stringify({consultas:60000,obstaculos_por_consulta:20,antes,despues}));
