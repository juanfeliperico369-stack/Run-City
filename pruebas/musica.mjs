#!/usr/bin/env node
/* Run City · la banda sonora: cada instrumento está afinado (a menos de 8 centésimas de semitono), ninguna muestra sale rota, y cada
   tema toca sus ocho partes sin notas fuera de rango. Uso: node pruebas/musica.mjs */
import assert from 'node:assert/strict'; import fs from 'node:fs'; import { INSTRUMENTOS, TAMBORES, fabricar } from '../juego/src/musica-taller.js'; import { Banda, Musica } from '../juego/src/musica.js';
const SR = 32000, P = JSON.parse(fs.readFileSync(new URL('../contenido/run-city/musica.json', import.meta.url), 'utf8')), malas = [];
const fuerza = (d, f, a, n) => { let s = 0, c = 0; for (let i = 0; i < n; i++) { const w = .5 - .5 * Math.cos(2 * Math.PI * i / n), x = d[a + i] * w; s += x * Math.sin(2 * Math.PI * f * i / SR); c += x * Math.cos(2 * Math.PI * f * i / SR); } return Math.hypot(s, c); };
for (const inst of Object.keys(INSTRUMENTOS)) for (const base of inst === 'bajo' ? [32, 40, 48] : [52, 64, 76, 84]) {
  const d = fabricar(inst, base, SR), f0 = 440 * 2 ** ((base - 69) / 12); assert.ok(d.every(Number.isFinite), inst + ' sin números rotos'); let mejor = [0, 0]; const n = Math.min(d.length - 1600, 19200);
  for (let c = -40; c <= 40; c += 2) { const q = fuerza(d, f0 * 2 ** (c / 1200), 1600, n); if (q > mejor[1]) mejor = [c, q]; } if (Math.abs(mejor[0]) > 8) malas.push(`${inst} ${base}: ${mejor[0]}`);
}
assert.deepEqual(malas, [], 'afinación'); for (const t of Object.keys(TAMBORES)) assert.ok(fabricar(t, 0, SR).every(Number.isFinite), t);
const nodo = () => new Proxy({}, { get: (o, k) => (k in o ? o[k] : k === 'connect' ? () => {} : /^(gain|frequency|Q|threshold|ratio|attack|release|delayTime|pan)$/.test(String(k)) ? { value: 0, setTargetAtTime() {} } : () => {}), set: (o, k, v) => ((o[k] = v), true) });
const ctx = { sampleRate: SR, currentTime: 0, createDynamicsCompressor: nodo, createBiquadFilter: nodo, createGain: nodo, createDelay: nodo };
for (const T of P.temas) {
  const b = new Banda(ctx, nodo()); let n = 0; b.nota = (capa, inst, m, t, l, v) => { n++; assert.ok(b.capas[capa] && (INSTRUMENTOS[inst] || TAMBORES[inst]), `${T.id}: ${capa}/${inst}`); assert.ok(t >= -.01 && v > 0 && v < 1.4, T.id); if (INSTRUMENTOS[inst]) assert.ok(m >= 28 && m <= 91, `${T.id}: ${inst} en ${m}`); };
  for (let i = 0; i < 64; i++) b.compas(T, i, i * b.duraCompas(T)); assert.ok(n > 300, T.id + ' suena');
}
const ids = new Set(P.temas.map(t => t.id)); for (const t of [...P.temporadas, 'portada', 'valle', 'guatape']) assert.ok(ids.has(t), t); assert.equal(P.temporadas.length, 10); assert.ok(new Musica({ sonido: {}, partitura: P }).temas.size === 13);
console.log(`✓ la música: ${P.temas.length} temas, ${Object.keys(INSTRUMENTOS).length} instrumentos afinados y ${Object.keys(TAMBORES).length} tambores`);
