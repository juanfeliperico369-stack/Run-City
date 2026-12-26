/* Run City · los idiomas (25‑dic‑2026): que cada diccionario esté al día con sus textos, que ninguno pierda un número y que las
   temporadas (lo que cuenta la historia nueva) se lean en todos, aunque sea en inglés. node pruebas/idiomas.mjs */
import fs from 'node:fs';
import { IDIOMAS, cargarDiccionario, elegirIdioma } from '../juego/src/idioma.js';
const R = new URL('..', import.meta.url), leer = f => JSON.parse(fs.readFileSync(new URL(f, R), 'utf8'));
let mal = 0; const ok = (c, t) => { if (!c) { mal++; console.log('✗', t); } };
const T = leer('contenido/run-city/temporadas.json'), V = leer('contenido/run-city/vestuario-temporadas.json').items, en = leer('contenido/idiomas/en.json'), pide = [];
for (const t of T.temporadas) pide.push(t.nombre, t.titulo, t.entrada, t.reto, t.cierre);
for (const e of T.ediciones) pide.push(e.nombre); for (const v of V) pide.push(v.nombre, v.causa);
/* (25‑dic) y lo que se lee en la Historia y en la calle: las 112 páginas, los logros, la agenda de los mentores, el álbum, las pistas y los vecinos */
const C = f => leer(`contenido/run-city/${f}.json`), hondo = (x, claves, k = '') => { if (typeof x === 'string') { if (claves.includes(k)) pide.push(x); } else if (Array.isArray(x)) for (const y of x) hondo(y, claves, k); else if (x) for (const [j, y] of Object.entries(x)) hondo(y, claves, j); };
hondo(C('paginas').paginas, ['titulo', 'texto']); hondo(C('logros-estrellas'), ['frase_editorial']); hondo(C('album-valle'), ['dato']); hondo(C('pistas-senor-lugares'), ['texto']);
for (const f of ['agenda-mentores-orbe', 'agenda-mentores-valle']) hondo(C(f), ['titulo', 'objetivo', 'saludo', 'inicio', 'victoria', 'reintento']);
hondo(C('personalidades-valle'), ['frases', 'oficios']); hondo(C('vida-ciudad'), ['frases', 'saludo', 'mensaje_inicio', 'mensaje_fin', 'titulo']);
/* (26‑dic) lo que arma el código por partes: el GPS del motor, la portada, los avisos y el motivo de la caída */
const gps = fs.readFileSync(new URL('motor/src/mundo/gps.js', R), 'utf8'), trozo = gps.slice(gps.indexOf('export function instruccion'), gps.indexOf('export function rutaRestante'));
for (const m of trozo.matchAll(/'([A-ZÁÉÍÓÚ][^'\\]{4,})'/g)) pide.push(m[1]);
for (const o of C('obstaculos').obstaculos || []) if (o.nombre) pide.push(o.nombre);
for (const x of pide) ok(en[x], 'falta en inglés: ' + x);
for (const id of Object.keys(IDIOMAS)) { if (id === 'es') continue; const d = leer(`contenido/idiomas/${id}.json`);
  for (const [k, v] of Object.entries(d)) { ok(v && v.trim(), id + ' vacío: ' + k); ok([...k.matchAll(/\{\d\}/g)].sort().join() === [...v.matchAll(/\{\d\}/g)].sort().join(), id + ' pierde un número: ' + k); }
  for (const k of Object.keys(en)) ok(d[k], id + ' sin traducir: ' + k);   /* (26‑dic) los once idiomas van completos */
  for (const t of T.temporadas) ok(d[t.nombre], id + ' sin el nombre de la temporada ' + t.n);
  for (const t of T.temporadas) for (const p of [t.marca, ...t.pedidos]) { cargarDiccionario(d); const n = p.texto.replace(/[\d.]+/, '{0}'); ok(d[n] || d[p.texto], id + ' sin el pedido: ' + p.texto); } }
cargarDiccionario(leer('contenido/idiomas/de.json')); { const { buscarTexto: b } = await import('../juego/src/idioma.js');
  for (const [k, v] of [['Orbe libre · el valle espera', 'Freies Orbe · das Tal wartet'], ['🚌 Volver a Orbe', '🚌 Zurück nach Orbe'], ['En 120 m, gira a la derecha', 'In 120 m rechts abbiegen'], ['te caíste: una rampa', 'du bist gestürzt: eine Rampe']]) ok(b(k) === v, 'por partes: ' + k + ' → ' + b(k)); }
ok(elegirIdioma('', ['pt-PT', 'en'], '') === 'pt' && elegirIdioma('', ['sv'], '') === 'en' && elegirIdioma('ja', ['en'], '') === 'ja' && elegirIdioma('ja', ['en'], '?idioma=ru') === 'ru', 'elegir el idioma');
console.log(mal ? `✗ idiomas: ${mal} fallas` : `✓ idiomas: ${Object.keys(IDIOMAS).length} idiomas, ${Object.keys(en).length} textos en inglés`); process.exit(mal ? 1 : 0);
