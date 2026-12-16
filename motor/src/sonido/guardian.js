export class GuardianSonido {
constructor({ ventana = globalThis.window, documento = globalThis.document, Contexto } = {}) {
this.v = ventana; this.d = documento; this.Contexto = Contexto || ventana?.AudioContext || ventana?.webkitAudioContext || null;
this.contextos = new Set(); this.medios = new Set(); this.dormidos = new Set(); this.pausados = new Set();
this.fuera = !!documento?.hidden; this.veces = 0;
const callar = () => this.callar(), volver = () => this.volver();
this._escuchas = [];
const oir = (o, tipo, f) => { if (o?.addEventListener) { o.addEventListener(tipo, f); this._escuchas.push(() => o.removeEventListener(tipo, f)); } };
oir(documento, 'visibilitychange', () => (documento.hidden ? this.callar() : this.volver()));
oir(ventana, 'pagehide', callar); oir(ventana, 'pageshow', volver);
oir(documento, 'freeze', callar); oir(documento, 'resume', volver); oir(documento, 'pause', callar);
oir(ventana, 'app:pausa', callar); oir(ventana, 'app:sigue', volver);
}
contexto(opciones) {
if (!this.Contexto) return null;
const c = new this.Contexto(opciones); this.contextos.add(c);
if (this.fuera) { this.dormidos.add(c); c.suspend?.().catch?.(() => {}); }
return c;
}
async despertar(c) { if (!c) return false; if (this.fuera) { this.dormidos.add(c); return false; } try { await c.resume(); } catch { return false; } return c.state === 'running'; }
medio(el) { this.medios.add(el); return el; }
async reproducir(el) { this.medios.add(el); if (this.fuera) { this.pausados.add(el); return false; } try { await el.play(); return true; } catch { return false; } }
callar() {
if (this.fuera) return; this.fuera = true; this.veces++;
for (const c of this.contextos) if (c.state === 'running') { this.dormidos.add(c); c.suspend?.().catch?.(() => {}); }
for (const m of this.medios) if (!m.paused) { this.pausados.add(m); try { m.pause(); } catch { } }
try { this.v?.speechSynthesis?.cancel(); } catch { }
}
volver() {
if (!this.fuera || this.d?.hidden) return; this.fuera = false;
for (const c of this.dormidos) if (c.state !== 'closed') c.resume?.().catch?.(() => {});
this.dormidos.clear();
for (const m of this.pausados) { try { const p = m.play(); p?.catch?.(() => {}); } catch { } }
this.pausados.clear();
}
estado() { return { fuera: this.fuera, veces: this.veces, contextos: this.contextos.size, medios: this.medios.size }; }
cerrar() { for (const q of this._escuchas) q(); this._escuchas = []; }
}
let unico = null;
export function guardian() { if (!unico) unico = new GuardianSonido(); return unico; }
