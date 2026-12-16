import * as THREE from '../three.js';
import { Malla, rgb } from './malla.js';
import { C } from './vehiculos.js';
const { DK, GR, WH } = C;
export const CAMISETA = '#fe01fe', PIEL = '#01fe01';
const PANTALON = '#1b4459', PELO = '#2b2112', OREJA = '#7a4f2a', COLLAR = '#c0191c', HOCICO = '#f4f1e6';
const [cR, cG, cB] = rgb(CAMISETA), [pR, pG, pB] = rgb(PIEL);
const igual = (a, b) => Math.abs(a - b) < 1e-3;
export function geometriaConMiembros(partes) {
const geos = partes.map(p => ({ g: p.malla.geometria(), miembro: p.miembro || 0, pivote: p.pivote || [0, 0, 0] }));
const tot = geos.reduce((s, q) => s + q.g.attributes.position.count, 0);
const pos = new Float32Array(tot * 3), nor = new Float32Array(tot * 3), col = new Float32Array(tot * 3), emi = new Float32Array(tot);
const parte = new Float32Array(tot), miembro = new Float32Array(tot), pivote = new Float32Array(tot * 3);
let o = 0;
for (const { g, miembro: mb, pivote: pv } of geos) {
const n = g.attributes.position.count, c = g.attributes.color.array;
pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); col.set(c, o * 3);
if (g.attributes.emisivo) emi.set(g.attributes.emisivo.array, o);
for (let i = 0; i < n; i++) {
const r = c[i * 3], gg = c[i * 3 + 1], b = c[i * 3 + 2], k = o + i;
const p = igual(r, cR) && igual(gg, cG) && igual(b, cB) ? 1 : igual(r, pR) && igual(gg, pG) && igual(b, pB) ? 2 : 0;
parte[k] = p; if (p) { col[k * 3] = 1; col[k * 3 + 1] = 1; col[k * 3 + 2] = 1; }
miembro[k] = mb; pivote[k * 3] = pv[0]; pivote[k * 3 + 1] = pv[1]; pivote[k * 3 + 2] = pv[2];
}
g.dispose(); o += n;
}
const g = new THREE.BufferGeometry();
g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('emisivo', new THREE.BufferAttribute(emi, 1));
g.setAttribute('parte', new THREE.BufferAttribute(parte, 1)); g.setAttribute('miembro', new THREE.BufferAttribute(miembro, 1));
g.setAttribute('pivote', new THREE.BufferAttribute(pivote, 3));
g.computeBoundingBox(); g.computeBoundingSphere();
return g;
}
export function conMiembros(material, uT) {
const antes = material.onBeforeCompile;
material.onBeforeCompile = (sh, r) => {
antes.call(material, sh, r);
sh.uniforms.uMiembros = uT;
sh.vertexShader = 'attribute float parte;\nattribute float miembro;\nattribute vec3 pivote;\nattribute vec4 aPaso;\nattribute vec3 aPiel;\nuniform float uMiembros;\n' + sh.vertexShader
.replace('#include <color_vertex>', `#if defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	if ( parte > 0.5 && parte < 1.5 ) vColor.xyz = instanceColor.xyz;
#endif
	if ( parte > 1.5 ) vColor.xyz = aPiel;`)
.replace('#include <begin_vertex>', `#include <begin_vertex>
	if ( miembro != 0.0 ) {
		float k = abs( miembro ), s = sign( miembro ), mueve = step( 0.0001, aPaso.z );
		float a = sin( uMiembros * aPaso.y + aPaso.x ) * s;
		float rx = 0.0, rz = 0.0, ry = 0.0;
		if ( k < 1.5 ) rx = aPaso.z * a;
		else if ( k < 2.5 ) { rx = 0.2 + 0.15 * a * mueve; rz = s * ( 0.12 + 0.18 * max( 0.0, a ) * mueve ); }
		else if ( k < 4.5 ) ry = 0.55 * aPaso.w * sin( uMiembros * 13.0 + aPaso.x );
		else rx = aPaso.w * ( 0.55 + 0.45 * sin( uMiembros * 3.0 + aPaso.x ) );
		vec3 q = transformed - pivote;
		float c = cos( rz ), sn = sin( rz ); q.xy = vec2( c * q.x - sn * q.y, sn * q.x + c * q.y );
		c = cos( rx ); sn = sin( rx ); q.yz = vec2( c * q.y - sn * q.z, sn * q.y + c * q.z );
		c = cos( ry ); sn = sin( ry ); q.xz = vec2( c * q.x + sn * q.z, - sn * q.x + c * q.z );
		transformed = q + pivote;
	}`);
};
const clave = material.customProgramCacheKey;
material.customProgramCacheKey = () => clave.call(material) + '-miembros-b4';
return material;
}
function pierna(sx, patina) {
const m = new Malla();
m.en(sx * 0.1, 0.95, 0, 0, 0, 0, 1, 1, 1, q => {
q.caja(0, -0.44, 0, 0.14, 0.88, 0.15, PANTALON); q.caja(0, -0.9, -0.05, 0.14, 0.09, 0.25, WH);
if (patina) { q.caja(0, -0.99, 0, 0.04, 0.05, 0.32, GR); for (const z of [-0.12, -0.04, 0.04, 0.12]) q.rueda(0, -1.0, z, 0.04, 0.03, '#39c8ff', 6); }
});
return { malla: m, miembro: sx * (patina ? 2 : 1), pivote: [sx * 0.1, 0.95, 0] };
}
function corredor(patina) {
const m = new Malla();
m.caja(0, 0.93, 0, 0.34, 0.16, 0.22, PANTALON);
m.en(0, 1.0, 0, 0, patina ? -0.7 : -0.15, 0, 1, 1, 1, q => {
q.caja(0, 0.28, 0, 0.38, 0.52, 0.24, CAMISETA); q.ico(0, 0.7, 0, 0.15, PIEL);
q.domo(0, 0.74, 0, 0.165, 8, 2, patina ? CAMISETA : PELO); q.caja(0, 0.74, -0.08, 0.32, 0.04, 0.2, patina ? DK : CAMISETA);
for (const sx of [-1, 1]) q.en(sx * 0.24, 0.5, 0, 0, patina ? 0.4 : 0.9 * sx, 0, 1, 1, 1, a => a.caja(0, -0.22, 0, 0.1, 0.46, 0.11, PIEL));
});
return [{ malla: m }, pierna(-1, patina), pierna(1, patina)];
}
function disco(m, x, y, z, r, col, n = 8, e = 0.5) {
for (let i = 0; i < n; i++) {
const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2;
m.tri([x, y, z], [x + Math.cos(a0) * r, y + Math.sin(a0) * r, z], [x + Math.cos(a1) * r, y + Math.sin(a1) * r, z], col, e);
}
}
export const GENTE_CALLE = {
venta(v = 0) {
v = ((v | 0) % 3 + 3) % 3;
const m = new Malla(), base = ['#ffd23a', '#2f8a3f', '#ff5a2a'][v], aw = [['#ffc23a', '#c49a2c', '#c0191c'][v], WH], top = '#c49a6c';
for (const sx of [-1, 1]) for (const sz of [-1, 1]) m.caja(sx * 0.6, 0.95, sz * 0.6, 0.06, 1.9, 0.06, DK);
m.caja(0, 0.45, 0.25, 1.2, 0.9, 0.7, base); m.caja(0, 0.93, 0.3, 1.3, 0.06, 0.8, top); m.caja(0, 0.3, 0.605, 1.18, 0.12, 0.02, WH);
for (let i = 0; i < 4; i++) m.caja(-0.525 + i * 0.35, 2.0, 0, 0.35, 0.12, 1.4, aw[i & 1]);
m.caja(0, 1.75, 0.62, 1.26, 0.41, 0.03, DK);
m.quad([-0.6, 1.575, 0.64], [0.6, 1.575, 0.64], [0.6, 1.925, 0.64], [-0.6, 1.925, 0.64], WH, 0.5);
const zf = 0.645;
if (v === 0) { disco(m, -0.3, 1.75, zf, 0.12, '#ff8a1a'); disco(m, 0, 1.75, zf, 0.12, '#ffd23a'); disco(m, 0.3, 1.75, zf, 0.12, '#9ad23a'); }
else if (v === 1) for (let i = 0; i < 4; i++) { const x = -0.33 + i * 0.22; m.quad([x - 0.035, 1.6, zf], [x + 0.035, 1.6, zf], [x + 0.035, 1.9, zf], [x - 0.035, 1.9, zf], i & 1 ? '#7a9a3a' : '#c4b04a', 0.5); }
else for (const x of [-0.22, 0.22]) { disco(m, x, 1.75, zf, 0.13, '#f0d68a'); m.quad([x - 0.09, 1.74, zf + 0.002], [x + 0.09, 1.74, zf + 0.002], [x + 0.09, 1.76, zf + 0.002], [x - 0.09, 1.76, zf + 0.002], '#8a5a32', 0.5); }
const Y = 0.96;
if (v === 0) {
m.cilindro(-0.15, Y, 0.3, 0.12, 0.32, 8, '#f5ea8a', 0.25); m.cilindro(-0.15, Y + 0.32, 0.3, 0.13, 0.03, 8, GR);
for (let i = 0; i < 4; i++) m.cilindro(0.15 + (i % 2) * 0.16, Y, 0.18 + (i >> 1) * 0.22, 0.045, 0.12, 6, '#fff6a0', 0.3);
for (let i = 0; i < 3; i++) m.ico(-0.45 + i * 0.09, Y + 0.05, 0.5, 0.05, '#9ad23a');
} else if (v === 1) {
m.caja(0.15, Y + 0.18, 0.3, 0.34, 0.36, 0.3, '#5a5f66'); m.en(0.15, Y + 0.24, 0.3, 0, 0, Math.PI / 2, 1, 1, 1, q => q.cilindro(0, -0.22, 0, 0.08, 0.44, 8, GR));
m.caja(0.39, Y + 0.24, 0.3, 0.04, 0.04, 0.24, DK); m.caja(0.39, Y + 0.24, 0.42, 0.04, 0.16, 0.04, DK);
m.cilindro(-0.3, Y, 0.35, 0.05, 0.13, 6, '#d7d06a', 0.3);
for (let i = 0; i < 5; i++) m.en(-0.75, 0.75, -0.3 + i * 0.12, 0, 0, -0.15 - i * 0.03, 1, 1, 1, q => q.caja(0, 0, 0, 0.05, 1.5, 0.05, i & 1 ? '#7a9a3a' : '#c4b04a'));
} else {
m.caja(0, Y + 0.08, 0.3, 0.8, 0.16, 0.5, DK); for (let i = 0; i < 5; i++) m.caja(-0.32 + i * 0.16, Y + 0.165, 0.3, 0.02, 0.01, 0.46, GR);
m.caja(0, Y + 0.17, 0.3, 0.6, 0.01, 0.36, '#ff5a2a', 0.5);
for (let i = 0; i < 6; i++) m.cilindro(-0.24 + (i % 3) * 0.24, Y + 0.17, 0.2 + (i > 2 ? 0.2 : 0), 0.08, 0.03, 8, '#f0d68a');
m.cilindro(0.5, Y, 0.45, 0.07, 0.14, 6, '#e8e4c4');
}
return m;
},
vendedor() {
const m = new Malla(), brazo = new Malla();
m.caja(0, 0.92, 0, 0.36, 0.16, 0.22, PANTALON); m.caja(0, 1.2, 0, 0.4, 0.44, 0.24, CAMISETA); m.caja(0, 1.46, 0, 0.11, 0.08, 0.11, PIEL);
m.ico(0, 1.56, 0, 0.13, PIEL); m.domo(0, 1.57, 0.01, 0.135, 8, 2, PELO); m.caja(0, 1.53, 0.09, 0.24, 0.12, 0.06, PELO);
for (const x of [-0.045, 0.045]) m.caja(x, 1.57, -0.125, 0.03, 0.03, 0.02, DK);
m.caja(-0.25, 1.15, 0, 0.1, 0.5, 0.11, CAMISETA); m.caja(-0.25, 0.85, 0, 0.08, 0.12, 0.09, PIEL);
brazo.caja(0.25, 1.25, 0, 0.1, 0.3, 0.11, CAMISETA); brazo.barra(0.25, 1.12, 0, 1.05, -0.24, 0.08, PIEL);
brazo.cilindro(0.25, 1.03, -0.27, 0.045, 0.13, 6, '#fff6a0', 0.3);
const partes = [{ malla: m }, { malla: brazo, miembro: 6, pivote: [0.25, 1.4, 0] }];
for (const sx of [-1, 1]) { const p = new Malla(); p.caja(sx * 0.1, 0.45, 0, 0.14, 0.82, 0.16, PANTALON); p.caja(sx * 0.1, 0.04, -0.04, 0.15, 0.08, 0.26, WH); partes.push({ malla: p, miembro: sx, pivote: [sx * 0.1, 0.86, 0] }); }
return partes;
},
trotador() { return corredor(false); },
patinadora() { return corredor(true); },
ciclista() {
const m = new Malla();
for (const z of [0.52, -0.52]) m.rueda(0, 0.34, z, 0.34, 0.04, '#2a2a30', 12);
m.barra(0, 0.36, -0.02, 0.95, -0.42, 0.06, GR); m.barra(0, 0.9, 0.12, 0.95, -0.42, 0.055, GR); m.barra(0, 0.36, -0.02, 0.92, 0.12, 0.055, GR); m.barra(0, 0.95, -0.42, 0.34, -0.52, 0.045, GR);
m.caja(0, 1.0, 0.1, 0.34, 0.16, 0.22, DK);
m.en(0, 1.08, 0.05, 0, -0.5, 0, 1, 1, 1, q => { q.caja(0, 0.3, 0, 0.4, 0.55, 0.26, CAMISETA); q.ico(0, 0.75, 0, 0.16, PIEL); q.domo(0, 0.79, 0, 0.18, 8, 2, CAMISETA); });
for (const sx of [-1, 1]) m.barra(sx * 0.22, 1.42, -0.2, 1.06, -0.46, 0.09, CAMISETA);
const partes = [{ malla: m }];
for (const sx of [-1, 1]) { const p = new Malla(); p.barra(sx * 0.1, 1.0, 0.1, 0.62, -0.18, 0.13, DK); p.barra(sx * 0.1, 0.62, -0.18, 0.25, -0.05, 0.11, DK); partes.push({ malla: p, miembro: sx, pivote: [sx * 0.1, 1.0, 0.1] }); }
return partes;
},
perro() {
const m = new Malla(), F = CAMISETA;
m.caja(0, 0.42, 0, 0.26, 0.24, 0.55, F); m.caja(0, 0.58, -0.36, 0.2, 0.2, 0.24, F); m.caja(0, 0.53, -0.5, 0.12, 0.09, 0.1, HOCICO); m.caja(0, 0.56, -0.56, 0.06, 0.05, 0.03, DK);
for (const sx of [-1, 1]) { m.caja(sx * 0.11, 0.66, -0.3, 0.05, 0.16, 0.09, OREJA); m.caja(sx * 0.06, 0.62, -0.48, 0.03, 0.03, 0.02, DK); }
m.caja(0, 0.5, -0.12, 0.27, 0.05, 0.06, COLLAR);
const cola = new Malla(); cola.en(0, 0.5, 0.27, 0, 0.7, 0, 1, 1, 1, q => q.caja(0, 0.12, 0, 0.05, 0.24, 0.05, F));
const partes = [{ malla: m }, { malla: cola, miembro: 4, pivote: [0, 0.5, 0.27] }];
for (const sx of [-1, 1]) for (const z of [-0.18, 0.18]) { const p = new Malla(); p.caja(sx * 0.09, 0.15, z, 0.07, 0.3, 0.07, F); partes.push({ malla: p, miembro: sx * (z < 0 ? 1 : -1), pivote: [sx * 0.09, 0.3, z] }); }
return partes;
},
perroEchado() {
const m = new Malla(), F = CAMISETA;
m.caja(0, 0.14, 0.05, 0.28, 0.2, 0.55, F); m.caja(0, 0.16, -0.33, 0.2, 0.17, 0.22, F); m.caja(0, 0.11, -0.47, 0.12, 0.08, 0.1, HOCICO); m.caja(0, 0.13, -0.53, 0.06, 0.05, 0.03, DK);
for (const sx of [-1, 1]) {
m.caja(sx * 0.11, 0.2, -0.27, 0.05, 0.05, 0.14, OREJA); m.caja(sx * 0.06, 0.2, -0.445, 0.04, 0.01, 0.01, DK);
m.caja(sx * 0.08, 0.04, -0.42, 0.07, 0.07, 0.3, F); m.caja(sx * 0.15, 0.06, 0.2, 0.08, 0.1, 0.26, F);
}
m.caja(0, 0.17, -0.2, 0.29, 0.05, 0.06, COLLAR);
const cola = new Malla(); cola.en(0, 0.08, 0.32, 0.5, 1.45, 0, 1, 1, 1, q => q.caja(0, 0.12, 0, 0.05, 0.24, 0.05, F));
return [{ malla: m }, { malla: cola, miembro: 4, pivote: [0, 0.08, 0.32] }];
}
};
