#!/usr/bin/env node
/* Run City · EnCicla · Prueba honesta del camión 3D portabicicletas (camionBicis, Ronda 6-dic § 2.1 · Balance):
   - Verifica cargas progresivas 0, 4, 6 y 8 bicicletas (triángulos crecientes y acotados).
   - Verifica 4 ruedas independientes para giro real (Δθ = v·dt/r) cuando separarRuedas = true,
     y 0 ruedas sueltas cuando separarRuedas = false (modo tráfico / malla única).
   - Verifica anclaje al suelo (minY >= -0,02), vértices y normales finitos, dimensiones reales coherentes
     con camion y geometría Three.js válida sin NaN. */
import assert from 'node:assert/strict';
import { camionBicis } from '../comun/modelos/vehiculos.js';

console.log('Verificando camionBicis (modo Balance · Las Bicis)…');

const trisPorCarga = {};
for (const carga of [0, 4, 6, 8]) {
  const m = camionBicis(carga, { separarRuedas: true });
  assert.equal(m.ruedas.length, 4, `camionBicis(${carga}) debe separar 4 ruedas giratorias`);
  for (const r of m.ruedas) {
    assert.ok(r.radio > 0.3 && r.radio < 0.4, `Radio de rueda fuera de rango: ${r.radio}`);
    assert.ok(Math.abs(r.centro[1] - r.radio) < 0.02, `Rueda no apoyada en y = 0 (y=${r.centro[1]}, r=${r.radio})`);
  }

  /* Comprobar también en modo malla única (incluye las 4 ruedas para medir bounding box total y minY) */
  const mFull = camionBicis(carga, { separarRuedas: false });
  assert.equal(mFull.ruedas.length, 0, 'Con separarRuedas:false las ruedas van en la malla principal');
  const tris = mFull.triangulos;
  assert.ok(tris >= 400 && tris <= 2800, `Presupuesto móvil fuera de rango para carga ${carga}: ${tris} tris`);

  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (let i = 0; i < mFull.v.length; i += 3) {
    const x = mFull.v[i], y = mFull.v[i + 1], z = mFull.v[i + 2];
    assert.ok(Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z), `Vértice no finito en carga ${carga}`);
    if (x < minX) minX = x; if (x > maxX) maxX = x;
    if (y < minY) minY = y; if (y > maxY) maxY = y;
    if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
  }
  for (let i = 0; i < mFull.n.length; i++) {
    assert.ok(Number.isFinite(mFull.n[i]), `Normal no finita en carga ${carga}`);
  }
  assert.ok(minY >= -0.02 && minY <= 0.02, `Apoyo en suelo incorrecto en carga ${carga}: minY=${minY.toFixed(3)}`);
  const largo = maxZ - minZ, ancho = maxX - minX, alto = maxY - minY;
  assert.ok(largo >= 4.4 && largo <= 5.2, `Largo base fuera de rango: ${largo.toFixed(2)} m`);
  assert.ok(ancho >= 1.5 && ancho <= 2.2, `Ancho base fuera de rango: ${ancho.toFixed(2)} m`);
  assert.ok(alto >= 1.7 && alto <= 2.2, `Alto base fuera de rango: ${alto.toFixed(2)} m`);

  const geo = mFull.geometria();
  assert.equal(geo.getAttribute('position').count, tris * 3, 'BufferGeometry inconsistente');
  trisPorCarga[carga] = tris;
  console.log(`  ✓ carga ${carga} bicis · ${String(tris).padStart(4)} tris · ${ancho.toFixed(2)} × ${largo.toFixed(2)} × ${alto.toFixed(2)} m (minY=${minY.toFixed(3)})`);
}

assert.ok(
  trisPorCarga[8] > trisPorCarga[6] && trisPorCarga[6] > trisPorCarga[4] && trisPorCarga[4] > trisPorCarga[0],
  'Los triángulos deben crecer al cargar más bicicletas en la plataforma'
);
console.log('OK · camionBicis 3D validado (0..8 bicis, 4 ruedas giratorias, apoyado en y = 0).');
