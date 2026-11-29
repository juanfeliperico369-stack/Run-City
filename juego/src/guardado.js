/* Run City · el guardado versionado del juego (runcity.v1, en el almacenamiento local del navegador; no sale del celular).
   Se mezcla con la base campo por campo y con su tipo, para que un guardado viejo o dañado nunca rompa el juego.
   Cuando el motor traiga su guardado versionado con migraciones (Claude A), este archivo lo usa por debajo. */
export const CLAVE = 'runcity.v1';
export const BASE = Object.freeze({
  v: 1, paginas: 0, hojas: 0, creditos: 0, vehiculo: 'foot', comprados: ['foot'],
  estrellas: 0, logros: [], cosComprados: [],   // las estrellas: el prestigio de Orbe (decisión del autor del 28-nov); los logros ya premiados
  cos: { casco: 'h0', ropa: 'r0', pintura: 'p0', piel: 's0', pelo: 'k0' },
  perdidas: [], pistas: [], entregas: 0, distancia_m: 0,
  prologoVisto: false, prologo: { mision: 0, paso: 0, contador: 0, terminado: false },
  racha: { record: 0, partidas: 0, tutorial: false },
  ajustes: { palanca: 'flotante', tamano: 116, opacidad: 0.82, zurdo: false, sonido: true, menosMovimiento: false, calidad: 'auto', seguirSola: false, manejo: 'libre', escalaUi: 1, sensibilidadCamara: 1, invertirCamara: false, autoAlSubir: false, perspectiva: 'maqueta', hora: 'ciclo', clima: 'cambia' },
  hora: 7.5,   // la hora de Orbe (el día sigue donde quedó)
  pos: null, creado: 0
});
function mezclar(base, dato) {
  if (Array.isArray(base)) return Array.isArray(dato) ? dato.slice(0, 500) : base.slice();
  if (base && typeof base === 'object') { const out = {}; for (const k of Object.keys(base)) out[k] = mezclar(base[k], dato && typeof dato === 'object' ? dato[k] : undefined); return out; }
  if (base === null) return Array.isArray(dato) && dato.length === 2 && dato.every(Number.isFinite) ? dato : null;
  return typeof dato === typeof base && (typeof dato !== 'number' || Number.isFinite(dato)) ? dato : base;
}
/* la ranura: Orbe II guarda aparte, en «runcity.v1.orbe-ii», para que el guardado de
   hoy nunca reciba una posición de la tierra nueva. La primera vez arranca de una copia del de hoy: las mismas coordenadas
   valen en los dos mundos, porque lo de hoy no se movió (O2‑B1: migrar el guardado sin mover lo de hoy) */
let ranuraActual = '';
/* un mundo con otro mapa (el valle, F3) trae el progreso pero no el lugar: posicionPropia hace que la copia del guardado de
   hoy llegue sin posición, y el juego arranca en el inicio de ese mundo */
let posicionPropia = false;
export function ranura(nombre = '', { posicionPropia: propia = false } = {}) { ranuraActual = nombre ? '.' + nombre : ''; posicionPropia = !!(nombre && propia); return CLAVE + ranuraActual; }
const clave = () => CLAVE + ranuraActual;
export function cargar(almacen = globalThis.localStorage) {
  let dato = null;
  try {
    const propio = almacen.getItem(clave());
    dato = JSON.parse(propio || (ranuraActual ? almacen.getItem(CLAVE) : null) || 'null');
    if (!propio && posicionPropia && dato) dato.pos = null;
  } catch (e) { dato = null; }
  const e = mezclar(BASE, dato);
  if (!e.creado) e.creado = Date.now();
  if (!e.comprados.includes('foot')) e.comprados.unshift('foot');
  for (const k of ['paginas', 'hojas', 'creditos', 'estrellas']) e[k] = Math.max(0, Math.floor(e[k]));
  return e;
}
export function guardar(e, almacen = globalThis.localStorage) { try { almacen.setItem(clave(), JSON.stringify(e)); return true; } catch (err) { return false; } }
