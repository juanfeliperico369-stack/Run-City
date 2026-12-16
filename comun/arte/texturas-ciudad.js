import * as THREE from '../three.js';
function crearAzar(semilla = 1337) {
let s = (semilla >>> 0) || 1;
return () => {
s = (s * 1664525 + 1013904223) >>> 0;
return s / 4294967296;
};
}
function nuevoLienzo(ancho, alto) {
if (typeof document === 'undefined') return null;
const cv = document.createElement('canvas');
cv.width = ancho;
cv.height = alto;
return cv;
}
function envolverTextura(cv, { repetirX = 1, repetirY = 1, pixelado = false, colorSRGB = true } = {}) {
if (!cv) {
const tex = new THREE.DataTexture(new Uint8Array([220, 215, 205, 255]), 1, 1);
tex.needsUpdate = true;
return tex;
}
const tex = new THREE.CanvasTexture(cv);
tex.wrapS = THREE.RepeatWrapping;
tex.wrapT = THREE.RepeatWrapping;
tex.repeat.set(repetirX, repetirY);
if (colorSRGB && 'SRGBColorSpace' in THREE) tex.colorSpace = THREE.SRGBColorSpace;
if (pixelado) {
tex.magFilter = THREE.NearestFilter;
tex.minFilter = THREE.NearestFilter;
tex.generateMipmaps = false;
} else {
tex.magFilter = THREE.LinearFilter;
tex.minFilter = THREE.LinearMipmapLinearFilter;
tex.anisotropy = 4;
}
tex.needsUpdate = true;
return tex;
}
export function texturaLadrillo({ tamano = 256, semilla = 101 } = {}) {
const cv = nuevoLienzo(tamano, tamano);
if (!cv) return envolverTextura(null);
const ctx = cv.getContext('2d');
const azar = crearAzar(semilla);
ctx.fillStyle = '#C9BFB3';
ctx.fillRect(0, 0, tamano, tamano);
const filas = 16, cols = 8;
const alto = tamano / filas, ancho = tamano / cols;
for (let f = 0; f < filas; f++) {
const desfase = (f % 2) * (ancho * 0.5);
for (let c = -1; c <= cols; c++) {
const tono = Math.floor(172 + (azar() - 0.5) * 32);
const verde = Math.floor(104 + (azar() - 0.5) * 20);
const azul = Math.floor(78 + (azar() - 0.5) * 16);
ctx.fillStyle = `rgb(${tono},${verde},${azul})`;
ctx.fillRect(c * ancho + desfase + 1.5, f * alto + 1.5, ancho - 3, alto - 3);
ctx.fillStyle = 'rgba(255,244,228,0.10)';
ctx.fillRect(c * ancho + desfase + 1.5, f * alto + 1.5, ancho - 3, 2);
}
}
return envolverTextura(cv);
}
export function texturaPanete({ tamano = 256, semilla = 202 } = {}) {
const cv = nuevoLienzo(tamano, tamano);
if (!cv) return envolverTextura(null);
const ctx = cv.getContext('2d');
const azar = crearAzar(semilla);
ctx.fillStyle = '#E6E1D6';
ctx.fillRect(0, 0, tamano, tamano);
for (let i = 0; i < 2400; i++) {
const x = azar() * tamano, y = azar() * tamano, r = 1 + azar() * 2.5;
const oscuro = azar() > 0.5;
ctx.fillStyle = oscuro ? 'rgba(92,84,74,0.045)' : 'rgba(255,252,245,0.065)';
ctx.fillRect(x, y, r, r);
}
ctx.fillStyle = 'rgba(40,48,58,0.06)';
ctx.fillRect(0, tamano - 8, tamano, 8);
return envolverTextura(cv);
}
export function texturaAzulejo({ tamano = 256, semilla = 303 } = {}) {
const cv = nuevoLienzo(tamano, tamano);
if (!cv) return envolverTextura(null);
const ctx = cv.getContext('2d');
const azar = crearAzar(semilla);
ctx.fillStyle = '#B8C2CC';
ctx.fillRect(0, 0, tamano, tamano);
const n = 8, paso = tamano / n;
for (let y = 0; y < n; y++) {
for (let x = 0; x < n; x++) {
const l = 216 + Math.floor((azar() - 0.5) * 16);
ctx.fillStyle = `rgb(${l - 4},${l},${l + 6})`;
ctx.fillRect(x * paso + 1.5, y * paso + 1.5, paso - 3, paso - 3);
ctx.fillStyle = 'rgba(255,255,255,0.18)';
ctx.fillRect(x * paso + 2, y * paso + 2, paso - 4, 2.5);
}
}
return envolverTextura(cv);
}
export function texturaMadera({ tamano = 256, semilla = 404 } = {}) {
const cv = nuevoLienzo(tamano, tamano);
if (!cv) return envolverTextura(null);
const ctx = cv.getContext('2d');
const azar = crearAzar(semilla);
ctx.fillStyle = '#9C734B';
ctx.fillRect(0, 0, tamano, tamano);
const tablas = 12, alto = tamano / tablas;
for (let i = 0; i < tablas; i++) {
const r = Math.floor(156 + (azar() - 0.5) * 26);
const g = Math.floor(114 + (azar() - 0.5) * 20);
const b = Math.floor(74 + (azar() - 0.5) * 16);
ctx.fillStyle = `rgb(${r},${g},${b})`;
ctx.fillRect(0, i * alto + 1, tamano, alto - 2);
ctx.fillStyle = 'rgba(42,26,14,0.22)';
ctx.fillRect(0, i * alto, tamano, 1.5);
}
return envolverTextura(cv);
}
export function texturaPradoVivo({ tamano = 256, semilla = 505, repetir = 10 } = {}) {
const cv = nuevoLienzo(tamano, tamano);
if (!cv) return envolverTextura(null);
const ctx = cv.getContext('2d');
const azar = crearAzar(semilla);
ctx.fillStyle = '#5F9A62';
ctx.fillRect(0, 0, tamano, tamano);
for (let i = 0; i < 90; i++) {
ctx.fillStyle = azar() > 0.45 ? 'rgba(72,126,74,0.22)' : 'rgba(130,174,98,0.18)';
ctx.beginPath();
ctx.arc(azar() * tamano, azar() * tamano, 10 + azar() * 24, 0, Math.PI * 2);
ctx.fill();
}
for (let i = 0; i < 1800; i++) {
const x = azar() * tamano, y = azar() * tamano;
ctx.fillStyle = azar() > 0.5 ? 'rgba(45,88,48,0.34)' : 'rgba(164,204,116,0.32)';
ctx.fillRect(x, y, 1.6, 4 + azar() * 4);
}
const flores = ['#FAF6EE', '#FFD166', '#F4A6C0'];
for (let i = 0; i < 36; i++) {
ctx.fillStyle = flores[i % flores.length];
const fx = azar() * tamano, fy = azar() * tamano;
ctx.fillRect(fx, fy, 2.5, 2.5);
}
return envolverTextura(cv, { repetirX: repetir, repetirY: repetir });
}
export function texturaAdoquin({ tamano = 256, semilla = 606, repetir = 8 } = {}) {
const cv = nuevoLienzo(tamano, tamano);
if (!cv) return envolverTextura(null);
const ctx = cv.getContext('2d');
const azar = crearAzar(semilla);
ctx.fillStyle = '#B8B094';
ctx.fillRect(0, 0, tamano, tamano);
const paso = 32;
for (let y = 0; y < tamano; y += paso) {
for (let x = 0; x < tamano; x += paso) {
const dx = ((y / paso) % 2) * (paso / 2);
const base = 212 + Math.floor((azar() - 0.5) * 18);
ctx.fillStyle = `rgb(${base},${base - 6},${base - 24})`;
ctx.fillRect((x + dx) % tamano + 1.5, y + 1.5, paso - 3, paso - 3);
}
}
return envolverTextura(cv, { repetirX: repetir, repetirY: repetir });
}
export function texturaAsfalto({ tamano = 256, semilla = 707, repetir = 6 } = {}) {
const cv = nuevoLienzo(tamano, tamano);
if (!cv) return envolverTextura(null);
const ctx = cv.getContext('2d');
const azar = crearAzar(semilla);
ctx.fillStyle = '#474F59';
ctx.fillRect(0, 0, tamano, tamano);
for (let i = 0; i < 3200; i++) {
const g = 58 + Math.floor(azar() * 44);
ctx.fillStyle = `rgba(${g},${g + 4},${g + 10},0.35)`;
ctx.fillRect(azar() * tamano, azar() * tamano, 2, 2);
}
return envolverTextura(cv, { repetirX: repetir, repetirY: repetir });
}
export function texturaAguaViva({ tamano = 256, semilla = 808, repetir = 4 } = {}) {
const cv = nuevoLienzo(tamano, tamano);
if (!cv) return envolverTextura(null);
const ctx = cv.getContext('2d');
const azar = crearAzar(semilla);
ctx.fillStyle = '#2E7D9B';
ctx.fillRect(0, 0, tamano, tamano);
for (let i = 0; i < 90; i++) {
const y = azar() * tamano;
const x = azar() * tamano;
const w = 18 + azar() * 42;
ctx.fillStyle = azar() > 0.35 ? 'rgba(166,220,238,0.22)' : 'rgba(22,68,94,0.24)';
ctx.fillRect(x, y, w, 3);
}
return envolverTextura(cv, { repetirX: repetir, repetirY: repetir });
}
export function crearBancoTexturas() {
const banco = {
ladrillo: texturaLadrillo(),
panete: texturaPanete(),
azulejo: texturaAzulejo(),
madera: texturaMadera(),
prado: texturaPradoVivo(),
adoquin: texturaAdoquin(),
asfalto: texturaAsfalto(),
agua: texturaAguaViva(),
liberar() {
for (const k of ['ladrillo', 'panete', 'azulejo', 'madera', 'prado', 'adoquin', 'asfalto', 'agua']) {
banco[k]?.dispose?.();
}
}
};
return banco;
}
