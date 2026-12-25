/* Run City · juego/src/voz.js — A‑9 de la F7, «Leer en voz alta»: la voz del teléfono (speechSynthesis, sin internet)
   lee los diálogos y las páginas perdidas.
   - Solo existe si el navegador trae una voz en español (o en inglés, si se juega en otro idioma). Si no la trae, el ajuste no aparece. Hoy la WebView de Android
     no trae voz, así que en el APK no aparece; leer allí pediría un complemento nativo (P‑9 de docs/PREGUNTAS-PENDIENTES.md).
   - Escoge la voz de Colombia si la hay, después la de Latinoamérica, México o Estados Unidos, España y cualquier otra
     en español.
   - Viene apagada. Encendida, se calla al pasar al diálogo siguiente, al cerrarse el diálogo, al abrir o cerrar un
     panel y al apagarla. */
const PREFERIDAS = { es: ['es-co', 'es-419', 'es-mx', 'es-us', 'es-es'], en: ['en-us', 'en-gb'] };
/* (0.67) la voz va con lo que se lee: los diálogos y las páginas están en español y en inglés, y los demás idiomas los muestran en inglés */
const lengua = () => /^es/i.test(globalThis.document?.documentElement?.lang || 'es') ? 'es' : 'en';
const sintesis = () => { try { return globalThis.speechSynthesis || null; } catch { return null; } };
let activa = false, voz = null, iniciada = false;
const oyentes = new Set();

function elegirVoz(voces) {
  const l = lengua(), es = voces.filter(v => new RegExp('^' + l + '([-_]|$)', 'i').test(v.lang || ''));
  const norma = v => (v.lang || '').replace('_', '-').toLowerCase();
  for (const p of PREFERIDAS[l]) { const v = es.find(x => norma(x) === p); if (v) return v; }
  return es[0] || null;
}
function cargar() {
  const s = sintesis(); if (!s) return;
  let voces = []; try { voces = s.getVoices() || []; } catch { voces = []; }
  const antes = !!voz; voz = elegirVoz(voces);
  if (!!voz !== antes) for (const f of oyentes) { try { f(!!voz); } catch (err) { console.error(err); } }
}

/** Busca las voces (llegan tarde en algunos navegadores: se escucha voiceschanged). */
export function iniciarVoz() {
  if (iniciada) return; iniciada = true;
  const s = sintesis(); if (!s || typeof globalThis.SpeechSynthesisUtterance !== 'function') return;
  cargar();
  try { s.addEventListener?.('voiceschanged', cargar); } catch { /* sin eventos: se queda con lo que haya */ }
}
/** ¿Hay voz para el idioma del juego? */
export function vozDisponible() { return !!voz && !!sintesis(); }
/** Avisa cuando aparece o desaparece la voz (para mostrar u ocultar el ajuste). */
export function alCambiarVoz(f) { oyentes.add(f); return () => oyentes.delete(f); }
/** Enciende o apaga la lectura. Al apagarla se calla. */
export function fijarLectura(on) { activa = !!on; if (!activa) callar(); }
export function lecturaActiva() { return activa && vozDisponible(); }

/** Lee un texto si la lectura está encendida (o si se pide `siempre`, como el botón «Leer» de una página). Corta lo que
    venía diciendo. Devuelve true si empezó a leer. alTerminar se llama al acabar (también si la cortan). */
export function leer(texto, { siempre = false, alTerminar = null } = {}) {
  const s = sintesis();
  if (!s || !voz || !texto || (!activa && !siempre)) return false;
  try {
    s.cancel();
    const u = new globalThis.SpeechSynthesisUtterance(String(texto));
    u.voice = voz; u.lang = voz.lang; u.rate = 0.95; u.pitch = 1;
    if (alTerminar) { let hecho = false; const fin = () => { if (!hecho) { hecho = true; alTerminar(); } }; u.onend = fin; u.onerror = fin; }
    s.speak(u);
    return true;
  } catch (err) { console.error('Leer en voz alta:', err); return false; }
}
/** Calla lo que se esté diciendo. */
export function callar() { const s = sintesis(); try { if (s && (s.speaking || s.pending)) s.cancel(); } catch { /* nada que callar */ } }
