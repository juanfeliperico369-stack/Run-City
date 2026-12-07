/* Run City · los oficios en panel (7‑dic, Claude B, pedido del autor «todos los juegos completos y profesionales»).
   El anfitrión que pone un panel 2D de comun/ui/ encima del valle:
   - la Sala de Control de EnCicla: el «Monitoreo» del original, con el panel de comun/ui/monitoreo-encicla.js y la simulación
     de modos/sala-control.js;
   - el Puesto de Control de El Metro: el «Despacho» y «Un día de operación» del original, con el panel de
     comun/ui/puesto-control-metro.js y la simulación de modos/puesto-control.js;
   - los oficios de turno corto de EnCicla (OficioEncicla, con su ficha en OFICIOS_PANEL): el Mecánico (el taller), la Bodega
     (clasificar repuestos) y el Anfitrión (atender la estación), con los paneles de Antigravity de comun/ui/ y la lógica de
     modos/taller-mecanico.js, modos/bodega.js y modos/anfitrion.js.
   - El panel cubre la pantalla (z 5, antes de #panel: el resultado y la pausa quedan encima). El mundo queda quieto debajo.
   - El turno corre con el reloj real del juego: la pausa del juego lo detiene, y el panel tiene su propia pausa.
   - El panel de Gemini se vuelve a pintar entero (innerHTML). Por eso aquí se pinta 4 veces por segundo y nunca con el dedo
     abajo (si no, el botón que se toca desaparece antes del clic), y se conservan el desplazamiento de cada lista y el foco.
   - Salir a mitad pide confirmar (✕ dos veces) y no cuenta para el récord.
   - Los rompecabezas de los juegos originales (ROMPECABEZAS, 7‑dic): los de EnCicla en «Arcade» y los de El Metro en su propio
     «Arcade», con la lógica de modos/rompecabezas.js y el panel de modos/panel-rompecabezas.js. Son fichas de OficioEncicla. */
import { montarMonitoreoEncicla } from '../../../comun/ui/monitoreo-encicla.js';
import { montarPuestoControlMetro } from '../../../comun/ui/puesto-control-metro.js';
import { SalaControl, SALA, hhmm, efectoNovedad } from './sala-control.js';
import { PuestoControl, PUESTO } from './puesto-control.js';
import { estacionesBicis, cercana } from './encicla-arcade.js';
import { montarMecanicoEncicla } from '../../../comun/ui/mecanico-encicla.js';
import { montarBodegaEncicla } from '../../../comun/ui/bodega-encicla.js';
import { montarAnfitrionEncicla } from '../../../comun/ui/anfitrion-encicla.js';
import { TallerMecanico, MECANICO } from './taller-mecanico.js';
import { Bodega, BODEGA } from './bodega.js';
import { Anfitrion, ANFITRION } from './anfitrion.js';
import { factorPlazo, alCambiarPlazo } from '../tiempo.js';
import { TurnoRompecabezas, MODOS_ROMPECABEZAS } from './rompecabezas.js';
import { montarRompecabezas } from './panel-rompecabezas.js';

const ESTILO = `
.oficio { position: fixed; inset: 0; z-index: 5; display: flex; background: #0b1712;
  padding: env(safe-area-inset-top, 0) env(safe-area-inset-right, 0) env(safe-area-inset-bottom, 0) env(safe-area-inset-left, 0); }
.oficio[hidden] { display: none; }
.oficio > .oficio-cuerpo { flex: 1 1 auto; min-width: 0; min-height: 0; display: flex; }
.oficio > .oficio-cuerpo > * { flex: 1 1 auto; min-width: 0; }
`;

/* la llave del foco: el botón se reconoce por lo que hace, no por el nodo (el nodo cambia en cada pintada) */
const LLAVES = ['accion', 'estacion', 'zona', 'linea', 'aguja', 'tren', 'herramienta', 'pieza', 'caja', 'repuesto', 'usuario', 'oficio'];
const llaveFoco = el => el?.dataset ? LLAVES.map(k => el.dataset[k] || '').join('|') : '';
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
    /* un solo #oficio en la página: la Sala y los oficios de turno corto lo comparten (solo hay un turno a la vez). Antes cada
       uno creaba el suyo, con el mismo id, y el que se abría dejaba a los otros inertes debajo */
    const ya = d.getElementById('oficio');
    if (ya) { this.el = ya; this.cuerpo = ya.querySelector('.oficio-cuerpo'); }
    else {
      this.el = d.createElement('div'); this.el.id = 'oficio'; this.el.className = 'oficio'; this.el.hidden = true;
      this.el.setAttribute('role', 'dialog'); this.el.setAttribute('aria-modal', 'true');
      this.cuerpo = d.createElement('div'); this.cuerpo.className = 'oficio-cuerpo'; this.el.append(this.cuerpo);
      const panel = d.getElementById('panel');
      if (panel?.parentNode) panel.parentNode.insertBefore(this.el, panel); else d.body.append(this.el);
    }
    /* el dedo abajo: no se repinta hasta un momento después de soltar (el clic llega después del pointerup) */
    this.el.addEventListener('pointerdown', () => { this.abajo = true; });
    const soltar = () => { if (this.abajo) { this.abajo = false; this.gracia = 0.12; } };
    for (const ev of ['pointerup', 'pointercancel']) globalThis.addEventListener?.(ev, soltar, true);
    /* el teclado del juego no llega mientras el panel está abierto (aria-modal): Escape y P se atienden aquí, como en la pausa */
    this.el.addEventListener('keydown', e => { if (!e.repeat && this.alTecla?.(e)) { e.preventDefault(); e.stopPropagation(); } });
  }
  /* montar(contenedor, { estadoInicial, alAccion }) → { actualizar(parcial), destruir() }: el contrato de los paneles de comun/ui */
  /* foco: dónde empieza el teclado (por defecto, el primer botón; en los rompecabezas, el tablero) */
  abrir({ etiqueta = 'Oficio', css = [], montar, estado, alAccion, alTecla = null, foco = null }) {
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
    try { ((foco && this.cuerpo.querySelector(foco)) || this.cuerpo.querySelector('button'))?.focus({ preventScroll: true }); } catch (e) { /* sin foco no pasa nada */ }
  }
  /* pide pintar: se junta con lo pendiente y sale en el próximo turno de pintada (o ya, si `ya`) */
  pedir(parcial, ya = false) { this.pendiente = { ...(this.pendiente || {}), ...parcial }; if (ya) this.t = this.cadaS; }
  /* lo que tocó la persona ya llegó (el clic llega después del pointerup, y la tecla no tiene dedo): se pinta en el acto. Con
     la gracia, quien tocaba seguido dejaba el panel con el estado de antes, y el toque siguiente salía con él (en el taller,
     la herramienta vieja) */
  ahora(parcial) { if (!this.activo) return; this.pedir(parcial); this.gracia = 0; this.abajo = false; this.t = 0; this._pintar(); }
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
    /* el foco se busca solo si se perdió: un panel que conserva sus nodos (el de los rompecabezas) lo deja donde estaba */
    if (llave !== null && !raiz.contains(this.doc.activeElement)) { const b = buscarFoco(raiz, llave); try { (b && !b.disabled ? b : raiz.querySelector('button'))?.focus({ preventScroll: true }); } catch (e) { /* nada */ } }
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

/* EnCicla · los oficios de turno corto en panel (7‑dic): el Mecánico, la Bodega y el Anfitrión. Cada ficha dice qué lógica y qué
   panel usa, lo que se guarda, las teclas, los sonidos y los textos de antes y después del turno (principal.js los muestra).
   Las tres lógicas comparten la forma: accion(ev) y paso(dt) devuelven lo que pasó ({ tipo }), vista() es el estado del panel,
   escalar(k) estira el turno con «Sin prisa» y terminar(motivo) da el resultado, con las hojas, las metas y cumplio. */
const herr = herramientaId => ({ tipo: 'seleccionar_herramienta', herramientaId });
const caja = cajaId => ({ tipo: 'clasificar_en_caja', cajaId });
export const OFICIOS_PANEL = Object.freeze({
  mecanico: Object.freeze({
    id: 'mecanico', icono: '🔧', nombre: 'Mecánico', etiqueta: 'Taller del Mecánico de EnCicla', css: 'mecanico-encicla.css', montar: montarMecanicoEncicla, Clase: TallerMecanico,
    registro0: { reparadas: 0, perfectas: 0 }, sumar: (R, r) => { R.reparadas += r.reparadas; R.perfectas += r.perfectas; },
    opciones: h => ({ estaciones: h.estaciones.map(q => q.nombre).filter(Boolean) }),
    /* 1 a 4: las herramientas, en el orden del panel */
    teclas: { Digit1: herr('parche'), Digit2: herr('llave'), Digit3: herr('aceite'), Digit4: herr('probador') },
    /* el botón de la pieza no trae herramienta: el panel le pone la que tenía pintada. La que vale es la última que se escogió
       (la del turno), aunque el panel no se haya alcanzado a pintar */
    evento: ev => ev.tipo === 'aplicar_en_pieza' ? { ...ev, herramientaId: null } : ev,
    sonidos: { reparada: 'click', lista: 'combo', entregada: 'deliver', error: 'dmiss', herramienta: 'click', pausa: 'click', pendiente: 'warn' },
    salir: 'Toca ✕ otra vez para dejar el taller. Si sales ahora, no cuenta para el récord.',
    menu: 'Repara las bicis del banco con la herramienta justa',
    intro: () => `Un turno de ${MECANICO.dur_s / 60} minutos en el taller. Llegan bicis de las estaciones con ${MECANICO.fallas[0]} o ${MECANICO.fallas[1]} piezas malas, y cada una espera ${MECANICO.porBici_s} s en el banco. Escoge la herramienta y tócala en la pieza marcada: la equivocada quita ${MECANICO.castigo_s} s. <b>Metas: ${MECANICO.meta} bicis, máximo ${MECANICO.maxErrores} herramientas equivocadas y ${MECANICO.perfectas} bicis perfectas.</b>`,
    resumen: r => `${r.reparadas} ${r.reparadas === 1 ? 'bici reparada' : 'bicis reparadas'} · ${r.perfectas} ${r.perfectas === 1 ? 'perfecta' : 'perfectas'} · ${r.errores} ${r.errores === 1 ? 'herramienta equivocada' : 'herramientas equivocadas'} · ${r.pendientes} ${r.pendientes === 1 ? 'pendiente' : 'pendientes'}`,
    consejo: r => r.pendientes > 2 ? 'Entrega la bici apenas quede lista: mientras está en el banco no llega la siguiente.' : r.errores > MECANICO.maxErrores ? 'La rueda va con 🩹, los frenos y el sillín con 🔧, la cadena con 💧 y las luces con ⚡. Con el teclado: 1, 2, 3 y 4.' : '',
    record: R => R.turnos ? `Récord: ${R.mejor} ❦ · ${R.reparadas} bicis reparadas` : `${MECANICO.meta} bicis por turno · sin jugar todavía`
  }),
  bodega: Object.freeze({
    id: 'bodega', icono: '📦', nombre: 'Bodega', etiqueta: 'Bodega de repuestos de EnCicla', css: 'bodega-encicla.css', montar: montarBodegaEncicla, Clase: Bodega,
    registro0: { clasificadas: 0, camiones: 0 }, sumar: (R, r) => { R.clasificadas += r.ok; R.camiones += r.camiones; },
    opciones: () => ({}),
    /* 1 a 4: los estantes, en el orden del panel; X, 0 o Supr: a reciclaje */
    teclas: { Digit1: caja('rodaje'), Digit2: caja('transmision'), Digit3: caja('frenos'), Digit4: caja('electrico'),
      KeyX: { tipo: 'descartar_pieza' }, Digit0: { tipo: 'descartar_pieza' }, Delete: { tipo: 'descartar_pieza' } },
    sonidos: { acierto: 'coin', error: 'dmiss', caida: 'warn', pausa: 'click', camion: 'deliver' },
    salir: 'Toca ✕ otra vez para dejar la bodega. Si sales ahora, no cuenta para el récord.',
    menu: 'Clasifica los repuestos de la banda antes de que se caigan',
    intro: () => `Un turno de ${BODEGA.dur_s / 60} minutos en la bodega. La banda trae repuestos cada vez más rápido: toca su estante, y si viene dañado, mándalo a reciclaje (✕). Si tardas, se cae. Con ${BODEGA.comboX2} seguidos, cada uno vale el doble. <b>Metas: ${BODEGA.meta} piezas, ${BODEGA.precision} % de precisión y un camión de reparto lleno (${BODEGA.camion} repuestos buenos).</b>`,
    resumen: r => `${r.ok} ${r.ok === 1 ? 'pieza clasificada' : 'piezas clasificadas'} · ${r.precision} % de precisión · ${r.camiones} ${r.camiones === 1 ? 'camión' : 'camiones'} · ${r.caidas} ${r.caidas === 1 ? 'caída' : 'caídas'}`,
    consejo: r => r.caidas > r.errores && r.caidas > 4 ? 'Al final la banda va más rápido: mira la siguiente pieza en la fila mientras clasificas la de ahora. Con el teclado: 1 a 4 y X.' : r.precision < BODEGA.precision ? 'Lo dañado se ve rojo y dice «No apto»: va a reciclaje, aunque sea de un estante.' : '',
    record: R => R.turnos ? `Récord: ${R.mejor} ❦ · ${R.clasificadas} piezas clasificadas` : `${BODEGA.meta} piezas por turno · sin jugar todavía`
  }),
  anfitrion: Object.freeze({
    id: 'anfitrion', icono: '🙋', nombre: 'Anfitrión', etiqueta: 'Anfitrión de la estación de EnCicla', css: 'anfitrion-encicla.css', montar: montarAnfitrionEncicla, Clase: Anfitrion,
    registro0: { atendidos: 0, enojados: 0 }, sumar: (R, r) => { R.atendidos += r.atendidos; R.enojados += r.enojados; },
    /* la estación más cercana al jugador: allí se atiende */
    opciones: (h, { cerca } = {}) => ({ estacion: (cerca && cercana(h.estaciones, cerca)?.estacion.nombre) || h.estaciones[0]?.nombre || 'Parque Berrío' }),
    teclas: {},
    sonidos: { bien: 'coin', error: 'dmiss', enojado: 'warn', camion: 'deliver', balance: 'click', pausa: 'click' },
    salir: 'Toca ✕ otra vez para dejar la estación. Si sales ahora, no cuenta para el récord.',
    menu: 'Atiende la fila de la estación: préstamos, devoluciones y dudas',
    intro: () => `Un turno de ${ANFITRION.dur_s / 60} minutos en la estación más cercana. Llega gente a prestar, a devolver, a que le revisen la bici o a preguntar. Atiende primero a quien tenga menos paciencia, y revisa la tarjeta antes de prestar: con una sanción, se niega con amabilidad. Si se acaban las bicis o los anclajes, pide el camión de balance. <b>Metas: ${ANFITRION.meta} personas, máximo ${ANFITRION.maxErrores} errores y ${ANFITRION.servicio} % de servicio.</b>`,
    resumen: r => `${r.atendidos} ${r.atendidos === 1 ? 'persona atendida' : 'personas atendidas'} · ${r.servicio} % de servicio · ${r.enojados} ${r.enojados === 1 ? 'se fue enojada' : 'se fueron enojadas'} · ${r.errores} ${r.errores === 1 ? 'error' : 'errores'}`,
    consejo: r => r.enojados > 2 ? 'La fila va ordenada por paciencia: la de arriba es la que primero se va.' : r.errores > ANFITRION.maxErrores ? 'Antes de entregar, mira la tarjeta: ✓ Activa se presta; con ✕, «Negar con amabilidad».' : '',
    record: R => R.turnos ? `Récord: ${R.mejor} ❦ · ${R.atendidos} personas atendidas` : `${ANFITRION.meta} personas por turno · sin jugar todavía`
  })
});

/* 7‑dic · los rompecabezas de los juegos originales: una ficha por modo, sacada de MODOS_ROMPECABEZAS. Los de El Metro pagan en
   créditos (◈) y los de EnCicla en hojas (❦). El teclado: flechas (o W A S D) para el cursor o la bola, Enter o espacio para
   girar (sobre un botón, el botón), y 1 a 9 para los cruces, los desvíos, la calle y la avenida o la mejora */
const FLECHAS = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3, KeyW: 0, KeyD: 1, KeyS: 2, KeyA: 3 };
const teclasRompecabezas = e => {
  if (e.code in FLECHAS) return { tipo: 'mover', d: FLECHAS[e.code] };
  if ((e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'Space') && e.target?.tagName !== 'BUTTON') return { tipo: 'activar' };
  const n = /^(?:Digit|Numpad)([1-9])$/.exec(e.code); return n ? { tipo: 'numero', n: Number(n[1]) - 1 } : null;
};
const SONIDOS_ROMPECABEZAS = { giro: 'click', semaforo: 'click', rueda: 'click', pausa: 'click', aguja: 'lane', impulso: 'power', resuelto: 'combo', etapa: 'combo',
  paso: 'coin', entrega: 'coin', bus: 'coin', parada: 'coin', tren: 'deliver', choque: 'crash', error: 'dmiss', sinDestino: 'dmiss', trancon: 'warn', tiempo: 'warn', mejora: 'gift' };
/* lo que cuenta el récord de cada uno en el menú: [campo del guardado, uno, varios, lo que trae un turno] */
const RECORD_ROMPECABEZAS = {
  circuito: ['resueltos', 'circuito cerrado', 'circuitos cerrados', '3 tótems por turno'], laser: ['resueltos', 'tótem energizado', 'tótems energizados', '3 tótems por turno'],
  moravia: ['resueltos', 'jardín', 'jardines', '3 jardines por turno'], semaforero: ['vehiculos', 'vehículo', 'vehículos', '3 cruces por turno'],
  despacho: ['entregas', 'entrega', 'entregas', '3 turnos de banda'], lineaA: ['trenes', 'tren despachado', 'trenes despachados', '3 tramos de la línea'],
  roguelite: ['rondas', 'ronda superada', 'rondas superadas', '5 rondas con una vida'], metroplus: ['buses', 'bus del Metroplús', 'buses del Metroplús', '3 avenidas por turno'],
  reparto: ['trenes', 'tren lleno', 'trenes llenos', '3 barrios por turno'], cable: ['resueltos', 'tramo en servicio', 'tramos en servicio', '3 tramos por turno']
};
export const ROMPECABEZAS = Object.freeze(Object.fromEntries(Object.entries(MODOS_ROMPECABEZAS).map(([id, M]) => {
  const metro = M.edicion === 'metro', sim = metro ? '◈' : '❦', [campo, uno, varios, turno] = RECORD_ROMPECABEZAS[id] || ['turnos', 'turno', 'turnos', ''];
  return [id, Object.freeze({
    id, edicion: M.edicion, icono: M.icono, nombre: M.nombre, etiqueta: M.nombre + (metro ? ' · El Metro' : ' · EnCicla'), css: null, montar: montarRompecabezas, Clase: TurnoRompecabezas,
    foco: '.rz-lienzo', moneda: metro ? 'creditos' : 'hojas', simbolo: sim, seguir: metro ? 'Seguir en el valle' : 'Seguir rodando',
    registro0: M.registro0, sumar: M.sumar, opciones: () => ({ modo: id }), teclas: teclasRompecabezas, sonidos: SONIDOS_ROMPECABEZAS,
    salir: 'Toca ✕ otra vez para dejar ' + M.lugar + '. Si sales ahora, no cuenta para el récord.', dejar: 'Dejaste ' + M.lugar,
    menu: M.menu, intro: () => M.intro, primera: 'Primera vez en ' + M.lugar + '.', resumen: M.resumen, consejo: M.consejo,
    record: R => R.turnos ? `Récord: ${R.mejor} ${sim} · ${R[campo] || 0} ${(R[campo] || 0) === 1 ? uno : varios}` : `${turno} · sin jugar todavía`
  })];
})));

export class OficioEncicla {
  constructor(id, { hud = null, sonido = null, guardado, alGuardar = null, piezas = [], cargarJson = null, novedades = null, doc = globalThis.document } = {}) {
    this.ficha = OFICIOS_PANEL[id] || ROMPECABEZAS[id]; if (!this.ficha) throw new Error('Oficio desconocido: ' + id);
    this.id = id; this.hud = hud; this.sonido = sonido; this.guardado = guardado; this.alGuardar = alGuardar; this.cargarJson = cargarJson; this.novedades = novedades;
    this.estaciones = estacionesBicis(piezas);
    this.panel = new PanelOficio({ doc });
    this.juego = null; this.activo = false; this.confirmarSalida = 0; this.alTerminar = null; this.resultado = null;
    this.css = this.ficha.css ? new URL('../../../comun/ui/' + this.ficha.css, import.meta.url).href : null;   // el de los rompecabezas trae su estilo
  }
  get registro() {
    const M = this.guardado.edicionProg.modos;
    if (!M[this.id] || typeof M[this.id] !== 'object') M[this.id] = { turnos: 0, mejor: 0, cumplidos: 0, ...this.ficha.registro0 };
    return M[this.id];
  }
  async preparar() {
    if (this.novedades || !this.cargarJson) return;
    try { const d = await this.cargarJson('../contenido/encicla/novedades.json'); this.novedades = Array.isArray(d?.novedades) ? d.novedades : []; }
    catch (e) { this.novedades = []; }
  }
  novedadHoy() { return novedadDelDia(this.novedades || []); }
  /* cerca: [x, z] del jugador (el Anfitrión atiende la estación más cercana). dur_s: un turno más corto, para la prueba en el
     navegador (la paciencia y lo que paga no cambian) */
  iniciar({ semilla = (Date.now() >>> 0) || 1, dur_s = null, cerca = null, novedad = this.novedadHoy() } = {}) {
    if (this.activo) return false;
    const F = this.ficha;
    this.juego = new F.Clase({ semilla, dur_s, novedad, ...F.opciones(this, { cerca }) });
    this.activo = true; this.confirmarSalida = 0; this.resultado = null;
    /* «Sin prisa» (A‑8): el turno dura el doble de verdad; si se cambia a mitad, el reloj se estira o se encoge */
    if (factorPlazo() > 1) this.juego.escalar(factorPlazo());
    this._borrarPlazo = alCambiarPlazo(k => this.juego?.escalar(k));
    this.panel.abrir({
      etiqueta: F.etiqueta, css: this.css ? [this.css] : [], montar: F.montar, estado: this._vista(), alAccion: ev => this.accion(ev), foco: F.foco || null,
      alTecla: e => {
        if (e.key === 'Escape') { this.accion({ tipo: 'cerrar' }); return true; }
        if (e.ctrlKey || e.metaKey || e.altKey) return false;
        if (e.code === 'KeyP') { this.accion({ tipo: 'pausar' }); return true; }
        const ev = typeof F.teclas === 'function' ? F.teclas(e) : F.teclas[e.code]; if (ev) { this.accion({ ...ev }); return true; }
        return false;
      }
    });
    return true;
  }
  _vista() { const v = this.juego.vista(); if (this.confirmarSalida > 0) v.mensajeGomez = this.ficha.salir; return v; }
  _sonar(r) { const s = r && (r.camion === true ? this.ficha.sonidos.camion : this.ficha.sonidos[r.tipo]); if (s) this.sonido?.tocar?.(s); }
  accion(ev) {
    if (!this.activo || !ev) return;
    if (ev.tipo === 'cerrar') {
      if (this.confirmarSalida > 0) { this.terminar('salir'); return; }
      this.confirmarSalida = 3; this.panel.ahora(this._vista()); return;
    }
    const r = this.juego.accion(this.ficha.evento ? this.ficha.evento(ev) : ev);
    this._sonar(r);
    if (this.juego.terminado) { this._cerrar(this.juego.resultado); return; }
    this.panel.ahora(this._vista());
  }
  /* dtReal: segundos de verdad del cuadro; con la pausa del juego, el turno no corre */
  cuadro(dtReal, { pausado = false } = {}) {
    if (!this.activo) return;
    const dt = pausado ? 0 : Math.min(dtReal, 0.25);
    if (this.confirmarSalida > 0 && (this.confirmarSalida -= dt) <= 0) { this.confirmarSalida = 0; this.panel.pedir(this._vista()); }
    const ev = this.juego.paso(dt);
    this._sonar(ev);
    if (this.juego.terminado) { this._cerrar(this.juego.resultado); return; }
    /* lo que pasa solo (una bici que se va, una pieza que se cae, alguien que se va enojado) se pinta ya */
    if (dt > 0) this.panel.pedir(this._vista(), !!ev);
    this.panel.cuadro(Math.min(dtReal, 0.25));
  }
  terminar(motivo = 'salir') { if (!this.activo) return null; const r = this.juego.terminar(motivo); this._cerrar(r); return r; }
  _cerrar(r) {
    if (!this.activo) return;
    this.activo = false; this.panel.cerrar(); this._borrarPlazo?.(); this._borrarPlazo = null;
    if (r && r.motivo !== 'salir') {
      const R = this.registro; R.turnos++; this.ficha.sumar(R, r);
      if (r.cumplio) R.cumplidos++;
      r.record = r.hojas > R.mejor; if (r.record) R.mejor = r.hojas; r.mejor = R.mejor;
      const mon = this.ficha.moneda || 'hojas'; this.guardado[mon] = (this.guardado[mon] || 0) + r.hojas;   // ◈ en El Metro
    }
    if (r) r.oficio = this.id;
    this.resultado = r; this.alGuardar?.();
    const cb = this.alTerminar; if (cb) cb(r);
  }
  estado() {
    if (!this.activo) return { activo: false, turnos: this.registro.turnos, mejor: this.registro.mejor, resultado: this.resultado || null };
    const J = this.juego, { ver, ...vista } = J.vista();   // `ver` (el turno vivo del lienzo) no sale del juego
    return { activo: true, oficio: this.id, reloj: Math.round(J.reloj * 10) / 10, hojas: J.hojas, pausado: J.pausado, racha: J.racha,
      pintadas: this.panel.pintadas, metas: J.metas().map(m => ({ ok: m.ok, valor: m.valor })), vista, tablero: J.tablero?.() ?? null };
  }
}
