import assert from 'node:assert/strict';
import fs from 'node:fs';
const leer=n=>JSON.parse(fs.readFileSync(new URL('../../contenido/run-city/'+n+'.json',import.meta.url),'utf8'));
const catalogo=leer('misiones-prologo'),runtime=leer('prologo'),guion=leer('guion'),pistas=leer('pistas-senor-lugares');
const ids=new Set(guion.map(l=>l.id));assert.equal(ids.size,guion.length);
const pi=new Set(pistas.pistas.map(p=>p.id));assert.equal(pi.size,7);
const orbe=catalogo.misiones.filter(m=>m.region==='orbe');assert.equal(orbe.length,5);
for(const [i,m] of orbe.entries()){
 const r=runtime.misiones[i];assert.equal(m.id,r.id);assert.deepEqual(m.recompensas,r.premio);assert.deepEqual(Object.keys(m.recompensas),['paginas']);
 for(const id of m.dialogos_ids)assert.ok(ids.has(id),id);
 assert.ok(pi.has(m.desbloquea_pista));assert.ok(!/pintados? en el asfalto/i.test(m.objetivo));
}
for(const l of guion.filter(l=>/^orbe_\d+$/.test(l.id)))assert.ok(!/hojas y créditos extra|franjas de color pintadas en el asfalto|hojas verdes dibujan/i.test(l.texto),l.id);
assert.ok(pistas.pistas.find(p=>p.id==='orbe_pista_02').objeto_3d.includes('vertical'));
console.log('OK G-6: cinco misiones y premios reales '+orbe.map(m=>m.recompensas.paginas).join('/')+', 7 pistas, '+ids.size+' líneas únicas, referencias y semáforos');
