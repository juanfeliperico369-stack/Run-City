export const SIN_PRISA = 2;
let factor = 1;
const oyentes = new Set();
export function plazo(segundos) { return segundos * factor; }
export function factorPlazo() { return factor; }
export function fijarSinPrisa(activo) {
const nuevo = activo ? SIN_PRISA : 1;
if (nuevo === factor) return;
const k = nuevo / factor; factor = nuevo;
for (const f of oyentes) { try { f(k); } catch (err) { console.error('Sin prisa:', err); } }
}
export function alCambiarPlazo(f) { oyentes.add(f); return () => oyentes.delete(f); }
