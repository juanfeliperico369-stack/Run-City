import assert from 'node:assert/strict';import fs from 'node:fs';import {HITOS_VALLE,marcoHito,rumboNorte} from '../../comun/modelos/hitos-valle.js';
const limites={coltejer:[52,45,175,1500],inteligente_rio:[100,134,56.4,2300],estadio_atanasio:[197,213,44,2300]};
for(const [id,[w,d,h,max]] of Object.entries(limites)){
 const stats=[];
 for(const lod of [0,1]){
  const g=HITOS_VALLE[id](w,d,{lod}).geometria(),bb=g.boundingBox,tri=g.attributes.position.count/3;
  assert.ok(Math.abs(bb.min.y)<.001&&Math.abs(bb.max.y-h)<1.5,id+' escala '+bb.max.y);assert.ok(bb.max.x-bb.min.x<=w+1&&bb.max.z-bb.min.z<=d+1,id+' huella');
  assert.ok(tri<max,id+' presupuesto '+tri);assert.ok(g.attributes.position.array.every(Number.isFinite));assert.ok(g.attributes.emisivo.array.some(x=>x>0));stats.push(tri);g.dispose();
 }
 assert.ok(stats[1]<stats[0],id+' LOD no reduce');console.log(id,stats);
}
const s=JSON.parse(fs.readFileSync(new URL('../../mundo/valle/ciudad/V59_103.json',import.meta.url),'utf8')),h=s.hitos.find(x=>x.id==='torre_aguja'),os=s.objetos.filter(o=>o.modelo_hito==='coltejer');
assert.equal(os.length,1);const o=os[0];assert.deepEqual(h.huella,o.huella);assert.equal(h.nombre,'Edificio Coltejer');assert.equal(o.altura_m,175);assert.equal(o.pisos,36);
const f=marcoHito(o.huella);assert.ok(f.ancho>0&&f.fondo>0&&Number.isFinite(f.rumbo));console.log('Coltejer único en huella OSM, marco orientado',f);

assert.ok(-Math.cos(rumboNorte(f.rumbo))>0,'cuchilla alta hacia el norte en el marco reflejado');
