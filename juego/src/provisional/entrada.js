/* Run City · la entrada PROVISIONAL (hasta que llegue motor/src/entrada/ del Claude central; plan § 5):
   - palanca táctil fija o flotante (tamaño, opacidad y mano configurables), botones grandes y teclado;
   - la cámara a gusto: arrastrar con un dedo (fuera de la palanca) la gira; dos dedos la acercan (pellizco) y la giran;
     en computador, arrastrar con el ratón y la rueda;
   - la recomendación al girar el celular la muestra el HUD.
   - tres manejos (Ajustes): «libre» (la palanca apunta adonde vas, como en EnCicla), «manubrio» (de lado gira y hacia
     arriba acelera, el esquema del motor) y «avanza» (se avanza solo y se gira tocando la mitad izquierda o derecha de la
     pantalla; las dos a la vez frenan: el manejo de un arcade de persecución). En «avanza» no hay palanca ni giro de cámara
     con el dedo: la cámara sigue sola.
   leer() devuelve { mx, my, correr, freno, saltar, manejo, giro } (saltar es un pulso: se lee una vez por paso). */
export class Entrada {
  constructor({ lienzo, zonaPalanca, palanca, perilla, botones = {}, ajustes = {}, alCamara = () => {} }) {
    Object.assign(this, { lienzo, zonaPalanca, palanca, perilla, botones, alCamara });
    this.ajustes = { palanca: 'flotante', tamano: 116, opacidad: 0.82, zurdo: false, manejo: 'libre', ...ajustes };
    this.lados = new Map();   /* «avanza»: cada dedo sobre la pantalla y su lado (−1 izquierda, 1 derecha) */
    this.mx = 0; this.my = 0; this.teclas = new Set(); this._salto = false; this.correrFijo = false; this.freno = false;
    this.toques = new Map(); this.idPalanca = null; this.centro = null;
    this._enlazar();
    this.aplicarAjustes(this.ajustes);
  }
  aplicarAjustes(a) {
    this.ajustes = { ...this.ajustes, ...a };
    const t = this.ajustes.tamano;
    this.palanca.style.width = this.palanca.style.height = t + 'px';
    this.perilla.style.width = this.perilla.style.height = Math.round(t * 0.45) + 'px';
    this.palanca.style.opacity = this.ajustes.opacidad;
    document.body.classList.toggle('zurdo', !!this.ajustes.zurdo);
    document.body.classList.toggle('manejo-avanza', this.ajustes.manejo === 'avanza');
    if (this.ajustes.manejo === 'avanza') { this.mx = this.my = 0; this.idPalanca = null; }
    this._reposar();
  }
  _reposar() {
    this.palanca.classList.toggle('flotante', this.ajustes.palanca === 'flotante');
    this.palanca.style.left = ''; this.palanca.style.top = '';
    this.perilla.style.transform = 'translate(-50%, -50%)';
  }
  _enlazar() {
    const zp = this.zonaPalanca;
    const fin = (id) => { if (id === this.idPalanca) { this.idPalanca = null; this.mx = this.my = 0; this._reposar(); } };
    zp.addEventListener('pointerdown', e => {
      if (this.idPalanca !== null) return;
      e.preventDefault(); zp.setPointerCapture?.(e.pointerId); this.idPalanca = e.pointerId;
      const r = zp.getBoundingClientRect();
      if (this.ajustes.palanca === 'flotante') { this.palanca.style.left = (e.clientX - r.left) + 'px'; this.palanca.style.top = (e.clientY - r.top) + 'px'; this.centro = [e.clientX, e.clientY]; }
      else { const p = this.palanca.getBoundingClientRect(); this.centro = [p.left + p.width / 2, p.top + p.height / 2]; this._mover(e); }
    });
    zp.addEventListener('pointermove', e => { if (e.pointerId === this.idPalanca) this._mover(e); });
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) zp.addEventListener(ev, e => fin(e.pointerId));
    /* la cámara: un dedo gira, dos dedos acercan y giran */
    const lz = this.lienzo;
    lz.addEventListener('pointerdown', e => {
      lz.setPointerCapture?.(e.pointerId);
      if (this.ajustes.manejo === 'avanza') { this.lados.set(e.pointerId, e.clientX < innerWidth / 2 ? -1 : 1); return; }
      this.toques.set(e.pointerId, { x: e.clientX, y: e.clientY });
    });
    lz.addEventListener('pointermove', e => {
      const t = this.toques.get(e.pointerId); if (!t) return;
      if (this.toques.size === 1) { this.alCamara({ giro: -(e.clientX - t.x) * 0.006, inclinar: (e.clientY - t.y) * 0.003 }); }
      else if (this.toques.size === 2) {
        const [a, b] = [...this.toques.values()], antes = Math.hypot(a.x - b.x, a.y - b.y), angAntes = Math.atan2(b.y - a.y, b.x - a.x);
        t.x = e.clientX; t.y = e.clientY;
        const [c, d] = [...this.toques.values()], ahora = Math.hypot(c.x - d.x, c.y - d.y), angAhora = Math.atan2(d.y - c.y, d.x - c.x);
        this.alCamara({ zoom: (ahora - antes) * 0.004, giro: (angAhora - angAntes) });
        return;
      }
      t.x = e.clientX; t.y = e.clientY;
    });
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) lz.addEventListener(ev, e => { this.toques.delete(e.pointerId); this.lados.delete(e.pointerId); });
    lz.addEventListener('wheel', e => { e.preventDefault(); this.alCamara({ zoom: -Math.sign(e.deltaY) * 0.06 }); }, { passive: false });
    /* botones */
    const B = this.botones;
    const pulsar = (el, fn) => { if (!el) return; el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); fn(true); }); for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(ev, () => fn(false)); };
    pulsar(B.saltar, on => { if (on) this._salto = true; });
    pulsar(B.correr, on => { if (on) { this.correrFijo = !this.correrFijo; B.correr.classList.toggle('activo', this.correrFijo); } });
    pulsar(B.freno, on => { this.freno = on; });
    /* teclado */
    addEventListener('keydown', e => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT')) return;
      this.teclas.add(e.code);
      if (e.code === 'Space' && !e.repeat) { this._salto = true; e.preventDefault(); }
      if (e.code === 'KeyQ') this.alCamara({ giro: 0.25 }); if (e.code === 'KeyE') this.alCamara({ giro: -0.25 });
      if (e.code === 'Equal' || e.code === 'NumpadAdd') this.alCamara({ zoom: 0.08 }); if (e.code === 'Minus' || e.code === 'NumpadSubtract') this.alCamara({ zoom: -0.08 });
      if (e.code === 'KeyC') this.alCamara({ centrar: true });
      this.alTecla?.(e.code);
    });
    addEventListener('keyup', e => this.teclas.delete(e.code));
    addEventListener('blur', () => { this.teclas.clear(); this.lados.clear(); this.mx = this.my = 0; this.freno = false; });
  }
  _mover(e) {
    const r = this.ajustes.tamano / 2, dx = e.clientX - this.centro[0], dy = e.clientY - this.centro[1], l = Math.hypot(dx, dy), k = l > r ? r / l : 1;
    this.mx = dx * k / r; this.my = -dy * k / r;
    this.perilla.style.transform = `translate(calc(-50% + ${dx * k}px), calc(-50% + ${dy * k}px))`;
  }
  leer() {
    const T = this.teclas;
    let mx = this.mx, my = this.my;
    const kx = (T.has('KeyD') || T.has('ArrowRight') ? 1 : 0) - (T.has('KeyA') || T.has('ArrowLeft') ? 1 : 0), ky = (T.has('KeyW') || T.has('ArrowUp') ? 1 : 0) - (T.has('KeyS') || T.has('ArrowDown') ? 1 : 0);
    if (kx || ky) { const l = Math.hypot(kx, ky); mx = kx / l; my = ky / l; }
    const manejo = this.ajustes.manejo || 'libre';
    const out = { mx, my, correr: this.correrFijo || T.has('ShiftLeft') || T.has('ShiftRight'), freno: this.freno || T.has('KeyB'), saltar: this._salto, manejo, giro: 0 };
    if (manejo === 'avanza') {
      /* los dedos y las flechas de lado giran; los dos lados a la vez (o abajo) frenan. En la carrera, el giro cambia de carril */
      const izq = [...this.lados.values()].includes(-1) || T.has('KeyA') || T.has('ArrowLeft'), der = [...this.lados.values()].includes(1) || T.has('KeyD') || T.has('ArrowRight');
      out.giro = (der ? 1 : 0) - (izq ? 1 : 0); out.freno = out.freno || (izq && der) || T.has('KeyS') || T.has('ArrowDown');
      out.mx = out.giro; out.my = 0;
    }
    this._salto = false;
    return out;
  }
}
