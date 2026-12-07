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
