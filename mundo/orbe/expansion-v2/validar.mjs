import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const load=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'));
const d=load('./territorio.json'),old=load('../ciudad/indice.json');
const area=p=>Math.abs(p.reduce((s,v,i)=>{const w=p[(i+1)%p.length];return s+v[0]*w[1]-w[0]*v[1]},0))/2;
const inside=(p,poly)=>{let b=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],c=poly[j];if((a[1]>p[1])!==(c[1]>p[1])&&p[0]<(c[0]-a[0])*(p[1]-a[1])/(c[1]-a[1])+a[0])b=!b;}return b};
assert.equal(area(d.costa),d.superficie_contorno_m2);
assert.ok(d.superficie_contorno_m2-d.agua_interior_max_m2>=d.minimo_tierra_seca_m2);
assert.equal(d.sectores.length,99);assert.equal(new Set(d.sectores.map(s=>s.id)).size,99);
assert.equal(new Set(d.sectores.map(s=>s.origen.join(','))).size,99);
assert.ok(Math.abs(d.sectores.reduce((s,v)=>s+v.tierra_contorno_m2,0)-d.superficie_contorno_m2)<100);
assert.ok(d.sectores.every(s=>s.tierra_contorno_m2>=0&&s.tierra_contorno_m2<=250000&&s.origen[0]===s.columna*500&&s.origen[1]===s.fila*500));
assert.deepEqual(d.legado.inicio,old.inicio.posicion);
assert.deepEqual(d.legado.sectores.slice().sort(),old.sectores.map(s=>s.id).sort());
assert.deepEqual(d.legado.barrios.slice().sort(),old.barrios.map(s=>s.id).sort());
assert.ok(d.hitos.every(h=>inside(h.posicion,d.costa)));
for(const c of d.caminos){
 if(c.origen_nodo){const s=load('../ciudad/'+c.origen_sector+'.json');assert.deepEqual(s.nodos.find(n=>n.id===c.origen_nodo)?.posicion,c.puntos[0]);}
 for(let i=1;i<c.puntos.length;i++){const a=c.puntos[i-1],b=c.puntos[i],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/10);for(let j=0;j<=n;j++)assert.ok(inside(a.map((v,k)=>v+(b[k]-v)*j/n),d.costa),c.id+' fuera de costa');}
}
console.log('ORBE-II',JSON.stringify({contorno_m2:d.superficie_contorno_m2,limites:d.limites,sectores:d.sectores.length,propuestos:d.sectores.filter(s=>s.estado==='propuesto').length,mar:d.sectores.filter(s=>s.estado==='mar').length,hitos:d.hitos.length,corredores:d.caminos.map(c=>[c.id,c.longitud_m])}));
