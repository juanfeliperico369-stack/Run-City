#!/usr/bin/env node
/* Run City · la misión M‑15 de Guatapé se puede terminar: cada página y la entrega están en agua abierta, se va de una a otra en
   línea recta sin tocar tierra, y la lógica pide embarcarse, respeta el orden y termina una sola vez. */
import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), J = f => JSON.parse(fs.readFileSync(path.join(R, f), 'utf8')), D = J('contenido/run-city/mision-guatape.json'), S = new Map();
function altura(x, z) {   /* la misma superficie que usa el juego (juego/src/mundo.js, _alturaEn) */
  const i = Math.floor(x / 500), j = Math.floor(z / 500), id = `V${i}_${j}`; if (!S.has(id)) { const r = J(`mundo/guatape/ciudad/${id}.json`).relieve; let v = 0; S.set(id, { ...r, h: r.alturas_cm.map(d => (v += d) / 100) }); }
  const r = S.get(id), p = 500 / (r.nx - 1), u = (x - i * 500) / p, w = (z - j * 500) / p, a = Math.min(r.nx - 2, Math.floor(u)), b = Math.min(r.nz - 2, Math.floor(w)), f = u - a, g = w - b, k = b * r.nx + a, [ha, hb, hc, hd] = [r.h[k], r.h[k + 1], r.h[k + r.nx], r.h[k + r.nx + 1]];
  return f + g <= 1 ? ha + (hb - ha) * f + (hc - ha) * g : hd + (hc - hd) * (1 - f) + (hb - hd) * (1 - g);
}
const agua = (x, z) => altura(x, z) < -0.15, puntos = [...D.paginas, D.pasos.at(-1).donde];
for (const [x, z] of puntos) for (let a = 0; a < 6.28; a += 0.5) assert.ok(agua(x + 8 * Math.cos(a), z + 8 * Math.sin(a)), `agua abierta alrededor de ${x}, ${z}`);
let largo = 0;
for (let i = 1; i < puntos.length; i++) { const [a, b] = [puntos[i - 1], puntos[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]); largo += d; for (let s = 0; s <= d; s += 4) assert.ok(agua(a[0] + (b[0] - a[0]) * s / d, a[1] + (b[1] - a[1]) * s / d), `de la ${i} a la ${i + 1} se navega sin tocar tierra`); }
const src = fs.readFileSync(path.join(R, 'juego/src/guatape-mision.js'), 'utf8'), cuerpo = src.slice(src.indexOf('export class PasosGuatape'), src.indexOf('function boya')), { PasosGuatape } = await import('data:text/javascript,' + encodeURIComponent('const RADIO = 9, RADIO_ENTREGA = 20;\n' + cuerpo));
const g = {}, m = new PasosGuatape({ datos: D, guardado: g }), [x0, z0] = D.paginas[0], fin = D.pasos.at(-1).donde;
assert.equal(m.avanzar({ x: x0, z: z0, embarcado: false }), null, 'nadando no se empieza'); assert.equal(m.avanzar({ x: 0, z: 0, embarcado: true }), 'embarco');
assert.equal(m.avanzar({ x: fin[0], z: fin[1], embarcado: true }), null, 'no se entrega sin las páginas'); assert.equal(m.avanzar({ x: x0, z: z0, embarcado: false }), null, 'las páginas se recogen navegando');
const q = D.paginas.map(p => m.avanzar({ x: p[0], z: p[1], embarcado: true })); assert.equal(q.at(-1), 'todas'); assert.ok(q.slice(0, -1).every(x => x === 'pagina'));
assert.equal(m.avanzar({ x: fin[0], z: fin[1], embarcado: true }), 'fin'); assert.equal(m.avanzar({ x: fin[0], z: fin[1], embarcado: true }), null, 'se premia una vez'); assert.ok(g.guatape.terminada);
const voces = new Set(J('contenido/run-city/guion.json').map(l => l.id)); for (const v of [...D.al_empezar, ...D.al_terminar]) assert.ok(voces.has(v), 'la voz ' + v);
console.log(`✓ M‑15 en Guatapé: ${D.paginas.length} páginas y la entrega en agua abierta, ${Math.round(largo)} m navegables`);
