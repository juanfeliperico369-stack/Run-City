/* Run City · EnCicla 3D · el Anfitrión (7‑dic, Claude B, pedido del autor «todos los juegos completos y profesionales»).
   La ventanilla del original (MGAnfitrion y ModeAnfitrion, BicicletasUno/src/js/40-mg.js y 50-modes.js, turno 2) en el panel de
   Antigravity (comun/ui/anfitrion-encicla.js). Es un módulo puro: sin DOM ni Three.js, y se prueba en Node.
   - Un turno de 150 s en una estación de 12 anclajes. La gente llega a la fila (hasta 6) y cada quien espera 30 s; si nadie la
     atiende, se va enojada.
   - Préstamo: se revisa la tarjeta. Con la tarjeta activa se entrega la bici; con sanción (entrega tarde, registro vencido o
     tarjeta bloqueada) se niega con amabilidad. Prestar con sanción o negar una tarjeta activa es un error.
   - Devolución: la bici se ancla (hace falta un anclaje libre). Falla: la bici va al taller y no ocupa anclaje. Ruta: se dan
     indicaciones.
   - Sin bicis o sin anclajes, la fila se traba: se pide el camión de balance, que llega en 10 s. Además pasa solo cada 60 s.
   - Cada persona atendida paga 1 ❦, más 2 si casi no esperó; negar bien una sanción, 2 ❦.
   - Las metas son las del original (turno 2): atiende 16 personas, máximo 2 errores y servicio de 85 % o más (los contentos
     sobre los contentos, los que se fueron y los errores). Con las tres, +15 ❦; la novedad del día puede sumar un porcentaje. */
import { azarCon } from './sala-control.js';

export const ANFITRION = { dur_s: 150, capacidad: 12, llegada_s: 3.4, primera_s: 1, paciencia_s: 30, filaMax: 6,
  prestamo: 0.5, orientacion: 0.14, revision: 0.12, sancion: 0.18, camionPedido_s: 10, camionSolo_s: 60, meta: 16, maxErrores: 2,
  servicio: 85, bonoMetas: 15 };

/* los nombres del original (CARD_NAMES) y las sanciones (SANCIONES) */
const NOMBRES = ['Valentina', 'Juan José', 'Mariana', 'Santiago', 'Sara', 'Samuel', 'Isabella', 'Matías', 'Doña Gloria', 'Don Rubén',
  'Camila', 'Andrés', 'Luisa', 'Felipe', 'Manuela', 'Don Jairo', 'Salomé', 'Emiliano', 'Doña Marta', 'Alejandro'];
export const SANCIONES = ['Sanción por entrega tarde', 'Registro vencido', 'Tarjeta bloqueada'];
const FRASES = {
  prestamo: ['Voy para la universidad por la ciclorruta.', 'Me llevo una para ir al trabajo, ¿me la presta?', 'Quiero ir al parque a dar una vuelta.',
    'Tengo una cita en el Centro y no quiero coger bus.', 'Voy a la estación del Metro, me la presta pues.'],
  devolucion: ['Ya terminé mi diligencia, ¿me recibe la bici?', 'Vengo de la universidad, aquí se la dejo.', 'Gracias, rodó muy bien.',
    'Llegué del trabajo, ¿dónde la anclo?'],
  orientacion: ['¿Cómo llego a la ciclorruta del río?', '¿Por dónde queda la próxima estación?', '¿Esta ciclorruta sale al Centro?',
    '¿A qué hora cierran las estaciones?'],
  revision: ['La cadena se salió dos veces en el camino.', 'El freno de atrás no agarra.', 'La llanta de adelante quedó bajita.',
    'El sillín se baja solo.']
};
const ACCION = { prestamo: 'entregar_bici', devolucion: 'recibir_bici', orientacion: 'orientar_usuario', revision: 'revisar_bici' };
export const AYUDA_ANFITRION = 'Atiende primero a quien tenga menos paciencia. Revisa la tarjeta antes de prestar: con sanción, niega con amabilidad.';

export class Anfitrion {
  /* estacion: el nombre de la estación de Las Bicis donde se atiende; lento: «Sin prisa» (estira el turno y la paciencia);
     dur_s: un turno más corto (la prueba en el navegador); novedad: la del día */
  constructor({ semilla = 1, estacion = 'Parque Berrío', lento = 1, dur_s = null, novedad = null } = {}) {
    this.azar = azarCon(semilla); this._azarBot = azarCon((semilla ^ 0x68e31da4) >>> 0 || 13);
    this.estacion = estacion; this.lento = lento; this.reloj = (dur_s > 0 ? dur_s : ANFITRION.dur_s) * lento; this.t = 0;
    this.novedad = novedad; this.pausado = false; this.terminado = false; this.resultado = null; this.mensaje = AYUDA_ANFITRION;
    const k = { lluvia: 0.75, dia_sin_carro: 1.3, ciclovia: 1.2, feria_flores: 1.1, partido_atanasio: 1.15 }[novedad?.id] || 1;
    this.ritmo = ANFITRION.llegada_s / k;
    this.bicis = 7; this.fila = []; this.serie = 0; this.llega = ANFITRION.primera_s * lento;
    this.atendidos = 0; this.contentos = 0; this.enojados = 0; this.errores = 0; this.taller = 0; this.hojas = 0; this.racha = 0; this.mejorRacha = 0;
    this.camion = null; this.camionSolo = ANFITRION.camionSolo_s * lento;
  }
  get libres() { return ANFITRION.capacidad - this.bicis; }
  get servicio() { const n = this.contentos + this.enojados + this.errores; return n ? Math.round(100 * this.contentos / n) : 100; }
  _llegar() {
    if (this.fila.length >= ANFITRION.filaMax) return;
    const r = this.azar();
    let tipo = r < ANFITRION.prestamo ? 'prestamo' : r < ANFITRION.prestamo + ANFITRION.orientacion ? 'orientacion' : r < ANFITRION.prestamo + ANFITRION.orientacion + ANFITRION.revision ? 'revision' : 'devolucion';
    /* como en el original: con la estación casi vacía llegan más a devolver, y casi llena, más a pedir */
    if (tipo === 'prestamo' && this.bicis <= 1 && this.azar() < 0.5) tipo = 'devolucion';
    else if (tipo === 'devolucion' && this.libres <= 1 && this.azar() < 0.5) tipo = 'prestamo';
    const frases = FRASES[tipo], u = { id: 'u-' + (++this.serie), tipo, nombre: NOMBRES[Math.floor(this.azar() * NOMBRES.length)],
      frase: frases[Math.floor(this.azar() * frases.length)], pac: ANFITRION.paciencia_s * this.lento };
    if (tipo === 'prestamo') { const activa = this.azar() >= ANFITRION.sancion; u.tarjeta = { numero: 1000 + Math.floor(this.azar() * 9000), activa, motivo: activa ? null : SANCIONES[Math.floor(this.azar() * SANCIONES.length)] }; }
    this.fila.push(u);
  }
  _pago(u) { return 1 + Math.round(2 * Math.max(0, u.pac) / (ANFITRION.paciencia_s * this.lento)); }
  _bien(u, hojas, texto) { this.atendidos++; this.contentos++; this.racha++; this.mejorRacha = Math.max(this.mejorRacha, this.racha); this.hojas += hojas; this.mensaje = texto + ' +' + hojas + ' ❦'; this.fila = this.fila.filter(x => x !== u); return { tipo: 'bien', hojas }; }
  _mal(u, texto) { this.errores++; this.racha = 0; this.mensaje = texto; this.fila = this.fila.filter(x => x !== u); return { tipo: 'error' }; }
  /* «Sin prisa» (A‑8): estira o encoge lo que falta del turno y la paciencia de la fila */
  escalar(k) { if (!(k > 0) || this.terminado) return; this.lento *= k; this.reloj *= k; this.llega *= k; this.camionSolo *= k; if (this.camion) this.camion.t *= k; for (const u of this.fila) u.pac *= k; }
  /* ev: { tipo: entregar_bici | negar_prestamo | recibir_bici | orientar_usuario | revisar_bici | pedir_balance | pausar, usuarioId } */
  accion(ev) {
    if (this.terminado || !ev) return null;
    if (ev.tipo === 'pausar') { this.pausado = !this.pausado; this.mensaje = this.pausado ? 'Turno en pausa. Toca ▶ para seguir.' : AYUDA_ANFITRION; return { tipo: 'pausa' }; }
    if (this.pausado) return null;
    if (ev.tipo === 'pedir_balance') {
      if (this.camion) { this.mensaje = '🚚 El camión de balance ya viene: llega en ' + Math.ceil(this.camion.t / this.lento) + ' s.'; return null; }
      this.camion = { t: ANFITRION.camionPedido_s * this.lento, pedido: true }; this.mensaje = '☎ Pediste el camión de balance: llega en ' + ANFITRION.camionPedido_s + ' s.';
      return { tipo: 'balance' };
    }
    const u = this.fila.find(x => x.id === ev.usuarioId); if (!u) return null;
    switch (ev.tipo) {
      case 'entregar_bici':
        if (u.tipo !== 'prestamo' || this.bicis <= 0) return null;
        if (!u.tarjeta.activa) return this._mal(u, '✕ ¡Tarjeta con sanción! (' + u.tarjeta.motivo.toLowerCase() + '). No se podía prestar: ' + u.nombre + ' se va sin bici.');
        this.bicis--; return this._bien(u, this._pago(u), '✓ Bici entregada a ' + u.nombre + '.');
      case 'negar_prestamo':
        if (u.tipo !== 'prestamo') return null;
        if (u.tarjeta.activa) return this._mal(u, '✕ ¡La tarjeta de ' + u.nombre + ' estaba activa! Se fue sin la bici que le tocaba.');
        return this._bien(u, 2, '✓ Bien visto: ' + u.tarjeta.motivo.toLowerCase() + '. Le explicaste con amabilidad cómo ponerse al día.');
      case 'recibir_bici':
        if (u.tipo !== 'devolucion' || this.libres <= 0) return null;
        this.bicis++; return this._bien(u, this._pago(u), '✓ Bici anclada. Gracias, ' + u.nombre + '.');
      case 'revisar_bici':
        if (u.tipo !== 'revision') return null;
        this.taller++; return this._bien(u, this._pago(u), '🔧 La bici de ' + u.nombre + ' va al taller (no ocupa anclaje).');
      case 'orientar_usuario':
        if (u.tipo !== 'orientacion') return null;
        return this._bien(u, 1, '🗺 Le diste la ruta a ' + u.nombre + '.');
      default: return null;
    }
  }
  /* dt en segundos del juego; devuelve lo que pasó (alguien que se fue enojado, el camión que llegó) */
  paso(dt) {
    if (this.terminado || this.pausado || !(dt > 0)) return null;
    this.t += dt; this.reloj -= dt; let ev = null;
    for (this.llega -= dt; this.llega <= 0; this.llega += this.ritmo * this.lento * (0.5 + this.azar())) this._llegar();
    for (const u of this.fila) u.pac -= dt;
    const idos = this.fila.filter(u => u.pac <= 0);
    if (idos.length) {
      this.fila = this.fila.filter(u => u.pac > 0); this.enojados += idos.length; this.racha = 0; ev = { tipo: 'enojado', n: idos.length };
      this.mensaje = '😠 ' + idos.map(u => u.nombre).join(' y ') + (idos.length > 1 ? ' se fueron' : ' se fue') + ' sin que la atendieran.';
    }
    /* el camión de balance: el pedido, o el que pasa solo cada 60 s */
    if (!this.camion && (this.camionSolo -= dt) <= 0) { this.camionSolo = ANFITRION.camionSolo_s * this.lento; this.camion = { t: 0, pedido: false }; }
    if (this.camion && (this.camion.t -= dt) <= 0) {
      const antes = this.bicis, cap = ANFITRION.capacidad;
      if (this.bicis < cap * 0.35) this.bicis = Math.min(cap, this.bicis + Math.max(3, Math.round(cap / 2) - this.bicis));
      else if (this.bicis > cap * 0.75) this.bicis = Math.max(0, this.bicis - Math.max(3, this.bicis - Math.round(cap / 2)));
      const k = this.bicis - antes;
      if (k || this.camion.pedido) { this.mensaje = '🚚 Pasó el camión de balance: ' + (k > 0 ? 'trajo ' + k + ' bicis.' : k < 0 ? 'se llevó ' + (-k) + ' bicis.' : 'la estación estaba bien.'); ev = ev || { tipo: 'camion', bicis: k }; }
      this.camion = null;
    }
    if (this.reloj <= 0) { this.reloj = 0; this.terminar('fin'); }
    return ev;
  }
  metas() {
    return [
      { texto: 'Atiende ' + ANFITRION.meta + ' personas', ok: this.atendidos >= ANFITRION.meta, valor: this.atendidos + '/' + ANFITRION.meta },
      { texto: 'Máximo ' + ANFITRION.maxErrores + ' errores', ok: this.errores <= ANFITRION.maxErrores, valor: this.errores + (this.errores === 1 ? ' error' : ' errores') },
      { texto: 'Servicio de ' + ANFITRION.servicio + ' % o más', ok: this.servicio >= ANFITRION.servicio, valor: this.servicio + ' %' }
    ];
  }
  terminar(motivo = 'fin') {
    if (this.terminado) return this.resultado;
    this.terminado = true;
    const metas = this.metas(), todas = metas.every(m => m.ok), bono = motivo === 'fin' && todas ? ANFITRION.bonoMetas : 0;
    const pct = motivo === 'fin' ? (this.novedad?.que_cambia?.bono_hojas_pct || 0) : 0;
    this.hojas = Math.round((this.hojas + bono) * (1 + pct / 100));
    this.resultado = { motivo, atendidos: this.atendidos, enojados: this.enojados, errores: this.errores, taller: this.taller, servicio: this.servicio,
      mejorRacha: this.mejorRacha, hojas: this.hojas, bono, pct, novedad: pct ? this.novedad.nombre : null, metas, cumplio: metas[0].ok };
    return this.resultado;
  }
  /* lo que pinta el panel (htmlPanelAnfitrion) */
  vista() {
    const max = ANFITRION.paciencia_s * this.lento;
    return {
      estacion: 'Estación ' + this.estacion, relojSeg: Math.ceil(Math.max(0, this.reloj)), bicis: this.bicis, capacidad: ANFITRION.capacidad,
      hojas: this.hojas, atendidos: this.atendidos, satisfaccionPct: this.servicio, pausado: this.pausado, mensajeGomez: this.mensaje,
      camionSeg: this.camion?.pedido ? Math.max(0, Math.ceil(this.camion.t / this.lento)) : null,
      fila: [...this.fila].sort((a, b) => a.pac - b.pac).map(u => ({ id: u.id, nombre: u.nombre, tipo: u.tipo, frase: u.frase,
        pacienciaPct: Math.max(0, Math.round(100 * u.pac / max)), ...(u.tarjeta ? { tarjeta: { ...u.tarjeta } } : {}) }))
    };
  }
  /* el anfitrión de prueba: atiende al de menos paciencia que se pueda atender; se equivoca con la tarjeta con probabilidad err */
  bot(err = 0) {
    if (this.terminado || this.pausado) return null;
    const orden = [...this.fila].sort((a, b) => a.pac - b.pac);
    for (const u of orden) {
      if (u.tipo === 'prestamo') {
        const ve = this._azarBot() >= err ? u.tarjeta.activa : !u.tarjeta.activa;
        if (!ve) return this.accion({ tipo: 'negar_prestamo', usuarioId: u.id });
        if (this.bicis > 0) return this.accion({ tipo: 'entregar_bici', usuarioId: u.id });
        continue;
      }
      if (u.tipo === 'devolucion' && this.libres <= 0) continue;
      return this.accion({ tipo: ACCION[u.tipo], usuarioId: u.id });
    }
    if (!this.camion && (this.bicis === 0 || this.libres === 0) && this.fila.length) return this.accion({ tipo: 'pedir_balance' });
    return null;
  }
}
