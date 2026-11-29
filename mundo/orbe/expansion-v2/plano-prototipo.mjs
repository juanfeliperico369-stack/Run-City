#!/usr/bin/env node
/* Run City · el plano del prototipo de Orbe II (docs/orbe/orbe-ii-prototipo.svg), armado con los sectores de
   mundo/orbe/expansion-v2/ciudad: el relieve en tintas (arena, llanos, lomas y sierra, cada 50 m), las lagunas, las vías de hoy
   en gris y las nuevas en naranja (los corredores más gruesos), las playas, los edificios nuevos (los del deco tropical en
   coral), la costa de hoy punteada y los hitos con su nombre. El norte va arriba; 1 px = 5 m.
   Uso: node mundo/orbe/expansion-v2/plano-prototipo.mjs [salida.svg] */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url)), DIR = path.join(AQUI, 'ciudad');
const SALIDA = path.resolve(process.argv[2] || path.join(AQUI, '..', '..', '..', 'docs', 'orbe', 'orbe-ii-prototipo.svg'));
const I = JSON.parse(fs.readFileSync(path.join(DIR, 'indice.json'), 'utf8'));
const L = JSON.parse(fs.readFileSync(path.join(AQUI, '..', 'ciudad', 'indice.json'), 'utf8'));
const T = JSON.parse(fs.readFileSync(path.join(AQUI, 'territorio.json'), 'utf8'));
const S = I.sectores.map(e => JSON.parse(fs.readFileSync(path.join(DIR, e.url), 'utf8')));
const [, , AN, AL] = I.limites, K = 0.2, X = x => (x * K).toFixed(1), Y = z => ((AL - z) * K).toFixed(1);
const puntos = pts => pts.map(p => X(p[0]) + ',' + Y(p[1])).join(' ');
const TINTAS = [[1.6, '#efd9a2'], [12, '#cfe3a8'], [35, '#b3d58e'], [70, '#93c077'], [120, '#a7ad72'], [170, '#b8a988'], [Infinity, '#d2c8b4']];
const tinta = h => TINTAS.find(([t]) => h < t)[1];
const capas = { relieve: [], agua: [], viasHoy: [], viasNuevas: [], playas: [], edificios: [], hitos: [] };
/* el relieve: una tinta por celda de 50 m, y las celdas seguidas de la misma tinta en una fila van en un solo rectángulo */
const NX = AN / 50, NZ = AL / 50, rejilla = new Array(NX * NZ).fill(null);
for (const s of S) {
  const r = s.relieve;
  for (let j = 0; j < 50; j += 5) for (let i = 0; i < 50; i += 5) {
    let h = 0, n = 0; for (let a = 0; a <= 5; a += 5) for (let b = 0; b <= 5; b += 5) { h += r.alturas_m[(j + a) * 51 + i + b]; n++; } h /= n;
    if (h > 0.15) rejilla[Math.floor((s.origen[1] + j * 10) / 50) * NX + Math.floor((s.origen[0] + i * 10) / 50)] = tinta(h);
  }
}
for (let j = 0; j < NZ; j++) for (let i = 0; i < NX;) {
  const c = rejilla[j * NX + i]; let k = i + 1; while (k < NX && rejilla[j * NX + k] === c) k++;
  if (c) capas.relieve.push(`<rect x="${X(i * 50)}" y="${Y((j + 1) * 50)}" width="${((k - i) * 50 * K + 0.3).toFixed(1)}" height="10.3" fill="${c}"/>`);
  i = k;
}
for (const s of S) {
  for (const w of s.agua) if (w.poligono) capas.agua.push(`<polygon points="${puntos(w.poligono)}" fill="#4f9fd0"/>`);
  for (const t of s.tramos) {
    const nueva = t.id.startsWith('o2'), ancho = Math.max(0.8, (nueva && t.tipo === 'carretera' ? 14 : t.ancho_m) * K);
    if (t.red !== 'vial' && !nueva) continue;
    (nueva ? capas.viasNuevas : capas.viasHoy).push(`<polyline points="${puntos(t.puntos)}" fill="none" stroke="${nueva ? (t.nivel ? '#7b3f8c' : '#e76f51') : '#7d848b'}" stroke-width="${ancho.toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"/>`);
  }
  for (const h of s.hitos) if (h.tipo === 'playa') capas.playas.push(`<polygon points="${puntos(h.poligono)}" fill="#f6e3a1" stroke="#d9b866" stroke-width="0.6"/>`);
  for (const o of s.objetos) if (o.id.startsWith('o2') || T.hitos.some(h => h.id === o.id)) capas.edificios.push(`<polygon points="${puntos(o.huella)}" fill="${o.estilo === 'deco_tropical' ? '#e98a74' : o.hito ? '#3d4a5c' : '#9c7d62'}"/>`);
}
const hitosII = new Map(S.flatMap(s => s.hitos.map(h => [h.id, h])));
for (const h of T.hitos) {
  const g = hitosII.get(h.id), p = g ? g.posicion : h.posicion;
  capas.hitos.push(`<g><circle cx="${X(p[0])}" cy="${Y(p[1])}" r="4" fill="#1d2b36" stroke="#fff" stroke-width="1.4"/><text x="${(+X(p[0]) + 7).toFixed(1)}" y="${(+Y(p[1]) + 4).toFixed(1)}" font-size="12" fill="#1d2b36" stroke="#fffbe8" stroke-width="3" paint-order="stroke">${h.nombre}</text></g>`);
}
const km0 = L.inicio.posicion;
capas.hitos.push(`<g><rect x="${(+X(km0[0]) - 5).toFixed(1)}" y="${(+Y(km0[1]) - 5).toFixed(1)}" width="10" height="10" fill="#c0392b" stroke="#fff" stroke-width="1.4"/><text x="${(+X(km0[0]) + 8).toFixed(1)}" y="${(+Y(km0[1]) + 4).toFixed(1)}" font-size="12" font-weight="bold" fill="#c0392b" stroke="#fffbe8" stroke-width="3" paint-order="stroke">Kilómetro Cero</text></g>`);
const leyenda = [['#e76f51', 'vías nuevas (Orbe II)'], ['#7b3f8c', 'puentes y muelle'], ['#7d848b', 'vías de hoy'], ['#f6e3a1', 'playas'], ['#e98a74', 'deco tropical'], ['#4f9fd0', 'lagunas']]
  .map(([c, t], i) => `<rect x="18" y="${22 + i * 20}" width="16" height="12" fill="${c}"/><text x="42" y="${32 + i * 20}" font-size="13" fill="#1d2b36">${t}</text>`).join('');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${X(AN)}" height="${(AL * K).toFixed(0)}" viewBox="0 0 ${X(AN)} ${(AL * K).toFixed(0)}" font-family="system-ui, sans-serif">
<title>Orbe II · el prototipo que se puede recorrer</title>
<rect width="100%" height="100%" fill="#2f86b8"/>
<g>${capas.relieve.join('')}</g>
<polygon points="${puntos(L.costa)}" fill="none" stroke="#ffffff" stroke-opacity="0.55" stroke-width="1.2" stroke-dasharray="5 4"/>
<g>${capas.agua.join('')}</g><g>${capas.playas.join('')}</g><g>${capas.viasHoy.join('')}</g><g>${capas.viasNuevas.join('')}</g><g>${capas.edificios.join('')}</g><g>${capas.hitos.join('')}</g>
<g><rect x="8" y="8" width="210" height="${30 + 6 * 20}" rx="6" fill="#fffbe8" fill-opacity="0.92"/>${leyenda}<text x="18" y="${32 + 6 * 20}" font-size="11" fill="#5a6470">1 px = 5 m · norte arriba · costa de hoy punteada</text></g>
</svg>
`;
fs.mkdirSync(path.dirname(SALIDA), { recursive: true }); fs.writeFileSync(SALIDA, svg);
console.log(`✓ plano de Orbe II en ${path.relative(process.cwd(), SALIDA)}: ${capas.relieve.length} celdas de relieve, ${capas.viasNuevas.length} tramos nuevos, ${capas.edificios.length} edificios nuevos, ${Math.round(svg.length / 1024)} KB`);
