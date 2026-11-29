/* Run City · comun/arte/ambiente-sonoro.js — paisaje sonoro procedural 100 % sin conexión (Web Audio API, 0 archivos MP3).
   Genera brisa suave, llovizna adaptativa, cantos de aves diurnas, grillos nocturnos y efectos puntuales (campana, salpicadura, caja).
   Cumple la regla de pausa honesta: silenciar(true) lleva la ganancia maestra a 0 en el mismo toque. */

export class AmbienteSonoro {
  constructor() {
    this.ctx = null;
    this.maestro = null;
    this.gananciaLluvia = null;
    this.gananciaBrisa = null;
    this.activo = false;
    this.silenciado = true;
    this.hora = 10;
    this.lluvia = 0;
    this.relojCanto = 1.5;
    this.efectosDisparados = 0;
  }

  iniciar() {
    if (this.activo) {
      this.silenciar(false);
      return true;
    }
    const Ctx = typeof globalThis !== 'undefined' && (globalThis.AudioContext || globalThis.webkitAudioContext);
    this.activo = true;
    this.silenciado = false;
    if (!Ctx) return true;
    try {
      this.ctx = new Ctx();
      if (this.ctx.state === 'suspended') this.ctx.resume();
      this.maestro = this.ctx.createGain();
      this.maestro.gain.value = 0.28;
      this.maestro.connect(this.ctx.destination);

      const largo = this.ctx.sampleRate * 2;
      const buf = this.ctx.createBuffer(1, largo, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < largo; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + w * 0.029;
        b1 = 0.985 * b1 + w * 0.032;
        b2 = 0.950 * b2 + w * 0.048;
        data[i] = (b0 + b1 + b2 + w * 0.02) * 0.45;
      }

      const fuenteBrisa = this.ctx.createBufferSource();
      fuenteBrisa.buffer = buf;
      fuenteBrisa.loop = true;
      const filtroBrisa = this.ctx.createBiquadFilter();
      filtroBrisa.type = 'lowpass';
      filtroBrisa.frequency.value = 460;
      this.gananciaBrisa = this.ctx.createGain();
      this.gananciaBrisa.gain.value = 0.16;
      fuenteBrisa.connect(filtroBrisa).connect(this.gananciaBrisa).connect(this.maestro);
      fuenteBrisa.start();

      const fuenteLluvia = this.ctx.createBufferSource();
      fuenteLluvia.buffer = buf;
      fuenteLluvia.loop = true;
      const filtroLluvia = this.ctx.createBiquadFilter();
      filtroLluvia.type = 'bandpass';
      filtroLluvia.frequency.value = 1850;
      this.gananciaLluvia = this.ctx.createGain();
      this.gananciaLluvia.gain.value = 0;
      fuenteLluvia.connect(filtroLluvia).connect(this.gananciaLluvia).connect(this.maestro);
      fuenteLluvia.start();
    } catch {
      this.ctx = null;
    }
    return true;
  }

  /** Silencia o reactiva en el mismo instante (sin colas de audio al pausar). */
  silenciar(si = true) {
    this.silenciado = Boolean(si);
    if (this.maestro && this.ctx) {
      this.maestro.gain.setValueAtTime(this.silenciado ? 0 : 0.28, this.ctx.currentTime);
    }
  }

  tocarEfecto(tipo = 'campana') {
    this.efectosDisparados++;
    if (!this.ctx || !this.maestro || this.silenciado) return;
    const ahora = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gan = this.ctx.createGain();
    if (tipo === 'campana') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1180, ahora);
      osc.frequency.exponentialRampToValueAtTime(1480, ahora + 0.08);
      gan.gain.setValueAtTime(0.18, ahora);
      gan.gain.exponentialRampToValueAtTime(0.001, ahora + 0.28);
    } else if (tipo === 'caja') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(220, ahora);
      osc.frequency.exponentialRampToValueAtTime(85, ahora + 0.12);
      gan.gain.setValueAtTime(0.22, ahora);
      gan.gain.exponentialRampToValueAtTime(0.001, ahora + 0.14);
    } else if (tipo === 'grillo') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(4200, ahora);
      gan.gain.setValueAtTime(0.035, ahora);
      gan.gain.exponentialRampToValueAtTime(0.001, ahora + 0.09);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(2100, ahora);
      osc.frequency.exponentialRampToValueAtTime(2750, ahora + 0.07);
      osc.frequency.exponentialRampToValueAtTime(1950, ahora + 0.15);
      gan.gain.setValueAtTime(0.055, ahora);
      gan.gain.exponentialRampToValueAtTime(0.001, ahora + 0.18);
    }
    osc.connect(gan).connect(this.maestro);
    osc.start(ahora);
    osc.stop(ahora + 0.30);
  }

  paso(dt, { hora = 10, lluvia = 0 } = {}) {
    this.hora = hora;
    this.lluvia = Math.min(1, Math.max(0, lluvia));
    if (!this.activo || this.silenciado) return;
    if (this.gananciaLluvia && this.ctx) {
      this.gananciaLluvia.gain.setTargetAtTime(this.lluvia * 0.34, this.ctx.currentTime, 0.15);
    }
    this.relojCanto -= Math.min(0.05, Math.max(0, dt));
    if (this.relojCanto <= 0) {
      const esNoche = this.hora < 6 || this.hora >= 19.5;
      this.relojCanto = esNoche ? 2.4 : 3.2;
      if (this.lluvia < 0.7) this.tocarEfecto(esNoche ? 'grillo' : 'ave');
    }
  }

  estado() {
    return {
      activo: this.activo,
      silenciado: this.silenciado,
      hora: Math.round(this.hora * 10) / 10,
      lluvia: Math.round(this.lluvia * 100) / 100,
      efectos: this.efectosDisparados
    };
  }

  cerrar() {
    this.silenciar(true);
    this.activo = false;
    if (this.ctx && typeof this.ctx.close === 'function') {
      try { this.ctx.close(); } catch { /* noop */ }
    }
    this.ctx = null;
  }
}
