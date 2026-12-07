/* Run City · El Metro · «Maquinista» (ronda del 6‑dic, noche): conducir el Metro (líneas A y B) o el tranvía (T) de estación en
   estación. Es la simulación que pidió el autor («recordemos que también es un simulador de tren»), sobre el paseo en tren de
   paseo-riel.js: la misma vía, la misma cabina y la misma carga del mundo, pero la velocidad la lleva quien juega.
   - La palanca de mando tiene muescas, como la de un tren de verdad: P1 a P4 para la tracción, N, B1 a B5 para el freno de
     servicio y EM para la emergencia.
     - Se cambia con la palanca o las flechas, arriba y abajo, una muesca por toque (sostenida, una cada 0,3 s), o con los
       botones ▲ y ▼ del tablero.
     - El botón de frenar del juego (o la tecla B) pone de un golpe el freno de servicio a fondo (B5). La emergencia (EM) es
       solo el botón ⛔.
     - Cada muesca acelera o frena 0,3 m/s² más. Rodar cuesta 0,04 m/s².
   - La velocidad máxima es de 80 km/h en el Metro y de 50 km/h en el tranvía.
     - Pasarla en más de 5 km/h hace actuar la protección automática del tren (ATP): frena de emergencia y cuenta en la comodidad.
   - Las paradas, en la estación siguiente:
     - Hay que detenerse en la marca del andén. A 0,5 m o menos es «perfecta», a 2 m «muy buena», a 5 m «buena» y a 15 m
       «lejos de la marca».
     - Pasarse más de 15 m deja la estación sin servicio.
     - Detenido en el andén, el botón de acción abre las puertas. A los 6 s se pueden cerrar.
     - Con las puertas abiertas el tren no arranca, porque la tracción está enclavada, como en el de verdad.
   - El horario: cada tramo tiene un tiempo de referencia, que es acelerar a 0,9 m/s² hasta el 90 % de la máxima, ir parejo,
     frenar a 0,9 m/s² y sumar 25 s de puertas. Llegar a ±5 s es puntual.
   - La comodidad empieza en 100 y baja con los saltos de más de una muesca de golpe, la emergencia y la ATP.
   - El turno es de `paradas` estaciones (4 por defecto). Al final hay un resumen y los Créditos del turno, y el mejor turno se
     guarda en guardado.edicionProg.modos.maquinista. */
import { PaseoRiel } from '../paseo-riel.js';

export const ACEL = [0, 0.3, 0.6, 0.9, 1.2], FRENO = [0, 0.3, 0.6, 0.9, 1.2, 1.5], EMERGENCIA = 2.0, RODAR = 0.04;
export const VMAX = { A: 80 / 3.6, B: 80 / 3.6, T: 50 / 3.6 }, ANDEN = 15, PUERTAS_S = 6;
export const nombreMuesca = n => n > 0 ? 'P' + n : n === 0 ? 'N' : n <= -6 ? 'EM' : 'B' + (-n);
/** la aceleración de la muesca n a la velocidad v (m/s, sin ir hacia atrás) */
export const acelDe = (n, v) => (n > 0 ? ACEL[n] : n === 0 ? 0 : n <= -6 ? -EMERGENCIA : -FRENO[-n]) - (v > 0 ? RODAR : 0);
/** el tiempo de referencia de un tramo de `largo` m con máxima `vmax` (m/s) */
export function tiempoReferencia(largo, vmax) {
  const v = vmax * 0.9, a = 0.9, d = v * v / a;   // lo que toma acelerar y frenar a la vez
  return (largo >= d ? 2 * v / a + (largo - d) / v : 2 * Math.sqrt(largo / a)) + 25;
}
/** la nota de una parada por su distancia a la marca (m) */
export const notaParada = d => d <= 0.5 ? [100, '¡Perfecta!'] : d <= 2 ? [80, 'Muy buena'] : d <= 5 ? [55, 'Buena'] : d <= ANDEN ? [25, 'Lejos de la marca'] : [0, 'Sin servicio'];

export class Maquinista extends PaseoRiel {
  constructor({ mundo, trenes = null, leer = () => ({ my: 0 }), hud = null, sonido = null, doc = typeof document !== 'undefined' ? document : null }) {
    super({ mundo, trenes }); Object.assign(this, { leer, hud, sonido, doc });
    this.muesca = 0; this.puertas = 'cerradas'; this.tPuertas = 0; this._rep = 0; this._dirAntes = 0; this.textoAccion = null;
  }
  /** empieza el turno en `estaciones[i0]` (las de una línea, en orden), hacia `sentido` (+1 o -1), con `paradas` paradas */
  iniciarTurno(estaciones, i0, sentido, cam, paradas = 4) {
    const ruta = []; for (let i = i0; i >= 0 && i < estaciones.length && ruta.length <= paradas; i += sentido) ruta.push(estaciones[i]);
    if (ruta.length < 2 || !this.iniciar(ruta[0], ruta[1], cam)) return false;
    this.ruta = ruta; this.k = 1; this.linea = ruta[0].linea; this.vmax = VMAX[this.linea] || VMAX.A;
    this.muesca = 0; this.puertas = 'cerradas'; this.tPuertas = 0; this.paradas = []; this.comodidad = 100; this.tTramo = 0; this.tRef = tiempoReferencia(this.P.largo, this.vmax);
    this.terminado = false; this._servida = false; this.resultado = null; this._dirAntes = 0; this._rep = 0; this._aviso('🚇 Línea ' + this.linea + ' · hacia ' + ruta[ruta.length - 1].nombre + ': sube la palanca (▲) para arrancar'); this._tablero(true);
    return true;
  }
  _aviso(t) { this.hud?.avisar?.(t); }
  /** una muesca más (+1) o menos (-1); de golpe más de una cuenta en la comodidad */
  mover(d) {
    if (!this.activo || this.llegando) return;
    if (d > 0 && this.puertas !== 'cerradas') { this._aviso('🚪 Con las puertas abiertas la tracción está enclavada: ciérralas primero'); return; }
    const antes = this.muesca; this.muesca = Math.max(-5, Math.min(4, (this.muesca <= -6 ? -5 : this.muesca) + d));
    if (Math.abs(this.muesca - antes) > 1) this.comodidad = Math.max(0, this.comodidad - 8);
    this.sonido?.tocar?.('click');
  }
  emergencia() { if (!this.activo || this.muesca <= -6) return; this.muesca = -6; this.comodidad = Math.max(0, this.comodidad - 25); this._aviso('⛔ Freno de emergencia'); }
  get enAnden() { return this.v === 0 && Math.abs(this.P.largo - this.recorrido) <= ANDEN; }
  /** el botón de acción: abrir las puertas en el andén, o cerrarlas para salir */
  accion() {
    if (!this.activo || this.llegando) return;
    if (this.puertas === 'cerradas' && this.enAnden && !this._servida) { this._llegar(); return; }
    if (this.puertas === 'abiertas' && this.tPuertas >= PUERTAS_S) { this.puertas = 'cerradas'; this.sonido?.tocar?.('click'); this._siguiente(); }
  }
  _llegar() {
    const d = Math.abs(this.P.largo - this.recorrido), [nota, texto] = notaParada(d), atraso = Math.round(this.tTramo + 25 - this.tRef);
    this.paradas.push({ estacion: this.P.hasta.nombre, distancia: Math.round(d * 10) / 10, nota, atraso });
    this.puertas = 'abiertas'; this.tPuertas = 0; this._servida = true; this.sonido?.tocar?.(nota >= 80 ? 'gift' : 'coin');
    const gente = 8 + ((this.P.hasta.orden || 0) * 37 + this.paradas.length * 11) % 40;
    this._aviso('🚪 ' + this.P.hasta.nombre + ' · ' + texto + ' (' + d.toFixed(1) + ' m) · horario ' + (atraso > 0 ? '+' : '') + atraso + ' s · suben ' + gente);
  }
  _siguiente() {
    if (this.k + 1 >= this.ruta.length) { this._fin(); return; }
    const desde = this.ruta[this.k], hasta = this.ruta[this.k + 1], P = this.plan(desde, hasta);
    if (!P) { this._fin(); return; }
    this.P = P; this.recorrido = 0; this.k++; this._servida = false; this.tTramo = 0; this.tRef = tiempoReferencia(P.largo, this.vmax);
    this._aviso('🚇 Próxima: ' + hasta.nombre + ' · ' + Math.round(P.largo) + ' m');
  }
  _fin() {
    this.terminado = true;
    const n = this.paradas.length || 1, prec = Math.round(this.paradas.reduce((a, p) => a + p.nota, 0) / n);
    const punt = Math.round(this.paradas.reduce((a, p) => a + Math.max(0, 100 - 4 * Math.max(0, Math.abs(p.atraso) - 5)), 0) / n);
    this.resultado = { linea: this.linea, paradas: this.paradas, precision: prec, puntualidad: punt, comodidad: this.comodidad, total: Math.round((prec + punt + this.comodidad) / 3) };
    this.resultado.creditos = Math.round(this.resultado.total / 10) * this.paradas.length;
    this.terminar();
  }
  paso(dt) {
    if (!this.activo || this.llegando) return;
    this.trans = Math.min(1, this.trans + dt / 1.2); this.tTramo += this.puertas === 'cerradas' ? dt : 0;
    /* la palanca: arriba o abajo, una muesca por toque; sostenida, una cada 0,3 s */
    const c = this.leer() || {}, dir = c.my > 0.5 ? 1 : c.my < -0.5 ? -1 : 0;
    if (dir && (dir !== this._dirAntes || (this._rep -= dt) <= 0)) { this.mover(dir); this._rep = 0.3; }
    this._dirAntes = dir;
    if (c.freno && !this._frenoAntes && this.muesca > -5) { if (this.muesca + 5 > 1) this.comodidad = Math.max(0, this.comodidad - 8); this.muesca = -5; this.sonido?.tocar?.('click'); }
    this._frenoAntes = !!c.freno;
    if (this.puertas === 'abiertas') { this.tPuertas += dt; this.v = 0; this.textoAccion = this.tPuertas >= PUERTAS_S ? '🚪 Cerrar y salir' : '⏳ Subiendo la gente…'; }
    else {
      this.v = Math.max(0, this.v + acelDe(this.muesca, this.v) * dt);
      if (this.v > this.vmax + 5 / 3.6) { this.muesca = -6; this.comodidad = Math.max(0, this.comodidad - 15); this._aviso('⚠️ ATP: más de ' + Math.round(this.vmax * 3.6) + ' km/h, frenado de emergencia'); }
      this.recorrido += this.v * dt;
      const falta = this.P.largo - this.recorrido;
      if (falta < -ANDEN) {   /* se pasó: la estación queda sin servicio y sigue el tramo siguiente desde donde va */
        this.paradas.push({ estacion: this.P.hasta.nombre, distancia: Math.round(-falta), nota: 0, atraso: Math.round(this.tTramo + 25 - this.tRef) });
        this._aviso('❌ Te pasaste ' + this.P.hasta.nombre + ': quedó sin servicio'); const sobra = -falta; this._servida = true; this._siguiente();
        if (this.activo && !this.terminado) this.recorrido = Math.min(sobra, this.P.largo * 0.5);
      }
      this.textoAccion = this.enAnden && !this._servida ? '🚪 Abrir puertas' : null;
    }
    if (this.activo && !this.llegando) this._ubicar(dt);
    this._pintar();
  }
  terminar() { if (!this.activo || this.llegando) return; this._tablero(false); super.terminar(); }
  /* el tablero: velocidad, límite, muesca, distancia a la marca, horario y puertas; los botones ▲ ▼ y ⛔ (48 px) */
  _tablero(si) {
    const doc = this.doc; if (!doc) return; let t = doc.getElementById('tablero-maq');
    doc.body.classList.toggle('maquinista', !!si);
    if (!si) { if (t) t.hidden = true; return; }
    if (!t) {
      t = doc.createElement('section'); t.id = 'tablero-maq'; t.setAttribute('aria-label', 'Tablero del maquinista');
      t.innerHTML = '<div class="tm-vel"><b id="tm-v">0</b><small>km/h · máx. <span id="tm-max">80</span></small></div><div class="tm-muesca" id="tm-m" aria-live="polite">N</div>'
        + '<div class="tm-datos"><span id="tm-falta"></span><span id="tm-hora"></span></div>'
        + '<div class="tm-botones"><button class="b48" id="tm-mas" aria-label="Una muesca más">▲</button><button class="b48" id="tm-menos" aria-label="Una muesca menos">▼</button><button class="b48 peligro" id="tm-em" aria-label="Freno de emergencia">⛔</button><button class="b48" id="tm-salir" aria-label="Dejar el turno y bajarse en la próxima estación">✕</button></div>';
      doc.body.append(t);
      t.querySelector('#tm-mas').onclick = () => this.mover(1); t.querySelector('#tm-menos').onclick = () => this.mover(-1); t.querySelector('#tm-em').onclick = () => this.emergencia(); t.querySelector('#tm-salir').onclick = () => this.terminar();
    }
    t.hidden = false;
  }
  _pintar() {
    const doc = this.doc, $ = id => doc?.getElementById(id); if (!$('tm-v')) return;
    $('tm-v').textContent = Math.round(this.v * 3.6); $('tm-max').textContent = Math.round(this.vmax * 3.6);
    const m = $('tm-m'); m.textContent = nombreMuesca(this.muesca); m.dataset.tipo = this.muesca > 0 ? 'p' : this.muesca < 0 ? 'b' : 'n';
    const falta = this.P.largo - this.recorrido;
    $('tm-falta').textContent = this.puertas === 'abiertas' ? '🚪 Puertas abiertas' : (falta >= 0 ? 'Marca a ' + (falta >= 100 ? Math.round(falta) : falta.toFixed(1)) + ' m' : 'Pasaste la marca ' + (-falta).toFixed(1) + ' m') + ' · ' + this.P.hasta.nombre;
    const quedan = this.tRef - 25 - this.tTramo; $('tm-hora').textContent = 'Horario: ' + (quedan >= 0 ? 'quedan ' + Math.round(quedan) + ' s' : 'tarde ' + Math.round(-quedan) + ' s');
  }
  estado() {
    const e = super.estado(); if (!e.activo) return { ...e, resultado: this.resultado || null };
    return { ...e, muesca: nombreMuesca(this.muesca), puertas: this.puertas, paradas: this.paradas.length, comodidad: this.comodidad, enAnden: this.enAnden, falta: Math.round((this.P.largo - this.recorrido) * 10) / 10 };
  }
}
