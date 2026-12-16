import { THREE } from './motor.js';
import { faseEje } from './trafico-principal.js';
export const LAMPARAS = Object.freeze([
Object.freeze({ fase: 'rojo', y: 3.55, color: '#ff3b30', forma: 'cuadrado' }),
Object.freeze({ fase: 'ambar', y: 3.25, color: '#ffb000', forma: 'rombo' }),
Object.freeze({ fase: 'verde', y: 2.95, color: '#12d39b', forma: 'circulo' }),
]);
export const APAGADA = '#2a2f35', FRENTE = 0.137, ALCANCE = 220;
function forma(nombre) {
if (nombre === 'cuadrado') return new THREE.BoxGeometry(0.2, 0.2, 0.02);
if (nombre === 'rombo') return new THREE.BoxGeometry(0.16, 0.16, 0.02).rotateZ(Math.PI / 4);
return new THREE.CylinderGeometry(0.1, 0.1, 0.02, 16).rotateX(Math.PI / 2);
}
export class LucesSemaforo {
constructor(escena, mundo, { tope = 400 } = {}) {
this.mundo = mundo; this.tope = tope; this.reloj = 0; this.revision = -1; this.centro = null; this.lista = []; this.fases = []; this._t = 0;
this.mallas = LAMPARAS.map(L => {
const m = new THREE.InstancedMesh(forma(L.forma), new THREE.MeshBasicMaterial({ color: 0xffffff }), tope);
m.name = 'semaforos-' + L.fase; m.count = 0; m.frustumCulled = false;
m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
escena.add(m); return m;
});
this._m = new THREE.Matrix4(); this._r = new THREE.Matrix4(); this._l = new THREE.Matrix4();
this.encendida = LAMPARAS.map(L => new THREE.Color(L.color)); this.apagada = new THREE.Color(APAGADA);
}
_elegir(x, zs) {
const radio = Math.min(this.mundo.decoradoHasta || 160, ALCANCE), out = [];
for (const f of this.mundo.lucesSemaforo.values()) { const d = Math.hypot(f[0] - x, f[2] - zs); if (d < radio) out.push([d, f]); }
out.sort((a, b) => a[0] - b[0]);
return out.slice(0, this.tope).map(o => o[1]);
}
_armar() {
for (const [k, L] of LAMPARAS.entries()) {
const m = this.mallas[k];
this.lista.forEach((f, i) => {
this._m.makeTranslation(f[0], f[1], -f[2]).multiply(this._r.makeRotationY(f[3])).multiply(this._l.makeTranslation(0, L.y, FRENTE));
m.setMatrixAt(i, this._m);
});
m.count = this.lista.length; m.instanceMatrix.needsUpdate = true;
}
this.fases = new Array(this.lista.length).fill(null); this._t = 0;
}
actualizar(dt, t, p) {
this.reloj += dt;
const M = this.mundo; if (!M.lucesSemaforo || !p) return;
if (M.revisionSemaforos !== this.revision || !this.centro || Math.hypot(p.x - this.centro[0], p.z - this.centro[1]) > 20) {
this.revision = M.revisionSemaforos; this.centro = [p.x, p.z]; this.lista = this._elegir(p.x, p.z); this._armar();
}
if ((this._t -= dt) > 0) return; this._t = 0.1;
const reloj = Number.isFinite(t) ? t : this.reloj; let cambio = false;
for (let i = 0; i < this.lista.length; i++) {
const fase = faseEje(reloj, this.lista[i][5], this.lista[i][6] || 0);
if (this.fases[i] === fase) continue;
this.fases[i] = fase; cambio = true;
for (const [k, L] of LAMPARAS.entries()) this.mallas[k].setColorAt(i, L.fase === fase ? this.encendida[k] : this.apagada);
}
if (cambio) for (const m of this.mallas) if (m.instanceColor) m.instanceColor.needsUpdate = true;
}
estado() {
const fases = {}; for (const f of this.fases) if (f) fases[f] = (fases[f] || 0) + 1;
return { semaforos: this.lista.length, fases };
}
}
