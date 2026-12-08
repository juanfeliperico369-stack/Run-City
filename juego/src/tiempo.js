/* Run City · juego/src/tiempo.js — A‑8 de la F7, «Sin prisa»: un solo factor para todos los relojes del juego (los
   encargos, la racha, los mentores, el prólogo y el valle).
   - Con «Sin prisa», cada reloj da el doble de tiempo. El reloj sigue mostrando segundos de verdad: lo que cambia es
     cuánto tiempo se da, no lo rápido que corre.
   - Al cambiar el ajuste, los relojes que van corriendo se estiran o se encogen en la misma proporción. Cada módulo con
     un reloj en curso se apunta con alCambiarPlazo(k => …).
   - Viene apagado: sin el ajuste, el juego es el de siempre (factor 1). */
export const SIN_PRISA = 2;
let factor = 1;
const oyentes = new Set();

/** Los segundos que da un reloj que empieza ahora: los del contenido, por el factor. */
export function plazo(segundos) { return segundos * factor; }

/** El factor actual (1, o SIN_PRISA con el ajuste encendido). */
export function factorPlazo() { return factor; }

/** Enciende o apaga «Sin prisa». Los relojes en curso se escalan por nuevo ÷ viejo. */
export function fijarSinPrisa(activo) {
  const nuevo = activo ? SIN_PRISA : 1;
  if (nuevo === factor) return;
  const k = nuevo / factor; factor = nuevo;
  for (const f of oyentes) { try { f(k); } catch (err) { console.error('Sin prisa:', err); } }
}

/** Un módulo con un reloj en curso se apunta para escalarlo cuando cambie el ajuste. Devuelve cómo borrarse. */
export function alCambiarPlazo(f) { oyentes.add(f); return () => oyentes.delete(f); }
