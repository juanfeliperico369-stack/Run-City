/* Geometría de una calzada poligonal, en metros (x este, z norte).
 * Todavía no decide qué vías son seguras para tráfico ni evita obstáculos. */
const acotar = (v, a, b) => Math.max(a, Math.min(b, v));

export function prepararTrayectoriaVial(puntos) {
  if (!Array.isArray(puntos) || puntos.length < 2) throw new RangeError('La vía necesita al menos dos puntos');
  const copia = puntos.map(p => {
    if (!Array.isArray(p) || p.length < 2 || !p.slice(0, 2).every(Number.isFinite)) throw new RangeError('Punto vial inválido');
    return [p[0], p[1]];
  });
  const distancias = [0], direcciones = [];
  for (let i = 1; i < copia.length; i++) {
    const dx = copia[i][0] - copia[i - 1][0], dz = copia[i][1] - copia[i - 1][1];
    const largo = Math.hypot(dx, dz);
    if (largo < 1e-6) throw new RangeError('La vía tiene puntos repetidos');
    direcciones.push([dx / largo, dz / largo]);
    distancias.push(distancias[i - 1] + largo);
  }
  const normales = copia.map((_, i) => {
    const anterior = direcciones[Math.max(0, i - 1)], siguiente = direcciones[Math.min(i, direcciones.length - 1)];
    // Una inversión del eje no tiene normal media; no inventar carriles allí.
    const dx = anterior[0] + siguiente[0], dz = anterior[1] + siguiente[1], largo = Math.hypot(dx, dz);
    if (largo < 1e-6) throw new RangeError('La vía cambia de sentido sobre sí misma');
    return [-dz / largo, dx / largo];
  });
  for (let i = 1; i < normales.length; i++) {
    if (normales[i - 1][0] * normales[i][0] + normales[i - 1][1] * normales[i][1] < -.999999) {
      throw new RangeError('Normales viales incompatibles');
    }
  }
  return { puntos: copia, distancias, normales, largo: distancias.at(-1) };
}

export function puntoEnTrayectoria(g, distancia, offset) {
  const u = acotar(distancia, 0, g.largo);
  let lo = 0, hi = g.distancias.length - 1;
  while (hi - lo > 1) { const m = Math.floor((lo + hi) / 2); if (g.distancias[m] <= u) lo = m; else hi = m; }
  const t = (u - g.distancias[lo]) / (g.distancias[hi] - g.distancias[lo]);
  const a = g.puntos[lo], b = g.puntos[hi], n = g.normales[lo], m = g.normales[hi];
  const nx = n[0] * (1 - t) + m[0] * t, nz = n[1] * (1 - t) + m[1] * t, escala = Math.hypot(nx, nz);
  return { x: a[0] + (b[0] - a[0]) * t + offset * nx / escala,
    z: a[1] + (b[1] - a[1]) * t + offset * nz / escala };
}

/** Muestrea el eje o un desplazamiento lateral. La posición es continua en
 * cada vértice; las esquinas aún necesitan validación de huella del vehículo. */
export function muestraTrayectoriaVial(g, distancia, offset = 0, sentido = 1) {
  if (!g || !Number.isFinite(distancia) || distancia < 0 || distancia > g.largo || !Number.isFinite(offset) || ![1, -1].includes(sentido)) throw new RangeError('Muestra vial inválida');
  const u = sentido === 1 ? distancia : g.largo - distancia;
  const p = puntoEnTrayectoria(g, u, offset);
  const delta = Math.min(.05, g.largo / 1000);
  const antes = puntoEnTrayectoria(g, u - delta, offset), despues = puntoEnTrayectoria(g, u + delta, offset);
  return { ...p, rumbo: Math.atan2((despues.x - antes.x) * sentido, (despues.z - antes.z) * sentido) };
}
