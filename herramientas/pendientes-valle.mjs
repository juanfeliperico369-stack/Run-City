#!/usr/bin/env node
/* Run City · la pendiente de las vías del valle (3‑dic), sin navegador. NO es una prueba: mide, antes y después de tocar el
   relieve o la rasante, cuántos kilómetros de vía a nivel hay en cada rango de pendiente y cuáles son las más empinadas.
   El SRTM es un modelo de superficie: en el Centro mide también los techos, y de ahí salen calles al 20–28 % que no existen (la
   Calle 49 junto al Parque Berrío, al 26 %). Con la física de verdad (dinamica.js) se notan.
   Uso: node herramientas/pendientes-valle.mjs [x z radio]   (sin argumentos, todo el valle; x al oriente y z al norte, en m) */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { decodificar, normalizarIndice } from '../comun/sector-formato.js';

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), DIR = path.join(RAIZ, 'mundo', 'valle', 'ciudad');
const I = normalizarIndice(JSON.parse(fs.readFileSync(path.join(DIR, 'indice.json'), 'utf8')));
const [x, z, radio] = process.argv.slice(2).map(Number);
const RANGOS = [0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.4, Infinity], metros = RANGOS.map(() => 0), vistos = new Set(), empinadas = [];
const largo = p => p.reduce((s, q, i) => (i ? s + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0), 0);
for (const s of I.sectores) {
  if (radio && Math.hypot(s.x - x, s.z - z) > radio) continue;
  const d = decodificar(JSON.parse(fs.readFileSync(path.join(DIR, s.url), 'utf8')));
  for (const t of d.tramos) {
    if (t.red !== 'vial' || t.nivel || vistos.has(t.id)) continue;   /* las vías a nivel, una vez (un tramo puede ir en dos sectores) */
    vistos.add(t.id);
    const L = largo(t.puntos), g = Math.abs(t.pendiente || 0);
    metros[RANGOS.findIndex(r => g < r)] += L;
    if (g >= 0.2 && L > 40) empinadas.push({ pendiente: g, largo_m: Math.round(L), tipo: t.tipo, nombre: t.nombre || '', sector: s.id });
  }
}
const total = metros.reduce((a, b) => a + b, 0);
console.log(`vías a nivel ${radio ? `a ${radio} m de (${x}, ${z})` : 'en todo el valle'}: ${(total / 1000).toFixed(1)} km`);
let desde = 0;
RANGOS.forEach((r, i) => { console.log(`  ${(desde * 100).toFixed(0)}–${r === Infinity ? '∞' : (r * 100).toFixed(0)} %: ${(metros[i] / 1000).toFixed(1)} km (${(metros[i] / Math.max(total, 1) * 100).toFixed(1)} %)`); desde = r; });
empinadas.sort((a, b) => b.pendiente - a.pendiente);
console.log(`las más empinadas (20 % o más, de más de 40 m): ${empinadas.length}`);
for (const e of empinadas.slice(0, 15)) console.log(`  ${(e.pendiente * 100).toFixed(1)} %  ${String(e.largo_m).padStart(4)} m  ${e.tipo}  ${e.nombre}  (${e.sector})`);
