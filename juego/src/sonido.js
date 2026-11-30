/* Run City · el sonido: los efectos de Run Scooter sintetizados con WebAudio a partir de sus recetas
   (contenido/run-city/sonidos.json, exportadas tal cual) y el rodar que sube con la velocidad (§ 12: la velocidad se oye).
   El guardián: al salir de la app (pestaña oculta o página que se va) todo calla; al volver, sigue donde estaba.
   El contexto se crea con el primer toque (los navegadores no dejan sonar antes). */
export class Sonido {
  constructor(recetas) {
    this.recetas = recetas.efectos || {}; this.ctx = null; this.activo = true; this.combo = 0; this.comboT = -9;
    const calla = () => { if (this.ctx && this.ctx.state === 'running') this.ctx.suspend().catch(() => {}); };
    document.addEventListener('visibilitychange', () => { if (document.hidden) calla(); else if (this.activo && this.ctx) this.ctx.resume().catch(() => {}); });
    addEventListener('pagehide', calla);
    addEventListener('blur', calla);
    addEventListener('focus', () => { if (this.activo && this.ctx && !document.hidden) this.ctx.resume().catch(() => {}); });
  }
  get estado() { return this.ctx ? this.ctx.state : 'sin-iniciar'; }
  iniciar() {
    if (this.ctx) { if (this.ctx.state === 'suspended' && this.activo && !document.hidden) this.ctx.resume().catch(() => {}); return; }
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext; if (!AC) return;
    try { this.ctx = new AC(); } catch (e) { return; }
    const c = this.ctx; this.salida = c.createGain(); this.salida.gain.value = this.activo ? 0.6 : 0; this.salida.connect(c.destination);
    const b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.ruido = b;
    /* el rodar: ruido filtrado continuo cuyo volumen y tono siguen a la velocidad */
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; s.loop = true; f.type = 'bandpass'; f.frequency.value = 600; f.Q.value = 0.8; g.gain.value = 0;
    s.connect(f); f.connect(g); g.connect(this.salida); s.start(); this.rodarG = g; this.rodarF = f;
  }
  activar(si) { this.activo = !!si; if (!this.ctx) return; this.salida.gain.setTargetAtTime(si ? 0.6 : 0, this.ctx.currentTime, 0.05); if (si && !document.hidden) this.ctx.resume().catch(() => {}); }
  /* el sonido de rodar: v en m/s, si va a pie y clase de vehículo (humano, motor, electrico, ruedas) */
  rodar(v, pie, tipo = '') {
    if (!this.ctx || !this.rodarG) return;
    const t = this.ctx.currentTime, k = Math.min(1, Math.max(0, v) / 14);
    const motor = tipo === 'motor' || tipo === 'pesado';
    const baseHz = pie ? 420 : motor ? 185 : 320;
    const rangoHz = pie ? 720 : motor ? 620 : 1450;
    const vol = pie ? k * 0.045 : motor ? k * 0.14 : k * 0.115;
    this.rodarF.Q.setTargetAtTime(motor ? 1.5 : 0.85, t, 0.12);
    this.rodarG.gain.setTargetAtTime(vol, t, 0.09);
    this.rodarF.frequency.setTargetAtTime(baseHz + k * rangoHz, t, 0.09);
  }
  tocar(nombre) {
    const c = this.ctx; if (!c || !this.activo || c.state !== 'running') return;
    const receta = this.recetas[nombre]; if (!receta) return;
    const t0 = c.currentTime + 0.005;
    let sube = 1;
    if (nombre === 'coin') { if (t0 - this.comboT > 0.6) this.combo = 0; this.combo = Math.min(12, this.combo + 1); this.comboT = t0; sube = Math.pow(1.0595, this.combo - 1); }
    for (const capa of receta) {
      const t = t0 + capa.inicio_s;
      if (capa.capa === 'tono') {
        const o = c.createOscillator(), g = c.createGain(); o.type = capa.onda;
        o.frequency.setValueAtTime(capa.hz * sube, t); if (capa.hz_final) o.frequency.exponentialRampToValueAtTime(capa.hz_final * sube, t + capa.dura_s);
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(capa.volumen, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + capa.dura_s);
        o.connect(g); g.connect(this.salida); o.start(t); o.stop(t + capa.dura_s + 0.02);
      } else {
        const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.ruido; f.type = capa.filtro; f.frequency.value = capa.hz_filtro; f.Q.value = capa.q;
        g.gain.setValueAtTime(capa.volumen, t); g.gain.exponentialRampToValueAtTime(0.0001, t + capa.dura_s);
        s.connect(f); f.connect(g); g.connect(this.salida); s.start(t, Math.random() * 0.5); s.stop(t + capa.dura_s + 0.02);
      }
    }
  }
}
