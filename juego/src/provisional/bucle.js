/* Run City · bucle de paso fijo PROVISIONAL, con la misma interfaz de motorcity/motor-v6/src/nucleo/bucle.js (F1, ya unido allá).
   Se usa solo mientras la copia del motor en Run-City/motor no lo traiga; juego/src/motor.js elige el del motor cuando llegue.
   - actualizar(paso, t) corre a 60 Hz fijos; dibujar(alfa, dt) recibe cuánto se avanzó hacia el paso siguiente.
   - Tope de pasos por cuadro (sin espiral de la muerte), pausa que no avanza la física y reanudar sin salto. */
export class Bucle {
  constructor({ paso = 1 / 60, maxPasos = 5, actualizar = () => {}, dibujar = () => {} } = {}) {
    Object.assign(this, { paso, maxPasos, actualizar, dibujar, acum: 0, t: 0, pasos: 0, descartado: 0, escala: 1, pausado: false, _ult: null, _raf: 0 });
  }
  pausar() { this.pausado = true; }
  reanudar() { this.pausado = false; this._ult = null; this.acum = 0; }
  cuadro(ahoraMs) {
    if (this._ult === null) { this._ult = ahoraMs; this.dibujar(0, 0); return 0; }
    let dt = Math.max(0, (ahoraMs - this._ult) / 1000); this._ult = ahoraMs;
    if (dt > 0.25) dt = 0.25;
    let n = 0;
    if (!this.pausado) {
      this.acum += dt * this.escala;
      while (this.acum >= this.paso && n < this.maxPasos) { this.actualizar(this.paso, this.t); this.t += this.paso; this.acum -= this.paso; n++; this.pasos++; }
      if (this.acum >= this.paso) { const r = this.acum % this.paso; this.descartado += this.acum - r; this.acum = r; }
    }
    this.dibujar(this.pausado ? 0 : this.acum / this.paso, dt);
    return n;
  }
  iniciar(raf = globalThis.requestAnimationFrame) { const f = ms => { this.cuadro(ms); this._raf = raf(f); }; this._raf = raf(f); return this; }
  detener(caf = globalThis.cancelAnimationFrame) { if (this._raf && caf) caf(this._raf); this._raf = 0; }
}
