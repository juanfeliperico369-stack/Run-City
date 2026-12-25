#!/usr/bin/env node
/* Run City · las fachadas y las cubiertas (comun/modelos/fachadas.js, 25‑dic): cada tipología y cada destino tiene su capa; en el centro de
   cada celda de una fachada hay vidrio (los balcones y las rejas quedan frente a su ventana) y las cubiertas no llevan ninguno; en un
   edificio, las columnas y los pisos caben enteros en cada lado (ninguna ventana cortada en la esquina ni en el techo). */
import assert from 'node:assert/strict'; import fs from 'node:fs';
import { CAPA, CAPAS, dibujarFachadas, capaDe, esCubierta } from '../../comun/modelos/fachadas.js';
import { armarEdificio } from '../../comun/modelos/arquitectura.js';
const T = JSON.parse(fs.readFileSync(new URL('../../contenido/run-city/tipologias-medellin.json', import.meta.url), 'utf8'));
assert.equal(Object.keys(CAPA).length, CAPAS); assert.deepEqual(Object.values(CAPA).sort((a, b) => a - b), Array.from({ length: CAPAS }, (_, i) => i));
/* 1. ninguna tipología se queda con la fachada de relleno sin querer: la misma capa con cualquier semilla */
const sinPisos = new Set(['bodega_zinc', 'centro_comercial', 'uva', 'cubierta', 'tanque', 'invernadero']);
for (const [l, k] of [[T.tipologias, 'tipologia'], [T.destinos, 'destino']]) for (const t of l) {
  if (sinPisos.has(t.id)) continue;
  const c = new Set(Array.from({ length: 12 }, (_, s) => capaDe({ [k]: t.id, altura_m: 9 + s * 3 }, false, s))); assert.equal(c.size, 1, t.id + ': sin su fachada');
  assert.ok(![...c].some(esCubierta), t.id);
}
/* 2. el dibujo, a los dos tamaños */
for (const N of [256, 512]) {
  const { datos } = dibujarFachadas(N); assert.equal(datos.length, N * N * 4 * CAPAS);
  for (const [nombre, c] of Object.entries(CAPA)) {
    const A = (x, y) => datos[(c * N * N + Math.floor(y / 12.4 * N) * N + Math.floor(x / 12.8 * N)) * 4 + 3]; let vidrio = 0; for (let i = 0; i < N * N; i++) vidrio += datos[(c * N * N + i) * 4 + 3] > 127;
    if (esCubierta(c)) { assert.equal(vidrio, 0, nombre + ': una cubierta sin vidrio'); continue; }
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      let n = 0; for (let a = -6; a <= 6; a++) n += A((i + 0.5) * 3.2 + a * 0.05, (j + 0.6) * 3.1) > 127;
      assert.ok(n >= 6, `${nombre} (${N}): la celda ${i},${j} sin ventana en el centro`);
    }
    assert.ok(vidrio / (N * N) > 0.1 && vidrio / (N * N) < 0.95, nombre + ': ' + (vidrio / (N * N)).toFixed(2) + ' de vidrio');
  }
}
/* 3. las columnas y los pisos enteros en cada lado, y nada cambia de un armado al otro */
const o = { id: 'x', huella: [[0, 0], [17.3, 0], [17.3, 11.1], [0, 11.1]], base_m: 10, altura_m: 25.7, tipologia: 'torre_ladrillo' };
const armar = () => { let a = 5; const B = { pos: [], nor: [], col: [], uv: [], liso: [] }, D = { pos: [], nor: [], col: [], uv: [], liso: [] }; armarEdificio(B, { ...o }, { tinte: [0.6, 0.3, 0.2], techo: [0.5, 0.5, 0.5], Zs: z => -z, azar: () => (a = (a * 16807) % 2147483647) / 2147483647, suelo: () => 10, anden: null }, D); return B; };
const B = armar(); assert.deepEqual(armar(), B, 'determinista'); let n = 0;
for (let i = 0; i < B.liso.length / 2; i++) if (B.liso[i * 2] === -CAPA.ladrillo) { n++; for (const q of [B.uv[i * 2], B.uv[i * 2 + 1]]) { const cel = q * 4, r = Math.abs(cel - Math.round(cel)); assert.ok(r < 1e-3 || Math.abs(B.pos[i * 3 + 1] - 14.2) < 1e-6, 'una ventana cortada: ' + cel); } }
assert.equal(n, 24, 'sus cuatro lados, en una sola cara cada uno');
console.log(`✓ fachadas: ${CAPAS} capas (${Object.values(CAPA).filter(c => !esCubierta(c)).length} fachadas y 3 cubiertas), una por tipología, con su ventana frente a cada balcón y sus pisos y columnas enteros`);
