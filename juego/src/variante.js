export const VARIANTES = Object.freeze({
original: Object.freeze({ id: 'original', nombre: 'Run City', clave: 'runcity.v1', mundoInicial: null, inicio: null, portada: null }),
directo: Object.freeze({
id: 'directo', nombre: 'Run City Directo', clave: 'runcity-directo.v1', mundoInicial: 'valle',
inicio: Object.freeze({ vehiculo: 'bike', comprados: Object.freeze(['foot', 'bike']), prologoVisto: true, hora: 17.2, perspectiva: 'justa' }),
portada: Object.freeze({ edicion: 'Edición Directo', antetitulo: 'Medellín desde el primer minuto', lema: '¡Al valle de una, en bici!' })
})
});
export function detectarVariante(busqueda = globalThis.location?.search || '', doc = globalThis.document) {
let id = null;
try { id = new URLSearchParams(busqueda).get('variante'); } catch (e) { id = null; }
if (!id) id = doc?.querySelector?.('meta[name="run-city-variante"]')?.content || 'original';
return VARIANTES[id] || VARIANTES.original;
}
export function aplicarInicio(guardado, variante) {
const i = variante?.inicio;
if (!i || !guardado) return guardado;
if (Array.isArray(i.comprados)) for (const v of i.comprados) if (!guardado.comprados.includes(v)) guardado.comprados.push(v);
if (i.vehiculo && guardado.comprados.includes(i.vehiculo)) guardado.vehiculo = i.vehiculo;
if (i.prologoVisto) { guardado.prologoVisto = true; guardado.prologo = { ...guardado.prologo, terminado: true }; }
if (Number.isFinite(i.hora)) guardado.hora = i.hora;
if (i.perspectiva && guardado.ajustes) guardado.ajustes.perspectiva = i.perspectiva;
return guardado;
}
export function vestirPagina(variante, doc = globalThis.document) {
if (!doc || !variante || variante.id === 'original') return;
doc.documentElement.dataset.variante = variante.id;
doc.title = variante.nombre;
const p = variante.portada; if (!p) return;
const poner = (sel, txt) => { const el = doc.querySelector(sel); if (el && txt) el.textContent = txt; };
poner('#portada .edicion > span:first-child', p.edicion);
poner('#portada .antetitulo', p.antetitulo);
poner('#portada .lema', p.lema);
const marca = doc.querySelector('#portada .marca'); if (marca) marca.alt = variante.nombre;
}
