import { THREE } from './motor.js';
import { enLazo } from './cabinas.js';
const OJO = 1.95, LADO = 2.4, RAPIDO = 5, MIN_VEL = 5, MAX_ACEL = 14, MEZCLA = 1.2, ADELANTE = 30, ABAJO = 9;
export class PaseoCable {
constructor({ cabinas }) {
this.cabinas = cabinas; this.activo = false; this.llegando = false; this.trans = 0; this.q = null; this.alTerminar = null; this.alLlegar = null; this.enEstacion = false;
this._ojo = new THREE.Vector3(); this._mira = new THREE.Vector3(); this._ojo0 = new THREE.Vector3(); this._mira0 = new THREE.Vector3(); this._v = new THREE.Vector3();
}
plan(desde, hasta) {
const C = this.cabinas; if (!C || !C.listo || !C.lineas) return null;
for (const l of C.lineas) {
if (l.id !== desde.linea) continue;
const A = l.apoyos, de = e => A.findIndex(a => a.estacion === e.nombre && Math.hypot(a.x - e.posicion[0], a.z - e.posicion[1]) < 1);
const i = de(desde), j = de(hasta); if (i < 0 || j < 0 || i === j) continue;
const d = j > i ? 1 : -1;
const junto = (a, b, en) => { const L = Math.hypot(b.x - a.x, b.z - a.z) || 1, ux = (b.x - a.x) / L, uz = (b.z - a.z) / L; return { x: en.x - uz * LADO, z: en.z + ux * LADO, ux, uz }; };
const buscar = o => {
let mejor = -1, dm = 3;
for (let k = 0; k < l.pts.length; k++) {
const p = l.pts[k], q = l.pts[(k + 1) % l.pts.length], dd = Math.hypot(p[0] - o.x, p[2] - o.z);
if (dd < dm && (q[0] - p[0]) * o.ux + (q[2] - p[2]) * o.uz > 0) { dm = dd; mejor = k; }
}
return mejor < 0 ? null : l.t[mejor];
};
const ts = buscar(junto(A[i], A[i + d], A[i])), tf0 = buscar(junto(A[j - d], A[j], A[j]));
if (ts == null || tf0 == null) continue;
const tf = tf0 > ts ? tf0 : tf0 + l.vuelta;
return { l, ts, tf, desde, hasta };
}
return null;
}
iniciar(desde, hasta, cam) {
if (this.activo && !this.enEstacion) return false;
const P = this.plan(desde, hasta); if (!P) return false;
P.fase = P.ts - this.cabinas.reloj;
this.P = P; this.activo = true; this.enEstacion = false; this.llegando = false; this.trans = 0; this.q = enLazo(P.l, P.ts);
this._ojo0.copy(cam.position); cam.getWorldDirection(this._v); this._mira0.copy(cam.position).addScaledVector(this._v, ADELANTE);
this._marcar();
return true;
}
_marcar() { const q = this.q, C = this.cabinas; C.acelerar = Math.min(MAX_ACEL, Math.max(RAPIDO, MIN_VEL / Math.max(0.05, q.vel))); C.ocultar = { x: q.x, y: q.y - OJO, z: q.z }; }
paso(dt) {
if (!this.activo || this.llegando || this.enEstacion) return;
const P = this.P, tau = this.cabinas.reloj + P.fase;
this.trans = Math.min(1, this.trans + dt / MEZCLA);
if (tau >= P.tf) {
this.q = enLazo(P.l, P.tf);
if (this.alLlegar) { const f = this.alLlegar; this.alLlegar = null; this.enEstacion = true; this.cabinas.acelerar = 1; f(P.hasta); return; }
this.terminar(); return;
}
this.q = enLazo(P.l, tau); this._marcar();
}
terminar() {
if (!this.activo || this.llegando) return;
this.llegando = true; this.cabinas.acelerar = 1;
const fin = this.alTerminar; Promise.resolve(fin ? fin(this.P.hasta) : null).catch(e => console.warn(e)).finally(() => this.cerrar());
}
bajarse() { if (!this.enEstacion) return; this.enEstacion = false; this.terminar(); }
soltar() { this.enEstacion = false; this.cerrar(); }
cerrar() { this.activo = false; this.llegando = false; this.enEstacion = false; this.cabinas.acelerar = 1; this.cabinas.ocultar = null; this.alTerminar = null; this.alLlegar = null; this.accion = null; this.textoAccion = undefined; }
punto() { const q = this.q; return { x: q.x, y: q.y - OJO, z: q.z }; }
camara(cam) {
const q = this.q; if (!q) return;
const fx = Math.sin(q.rumbo), fz = Math.cos(q.rumbo), k = this.trans * this.trans * (3 - 2 * this.trans);
this._ojo.set(q.x, q.y - OJO, -q.z); this._mira.set(q.x + fx * ADELANTE, q.y - OJO - ABAJO, -(q.z + fz * ADELANTE));
cam.position.lerpVectors(this._ojo0, this._ojo, k); this._v.lerpVectors(this._mira0, this._mira, k); cam.lookAt(this._v);
}
estado() {
if (!this.activo) return { activo: false };
const P = this.P, tau = this.cabinas.reloj + P.fase;
return { activo: true, enEstacion: this.enEstacion, llegando: this.llegando, linea: P.l.id, desde: P.desde.nombre, hasta: P.hasta.nombre, avance: Math.min(1, Math.max(0, (tau - P.ts) / (P.tf - P.ts))), x: this.q.x, z: this.q.z, y: this.q.y - OJO, acelerar: this.cabinas.acelerar };
}
}
