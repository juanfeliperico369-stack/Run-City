import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const dir=path.dirname(fileURLToPath(import.meta.url)),root=path.join(dir,'ciudad');
const leer=n=>JSON.parse(fs.readFileSync(path.join(root,n),'utf8')),i=leer('indice.json'),r=leer('resumen.json');
const tramos=new Map(),nodos=new Set(),objetos=new Map(),hitos=new Map(),agua=new Map(),barrios={},tipos={},red={},vias={};let bytes=0,max=0;
for(const s of i.sectores){const d=leer(s.url),sz=fs.statSync(path.join(root,s.url)).size;bytes+=sz;max=Math.max(max,sz);
 for(const n of d.nodos)nodos.add(n.id);for(const t of d.tramos)tramos.set(t.id,t);for(const o of d.objetos)objetos.set(o.id,o);for(const h of d.hitos)hitos.set(h.id,h);for(const a of d.agua||[])agua.set(a.id,a);
}
for(const b of i.barrios)barrios[b.nombre]=(barrios[b.nombre]||0)+1;
for(const o of objetos.values()){const uso=o.uso||'sin-uso';tipos[uso]=(tipos[uso]||0)+1;}
assert.equal(Object.values(tipos).reduce((a,b)=>a+b,0),objetos.size);
for(const t of tramos.values()){const L=t.puntos.slice(1).reduce((n,p,k)=>n+Math.hypot(p[0]-t.puntos[k][0],p[1]-t.puntos[k][1]),0);const a=red[t.red]??={tramos:0,m:0};a.tramos++;a.m+=L;const k=t.nombre||'(sin nombre)';vias[k]=(vias[k]||0)+L;}
assert.equal(i.sectores.length,94);assert.ok(r.tierra_seca_m2>=15e6&&max<=200000);assert.ok(nodos.size>=1000&&objetos.size>=2500);
const out={limites:i.limites,tierra_seca_m2:r.tierra_seca_m2,sectores:i.sectores.length,barrios_registros:i.barrios.length,nombres_barrios:Object.keys(barrios).length,barrios,nodos:nodos.size,objetos:objetos.size,tipos,hitos:hitos.size,agua:agua.size,red,bytes,max,playas:r.playas,corredores:r.corredores,vias_mas_largas:Object.entries(vias).sort((a,b)=>b[1]-a[1]).slice(0,20).map(([n,m])=>[n,Math.round(m)])};
console.log('INVENTARIO-ORBE-II '+JSON.stringify(out));if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(out,null,2)+'\n',{flag:'wx'});
