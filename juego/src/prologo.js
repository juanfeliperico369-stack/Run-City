/* Run City · el prólogo en Orbe (plan § 7, R11 y R12), guiado por la editora de EMSAY y los personajes de Run Scooter.
   Una sola fuente para cada cosa:
   - los pasos jugables, el inicio y los premios: contenido/run-city/prologo.json (Claude B);
   - el nombre y el objetivo de cada misión: misiones-prologo.json; las notas de las pistas: pistas-senor-lugares.json;
     las líneas habladas: guion.json (G‑6 de Antigravity). Las pistas hablan con las líneas de su escena (orbe_pista_0n).
   Cada paso es real: recoger páginas, llegar a un lugar o entregar en un punto (a menos de 12 m). Los pasos con reloj
   (limite_s) cuentan solo mientras no hay diálogo; si el tiempo se acaba, el paso vuelve a empezar, sin castigo.
   El avance se guarda (runcity.v1). Al final llega la noticia de la sede en el valle y el viaje a Rionegro
   (la escena del vuelo; la bajada por Las Palmas es la F3). En Orbe solo se ganan páginas (R5 y § 7). */
import { plazo, alCambiarPlazo } from './tiempo.js';
const FLECHAS = ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖'];

export class Prologo {
  constructor({ prologo, guion, misiones, pistas, hud, guardado }) {
    Object.assign(this, { prologo, hud, guardado });
    this.lineas = new Map(guion.map(l => [l.id, l]));
    this.escenas = new Map(); for (const l of guion) { if (!this.escenas.has(l.escena)) this.escenas.set(l.escena, []); this.escenas.get(l.escena).push(l); }
    this.fichas = new Map(((misiones && misiones.misiones) || []).map(m => [m.id, m]));
    this.notas = new Map(((pistas && pistas.pistas) || []).map(p => [p.id, p]));
    this.dichas = new Set();
    if (!guardado.prologo) guardado.prologo = { mision: 0, paso: 0, contador: 0, terminado: false };
    this.p = guardado.prologo;
    alCambiarPlazo(k => { if (this.p && this.p.t) this.p.t *= k; });   // A‑8, «Sin prisa»: lo que lleva se escala con el límite
  }
  get mision() { return this.prologo.misiones[this.p.mision] || null; }
  get paso() { const m = this.mision; return m ? m.pasos[this.p.paso] : null; }
  get total() { return this.notas.size || 7; }
  nombre(m) { const f = m && this.fichas.get(m.id); return (f && f.nombre) || (m && m.id) || ''; }
  /* las líneas ya dichas en esta sesión no se repiten (el sobre sellado se lee en la pista y en la despedida) */
  _hablar(lineas) { const nuevas = lineas.filter(l => l && !(l.id && this.dichas.has(l.id))); for (const l of nuevas) if (l.id) this.dichas.add(l.id); if (nuevas.length) this.hud.hablar(nuevas); }
  _ids(ids) { return (ids || []).map(id => this.lineas.get(id)).filter(Boolean); }
  empezar() { this._hablar(this._ids(this.prologo.inicio.guion)); this._iniciarMision(); }
  retomar() { const m = this.mision; if (m && !this.p.terminado) this.hud.avisar('Misión: ' + this.nombre(m)); }
  _iniciarMision() {
    const m = this.mision; if (!m) return;
    const f = this.fichas.get(m.id);
    this._hablar(this._ids(m.guion_inicio));
    if (f && f.objetivo) this.hud.hablar([{ personaje: 'Misión ' + m.id + ' · ' + f.nombre, texto: f.objetivo }]);
    this.hud.avisar('Misión ' + m.id + ': ' + this.nombre(m)); this.p.contador = 0; this.p.t = 0;
  }
  alRecoger(que) { const s = this.paso; if (s && s.tipo === 'recoger' && s.que === que) { this.p.contador++; if (this.p.contador >= s.cantidad) this._siguientePaso(); } }
  /* una pista: las líneas de su escena en guion.json, o la nota de pistas-senor-lugares.json si no tiene escena */
  pista(id) {
    const n = this.notas.get(id), propias = this.escenas.get(id) || this._ids((this.prologo.pistas_guion || {})[id]);
    if (propias.length) this._hablar(propias);
    else if (n) this.hud.hablar([{ personaje: 'Pista del Señor Lugares', texto: n.texto }]);
    this.hud.avisar('Pista del Señor Lugares (' + this.guardado.pistas.length + ' de ' + this.total + ')');
  }
  /* lo que se ve de una pista en el mundo (para el letrero al acercarse) */
  objeto(id) { const n = this.notas.get(id); return n ? n.objeto_3d : null; }
  _siguientePaso() {
    const m = this.mision; this.p.paso++; this.p.contador = 0; this.p.t = 0;
    if (this.p.paso >= m.pasos.length) {
      this._hablar(this._ids(m.guion_fin)); this.hud.avisar('¡Misión cumplida! +' + m.premio.paginas + ' páginas');
      this._premio = m.premio.paginas;
      if (m.final) { this.p.terminado = true; this.p.viaje = true; }
      this.p.mision++; this.p.paso = 0;
      if (this.mision) setTimeout(() => this._iniciarMision(), 4500);
    } else this.hud.avisar(this.paso.texto);
  }
  cuadro(pos, { sonido, recompensa, dt = 0 }) {
    if (this._premio) { recompensa(this._premio); sonido.tocar('rank'); this._premio = 0; }
    if (this.p.viaje && !this.p.viajeVisto) { this.p.viajeVisto = true; this._viaje(); }
    const m = this.mision, s = this.paso;
    if (!m || !s || this.p.terminado) { this.hud.mision(null); return; }
    let dist = null, flecha = '', reloj = null;
    if (s.limite_s) {
      if (!this.hud.dialogoActivo) this.p.t = (this.p.t || 0) + dt;
      const limite = plazo(s.limite_s);
      reloj = Math.max(0, limite - (this.p.t || 0));
      if (reloj <= 0) { this.p.t = 0; sonido.tocar('crash'); this.hud.avisar('Se acabó el tiempo: el reloj vuelve a empezar'); reloj = limite; }
    }
    if (s.destino) {
      const dx = s.destino[0] - pos.x, dz = s.destino[1] - pos.z; dist = Math.hypot(dx, dz);
      const rel = Math.atan2(dx, dz) - pos.rumbo, k = Math.round((((rel % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI / 4)) % 8; flecha = FLECHAS[k];
      if (dist < 12) { sonido.tocar(s.tipo === 'entregar' ? 'deliver' : 'zone'); this.guardado.entregas += s.tipo === 'entregar' ? 1 : 0; this._siguientePaso(); return; }
    }
    this.hud.mision({ nombre: m.id + ' · ' + this.nombre(m), paso: s.tipo === 'recoger' ? s.texto + ' (' + this.p.contador + '/' + s.cantidad + ')' : s.texto, dist, flecha, reloj });
  }
  _viaje() {
    const v = this.prologo.viaje;
    this.hud.abrirPanel(v.titulo, v.escenas.map(t => `<p class="pagina-texto">${t}</p>`).join('') + `<p class="d">Sigue: ${v.sigue}. Mientras tanto, Orbe queda libre para recorrer.</p>`);
  }
  estado() { const m = this.mision, s = this.paso; return { mision: m ? m.id : null, nombre: m ? this.nombre(m) : null, paso: this.p.paso, contador: this.p.contador, terminado: !!this.p.terminado, reloj: s && s.limite_s ? Math.max(0, plazo(s.limite_s) - (this.p.t || 0)) : null }; }
}
