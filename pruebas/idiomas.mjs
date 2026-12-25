/* Run City · los idiomas (25‑dic‑2026): que cada diccionario esté al día con sus textos, que ninguno pierda un número y que las
   temporadas (lo que cuenta la historia nueva) se lean en todos, aunque sea en inglés. node pruebas/idiomas.mjs */
import fs from 'node:fs';
import { IDIOMAS, cargarDiccionario, elegirIdioma } from '../juego/src/idioma.js';
const R = new URL('..', import.meta.url), leer = f => JSON.parse(fs.readFileSync(new URL(f, R), 'utf8'));
let mal = 0; const ok = (c, t) => { if (!c) { mal++; console.log('✗', t); } };
const T = leer('contenido/run-city/temporadas.json'), V = leer('contenido/run-city/vestuario-temporadas.json').items, en = leer('contenido/idiomas/en.json'), pide = [];
for (const t of T.temporadas) pide.push(t.nombre, t.titulo, t.entrada, t.reto, t.cierre);
for (const e of T.ediciones) pide.push(e.nombre); for (const v of V) pide.push(v.nombre, v.causa);
for (const x of pide) ok(en[x], 'falta en inglés: ' + x);
for (const id of Object.keys(IDIOMAS)) { if (id === 'es') continue; const d = leer(`contenido/idiomas/${id}.json`);
  for (const [k, v] of Object.entries(d)) { ok(v && v.trim(), id + ' vacío: ' + k); ok([...k.matchAll(/\{\d\}/g)].sort().join() === [...v.matchAll(/\{\d\}/g)].sort().join(), id + ' pierde un número: ' + k); }
  for (const t of T.temporadas) ok(d[t.nombre], id + ' sin el nombre de la temporada ' + t.n);
  for (const t of T.temporadas) for (const p of [t.marca, ...t.pedidos]) { cargarDiccionario(d); const n = p.texto.replace(/[\d.]+/, '{0}'); ok(d[n] || d[p.texto], id + ' sin el pedido: ' + p.texto); } }
ok(elegirIdioma('', ['pt-PT', 'en'], '') === 'pt' && elegirIdioma('', ['sv'], '') === 'en' && elegirIdioma('ja', ['en'], '') === 'ja' && elegirIdioma('ja', ['en'], '?idioma=ru') === 'ru', 'elegir el idioma');
console.log(mal ? `✗ idiomas: ${mal} fallas` : `✓ idiomas: ${Object.keys(IDIOMAS).length} idiomas, ${Object.keys(en).length} textos en inglés`); process.exit(mal ? 1 : 0);
