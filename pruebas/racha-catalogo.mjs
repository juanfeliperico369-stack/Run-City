import assert from 'node:assert/strict';
import fs from 'node:fs';
const leer = p => fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const guion = JSON.parse(leer('contenido/run-city/guion.json'));
assert.equal(new Set(guion.map(x=>x.id)).size, guion.length);
for (const id of ['racha_01','racha_02','racha_03','racha_04','racha_05']) {
  const x = guion.find(g=>g.id===id);
  assert.ok(x && x.personaje && x.texto && x.escena, id);
}
for (const id of ['iman','brisa','tiempo','escudo','goma']) {
  const svg = leer('docs/arte/racha/'+id+'.svg');
  assert.match(svg, /viewBox="0 0 48 48"/);
  assert.doesNotMatch(svg, /<(?:script|image|text|foreignObject)\b|\bhref\s*=/i);
}
console.log('✓ catálogo de racha: cinco diálogos y cinco fuentes vectoriales');
