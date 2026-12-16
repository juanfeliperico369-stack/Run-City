import { THREE } from './motor.js';
const LADO = 2.4, VEL = 5, VEL_ESTACION = 0.4, ESTACION = 11, FRENADA = 15, CADA_S = 12, RADIO = 700, PASO = 2;
function geometriaCabina() {
const partes = [];
const caja = (w, h, d, x, y, z, color) => {
const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z);
const c = new THREE.Color(color), n = g.attributes.position.count, col = new Float32Array(n * 3);
for (let i = 0; i < n; i++) c.toArray(col, i * 3);
g.setAttribute('color', new THREE.BufferAttribute(col, 3)); partes.push(g);
};
caja(0.35, 0.3, 0.7, 0, 0, 0, '#3a3f44');
caja(0.12, 1.3, 0.12, 0, -0.8, 0, '#4a5056');
caja(1.9, 0.18, 2.2, 0, -1.54, 0, '#d9dde0');
caja(2.0, 1.75, 2.3, 0, -2.5, 0, '#ffffff');
caja(2.04, 0.75, 2.34, 0, -2.15, 0, '#26343f');
caja(1.9, 0.2, 2.2, 0, -3.45, 0, '#3a3f44');
const pos = [], col = [], nor = [];
for (const g of partes) { const ng = g.index ? g.toNonIndexed() : g; pos.push(...ng.attributes.position.array); col.push(...ng.attributes.color.array); nor.push(...ng.attributes.normal.array); }
const geo = new THREE.BufferGeometry();
geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
return geo;
}
export function lazoDeLinea(L) {
const A = L.apoyos; if (!A || A.length < 2) return null;
const est = A.filter(a => a.estacion), crudo = [];
const dir = (p, q) => { const d = Math.hypot(q.x - p.x, q.z - p.z) || 1; return [(q.x - p.x) / d, (q.z - p.z) / d]; };
const esquina = (k, lado) => {
const p = A[k], u1 = k > 0 ? dir(A[k - 1], p) : null, u2 = k + 1 < A.length ? dir(p, A[k + 1]) : null;
if (!u1 || !u2) { const [ux, uz] = u1 || u2; return [p.x - uz * lado, p.cable, p.z + ux * lado]; }
const v1 = [-u1[1], u1[0]], v2 = [-u2[1], u2[0]], c = v1[0] * v2[0] + v1[1] * v2[1];
if (c < -0.5) { const [ux, uz] = u2; return [p.x - uz * lado, p.cable, p.z + ux * lado]; }
const f = lado / (1 + c); return [p.x + (v1[0] + v2[0]) * f, p.cable, p.z + (v1[1] + v2[1]) * f];
};
for (let k = 0; k < A.length; k++) crudo.push(esquina(k, LADO));
const media = (c, ux, uz, desde) => { const vx = -uz, vz = ux; for (let k = 1; k < 8; k++) { const t = Math.PI * k / 8, s = desde * Math.cos(t); crudo.push([c.x + (vx * s + ux * Math.sin(t)) * LADO, c.cable, c.z + (vz * s + uz * Math.sin(t)) * LADO]); } };
{ const [ux, uz] = dir(A[A.length - 2], A[A.length - 1]); media(A[A.length - 1], ux, uz, 1); }
for (let k = A.length - 1; k >= 0; k--) crudo.push(esquina(k, -LADO));
{ const [ux, uz] = dir(A[0], A[1]); media(A[0], -ux, -uz, 1); }
const pts = [], t = [0], largo = [0];
const velEn = (x, z) => { let d = Infinity; for (const e of est) d = Math.min(d, Math.hypot(x - e.x, z - e.z)); const f = Math.min(1, Math.max(0, (d - ESTACION) / FRENADA)); return VEL_ESTACION + (VEL - VEL_ESTACION) * f * f * (3 - 2 * f); };
for (let i = 0; i < crudo.length; i++) {
const a = crudo[i], b = crudo[(i + 1) % crudo.length], d = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.ceil(d / PASO));
for (let k = 0; k < n; k++) {
const p = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, a[2] + (b[2] - a[2]) * k / n];
if (pts.length) { const q = pts[pts.length - 1], l = Math.hypot(p[0] - q[0], p[2] - q[2]); if (l < 1e-6) continue; largo.push(largo[largo.length - 1] + l); t.push(t[t.length - 1] + l / velEn((p[0] + q[0]) / 2, (p[2] + q[2]) / 2)); }
pts.push(p);
}
}
{ const p = pts[0], q = pts[pts.length - 1], l = Math.hypot(p[0] - q[0], p[2] - q[2]); largo.push(largo[largo.length - 1] + l); t.push(t[t.length - 1] + l / velEn((p[0] + q[0]) / 2, (p[2] + q[2]) / 2)); }
let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity; for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); z0 = Math.min(z0, p[2]); z1 = Math.max(z1, p[2]); }
return { id: L.id, color: L.color, apoyos: A, pts, t, largo, vuelta: t[t.length - 1], caja: [x0, z0, x1, z1] };
}
export function enLazo(l, tau) {
const T = l.t, n = l.pts.length; tau = ((tau % l.vuelta) + l.vuelta) % l.vuelta;
let lo = 0, hi = T.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (T[m] <= tau) lo = m; else hi = m; }
const a = l.pts[lo % n], b = l.pts[(lo + 1) % n], dt = T[lo + 1] - T[lo] || 1, f = (tau - T[lo]) / dt;
const s = l.largo[lo] + (l.largo[lo + 1] - l.largo[lo]) * f, r0 = puntoEnLargo(l, s - 4), r1 = puntoEnLargo(l, s + 4);
return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, z: a[2] + (b[2] - a[2]) * f, rumbo: Math.atan2(r1[0] - r0[0], r1[1] - r0[1]), vel: (l.largo[lo + 1] - l.largo[lo]) / dt };
}
function puntoEnLargo(l, s) {
const S = l.largo, n = l.pts.length, total = S[S.length - 1]; s = ((s % total) + total) % total;
let lo = 0, hi = S.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (S[m] <= s) lo = m; else hi = m; }
const a = l.pts[lo % n], b = l.pts[(lo + 1) % n], f = (s - S[lo]) / (S[lo + 1] - S[lo] || 1);
return [a[0] + (b[0] - a[0]) * f, a[2] + (b[2] - a[2]) * f];
}
export class Cabinas {
constructor({ escena, mundo }) {
this.mundo = mundo; this.cabinas = []; this.reloj = 0; this.listo = false; this.capacidad = 0;
this.acelerar = 1; this.ocultar = null;
this.escena = escena;
this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._e = new THREE.Euler(); this._v = new THREE.Vector3(); this._s = new THREE.Vector3(1, 1, 1); this._c = new THREE.Color();
}
_preparar() {
const C = this.mundo.cables; if (!C || !C.length) return false;
this.lineas = C.map(lazoDeLinea).filter(Boolean); if (!this.lineas.length) return false;
for (const l of this.lineas) { const n = Math.max(2, Math.round(l.vuelta / CADA_S)); for (let k = 0; k < n; k++) this.cabinas.push({ l, fase: l.vuelta * k / n, mece: k * 2.39 }); }
this.capacidad = this.cabinas.length;
this.malla = new THREE.InstancedMesh(geometriaCabina(), new THREE.MeshLambertMaterial({ vertexColors: true }), this.capacidad);
this.malla.name = 'cabinas'; this.malla.count = 0; this.malla.frustumCulled = false; this.malla.castShadow = true;
this.malla.setColorAt(0, this._c.set('#ffffff'));
this.escena.add(this.malla);
return true;
}
paso(dt, p) {
if (!this.listo) { if (!this.mundo.cables) return; this.listo = this._preparar(); if (!this.listo) { this.mundo.cables = null; return; } }
this.reloj += dt * this.acelerar;
let n = 0;
for (const l of this.lineas) {
const [x0, z0, x1, z1] = l.caja;
if (p.x < x0 - RADIO || p.x > x1 + RADIO || p.z < z0 - RADIO || p.z > z1 + RADIO) continue;
this._c.set(l.color);
for (const C of this.cabinas) {
if (C.l !== l) continue;
const q = enLazo(l, this.reloj + C.fase);
if (Math.abs(q.x - p.x) > RADIO || Math.abs(q.z - p.z) > RADIO) continue;
if (!this.mundo.sectores.has(this.mundo.idSector(q.x, q.z))) continue;
const o = this.ocultar; if (o && Math.hypot(q.x - o.x, q.y - 2.5 - o.y, q.z - o.z) < 4) continue;
this._v.set(q.x, q.y, -q.z); this._e.set(0, Math.PI - q.rumbo, 0.03 * Math.min(1, q.vel / VEL) * Math.sin(this.reloj * 1.3 + C.mece), 'XYZ');
this._q.setFromEuler(this._e); this._m.compose(this._v, this._q, this._s);
this.malla.setMatrixAt(n, this._m); this.malla.setColorAt(n, this._c); n++;
}
}
this.malla.count = n; this.malla.instanceMatrix.needsUpdate = true; if (this.malla.instanceColor) this.malla.instanceColor.needsUpdate = true;
}
estado() { return { cabinas: this.capacidad, visibles: this.malla ? this.malla.count : 0, lineas: (this.lineas || []).map(l => l.id) }; }
}
