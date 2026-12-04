#!/usr/bin/env node
/* Run City · prueba rápida (sin navegador) de la Vitrina de logros y estrellas (contenido/run-city/logros-estrellas.json + juego/src/logros.js):
   1. Catálogo limpio: 26 logros válidos, estrellas > 0, título de aviso ≤ 36 caracteres, cero marcas ajenas y cero nombres de IA.
   2. Evaluación honesta del guardado: vacío (0/26), parcial con identificadores dinámicos históricos (perdida-N, racha-record-N)
      y cierre total de páginas perdidas (perdidas-todas).
   3. Búsqueda de ficha para avisos ★ +N · título (exacto y por patrón). */
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { fichaLogro, logroDesbloqueado, resumenLogros } from '../src/logros.js';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const cat = JSON.parse(fs.readFileSync(path.join(RAIZ, 'contenido/run-city/logros-estrellas.json'), 'utf8'));

/* 1. Catálogo limpio */
assert.equal(cat.logros.length, 26, '26 logros de prestigio en logros-estrellas.json');
const PROHIBIDOS = [/\bencicla\b/i, /\bmetro de medell[ií]n\b/i, /\bcoltejer\b/i, /\bbancolombia\b/i, /\bclaude\b/i, /\bgemini\b/i, /\bcodex\b/i, /\bantigravity\b/i, /\bopenai\b/i, /\banthropic\b/i, /\bchatgpt\b/i];
const raw = JSON.stringify(cat);
for (const rx of PROHIBIDOS) assert.ok(!rx.test(raw), `texto prohibido en logros-estrellas.json: ${rx}`);
const ids = new Set();
for (const l of cat.logros) {
  assert.ok(l.id && !ids.has(l.id), `id único válido: ${l.id}`);
  ids.add(l.id);
  assert.ok(Number(l.estrellas) >= 1 && Number(l.estrellas) <= 5, `estrellas válidas en ${l.id}`);
  assert.ok(l.nombre && l.descripcion && l.titulo_aviso, `campos completos en ${l.id}`);
  assert.ok(l.titulo_aviso.length <= (cat.longitud_max_aviso_caracteres || 36), `aviso conciso en ${l.id}`);
}

/* 2. Evaluación del guardado: vacío, parcial con IDs dinámicos y cierre de páginas perdidas */
{
  const vacio = resumenLogros(cat, { logros: [], perdidas: [], estrellas: 0 });
  assert.equal(vacio.total, 26);
  assert.equal(vacio.desbloqueados, 0);
  assert.equal(vacio.estrellas, 0);

  const parcial = resumenLogros(cat, {
    logros: ['mision-1', 'perdida-4', 'racha-record-320', 'palomas-plaza', 'postal-fotografo-emsay', 'noche-faroles'],
    perdidas: [4],
    estrellas: 9
  });
  assert.equal(parcial.desbloqueados, 6, 'reconoce exactos y patrones perdida-N / racha-record-N');
  assert.equal(parcial.estrellas, 9);
  for (const id of ['mision-1', 'perdida-patron', 'racha-record', 'palomas-plaza', 'postal-fotografo-emsay', 'noche-faroles']) {
    assert.equal(parcial.items.find(x => x.id === id)?.hecho, true, `${id} marcado como desbloqueado`);
  }
  assert.equal(parcial.items.find(x => x.id === 'perdidas-todas')?.hecho, false, 'perdidas-todas sigue bloqueado con 1/12');

  const todas = { logros: [], perdidas: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], estrellas: 15 };
  assert.equal(logroDesbloqueado(cat.logros.find(x => x.id === 'perdidas-todas'), todas), true, 'perdidas-todas se activa con 12 páginas');
}

/* 3. Búsqueda de ficha para avisos ★ */
{
  assert.equal(fichaLogro(cat, 'postal-fotografo-emsay')?.titulo_aviso, 'Foto de portada en Modo Postal');
  assert.equal(fichaLogro(cat, 'palomas-plaza')?.titulo_aviso, 'Alas en la Plaza de la Rotativa');
  assert.equal(fichaLogro(cat, 'perdida-7')?.id, 'perdida-patron');
  assert.equal(fichaLogro(cat, 'racha-record-999')?.id, 'racha-record');
  assert.equal(fichaLogro(cat, 'inexistente'), null);
}

console.log('✓ vitrina de logros y estrellas (26 logros, patrones dinámicos y avisos ★) en verde');
