/* Run City · la bici de mundo abierto en el jugador (N2 del pedido del autor del 13‑dic, § 4.1 de docs/PEDIDO-DEL-AUTOR-13DIC.md;
   Fase 2 del plan vivo). Une el módulo común comun/bici/pedaleo.js (el mismo de EnCicla 3D) con la dinámica de las ruedas
   (dinamica.js) que ya mueve la bici en el valle, en Orbe y en Guatapé. Lógica pura, sin Three.js ni la página.
   La prueba sin navegador: juego/pruebas/bici-jugador.mjs.
   Lo que hace quien juega, con los botones que ya tiene:
   - la palanca hacia adelante pedalea sostenido (el paseo, 24 km/h en Medellín);
   - «Pedalear» (el botón de correr, o Mayús) es el toque: tocado seguido arranca más rápido, hasta 40 km/h sin práctica y 46 con
     toda, mientras dure el aliento. Con la palanca suelta, la bici sigue derecho mientras tenga impulso;
   - «Saltar» tocado es el salto de conejo; sostenido salta más alto, y sostenido más de medio segundo rodando levanta la rueda de
     adelante (el caballito), que se sostiene a toques: si se pasa del tope, se va para atrás;
   - frenar con la palanca de lado, rápido, derrapa la rueda de atrás y dobla más cerrado;
   - la caída es suave, para todo público (se va de lado, se sacude y vuelve a montar en 1,5 s).
   La habilidad sube rodando bien: cada salto limpio, cada segundo de caballito y cada derrape; con más, se arranca más, se salta
   más alto y se cae menos. Se guarda en runcity.v1 (bici.hab). */
import { Bici, G } from '../../comun/bici/pedaleo.js';

/* las bicis de pedal que llevan el pedaleo (la eléctrica y el triciclo siguen con la dinámica sola) */
export const BICIS_PEDALEO = new Set(['bike']);
const limitar = (v, a, b) => (v < a ? a : v > b ? b : v);
/* lo que suma a la habilidad cada cosa bien hecha: unas 250 maniobras limpias la llenan */
/* la bici de Run City ya va a 35 km/h de paseo (arcade, R10 del plan: nada se siente lento) y no a los 24 de la física: de lo que
   la arrancada suma sobre el paseo se toma el 60 %, así llega a unos 49 km/h sin práctica y a 55 con toda, y no a 58 y 68 */
export const EXTRA = 0.6;
export const APRENDE = Object.freeze({ limpio: 0.004, porMetro: 0.006, caballitoSeg: 0.003, derrape: 0.0015 });
/* el rebufo (Fase 2): pegado detrás de un ciclista de la calle, el aire empuja menos. A una rueda de distancia el de atrás gasta
   cerca de un 30 % menos contra el aire (lo que miden los túneles de viento con ciclistas); se desvanece hasta los 6 m y a más de
   0,9 m de lado. Solo cuenta si van para el mismo lado y a más de 15 km/h (abajo de eso el aire casi no pesa) */
export const REBUFO = Object.freeze({ corte: 0.3, cerca: 0.6, lejos: 6, lado: 0.9, alinear: 0.8, vMin: 4.2 });
/* cuánto rebufo hay (0..1). j: { x, z } donde va el jugador; dir: { x, z } su dirección (unitaria) y v su rapidez;
   lideres: [{ x, z, fx, fz, v }] los ciclistas cerca, con su dirección unitaria */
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
    this.lideres = null; this.rebufo = 0; this._pos = null; this._dir = { x: 0, z: 1 };   /* el rebufo: los ciclistas de la calle cerca */
    this.golpe = 0;          /* el choque del paso anterior (se le pasa a la bici en el siguiente) */
    this.record = { salto: 0, caballito: 0 };
  }
  /* antes del paso de la dinámica. c: { toques (los toques de pedal desde el paso anterior), avance 0..1, freno, saltar (sostenido),
     err (rad, la palanca libre) o giro (−1..1), arcade }; D: el perfil de dinamica.js; v: la velocidad (m/s).
     Devuelve { D (el perfil con lo que rinde la bici), avance, freno, err, giro, salto (m/s hacia arriba, 0 si no saltó), eventos } */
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
    /* lo que rinde: la velocidad punta (y su potencia) sube con la arrancada; el aire se ajusta para que la nueva punta sea la
       física (a la misma potencia por velocidad); el agarre y el radio, con lo que rinde el manubrio */
    const r = Math.max(0.2, 1 + EXTRA * (B.rinde - 1)), gi = Math.max(0.05, B.giro);
    /* el rebufo: la dirección es la de lo que se movió (no depende de cómo se mida el rumbo) */
    if (c.pos) { const p0 = this._pos; if (p0) { const dx = c.pos.x - p0.x, dz = c.pos.z - p0.z, d = Math.hypot(dx, dz); if (d > 0.02) this._dir = { x: dx / d, z: dz / d }; } this._pos = { x: c.pos.x, z: c.pos.z }; }
    const antes = this.rebufo; this.rebufo = c.pos ? rebufo(c.pos, this._dir, v, this.lideres) : 0;
    if (this.rebufo > 0.25 && antes <= 0.25) eventos.push({ k: 'rebufo' });
    /* con la misma potencia, la punta crece con la raíz cúbica de lo que baja el aire (P = k·v³): un 30 % menos da un 12 % más */
    const ka = 1 - REBUFO.corte * this.rebufo, rr = r * Math.cbrt(1 / ka);
    const D2 = { ...D, vmax: D.vmax * rr, vk: D.vk * rr, aire: D.aire / (r * r) * ka, agarre: D.agarre * gi, radio: D.radio / Math.max(1, gi) };
    let avance = c.avance || 0, freno = !!c.freno, err = c.err, giro = c.giro || 0;
    if (B.cayendo) { avance = 0; freno = true; err = undefined; giro = 0; }
    /* con la palanca suelta sigue derecho mientras haya impulso (pedalea sostenido, viene de toques, va en caballito o en el aire) */
    else if (avance <= 0.12 && !freno && B.sigue) { avance = 1; if (!Number.isFinite(err)) err = 0; }
    return { D: D2, avance, freno: freno || B.freno, err, giro, salto, eventos };
  }
  /* después del paso: lo que frenó el choque (de 0 a 1, de frente y rápido) para el paso siguiente */
  despues({ vAntes, vDespues, chocando }) {
    if (chocando > 0 && vAntes > 2) this.golpe = Math.max(this.golpe, limitar(1 - vDespues / vAntes, 0, 1));
  }
  /* una caída del mundo (un aterrizaje desde muy alto) tumba según la habilidad */
  aterrizaje(vImpacto) { return vImpacto > 6 + 3 * this.hab ? this.bici.caer('aterrizaje') : false; }
  aprender(d) { this.hab = limitar(this.hab + d, 0, 1); }
  get pose() { return this.bici.pose; }
  estado() { return { ...this.bici.estado(), rebufo: +this.rebufo.toFixed(2), hab: +this.hab.toFixed(3), record: { salto: +this.record.salto.toFixed(2), caballito: +this.record.caballito.toFixed(1) } }; }
}
