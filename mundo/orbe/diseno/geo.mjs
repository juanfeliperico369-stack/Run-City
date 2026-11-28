/* Run City · Orbe · geometría plana para diseñar la isla (sin dependencias). Coordenadas [x, z] en metros:
   x crece al este y z al norte, como el formato de sectores versión 1 (mundo/tuberia/README.md, de Codex). */

export const EPS = 1e-9;
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
export const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
export const mul = (a, k) => [a[0] * k, a[1] * k];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
export const cruz = (a, b) => a[0] * b[1] - a[1] * b[0];
export const largo = a => Math.hypot(a[0], a[1]);
export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const norm = a => { const l = largo(a) || 1; return [a[0] / l, a[1] / l]; };
export const perp = a => [-a[1], a[0]];
export const lerp2 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const r2 = v => Math.round(v * 100) / 100;
export const rp = p => [r2(p[0]), r2(p[1])];

/* el mismo generador de Run Scooter (mulberry32): el diseño es reproducible con su semilla */
export function azar(semilla) {
  let a = (semilla >>> 0) || 1;
  return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

export function distPuntoSegmento(p, a, b) {
  const dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz;
  if (l2 === 0) return dist(p, a);
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / l2));
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dz);
}
export function proyectar(p, a, b) {
  const dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz;
  const t = l2 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / l2)) : 0;
  return { t, punto: [a[0] + t * dx, a[1] + t * dz] };
}
/* intersección propia de dos segmentos: { t, u, punto } o null (paralelos o sin corte) */
export function corte(a, b, c, d) {
  const r = sub(b, a), s = sub(d, c), den = cruz(r, s);
  if (Math.abs(den) < 1e-12) return null;
  const q = sub(c, a), t = cruz(q, s) / den, u = cruz(q, r) / den;
  if (t < -1e-9 || t > 1 + 1e-9 || u < -1e-9 || u > 1 + 1e-9) return null;
  return { t, u, punto: [a[0] + t * r[0], a[1] + t * r[1]] };
}
export function longitud(pl) { let s = 0; for (let i = 1; i < pl.length; i++) s += dist(pl[i - 1], pl[i]); return s; }
/* punto a la distancia s a lo largo de una polilínea, con su dirección */
export function enPolilinea(pl, s) {
  let acc = 0;
  for (let i = 1; i < pl.length; i++) {
    const l = dist(pl[i - 1], pl[i]);
    if (acc + l >= s || i === pl.length - 1) { const t = l ? Math.max(0, Math.min(1, (s - acc) / l)) : 0; return { punto: lerp2(pl[i - 1], pl[i], t), dir: norm(sub(pl[i], pl[i - 1])), i }; }
    acc += l;
  }
  return { punto: pl[0], dir: [1, 0], i: 1 };
}
/* polilínea desplazada a un lado (positivo = izquierda del sentido de avance), con uniones en inglete limitadas */
export function desplazar(pl, d) {
  const out = [];
  for (let i = 0; i < pl.length; i++) {
    const a = pl[Math.max(0, i - 1)], b = pl[i], c = pl[Math.min(pl.length - 1, i + 1)];
    const n1 = i > 0 ? perp(norm(sub(b, a))) : null, n2 = i < pl.length - 1 ? perp(norm(sub(c, b))) : null;
    let n = n1 && n2 ? norm(add(n1, n2)) : (n1 || n2);
    const k = n1 && n2 ? 1 / Math.max(0.5, dot(n, n1)) : 1;
    out.push(add(b, mul(n, d * k)));
  }
  return out;
}
/* curva suave por los puntos de control (Catmull–Rom) remuestreada cada «paso» metros */
export function curva(ctrl, paso = 20) {
  if (ctrl.length < 3) return ctrl.map(p => [...p]);
  const pts = [], P = [ctrl[0], ...ctrl, ctrl[ctrl.length - 1]];
  for (let i = 1; i < P.length - 2; i++) {
    const p0 = P[i - 1], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2], n = Math.max(1, Math.ceil(dist(p1, p2) / paso));
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      pts.push([0, 1].map(j => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3)));
    }
  }
  pts.push([...ctrl[ctrl.length - 1]]);
  return pts;
}
export function area(pol) { let s = 0; for (let i = 0; i < pol.length; i++) { const a = pol[i], b = pol[(i + 1) % pol.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; }
export function dentro(p, pol) {
  let r = false;
  for (let i = 0, j = pol.length - 1; i < pol.length; j = i++) {
    const a = pol[i], b = pol[j];
    if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
  }
  return r;
}
export function distPoligono(p, pol) { let m = Infinity; for (let i = 0; i < pol.length; i++) m = Math.min(m, distPuntoSegmento(p, pol[i], pol[(i + 1) % pol.length])); return m; }
/* distancia de un segmento a un polígono (0 si lo corta o queda adentro) */
export function distSegmentoPoligono(a, b, pol) {
  if (dentro(a, pol) || dentro(b, pol)) return 0;
  let m = Infinity;
  for (let i = 0; i < pol.length; i++) {
    const c = pol[i], d = pol[(i + 1) % pol.length];
    if (corte(a, b, c, d)) return 0;
    m = Math.min(m, distPuntoSegmento(c, a, b), distPuntoSegmento(d, a, b), distPuntoSegmento(a, c, d), distPuntoSegmento(b, c, d));
  }
  return m;
}
/* ¿se tocan dos polígonos convexos? (ejes separadores) */
export function seTocan(A, B, margen = 0) {
  for (const pol of [A, B]) {
    for (let i = 0; i < pol.length; i++) {
      const e = sub(pol[(i + 1) % pol.length], pol[i]), n = norm(perp(e));
      let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
      for (const p of A) { const v = dot(p, n); a0 = Math.min(a0, v); a1 = Math.max(a1, v); }
      for (const p of B) { const v = dot(p, n); b0 = Math.min(b0, v); b1 = Math.max(b1, v); }
      if (a1 + margen < b0 || b1 + margen < a0) return false;
    }
  }
  return true;
}
/* rectángulo girado: centro, dirección del frente (unitaria), ancho (a lo largo del frente) y fondo */
export function rectangulo(c, dir, ancho, fondo) {
  const u = mul(dir, ancho / 2), v = mul(perp(dir), fondo / 2);
  return [sub(sub(c, u), v), sub(add(c, u), v), add(add(c, u), v), add(sub(c, u), v)];
}
export function caja(pts, m = 0) { let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity; for (const p of pts) { x0 = Math.min(x0, p[0]); z0 = Math.min(z0, p[1]); x1 = Math.max(x1, p[0]); z1 = Math.max(z1, p[1]); } return [x0 - m, z0 - m, x1 + m, z1 + m]; }
/* recorta un polígono contra un rectángulo [x0, z0, x1, z1] (Sutherland–Hodgman) */
export function recortarPoligono(pol, [x0, z0, x1, z1]) {
  let out = pol;
  const bordes = [[p => p[0] >= x0, (a, b) => lerp2(a, b, (x0 - a[0]) / (b[0] - a[0]))], [p => p[0] <= x1, (a, b) => lerp2(a, b, (x1 - a[0]) / (b[0] - a[0]))], [p => p[1] >= z0, (a, b) => lerp2(a, b, (z0 - a[1]) / (b[1] - a[1]))], [p => p[1] <= z1, (a, b) => lerp2(a, b, (z1 - a[1]) / (b[1] - a[1]))]];
  for (const [dentroB, cortar] of bordes) {
    const inp = out; out = [];
    for (let i = 0; i < inp.length; i++) {
      const a = inp[(i + inp.length - 1) % inp.length], b = inp[i];
      if (dentroB(b)) { if (!dentroB(a)) out.push(cortar(a, b)); out.push(b); }
      else if (dentroB(a)) out.push(cortar(a, b));
    }
    if (!out.length) break;
  }
  return out;
}
/* recorta una polilínea contra un rectángulo: devuelve los pedazos que quedan adentro */
export function recortarPolilinea(pl, [x0, z0, x1, z1]) {
  const dentroR = p => p[0] >= x0 && p[0] <= x1 && p[1] >= z0 && p[1] <= z1, piezas = []; let cur = [];
  const cortes = (a, b) => { const ts = []; for (const [c, d] of [[[x0, z0], [x1, z0]], [[x1, z0], [x1, z1]], [[x1, z1], [x0, z1]], [[x0, z1], [x0, z0]]]) { const k = corte(a, b, c, d); if (k) ts.push(k.t); } return ts.sort((p, q) => p - q); };
  for (let i = 0; i < pl.length; i++) {
    const b = pl[i];
    if (i === 0) { if (dentroR(b)) cur.push(b); continue; }
    const a = pl[i - 1], ts = cortes(a, b);
    for (const t of ts) { const p = lerp2(a, b, t); if (cur.length) { cur.push(p); piezas.push(cur); cur = []; } else cur.push(p); }
    if (dentroR(b)) cur.push(b); else if (cur.length) { piezas.push(cur); cur = []; }
  }
  if (cur.length > 1) piezas.push(cur);
  return piezas.filter(p => p.length > 1 && longitud(p) > 0.01);
}
/* tramos de un segmento que quedan fuera de un polígono (para cortar calles en el agua) */
export function fueraDe(a, b, pol) {
  const ts = [0, 1];
  for (let i = 0; i < pol.length; i++) { const k = corte(a, b, pol[i], pol[(i + 1) % pol.length]); if (k) ts.push(k.t); }
  ts.sort((p, q) => p - q);
  const out = [];
  for (let i = 1; i < ts.length; i++) {
    if (ts[i] - ts[i - 1] < 1e-6) continue;
    const m = lerp2(a, b, (ts[i] + ts[i - 1]) / 2);
    if (!dentro(m, pol)) out.push([ts[i - 1], ts[i]]);
  }
  return out;
}
/* rejilla espacial para buscar rápido lo que está cerca */
export class Rejilla {
  constructor(celda = 50) { this.c = celda; this.m = new Map(); }
  _k(i, j) { return i * 100003 + j; }
  agregar(obj, [x0, z0, x1, z1]) {
    for (let i = Math.floor(x0 / this.c); i <= Math.floor(x1 / this.c); i++) for (let j = Math.floor(z0 / this.c); j <= Math.floor(z1 / this.c); j++) {
      const k = this._k(i, j); let l = this.m.get(k); if (!l) this.m.set(k, l = []); l.push(obj);
    }
  }
  buscar([x0, z0, x1, z1]) {
    const s = new Set();
    for (let i = Math.floor(x0 / this.c); i <= Math.floor(x1 / this.c); i++) for (let j = Math.floor(z0 / this.c); j <= Math.floor(z1 / this.c); j++) { const l = this.m.get(this._k(i, j)); if (l) for (const o of l) s.add(o); }
    return s;
  }
}
