#!/usr/bin/env node
/* Run City · la lógica del paseo en Metro y en tranvía (juego/src/paseo-riel.js), sin navegador: con las estaciones del índice
   del valle y los rieles (rieles.json, armados como en mundo.js), cada par de estaciones seguidas de las líneas A, B y T, en los
   dos sentidos:
   - el paseo existe (las dos estaciones a menos de 150 m del eje de su línea);
   - sale junto a la estación de salida y termina junto a la de llegada (proyectadas a la línea, por la vía de su sentido);
   - avanza sin saltos ni retrocesos, a 30 m/s como mucho, y dura lo de un viaje de juego (de 5 s a 90 s);
   - con la pausa (dt 0) no avanza;
   - en el viaducto la vista va a 10,5 m del suelo y en el tranvía a 2,5 m. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PaseoRiel, enLinea } from '../src/paseo-riel.js';
import { normalizarIndice } from '../../comun/sector-formato.js';

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), M = path.join(RAIZ, 'mundo', 'valle', 'ciudad');
const I = normalizarIndice(JSON.parse(fs.readFileSync(path.join(M, 'indice.json'), 'utf8'))), R = JSON.parse(fs.readFileSync(path.join(M, 'rieles.json'), 'utf8'));
const rieles = []; for (const [id, tramos] of Object.entries(R.lineas)) for (const pts of tramos) if (pts.length >= 2) rieles.push({ id, elevada: (R.elevadas || ['A', 'B']).includes(id), pts });
const mundo = { rieles, datos: new Map(), idSector: () => null, altura: () => 0 };   // sin sectores: la vista toma el suelo en 0
const cam = { position: { x: 0, y: 0, z: 0 }, getWorldDirection: v => v.set(0, 0, -1) };
let paseos = 0, tMin = Infinity, tMax = 0;
for (const linea of ['A', 'B', 'T']) {
  const E = I.estaciones.filter(e => e.linea === linea).sort((a, b) => a.orden - b.orden);
  assert.ok(E.length >= 2, 'la línea ' + linea + ' tiene estaciones');
  for (let k = 0; k + 1 < E.length; k++) for (const [a, b] of [[E[k], E[k + 1]], [E[k + 1], E[k]]]) {
    const P = new PaseoRiel({ mundo }); let llego = null; P.alTerminar = h => { llego = h; };
    assert.ok(P.iniciar(a, b, cam), `no hay paseo de ${a.nombre} a ${b.nombre} (línea ${linea})`);
    const plan = P.P, ini = P.punto();
    const sal = enLinea(plan.L, plan.s0, 1.9 * plan.sentido), lle = enLinea(plan.L, plan.s1, 1.9 * plan.sentido);
    assert.ok(Math.hypot(ini.x - sal.x, ini.z - sal.z) < 0.5, 'sale junto a ' + a.nombre);
    assert.equal(ini.y, plan.L.elevada ? 10.5 : 2.5, 'la altura de la vista');
    P.paso(0); assert.equal(P.recorrido, 0, 'con la pausa no avanza');
    let t = 0, antes = ini, maxPaso = 0, vMax = 0, recorrido = 0;
    while (P.activo && !P.llegando && t < 300) {
      const dt = 1 / 30; P.paso(dt); t += dt; const q = P.punto();
      maxPaso = Math.max(maxPaso, Math.hypot(q.x - antes.x, q.z - antes.z)); vMax = Math.max(vMax, P.v);
      assert.ok(P.recorrido >= recorrido, 'no retrocede'); recorrido = P.recorrido; antes = q;
    }
    await Promise.resolve(); await Promise.resolve();
    assert.ok(!P.activo && llego === b, `el paseo de ${a.nombre} a ${b.nombre} no llegó`);
    assert.ok(Math.hypot(antes.x - lle.x, antes.z - lle.z) < 0.5, 'termina junto a ' + b.nombre);
    assert.ok(maxPaso < 1.6 && vMax <= 30.0001, `salta ${maxPaso.toFixed(2)} m en un cuadro o pasa de 30 m/s`);
    assert.ok(t > 5 && t < 90, `el paseo de ${a.nombre} a ${b.nombre} dura ${t.toFixed(0)} s`);
    paseos++; tMin = Math.min(tMin, t); tMax = Math.max(tMax, t);
  }
}
/* con alLlegar (el juego), el tren se queda en cada estación: se sigue o se devuelve desde él, bajarse lo termina con alTerminar y
   soltar lo cierra sin bajarse (el transbordo sigue en la cabina del cable) */
{
  const E = I.estaciones.filter(e => e.linea === 'A').sort((a, b) => a.orden - b.orden).slice(0, 3);
  const P = new PaseoRiel({ mundo }), paradas = []; let bajo = null;
  const ir = (a, b) => { P.alLlegar = h => paradas.push(h); P.alTerminar = h => { bajo = h; }; assert.ok(P.iniciar(a, b, cam), `de ${a.nombre} a ${b.nombre} desde el tren`); for (let t = 0; P.activo && !P.enEstacion && !P.llegando && t < 300; t += 1 / 30) P.paso(1 / 30); };
  ir(E[0], E[1]); assert.ok(P.activo && P.enEstacion && P.estado().enEstacion && paradas[0] === E[1], 'el tren se queda en ' + E[1].nombre);
  const q = P.punto(); P.paso(1); assert.ok(P.punto().x === q.x && P.punto().z === q.z, 'en la estación el tren espera');
  ir(E[1], E[2]); assert.ok(P.enEstacion && paradas[1] === E[2], 'sigue a ' + E[2].nombre);
  ir(E[2], E[1]); assert.ok(P.enEstacion && paradas[2] === E[1] && bajo === null, 'se devuelve a ' + E[1].nombre + ' sin bajarse');
  P.bajarse(); await Promise.resolve(); await Promise.resolve();
  assert.ok(!P.activo && bajo === E[1], 'bajarse lo termina en ' + E[1].nombre);
  bajo = null; ir(E[1], E[0]); P.soltar(); await Promise.resolve(); await Promise.resolve();
  assert.ok(!P.activo && bajo === null && P.alTerminar === null, 'soltar lo cierra sin bajarse');
}
console.log(`✓ el paseo en Metro y en tranvía: ${paseos} tramos (A, B y T, en los dos sentidos), de ${tMin.toFixed(0)} a ${tMax.toFixed(0)} s, sin saltos ni retrocesos, a 30 m/s como mucho, quieto con la pausa, y la parada en cada estación (seguir, devolverse, bajarse o soltar)`);
