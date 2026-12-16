import * as THREE from './three.js';
import { TIPOS_UTILERIA } from '../fisica/utileria.js';
const NARANJA = new THREE.Color(0xe8662a), BLANCO = new THREE.Color(0xf2f0e8);
function geoCono(t) {
const g = new THREE.ConeGeometry(t.radio * 0.8, t.alto * 0.94, 14, 8, true), pos = g.attributes.position, col = [];
for (let i = 0; i < pos.count; i++) { const f = (pos.getY(i) + t.alto * 0.47) / (t.alto * 0.94), c = f > 0.45 && f < 0.62 ? BLANCO : NARANJA; col.push(c.r, c.g, c.b); }
g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.translate(0, t.alto * 0.03, 0); return g;
}
function juntar(partes) {
const pos = [], nor = [], col = [];
for (const [g0, color, dy, plana] of partes) {
const g = g0.index ? g0.toNonIndexed() : g0;
g.translate(0, dy, 0); if (plana) g.computeVertexNormals();
const p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color;
for (let i = 0; i < p.count; i++) {
pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i));
if (c) col.push(c.getX(i), c.getY(i), c.getZ(i)); else col.push(color.r, color.g, color.b);
}
if (g !== g0) g.dispose(); g0.dispose();
}
const g = new THREE.BufferGeometry();
g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeBoundingBox(); g.computeBoundingSphere(); return g;
}
export class CapaUtileria {
constructor(utileria) {
this.u = utileria; this.raiz = new THREE.Group(); this.raiz.name = 'Utilería liviana'; this.cerrada = false;
const T = TIPOS_UTILERIA, color = hex => new THREE.Color(hex);
const formas = {
cono: juntar([[geoCono(T.cono), null, 0], [new THREE.BoxGeometry(T.cono.radio * 1.9, 0.04, T.cono.radio * 1.9), color(0x2b2b2b), -T.cono.alto / 2 + 0.02]]),
caja: juntar([[new THREE.BoxGeometry(T.caja.radio * 1.7, T.caja.alto, T.caja.radio * 1.4), color(0xb48a57), 0]]),
matera: juntar([[new THREE.CylinderGeometry(T.matera.radio * 0.85, T.matera.radio * 0.65, 0.42, 12), color(0xa8532f), -T.matera.alto / 2 + 0.21],
[new THREE.IcosahedronGeometry(T.matera.radio * 0.82, 1), color(0x4d7a3a), T.matera.alto / 2 - T.matera.radio * 0.82, true]]),
};
this.material = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.8 });
this.lugar = []; this.libres = { cono: [], caja: [], matera: [] }; this.ocupado = { cono: [], caja: [], matera: [] }; this.alto = { cono: 0, caja: 0, matera: 0 };
const cuenta = { cono: 0, caja: 0, matera: 0 };
for (const q of utileria.piezas) if (q) cuenta[q.tipo]++;
this.capacidad = Object.fromEntries(Object.keys(cuenta).map(tipo => [tipo, Math.max(4, cuenta[tipo])]));
this.lotes = {};
for (const [tipo, geo] of Object.entries(formas)) {
const o = new THREE.InstancedMesh(geo, this.material, this.capacidad[tipo]); o.count = 0; o.frustumCulled = false;
o.castShadow = true; o.receiveShadow = false; o.name = 'Utilería · ' + tipo;
this.raiz.add(o); this.lotes[tipo] = [o];
}
this._o = new THREE.Object3D(); this._qv = new THREE.Quaternion(); this._qr = new THREE.Quaternion(); this._eje = new THREE.Vector3(); this._y = new THREE.Vector3(0, 1, 0);
this._cero = new THREE.Matrix4().makeScale(0, 0, 0);
for (const q of utileria.piezas) if (q) this._poner(q);
for (const tipo of Object.keys(this.lotes)) this._marcar(tipo);
utileria.tomarCambios(); utileria.tomarQuitadas?.();
}
_lugar(q) {
const l = this.lugar[q.i];
if (l && l.tipo === q.tipo) return l.k;
if (l) this._soltar(q.i);
const tipo = q.tipo, k = this.libres[tipo].length ? this.libres[tipo].pop() : this.alto[tipo]++;
if (k >= this.capacidad[tipo]) this._crecer(tipo, k + 1);
this.ocupado[tipo][k] = true; this.lugar[q.i] = { tipo, k }; return k;
}
_soltar(i) {
const l = this.lugar[i]; if (!l) return null;
const tipo = l.tipo, ocupado = this.ocupado[tipo], libres = this.libres[tipo];
for (const malla of this.lotes[tipo]) malla.setMatrixAt(l.k, this._cero);
ocupado[l.k] = false; this.lugar[i] = undefined;
let a = this.alto[tipo]; while (a > 0 && !ocupado[a - 1]) a--;
if (a < this.alto[tipo]) { this.alto[tipo] = a; ocupado.length = a; }
if (l.k < a) { let j = libres.length; while (j > 0 && libres[j - 1] < l.k) j--; libres.splice(j, 0, l.k); }
while (libres.length && libres[0] >= a) libres.shift();
return tipo;
}
_crecer(tipo, minimo) {
const cap = Math.max(minimo, this.capacidad[tipo] * 2);
this.lotes[tipo] = this.lotes[tipo].map(vieja => {
const o = new THREE.InstancedMesh(vieja.geometry, vieja.material, cap);
o.instanceMatrix.array.set(vieja.instanceMatrix.array); o.count = vieja.count;
for (const c of ['frustumCulled', 'castShadow', 'receiveShadow', 'name']) o[c] = vieja[c];
this.raiz.remove(vieja); vieja.dispose(); this.raiz.add(o); return o;
});
this.capacidad[tipo] = cap;
}
_marcar(tipo) { for (const o of this.lotes[tipo]) { o.count = this.alto[tipo]; o.instanceMatrix.needsUpdate = true; } }
_poner(q) {
const o = this._o, t = q.t, s = Math.sin(q.inclinacion), c = Math.cos(q.inclinacion), k = this._lugar(q);
const centro = q.y + (t.alto / 2) * Math.abs(c) + t.radio * Math.abs(s) * (q.tipo === 'caja' ? t.alto / (2 * t.radio) : 1);
this._eje.set(Math.cos(q.eje), 0, -Math.sin(q.eje)); this._qv.setFromAxisAngle(this._eje, q.inclinacion); this._qr.setFromAxisAngle(this._y, q.rumbo);
o.quaternion.copy(this._qv).multiply(this._qr); o.scale.setScalar(Math.max(1e-4, q.escala));
o.position.set(q.x, centro, q.z); o.updateMatrix();
for (const malla of this.lotes[q.tipo]) malla.setMatrixAt(k, o.matrix);
}
actualizar() {
if (this.cerrada) return 0;
const quitadas = this.u.tomarQuitadas ? this.u.tomarQuitadas() : [], tocados = new Set();
for (const i of quitadas) { const tipo = this._soltar(i); if (tipo) tocados.add(tipo); }
const cambios = this.u.tomarCambios();
for (const q of cambios) { this._poner(q); tocados.add(q.tipo); }
for (const tipo of tocados) this._marcar(tipo);
return cambios.length + quitadas.length;
}
cerrar() {
if (this.cerrada) return; this.cerrada = true; this.raiz.removeFromParent();
for (const lista of Object.values(this.lotes)) for (const o of lista) { o.geometry.dispose(); o.dispose(); }
this.material.dispose(); this.raiz.clear();
}
}
