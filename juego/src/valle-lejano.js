import { THREE, MUNDO_CURVO, RC_CURVA } from './motor.js';
import { NOCHE } from './mundo.js';
const HUNDIR = 9;
const azar = (a, b) => { let h = Math.imul(a | 0, 73856093) ^ Math.imul(b | 0, 19349663); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const crudo = hex => { const n = parseInt(hex.slice(1), 16); return new THREE.Color().setRGB((n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); };
const MONTE = ['#3a844b', '#327642', '#2c683a', '#58735a'].map(crudo);
const SUELO = [null, ...['#b0663f', '#c39878', '#d4cfc4', '#9aa0a2'].map(crudo)];
export function motivoValleLejanoInvalido(s) {
if (!s || typeof s !== 'object') return 'sin datos';
if (![s.x0, s.z0, s.paso].every(Number.isFinite) || s.paso <= 0) return 'origen o paso inválidos';
if (!Number.isInteger(s.nx) || !Number.isInteger(s.nz) || s.nx < 2 || s.nz < 2 || s.nx * s.nz > 250000) return 'rejilla inválida';
if (!Array.isArray(s.alturas_m) || s.alturas_m.length !== s.nx * s.nz || !s.alturas_m.every(Number.isFinite)) return 'alturas inválidas';
if (typeof s.suelo !== 'string' || s.suelo.length !== s.nx * s.nz || /[^0-4]/.test(s.suelo)) return 'suelo inválido';
if (!Array.isArray(s.bloques) || s.bloques.length % 7 || !s.bloques.every(Number.isFinite)) return 'bloques inválidos';
if (!Array.isArray(s.colores) || !s.colores.every(c => /^#[0-9a-f]{6}$/i.test(c))) return 'colores inválidos';
return null;
}
export function geometriaValleLejano(s) {
const motivo = motivoValleLejanoInvalido(s); if (motivo) throw new RangeError('Valle lejano inválido: ' + motivo);
const { nx, nz, paso, x0, z0, alturas_m: H } = s, pos = [], col = [], idx = [], c = new THREE.Color();
let hMin = Infinity; for (const h of H) if (h < hMin) hMin = h;
for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
const k = j * nx + i, h = H[k], u = +s.suelo[k];
pos.push(x0 + i * paso, h - HUNDIR, -(z0 + j * paso));
if (u) c.copy(SUELO[u]);
else { const t = Math.max(0, Math.min(1, (h - hMin - 250) / 1900)), a = Math.min(2, Math.floor(t * 3)); c.copy(MONTE[a]).lerp(MONTE[a + 1], t * 3 - a); }
c.multiplyScalar(0.9 + 0.2 * azar(i, j)); col.push(c.r, c.g, c.b);
}
for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, e = a + nx, f = e + 1; idx.push(a, b, e, b, f, e); }
const colores = s.colores.map(crudo), techo = new THREE.Color();
const v = (x, y, z, k) => { pos.push(x, y, z); col.push(k.r, k.g, k.b); return pos.length / 3 - 1; };
for (let n = 0; n < s.bloques.length; n += 7) {
const [x, z, an, la, alto, base, ci] = s.bloques.slice(n, n + 7), muro = (colores[ci] || colores[0]).clone().multiplyScalar(0.8 + 0.16 * azar(n, 7));
techo.copy(muro).multiplyScalar(0.8);
const xa = x - an / 2, xb = x + an / 2, za = -(z - la / 2), zb = -(z + la / 2), y0 = base - 1, y1 = base + alto;
for (const [p0, p1, k] of [[[xa, za], [xb, za], muro], [[xb, zb], [xa, zb], muro], [[xa, zb], [xa, za], muro], [[xb, za], [xb, zb], muro]]) {
const a = v(p0[0], y0, p0[1], k), b = v(p1[0], y0, p1[1], k), e = v(p0[0], y1, p0[1], k), f = v(p1[0], y1, p1[1], k); idx.push(a, b, e, b, f, e);
}
const a = v(xa, y1, za, techo), b = v(xb, y1, za, techo), e = v(xa, y1, zb, techo), f = v(xb, y1, zb, techo); idx.push(a, b, e, b, f, e);
}
return { pos, col, idx, vertices: pos.length / 3, bloques: s.bloques.length / 7 };
}
export function trozosDe(g, s, lado = 24) {
const m = new Map(), L = s.paso * lado, { pos, idx } = g;
for (let k = 0; k < idx.length; k += 3) {
const a = idx[k] * 3, b = idx[k + 1] * 3, c = idx[k + 2] * 3, x = (pos[a] + pos[b] + pos[c]) / 3, z = -(pos[a + 2] + pos[b + 2] + pos[c + 2]) / 3;
const q = Math.floor((x - s.x0) / L) + ',' + Math.floor((z - s.z0) / L); let t = m.get(q);
if (!t) m.set(q, t = { idx: [], caja: [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity] });
t.idx.push(idx[k], idx[k + 1], idx[k + 2]);
for (const p of [a, b, c]) for (let e = 0; e < 3; e++) { if (pos[p + e] < t.caja[e]) t.caja[e] = pos[p + e]; if (pos[p + e] > t.caja[e + 3]) t.caja[e + 3] = pos[p + e]; }
}
return [...m.values()];
}
const _vista = new THREE.Frustum(), _mat = new THREE.Matrix4(), _caja = new THREE.Box3();
export class ValleLejano {
constructor({ escena, base = '../mundo/valle/ciudad/' }) {
this.escena = escena; this.base = base; this.malla = null; this._cargando = null; this.visible = false; this.datos = null;
this.u = {
uCentro: { value: new THREE.Vector2() }, uHueco: { value: 0 }, uMascara: { value: null }, uCelda: { value: 0 },
uMosaico: { value: null }, uMosaicoRect: { value: new THREE.Vector4(0, 0, 0, 0) }, uSueloN: { value: 0 }, uNoche: NOCHE.uNoche
};
}
async preparar() {
if (this.malla) return true;
if (!this._cargando) this._cargando = (async () => {
try {
const r = await fetch(this.base + 'silueta.json'); if (!r.ok) return false;
const datos = await r.json(), g = geometriaValleLejano(datos), geo = new THREE.BufferGeometry(); this.datos = datos;
this.u.uSueloN.value = datos.nx * datos.nz;
geo.setAttribute('position', new THREE.Float32BufferAttribute(g.pos, 3));
geo.setAttribute('color', new THREE.Float32BufferAttribute(g.col, 3));
geo.setIndex(g.idx); geo.computeVertexNormals(); geo.computeBoundingSphere();
const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
mat.onBeforeCompile = sh => {
Object.assign(sh.uniforms, this.u);
sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vPlanta; uniform int uSueloN; varying float vRcSuelo; varying float vRcMuro;').replace('#include <begin_vertex>', [
'#include <begin_vertex>',
'vPlanta = (modelMatrix * vec4(transformed, 1.0)).xz;',
'vRcSuelo = gl_VertexID < uSueloN ? 1.0 : 0.0; vRcMuro = (1.0 - vRcSuelo) * step(abs(normal.y), 0.5);'
].join('\n'));
sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vPlanta; uniform vec2 uCentro; uniform float uHueco; uniform sampler2D uMascara; uniform float uCelda;\nuniform sampler2D uMosaico; uniform vec4 uMosaicoRect; uniform float uNoche; varying float vRcSuelo; varying float vRcMuro;').replace('void main() {', [
'void main() {',
'\tif (uHueco > 0.0 && distance(vPlanta, uCentro) < uHueco) discard;',
'\tif (uCelda > 0.0) { ivec2 c = ivec2(floor(vPlanta.x / uCelda), floor(-vPlanta.y / uCelda)); ivec2 t = textureSize(uMascara, 0);',
'\t\tif (c.x >= 0 && c.y >= 0 && c.x < t.x && c.y < t.y) { vec4 m = texelFetch(uMascara, c, 0); if (m.r + m.g > 0.5) discard; } }'
].join('\n')).replace('#include <color_fragment>', [
'#include <color_fragment>',
'\tvec2 rcQ = vec2(vPlanta.x - uMosaicoRect.x, uMosaicoRect.y + uMosaicoRect.w + vPlanta.y) / max(uMosaicoRect.zw, vec2(1.0));',
'\tvec4 rcM = texture(uMosaico, clamp(rcQ, 0.0, 1.0));',
'\tfloat rcA = rcM.a * vRcSuelo * step(0.5, uMosaicoRect.z) * step(0.0, rcQ.x) * step(rcQ.x, 1.0) * step(0.0, rcQ.y) * step(rcQ.y, 1.0);',
'\tdiffuseColor.rgb = mix(diffuseColor.rgb, rcM.rgb, rcA);'
].join('\n')).replace('#include <emissivemap_fragment>', [
'#include <emissivemap_fragment>',
'\tif (uNoche > 0.01) {',
'\t\tvec3 t = diffuseColor.rgb;',
'\t\tfloat via = step(0.025, t.b - t.r) * step(t.g, t.b + 0.02) * step(t.b - t.r, 0.16) * step(dot(t, vec3(0.33)), 0.45);',
'\t\tfloat verde = step(t.r + 0.04, t.g) * step(t.b + 0.04, t.g);',
'\t\ttotalEmissiveRadiance += (vec3(1.0, 0.6, 0.24) * via * 0.85 + vec3(1.0, 0.8, 0.5) * 0.12 * (1.0 - via) * (1.0 - verde)) * uNoche * rcA;',
'\t\ttotalEmissiveRadiance += vec3(1.0, 0.76, 0.42) * (0.36 * 0.56 * 0.54 * 1.1) * uNoche * vRcMuro;',
'\t}'
].join('\n'));
};
const m = new THREE.Group(); m.name = 'valle-lejano'; m.matrixAutoUpdate = false; m.updateMatrix(); m.visible = this.visible;
for (const t of trozosDe(g, datos)) {
const gt = new THREE.BufferGeometry(); for (const a in geo.attributes) gt.setAttribute(a, geo.attributes[a]);
gt.setIndex(new THREE.BufferAttribute(Uint32Array.from(t.idx), 1)); gt.boundingSphere = geo.boundingSphere;
const h = new THREE.Mesh(gt, mat); h.name = 'valle-lejano-trozo'; h.castShadow = h.receiveShadow = false; h.matrixAutoUpdate = false; h.updateMatrix();
h.frustumCulled = false; h.userData.caja = t.caja; m.add(h);
}
this.material = mat; m.userData.valleLejano = { vertices: g.vertices, bloques: g.bloques, trozos: m.children.length };
this.malla = m; this.escena.add(m); return true;
} catch (e) { console.warn('valle lejano:', e); return false; }
})();
return this._cargando;
}
altura(x, z) {
const s = this.datos; if (!s) return null;
const fx = (x - s.x0) / s.paso, fz = (z - s.z0) / s.paso, i = Math.floor(fx), j = Math.floor(fz);
if (i < 0 || j < 0 || i >= s.nx - 1 || j >= s.nz - 1) return null;
const H = s.alturas_m, k = j * s.nx + i, u = fx - i, v = fz - j;
return H[k] * (1 - u) * (1 - v) + H[k + 1] * u * (1 - v) + H[k + s.nx] * (1 - u) * v + H[k + s.nx + 1] * u * v;
}
centro(x, z, radio) { this.u.uCentro.value.set(x, -z); this.u.uHueco.value = Math.max(0, radio); }
mostrar(si) { this.visible = !!si; if (this.malla) this.malla.visible = this.visible; }
recortar(camara) {
if (!this.malla || !this.visible) return 0;
camara.updateMatrixWorld(); _vista.setFromProjectionMatrix(_mat.multiplyMatrices(camara.projectionMatrix, camara.matrixWorldInverse));
const k = this.material.defines && 'RC_PLANO' in this.material.defines ? 0 : MUNDO_CURVO * (1 - RC_CURVA.x), X = camara.position.x, Z = camara.position.z; let n = 0;
for (const h of this.malla.children) {
const [x0, y0, z0, x1, y1, z1] = h.userData.caja, dx = Math.max(Math.abs(X - x0), Math.abs(X - x1)), dz = Math.max(Math.abs(Z - z0), Math.abs(Z - z1));
_caja.min.set(x0, y0 - k * (dx * dx + dz * dz), z0); _caja.max.set(x1, y1, z1);
if (h.visible = _vista.intersectsBox(_caja)) n++;
}
return n;
}
usarMascara(textura, celda) { this.u.uMascara.value = textura; this.u.uCelda.value = textura ? celda : 0; }
usarMosaico(textura, rect) { this.u.uMosaico.value = textura || null; if (textura && rect) this.u.uMosaicoRect.value.set(rect[0], rect[1], rect[2], rect[3]); else this.u.uMosaicoRect.value.set(0, 0, 0, 0); }
estado() { return { lista: !!this.malla, visible: this.visible, ...(this.malla ? this.malla.userData.valleLejano : {}) }; }
soltar() { if (!this.malla) return; this.malla.removeFromParent(); for (const h of this.malla.children) h.geometry.dispose(); this.material.dispose(); this.malla = null; this._cargando = null; }
}
