export function orientacionDe(ancho, alto) { return ancho > alto ? 'horizontal' : 'vertical'; }
export function recomendar(orientacion, prefs = {}) {
if (orientacion === 'horizontal' && prefs.modo !== 'fija') return { orientacion, cambios: { modo: 'fija' }, texto: 'En horizontal se agarra con las dos manos: ¿palanca fija en su esquina?' };
if (orientacion === 'vertical' && prefs.modo !== 'flotante') return { orientacion, cambios: { modo: 'flotante' }, texto: 'En vertical se juega con un pulgar: ¿palanca flotante, donde pongas el dedo?' };
return null;
}
export function vigilarOrientacion(alCambiar, ventana = globalThis) {
let ultima = orientacionDe(ventana.innerWidth, ventana.innerHeight);
const revisar = () => { const o = orientacionDe(ventana.innerWidth, ventana.innerHeight); if (o !== ultima) { ultima = o; alCambiar(o); } };
ventana.addEventListener?.('resize', revisar); ventana.screen?.orientation?.addEventListener?.('change', revisar);
return () => { ventana.removeEventListener?.('resize', revisar); ventana.screen?.orientation?.removeEventListener?.('change', revisar); };
}
