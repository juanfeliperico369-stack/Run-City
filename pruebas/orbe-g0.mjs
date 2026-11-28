import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,readdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';import {join} from 'node:path';import {execFileSync} from 'node:child_process';
import {construirOrbe} from '../mundo/tuberia/generar-orbe.mjs';
import {construirIndice} from '../mundo/tuberia/editor-sectores.mjs';
const {sectores,indice}=construirOrbe();
assert.equal(sectores.length,24);assert.equal(sectores.flatMap(s=>s.nodos).length,23);
const normal=i=>i.sectores.map(s=>({...s,dependencias:[...s.dependencias].sort()})).sort((a,b)=>a.id.localeCompare(b.id));
assert.deepEqual(normal(indice),normal(construirIndice(sectores)));
const nombres=sectores.map(s=>s.id+'.json');
for(const s of sectores){assert.deepEqual(JSON.parse(readFileSync('mundo/orbe/'+s.id+'.json','utf8')),s);assert.equal(s.relieve.alturas_m.length,2601);}
assert.deepEqual(JSON.parse(readFileSync('mundo/orbe/indice.json','utf8')),indice);
const tmp=mkdtempSync(join(tmpdir(),'orbe-ci-'));
try{
 const salida=join(tmp,'publicado');
 execFileSync(process.env.PYTHON||'python3',['-B','mundo/tuberia/empaquetar.py','mundo/orbe',salida,'--exigir-relieve'],{stdio:'inherit'});
 assert.equal(readdirSync(salida).filter(n=>n.endsWith('.rcs')).length,24);
}finally{rmSync(tmp,{recursive:true,force:true});}
console.log('OK: Orbe G-0, 24 sectores versionados, índice reproducible y exportación RCS1 estricta');
