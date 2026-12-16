export const G = 9.81;
const limitar = (v, a, b) => (v < a ? a : v > b ? b : v);
const suave = (a, b, x) => { const t = limitar((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const entre = (par, f) => par[0] + (par[1] - par[0]) * f;
export const ALTURA_MEDELLIN = 1495;
export const densidadAire = (h = 0) => 1.225 * Math.pow(1 - 2.25577e-5 * h, 4.2559);
export const AIRE_MEDELLIN = densidadAire(ALTURA_MEDELLIN);
export const BICI_PUBLICA = Object.freeze({ cda: 0.45, crr: 0.008, masa: 95 });
export function potenciaPara(v, b = BICI_PUBLICA, { rho = AIRE_MEDELLIN, pend = 0, ahorro = 0 } = {}) {
const k = 1 / Math.sqrt(1 + pend * pend);
return 0.5 * rho * b.cda * (1 - ahorro) * v * v * v + b.crr * b.masa * G * k * v + b.masa * G * pend * k * v;
}
export function velocidadCon(W, b = BICI_PUBLICA, op = {}) {
if (!(W > 0)) return 0;
let lo = 0, hi = 60;
for (let i = 0; i < 48; i++) { const m = (lo + hi) / 2; if (potenciaPara(m, b, op) < W) lo = m; else hi = m; }
return (lo + hi) / 2;
}
export function ahorroRebufo(v, hueco = 0.5) {
if (!(hueco < 4)) return 0;
return limitar(0.29 + (v * 3.6 - 24) * 0.0025, 0.25, 0.38) * (1 - suave(0.5, 4, hueco));
}
export const PEDALEO = Object.freeze({
crucero: 120,
arrancada: [400, 600],
toque: 0.28,
tau: 1.0,
aliento: [6, 9],
recupera: 8,
carga: 0.4,
sostener: 0.55,
despegue: [2.2, 1.4],
caballito: Object.freeze({
punto: 0.55, gravedad: 2.4, resorte: [3.5, 5], amorti: 1.6,
sostenido: 1.4, toque: 0.35,
tope: [1.05, 1.3], arranque: [0.15, 1.0]
}),
caida: 1.5
});
export class Bici {
constructor({ bici = BICI_PUBLICA, rho = AIRE_MEDELLIN, caidas = true, aliento = true } = {}) {
this.b = bici; this.rho = rho; this.caidas = caidas; this.conAliento = aliento;
this.vCrucero = velocidadCon(PEDALEO.crucero, bici, { rho });
this.reiniciar();
}
reiniciar() {
this.t = 0; this.cadencia = 0; this.aliento = 1; this.sostenido = false; this.frenando = false; this.hab = 0;
this.rinde = 1; this.ahorro = 0; this.potencia = PEDALEO.crucero;
this.boton = { saltar: false, desde: 0, usado: false };
this.carga = 0; this.y = 0; this.vy = 0; this.alto = 0;
this.cab = { arriba: false, ang: 0, w: 0, t: 0 };
this.derrape = 0; this._derrapando = false; this.caida = 0; this.lado = 1; this._sinAliento = false;
this.eventos = [];
return this;
}
get enAire() { return this.y > 0 || this.vy > 0; }
get cayendo() { return this.caida > 0; }
toque() {
if (this.caida > 0) return false;
this.cadencia = Math.min(1, this.cadencia + PEDALEO.toque);
if (this.cab.arriba) this.cab.w += PEDALEO.caballito.toque;
this.eventos.push({ k: 'toque' });
return true;
}
pedalear(on) { this.sostenido = !!on; }
frenar(on) { this.frenando = !!on; }
saltar(on) {
if (on) {
if (this.boton.saltar || this.enAire || this.caida > 0) return;
this.boton = { saltar: true, desde: this.t, usado: false };
if (this.cab.arriba) { this.boton.usado = true; this._bajarCaballito('salto', this.eventos); this._despegar(0.5, this.eventos); }
return;
}
if (!this.boton.saltar) return;
const h = this.t - this.boton.desde, usado = this.boton.usado; this.boton.saltar = false; this.carga = 0;
if (!usado && !this.enAire && !this.cab.arriba && this.caida <= 0) this._despegar(limitar(h / PEDALEO.carga, 0, 1), this.eventos);
}
caer(por = 'choque') { if (this.caida > 0 || !this.caidas) return false; this._caer(this.eventos, por); return true; }
get giro() { return this.caida > 0 ? 0 : this.enAire ? 0.25 : this.cab.arriba ? 0.6 : this._derrapando ? 1.6 : 1; }
get freno() { return this.frenando && !this.enAire && this.caida <= 0; }
get sigue() { return this.caida <= 0 && (this.sostenido || this.cadencia > 0.12 || this.cab.arriba || this.enAire); }
get ruedaLibre() { return this.caida <= 0 && !this.enAire && !this.sostenido && this.cadencia < 0.05; }
get pose() {
const k = this.caida > 0 ? 1 - this.caida / PEDALEO.caida : 0;
const ladeo = this.caida > 0 ? this.lado * 1.35 * (k < 0.2 ? suave(0, 0.2, k) : k < 0.55 ? 1 : 1 - suave(0.55, 1, k)) : 0;
const cabeceo = this.cab.arriba ? this.cab.ang : this.enAire ? limitar(this.vy * 0.05, -0.1, 0.18) : 0;
return { y: this.y, cabeceo, ladeo, derrape: this.derrape, agachado: Math.max(this.carga, 0.45 * this.cadencia), caido: this.caida > 0 };
}
estado() {
return { cadencia: +this.cadencia.toFixed(3), aliento: +this.aliento.toFixed(3), rinde: +this.rinde.toFixed(3), potencia: Math.round(this.potencia), ahorro: +this.ahorro.toFixed(3), hab: +this.hab.toFixed(2), y: +this.y.toFixed(3), alto: +this.alto.toFixed(3), caballito: this.cab.arriba ? +this.cab.ang.toFixed(3) : 0, derrape: +this.derrape.toFixed(3), caida: +this.caida.toFixed(2) };
}
paso(dt, e = {}) {
const P = PEDALEO, v = Math.max(0, e.v || 0), vc = this.vCrucero, ev = this.eventos; this.eventos = [];
const hab = this.hab = limitar(Number.isFinite(e.hab) ? e.hab : this.hab, 0, 1);
this.t += dt;
if (this.caida > 0) {
this.caida = Math.max(0, this.caida - dt); this.cadencia = 0; this.carga = 0; this.boton.saltar = false; this.rinde = 1; this.potencia = 0;
this.derrape *= Math.exp(-dt / 0.12); this._derrapando = false;
if (this.caida === 0) ev.push({ k: 'arriba' });
return ev;
}
this.cadencia *= Math.exp(-dt / P.tau);
if (this.boton.saltar && !this.enAire && !this.cab.arriba && !this.boton.usado) {
const h = this.t - this.boton.desde; this.carga = limitar(h / P.carga, 0, 1);
if (h >= P.sostener && v >= 0.25 * vc) {
this.boton.usado = true; this.carga = 0;
this.cab = { arriba: true, ang: P.caballito.arranque[0], w: P.caballito.arranque[1], t: 0 };
ev.push({ k: 'caballito' });
}
} else if (!this.boton.saltar) this.carga = 0;
const tope = entre(P.arrancada, hab), libre = !!e.arcade || !this.conAliento;
const fuelle = libre ? 1 : suave(0, 0.3, this.aliento), c = this.enAire ? 0 : this.cadencia;
this.potencia = P.crucero + c * (tope - P.crucero) * fuelle;
if (!libre) {
const gasto = c / entre(P.aliento, hab), gana = (1 - c) * (1 - c) / P.recupera;
this.aliento = limitar(this.aliento + (gana - gasto) * dt, 0, 1);
if (this.aliento <= 0.02 && !this._sinAliento) { this._sinAliento = true; ev.push({ k: 'sin-aliento' }); }
else if (this.aliento > 0.5) this._sinAliento = false;
}
this.ahorro = Number.isFinite(e.hueco) ? ahorroRebufo(v, e.hueco) : 0;
this.rinde = velocidadCon(this.potencia, this.b, { rho: this.rho, ahorro: this.ahorro }) / vc;
if (this.enAire) {
const y0 = this.y, vy0 = this.vy;
this.y += vy0 * dt - 0.5 * G * dt * dt; this.vy -= G * dt;
if (this.y <= 0) { const vi = Math.sqrt(vy0 * vy0 + 2 * G * Math.max(0, y0)); this.y = 0; this.vy = 0; this._aterrizar(e, hab, vi, ev); }
}
if (this.cab.arriba) this._caballito(dt, hab, v, vc, ev);
const g = e.giro || 0, quiere = this.frenando && !this.enAire && v > 0.35 * vc && Math.abs(g) > 0.35;
const obj = quiere ? Math.sign(g) * Math.min(0.55, Math.abs(g) * 0.6) * Math.min(1, v / vc) : 0;
this.derrape += (obj - this.derrape) * (1 - Math.exp(-dt / 0.12));
if (quiere && !this._derrapando) ev.push({ k: 'derrape' });
this._derrapando = quiere;
if (e.golpe > 0) this._choque(e.golpe, v, vc, hab, ev);
return ev;
}
_despegar(carga, ev) {
const P = PEDALEO; this.vy = P.despegue[0] + P.despegue[1] * carga * (0.6 + 0.4 * this.hab); this.y = 1e-4;
this.alto = this.vy * this.vy / (2 * G); ev.push({ k: 'salto', alto: this.alto });
}
_aterrizar(e, hab, vi, ev) {
const torcido = Math.max(0, (Math.abs(e.giro || 0) - 1.1) / 0.9), riesgo = torcido + (this.frenando ? 0.4 : 0) + Math.max(0, (vi - 3.4) / 2);
ev.push({ k: 'aterriza', v: vi });
if (this.caidas && riesgo > 0.45 + 0.5 * hab) return this._caer(ev, 'aterrizaje');
if (this.alto >= 0.2) ev.push({ k: 'limpio', alto: this.alto });
}
_caballito(dt, hab, v, vc, ev) {
const C = this.cab, K = PEDALEO.caballito; C.t += dt;
const a = (this.sostenido ? K.sostenido : 0) - K.gravedad * Math.cos(C.ang) - entre(K.resorte, hab) * (C.ang - K.punto) - K.amorti * C.w;
C.w += a * dt; C.ang += C.w * dt;
if (this.frenando || v < 0.15 * vc) return this._bajarCaballito('freno', ev);
if (C.ang <= 0) return this._bajarCaballito('limpio', ev);
if (C.ang >= entre(K.tope, hab)) { if (this.caidas) { const t = C.t; this._bajarCaballito('tope', ev, t); return this._caer(ev, 'caballito'); } return this._bajarCaballito('tope', ev); }
if (Math.floor(C.t) > Math.floor(C.t - dt)) ev.push({ k: 'caballito-seg', t: C.t });
}
_bajarCaballito(por, ev, t = this.cab.t) { if (!this.cab.arriba) return; ev.push({ k: 'baja', por, t }); this.cab = { arriba: false, ang: 0, w: 0, t: 0 }; }
_choque(imp, v, vc, hab, ev) { const riesgo = limitar((imp - 0.55) / 0.45, 0, 1) * (v / vc); if (this.caidas && riesgo > 0.6 + 0.4 * hab) this._caer(ev, 'choque'); }
_caer(ev, por) {
this.caida = PEDALEO.caida; this.lado = this.derrape < -0.02 ? -1 : this.derrape > 0.02 ? 1 : (this.lado === 1 ? -1 : 1);
this.cab = { arriba: false, ang: 0, w: 0, t: 0 }; this.cadencia = 0; this.carga = 0; this.y = 0; this.vy = 0; this.boton.saltar = false;
ev.push({ k: 'caida', por });
}
}
