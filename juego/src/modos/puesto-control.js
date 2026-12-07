/* Run City · El Metro 3D · el Puesto de Control (7‑dic, Claude B, pedido del autor «todos los juegos completos y profesionales»).

   De dónde viene. Junta dos modos del El Metro original:
   - el «Despacho» del Puesto de Control (MetroZero, 40-rieles.js): agujas para llevar cada tren a su andén; un choque costaba una vida;
   - «Un día de operación» (48-operacion.js): la red de 4:30 a 23:00 y los refuerzos de la hora pico; se perdía si una estación
     se saturaba.

   Qué es aquí. El turno de la mañana, de 4:30 a 10:30, en 6 minutos de verdad (cada segundo es un minuto):
   - Las tres líneas con rieles del valle (A, B y el tranvía), cada una con su flota, su patio y una aguja con su señal.
   - A las 4:30 los trenes esperan en el patio y se despachan a su hora. A las 6:00 salen los refuerzos de la hora pico, y
     desde las 9:15 vuelven al patio. Por el camino, dos trenes reportan fallas y hay que cambiarlos por el de reserva.
   - Despachar un tren arma su ruta de salida, como en un puesto de verdad: la aguja pasa sola a Desvío en cuanto esté libre.
   - El enclavamiento, como en un ferrocarril de verdad:
     - la aguja no se mueve con un tren encima;
     - al moverla, la señal queda en Alto;
     - con la aguja en Desvío, la señal abre en Precaución (ámbar);
     - después de cada tren que pasa por el desvío, la aguja vuelve sola a Recto y la señal a Vía libre (si otro tren espera
       para salir, la aguja se queda en Desvío y la señal en Alto).
   - El frenado automático (ATP) no deja que dos trenes queden a menos de 2 minutos, así que no hay choques. El error es la
     ruta equivocada: un tren en servicio que entra al patio. A la tercera, el turno pasa al supervisor.
   - La meta: 90 % de puntualidad. Cuentan las llegadas a las terminales y las salidas del patio, y es puntual lo que tiene
     3 minutos de retraso o menos. Si falta un tren, la gente se acumula en los andenes y toda la línea se atrasa. Un tren
     que sale tarde toma el primer hueco libre y se lleva a la línea la mitad de ese retraso; en cada vuelta recupera 2 min.

   Módulo puro, sin DOM. El panel es el de Gemini (comun/ui/puesto-control-metro.js) y lo pone en el juego modos/oficios.js. */
import { LINEAS_CONTROL } from '../../../comun/ui/puesto-control-metro.js';
import { azarCon, hhmm } from './sala-control.js';

export const PUESTO = {
  inicio: 270, fin: 630,              // 4:30, la hora en que abre el Metro, a 10:30
  real_s: 360,                        // lo que dura el turno de verdad: cada segundo es un minuto
  separacion: 2,                      // min: el ATP no deja que dos trenes queden más cerca
  vuelta: 4,                          // min de vuelta en cada terminal (la cola de maniobras)
  cruce: 1,                           // min que tarda un tren en pasar la aguja hacia el patio o desde él
  zona: 0.5,                          // min de recorrido después de la aguja en que el tren todavía la ocupa
  aTiempo: 3,                         // min: con 3 o menos de retraso se llega (o se sale) a tiempo
  antes: 2,                           // min: el tren del patio está listo (con la gente a bordo) desde 2 min antes de su hora
  objetivo: 90,                       // % de puntualidad: la meta del turno
  faltas: 3,                          // rutas equivocadas: a la tercera, el relevo
  pico: [360, 555],                   // la hora pico de la mañana: 6:00 a 9:15
  fallas: 2,                          // trenes que reportan una falla en el turno
  gente: 0.04,                        // min de retraso por minuto y por tren que falta en la línea (la gente en los andenes)
  recupera: 2,                        // min de retraso que se recuperan en cada vuelta en una terminal
  arrastre: 0.5,                      // la parte del retraso de la salida que el tren se lleva a la línea
  aviso_min: 8                        // la pestaña de la línea se marca si un tren para el patio llega a la aguja en menos de esto
};

/* las líneas: el viaje de una terminal a la otra (min), la flota de base, los refuerzos de la hora pico, el patio y la aguja.
   s es la posición en la vuelta: de 0 a 1 va de la primera estación del sinóptico a la última, y de 1 a 2 regresa */
export const LINEAS_PUESTO = Object.freeze({
  A: { nombre: 'Línea A', ida: 36, flota: 6, refuerzos: 2, demora: 0, patio: 'Patio de Bello',
    aguja: { id: 'ag-bello', nombre: 'Empalme Bello', detalle: 'Entrada y salida del Patio de Bello', s: 1.9 } },
  B: { nombre: 'Línea B', ida: 14, flota: 3, refuerzos: 1, demora: 5, patio: 'Apartadero Estadio',
    aguja: { id: 'ag-estadio', nombre: 'Cambio Estadio', detalle: 'Apartadero de los trenes de refuerzo', s: 0.6 } },
  T: { nombre: 'Tranvía T', ida: 24, flota: 4, refuerzos: 1, demora: 10, patio: 'Patio del tranvía',
    aguja: { id: 'ag-miraflores', nombre: 'Cruce Miraflores', detalle: 'Entrada al patio del tranvía', s: 0.8 } }
});

const vueltaDe = L => 2 * L.ida + 2 * PUESTO.vuelta;
const delante = (a, b) => ((b - a) % 2 + 2) % 2;   // lo que le falta a s = a para llegar a s = b, siguiendo la vía

export class PuestoControl {
  constructor({ semilla = 1, real_s = PUESTO.real_s } = {}) {
    this.azar = azarCon(semilla); this.semilla = semilla;
    this.reloj = PUESTO.inicio; this.tasa = (PUESTO.fin - PUESTO.inicio) / real_s;
    this.lineas = {}; this.trenes = [];
    for (const [id, D] of Object.entries(LINEAS_PUESTO)) {
      const h = vueltaDe(D) / D.flota, nodos = LINEAS_CONTROL.find(x => x.id === id)?.estaciones || [];
      const L = this.lineas[id] = { id, ...D, v: 1 / D.ida, h, nodos, ag: { ...D.aguja, posicion: 'desvio', abierta: false } };
      let k = 1;
      for (let i = 0; i < D.flota; i++) this.trenes.push(this._tren(L, k++, PUESTO.inicio + D.demora + Math.round(i * h), 'base'));
      for (let i = 0; i < D.refuerzos; i++) this.trenes.push(this._tren(L, k++, PUESTO.pico[0] + D.demora + Math.round(i * h / 2), 'refuerzo'));
      this.trenes.push(this._tren(L, k++, Infinity, 'reserva'));
    }
    /* las fallas: entre las 6:30 y las 9:50, en un tren en servicio de una línea al azar */
    this.fallasPend = Array.from({ length: PUESTO.fallas }, () => 390 + this.azar() * 200).sort((a, b) => a - b);
    this.pausado = false; this.terminado = false; this.motivo = null; this.resultado = null;
    this.creditos = 0; this.despachos = 0; this.llegadas = 0; this.puntuales = 0; this.salidas = 0; this.salidasATiempo = 0;
    this.faltas = 0; this.correctas = 0; this.fallasAtendidas = 0; this.fallasTotal = 0; this.ordenes = 0;
    this._avisos = new Set(); this.causas = { gente: 0, falla: 0, senal: 0, atp: 0 };
    this.mensaje = 'Son las 4:30 y el Metro abre. Los trenes esperan en los patios. Despacha cada uno a su hora (▶): el puesto arma la ruta de salida. Después de cada tren, la aguja vuelve sola a Recto y la señal a Vía libre.';
  }
  _tren(L, k, programada, papel) {
    return { id: `${L.id}-${String(k).padStart(2, '0')}`, linea: L.id, papel, estado: 'patio', s: L.ag.s, programada, retraso: 0,
      aPatio: false, falla: false, espera: 0, cruzando: 0, detenido: false, equivocado: false, salio: false, ruta: false, _paso: false };
  }

  /* ---- lo que se mide ---- */
  puntualidad() {
    const pend = this.trenes.filter(t => t.estado === 'patio' && t.programada + PUESTO.aTiempo < this.reloj).length;   /* lo que ya debió salir */
    const total = this.llegadas + this.salidas + pend;
    return total ? (this.puntuales + this.salidasATiempo) / total : 1;
  }
  listo(t) { return t.estado === 'patio' && this.reloj >= t.programada - PUESTO.antes; }
  enServicio(L) { return this.trenes.filter(t => t.linea === L.id && (t.estado === 'linea' || t.estado === 'terminal')).length; }
  /* los trenes que ya debían ir en la línea y siguen en el patio (o esperando para salir): por ellos se llenan los andenes */
  faltantes(L) { return this.trenes.filter(t => t.linea === L.id && (t.estado === 'patio' || (t.estado === 'saliendo' && !(t.cruzando > 0))) && t.programada + PUESTO.aTiempo < this.reloj).length; }
  /* el próximo tren que llega a la aguja y en cuántos minutos (con las vueltas en las terminales del camino) */
  proximo(L) {
    let mejor = null, eta = Infinity;
    for (const t of this.trenes) {
      if (t.linea !== L.id || (t.estado !== 'linea' && t.estado !== 'terminal')) continue;
      const d = delante(t.s, L.ag.s);
      let m = d / L.v + (t.estado === 'terminal' ? t.espera : 0);
      const fin = t.s + d;
      if ((t.s < 1 && fin > 1 + 1e-9) || fin > 3 + 1e-9) m += PUESTO.vuelta;
      if (fin > 2 + 1e-9) m += PUESTO.vuelta;
      if (m < eta) { eta = m; mejor = t; }
    }
    return mejor ? { t: mejor, eta } : null;
  }
  /* la aguja está ocupada si un tren la cruza hacia el patio o desde él, o si uno de la línea acaba de pasarla */
  ocupante(L, excepto = null) {
    for (const t of this.trenes) {
      if (t === excepto || t.linea !== L.id) continue;
      if (t.estado === 'entrando' || (t.estado === 'saliendo' && t.cruzando > 0)) return t;
      if (t.estado === 'linea' && delante(L.ag.s, t.s) < PUESTO.zona * L.v) return t;
    }
    return null;
  }

  /* ---- las órdenes del jugador (el contrato del panel de Gemini) ---- */
  accion(ev) {
    if (this.terminado || !ev) return false;
    if (ev.tipo === 'pausar') { this.pausado = !this.pausado; return true; }
    const L = ev.agujaId ? Object.values(this.lineas).find(q => q.ag.id === ev.agujaId) : null;
    if (ev.tipo === 'cambiar_aguja' && L) {
      const o = this.ocupante(L);
      if (o) { this.mensaje = `🔒 La aguja de ${L.ag.nombre} no se mueve con un tren encima: espera a que pase el ${o.id}.`; return false; }
      L.ag.posicion = L.ag.posicion === 'recto' ? 'desvio' : 'recto'; L.ag.abierta = false; this.ordenes++;
      this.mensaje = `${L.ag.nombre}: aguja en ${L.ag.posicion === 'recto' ? 'Recto' : 'Desvío (hacia el patio)'}. La señal queda en Alto hasta que la abras.`;
      return true;
    }
    if (ev.tipo === 'cambiar_senal' && L) {
      L.ag.abierta = !L.ag.abierta; this.ordenes++;
      this.mensaje = !L.ag.abierta ? `🔴 Señal de ${L.ag.nombre} en Alto: los trenes esperan en ella.`
        : L.ag.posicion === 'recto' ? `🟢 Señal de ${L.ag.nombre} en Vía libre.` : `🟠 Señal de ${L.ag.nombre} en Precaución: el próximo tren entra al ${L.patio}.`;
      return true;
    }
    if (ev.tipo === 'despachar_tren') {
      const t = this.trenes.find(q => q.id === ev.trenId), M = t && this.lineas[t.linea];
      if (!t || !this.listo(t)) return false;
      /* despachar arma la ruta de salida, como en un puesto de verdad: si la aguja está en Recto, pasa a Desvío en cuanto esté
         libre, y la señal de la línea queda en Alto hasta que el tren salga */
      t.estado = 'saliendo'; t.cruzando = 0; t.ruta = M.ag.posicion !== 'desvio'; this.ordenes++;
      this._armar(M, t);
      this.mensaje = `▶ El ${t.id} sale del ${M.patio} en cuanto la vía esté libre${t.ruta ? ` (la aguja de ${M.ag.nombre} pasa a Desvío cuando no tenga un tren encima)` : ''}. Los trenes de la línea esperan en la señal.`;
      return true;
    }
    return false;
  }

  /* ---- el paso del tiempo: dt en segundos de verdad ---- */
  paso(dt) {
    if (this.pausado || this.terminado || !(dt > 0)) return;
    let dm = dt * this.tasa;
    while (dm > 0 && !this.terminado) { const d = Math.min(0.25, dm); this._minuto(d); dm -= d; }
  }
  escalar(k) { this.tasa /= k; }   /* «Sin prisa» encendido o apagado a mitad del turno */
  _minuto(dm) {
    const m = this.reloj;
    /* las fallas y los avisos del día */
    while (this.fallasPend.length && this.fallasPend[0] <= m) { this.fallasPend.shift(); this._falla(); }
    if (m >= PUESTO.pico[0] && !this._avisos.has('pico')) { this._avisos.add('pico'); this.mensaje = '⏰ Hora pico: salen los refuerzos (2 en la A, 1 en la B y 1 en el tranvía). Busca un hueco entre trenes para sacarlos.'; }
    if (m >= PUESTO.pico[1] && !this._avisos.has('valle')) {
      this._avisos.add('valle');
      for (const t of this.trenes) if (t.papel === 'refuerzo') { if (t.estado === 'patio') { t.estado = 'fuera'; t.programada = Infinity; } else if (t.estado !== 'fuera') t.aPatio = true; }
      this.mensaje = 'Terminó la hora pico: los refuerzos vuelven al patio. Pon la aguja en Desvío y abre la señal cuando sean los próximos en llegar.';
    }
    if (m >= PUESTO.fin - 15 && !this._avisos.has('relevo')) { this._avisos.add('relevo'); this.mensaje = '⏰ Un cuarto de hora para el relevo: deja las líneas en orden.'; }
    for (const L of Object.values(this.lineas)) { this._patio(L, dm); this._mover(L, dm); }
    this.reloj = m + dm;
    if (this.reloj >= PUESTO.fin) this.terminar('fin');
  }
  _falla() {
    const en = this.trenes.filter(t => (t.estado === 'linea' || t.estado === 'terminal') && !t.aPatio && !t.falla);
    if (!en.length) return;
    const t = en[Math.floor(this.azar() * en.length)], L = this.lineas[t.linea], r = this.trenes.find(q => q.linea === L.id && q.papel === 'reserva' && q.programada === Infinity);
    t.falla = true; t.aPatio = true; this.fallasTotal++;
    if (r) r.programada = this.reloj + 2;
    this.mensaje = `◆ El ${t.id} reporta una falla en las puertas: mándalo al ${L.patio}${r ? ` y saca el ${r.id}, el de reserva` : ''}.`;
  }
  /* lo que sale del patio y lo que entra */
  _patio(L, dm) {
    for (const t of this.trenes) {
      if (t.linea !== L.id) continue;
      if (t.estado === 'saliendo') {
        if (t.cruzando > 0) {
          t.cruzando -= dm;
          if (t.cruzando <= 0) { t.estado = 'linea'; t.s = (L.ag.s + 1e-6) % 2; t.salio = true; this._normalizar(L); }
          continue;
        }
        if (t.ruta) this._armar(L, t);
        /* espera: la aguja en Desvío, libre, y nadie de la línea a menos de la separación por delante */
        const minGap = PUESTO.separacion * L.v;
        const libre = L.ag.posicion === 'desvio' && !this.ocupante(L, t)
          && !this.trenes.some(o => o.linea === L.id && (o.estado === 'linea' || o.estado === 'terminal') && delante(L.ag.s, o.s) < minGap);
        if (!libre) continue;
        const tarde = Math.max(0, this.reloj - t.programada), bien = tarde <= PUESTO.aTiempo, n = bien ? 3 : 1;
        /* la salida tarde cuenta una vez; en la línea, el tren toma el primer hueco libre y arrastra solo parte de ese retraso */
        t.cruzando = PUESTO.cruce; t.retraso = tarde * PUESTO.arrastre;
        this.despachos++; this.salidas++; if (bien) this.salidasATiempo++; this.creditos += n;
        this.mensaje = `▶ El ${t.id} sale del ${L.patio} ${bien ? 'a tiempo' : 'con ' + Math.round(tarde) + ' min de retraso'}. +${n} ◈`;
      } else if (t.estado === 'entrando') {
        t.cruzando -= dm;
        if (t.cruzando > 0) continue;
        if (t.equivocado) { t.estado = 'patio'; t.equivocado = false; t.programada = this.reloj + 2; t.retraso = 0; }
        else t.estado = 'fuera';
        this._normalizar(L);
      }
    }
  }
  /* la ruta de salida que pidió el despacho: la aguja a Desvío (con la señal en Alto) en cuanto no tenga un tren encima */
  _armar(L, t) {
    if (!t.ruta || L.ag.posicion === 'desvio') { t.ruta = false; return; }
    if (this.ocupante(L, t)) return;
    L.ag.posicion = 'desvio'; L.ag.abierta = false; t.ruta = false;
  }
  /* después de cada tren por el desvío, la aguja vuelve sola a Recto y la señal a Vía libre (salvo que otro tren espere para
     salir del patio: entonces la aguja se queda en Desvío y la señal en Alto) */
  _normalizar(L) {
    if (this.trenes.some(t => t.linea === L.id && t.estado === 'saliendo' && !(t.cruzando > 0))) { L.ag.posicion = 'desvio'; L.ag.abierta = false; return; }
    if (this.trenes.some(t => t.linea === L.id && (t.estado === 'entrando' || (t.estado === 'saliendo' && t.cruzando > 0)))) return;
    L.ag.posicion = 'recto'; L.ag.abierta = true;
  }
  _entrar(L, t) {
    t.estado = 'entrando'; t.cruzando = PUESTO.cruce; t.s = L.ag.s; L.ag.abierta = false;   /* la ruta se libera: la señal vuelve a Alto */
    if (t.aPatio) {
      const n = t.falla ? 8 : 3; this.correctas++; this.creditos += n; if (t.falla) this.fallasAtendidas++;
      this.mensaje = `✓ El ${t.id} entró al ${L.patio}${t.falla ? ': falla atendida' : ''}. +${n} ◈`;
    } else {
      this.faltas++; t.equivocado = true;
      this.mensaje = `⚠ Ruta equivocada: el ${t.id} iba en servicio y entró al ${L.patio} (falta ${this.faltas} de ${PUESTO.faltas}). Vuelve a despacharlo.`;
      if (this.faltas >= PUESTO.faltas) this.terminar('relevo');
    }
  }
  _terminal(L, t) {
    t.estado = 'terminal'; t.espera = PUESTO.vuelta; t._paso = false;
    this.llegadas++; if (t.retraso <= PUESTO.aTiempo) this.puntuales++;
    t.retraso = Math.max(0, t.retraso - PUESTO.recupera);   /* en la vuelta se recupera un poco */
  }
  _mover(L, dm) {
    const T = this.trenes.filter(t => t.linea === L.id && (t.estado === 'linea' || t.estado === 'terminal'));
    if (!T.length) return;
    const minGap = PUESTO.separacion * L.v, falta = this.faltantes(L), pos = new Map(T.map(t => [t, t.s]));
    for (const t of T) {
      if (falta) { t.retraso += PUESTO.gente * falta * dm; this.causas.gente += PUESTO.gente * falta * dm; }   /* la gente se acumula en los andenes y cada parada tarda más */
      if (t.falla) { t.retraso += 0.1 * dm; this.causas.falla += 0.1 * dm; }                                   /* el tren con falla va despacio */
      if (t.estado === 'terminal') { t.espera -= dm; if (t.espera > 0) continue; t.estado = 'linea'; }
      const lleno = L.v * dm; let ds = lleno;
      let gap = Infinity; for (const o of T) if (o !== t) { const g = delante(t.s, pos.get(o)); if (g > 1e-9 && g < gap) gap = g; }
      if (ds > gap - minGap) ds = Math.max(0, gap - minGap);
      /* la aguja: con la señal en Alto o la aguja ocupada, el tren espera; abierta, sigue la aguja */
      const dAg = delante(t.s, L.ag.s);
      if (dAg <= ds + 1e-9) {   /* con margen: un tren que quedó justo en la aguja (por redondeo) también la toma */
        if (!L.ag.abierta || this.ocupante(L, t)) {
          ds = Math.max(0, dAg - 1e-6);
          if (!t.detenido && !L.ag.abierta) this.mensaje = `🔴 El ${t.id} espera en la señal de ${L.ag.nombre}.`;
        } else if (L.ag.posicion === 'desvio') { this._entrar(L, t); continue; }
        else if (t.aPatio && !t._paso) { t._paso = true; this.mensaje = `El ${t.id} se pasó la entrada al ${L.patio}: da otra vuelta.`; }
      }
      const s1 = t.s + ds;
      t.detenido = ds < lleno * 0.5;
      if (t.detenido) { const k = dm * (1 - ds / lleno); t.retraso += k; this.causas[dAg <= lleno + 1e-9 ? 'senal' : 'atp'] += k; }
      if (t.s < 1 && s1 >= 1) { t.s = 1; this._terminal(L, t); }
      else if (s1 >= 2) { t.s = 0; this._terminal(L, t); }
      else t.s = s1;
    }
  }

  /* ---- el final ---- */
  terminar(motivo = 'fin') {
    if (this.terminado) return this.resultado;
    this.terminado = true; this.motivo = motivo;
    const p = Math.round(this.puntualidad() * 1000) / 10, cumplio = motivo === 'fin' && p >= PUESTO.objetivo;
    const bono = motivo === 'fin' ? Math.max(0, Math.round(p - 70)) : 0;
    const refuerzos = this.trenes.filter(t => t.papel === 'refuerzo'), guardados = refuerzos.filter(t => t.estado === 'fuera' && t.salio).length;
    this.resultado = { modo: 'puesto', motivo, puntualidad: p, objetivo: PUESTO.objetivo, cumplio, despachos: this.despachos, llegadas: this.llegadas,
      puntuales: this.puntuales, faltas: this.faltas, correctas: this.correctas, refuerzos: refuerzos.filter(t => t.salio).length, guardados,
      fallas: this.fallasTotal, fallasAtendidas: this.fallasAtendidas, bono, creditos: Math.round(this.creditos + bono) };
    return this.resultado;
  }

  /* ---- lo que ve el panel ---- */
  estacionDe(L, t) {
    if (t.estado === 'patio' || t.estado === 'fuera' || t.estado === 'saliendo' || t.estado === 'entrando') return L.patio;
    const f = t.s <= 1 ? t.s : 2 - t.s; return L.nodos[Math.round(f * (L.nodos.length - 1))] || L.nombre;
  }
  destinoDe(L, t) {
    if (t.aPatio) return L.patio;
    const s = t.estado === 'linea' || t.estado === 'terminal' ? (t.estado === 'terminal' ? t.s + 1e-6 : t.s) : L.ag.s;
    return (s % 2) < 1 ? L.nodos[L.nodos.length - 1] : L.nodos[0];
  }
  textoDe(L, t, px) {
    switch (t.estado) {
      case 'patio': return t.programada === Infinity ? '● De reserva' : `🕓 Sale ${hhmm(t.programada)}`;
      case 'saliendo': return t.cruzando > 0 ? '↗ Saliendo del patio' : L.ag.posicion === 'desvio' || t.ruta ? '⏳ Espera vía para salir' : '⏳ Espera la aguja en Desvío';
      case 'entrando': return '↘ Entrando al patio';
      case 'fuera': return '✓ En el patio';
      case 'terminal': return `↺ Vuelta en ${this.estacionDe(L, t)}`;
      default:
        if (t.detenido) return '🔴 Detenido';
        if (t.aPatio) return `→ Patio${px?.t === t ? ' · aguja en ' + Math.max(0, Math.round(px.eta)) + ' min' : ''}`;
        return '● En línea';
    }
  }
  avisos() {
    const a = {};
    for (const L of Object.values(this.lineas)) {
      const px = this.proximo(L);
      a[L.id] = this.trenes.some(t => t.linea === L.id && (this.listo(t) || (t.detenido && t.estado === 'linea')))
        || !!(px && px.t.aPatio && px.eta < PUESTO.aviso_min)
        || !!(px && !px.t.aPatio && L.ag.abierta && L.ag.posicion === 'desvio');
    }
    return a;
  }
  vista() {
    const agujas = [], trenes = [];
    for (const L of Object.values(this.lineas)) {
      const px = this.proximo(L), ag = L.ag;
      const prox = px ? `próximo: ${px.t.id}${px.t.aPatio ? ' (→ patio)' : ''} en ${Math.max(0, Math.round(px.eta))} min` : 'sin trenes en la línea';
      agujas.push({ id: ag.id, linea: L.id, nombre: ag.nombre, detalle: `${ag.detalle} · ${prox}`, posicion: ag.posicion, senal: !ag.abierta ? 'rojo' : ag.posicion === 'recto' ? 'verde' : 'ambar' });
      const peso = t => this.listo(t) ? 0 : t.estado === 'saliendo' ? 1 : t.aPatio && t.estado !== 'fuera' ? 2 : t.detenido ? 3 : t.estado === 'fuera' ? 9 : t.estado === 'patio' ? 6 : 5;
      const lista = this.trenes.filter(t => t.linea === L.id && !(t.papel === 'reserva' && t.programada === Infinity && t.estado === 'patio'))
        .map((t, i) => [t, i]).sort((x, y) => peso(x[0]) - peso(y[0]) || x[1] - y[1]).map(x => x[0]);
      for (const t of lista) trenes.push({ id: t.id, linea: L.id, estacion: this.estacionDe(L, t), destino: this.destinoDe(L, t), estado: this.listo(t) ? 'listo' : 'en_via',
        retrasoMin: Math.round(t.estado === 'patio' ? Math.max(0, this.reloj - t.programada) : t.retraso), textoEstado: this.textoDe(L, t, px) });
    }
    return { hora: hhmm(this.reloj), puntualidadPct: Math.round(this.puntualidad() * 100), creditos: Math.round(this.creditos), despachos: this.despachos,
      pausado: this.pausado, mensajeRosalba: this.mensaje, agujas, trenes, avisos: this.avisos() };
  }

  /** El jugador de prueba (y de la demostración): de las tres líneas, hace primero lo más urgente. Guarda lo que va al patio
   *  cuando es el próximo en llegar a la aguja y saca lo que está listo. Una orden por llamada, como quien toca el panel */
  bot() { const ev = this.sugerencia(); return ev ? this.accion(ev) : false; }
  /** La orden que daría el jugador de prueba, sin darla (la prueba en el navegador la busca en el panel y la toca) */
  sugerencia() {
    if (this.terminado || this.pausado) return null;
    let mejor = null;
    const proponer = (urgencia, ev) => { if (!mejor || urgencia < mejor.u) mejor = { u: urgencia, ev }; };
    for (const L of Object.values(this.lineas)) {
      const ag = L.ag, px = this.proximo(L), eta = px ? px.eta : Infinity;
      const cruza = this.trenes.some(t => t.linea === L.id && (t.estado === 'entrando' || (t.estado === 'saliendo' && t.cruzando > 0)));
      const espera = this.trenes.find(t => t.linea === L.id && t.estado === 'saliendo' && !(t.cruzando > 0));
      const listo = this.trenes.filter(t => t.linea === L.id && this.listo(t)).sort((a, b) => a.programada - b.programada)[0];
      if (cruza) continue;
      if (px?.t.aPatio && eta < 4 && !espera) {   /* el próximo va para el patio: Desvío y abrir */
        if (ag.posicion !== 'desvio') proponer(eta - 2, { tipo: 'cambiar_aguja', agujaId: ag.id });
        else if (!ag.abierta) proponer(eta - 1, { tipo: 'cambiar_senal', agujaId: ag.id });
        continue;
      }
      if (ag.posicion === 'desvio' && ag.abierta && !px?.t.aPatio) { proponer(-10, { tipo: 'cambiar_senal', agujaId: ag.id }); continue; }   /* nunca abierto hacia el patio con un tren en servicio de próximo */
      if (listo && !espera) { proponer(listo.programada - this.reloj - 0.5, { tipo: 'despachar_tren', trenId: listo.id }); continue; }
      if (!espera && ag.posicion === 'desvio' && !ag.abierta && !listo) proponer(eta - 1, { tipo: 'cambiar_aguja', agujaId: ag.id });   /* nada que sacar: la línea en Recto */
      else if (!espera && ag.posicion === 'recto' && !ag.abierta) proponer(eta - 1, { tipo: 'cambiar_senal', agujaId: ag.id });
    }
    if (!mejor) return null;
    const ev = mejor.ev, t = ev.trenId && this.trenes.find(q => q.id === ev.trenId);
    return { ...ev, lineaId: t ? t.linea : Object.values(this.lineas).find(L => L.ag.id === ev.agujaId)?.id };
  }

  estado() {
    return { activo: !this.terminado, reloj: this.reloj, hora: hhmm(this.reloj), puntualidad: Math.round(this.puntualidad() * 1000) / 10, creditos: Math.round(this.creditos),
      despachos: this.despachos, faltas: this.faltas, pausado: this.pausado, ordenes: this.ordenes,
      agujas: Object.values(this.lineas).map(L => ({ id: L.ag.id, linea: L.id, posicion: L.ag.posicion, abierta: L.ag.abierta, enServicio: this.enServicio(L), faltantes: this.faltantes(L) })),
      trenes: this.trenes.map(t => ({ id: t.id, linea: t.linea, estado: t.estado, s: +t.s.toFixed(4), retraso: +t.retraso.toFixed(2), aPatio: t.aPatio, listo: this.listo(t) })),
      resultado: this.resultado };
  }
}
