/* Run City · el índice de sectores, sin suponer el tamaño del mundo (Orbe II, pedido O2‑B1 de Eón: «adaptar MundoOrbe al
   índice y sus límites en vez de constantes»). Antes el juego suponía 6 × 4 sectores con nombres A1..F4; Orbe II tiene
   11 × 9 celdas (A–K, y filas 4..1 y N1..N5). Aquí todo sale de indice.sectores (id y centro de cada sector de 500 m):
   - celdaDe(x, z): la llave de la celda; sectorEn(x, z): el sector que cubre ese punto (o null, fuera del mundo);
   - rectDe(id): [x0, z0, x1, z1] del sector; distanciaA(id, x, z): 0 si el punto está adentro, si no la distancia al borde.
   Coordenadas del sector: x al oriente y z al norte. */
export function indexarSectores(indice, tamano = indice.tamano_m || 500) {
  const celdas = new Map(), porId = new Map();
  const celdaDe = (x, z) => Math.floor(x / tamano) + ',' + Math.floor(z / tamano);
  for (const s of indice.sectores || []) { porId.set(s.id, s); celdas.set(celdaDe(s.x, s.z), s); }
  const rectDe = id => { const s = porId.get(id); if (!s) return null; const i = Math.floor(s.x / tamano), j = Math.floor(s.z / tamano); return [i * tamano, j * tamano, (i + 1) * tamano, (j + 1) * tamano]; };
  return {
    tamano, celdas, porId, celdaDe, rectDe,
    sectorEn: (x, z) => celdas.get(celdaDe(x, z)) || null,
    distanciaA: (id, x, z) => { const r = rectDe(id); if (!r) return Infinity; return Math.hypot(Math.max(r[0] - x, 0, x - r[2]), Math.max(r[1] - z, 0, z - r[3])); }
  };
}
