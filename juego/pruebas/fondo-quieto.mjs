#!/usr/bin/env node
/* Run City · el fondo quieto de la pausa (25‑dic): jugando se dibuja cada cuadro; en pausa detrás de un panel, a lo sumo 5 veces por
   segundo y la quinta parte del tiempo, y de una vez si el lienzo cambió de tamaño. Uso: node juego/pruebas/fondo-quieto.mjs */
import assert from 'node:assert/strict'; import { FondoQuieto } from '../src/acabado.js';
const corre = (paso, s, quieto, q = new FondoQuieto(), t0 = 0) => { let n = 0; for (let t = t0; t < t0 + s * 1000; t += paso) if (q.dibuja(t, quieto, 'a')) n++; return n; };
assert.equal(corre(20, 2, false), 100, 'jugando se dibuja cada cuadro');
const n = corre(20, 2, true); assert.ok(n >= 8 && n <= 11, 'en pausa, unas 5 por segundo: ' + n);
/* un teléfono apretado: el dibujo cuesta 400 ms; no pasa de la quinta parte del tiempo */
{ const q = new FondoQuieto(); let t = 0, gasto = 0; while (t < 20000) { if (q.dibuja(t, true, 'a')) { gasto += 400; t += 400; } else t += 16; } assert.ok(gasto / t <= 0.21, 'gasta ' + gasto / t); }
{ const q = new FondoQuieto(); q.dibuja(0, true, 'a'); assert.equal(q.dibuja(16, true, 'a'), false); assert.equal(q.dibuja(32, true, 'b'), true, 'al girar el teléfono se dibuja de una vez'); assert.equal(q.dibuja(48, false, 'b'), true, 'al seguir, también'); }
console.log('✓ el fondo de la pausa: 5 dibujos por segundo a lo sumo, la quinta parte del tiempo, y de una vez al girar el teléfono');
