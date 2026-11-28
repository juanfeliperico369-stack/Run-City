/* Run City · el prólogo en Orbe (plan § 7, R11 y R12), guiado por la editora de EMSAY y los personajes de Run Scooter.
   Las misiones salen de contenido/run-city/prologo.json y las líneas habladas de guion.json (G‑6). Cada paso es real:
   recoger páginas, llegar a un lugar o entregar en un punto (a menos de 12 m). El avance se guarda (runcity.v1).
   Al final llega la noticia de la sede en el valle y el viaje a Rionegro (la escena del vuelo; la bajada por Las Palmas es F3). */
const FLECHAS = ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖'];

export class Prologo {
  constructor({ prologo, guion, hud, guardado, paginas }) {
    Object.assign(this, { prologo, hud, guardado, paginas });
    this.lineas = new Map(guion.map(l => [l.id, l]));
    if (!guardado.prologo) guardado.prologo = { mision: 0, paso: 0, contador: 0, terminado: false };
    this.p = guardado.prologo;
  }
  get mision() { return this.prologo.misiones[this.p.mision] || null; }
  get paso() { const m = this.mision; return m ? m.pasos[this.p.paso] : null; }
  _hablar(ids) { this.hud.hablar(ids.map(id => this.lineas.get(id)).filter(Boolean)); }
  empezar() { this._hablar(this.prologo.inicio.guion); this._iniciarMision(); }
  retomar() { const m = this.mision; if (m && !this.p.terminado) this.hud.avisar('Misión: ' + m.nombre); }
  _iniciarMision() { const m = this.mision; if (!m) return; this._hablar(m.guion_inicio || []); this.hud.avisar('Misión ' + m.id + ': ' + m.nombre); this.p.contador = 0; this.p.t0 = 0; }
  alRecoger(que) { const s = this.paso; if (s && s.tipo === 'recoger' && s.que === que) { this.p.contador++; if (this.p.contador >= s.cantidad) this._siguientePaso(); } }
  pista(id) {
    const ps = this.prologo.pistas.find(p => p.id === id); if (!ps) return;
    const l = ps.guion ? this.lineas.get(ps.guion) : { personaje: ps.personaje, texto: ps.texto };
    if (l) this.hud.hablar([l]);
    this.hud.avisar('Pista del Señor Lugares (' + this.guardado.pistas.length + ' de ' + this.prologo.pistas.length + ')');
  }
  _siguientePaso() {
    const m = this.mision; this.p.paso++; this.p.contador = 0;
    if (this.p.paso >= m.pasos.length) {
      this._hablar(m.guion_fin || []); this.hud.avisar('¡Misión cumplida! +' + m.premio.paginas + ' páginas');
      this._premio = m.premio.paginas;
      if (m.final) { this.p.terminado = true; this.p.viaje = true; }
      this.p.mision++; this.p.paso = 0;
      if (this.mision) setTimeout(() => this._iniciarMision(), 4500);
    } else this.hud.avisar(this.paso.texto);
  }
  cuadro(pos, { sonido, recompensa }) {
    if (this._premio) { recompensa(this._premio); sonido.tocar('rank'); this._premio = 0; }
    if (this.p.viaje && !this.p.viajeVisto) { this.p.viajeVisto = true; this._viaje(); }
    const m = this.mision, s = this.paso;
    if (!m || !s || this.p.terminado) { this.hud.mision(null); return; }
    let dist = null, flecha = '';
    if (s.destino) {
      const dx = s.destino[0] - pos.x, dz = s.destino[1] - pos.z; dist = Math.hypot(dx, dz);
      const rel = Math.atan2(dx, dz) - pos.rumbo, k = Math.round((((rel % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI / 4)) % 8; flecha = FLECHAS[k];
      if (dist < 12) { sonido.tocar(s.tipo === 'entregar' ? 'deliver' : 'zone'); this.guardado.entregas += s.tipo === 'entregar' ? 1 : 0; this._siguientePaso(); return; }
    }
    this.hud.mision({ nombre: m.id + ' · ' + m.nombre, paso: s.tipo === 'recoger' ? s.texto + ' (' + this.p.contador + '/' + s.cantidad + ')' : s.texto, dist, flecha });
  }
  _viaje() {
    const v = this.prologo.viaje;
    this.hud.abrirPanel(v.titulo, v.escenas.map(t => `<p class="pagina-texto">${t}</p>`).join('') + `<p class="d">Sigue: ${v.sigue}. Mientras tanto, Orbe queda libre para recorrer.</p>`);
  }
  estado() { const m = this.mision; return { mision: m ? m.id : null, paso: this.p.paso, contador: this.p.contador, terminado: !!this.p.terminado }; }
}
