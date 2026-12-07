#!/usr/bin/env node
/* Pruebas de paraderos 3D de bus (comun/modelos/paradero-bus.js) y guiones ampliados de oficios
   (contenido/encicla/guion.json y contenido/metro/guion.json). */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { PARADEROS_BUS, paraderoAlimentador, estacionCorredor } from '../comun/modelos/paradero-bus.js';

const RAIZ = path.resolve(new URL('..', import.meta.url).pathname);
const PROHIBIDOS_IA = /\b(Claude|Gemini|ChatGPT|Codex|Antigravity|OpenAI|Anthropic|Cursor)\b/i;

function medirMalla(m) {
  const pos = m.v;
  const nrm = m.n;
  const em = m.emi;
  const geo = m.geometria();
  assert.equal(geo.getAttribute('position').count, m.triangulos * 3, 'BufferGeometry inconsistente');
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (let i = 0; i < pos.length; i += 3) {
    assert.ok(Number.isFinite(pos[i]) && Number.isFinite(pos[i + 1]) && Number.isFinite(pos[i + 2]), 'Vértice no finito');
    if (pos[i] < minX) minX = pos[i];
    if (pos[i] > maxX) maxX = pos[i];
    if (pos[i + 1] < minY) minY = pos[i + 1];
    if (pos[i + 1] > maxY) maxY = pos[i + 1];
    if (pos[i + 2] < minZ) minZ = pos[i + 2];
    if (pos[i + 2] > maxZ) maxZ = pos[i + 2];
  }
  let normalesMal = 0;
  for (let i = 0; i < nrm.length; i += 3) {
    const l = Math.hypot(nrm[i], nrm[i + 1], nrm[i + 2]);
    if (!Number.isFinite(l) || Math.abs(l - 1) > 0.05) normalesMal++;
  }
  let emisivos = 0;
  for (let i = 0; i < em.length; i++) if (em[i] > 0.2) emisivos++;
  return {
    tris: m.triangulos,
    ancho: +(maxX - minX).toFixed(2),
    alto: +(maxY - minY).toFixed(2),
    largo: +(maxZ - minZ).toFixed(2),
    minY: +minY.toFixed(3),
    normalesMal,
    emisivos
  };
}

console.log('1. Verificando geometría, escala, asiento (minY >= 0) y luces de paraderos 3D…');
assert.equal(typeof PARADEROS_BUS.paradero_alimentador, 'function');
assert.equal(typeof PARADEROS_BUS.estacion_corredor, 'function');

const p1 = medirMalla(paraderoAlimentador());
assert.ok(p1.tris >= 100 && p1.tris <= 360, `paraderoAlimentador tris fuera de rango: ${p1.tris}`);
assert.ok(p1.minY >= -0.001, `paraderoAlimentador se hunde bajo y=0: minY=${p1.minY}`);
assert.ok(p1.largo >= 6.5 && p1.largo <= 8.0, `paraderoAlimentador largo inesperado: ${p1.largo}`);
assert.ok(p1.alto >= 2.8 && p1.alto <= 3.6, `paraderoAlimentador alto inesperado: ${p1.alto}`);
assert.equal(p1.normalesMal, 0, 'Normales inválidas en paraderoAlimentador');
assert.ok(p1.emisivos > 0, 'Faltan luces nocturnas emisivas en paraderoAlimentador');
console.log(`   ✓ paradero_alimentador  ${p1.tris} tris · ${p1.ancho} × ${p1.largo} × ${p1.alto} m (minY=${p1.minY})`);

const p2 = medirMalla(estacionCorredor());
assert.ok(p2.tris >= 240 && p2.tris <= 650, `estacionCorredor tris fuera de rango: ${p2.tris}`);
assert.ok(p2.minY >= -0.001, `estacionCorredor se hunde bajo y=0: minY=${p2.minY}`);
assert.ok(p2.largo >= 13.5 && p2.largo <= 17.0, `estacionCorredor largo inesperado: ${p2.largo}`);
assert.ok(p2.alto >= 3.8 && p2.alto <= 4.6, `estacionCorredor alto inesperado: ${p2.alto}`);
assert.equal(p2.normalesMal, 0, 'Normales inválidas en estacionCorredor');
assert.ok(p2.emisivos > 0, 'Faltan luces nocturnas emisivas en estacionCorredor');
console.log(`   ✓ estacion_corredor     ${p2.tris} tris · ${p2.ancho} × ${p2.largo} × ${p2.alto} m (minY=${p2.minY})`);

console.log('2. Verificando guiones ampliados de Gómez (EnCicla) y Rosalba (El Metro)…');
const gEnc = JSON.parse(fs.readFileSync(path.join(RAIZ, 'contenido/encicla/guion.json'), 'utf8'));
const gMet = JSON.parse(fs.readFileSync(path.join(RAIZ, 'contenido/metro/guion.json'), 'utf8'));

for (const pref of ['encicla_tec_', 'encicla_bal_', 'encicla_anf_', 'encicla_mec_', 'encicla_bod_', 'encicla_sup_']) {
  const n = gEnc.filter(l => l.id.startsWith(pref)).length;
  assert.ok(n >= 3, `Faltan líneas ${pref}* en contenido/encicla/guion.json (hay ${n})`);
}
for (const pref of ['metro_bus_', 'metro_cab_']) {
  const n = gMet.filter(l => l.id.startsWith(pref)).length;
  assert.ok(n >= 4, `Faltan líneas ${pref}* en contenido/metro/guion.json (hay ${n})`);
}

// Verificar IDs únicos y cero nombres de IA
assert.equal(new Set(gEnc.map(l => l.id)).size, gEnc.length, 'IDs duplicados en contenido/encicla/guion.json');
assert.equal(new Set(gMet.map(l => l.id)).size, gMet.length, 'IDs duplicados en contenido/metro/guion.json');
assert.ok(!PROHIBIDOS_IA.test(JSON.stringify(gEnc)), 'Nombre de IA prohibido en contenido/encicla/guion.json');
assert.ok(!PROHIBIDOS_IA.test(JSON.stringify(gMet)), 'Nombre de IA prohibido en contenido/metro/guion.json');
console.log(`   ✓ Guiones validados: ${gEnc.length} líneas EnCicla (6 oficios nuevos) y ${gMet.length} líneas El Metro (buses + Metrocable)`);

console.log('OK · Paraderos 3D y guiones ampliados validados.');
