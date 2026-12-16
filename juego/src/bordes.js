export const BORDE = { paso: 2, caida: 1.5, muro: 0.35, sondas: [0.5, 1.5], adentro: 0.2, junta: 6 };
export function bordesDeVia(P, p3, borde, altura, otraVia = null, U = BORDE) {
const out = { medidos: 0, metros: 0, peor: null, barandas: [], muros: [] };
const M = [];
let s0 = 0;
for (let i = 1; i < P.length; i++) {
const [ax, az] = P[i - 1], [bx, bz] = P[i], l = Math.hypot(bx - ax, bz - az); if (!l) continue;
const dx = (bx - ax) / l, dz = (bz - az) / l;
const ya = p3[i - 1][1], yb = p3[i][1];
for (let d = 0; d < l; d += U.paso) M.push({ s: s0 + d, x: ax + dx * d, z: az + dz * d, y: ya + (yb - ya) * d / l, dx, dz });
if (i === P.length - 1) M.push({ s: s0 + l, x: bx, z: bz, y: yb, dx, dz });
s0 += l;
}
for (const m of M) {
const hr = altura(m.x, m.z); if (hr === null) { m.nula = true; continue; }
out.medidos++;
const nx = -m.dz, nz = m.dx;
let peligro = 0;
for (const lado of [1, -1]) {
const ex = m.x + nx * lado * borde, ez = m.z + nz * lado * borde, he = altura(ex, ez);
let abierta = he === null, caida = 0;
for (const a of U.sondas) {
if (abierta) break;
const qx = ex + nx * lado * a, qz = ez + nz * lado * a;
if (otraVia && otraVia(qx, qz, m.y)) { abierta = true; break; }
const hq = altura(qx, qz); if (hq !== null) caida = Math.max(caida, m.y - hq);
}
m[lado] = { abierta, he, caida: abierta ? 0 : caida, ex, ez };
if (!abierta && caida > U.caida) peligro = Math.max(peligro, caida);
}
if (peligro) { out.metros += U.paso; if (!out.peor || peligro > out.peor.m) out.peor = { m: peligro, x: m.x, z: m.z }; }
}
const vale = (m, lado) => !m.nula && m[lado] && !m[lado].abierta;
for (const lado of [1, -1]) {
const nx = m => -m.dz * lado, nz = m => m.dx * lado;
const alto = m => vale(m, lado) && Math.abs(m[lado].he - m.y) > U.muro;
for (let i = 0; i < M.length; i++) {
if (!alto(M[i])) continue;
let j = i; while (j + 1 < M.length && alto(M[j + 1])) j++;
const a = i > 0 && vale(M[i - 1], lado) ? i - 1 : i, b = j + 1 < M.length && vale(M[j + 1], lado) ? j + 1 : j;
if (b > a) out.muros.push({ lado, puntos: M.slice(a, b + 1).map(m => {
const he = m[lado].he, arriba = he > m.y ? he + 0.25 : m.y + 0.07, abajo = he > m.y ? m.y - 0.05 : he - 0.3;
return [m[lado].ex, arriba, m[lado].ez, abajo];
}) });
i = j;
}
const peligro = m => vale(m, lado) && m[lado].caida > U.caida;
for (let i = 0; i < M.length; i++) {
if (!peligro(M[i])) continue;
let j = i;
for (let k = i + 1; k < M.length && vale(M[k], lado) && M[k].s - M[j].s <= U.junta; k++) if (peligro(M[k])) j = k;
const a = i > 0 && vale(M[i - 1], lado) ? i - 1 : i, b = j + 1 < M.length && vale(M[j + 1], lado) ? j + 1 : j;
const pts = M.slice(a, b + 1).map(m => [m.x + nx(m) * (borde - U.adentro), m.y, m.z + nz(m) * (borde - U.adentro)]);
if (pts.length === 1) {
const m = M[a], [x, y, z] = pts[0];
pts.splice(0, 1, [x - m.dx, y, z - m.dz], [x + m.dx, y, z + m.dz]);
}
out.barandas.push({ lado, puntos: pts });
i = j;
}
}
return out;
}
const CELDA = 16;
export function rejillaPisable(R) {
const G = new Map(), vistos = new Set();
const poner = (o, x0, z0, x1, z1) => { for (let i = Math.floor(x0 / CELDA); i <= Math.floor(x1 / CELDA); i++) for (let j = Math.floor(z0 / CELDA); j <= Math.floor(z1 / CELDA); j++) { const k = i * 100003 + j, l = G.get(k); if (l) l.push(o); else G.set(k, [o]); } };
for (const l of R.values()) for (const o of l) {
if (vistos.has(o)) continue; vistos.add(o);
if (o.n) { poner(o, o.c[0] - o.r, o.c[1] - o.r, o.c[0] + o.r, o.c[1] + o.r); continue; }
const r = Math.max(o.r, (o.t.ancho_m || 0) / 2 + 0.3), p = { t: o.t, a: o.a, b: o.b, ha: o.ha, hb: o.hb, r };
poner(p, Math.min(o.a[0], o.b[0]) - r, Math.min(o.a[1], o.b[1]) - r, Math.max(o.a[0], o.b[0]) + r, Math.max(o.a[1], o.b[1]) + r);
}
return G;
}
export function enOtraPisable(G, x, z, y, propio) {
const l = G.get(Math.floor(x / CELDA) * 100003 + Math.floor(z / CELDA)); if (!l) return false;
for (const o of l) {
if (o.n) { if (Math.abs(y - o.h) < 1.5 && Math.hypot(x - o.c[0], z - o.c[1]) < o.r) return true; continue; }
if (o.t === propio) continue;
const ax = o.a[0], az = o.a[1], dx = o.b[0] - ax, dz = o.b[1] - az, L2 = dx * dx + dz * dz;
const u = L2 ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L2)) : 0;
if (Math.hypot(x - ax - dx * u, z - az - dz * u) >= o.r) continue;
if (Math.abs(y - (o.ha + (o.hb - o.ha) * u)) < 1.5 || bocaDelCruce(o.t, propio, x, z)) return true;
}
return false;
}
function bocaDelCruce(a, b, x, z, r = 8) {
if (!a || !b || !a.puntos || !b.puntos) return false;
for (const [ka, pa] of [['desde', a.puntos[0]], ['hasta', a.puntos[a.puntos.length - 1]]]) {
if (a[ka] == null || (a[ka] !== b.desde && a[ka] !== b.hasta)) continue;
if (Math.hypot(x - pa[0], z - pa[1]) < r) return true;
}
return false;
}
export function cercaDeVia(G, x, z, r) {
for (let i = Math.floor((x - r) / CELDA); i <= Math.floor((x + r) / CELDA); i++) for (let j = Math.floor((z - r) / CELDA); j <= Math.floor((z + r) / CELDA); j++) {
const l = G.get(i * 100003 + j); if (!l) continue;
for (const o of l) {
if (o.n) { if (Math.hypot(x - o.c[0], z - o.c[1]) < o.r + r) return true; continue; }
const ax = o.a[0], az = o.a[1], dx = o.b[0] - ax, dz = o.b[1] - az, L2 = dx * dx + dz * dz;
const u = L2 ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L2)) : 0;
if (Math.hypot(x - ax - dx * u, z - az - dz * u) < o.r + r) return true;
}
}
return false;
}
export function largoBorde(pts) { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2]); return L; }
