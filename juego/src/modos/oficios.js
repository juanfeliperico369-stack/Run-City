/* Run City · los oficios en panel (7‑dic, Claude B, pedido del autor «todos los juegos completos y profesionales»).
   El anfitrión que pone un panel 2D de comun/ui/ encima del valle:
   - la Sala de Control de EnCicla: el «Monitoreo» del original, con el panel de comun/ui/monitoreo-encicla.js y la simulación
     de modos/sala-control.js;
   - el Puesto de Control de El Metro: el «Despacho» y «Un día de operación» del original, con el panel de
     comun/ui/puesto-control-metro.js y la simulación de modos/puesto-control.js.
   - El panel cubre la pantalla (z 5, antes de #panel: el resultado y la pausa quedan encima). El mundo queda quieto debajo.
   - El turno corre con el reloj real del juego: la pausa del juego lo detiene, y el panel tiene su propia pausa.
   - El panel de Gemini se vuelve a pintar entero (innerHTML). Por eso aquí se pinta 4 veces por segundo y nunca con el dedo
     abajo (si no, el botón que se toca desaparece antes del clic), y se conservan el desplazamiento de cada lista y el foco.
   - Salir a mitad pide confirmar (✕ dos veces) y no cuenta para el récord. */
import { montarMonitoreoEncicla } from '../../../comun/ui/monitoreo-encicla.js';
import { montarPuestoControlMetro } from '../../../comun/ui/puesto-control-metro.js';
import { montarMetrocableLinea } from '../../../comun/ui/metrocable-linea-metro.js';
import { LineaMetrocable } from './metrocable-linea.js';
import { SalaControl, SALA, hhmm, efectoNovedad } from './sala-control.js';
import { PuestoControl, PUESTO } from './puesto-control.js';
import { estacionesBicis } from './encicla-arcade.js';
import { factorPlazo, alCambiarPlazo } from '../tiempo.js';

const ESTILO = `
.oficio { position: fixed; inset: 0; z-index: 5; display: flex; background: #0b1712;
  padding: env(safe-area-inset-top, 0) env(safe-area-inset-right, 0) env(safe-area-inset-bottom, 0) env(safe-area-inset-left, 0); }
.oficio[hidden] { display: none; }
.oficio > .oficio-cuerpo { flex: 1 1 auto; min-width: 0; min-height: 0; display: flex; }
.oficio > .oficio-cuerpo > * { flex: 1 1 auto; min-width: 0; }
`;

/* la llave del foco: el botón se reconoce por lo que hace, no por el nodo (el nodo cambia en cada pintada) */
const llaveFoco = el => el?.dataset ? ['accion', 'estacion', 'zona', 'linea', 'aguja', 'tren', 'tramo', 'tipo', 'delta'].map(k => el.dataset[k] || '').join('|') : '';
const buscarFoco = (raiz, llave) => [...raiz.querySelectorAll('button')].find(b => llaveFoco(b) === llave) || null;

export class PanelOficio {
  constructor({ doc = globalThis.document, cadaS = 0.25 } = {}) {
    this.doc = doc; this.cadaS = cadaS;
    this.el = null; this.cuerpo = null; this.ctrl = null; this.pendiente = null; this.t = 0;
    this.abajo = false; this.gracia = 0; this.activo = false; this.pintadas = 0;
  }
  _preparar(css) {
    const d = this.doc;
    if (!d.getElementById('oficio-estilo')) { const s = d.createElement('style'); s.id = 'oficio-estilo'; s.textContent = ESTILO; d.head.append(s); }
    for (const href of css) if (!d.querySelector(`link[data-oficio="${href}"]`)) { const l = d.createElement('link'); l.rel = 'stylesheet'; l.href = href; l.dataset.oficio = href; d.head.append(l); }
    if (this.el) return;
    this.el = d.createElement('div'); this.el.id = 'oficio'; this.el.className = 'oficio'; this.el.hidden = true;
    this.el.setAttribute('role', 'dialog'); this.el.setAttribute('aria-modal', 'true');
    this.cuerpo = d.createElement('div'); this.cuerpo.className = 'oficio-cuerpo'; this.el.append(this.cuerpo);
    const panel = d.getElementById('panel');
    if (panel?.parentNode) panel.parentNode.insertBefore(this.el, panel); else d.body.append(this.el);
    /* el dedo abajo: no se repinta hasta un momento después de soltar (el clic llega después del pointerup) */
    this.el.addEventListener('pointerdown', () => { this.abajo = true; });
    const soltar = () => { if (this.abajo) { this.abajo = false; this.gracia = 0.12; } };
    for (const ev of ['pointerup', 'pointercancel']) globalThis.addEventListener?.(ev, soltar, true);
    /* el teclado del juego no llega mientras el panel está abierto (aria-modal): Escape y P se atienden aquí, como en la pausa */
    this.el.addEventListener('keydown', e => { if (!e.repeat && this.alTecla?.(e)) { e.preventDefault(); e.stopPropagation(); } });
  }
  /* montar(contenedor, { estadoInicial, alAccion }) → { actualizar(parcial), destruir() }: el contrato de los paneles de comun/ui */
  abrir({ etiqueta = 'Oficio', css = [], montar, estado, alAccion, alTecla = null }) {
    this._preparar(css);
    this.el.setAttribute('aria-label', etiqueta); this.alTecla = alTecla;
    this.el.hidden = false; this.activo = true; this.pendiente = null; this.t = 0; this.abajo = false; this.gracia = 0;
    this.ctrl = montar(this.cuerpo, { estadoInicial: estado, alAccion });
    this.doc.body.classList.add('en-oficio');
    /* lo de atrás (el lienzo y el HUD) queda inerte, como con #panel: ni el teclado ni TalkBack llegan al mundo. #panel, la
       carga y el viaje quedan vivos: la pausa y el resultado salen encima */
    this._inertes = [];
    for (const el of this.doc.body.children) if (el !== this.el && !['panel', 'carga', 'viaje'].includes(el.id) && !['SCRIPT', 'STYLE', 'LINK'].includes(el.tagName) && !el.inert) { el.inert = true; this._inertes.push(el); }
    /* el foco entra al panel (teclado y lectores de pantalla): el primer botón de la barra */
    try { this.cuerpo.querySelector('button')?.focus({ preventScroll: true }); } catch (e) { /* sin foco no pasa nada */ }
  }
  /* pide pintar: se junta con lo pendiente y sale en el próximo turno de pintada (o ya, si `ya`) */
  pedir(parcial, ya = false) { this.pendiente = { ...(this.pendiente || {}), ...parcial }; if (ya) this.t = this.cadaS; }
  cuadro(dtReal) {
    if (!this.activo) return;
    if (this.gracia > 0) { this.gracia -= dtReal; return; }
    this.t += dtReal;
    if (!this.pendiente || this.abajo || this.t < this.cadaS) return;
    this.t = 0; this._pintar();
  }
  _pintar() {
    const p = this.pendiente; this.pendiente = null; if (!this.ctrl || !p) return;
    const raiz = this.cuerpo, foco = this.doc.activeElement, llave = foco && raiz.contains(foco) ? llaveFoco(foco) : null;
    const rollos = [...raiz.querySelectorAll('[class]')].filter(e => e.scrollTop > 0 || e.scrollLeft > 0).map(e => [e.className, e.scrollTop, e.scrollLeft]);
    this.ctrl.actualizar(p); this.pintadas++;
    for (const [c, top, izq] of rollos) { const e = raiz.getElementsByClassName(c.split(' ')[0])[0]; if (e) { e.scrollTop = top; e.scrollLeft = izq; } }
    if (llave !== null) { const b = buscarFoco(raiz, llave); try { (b && !b.disabled ? b : raiz.querySelector('button'))?.focus({ preventScroll: true }); } catch (e) { /* nada */ } }
  }
  cerrar() {
    if (!this.activo) return;
    try { this.ctrl?.destruir(); } catch (e) { /* el panel ya no estaba */ }
    this.ctrl = null; this.activo = false; this.pendiente = null; this.alTecla = null;
    if (this.el) this.el.hidden = true;
    for (const el of this._inertes || []) el.inert = false; this._inertes = [];
    this.doc.body.classList.remove('en-oficio');
  }
}

/* la novedad del día: la misma para todos ese día (por la fecha), de las de contenido/encicla/novedades.json */
export function novedadDelDia(novedades, fecha = new Date()) {
  if (!Array.isArray(novedades) || !novedades.length) return null;
  const d = Math.floor(Date.UTC(fecha.getFullYear(), fecha.getMonth(), fecha.getDate()) / 864e5);
  return novedades[((d % novedades.length) + novedades.length) % novedades.length];
}

/* EnCicla · la Sala de Control en el juego: el turno, el panel y lo que se guarda */
export class SalaEncicla {
  constructor({ hud, sonido = null, guardado, alGuardar = null, piezas = [], cargarJson = null, doc = globalThis.document } = {}) {
    this.hud = hud; this.sonido = sonido; this.guardado = guardado; this.alGuardar = alGuardar; this.cargarJson = cargarJson;
    this.estaciones = estacionesBicis(piezas);
    this.panel = new PanelOficio({ doc });
    this.sala = null; this.activo = false; this.zona = 'todas'; this.confirmarSalida = 0; this.alTerminar = null; this.novedades = null;
    this.css = new URL('../../../comun/ui/monitoreo-encicla.css', import.meta.url).href;
  }
  get registro() {
    const M = this.guardado.edicionProg.modos;
    if (!M.monitoreo || typeof M.monitoreo !== 'object') M.monitoreo = { turnos: 0, mejor: 0, cumplidos: 0, movidas: 0, reparadas: 0 };
    return M.monitoreo;
  }
  async preparar() {
    if (this.novedades || !this.cargarJson) return;
    try { const d = await this.cargarJson('../contenido/encicla/novedades.json'); this.novedades = Array.isArray(d?.novedades) ? d.novedades : []; }
    catch (e) { this.novedades = []; }
  }
  novedadHoy() { return novedadDelDia(this.novedades || []); }
  /* lo que la novedad cambia en la Sala, en palabras del juego */
  textoNovedad(n) { return n ? (efectoNovedad(n.id).texto || n.que_cambia?.resumen || '') : ''; }
  puedeEmpezar() { return this.estaciones.length >= 8; }
  iniciar({ semilla = (Date.now() >>> 0) || 1, real_s = SALA.real_s, novedad = this.novedadHoy() } = {}) {
    if (this.activo || !this.puedeEmpezar()) return false;
    this.sala = new SalaControl(this.estaciones, { semilla, real_s, novedad });
    this.activo = true; this.zona = 'todas'; this.confirmarSalida = 0; this.resultado = null;
    /* «Sin prisa» (A‑8): el turno dura el doble de verdad; si se cambia a mitad, el reloj se estira o se encoge */
    if (factorPlazo() > 1) this.sala.escalar(factorPlazo());
    this._borrarPlazo = alCambiarPlazo(k => this.sala?.escalar(k));
    this.panel.abrir({
      etiqueta: 'Sala de Control de EnCicla', css: [this.css], montar: montarMonitoreoEncicla,
      estado: this._vista(), alAccion: ev => this.accion(ev),
      alTecla: e => { if (e.key === 'Escape') { this.accion({ tipo: 'cerrar' }); return true; } if (e.code === 'KeyP' && !e.ctrlKey && !e.metaKey && !e.altKey) { this.accion({ tipo: 'pausar' }); return true; } return false; }
    });
    return true;
  }
  /* lo que pide una orden va arriba (cerrada, falla, vacía, llena), luego lo que ya tiene a alguien en camino y al final lo
     estable; dentro de cada grupo, el orden de siempre (una tarjeta solo se mueve cuando cambia su estado) */
  _vista() {
    const v = this.sala.vista(), peso = s => s.enCamino ? 5 : ({ cerrada: 0, falla: 1, vacia: 2, llena: 3 })[s.estado] ?? 6;
    v.estaciones = v.estaciones.map((s, i) => [s, i]).sort((x, y) => peso(x[0]) - peso(y[0]) || x[1] - y[1]).map(x => x[0]);
    return { ...v, zonaActiva: this.zona };
  }
  accion(ev) {
    if (!this.activo || !ev) return;
    if (ev.tipo === 'cerrar') {
      if (this.confirmarSalida > 0) { this.terminar('salir'); return; }
      this.confirmarSalida = 3;
      this.panel.pedir({ mensajeGomez: 'Toca ✕ otra vez para dejar el turno. Si sales ahora, no cuenta para el récord.' }, true); return;
    }
    if (ev.tipo === 'filtrar_zona') { this.zona = ev.zona || 'todas'; this.panel.pedir(this._vista(), true); return; }
    const antes = this.sala.hojas;
    this.sala.accion(ev);
    this.sonido?.tocar?.('click');
    this.panel.pedir(this._vista(), true);
    if (this.sala.hojas > antes) this.sonido?.tocar?.('coin');
  }
  /* dtReal: segundos de verdad del cuadro; con la pausa del juego, el turno no corre */
  cuadro(dtReal, { pausado = false } = {}) {
    if (!this.activo) return;
    const dt = pausado ? 0 : Math.min(dtReal, 0.25);
    if (this.confirmarSalida > 0 && (this.confirmarSalida -= dt) <= 0) { this.confirmarSalida = 0; this.panel.pedir(this._vista()); }
    const antes = this.sala.hojas;
    this.sala.paso(dt);
    if (this.sala.hojas > antes) this.sonido?.tocar?.('coin');
    if (this.sala.terminado) { this._cerrar(this.sala.resultado); return; }
    if (dt > 0) this.panel.pedir(this.confirmarSalida > 0 ? { ...this._vista(), mensajeGomez: 'Toca ✕ otra vez para dejar el turno. Si sales ahora, no cuenta para el récord.' } : this._vista());
    this.panel.cuadro(Math.min(dtReal, 0.25));
  }
  terminar(motivo = 'salir') { if (!this.activo) return null; const r = this.sala.terminar(motivo); this._cerrar(r); return r; }
  _cerrar(r) {
    if (!this.activo) return;
    this.activo = false; this.panel.cerrar(); this._borrarPlazo?.(); this._borrarPlazo = null;
    if (r && r.motivo !== 'salir') {
      const R = this.registro; R.turnos++; R.movidas += r.movidas; R.reparadas += r.reparadas;
      if (r.cumplio) R.cumplidos++;
      r.record = r.servicio > R.mejor; if (r.record) R.mejor = r.servicio; r.mejor = R.mejor;
      this.guardado.hojas = (this.guardado.hojas || 0) + r.hojas;
    }
    this.resultado = r; this.alGuardar?.();
    const cb = this.alTerminar; if (cb) cb(r);
  }
  estado() {
    if (!this.activo) return { activo: false, turnos: this.registro.turnos, mejor: this.registro.mejor, resultado: this.resultado || null };
    const v = this.sala.vista();
    return { activo: true, hora: v.hora, reloj: Math.round(this.sala.reloj), servicio: this.sala.servicio(), hojas: this.sala.hojas, pausado: this.sala.pausado,
      alertas: v.estaciones.filter(s => s.estado !== 'ok').length, cerradas: v.estaciones.filter(s => s.estado === 'cerrada').length,
      ordenes: this.sala.ordenes, abiertas: this.sala.abiertas, movidas: this.sala.movidas, camionesLibres: v.camionesLibres, tecnicosLibres: v.tecnicosLibres, zona: this.zona,
      pintadas: this.panel.pintadas, novedad: this.sala.novedad?.id || null, inicio: hhmm(SALA.inicio), cierre: hhmm(SALA.cierre) };
  }
}

/* El Metro · el Puesto de Control en el juego: el turno de la mañana, el panel y lo que se guarda */
const SALIR_PUESTO = 'Toca ✕ otra vez para dejar el turno. Si sales ahora, no cuenta para el récord.';
export class PuestoMetro {
  constructor({ hud, sonido = null, guardado, alGuardar = null, doc = globalThis.document } = {}) {
    this.hud = hud; this.sonido = sonido; this.guardado = guardado; this.alGuardar = alGuardar;
    this.panel = new PanelOficio({ doc });
    this.puesto = null; this.activo = false; this.linea = 'A'; this.confirmarSalida = 0; this.alTerminar = null; this.resultado = null;
    this.css = new URL('../../../comun/ui/puesto-control-metro.css', import.meta.url).href;
  }
  get registro() {
    const M = this.guardado.edicionProg.modos;
    if (!M.puesto || typeof M.puesto !== 'object') M.puesto = { turnos: 0, mejor: 0, cumplidos: 0, despachos: 0, faltas: 0 };
    return M.puesto;
  }
  iniciar({ semilla = (Date.now() >>> 0) || 1, real_s = PUESTO.real_s } = {}) {
    if (this.activo) return false;
    this.puesto = new PuestoControl({ semilla, real_s });
    this.activo = true; this.linea = 'A'; this.confirmarSalida = 0; this.resultado = null;
    this._faltas = 0; this._fallas = 0; this._creditos = 0;
    /* «Sin prisa» (A‑8): el turno dura el doble de verdad; si se cambia a mitad, el reloj se estira o se encoge */
    if (factorPlazo() > 1) this.puesto.escalar(factorPlazo());
    this._borrarPlazo = alCambiarPlazo(k => this.puesto?.escalar(k));
    this.panel.abrir({
      etiqueta: 'Puesto de Control de El Metro', css: [this.css], montar: montarPuestoControlMetro,
      estado: this._vista(), alAccion: ev => this.accion(ev),
      alTecla: e => {
        if (e.key === 'Escape') { this.accion({ tipo: 'cerrar' }); return true; }
        if (e.ctrlKey || e.metaKey || e.altKey) return false;
        if (e.code === 'KeyP') { this.accion({ tipo: 'pausar' }); return true; }
        const n = ['Digit1', 'Digit2', 'Digit3'].indexOf(e.code);   /* 1, 2 y 3: las pestañas de la A, la B y el tranvía */
        if (n >= 0) { this.accion({ tipo: 'seleccionar_linea', lineaId: ['A', 'B', 'T'][n] }); return true; }
        return false;
      }
    });
    return true;
  }
  _vista() {
    const v = { ...this.puesto.vista(), lineaActiva: this.linea };
    if (this.confirmarSalida > 0) v.mensajeRosalba = SALIR_PUESTO;
    return v;
  }
  accion(ev) {
    if (!this.activo || !ev) return;
    if (ev.tipo === 'cerrar') {
      if (this.confirmarSalida > 0) { this.terminar('salir'); return; }
      this.confirmarSalida = 3; this.panel.pedir(this._vista(), true); return;
    }
    if (ev.tipo === 'seleccionar_linea') {
      if (this.puesto.lineas[ev.lineaId]) this.linea = ev.lineaId;
      this.sonido?.tocar?.('click'); this.panel.pedir(this._vista(), true); return;
    }
    this.puesto.accion(ev);
    this.sonido?.tocar?.('click');
    this._sonidos();
    this.panel.pedir(this._vista(), true);
  }
  /* lo que suena solo: los créditos que entran, la falla que llega y la ruta equivocada */
  _sonidos() {
    const P = this.puesto;
    if (P.faltas > this._faltas || P.fallasTotal > this._fallas) this.sonido?.tocar?.('warn');
    else if (P.creditos > this._creditos) this.sonido?.tocar?.('coin');
    this._faltas = P.faltas; this._fallas = P.fallasTotal; this._creditos = P.creditos;
  }
  /* dtReal: segundos de verdad del cuadro; con la pausa del juego, el turno no corre */
  cuadro(dtReal, { pausado = false } = {}) {
    if (!this.activo) return;
    const dt = pausado ? 0 : Math.min(dtReal, 0.25);
    if (this.confirmarSalida > 0 && (this.confirmarSalida -= dt) <= 0) { this.confirmarSalida = 0; this.panel.pedir(this._vista()); }
    this.puesto.paso(dt);
    this._sonidos();
    if (this.puesto.terminado) { this._cerrar(this.puesto.resultado); return; }
    if (dt > 0) this.panel.pedir(this._vista());
    this.panel.cuadro(Math.min(dtReal, 0.25));
  }
  terminar(motivo = 'salir') { if (!this.activo) return null; const r = this.puesto.terminar(motivo); this._cerrar(r); return r; }
  _cerrar(r) {
    if (!this.activo) return;
    this.activo = false; this.panel.cerrar(); this._borrarPlazo?.(); this._borrarPlazo = null;
    if (r && r.motivo !== 'salir') {
      /* el turno entero cuenta para el récord; el relevo (tres rutas equivocadas) cuenta el turno y lo ganado, no el récord */
      const R = this.registro; R.turnos++; R.despachos += r.despachos; R.faltas += r.faltas;
      if (r.cumplio) R.cumplidos++;
      r.record = r.motivo === 'fin' && r.puntualidad > R.mejor; if (r.record) R.mejor = r.puntualidad; r.mejor = R.mejor;
      this.guardado.creditos = (this.guardado.creditos || 0) + r.creditos;
    }
    this.resultado = r; this.alGuardar?.();
    const cb = this.alTerminar; if (cb) cb(r);
  }
  estado() {
    if (!this.activo) return { activo: false, turnos: this.registro.turnos, mejor: this.registro.mejor, resultado: this.resultado || null };
    const P = this.puesto, e = P.estado();
    return { activo: true, hora: e.hora, reloj: Math.round(P.reloj), puntualidad: e.puntualidad, creditos: e.creditos, pausado: P.pausado,
      despachos: P.despachos, llegadas: P.llegadas, faltas: P.faltas, fallas: P.fallasTotal, fallasAtendidas: P.fallasAtendidas, ordenes: P.ordenes,
      linea: this.linea, pintadas: this.panel.pintadas, agujas: e.agujas, trenes: e.trenes, avisos: P.avisos(), sugerencia: P.sugerencia(),
      inicio: hhmm(PUESTO.inicio), fin: hhmm(PUESTO.fin) };
  }
}

/* El Metro · construcción didáctica del cable sobre el panel de Antigravity. */
export class ConstruccionCableMetro {
  constructor({ guardado, alGuardar = null, sonido = null, doc = globalThis.document } = {}) {
    this.guardado = guardado; this.alGuardar = alGuardar; this.sonido = sonido;
    this.panel = new PanelOficio({ doc }); this.activo = false; this.alTerminar = null; this.confirmarSalida = 0;
    this.css = new URL('../../../comun/ui/metrocable-linea-metro.css', import.meta.url).href;
  }
  get registro() {
    const M = this.guardado.edicionProg.modos;
    if (!M.metrocable || typeof M.metrocable !== 'object') M.metrocable = { completados: [] };
    if (!Array.isArray(M.metrocable.completados)) M.metrocable.completados = [];
    return M.metrocable;
  }
  iniciar() {
    if (this.activo) return false;
    this.linea = new LineaMetrocable({ completados: this.registro.completados });
    this.activo = true; this.confirmarSalida = 0;
    this.panel.abrir({ etiqueta: 'Metrocable: arma la línea', css: [this.css], montar: montarMetrocableLinea,
      estado: this.linea.vista(), alAccion: e => this.accion(e),
      alTecla: e => { if (e.key === 'Escape') { this.accion({ tipo: 'cerrar' }); return true; }
        if (e.code === 'KeyP' && !e.ctrlKey && !e.metaKey && !e.altKey) { this.accion({ tipo: 'pausar' }); return true; } return false; } });
    return true;
  }
  accion(e) {
    if (!this.activo || !e) return;
    if (e.tipo === 'cerrar') {
      if (this.confirmarSalida > 0) { this.terminar('salir'); return; }
      this.confirmarSalida = 3; this.panel.pedir({ ...this.linea.vista(), confirmandoSalida: true, mensajeRosalba: 'Toca ✕ otra vez para salir. Conservas los créditos de las líneas aprobadas.' }, true); return;
    }
    this.confirmarSalida = 0; const antes = this.linea.ganados;
    const cambio = this.linea.accion(e);
    if (this.linea.ganados > antes) {
      this.registro.completados = [...this.linea.completados];
      this.guardado.creditos = (this.guardado.creditos || 0) + this.linea.ganados - antes; this.alGuardar?.();
      this.sonido?.tocar?.('coin');
    } else if (cambio) this.sonido?.tocar?.('click');
    if (this.linea.terminado) { this.terminar('fin'); return; }
    this.panel.pedir({ ...this.linea.vista(), confirmandoSalida: false }, true);
  }
  cuadro(dtReal, { pausado = false } = {}) {
    if (!this.activo) return;
    if (!pausado && this.confirmarSalida > 0 && (this.confirmarSalida -= Math.min(dtReal, .25)) <= 0) this.panel.pedir({ ...this.linea.vista(), confirmandoSalida: false });
    this.panel.cuadro(Math.min(dtReal, .25));
  }
  terminar(motivo = 'salir') {
    if (!this.activo) return;
    const r = { motivo, inauguradas: this.linea.inauguradas, creditos: this.linea.ganados };
    this.activo = false; this.panel.cerrar(); this.alGuardar?.(); this.alTerminar?.(r);
  }
  estado() { return this.activo ? { activo: true, corredor: this.linea.id, ...this.linea.vista() } : { activo: false, completados: [...this.registro.completados] }; }
}
