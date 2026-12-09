/* Reservar la huella de los estadios para no poner mobiliario del parque encima. */
export function dentroEstadio(x, z, piezas, margen = 0) {
  return piezas.some(p => {
    if (p.modelo !== 'estadio_abierto' || !Array.isArray(p.centro) || !Array.isArray(p.frente) || !(p.ancho > 0) || !(p.fondo > 0)) return false;
    const l = Math.hypot(p.frente[0], p.frente[1]);
    if (!l) return false;
    const fx = p.frente[0] / l, fz = p.frente[1] / l;
    const dx = x - p.centro[0], dz = z - p.centro[1];
    return Math.abs(dx * fz - dz * fx) <= p.ancho / 2 + margen && Math.abs(dx * fx + dz * fz) <= p.fondo / 2 + margen;
  });
}

/* Dimensiones del césped de estadioAbierto en comun/modelos/hitos-valle.js. */
export function dentroCancha(x, z, p) {
  if (p.modelo !== 'estadio_abierto' || !(p.ancho > 0) || !(p.fondo > 0) || !Array.isArray(p.centro) || !Array.isArray(p.frente)) return false;
  const w = Math.min(220, Math.max(90, p.ancho)), d = Math.min(170, Math.max(64, p.fondo));
  const pista = Math.min(8, Math.max(3, (d - 64) * .1));
  const ancho = Math.min(105, w - 2 * (pista + 6));
  const fondo = Math.min(68, (d * .5 - 1 - pista - 1.5 - 2 * 1.6) * 2);
  const l = Math.hypot(p.frente[0], p.frente[1]); if (!l) return false;
  const fx = p.frente[0] / l, fz = p.frente[1] / l, dx = x - p.centro[0], dz = z - p.centro[1];
  return Math.abs(dx * fz - dz * fx) <= ancho / 2 && Math.abs(dx * fx + dz * fz) <= fondo / 2;
}
