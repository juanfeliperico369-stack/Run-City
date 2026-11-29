import assert from 'node:assert/strict';
import fs from 'node:fs';
const root=new URL('../',import.meta.url),json=p=>JSON.parse(fs.readFileSync(new URL(p,root),'utf8'));
const idx=json('mundo/orbe/ciudad/indice.json'),p=json('docs/arte/bolsillo/paletas.json'),a=json('docs/arte/fachadas/atlas.json');
assert.deepEqual(p.barrios.map(b=>b.id).sort(),idx.barrios.map(b=>b.id).sort());
assert.deepEqual(a.barrios.map(b=>b.id).sort(),idx.barrios.map(b=>b.id).sort());
for(const b of p.barrios){assert.equal(b.zona,idx.barrios.find(i=>i.id===b.id).zona);assert.ok(b.colores.length>=8&&b.colores.length<=16);assert.equal(new Set(b.colores).size,b.colores.length);assert.ok(b.colores.every(c=>/^#[0-9A-F]{6}$/.test(c)));for(const c of Object.values(b.roles))assert.ok(b.colores.includes(c.toUpperCase()));assert.equal(b.roles.recogida,'#2E5EAA');assert.equal(b.roles.entrega,'#FFB703');assert.equal(b.roles.buzon,'#2A9D8F');}
for(const b of a.barrios)assert.ok(Object.hasOwn(a.tiles,b.material));
for(const tile of Object.values(a.tiles)){const [x,y,w,h]=tile.rect,[ix,iy,iw,ih]=tile.interior;assert.ok(x>=0&&y>=0&&x+w<=128&&y+h<=128&&ix>=x+4&&iy>=y+4&&ix+iw<=x+w-4&&iy+ih<=y+h-4);}
const svg=fs.readFileSync(new URL('docs/arte/fachadas/atlas-fachadas.svg',root),'utf8');assert.ok(svg.includes('viewBox="0 0 128 128"')&&!/<(image|text|script)\b/.test(svg));
console.log('✓ E-P11/E-P14: '+p.barrios.length+' barrios, '+Object.keys(a.tiles).length+' materiales, paletas de 8–16 colores');
