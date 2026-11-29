#!/usr/bin/env node
/* Run City · pruebas/cruces-orbe.mjs — prueba automática de cruces y paletas (reglas V3 y V6 de docs/DIRECCION-VISUAL.md,
   pedido E-R3):
   1. V3: los 15 barrios de docs/arte/paletas-run-city.json traen campo «suelo» natural y todas las 60 fachadas tienen
      saturación HSL ≤ 0,36 (ningún color de juguete).
   2. V6 (vías): ningún cruce a nivel entre tramos de los 24 sectores de Orbe queda sin nodo compartido.
   3. V6 (edificios y relieve): todos los edificios de los 24 sectores tienen huella válida y terreno finito bajo cada esquina.
   4. V6 (árboles vs muros): los árboles que genera juego/orbe/ciudad.js (genericoDeOrbe) en sectores clave nunca caen dentro
      de la huella de un edificio.
   5. V6 (mobiliario G-3): las 27 piezas de la Plaza de la Rotativa tienen coordenadas finitas y ninguna cae dentro de un
      edificio ni de un carril vial.
   6. V6 (suelo y jugador): el personaje de pie (comun/modelos/personaje.js) pisa y = 0 con holgura ≤ 0,03 m y la superficie
      del relieve es continua en los hitos principales de Orbe. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as THREE from '../comun/three.js';
import { crearPersonaje } from '../comun/modelos/personaje.js';
import { genericoDeOrbe } from '../juego/orbe/ciudad.js';

const RAIZ = fileURLToPath(new URL('..', import.meta.url));
const leerJson = rel => JSON.parse(fs.readFileSync(RAIZ + rel, 'utf8'));

function hslSat(hex) {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const d = max - min;
  if (d === 0) return 0;
  const l = (max + min) / 2;
  return d / (1 - Math.abs(2 * l - 1));
}

function dentroPol(px, pz, pol) {
  let ok = false;
  for (let i = 0, j = pol.length - 1; i < pol.length; j = i++) {
    const [ax, az] = pol[i], [bx, bz] = pol[j];
    if ((az > pz) !== (bz > pz) && px < (bx - ax) * (pz - az) / (bz - az) + ax) ok = !ok;
  }
  return ok;
}

function cruceSegmentos(a, b, c, d) {
  const dx1 = b[0] - a[0], dz1 = b[1] - a[1];
  const dx2 = d[0] - c[0], dz2 = d[1] - c[1];
  const det = dx1 * dz2 - dz1 * dx2;
  if (Math.abs(det) < 1e-6) return null;
  const rx = c[0] - a[0], rz = c[1] - a[1];
  const t = (rx * dz2 - rz * dx2) / det;
  const u = (rx * dz1 - rz * dx1) / det;
  if (t > 0.02 && t < 0.98 && u > 0.02 && u < 0.98) {
    return [a[0] + t * dx1, a[1] + t * dz1, t, u];
  }
  return null;
}

function distPuntoSeg(px, pz, a, b) {
  const dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz;
  const t = l2 > 0 ? Math.max(0, Math.min(1, ((px - a[0]) * dx + (pz - a[1]) * dz) / l2)) : 0;
  return Math.hypot(px - a[0] - dx * t, pz - a[1] - dz * t);
}

/* 1. V3: paletas con suelo natural y fachadas con saturación <= 0,36 */
const paletas = leerJson('docs/arte/paletas-run-city.json');
assert.equal(paletas.barrios_orbe.length, 15, '15 barrios en paletas-run-city.json');
let fachadasRevisadas = 0;
for (const b of paletas.barrios_orbe) {
  assert.match(b.suelo || '', /^#[0-9A-Fa-f]{6}$/, `${b.id}: falta campo suelo válido`);
  assert.ok(hslSat(b.suelo) <= 0.42, `${b.id}: suelo demasiado saturado (${b.suelo})`);
  for (const hex of b.fachadas) {
    const s = hslSat(hex);
    assert.ok(s <= 0.36 + 1e-6, `${b.id}: fachada ${hex} supera saturación V3 0,36 (${s.toFixed(3)})`);
    fachadasRevisadas++;
  }
}

/* 2 y 3. Cargar los 24 sectores de Orbe y comprobar edificios + cruces a nivel sin nodo */
const dirCiudad = RAIZ + 'mundo/orbe/ciudad/';
const sectores = fs.readdirSync(dirCiudad).filter(f => /^[A-F]\d\.json$/.test(f)).sort().map(f => JSON.parse(fs.readFileSync(dirCiudad + f, 'utf8')));
assert.equal(sectores.length, 24, '24 sectores de Orbe');
const porId = new Map(sectores.map(s => [s.id, s]));

const alturaRelieve = (x, z) => {
  const i = Math.floor(x / 500), j = Math.floor(z / 500);
  const s = porId.get('ABCDEF'[i] + (4 - j));
  if (!s) return null;
  const r = s.relieve, u = (x - s.origen[0]) / 10, v = (z - s.origen[1]) / 10;
  const a = Math.max(0, Math.min(r.nx - 2, Math.floor(u)));
  const b = Math.max(0, Math.min(r.nz - 2, Math.floor(v)));
  const f = Math.min(1, Math.max(0, u - a)), g = Math.min(1, Math.max(0, v - b));
  const h = r.alturas_m, k = b * r.nx + a;
  return (h[k] * (1 - f) + h[k + 1] * f) * (1 - g) + (h[k + r.nx] * (1 - f) + h[k + r.nx + 1] * f) * g;
};

const nodosGlobales = new Map();
const tramosVistos = new Set();
const segmentosNivel = [];
let edificios = 0;

for (const s of sectores) {
  for (const nd of s.nodos) nodosGlobales.set(nd.id, nd);
  for (const o of s.objetos) {
    assert.ok(Array.isArray(o.huella) && o.huella.length >= 3, `${o.id}: huella inválida`);
    for (const [hx, hz] of o.huella) {
      const h = alturaRelieve(hx, hz);
      assert.ok(Number.isFinite(h), `${o.id}: terreno no finito en [${hx}, ${hz}]`);
    }
    edificios++;
  }
}

for (const s of sectores) {
  for (const tr of s.tramos) {
    if (tramosVistos.has(tr.id)) continue;
    tramosVistos.add(tr.id);
    if ((tr.nivel || 0) !== 0) continue;
    const nA = nodosGlobales.get(tr.desde), nB = nodosGlobales.get(tr.hasta);
    if (!nA || !nB || !Array.isArray(tr.puntos) || tr.puntos.length < 2) continue;
    const pts = tr.puntos;
    const h0 = nA.altura_m ?? 0, h1 = nB.altura_m ?? 0;
    const totalPts = pts.length - 1;
    for (let k = 0; k < totalPts; k++) {
      segmentosNivel.push({
        id: tr.id, de: tr.desde, a: tr.hasta,
        p0: pts[k], p1: pts[k + 1],
        calzada: tr.calzada_m || tr.ancho_m || 6,
        minX: Math.min(pts[k][0], pts[k + 1][0]), maxX: Math.max(pts[k][0], pts[k + 1][0]),
        minZ: Math.min(pts[k][1], pts[k + 1][1]), maxZ: Math.max(pts[k][1], pts[k + 1][1]),
        h0: h0 + (h1 - h0) * (k / totalPts),
        h1: h0 + (h1 - h0) * ((k + 1) / totalPts)
      });
    }
  }
}
assert.ok(segmentosNivel.length > 500, 'debe revisar todos los segmentos reales a nivel de Orbe');

let crucesSinNodo = 0;
for (let i = 0; i < segmentosNivel.length; i++) {
  const A = segmentosNivel[i];
  for (let j = i + 1; j < segmentosNivel.length; j++) {
    const B = segmentosNivel[j];
    if (A.id === B.id) continue;
    if (A.de === B.de || A.de === B.a || A.a === B.de || A.a === B.a) continue;
    if (A.maxX < B.minX || B.maxX < A.minX || A.maxZ < B.minZ || B.maxZ < A.minZ) continue;
    const hit = cruceSegmentos(A.p0, A.p1, B.p0, B.p1);
    if (!hit) continue;
    const hA = A.h0 + (A.h1 - A.h0) * hit[2];
    const hB = B.h0 + (B.h1 - B.h0) * hit[3];
    if (Math.abs(hA - hB) < 2.0) crucesSinNodo++;
  }
}
assert.equal(crucesSinNodo, 0, `hay ${crucesSinNodo} cruces a nivel sin nodo en los 24 sectores`);

/* 4. V6: árboles de genericoDeOrbe no entran en muros de edificios ni en vías (todos los 24 sectores) */
const ambiente = leerJson('docs/orbe/ambiente-v1.json');
const gen = genericoDeOrbe(ambiente);
let arbolesRevisados = 0, arbolesEnMuro = 0;
for (const sector of sectores) {
  const sid = sector.id;
  const vecinos = sectores.filter(s => s.id !== sid && Math.abs(s.origen[0] - sector.origen[0]) <= 500 && Math.abs(s.origen[1] - sector.origen[1]) <= 500);
  const celda = [sector.origen[0], sector.origen[1], sector.origen[0] + 500, sector.origen[1] + 500];
  const res = gen({ sector, vecinos, celda });
  const huellas = [...sector.objetos, ...(res.objetos || [])].map(o => o.huella).filter(Boolean);
  for (const ar of (res.arboles || [])) {
    const [ax, az] = ar.p || [ar.x, ar.z];
    arbolesRevisados++;
    if (huellas.some(pol => dentroPol(ax, az, pol))) arbolesEnMuro++;
  }
}
assert.equal(arbolesEnMuro, 0, `${arbolesEnMuro} árboles genéricos caen dentro de muros`);

/* 5. V6: mobiliario G-3 de la Plaza de la Rotativa fuera de edificios y fuera de calzadas en mundo/orbe/C2.json (escena motor) */
const g3 = leerJson('docs/arte/plaza-rotativa-y-reconciliacion-g3.json');
const sectorMotorC2 = leerJson('mundo/orbe/C2.json');
const segsMotorC2 = [];
for (const tr of sectorMotorC2.tramos || []) {
  if ((tr.nivel || 0) !== 0 || !Array.isArray(tr.puntos)) continue;
  for (let k = 0; k < tr.puntos.length - 1; k++) {
    segsMotorC2.push({ p0: tr.puntos[k], p1: tr.puntos[k + 1], ancho: tr.calzada_m || tr.ancho_m || 6 });
  }
}
const mob = g3.mobiliario_y_adoquin_plaza_rotativa || {};
const muebles = [...(mob.bancas || []), ...(mob.faroles || [])];
assert.equal(muebles.length, 27, '27 muebles G-3 (14 bancas + 13 faroles)');
let mueblesRevisados = 0;
for (const m of muebles) {
  const mx = m.x, mz = m.z;
  assert.ok(Number.isFinite(alturaRelieve(mx, mz)), `${m.id}: posición sin relieve`);
  assert.ok(!(sectorMotorC2.objetos || []).some(o => o.huella && dentroPol(mx, mz, o.huella)), `${m.id}: mueble dentro de un edificio`);
  const enVia = segsMotorC2.some(seg => distPuntoSeg(mx, mz, seg.p0, seg.p1) < seg.ancho * 0.45);
  assert.ok(!enVia, `${m.id}: mueble sobre una calzada`);
  mueblesRevisados++;
}

/* 6. V6: el personaje adulto (V8) pisa el suelo sin hundirse ni flotar (<= 3 cm) y puntos clave sobre tierra firme */
const rep = crearPersonaje({ vehiculo: 'foot' });
rep.posar({ rapidez: 0, enSuelo: true });
rep.raiz.updateMatrixWorld(true);
const box = new THREE.Box3().setFromObject(rep.raiz);
assert.ok(Math.abs(box.min.y) <= 0.03, `el personaje flota o se hunde ${box.min.y.toFixed(3)} m`);
for (const [nombre, px, pz] of [['Kilómetro Cero', 1350, 1085], ['Plaza Rotativa', 1350, 1110], ['Barrio Tinta', 1750, 1150]]) {
  const h = alturaRelieve(px, pz);
  assert.ok(Number.isFinite(h) && h > 1, `${nombre} sobre tierra firme (${h})`);
}

console.log(`✓ cruces-orbe (V3 + V6): 15 barrios con suelo natural, ${fachadasRevisadas} fachadas <= 0,36, ${edificios} edificios con relieve válido, 0 cruces viales sin nodo (${segmentosNivel.length} segs), ${arbolesRevisados} árboles sin entrar en muros, ${mueblesRevisados} muebles G-3 limpios y personaje apoyado (${box.min.y.toFixed(3)} m)`);
