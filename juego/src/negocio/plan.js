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
