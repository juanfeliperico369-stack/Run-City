import { Bici, G } from '../../comun/bici/pedaleo.js';
export const BICIS_PEDALEO = new Set(['bike']);
const limitar = (v, a, b) => (v < a ? a : v > b ? b : v);
export const EXTRA = 0.6;
export const APRENDE = Object.freeze({ limpio: 0.004, porMetro: 0.006, caballitoSeg: 0.003, derrape: 0.0015 });
export const REBUFO = Object.freeze({ corte: 0.3, cerca: 0.6, lejos: 6, lado: 0.9, alinear: 0.8, vMin: 4.2 });
export function rebufo(j, dir, v, lideres) {
if (!lideres || !lideres.length || !(v > REBUFO.vMin)) return 0;
let mejor = 0;
for (const L of lideres) {
if (L.fx * dir.x + L.fz * dir.z < REBUFO.alinear) continue;
const rx = L.x - j.x, rz = L.z - j.z, ade = rx * L.fx + rz * L.fz, lat = Math.abs(rx * L.fz - rz * L.fx);
if (ade < REBUFO.cerca || ade > REBUFO.lejos || lat > REBUFO.lado) continue;
const f = (1 - (ade - REBUFO.cerca) / (REBUFO.lejos - REBUFO.cerca)) * (1 - lat / REBUFO.lado * 0.5);
if (f > mejor) mejor = f;
}
return limitar(mejor, 0, 1);
}
export class BiciJugador {
constructor({ hab = 0, caidas = true } = {}) {
this.bici = new Bici({ caidas });
this.hab = limitar(Number(hab) || 0, 0, 1);
this.lideres = null; this.rebufo = 0; this._pos = null; this._dir = { x: 0, z: 1 };
this.golpe = 0;
this.record = { salto: 0, caballito: 0 };
}
antes(c, D, v, dt) {
const B = this.bici;
for (let i = 0; i < (c.toques || 0); i++) B.toque();
B.pedalear((c.avance || 0) > 0.12);
B.frenar(!!c.freno);
B.saltar(!!c.saltar);
const giroPedido = Number.isFinite(c.err) ? c.err : (c.giro || 0) * 1.2;
const eventos = B.paso(dt, { v, giro: giroPedido, golpe: this.golpe, hab: this.hab, arcade: !!c.arcade });
this.golpe = 0;
let salto = 0;
for (const e of eventos) {
if (e.k === 'salto') salto = Math.sqrt(2 * G * e.alto);
else if (e.k === 'limpio') { this.aprender(APRENDE.limpio + APRENDE.porMetro * e.alto); this.record.salto = Math.max(this.record.salto, e.alto); }
else if (e.k === 'caballito-seg') { this.aprender(APRENDE.caballitoSeg); this.record.caballito = Math.max(this.record.caballito, e.t); }
else if (e.k === 'baja') this.record.caballito = Math.max(this.record.caballito, e.t);
else if (e.k === 'derrape') this.aprender(APRENDE.derrape);
}
const r = Math.max(0.2, 1 + EXTRA * (B.rinde - 1)), gi = Math.max(0.05, B.giro);
if (c.pos) { const p0 = this._pos; if (p0) { const dx = c.pos.x - p0.x, dz = c.pos.z - p0.z, d = Math.hypot(dx, dz); if (d > 0.02) this._dir = { x: dx / d, z: dz / d }; } this._pos = { x: c.pos.x, z: c.pos.z }; }
const antes = this.rebufo; this.rebufo = c.pos ? rebufo(c.pos, this._dir, v, this.lideres) : 0;
if (this.rebufo > 0.25 && antes <= 0.25) eventos.push({ k: 'rebufo' });
const ka = 1 - REBUFO.corte * this.rebufo, rr = r * Math.cbrt(1 / ka);
const D2 = { ...D, vmax: D.vmax * rr, vk: D.vk * rr, aire: D.aire / (r * r) * ka, agarre: D.agarre * gi, radio: D.radio / Math.max(1, gi) };
let avance = c.avance || 0, freno = !!c.freno, err = c.err, giro = c.giro || 0;
if (B.cayendo) { avance = 0; freno = true; err = undefined; giro = 0; }
else if (avance <= 0.12 && !freno && B.sigue) { avance = 1; if (!Number.isFinite(err)) err = 0; }
return { D: D2, avance, freno: freno || B.freno, err, giro, salto, eventos };
}
despues({ vAntes, vDespues, chocando }) {
if (chocando > 0 && vAntes > 2) this.golpe = Math.max(this.golpe, limitar(1 - vDespues / vAntes, 0, 1));
}
aterrizaje(vImpacto) { return vImpacto > 6 + 3 * this.hab ? this.bici.caer('aterrizaje') : false; }
aprender(d) { this.hab = limitar(this.hab + d, 0, 1); }
get pose() { return this.bici.pose; }
estado() { return { ...this.bici.estado(), rebufo: +this.rebufo.toFixed(2), hab: +this.hab.toFixed(3), record: { salto: +this.record.salto.toFixed(2), caballito: +this.record.caballito.toFixed(1) } }; }
}
