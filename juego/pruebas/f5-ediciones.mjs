#!/usr/bin/env node
/* Run City · Fase 5 (R5 y R6 de docs/PLAN-RUN-CITY.md): pruebas honestas de las ediciones derivadas
   EnCicla (ediciones/encicla/) y El Metro (ediciones/metro/) sobre el mundo único 3D del Valle de Aburrá:
   1. Portales HTML reales existen y apuntan a ../../juego/?edicion=<id>&mundo=valle.
   2. Contenido JSON completo: 11 encargos/oficios en EnCicla (E-01..E-11), 8 capítulos en El Metro (T-01..T-08),
      cero nombres de IA y 100 % de dialogos_ids existentes en su guion.json.
   3. Moneda única estricta (Hojas en EnCicla, Créditos en El Metro), aislamiento de guardado, activación con
      diálogos reales de Gómez/Rosalba, premio exacto al completar y cero repetición tras recargar. */
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { EDICIONES, detectarEdicion, EdicionDerivada } from '../src/edicion.js';
import * as G from '../src/guardado.js';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const leer = rel => JSON.parse(fs.readFileSync(path.join(RAIZ, rel), 'utf8'));
const PROHIBIDOS_IA = [/\bclaude\b/i, /\bgemini\b/i, /\bcodex\b/i, /\bantigravity\b/i, /\bopenai\b/i, /\banthropic\b/i, /\bchatgpt\b/i];

/* 1. Portales y detección */
assert.equal(detectarEdicion('?mundo=valle', null), null, 'Run City normal no activa edición derivada');
assert.equal(detectarEdicion('?edicion=encicla', null)?.id, 'encicla');
assert.equal(detectarEdicion('?edicion=metro', null)?.id, 'metro');

for (const id of ['encicla', 'metro']) {
  const html = fs.readFileSync(path.join(RAIZ, 'ediciones', id, 'index.html'), 'utf8');
  assert.ok(html.includes(`../../juego/?edicion=${id}&mundo=valle`), `portal ediciones/${id}/index.html enlaza a la edición`);
  for (const rx of PROHIBIDOS_IA) assert.ok(!rx.test(html), `Nombre de IA en portal ${id}: ${rx}`);
}

/* 2. Integridad de contenido JSON y lógica de cada edición derivada */
const pruebas = [
  { id: 'encicla', moneda: 'hojas', nMisiones: 11, guia: 'Gómez', fId: 'identidad-y-hud-encicla.json', fMis: 'misiones-encicla.json' },
  { id: 'metro', moneda: 'creditos', nMisiones: 8, guia: 'Rosalba', fId: 'identidad-y-hud-metro.json', fMis: 'misiones-metro.json' }
];

for (const t of pruebas) {
  const identidad = leer(`contenido/${t.id}/${t.fId}`);
  const misionesDoc = leer(`contenido/${t.id}/${t.fMis}`);
  const guion = leer(`contenido/${t.id}/guion.json`);
  const txt = JSON.stringify({ identidad, misionesDoc, guion });
  for (const rx of PROHIBIDOS_IA) assert.ok(!rx.test(txt), `Nombre de IA en contenido/${t.id}: ${rx}`);

  assert.equal(identidad.moneda_unica, t.moneda, `${t.id} declara moneda única ${t.moneda}`);
  assert.equal(misionesDoc.moneda_unica, t.moneda, `misiones de ${t.id} usan solo ${t.moneda}`);
  assert.equal(misionesDoc.misiones.length, t.nMisiones, `${t.id} trae ${t.nMisiones} misiones`);

  const idsGuion = new Set(guion.map(l => l.id));
  for (const m of misionesDoc.misiones) {
    assert.ok(m.recompensas && Object.keys(m.recompensas).length === 1 && t.moneda in m.recompensas, `${m.id} premia solo ${t.moneda}`);
    for (const dId of m.dialogos_ids || []) assert.ok(idsGuion.has(dId), `falta diálogo ${dId} en contenido/${t.id}/guion.json`);
  }

  /* 3. Progresión y moneda única en EdicionDerivada */
  const guardado = G.cargar({ getItem: () => null, setItem: () => {} });
  const dialogos = [], avisos = [], metas = [];
  const hud = { hablar: ls => dialogos.push(...ls), avisar: a => avisos.push(a), mision: m => metas.push(m) };
  const ed = new EdicionDerivada({ datos: { cfg: EDICIONES[t.id], identidad, misiones: misionesDoc.misiones, guion }, guardado, hud, doc: null });

  ed.alEntrar();
  assert.ok(dialogos.length >= 2, `${t.id} reproduce bienvenida de ${t.guia}`);
  assert.ok(dialogos[0].personaje.includes(t.guia), `primer diálogo de ${t.id} lo dice ${t.guia}`);
  assert.equal(ed.estado().moneda, t.moneda);

  const primera = misionesDoc.misiones[0];
  const premio1 = primera.recompensas[t.moneda];
  const otraMoneda = t.moneda === 'hojas' ? 'creditos' : 'hojas';
  assert.equal(ed.completar(primera.id), true);
  assert.equal(guardado[t.moneda], premio1, `${t.id} suma ${premio1} ${t.moneda}`);
  assert.equal(guardado[otraMoneda], 0, `${t.id} nunca suma la otra moneda`);
  assert.equal(guardado.paginas, 0, `${t.id} nunca suma Páginas de Run City`);
  assert.equal(ed.completar(primera.id), false, 'una misión completada no se premia dos veces');
  assert.equal(ed.estado().activa, misionesDoc.misiones[1].id, 'avanza automáticamente a la siguiente misión');

  /* Persistencia al recargar */
  const dialogos2 = [];
  const ed2 = new EdicionDerivada({ datos: { cfg: EDICIONES[t.id], identidad, misiones: misionesDoc.misiones, guion }, guardado, hud: { hablar: ls => dialogos2.push(...ls), avisar: () => {}, mision: () => {} }, doc: null });
  ed2.alEntrar();
  assert.equal(dialogos2.length, 0, 'la bienvenida no se repite tras recargar');
  assert.equal(ed2.estado().hechas, 1);
  assert.equal(ed2.estado().saldo, premio1);
}

console.log('✓ Fase 5 (Ediciones derivadas EnCicla y El Metro): 11 oficios EnCicla (Hojas · Gómez), 8 capítulos El Metro (Créditos · Rosalba), moneda única y portales listos');
