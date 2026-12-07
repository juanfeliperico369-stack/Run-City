#!/usr/bin/env node
/* Run City · Ronda 6-dic (fidelidad del valle · § 5) · Prueba honesta de los 4 modelos 3D aditivos:
   - mirador_cerro (7 cerros tutelares)
   - campus_universidad (campus públicos sin logos)
   - coliseo_deportivo (unidad deportiva y coliseo cubierto sin logos)
   - estacion_metro_arco (andén largo, cubierta abovedada curva y escaleras laterales, misma convención de ejes que estacion_transporte)
   - estadio_abierto (Claude A, 6‑dic: el estadio de municipio o de barrio, a escala real, con la cancha de 105 × 68 m si cabe)
   Verifica: malla no vacía, vértices y normales finitos, anclaje minY >= -0,05, presupuesto móvil de triángulos,
   proporciones a escala real y que la geometría Three.js se construya sin NaN. */
import assert from 'node:assert/strict';
import { HITOS } from '../comun/modelos/hitos.js';

const MODELOS_FIDELIDAD = [
  { id: 'mirador_cerro', minTris: 120, maxTris: 1200, minAncho: 15, minFondo: 16, minAlto: 4.0 },
  { id: 'campus_universidad', minTris: 180, maxTris: 1200, minAncho: 44, minFondo: 30, minAlto: 12.0 },
  { id: 'coliseo_deportivo', minTris: 250, maxTris: 1600, minAncho: 60, minFondo: 46, minAlto: 17.0 },
  { id: 'estacion_metro_arco', minTris: 250, maxTris: 2200, minAncho: 26, minFondo: 74, minAlto: 15.0 },
  { id: 'estadio_abierto', minTris: 200, maxTris: 1200, minAncho: 90, minFondo: 64, minAlto: 25.0 }
];

console.log(`Verificando los ${MODELOS_FIDELIDAD.length} modelos 3D de fidelidad del Valle (Ronda 6-dic · § 5)…`);

for (const spec of MODELOS_FIDELIDAD) {
  assert.equal(typeof HITOS[spec.id], 'function', `Falta HITOS.${spec.id}`);
  const m = HITOS[spec.id]();
  const tris = m.triangulos;
  assert.ok(
    tris >= spec.minTris && tris <= spec.maxTris,
    `${spec.id}: triángulos fuera de presupuesto (${tris}, esperado [${spec.minTris}..${spec.maxTris}])`
  );
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (let i = 0; i < m.v.length; i += 3) {
    const x = m.v[i], y = m.v[i + 1], z = m.v[i + 2];
    assert.ok(Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z), `Vértice no finito en ${spec.id}`);
    if (x < minX) minX = x; if (x > maxX) maxX = x;
    if (y < minY) minY = y; if (y > maxY) maxY = y;
    if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
  }
  for (let i = 0; i < m.n.length; i++) {
    assert.ok(Number.isFinite(m.n[i]), `Normal no finita en ${spec.id}`);
  }
  assert.ok(minY >= -0.05, `${spec.id} se hunde bajo el piso (minY=${minY.toFixed(3)})`);
  const ancho = maxX - minX, fondo = maxZ - minZ, alto = maxY - minY;
  assert.ok(ancho >= spec.minAncho, `${spec.id} ancho insuficiente: ${ancho.toFixed(1)} m`);
  assert.ok(fondo >= spec.minFondo, `${spec.id} fondo insuficiente: ${fondo.toFixed(1)} m`);
  assert.ok(alto >= spec.minAlto, `${spec.id} alto insuficiente: ${alto.toFixed(1)} m`);

  /* Construir BufferGeometry de Three.js y verificar atributos sin NaN */
  const geo = m.geometria();
  const pos = geo.getAttribute('position');
  const norm = geo.getAttribute('normal');
  assert.ok(pos && pos.count === tris * 3, `${spec.id}: position.count inconsistente`);
  assert.ok(norm && norm.count === tris * 3, `${spec.id}: normal.count inconsistente`);

  console.log(
    `  ✓ ${spec.id.padEnd(20)} ${String(tris).padStart(4)} tris · ${ancho.toFixed(1)} × ${fondo.toFixed(1)} × ${alto.toFixed(1)} m (minY=${minY.toFixed(2)})`
  );
}

/* Convención de ejes: estacion_metro_arco mantiene el andén a lo largo de Z como estacion_transporte */
const estBase = HITOS.estacion_transporte();
const estArco = HITOS.estacion_metro_arco();
const rangoZ = malla => {
  let lo = Infinity, hi = -Infinity;
  for (let i = 2; i < malla.v.length; i += 3) { if (malla.v[i] < lo) lo = malla.v[i]; if (malla.v[i] > hi) hi = malla.v[i]; }
  return hi - lo;
};
assert.ok(
  rangoZ(estArco) > rangoZ(estBase) * 1.5,
  `estacion_metro_arco debe tener un andén significativamente más largo que estacion_transporte (${rangoZ(estArco).toFixed(1)} vs ${rangoZ(estBase).toFixed(1)} m)`
);
console.log(`  ✓ estacion_metro_arco respeta el eje Z del viaducto (${rangoZ(estArco).toFixed(1)} m frente a ${rangoZ(estBase).toFixed(1)} m de estacion_transporte)`);
console.log(`OK · ${MODELOS_FIDELIDAD.length} modelos 3D de fidelidad del Valle validados.`);
