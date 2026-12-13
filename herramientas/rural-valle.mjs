#!/usr/bin/env node
/* Run City · las veredas del valle (A4, 13‑dic‑2026: la ciudad desde los cerros).
   El craqueo (mundo/tuberia/valle/craquear.py, barrios_y_parques) trae los barrios oficiales del Motor del Valle todos como urbanos
   (rural: false); solo «la zona rural» de cada municipio y el aeropuerto salen rurales. Pero muchos de esos «barrios» son veredas:
   La Veta, El Noral, Juan Cojo, Piedras Blancas, Las Palmas, Altavista… El juego pinta el suelo de lo urbano con el piso de la
   ciudad (mundo.js, _colorSuelo), y desde los cerros esas veredas se veían como manchas beige redondas sobre el monte, en el
   juego, en las teselas de lo lejano y en el mosaico.
   Aquí se mide cada barrio en sus sectores, como lo ve el juego (cada punto es del primer barrio del índice que lo contiene, los
   chicos primero, como barrioEn):
   - su área (la del polígono);
   - lo que cubren sus edificios de verdad: las huellas reales cuyo centro cae en él (no las del relleno de manzanas,
     altura_fuente «relleno», que se inventan donde el craqueo vio una manzana);
   - sus calles: los kilómetros de vía (red vial) cuyo punto medio cae en él.
   Un barrio es vereda si mide al menos AREA_MIN, sus edificios cubren menos de COBERTURA_MAX de su suelo y tiene menos de VIAS_MAX
   km de calle por km². Medido el 13‑dic: las zonas rurales del craqueo cubren del 1,6 al 5,8 % y tienen de 2,4 a 4,7 km/km²; los
   barrios de ciudad, del 9 al 42 % y más de 9 km/km² (Niquía 21,8 % y 13,4; Laureles 33,7 % y 28). La calle hace falta para no
   tomar por vereda un barrio de ciudad al que le faltan huellas en los datos (de Jesús: 3,9 % y 9,8 km/km²).
   La vereda queda rural: su suelo es el de su vegetación, con más árboles y sin la utilería de las calles de la ciudad
   (mundo.js). Sus casas y sus vías no cambian.
   Solo cambia "rural":false por "rural":true en el índice (mundo/valle/ciudad/indice.json), en el texto, sin reescribir lo demás;
   nunca vuelve urbano un barrio rural. Sale igual cada vez.
   En la tubería del valle va después de craquear.py (y de lo que cambie edificios o vías) y antes de lejos-valle.mjs, que
   fotografía el suelo. Si se craquea otra vez, se corre otra vez.
   Uso: node herramientas/rural-valle.mjs [--dir mundo/valle/ciudad] [--comprobar]
        --comprobar: no escribe; falla si alguna vereda sigue urbana (la CI, con juego/pruebas/veredas.mjs). */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { decodificar } from '../comun/sector-formato.js';

export const AREA_MIN = 100000, COBERTURA_MAX = 0.06, VIAS_MAX = 8;
const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const areaDe = p => { let a = 0; for (let k = 0; k < p.length; k++) { const [x0, z0] = p[k], [x1, z1] = p[(k + 1) % p.length]; a += x0 * z1 - x1 * z0; } return Math.abs(a) / 2; };
const dentro = (x, z, p) => { let d = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, zi] = p[i], [xj, zj] = p[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) d = !d; } return d; };

/* lo que mide cada barrio: [{ k, id, nombre, rural, area, cobertura, vias }] en el orden del índice */
export function medir(dir) {
  const ind = JSON.parse(fs.readFileSync(path.join(dir, 'indice.json'), 'utf8'));
  const B = ind.barrios.map((b, k) => {
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (const [x, z] of b.poligono) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    return { k, b, caja: [x0, z0, x1, z1], area: areaDe(b.poligono), real: 0, vias: 0 };
  });
  /* una rejilla de 250 m con los barrios de cada celda, en el orden del índice (el primero que contiene el punto) */
  const celdas = new Map(), clave = (i, j) => i * 1048576 + j;
  for (const e of B) for (let i = Math.floor(e.caja[0] / 250); i <= Math.floor(e.caja[2] / 250); i++) for (let j = Math.floor(e.caja[1] / 250); j <= Math.floor(e.caja[3] / 250); j++) {
    const c = clave(i, j); if (!celdas.has(c)) celdas.set(c, []); celdas.get(c).push(e);
  }
  const barrioDe = (x, z) => {
    for (const e of celdas.get(clave(Math.floor(x / 250), Math.floor(z / 250))) || []) {
      const c = e.caja; if (x >= c[0] && x <= c[2] && z >= c[1] && z <= c[3] && dentro(x, z, e.b.poligono)) return e;
    }
    return null;
  };
  for (const { id } of ind.sectores) {
    const f = path.join(dir, id + '.json'); if (!fs.existsSync(f)) continue;
    const s = decodificar(JSON.parse(fs.readFileSync(f, 'utf8')));
    for (const o of s.objetos || []) {
      if (!o.huella || o.huella.length < 3 || o.altura_fuente === 'relleno') continue;
      let cx = 0, cz = 0; for (const [x, z] of o.huella) { cx += x; cz += z; }
      const e = barrioDe(cx / o.huella.length, cz / o.huella.length); if (e) e.real += areaDe(o.huella);
    }
    for (const t of s.tramos || []) {
      if (t.red !== 'vial' || !t.puntos || t.puntos.length < 2) continue;
      const m = t.puntos[Math.floor(t.puntos.length / 2)], e = barrioDe(m[0], m[1]); if (!e) continue;
      for (let k = 1; k < t.puntos.length; k++) e.vias += Math.hypot(t.puntos[k][0] - t.puntos[k - 1][0], t.puntos[k][1] - t.puntos[k - 1][1]);
    }
  }
  return B.map(e => ({ k: e.k, id: e.b.id, nombre: e.b.nombre, rural: !!e.b.rural, area: e.area, cobertura: e.area ? e.real / e.area : 0, vias: e.area ? (e.vias / 1000) / (e.area / 1e6) : 0 }));
}

export const esVereda = m => m.area >= AREA_MIN && m.cobertura < COBERTURA_MAX && m.vias < VIAS_MAX;

/* el texto del índice con "rural":true en los barrios de la lista (posiciones en el índice); cada barrio empieza por {"id":"b_ */
export function marcar(texto, posiciones) {
  const inicio = texto.indexOf('"barrios":['); if (inicio < 0) throw new Error('el índice no tiene barrios');
  const quiero = new Set(posiciones), partes = []; let desde = 0, k = -1, i = inicio;
  while ((i = texto.indexOf('{"id":"b_', i + 1)) >= 0) {
    k++;
    if (!quiero.has(k)) continue;
    const fin = texto.indexOf('"poligono":', i), r = texto.indexOf('"rural":false', i);
    if (r < 0 || fin < 0 || r > fin) throw new Error('el barrio ' + k + ' no trae "rural":false antes de su polígono');
    partes.push(texto.slice(desde, r), '"rural":true'); desde = r + '"rural":false'.length;
  }
  partes.push(texto.slice(desde));
  return partes.join('');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), opcion = n => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
  const dir = path.resolve(raiz, opcion('--dir') || 'mundo/valle/ciudad'), comprobar = args.includes('--comprobar');
  const M = medir(dir), nuevas = M.filter(m => !m.rural && esVereda(m));
  const km2 = l => (l.reduce((a, m) => a + m.area, 0) / 1e6).toFixed(1);
  if (comprobar) {
    if (nuevas.length) { console.error(`✗ ${nuevas.length} veredas siguen urbanas: ${nuevas.slice(0, 12).map(m => m.nombre).join(', ')}… corre node herramientas/rural-valle.mjs`); process.exit(1); }
    const R = M.filter(m => m.rural);
    console.log(`✓ las veredas: ${R.length} barrios rurales (${km2(R)} km²) y ninguna vereda urbana`);
  } else if (!nuevas.length) console.log('✓ las veredas ya estaban rurales: no cambia nada');
  else {
    const f = path.join(dir, 'indice.json');
    fs.writeFileSync(f, marcar(fs.readFileSync(f, 'utf8'), nuevas.map(m => m.k)));
    console.log(`✓ ${nuevas.length} veredas quedan rurales (${km2(nuevas)} km²): ${nuevas.map(m => `${m.nombre} (${(100 * m.cobertura).toFixed(1)} %, ${m.vias.toFixed(1)} km/km²)`).join(', ')}`);
  }
}
