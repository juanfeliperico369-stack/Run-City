import { Bici, G } from '../../comun/bici/pedaleo.js';
export const BICIS_PEDALEO = new Set(['bike']);
const limitar = (v, a, b) => (v < a ? a : v > b ? b : v);
export const EXTRA = 0.6;
export const APRENDE = Object.freeze({ limpio: 0.004, porMetro: 0.006, caballitoSeg: 0.003, derrape: 0.0015 });
export class BiciJugador {
constructor({ hab = 0, caidas = true } = {}) {
this.bici = new Bici({ caidas });
this.hab = limitar(Number(hab) || 0, 0, 1);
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
const D2 = { ...D, vmax: D.vmax * r, vk: D.vk * r, aire: D.aire / (r * r), agarre: D.agarre * gi, radio: D.radio / Math.max(1, gi) };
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
estado() { return { ...this.bici.estado(), hab: +this.hab.toFixed(3), record: { salto: +this.record.salto.toFixed(2), caballito: +this.record.caballito.toFixed(1) } }; }
}
