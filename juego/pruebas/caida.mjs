#!/usr/bin/env node
/* Run City · la caída con el cuerpo suelto (juego/src/caida.js), sin navegador: un choque de frente contra una pared, un aterrizaje
   duro sobre ruedas y la voltereta a pie, en el plano y en una ladera, y con «menos movimiento»:
   - el cuerpo nunca queda bajo el suelo ni atraviesa la pared;
   - gira sobre sí mismo (salvo con «menos movimiento», que no gira) y las articulaciones se mueven sin salirse de sus límites;
   - se acuesta, se levanta y termina derecho, con la cadera a su altura de pie, en menos de 4,5 s;
   - con la misma semilla, la misma caída. */
import assert from 'node:assert/strict';
import { Caida, RADIO } from '../src/caida.js';

const plano = () => 0, ladera = (x, z) => 0.12 * z;
const pared = (x0, z0, x1, z1) => [Math.min(x1, 4.6), z1];   // una pared en x = 4,6 m (el radio del cuerpo ya descontado)
function simular(op, suelo, choca = null) {
  const C = new Caida(11).iniciar(op); let t = 0, giro = 0, cab0 = C.cab, xMax = -Infinity, bajo = 0, maxArt = 0;
  while (C.activa && t < 6) {
    C.paso(1 / 60, suelo, choca); t += 1 / 60;
    giro = Math.max(giro, Math.abs(C.cab - cab0)); xMax = Math.max(xMax, C.x);
    if (C.fase === 'vuelo') bajo = Math.min(bajo, C.y - (suelo(C.x, C.z) + RADIO));
    for (const v of C.j) maxArt = Math.max(maxArt, Math.abs(v));
  }
  return { C, t, giro, xMax, bajo, maxArt, final: C.pose() };
}
const casos = [
  ['choque contra la pared', { x: 4, y: 0, z: 0, vx: -2.7, vy: 4.5, vz: 0, rumbo: Math.PI / 2, alto: 0.95, tipo: 'choque' }, plano, pared],
  ['aterrizaje duro en el plano', { x: 0, y: 0, z: 0, vx: 0, vy: 2.5, vz: 8, rumbo: 0, alto: 0.95, tipo: 'aterrizaje' }, plano, null],
  ['aterrizaje duro en la ladera', { x: 0, y: 0, z: 0, vx: 0, vy: 2.5, vz: 8, rumbo: 0, alto: 0.95, tipo: 'aterrizaje' }, ladera, null],
  ['voltereta a pie', { x: 0, y: 0, z: 0, vx: 0, vy: 1.5, vz: 4.2, rumbo: 0, alto: 0.79, tipo: 'voltereta' }, plano, null]
];
for (const [nombre, op, suelo, choca] of casos) {
  const r = simular(op, suelo, choca);
  assert.ok(!r.C.activa && r.t < 4.5, `${nombre}: termina en ${r.t.toFixed(2)} s`);
  assert.ok(r.bajo > -1e-6, `${nombre}: el cuerpo quedó ${(-r.bajo).toFixed(3)} m bajo el suelo`);
  assert.ok(r.giro > 1, `${nombre}: el cuerpo gira (${r.giro.toFixed(2)} rad)`);
  assert.ok(r.maxArt <= 3.1 + 1e-9, `${nombre}: las articulaciones dentro de sus límites`);
  if (choca) assert.ok(r.xMax <= 4.6 + 1e-9, `${nombre}: el cuerpo no atraviesa la pared (${r.xMax.toFixed(2)})`);
  assert.ok(Math.abs(Math.sin(r.final.cab)) < 1e-9 && Math.cos(r.final.cab) > 0 && Math.abs(r.final.alabeo % (2 * Math.PI)) < 1e-9, `${nombre}: termina derecho`);
  assert.ok(Math.abs(r.final.y - (suelo(r.C.x, r.C.z) + op.alto)) < 1e-6, `${nombre}: la cadera a su altura de pie`);
  const otra = simular(op, suelo, choca); assert.equal(otra.C.x, r.C.x); assert.equal(otra.t, r.t);
  console.log(`  ${nombre}: ${r.t.toFixed(2)} s, ${r.C.rebotes} rebotes, giró ${r.giro.toFixed(1)} rad, quedó a ${Math.hypot(r.C.x - op.x, r.C.z - op.z).toFixed(1)} m`);
}
const menos = simular({ x: 0, y: 0, z: 0, vx: 0, vy: 2.5, vz: 8, rumbo: 0, alto: 0.95, tipo: 'aterrizaje', menosMovimiento: true }, plano);
assert.ok(menos.giro < 1e-9 && !menos.C.activa && menos.t < 4.5, 'con «menos movimiento» no gira y se levanta');
console.log('✓ la caída con el cuerpo suelto: el choque, el aterrizaje duro (en el plano y en la ladera) y la voltereta ruedan, rebotan, se acuestan y se levantan derechos; nunca bajo el suelo ni a través de la pared; con «menos movimiento», sin giros');
