#!/usr/bin/env node
/* Run City · las cuñas (12‑dic, D‑12 del autor: «en muchas calles angostas se queda atrapado el jugador»). El choque con el mundo
   (MundoOrbe.resolver) empuja el círculo del jugador fuera de cada cosa, una vez por cosa. Entre dos cosas juntas (dos fachadas en
   ángulo, una fachada y la reja de un cerramiento), la segunda lo devolvía dentro de la primera, y una sola pasada lo dejaba en la
   cuña. Ahora se repite hasta que ya no mueve (4 pasadas a lo sumo). Lo encontró Claude B en EnCicla 3D.
   Aquí, con un mundo de juguete (las rejillas del mundo, sin sectores):
   1. una cuña de 60° entre dos fachadas, con el jugador metido en la punta, en los dos órdenes: una pasada deja 0,11 m dentro de una
      fachada; el resolver lo deja fuera de las dos;
   2. la misma cuña entre una fachada y una reja;
   3. lo de siempre no cambia: lejos de todo no se mueve, y contra una sola pared queda donde lo dejaba una pasada. */
import assert from 'node:assert/strict';
import { MundoOrbe } from '../src/mundo.js';

const R = 0.5, S60 = [25, 25 * Math.sqrt(3)];
/* A: una manzana bajo z = 0 (su fachada, el borde de arriba); B: una manzana al otro lado de la recta de 60° que sale del origen */
const A = { huella: [[0, 0], [50, 0], [50, -30], [0, -30]], abierto: false, base: 0, alto: 10 };
const B = { huella: [[0, 0], S60, [-10, 50], [-10, 0]], abierto: false, base: 0, alto: 10 };
const reja = { a: [0, 0], b: S60, ha: 0, hb: 0, alto: 2, n: [Math.sqrt(3) / 2, -0.5] };
function mundo(obs = [], rejas = []) {
  const M = Object.create(MundoOrbe.prototype); M.interior = null; M.rejObs = new Map(); M.rejPiezas = new Map(); M.rejBaranda = new Map();
  const poner = (rej, o) => { for (let i = -2; i <= 1; i++) for (let j = -2; j <= 1; j++) { const k = i * 100000 + j; if (!rej.has(k)) rej.set(k, []); rej.get(k).push(o); } };
  for (const o of obs) poner(M.rejObs, o); for (const b of rejas) poner(M.rejBaranda, b); return M;
}
/* qué tan dentro del círculo queda cada cosa: la distancia de [x, z] a la fachada de A (z = 0) y a la recta de 60° */
const aA = ([x, z]) => z, aB = ([x, z]) => x * Math.sqrt(3) / 2 - z / 2;
const P0 = [0.7 * Math.cos(Math.PI / 6), 0.7 * Math.sin(Math.PI / 6)];   // en la bisectriz, a 0,7 m de la punta: 0,35 m de cada pared

/* 1 y 2. las cuñas */
for (const [nombre, M, margenB] of [['dos fachadas (A, B)', mundo([A, B]), 0.01], ['dos fachadas (B, A)', mundo([B, A]), 0.01], ['una fachada y una reja', mundo([A], [reja]), 0.06]]) {
  const una = M._resolverUna(P0[0], P0[1], R, 0), q = M.resolver(P0[0], P0[1], R, 0);
  const metido = Math.max(R - aA(una), R - aB(una));
  assert.ok(metido > 0.05, nombre + ': una sola pasada lo deja metido ' + metido.toFixed(3) + ' m (así era antes)');
  assert.ok(aA(q) >= R - 1e-6 && aB(q) >= R - 1e-6, nombre + ': el resolver lo deja fuera de las dos (' + aA(q).toFixed(3) + ' y ' + aB(q).toFixed(3) + ' m)');
  assert.ok(Math.hypot(q[0] - P0[0], q[1] - P0[1]) < 0.6, nombre + ': sin saltos, hacia afuera de la punta');
  console.log('✓ la cuña de 60° entre ' + nombre + ': una pasada dejaba ' + metido.toFixed(2) + ' m dentro; ahora queda fuera de las dos');
}
/* 3. lo de siempre */
{ const M = mundo([A, B]);
  assert.deepEqual(M.resolver(20, 5, R, 0), [20, 5], 'lejos de todo no se mueve');
  const una = M._resolverUna(20, 0.3, R, 0), q = M.resolver(20, 0.3, R, 0);
  assert.ok(Math.abs(q[0] - una[0]) < 1e-9 && Math.abs(q[1] - una[1]) < 1e-9 && Math.abs(q[1] - (R + 0.01)) < 1e-9, 'contra una sola pared, donde lo dejaba una pasada: ' + q);
  assert.deepEqual(mundo([{ ...A, abierto: true }]).resolver(20, 0.3, R, 0), [20, 0.3], 'lo abierto no empuja');
  console.log('✓ lejos de todo y contra una sola pared, el choque es el de antes'); }
