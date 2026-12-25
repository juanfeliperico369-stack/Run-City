/* Run City · el negocio (pedido del autor del 25‑dic‑2026), en una sola tabla. Es el mismo juego en todas partes; cambia cómo se paga:
   - movil (Play Store y iOS): gratis. Todo se gana jugando; hay venta de cosas una por una, la versión desbloqueada, el apoyo y un
     anuncio por nivel subido.
   - web (la Página Oficial): gratis, con los mismos anuncios y el apoyo. No vende nada: quien quiera, abre todo con un botón.
   - descarga (Windows, Mac y Linux desde la Página Oficial): como la web, pero sin anuncios, porque no hay conexión.
   - completa (Steam, Epic Games, Microsoft Store): se paga una vez en la tienda. Todo abierto y sin anuncios.
   - taller: el juego sin publicar (el repositorio y las pruebas): como la completa, sin páginas que se abran solas.
   Lo pone el armado en <meta name="run-city-negocio">; ?negocio= lo cambia para probar, y solo donde el juego no está publicado. */
export const EDICIONES = Object.freeze({
  taller: Object.freeze({ id: 'taller', abierto: true, anuncios: false, vende: false, regala: false, apoyo: false, paginas: false }),
  completa: Object.freeze({ id: 'completa', abierto: true, anuncios: false, vende: false, regala: false, apoyo: false, paginas: true }),
  movil: Object.freeze({ id: 'movil', abierto: false, anuncios: true, vende: true, regala: false, apoyo: true, paginas: true }),
  web: Object.freeze({ id: 'web', abierto: false, anuncios: true, vende: false, regala: true, apoyo: true, paginas: true }),
  descarga: Object.freeze({ id: 'descarga', abierto: false, anuncios: false, vende: false, regala: true, apoyo: true, paginas: true })
});
export function detectarNegocio(busqueda = globalThis.location?.search || '', doc = globalThis.document) {
  const meta = doc?.querySelector?.('meta[name="run-city-negocio"]')?.content || '';
  if (meta) return EDICIONES[meta] || EDICIONES.completa;
  let q = null; try { q = new URLSearchParams(busqueda).get('negocio'); } catch { q = null; }
  return EDICIONES[q] || EDICIONES.taller;
}
