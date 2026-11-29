/* Orbe II · la prueba del relieve y la costa v2 (O2‑A2). Lo que tiene que cumplir, del contrato de Eón y de las reglas:
   1. la ciudad de hoy no se mueve: el relieve de los 24 sectores es idéntico fuera de la franja de los antiguos
      acantilados, y ningún nodo ni edificio de hoy cae en esa franja;
   2. sin costuras: los bordes de los 99 sectores coinciden con los de sus vecinos;
   3. la costa: el mar queda bajo el agua y la tierra por encima;
   4. las alturas del plano: la cordillera entre 180 y 260 m, Brisamar junto al mar y Nueva Rotativa plana;
   5. el agua interior (río, canales, lagunas y lagos) no pasa de 0,8 km²;
   6. los corredores: ninguno cruza un lago; los de la costa (RC‑02, RC‑04 y RC‑05) no pasan del 15 % en la tierra nueva.
      Los de montaña (RC‑01 y RC‑03) suben a los miradores y se informan: la vía definitiva sube en curvas;
   7. el peso: el relieve de un sector cabe holgado en los 200 KB;
   8. la orientación: los datos llevan el norte en +z (la cordillera al norte, Punta Sal al sur).
   Uso: node mundo/orbe/expansion-v2/validar-relieve.mjs */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as R from './relieve.mjs';
import * as G from '../diseno/geo.mjs';
import { AGUA } from '../diseno/generar.mjs';

const AQUI = path.dirname(fileURLToPath(import.meta.url)), CIUDAD = path.join(AQUI, '..', 'ciudad');
const T = R.T, idx = JSON.parse(fs.readFileSync(path.join(CIUDAD, 'indice.json'), 'utf8'));
const informe = {};

/* 1. la ciudad de hoy */
let iguales = 0, enOrilla = 0;
const elementosEnOrilla = [];
for (const c of idx.sectores) {
  const s = JSON.parse(fs.readFileSync(path.join(CIUDAD, c.url), 'utf8')), r = s.relieve, paso = s.tamano_m / (r.nx - 1);
  for (let j = 0; j < r.nz; j++) for (let i = 0; i < r.nx; i++) {
    const p = [s.origen[0] + i * paso, s.origen[1] + j * paso], antes = r.alturas_m[j * r.nx + i], ahora = R.alturaV2(p), cambia = Math.abs(ahora - antes) > 0.0051;
    if (R.zonaDe(p) === 'legado') assert.ok(!cambia, `la ciudad de hoy cambió en ${p} (${antes} → ${ahora})`);
    if (cambia) enOrilla++; else iguales++;
  }
  for (const n of s.nodos || []) if (R.zonaDe(n.posicion) !== 'legado') elementosEnOrilla.push('nodo ' + n.id);
  for (const o of s.objetos || []) if (o.huella.some(p => R.zonaDe(p) !== 'legado')) elementosEnOrilla.push('edificio ' + o.id);
}
assert.deepEqual(elementosEnOrilla, [], 'ningún nodo ni edificio de hoy queda en la franja que cambia: ' + elementosEnOrilla.slice(0, 5).join(', '));
informe.ciudad_de_hoy = { muestras_iguales: iguales, muestras_que_cambian: enOrilla, donde_cambian: 'la franja de los antiguos acantilados y el mar de hoy que pasa a ser tierra' };

/* 2. los 99 sectores sin costuras */
const rel = new Map(T.sectores.map(s => [s.id, R.relieveSector(s.origen)]));
const porOrigen = new Map(T.sectores.map(s => [s.origen.join(','), s.id]));
let bordes = 0, mayor = 0;
for (const s of T.sectores) {
  const r = rel.get(s.id), n = r.nx;
  mayor = Math.max(mayor, Buffer.byteLength(JSON.stringify({ id: s.id, version: 1, unidad: 'm', origen: s.origen, tamano_m: T.tamano_m, relieve: r })));
  const este = porOrigen.get([s.origen[0] + T.tamano_m, s.origen[1]].join(',')), norte = porOrigen.get([s.origen[0], s.origen[1] + T.tamano_m].join(','));
  if (este) { const e = rel.get(este); for (let j = 0; j < n; j++) assert.equal(r.alturas_m[j * n + n - 1], e.alturas_m[j * n], `costura ${s.id}|${este}`); bordes++; }
  if (norte) { const e = rel.get(norte); for (let i = 0; i < n; i++) assert.equal(r.alturas_m[(n - 1) * n + i], e.alturas_m[i], `costura ${s.id}/${norte}`); bordes++; }
}
informe.costuras = bordes;
/* 7. el peso */
assert.ok(mayor < T.presupuestos.max_sector_bytes / 4, 'el relieve de un sector pesa ' + mayor + ' B');
informe.relieve_mas_pesado_bytes = mayor;

/* 3. la costa, cada 25 m */
const enAgua = p => R.LAGOS.some(l => G.dist(p, l.centro) < l.radio + 2) || [AGUA.rio.poligono, ...AGUA.canales.map(c => c.poligono), ...AGUA.lagunas.map(l => l.poligono)].some(pol => G.dentro(p, pol) || G.distPoligono(p, pol) < 3);
let mar = 0, tierra = 0;
for (let x = 0; x <= 5500; x += 25) for (let z = 0; z <= 4500; z += 25) {
  const p = [x, z], h = R.alturaV2(p);
  if (R.zonaDe(p) === 'mar') { assert.ok(h <= -0.5, `el mar en ${p} queda a ${h}`); mar++; }
  else if (G.distPoligono(p, T.costa) > 3 && !enAgua(p)) { assert.ok(h >= 0.3, `la tierra en ${p} queda a ${h}`); tierra++; }
}
informe.costa = { muestras_de_mar: mar, muestras_de_tierra: tierra };

/* 4. las alturas del plano */
let cumbre = -Infinity; for (let x = 0; x <= 5500; x += 20) for (let z = 2500; z <= 4500; z += 20) cumbre = Math.max(cumbre, R.alturaV2([x, z]));
assert.ok(cumbre >= 180 && cumbre <= 260, 'la cordillera de la Bruma llega a ' + cumbre.toFixed(1) + ' m (plano: 180–260)');
const brisamar = R.alturaV2(T.brisamar.centro); assert.ok(brisamar >= 3 && brisamar <= 25, 'Brisamar queda a ' + brisamar.toFixed(1) + ' m');
const nr = R.RASGOS.llanos.find(l => l.id === 'nueva_rotativa').caja; let nMin = Infinity, nMax = -Infinity;
for (let x = nr[0] + 100; x <= nr[2] - 100; x += 25) for (let z = nr[1] + 100; z <= nr[3] - 100; z += 25) { const h = R.alturaV2([x, z]); nMin = Math.min(nMin, h); nMax = Math.max(nMax, h); }
assert.ok(nMax - nMin <= 3, `Nueva Rotativa es plana (${nMin.toFixed(1)}–${nMax.toFixed(1)} m)`);
informe.alturas = { cumbre_m: +cumbre.toFixed(1), brisamar_m: +brisamar.toFixed(1), nueva_rotativa_m: [+nMin.toFixed(1), +nMax.toFixed(1)], hitos: Object.fromEntries(T.hitos.map(h => [h.id, +R.alturaV2(h.posicion).toFixed(1)])) };

/* 5. el agua interior */
const areaDe = pol => Math.abs(G.area(pol));
const aguaHoy = areaDe(AGUA.rio.poligono) + AGUA.canales.reduce((s, c) => s + areaDe(c.poligono), 0) + AGUA.lagunas.reduce((s, l) => s + areaDe(l.poligono), 0);
const aguaNueva = R.LAGOS.reduce((s, l) => s + areaDe(l.poligono), 0);
assert.ok(aguaHoy + aguaNueva <= T.agua_interior_max_m2, 'agua interior ' + Math.round(aguaHoy + aguaNueva) + ' m²');
informe.agua_interior_m2 = { de_hoy: Math.round(aguaHoy), lagos_nuevos: Math.round(aguaNueva), total: Math.round(aguaHoy + aguaNueva), tope: T.agua_interior_max_m2 };

/* 6. los corredores */
informe.corredores = {};
for (const c of T.caminos) {
  const pts = []; for (let i = 1; i < c.puntos.length; i++) { const a = c.puntos[i - 1], b = c.puntos[i], n = Math.ceil(G.dist(a, b) / 10); for (let k = i === 1 ? 0 : 1; k <= n; k++) pts.push(G.lerp2(a, b, k / n)); }
  assert.ok(pts.every(p => !R.LAGOS.some(l => G.dist(p, l.centro) < l.radio)), c.id + ' cruza un lago');
  const h = pts.map(p => R.alturaV2(p)), s = [0]; for (let i = 1; i < pts.length; i++) s.push(s[i - 1] + G.dist(pts[i], pts[i - 1]));
  let max = 0, donde = null;
  for (let i = 0; i < pts.length; i++) if (R.zonaDe(pts[i]) !== 'legado') for (let j = i + 1; j < pts.length && s[j] - s[i] <= 60; j++) if (s[j] - s[i] >= 40) { const g = Math.abs(h[j] - h[i]) / (s[j] - s[i]); if (g > max) { max = g; donde = pts[i].map(Math.round); } }
  const costa = ['RC-02', 'RC-04', 'RC-05'].includes(c.id);
  if (costa) assert.ok(max <= 0.15, `${c.id} pasa del 15 % en la tierra nueva (${(max * 100).toFixed(1)} % en ${donde})`);
  informe.corredores[c.id] = { pendiente_max_pct: +(max * 100).toFixed(1), donde, alturas_m: [Math.round(Math.min(...h)), Math.round(Math.max(...h))], tipo: costa ? 'costa' : 'montaña: sube en curvas' };
}

/* 8. la orientación: norte en +z */
const media = zona => { const ss = T.sectores.filter(s => s.zona === zona), hs = ss.map(s => { const r = rel.get(s.id).alturas_m; return r.reduce((a, b) => a + b, 0) / r.length; }); return hs.reduce((a, b) => a + b, 0) / hs.length; };
const zC = T.sectores.filter(s => s.zona === 'C').map(s => s.origen[1]), zP = T.sectores.filter(s => s.zona === 'P').map(s => s.origen[1]);
assert.ok(media('C') > media('P') + 100 && Math.min(...zC) > Math.max(...zP) - 1000, 'la cordillera (C) queda al norte, alta, y Punta Sal (P) al sur, baja');
informe.orientacion = { norte: '+z en los datos (el dibujo lo pone en −z)', media_cordillera_m: Math.round(media('C')), media_punta_sal_m: Math.round(media('P')) };

console.log('ORBE-II-RELIEVE ' + JSON.stringify(informe));
