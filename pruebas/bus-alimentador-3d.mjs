#!/usr/bin/env node
/* Run City · El Metro · Prueba honesta del bus 3D alimentador y de corredor (comun/modelos/bus-alimentador.js):
   - Valida las variantes 'alimentador' y 'corredor' con puertas cerradas y abiertas.
   - Verifica 4 ruedas giratorias apoyadas en y = 0 cuando separarRuedas = true, y 0 ruedas sueltas cuando false.
   - Verifica apoyo exacto en el suelo (minY ≈ 0), proporciones reales (corredor > alimentador), vértices/normales finitos,
     presupuesto móvil de triángulos y geometría Three.js válida sin NaN. */
import assert from 'node:assert/strict';
import { VARIANTES_BUS, busAlimentador } from '../comun/modelos/bus-alimentador.js';

console.log('Verificando busAlimentador 3D (variantes alimentador y corredor, puertas cerradas/abiertas)…');

const largos = {};
for (const variante of Object.keys(VARIANTES_BUS)) {
  for (const puertasAbiertas of [false, true]) {
    const m = busAlimentador({ variante, puertasAbiertas, separarRuedas: true });
    assert.equal(m.ruedas.length, 4, `${variante}: debe separar 4 ruedas giratorias`);
    for (const r of m.ruedas) {
      assert.ok(r.radio > 0.38 && r.radio < 0.50, `${variante}: radio de rueda fuera de rango (${r.radio})`);
      assert.ok(Math.abs(r.centro[1] - r.radio) < 0.02, `${variante}: rueda mal apoyada en y=0 (${r.centro[1]} vs ${r.radio})`);
    }

    const mFull = busAlimentador({ variante, puertasAbiertas, separarRuedas: false });
    assert.equal(mFull.ruedas.length, 0, `${variante}: separarRuedas:false debe unir las ruedas`);
    const tris = mFull.triangulos;
    assert.ok(tris >= 500 && tris <= 1600, `${variante} (puertas=${puertasAbiertas}): presupuesto fuera de rango (${tris} tris)`);

    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (let i = 0; i < mFull.v.length; i += 3) {
      const x = mFull.v[i], y = mFull.v[i + 1], z = mFull.v[i + 2];
      assert.ok(Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z), `Vértice no finito en ${variante}`);
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
      if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
    }
    for (let i = 0; i < mFull.n.length; i++) {
      assert.ok(Number.isFinite(mFull.n[i]), `Normal no finita en ${variante}`);
    }
    assert.ok(minY >= -0.02 && minY <= 0.02, `${variante}: mal apoyo en y=0 (minY=${minY.toFixed(3)})`);

    const ancho = maxX - minX, largo = maxZ - minZ, alto = maxY - minY;
    const geo = mFull.geometria();
    assert.equal(geo.getAttribute('position').count, tris * 3, 'BufferGeometry inconsistente');
    if (!puertasAbiertas) largos[variante] = largo;
    console.log(
      `  ✓ ${variante.padEnd(11)} puertas=${String(puertasAbiertas).padEnd(5)} · ${String(tris).padStart(4)} tris · ${ancho.toFixed(2)} × ${largo.toFixed(2)} × ${alto.toFixed(2)} m (minY=${minY.toFixed(3)})`
    );
  }
}

assert.ok(largos.corredor > largos.alimentador + 1.4, 'El bus de corredor debe ser más largo que el alimentador');
console.log('OK · busAlimentador 3D validado (alimentador y corredor, puertas dinámicas, 4 ruedas giratorias).');
