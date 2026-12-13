#!/usr/bin/env node
/* Run City · lo lejano (A4 del pedido del autor del 12‑dic: «la ciudad desde los cerros»), sin navegador:
   1. El formato de las teselas: lo que escribe herramientas/lejos-valle.mjs lo lee igual juego/src/lejos.js, de ida y vuelta y con
      la precisión del formato (decímetros y diezmilésimas de radián). Un archivo dañado no se lee.
   2. Las cuentas:
      - cuántas cajas se dibujan según la distancia (van de la más alta a la más baja);
      - cuánto de lo lejano se ve según la altura sobre el fondo del valle: nada a 45 m y todo a 130 m.
   3. Los datos de verdad (mundo/valle/lejos):
      - cada tesela con algún sector está en el índice, con sus tres archivos;
      - cada .bin se lee entero y está en su lugar, con el relieve del valle;
      - las cajas quedan dentro de su tesela y van de la más alta a la más baja;
      - el mosaico cubre todas las teselas y mide lo que dice el índice;
      - el peso total cabe en el presupuesto del pedido (§ 3.2: el valle en unos 20 a 30 MB).
   4. El valle de lejos usa el mosaico y lo suelta, y comparte la noche con el mundo. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { leerTesela, altoMinimo, cuantasCajas, cuantoLejos } from '../src/lejos.js';
import { escribirBin, rectMosaico, teselasDelValle } from '../../herramientas/lejos-valle.mjs';
import { ValleLejano } from '../src/valle-lejano.js';
import { NOCHE } from '../src/mundo.js';

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), DIR = path.join(RAIZ, 'mundo', 'valle', 'lejos');
const cerca = (a, b, tol, msj) => assert.ok(Math.abs(a - b) <= tol, `${msj}: ${a} y ${b}`);

/* 1. el formato, de ida y vuelta */
const n = 41, relieve = Array.from({ length: n * n }, (_, k) => k % 7 === 0 ? null : 1500 + (k % n) * 0.5 + Math.floor(k / n) * 0.25);
const cajas = [
  { cx: 14500.25, cz: 25120.5, mx: 20.04, mz: 8.36, ang: 0.7854, base: 1490.3, alto: 120.5, fachada: '#aabbcc', techo: '#112233', sector: 5 },
  { cx: 14010, cz: 25990, mx: 5, mz: 4, ang: -1.2, base: 1501, alto: 9, fachada: '#aabbcc', techo: '#445566', sector: 15 }
];
const bin = escribirBin(14, 25, relieve, cajas), t = leerTesela(bin);
assert.equal(t.n, n); assert.equal(t.x0, 14000); assert.equal(t.z0, 25000);
for (let k = 0; k < n * n; k++) {
  assert.ok(Number.isFinite(t.relieve[k]), 'el relieve es un número en ' + k);
  if (relieve[k] != null) cerca(t.relieve[k], relieve[k], 0.051, 'el relieve en ' + k);   /* donde no hay sector, el de silueta.json */
}
assert.ok(t.hBase <= Math.min(...t.relieve) && t.hBase <= 1490.3, 'la base queda por debajo de todo');
assert.equal(t.cajas.n, 2);
for (const [k, c] of cajas.entries()) {
  cerca(t.cajas.cx[k] + t.x0, c.cx, 0.051, 'el centro x'); cerca(t.cajas.cz[k] + t.z0, c.cz, 0.051, 'el centro z');
  cerca(t.cajas.mx[k], c.mx, 0.051, 'el medio largo'); cerca(t.cajas.mz[k], c.mz, 0.051, 'el medio ancho');
  cerca(t.cajas.ang[k], c.ang, 0.0001, 'el ángulo'); cerca(t.cajas.base[k] + t.hBase, c.base, 0.051, 'el cimiento'); cerca(t.cajas.alto[k], c.alto, 0.051, 'el alto');
  assert.equal(t.cajas.sector[k], c.sector, 'el sector');
  const color = i => '#' + [...t.paleta.subarray(i * 3, i * 3 + 3)].map(v => v.toString(16).padStart(2, '0')).join('');
  assert.equal(color(t.cajas.fachada[k]), c.fachada, 'el color de la fachada'); assert.equal(color(t.cajas.techo[k]), c.techo, 'el del techo');
}
assert.equal(t.paleta.length, 3 * 3, 'un color repetido va una sola vez en la paleta');
const danado = b => () => leerTesela(b);
const otro = Buffer.from(bin); otro.write('XXXX', 0, 'ascii'); assert.throws(danado(otro), /no es una tesela/);
assert.throws(danado(bin.subarray(0, bin.length - 1)), /no mide/);
const color = Buffer.from(bin); color[color.length - 18 + 14] = 200; assert.throws(danado(color), /fuera de rango/);

/* 2. las cuentas */
assert.equal(altoMinimo(500), 0); assert.equal(altoMinimo(2000), 9); assert.equal(altoMinimo(3000), 14); assert.equal(altoMinimo(5000), 20);
assert.equal(altoMinimo(1000, 'baja'), 9, 'en baja, menos cajas'); assert.equal(altoMinimo(1500, 'alta'), 0, 'en alta, más');
const altos = new Float32Array([50, 30, 20, 10, 9, 6]);
assert.equal(cuantasCajas(altos, 6, 9), 5); assert.equal(cuantasCajas(altos, 6, 0), 6); assert.equal(cuantasCajas(altos, 6, 100), 0);
assert.equal(cuantoLejos(0), 0); assert.equal(cuantoLejos(45), 0); assert.equal(cuantoLejos(130), 1); assert.equal(cuantoLejos(500), 1);
cerca(cuantoLejos(87.5), 0.5, 1e-9, 'a medio camino');
for (let h = 45; h < 130; h += 5) assert.ok(cuantoLejos(h + 5) > cuantoLejos(h), 'sube con la altura');

/* 3. los datos de verdad */
const ind = JSON.parse(fs.readFileSync(path.join(DIR, 'indice.json'), 'utf8'));
assert.equal(ind.version, 1); assert.equal(ind.tamano_m, 1000); assert.equal(ind.n, 41); assert.equal(ind.formato, 'webp');
assert.deepEqual([...ind.teselas].sort(), teselasDelValle().sort(), 'cada tesela con algún sector está en el índice');
const TOPE = { bin: 200 * 1024, grande: 160 * 1024, chica: 60 * 1024 };
let total = 0, nCajas = 0;
for (const id of ind.teselas) {
  const [i, j] = id.split('_').map(Number), f = n => path.join(DIR, n);
  const pesos = { bin: fs.statSync(f(`L${id}.bin`)).size, grande: fs.statSync(f(`L${id}.webp`)).size, chica: fs.statSync(f(`L${id}-p.webp`)).size };
  for (const k in pesos) assert.ok(pesos[k] > 0 && pesos[k] <= TOPE[k], `L${id}: el archivo ${k} pesa ${pesos[k]} B`);
  total += pesos.bin + pesos.grande + pesos.chica;
  const d = leerTesela(fs.readFileSync(f(`L${id}.bin`)));
  assert.equal(d.x0, i * 1000, `L${id}: x0`); assert.equal(d.z0, j * 1000, `L${id}: z0`); assert.equal(d.n, ind.n);
  for (const h of d.relieve) assert.ok(h > 1000 && h < 3500, `L${id}: un relieve de ${h} m no es del valle`);
  const C = d.cajas; nCajas += C.n;
  for (let k = 0; k < C.n; k++) {
    assert.ok(C.alto[k] >= ind.min_alto_m - 0.05, `L${id}: una caja de ${C.alto[k]} m`);
    assert.ok(k === 0 || C.alto[k] <= C.alto[k - 1], `L${id}: las cajas van de la más alta a la más baja`);
    assert.ok(C.cx[k] >= -60 && C.cx[k] <= 1060 && C.cz[k] >= -60 && C.cz[k] <= 1060, `L${id}: una caja fuera de su tesela`);
  }
}
const m = ind.mosaico, r = rectMosaico(ind.teselas);
assert.ok(m && m.archivo === 'mosaico.webp', 'el índice trae el mosaico');
assert.deepEqual([m.x0, m.z0, m.ancho_m, m.alto_m], [r.x0, r.z0, r.ancho_m, r.alto_m], 'el mosaico cubre todas las teselas');
const mos = fs.readFileSync(path.join(DIR, m.archivo));
assert.equal(mos.toString('ascii', 0, 4) + mos.toString('ascii', 8, 12), 'RIFFWEBP', 'el mosaico es WebP');
assert.equal(mos.toString('ascii', 12, 16), 'VP8X', 'el mosaico tiene transparencia (VP8X)');
assert.deepEqual([1 + mos.readUIntLE(24, 3), 1 + mos.readUIntLE(27, 3)], r.px, 'el mosaico mide 40 px por kilómetro');
assert.ok(mos.length <= 5_000_000, 'el mosaico cabe en la caché sin conexión (5 MB por archivo)');
total += mos.length + fs.statSync(path.join(DIR, 'indice.json')).size;
assert.ok(total <= 32 * 1048576, `lo lejano pesa ${(total / 1048576).toFixed(1)} MB (el pedido: unos 20 a 30 MB)`);
const F = ind.fondo; assert.equal(F.h.length, F.nx * F.nz, 'el fondo del valle tiene un dato por nudo');
for (const h of F.h) assert.ok(h > 300 && h < 3000, 'el fondo es de Antioquia (al occidente, la silueta baja hasta el cañón del Cauca): ' + h);

/* 4. el valle de lejos con el mosaico */
const v = new ValleLejano({ escena: { add() {} } }), tex = { es: 'una textura' };
assert.equal(v.u.uNoche, NOCHE.uNoche, 'la noche del valle de lejos es la del mundo');
v.usarMosaico(tex, [m.x0, m.z0, m.ancho_m, m.alto_m]);
assert.equal(v.u.uMosaico.value, tex); assert.deepEqual(v.u.uMosaicoRect.value.toArray(), [m.x0, m.z0, m.ancho_m, m.alto_m]);
v.usarMosaico(null); assert.equal(v.u.uMosaico.value, null); assert.equal(v.u.uMosaicoRect.value.z, 0, 'sin mosaico, el relieve vuelve a sus colores');

console.log(`✓ lo lejano: el formato de ida y vuelta, las cuentas, ${ind.teselas.length} teselas con ${nCajas} cajas, el mosaico de ${r.px.join(' × ')} px y ${(total / 1048576).toFixed(1)} MB en total`);
