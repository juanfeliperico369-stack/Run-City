const PREFERIDAS = { es: ['es-co', 'es-419', 'es-mx', 'es-us', 'es-es'], en: ['en-us', 'en-gb'] };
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
export function iniciarVoz() {
if (iniciada) return; iniciada = true;
const s = sintesis(); if (!s || typeof globalThis.SpeechSynthesisUtterance !== 'function') return;
cargar();
try { s.addEventListener?.('voiceschanged', cargar); } catch { }
}
export function vozDisponible() { return !!voz && !!sintesis(); }
export function alCambiarVoz(f) { oyentes.add(f); return () => oyentes.delete(f); }
export function fijarLectura(on) { activa = !!on; if (!activa) callar(); }
export function lecturaActiva() { return activa && vozDisponible(); }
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
export function callar() { const s = sintesis(); try { if (s && (s.speaking || s.pending)) s.cancel(); } catch { } }
