/* Run City · EnCicla 3D · los modos arcade (6‑dic, noche). El autor pidió «EnCicla muy divertido, arcade». Son tres modos sobre
   un mismo motor de «llegar a tiempo», con la vibra del juego (docs/RONDA-6DIC-NOCHE.md § 3):
   - todo responde al instante con un golpe, un sonido y una cifra;
   - las partidas duran de 1 a 4 minutos, y siempre hay una más.
   Los modos:
   - Préstamo (del modo Usuario del original, src/js/82-prestamo.js de BicicletasUno): sacas una bici y la renuevas de estación en
     estación antes de que se acabe el préstamo.
     - Llegar tarde es una amonestación; a la tercera viene la suspensión, y el turno se acaba.
     - El original da 10 de tolerancia en una cuenta que dura semanas. Aquí el turno es corto y la cuenta es la del turno.
   - Bajada de Las Palmas (del modo Palmas): contrarreloj del Alto a El Poblado, en cuatro tramos de unos 3 km.
     - Los puntos de control suman tiempo.
     - El camino lo calcula una vez herramientas/bajada-palmas.mjs (contenido/encicla/bajada-palmas.json).
   - Apoyo (del modo Apoyo, que era de estrategia cenital): abrir, rodando y contra el reloj, las estaciones de las zonas del
     original (contenido/encicla/estaciones-originales.json, zonas_apoyo).
     - Son tres por turno, en el orden que quieras.
     - Lo abierto queda en el guardado: la zona se completa en varios turnos.
   - Técnico y Balance (7‑dic, la operación de campo del original): la lógica está en encicla-campo.js. Aquí van las balizas,
     el panel de los minijuegos de la reparación y el camión de las bicis (camionBicis de Gemini), que muestra lo que lleva.
   Las estaciones son las 126 del original llevadas al valle (contenido/run-city/hitos-valle.json, modelo estacion_bicis).
   Coordenadas de datos: [x, z], con z al norte; en la escena, z = −z. Los relojes respetan «Sin prisa» (tiempo.js). */
import { THREE } from '../motor.js';
import { plazo, alCambiarPlazo, factorPlazo } from '../tiempo.js';
import { TurnoTecnico, TurnoBalance, TECNICO, BALANCE, FALLAS, zonaCampo, htmlReparacion } from './encicla-campo.js';
import { camionBicis } from '../../../comun/modelos/vehiculos.js';
import { material as materialModelos } from '../../../comun/modelos/personaje.js';
import { mallaRueda } from '../../../comun/modelos/malla.js';

/* las reglas de cada modo (exportadas para las pruebas). vref: los m/s de ruta que pide el reloj; holgura_s: lo que se regala */
export const PRESTAMO = { tramos: 4, recta: [300, 700], vref: 6.6, subeVref: 0.3, holgura_s: 14, strikes: 3, hojas: 10, radio: 13 };
export const PALMAS = { control_m: 450, vref: 10.5, holgura_s: 12, extra_s: 3, extraVel: 1.35, radio: 22, hojas: 25, aviso_s: 6 };
export const APOYO = { porTurno: 3, vref: 7, holgura_s: 15, abrir_s: 6, hojas: 15, radio: 13, lejos_m: 600 };
/* la ruta por las calles mide, en la mediana, 1,37 veces la línea recta entre dos estaciones (40 pares, con el GPS del juego) */
export const RUTA = 1.4;
export const MODOS_ARCADE = {
  prestamo: { titulo: 'Préstamo', icono: '🚲', sub: 'Renueva la bici de estación en estación' },
  palmas: { titulo: 'Bajada de Las Palmas', icono: '⛰️', sub: 'Contrarreloj del Alto a El Poblado' },
  apoyo: { titulo: 'Apoyo', icono: '🔧', sub: 'Abre las estaciones de una zona' },
  tecnico: { titulo: 'Técnico', icono: '🛠', sub: 'Repara las estaciones dañadas antes del plazo' },
  balance: { titulo: 'Balance', icono: '🚚', sub: 'Reparte bicis con el camión de EnCicla', vehiculo: 'camion' }
};
/* las balizas: verde la meta, ámbar el control, cian el Apoyo; en la operación de campo, rojo la falla, azul la estación
   llena (retirar), verde la vacía (llevar) y gris lo vencido. El HUD siempre dice cuál es cuál con palabras */
const COLOR = { meta: 0x5fd068, control: 0xffc13d, apoyo: 0x37c6e8, falla: 0xff5a4d, retirar: 0x4da3ff, llevar: 0x5fd068, vencida: 0x8a8f96 };
const CAMPO = { tecnico: TECNICO, balance: BALANCE };
export { TECNICO, BALANCE, FALLAS };
const FLECHAS = ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖'];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const reloj = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

/* ---------- funciones puras ---------- */
/* «Estación Las Bicis · Parque Berrío» → «Parque Berrío»; las que llevan el nombre de la estación del Metro («Estación Universidad»),
   sin la palabra repetida: el HUD ya dice «la estación» */
export const nombreEstacion = n => String(n || '').replace(/^Estación Las Bicis · /, '').replace(/^Estación /, '');
export function estacionesBicis(piezas) {
  return (piezas || []).filter(p => p.modelo === 'estacion_bicis' && Array.isArray(p.centro))
    .map(p => ({ id: p.id, nombre: nombreEstacion(p.nombre), p: p.centro, zona: p.zona || null, municipio: p.municipio || '', demanda: p.demanda || 'mix', tipo: p.tipo || 'manual' }));
}
export function cercana(estaciones, p, evitar = null) {
  let m = null, d = Infinity;
  for (const q of estaciones) { if (evitar?.has(q.id)) continue; const k = dist(q.p, p); if (k < d) { d = k; m = q; } }
  return m ? { estacion: m, d } : null;
}
/* el destino de un préstamo: una estación a [min, max] m en línea recta, al azar. Si no hay, la más cercana que pase de min */
export function elegirDestino(estaciones, desde, [min, max], azar = Math.random, evitar = new Set()) {
  const c = estaciones.filter(q => !evitar.has(q.id)).map(q => [q, dist(q.p, desde)]);
  const en = c.filter(([, d]) => d >= min && d <= max);
  if (en.length) return en[Math.min(en.length - 1, Math.floor(azar() * en.length))][0];
  const fuera = c.filter(([, d]) => d >= min).sort((a, b) => a[1] - b[1]);
  return fuera.length ? fuera[0][0] : null;
}
export const plazoTramo = (metros, vref, holgura) => metros / vref + holgura;
/* un punto del camino de la bajada a `m` metros del Alto, con la altura y el rumbo de la vía (rumbo 0 = norte) */
export function puntoEn(puntos, m) {
  for (let i = 1; i < puntos.length; i++) {
    const a = puntos[i - 1], b = puntos[i];
    if (b[3] < m && i < puntos.length - 1) continue;
    const t = Math.min(1, Math.max(0, (m - a[3]) / Math.max(1e-6, b[3] - a[3])));
    return { p: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], y: a[2] != null && b[2] != null ? a[2] + (b[2] - a[2]) * t : null, rumbo: Math.atan2(b[0] - a[0], b[1] - a[1]) };
  }
  return null;
}
/* los puntos de control de un tramo: cada `cada` m sobre el camino, y la meta al final (el último control no queda pegado a ella) */
export function controlesDe(puntos, desde, hasta, cada) {
  const out = [];
  for (let m = desde + cada; m < hasta - cada * 0.4; m += cada) { const q = puntoEn(puntos, m); if (q) out.push({ p: q.p, y: q.y, m }); }
  const f = puntoEn(puntos, hasta); if (f) out.push({ p: f.p, y: f.y, m: hasta, meta: true });
  return out;
}
/* las estaciones de un turno de Apoyo: de la más cercana a la siguiente más cercana (el jugador puede ir en otro orden) */
export function cadenaApoyo(pendientes, desde, n) {
  const resto = [...pendientes], out = []; let p = desde;
  while (out.length < n && resto.length) {
    let k = 0, d = Infinity;
    resto.forEach((q, i) => { const x = dist(q.p, p); if (x < d) { d = x; k = i; } });
    const q = resto.splice(k, 1)[0]; out.push(q); p = q.p;
  }
  return out;
}
export const largoCadena = (desde, cadena) => cadena.reduce((s, q, i) => s + dist(i ? cadena[i - 1].p : desde, q.p), 0);
/* la medalla de un tramo de la bajada, por la velocidad media (m/s) */
export const medallaPalmas = (t, metros) => { const v = metros / Math.max(1, t); return v >= 13.5 ? 'oro' : v >= 11.5 ? 'plata' : 'bronce'; };
export const MEDALLA = { oro: '🥇 Oro', plata: '🥈 Plata', bronce: '🥉 Bronce' };
/* la flecha del HUD hacia el objetivo, según hacia dónde mira el jugador */
export const flechaHacia = (desde, rumbo, hacia) => {
  const a = Math.atan2(hacia[0] - desde[0], hacia[1] - desde[1]) - rumbo;
  return FLECHAS[((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8];
};

/* ---------- el modo ---------- */
export class EnCiclaArcade {
  constructor({ escena, mundo, gps, hud, sonido, vida, guardado, alGuardar, jugador, piezas, cargarJson, guion = null, azar = Math.random }) {
    Object.assign(this, { escena, mundo, gps, hud, sonido, vida, guardado, alGuardar, jugador, cargarJson, azar });
    /* 7‑dic: las líneas de Gómez para los modos (contenido/encicla/guion.json, de Gemini), por escena. Sin guion, sin líneas */
    this.dichos = new Map();
    for (const l of guion instanceof Map ? guion.values() : Array.isArray(guion) ? guion : []) {
      if (!l?.escena || !l.texto) continue;
      if (!this.dichos.has(l.escena)) this.dichos.set(l.escena, []);
      this.dichos.get(l.escena).push(l);
    }
    this.estaciones = estacionesBicis(piezas);
    this.bajada = null; this.zonas = [];
    this.activo = false; this.modo = null; this.congelado = false; this.resultado = null; this.alTerminar = null;
    this.balizas = []; this.t = 0; this.reloj = 0; this._dichas = new Set();
    alCambiarPlazo(k => { if (this.activo) { this.reloj *= k; this.campo?.escalar(k); } });
  }
  get M() { return this.guardado.edicionProg.modos; }
  /* una línea de Gómez para la escena (si hay varias, van por turnos; no se usa el azar del modo, que es el de los destinos) */
  _dicho(escena) {
    const L = this.dichos.get('encicla_' + escena); if (!L?.length) return null;
    const l = L[(this._nDichos = (this._nDichos || 0) + 1) % L.length];
    return { personaje: l.personaje, texto: l.texto };
  }
  /* Gómez lo dice en el diálogo, que no detiene el juego: cada escena, una vez por turno */
  _decir(escena) {
    if (this._dichas.has(escena)) return;
    const l = this._dicho(escena); if (!l) return;
    this._dichas.add(escena); this.hud.hablar?.([l]);
  }
  /* lo que se baja una vez: el camino de la bajada, los nombres de las zonas y la red del GPS (3 MB en el valle), que guía */
  async preparar() {
    if (this._listo) return; this._listo = true;
    const [b, z] = await Promise.all([
      this.cargarJson('../contenido/encicla/bajada-palmas.json').catch(() => null),
      this.cargarJson('../contenido/encicla/estaciones-originales.json').catch(() => null),
      this.gps?.cargar ? this.gps.cargar().catch(() => null) : null
    ]);
    if (b?.puntos?.length && b.tramos?.length) this.bajada = b;
    const nombres = new Map((z?.zonas_apoyo || []).map(q => [q.id, q.nombre]));
    const ids = [...new Set(this.estaciones.map(q => q.zona).filter(Boolean))];
    this.zonas = ids.map(id => ({ id, nombre: nombres.get(id) || id, estaciones: this.estaciones.filter(q => q.zona === id) }));
  }
  /* el siguiente tramo de la bajada: el primero sin medalla, o el que se pida */
  tramoPalmas(id = null) {
    const T = this.bajada?.tramos || [];
    return T.find(t => t.id === id) || T.find(t => !this.M.palmas.medallas[t.id]) || T[0] || null;
  }
  /* la zona del Apoyo: la que tenga la estación pendiente más cercana. Si ya están todas abiertas, empieza otra temporada */
  zonaApoyo(e) {
    const A = this.M.apoyo; let abiertas = new Set(A.abiertas);
    let pend = this.estaciones.filter(q => q.zona && !abiertas.has(q.id));
    if (!pend.length) { A.abiertas = []; A.temporadas = (A.temporadas || 0) + 1; abiertas = new Set(); pend = this.estaciones.filter(q => q.zona); }
    const c = cercana(pend, [e.x, e.z]); if (!c) return null;
    const zona = this.zonas.find(z => z.id === c.estacion.zona) || { id: c.estacion.zona, nombre: c.estacion.zona, estaciones: pend.filter(q => q.zona === c.estacion.zona) };
    return { zona, pendientes: zona.estaciones.filter(q => !abiertas.has(q.id)) };
  }
  /* antes de empezar: si hay que llevar al jugador a la salida (con la pantalla de carga de principal.js), dónde */
  plan(modo, e, { tramo = null } = {}) {
    if (modo === 'prestamo') {
      const c = cercana(this.estaciones, [e.x, e.z]); if (!c) return { ok: false, motivo: 'No hay estaciones en este mundo' };
      return { ok: true, inicio: c.d > 1500 ? c.estacion.p : null, texto: '🚲 A la estación ' + c.estacion.nombre };
    }
    if (modo === 'palmas') {
      const t = this.tramoPalmas(tramo); if (!t) return { ok: false, motivo: 'La bajada no cargó' };
      const q = puntoEn(this.bajada.puntos, t.desde_m);
      return { ok: true, inicio: dist(q.p, [e.x, e.z]) > 40 ? q.p : null, rumbo: q.rumbo, texto: '⛰️ A la salida: ' + t.nombre, tramo: t.id };
    }
    if (modo === 'apoyo') {
      const z = this.zonaApoyo(e); if (!z) return { ok: false, motivo: 'No hay zonas de apoyo' };
      const c = cercana(z.pendientes, [e.x, e.z]);
      return { ok: true, inicio: c.d > APOYO.lejos_m ? c.estacion.p : null, texto: '🔧 A la zona ' + z.zona.nombre };
    }
    if (CAMPO[modo]) {
      const R = CAMPO[modo], z = zonaCampo(this.estaciones, [e.x, e.z], R.estaciones, R.compacta_m, { min: R.minimo });
      if (!z) return { ok: false, motivo: 'No hay estaciones juntas en este mundo' };
      return { ok: true, inicio: z.d > APOYO.lejos_m ? z.centro.p : null, texto: MODOS_ARCADE[modo].icono + ' A la zona de ' + z.centro.nombre };
    }
    return { ok: false, motivo: 'Modo desconocido' };
  }
  /* empieza el modo donde está el jugador (principal.js ya lo llevó a la salida, si hacía falta) */
  iniciar(modo, e, { tramo = null } = {}) {
    if (this.activo || !MODOS_ARCADE[modo]) return false;
    this.modo = modo; this.t = 0; this.hojas = 0; this.combo = 0; this.resultado = null; this.congelado = false; this.cuenta = 0;
    this._avisado = false; this._tHud = 0; this._ultimo = null; this._dichas = new Set();
    const aqui = [e.x, e.z];
    if (modo === 'prestamo') {
      const c = cercana(this.estaciones, aqui); if (!c) return false;
      this.origen = c.estacion; this.tramo = 0; this.strikes = 0; this.renovadas = 0; this.usadas = new Set([c.estacion.id]);
      this.activo = true;
      if (!this._nuevoPrestamo(c.d < 60 ? c.estacion.p : aqui)) { this.activo = false; return false; }
      this.hud.avisar('🚲 Préstamo · sacaste una bici en ' + c.estacion.nombre + ': renuévala en ' + this.meta.nombre);
      this._decir('prestamo_inicio');
    } else if (modo === 'palmas') {
      const t = this.tramoPalmas(tramo); if (!t) return false;
      this.tramoP = t; this.controles = controlesDe(this.bajada.puntos, t.desde_m, t.hasta_m, PALMAS.control_m); this.ic = 0;
      if (!this.controles.length) return false;
      this.reloj = plazo(plazoTramo(this.controles[0].m - t.desde_m, PALMAS.vref, PALMAS.holgura_s));
      this.activo = true; this.congelado = true; this.cuenta = 3.2;
      this._balizasPalmas();
      this.gps?.marcar?.(this.controles[this.controles.length - 1].p, t.llegada);
      this._decir('palmas_inicio');   /* mientras cuenta 3, 2, 1 */
    } else if (CAMPO[modo]) {
      if (!this._iniciarCampo(modo, aqui)) return false;
    } else {
      const z = this.zonaApoyo(e); if (!z) return false;
      this.zona = z.zona; this.objetivos = cadenaApoyo(z.pendientes, aqui, APOYO.porTurno); this.abiertasTurno = [];
      if (!this.objetivos.length) return false;
      const largo = largoCadena(aqui, this.objetivos) * RUTA;
      this.reloj = plazo(plazoTramo(largo, APOYO.vref, APOYO.holgura_s));
      this.activo = true;
      for (const q of this.objetivos) this._baliza(q.p, 'apoyo', null, q);
      this._guiarApoyo(aqui);
      this.hud.avisar('🔧 Apoyo · zona ' + this.zona.nombre + ': abre ' + this.objetivos.length + (this.objetivos.length === 1 ? ' estación' : ' estaciones') + ' antes de que se acabe el tiempo');
      if (this.objetivos.length === 3) this._decir('apoyo_inicio');   /* la línea habla de tres estaciones */
    }
    this.sonido?.tocar('zone'); this._hud(e);   /* el HUD del modo, desde el primer instante */
    return true;
  }
  /* ---- Préstamo ---- */
  _nuevoPrestamo(desde) {
    const k = this.tramo, vref = PRESTAMO.vref + PRESTAMO.subeVref * k;
    const dest = elegirDestino(this.estaciones, desde, PRESTAMO.recta, this.azar, this.usadas);
    if (!dest) return false;
    this.usadas.add(dest.id); this.meta = dest;
    this._quitarBalizas(); this._baliza(dest.p, 'meta', null, dest);
    /* el reloj se ajusta a la ruta de verdad si el GPS la encuentra; si no, a la línea recta por 1,4 */
    let metros = dist(desde, dest.p) * RUTA;
    if (this.gps?.marcar?.(dest.p, 'Estación ' + dest.nombre) && this.gps.ruta?.metros) metros = this.gps.ruta.metros + (this.gps.ruta.acceso_inicio || 0) + (this.gps.ruta.acceso_destino || 0);
    this.reloj = plazo(plazoTramo(metros, vref, PRESTAMO.holgura_s)); this.plazoInicial = this.reloj;
    this._avisado = false;
    return true;
  }
  _llegoPrestamo(e) {
    const tarde = this.reloj < 0, P = PRESTAMO;
    let n;
    if (tarde) {
      this.strikes++; this.combo = 0; n = 3;
      this.M.prestamo.amonestaciones++;
      this.sonido?.tocar('warn');
      this.hud.avisar('⚠ Renovaste tarde: amonestación ' + this.strikes + ' de ' + P.strikes + ' · +' + n + ' ❦');
      if (this.strikes === 1 && P.strikes > 1) this._decir('prestamo_amonestacion');
    } else {
      this.combo++; n = Math.round((P.hojas + Math.max(0, this.reloj) / 4) * Math.min(4, this.combo));
      this.sonido?.tocar(this.combo > 1 ? 'combo' : 'deliver');
      this.hud.avisar('✓ ¡Renovado! ' + (this.combo > 1 ? '×' + Math.min(4, this.combo) + ' · ' : '') + '+' + n + ' ❦');
      if (this.combo === 2) this._decir('prestamo_relevo');   /* el combo empieza a subir */
    }
    this._ganar(n, e); this.renovadas++; this.M.prestamo.renovaciones++; this.tramo++;
    if (this.strikes >= P.strikes) return this.terminar('suspension');
    if (this.tramo >= P.tramos) return this.terminar('completo');
    if (!this._nuevoPrestamo(this.meta.p)) return this.terminar('completo');
  }
  /* ---- Bajada de Las Palmas ---- */
  _balizasPalmas() {
    this._quitarBalizas();
    /* se ven el control que sigue y el de después: más aros a la vez confunden en las curvas */
    for (let i = this.ic; i < Math.min(this.controles.length, this.ic + 2); i++) { const c = this.controles[i]; this._baliza(c.p, c.meta ? 'meta' : 'control', c.y, c, c.meta ? 1.6 : 1.4); }
  }
  _pasoControl(e) {
    const c = this.controles[this.ic], sig = this.controles[this.ic + 1];
    if (c.meta) return this.terminar('meta');
    const extra = plazo(plazoTramo(sig.m - c.m, PALMAS.vref, PALMAS.extra_s));
    this.reloj += extra; this.ic++; this._avisado = false;
    this.sonido?.tocar('coin'); this.vida?.estallido?.('papel', e.x, e.y + 1, e.z, 10);
    this.hud.avisar('⏱ Control ' + this.ic + ' de ' + (this.controles.length - 1) + ' · +' + Math.round(extra) + ' s');
    if (this.ic === 1) this._decir('palmas_control');
    this._balizasPalmas();
  }
  /* ---- Apoyo ---- */
  _guiarApoyo(desde) {
    const pend = this.objetivos.filter(q => !this.abiertasTurno.includes(q.id));
    const c = cercana(pend, desde); this.meta = c?.estacion || null;
    if (this.meta) this.gps?.marcar?.(this.meta.p, 'Estación ' + this.meta.nombre);
  }
  _abrir(q, e) {
    this.abiertasTurno.push(q.id); if (!this.M.apoyo.abiertas.includes(q.id)) this.M.apoyo.abiertas.push(q.id);
    const b = this.balizas.find(x => x.dato === q); if (b) this._quitarBaliza(b);
    this.combo++; const n = APOYO.hojas * Math.min(3, this.combo); this._ganar(n, e);
    this.reloj += plazo(APOYO.abrir_s);
    this.sonido?.tocar(this.combo > 1 ? 'combo' : 'deliver');
    this.hud.avisar('🔧 Abriste ' + q.nombre + ' · +' + n + ' ❦ · +' + APOYO.abrir_s + ' s');
    if (this.abiertasTurno.length === 1 && this.objetivos.length > 1) this._decir('apoyo_estacion_abierta');
    if (this.abiertasTurno.length >= this.objetivos.length) return this.terminar('completo');
    this._guiarApoyo([e.x, e.z]);
  }
  /* ---- Técnico y Balance (la operación de campo, encicla-campo.js) ---- */
  _iniciarCampo(modo, aqui) {
    const R = CAMPO[modo], z = zonaCampo(this.estaciones, aqui, R.estaciones, R.compacta_m, { min: R.minimo }); if (!z) return false;
    const semilla = Math.floor(this.azar() * 2147483647), lento = factorPlazo();
    this.campo = modo === 'tecnico' ? new TurnoTecnico({ zona: z, semilla, lento }) : new TurnoBalance({ zona: z, semilla, lento });
    this.zonaCampo = z; this.meta = null; this.reloj = 0; this.activo = true;
    if (modo === 'balance') this._ponerCamion();
    this.hud.avisar(modo === 'tecnico' ? '🛠 Técnico · zona ' + z.centro.nombre + ': repara ' + TECNICO.fallas + ' fallas antes de que se venzan'
      : '🚚 Balance · zona ' + z.centro.nombre + ': retira bicis de las estaciones llenas y llévalas a las vacías');
    return true;
  }
  _tareaDe(est) { const C = this.campo; return est && C ? (C.fallas || C.ordenes).find(x => x.estacion === est) || null : null; }
  /* el GPS va a una tarea y se queda en ella mientras siga viva; al cumplirla, a la que convenga (encicla-campo.js, sugerencia) */
  _guiarCampo(aqui, forzar = false) {
    const C = this.campo; if (!C) return;
    const actual = this._tareaDe(this.meta);
    if (!forzar && actual && !actual.enReparacion && actual !== C.cargando) return;
    const s = C.sugerencia(aqui); this.meta = s?.estacion || null;
    if (this.meta) this.gps?.marcar?.(this.meta.p, 'Estación ' + this.meta.nombre); else this.gps?.cancelar?.();
  }
  _cuadroCampo(dt, e) {
    this.t += dt;
    const aqui = [e.x, e.z];
    for (const ev of this.campo.paso(dt, aqui)) { this._sucesoCampo(ev, e); if (!this.activo) return; }
    if (this.campo.rep) this._pintarRep();
    this._camionCuadro(dt, e);
  }
  _sucesoCampo(ev, e) {
    const C = this.campo, aqui = [e.x, e.z], t = ev.falla || ev.orden, R = CAMPO[this.modo];
    if (ev.tipo === 'nueva') {
      this._baliza(t.estacion.p, ev.falla ? 'falla' : t.tipo, null, t);
      this.sonido?.tocar('clue');
      this.hud.avisar((ev.falla ? FALLAS[t.tipo].icono + ' ' + FALLAS[t.tipo].nombre + ' en ' : t.tipo === 'retirar' ? '🚚 Estación llena: retira ' + t.n + ' bicis en ' : '🚚 Estación vacía: lleva ' + t.n + ' bicis a ')
        + t.estacion.nombre + ' · ' + Math.round(t.resto) + ' s');
      if (!this._tareaDe(this.meta)) this._guiarCampo(aqui, true);
    } else if (ev.tipo === 'vencida') {
      const b = this.balizas.find(x => x.dato === t); if (b) this._colorBaliza(b, 'vencida');
      this.sonido?.tocar('dmiss');
      this.hud.avisar('⌛ Se venció ' + (ev.falla ? 'la falla' : 'la orden') + ' de ' + t.estacion.nombre + ': sigue pendiente y vale la mitad · ⚠ ' + C.vencidas + ' de ' + R.strikes);
    } else if (ev.tipo === 'llego') {
      if (ev.falla && this.hud.panelAbierto) return;   /* hay otro panel abierto (los ajustes, un diálogo): la reparación espera a que se cierre */
      if (this.jugador) this.jugador.e.velocidad = 0;
      this.congelado = true;
      if (ev.falla) this._abrirReparacion(t);
      else { this.sonido?.tocar('brake'); this.hud.avisar((t.tipo === 'retirar' ? '🚚 Cargando bicis en ' : '🚚 Descargando bicis en ') + t.estacion.nombre + '…'); }
    } else if (ev.tipo === 'bici') {
      this.sonido?.tocar('coin'); this._camionCarga(ev.carga);
    } else if (ev.tipo === 'reparada' || ev.tipo === 'orden') {
      const b = this.balizas.find(x => x.dato === t); if (b) this._quitarBaliza(b);
      this.congelado = false; if (ev.falla) this._cerrarReparacion();
      this.combo = ev.combo; this._ganar(ev.hojas, e);
      this.sonido?.tocar(!ev.tarde && ev.combo > 1 ? 'combo' : 'deliver');
      this.hud.avisar((ev.falla ? '✓ Reparada: ' : '✓ Orden cumplida: ') + t.estacion.nombre + (ev.tarde ? ' (tarde)' : ev.combo > 1 ? ' · ×' + Math.min(3, ev.combo) : '') + ' · +' + ev.hojas + ' ❦');
      this._guiarCampo(aqui, true);
    } else if (ev.tipo === 'parada') {
      this.congelado = false; this.sonido?.tocar('tut');
      this.hud.avisar(ev.por === 'lleno' ? '🚚 El camión va lleno: lleva bicis a una estación vacía primero' : '🚚 El camión va vacío: retira bicis de una estación llena primero');
      this._guiarCampo(aqui, true);
    } else if (ev.tipo === 'fin') this.terminar(ev.motivo || 'completo');
  }
  /* el minijuego de la reparación, en el panel del juego: el mundo sigue detrás, el plazo de esta falla se detiene y el de las
     demás corre. ✕ o Escape lo dejan para después */
  _abrirReparacion(f) {
    const rep = this.campo.iniciarReparacion(f); if (!rep) { this.congelado = false; return; }
    const F = FALLAS[f.tipo];
    const cuerpo = this.hud.abrirPanel(F.icono + ' ' + F.nombre + ' · ' + f.estacion.nombre, '<p class="d">' + F.juego + '.</p><div class="rep-caja"></div>', () => this._repCerrado());
    this._repCaja = cuerpo.querySelector('.rep-caja'); this._repClave = '';
    this._repCaja.addEventListener('click', ev => { const b = ev.target.closest('[data-rep]'); if (b) this._tocarRep(b.dataset.rep); });
    this._pintarRep(true); this.sonido?.tocar('click');
  }
  _pintarRep(forzar = false) {
    const rep = this.campo?.rep, caja = this._repCaja; if (!rep || !caja?.isConnected) return;
    const v = rep.vista(), clave = JSON.stringify([v.fase, v.ayuda, v.botones.map(b => b.estado)]);
    if (!forzar && clave === this._repClave) return;
    this._repClave = clave;
    const foco = globalThis.document?.activeElement?.closest?.('[data-rep]')?.dataset.rep;
    caja.innerHTML = htmlReparacion(v);
    if (foco) [...caja.querySelectorAll('[data-rep]')].find(b => b.dataset.rep === foco)?.focus();
  }
  _tocarRep(id) {
    const r = this.campo?.tocar(id); if (!r) return;
    this.sonido?.tocar(r === 'mal' ? 'tut' : r === 'listo' ? 'power' : 'click');
    this._pintarRep(true);
  }
  _repCerrado() {
    this._repCaja = null;
    if (!this.campo?.rep) return;
    this.campo.abandonar(); this.congelado = false;
    this.hud.avisar('🛠 La falla sigue: sal del aro y vuelve a entrar para repararla');
  }
  _cerrarReparacion() { if (this._repCaja) { this._repCaja = null; if (this.hud.panelAbierto) { this.hud.alCerrarPanel = null; this.hud.cerrarPanel(); } } }
  /* el camión de las bicis (camionBicis de Gemini): reemplaza al camión del jugador mientras dura el Balance y muestra las bicis
     que lleva (de 0 a 8); las ruedas giran con la velocidad (Δθ = v · dt / r) */
  _ponerCamion() {
    const m = this.jugador?.modelo; if (!m?.vehiculo?.parent) return;
    if (!this._camion) {
      const mat = materialModelos(), geos = new Map(), base = camionBicis(0);
      const cuerpo = n => { if (!geos.has(n)) geos.set(n, camionBicis(n).geometria()); return geos.get(n); };
      const grupo = new THREE.Group(); grupo.name = 'camion-bicis';
      const malla = new THREE.Mesh(cuerpo(0), mat); malla.castShadow = true; grupo.add(malla);
      const ruedas = base.ruedas.map(r => {
        const w = new THREE.Mesh(mallaRueda({ radio: r.radio, ancho: r.ancho, color: r.color, seg: r.seg, aro: r.aro }).geometria(), mat);
        w.position.set(r.centro[0], r.centro[1], r.centro[2]); w.castShadow = true; grupo.add(w); return { malla: w, radio: r.radio };
      });
      this._camion = { grupo, malla, ruedas, cuerpo, bicis: 0, modelo: null };
    }
    const K = this._camion;
    if (K.grupo.parent) K.grupo.parent.remove(K.grupo);
    m.vehiculo.visible = false; m.vehiculo.parent.add(K.grupo); K.modelo = m;
    this._camionCarga(this.campo?.carga ?? BALANCE.carga0);
  }
  _camionCarga(n) { const K = this._camion; if (!K) return; K.bicis = Math.max(0, Math.min(8, n | 0)); K.malla.geometry = K.cuerpo(K.bicis); }
  _camionCuadro(dt, e) {
    const K = this._camion; if (this.modo !== 'balance' || !K) return;
    if (this.jugador?.modelo !== K.modelo) this._ponerCamion();   /* el modelo del jugador se rehízo (ropa, implementos): otra vez */
    const kv = K.modelo?.escalaVehiculo || 1, v = e.velocidad || 0;
    for (const r of K.ruedas) r.malla.rotation.x -= v * dt / Math.max(0.02, r.radio * kv);
  }
  _quitarCamion() {
    const K = this._camion; if (!K) return;
    if (K.grupo.parent) K.grupo.parent.remove(K.grupo);
    if (K.modelo?.vehiculo) K.modelo.vehiculo.visible = true;
    K.modelo = null;
  }
  _colorBaliza(b, tipo) { const c = new THREE.Color(COLOR[tipo] || COLOR.meta); b.g.traverse(o => { if (o.isMesh) o.material.color.copy(c); }); b.tipo = tipo; }
  /* ---- lo común ---- */
  _ganar(n, e) {
    this.hojas += n; this.guardado.hojas = (this.guardado.hojas || 0) + n;
    this.vida?.estallido?.('papel', e.x, e.y + 1, e.z, 14);
  }
  _altura(p, y) {
    const m = this.mundo;
    if (m?.datos?.has?.(m.idSector(p[0], p[1]))) return m.superficie(p[0], p[1], 9999).h;
    return y;
  }
  /* una baliza: un aro de pie que gira y una columna de luz que se ve de lejos (sin niebla: es la guía) */
  _baliza(p, tipo, y = null, dato = null, escala = 1) {
    const col = new THREE.Color(COLOR[tipo] || COLOR.meta), g = new THREE.Group();
    const anillo = new THREE.Mesh(new THREE.TorusGeometry(3.2 * escala, 0.35 * escala, 8, 28), new THREE.MeshBasicMaterial({ color: col }));
    anillo.position.y = 3.6 * escala; g.add(anillo);
    const luz = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 90, 12, 1, true), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    luz.position.y = 45; g.add(luz);
    const h0 = this._altura(p, y ?? this.jugador?.e?.y ?? 0);
    g.position.set(p[0], Number.isFinite(h0) ? h0 : 0, -p[1]); g.name = 'arcade-' + tipo;
    this.escena?.add(g);
    const b = { g, anillo, p, tipo, dato, fijo: this.mundo?.datos?.has?.(this.mundo.idSector(p[0], p[1])) };
    this.balizas.push(b); return b;
  }
  _quitarBaliza(b) {
    this.escena?.remove(b.g); b.g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
    this.balizas = this.balizas.filter(x => x !== b);
  }
  _quitarBalizas() { for (const b of [...this.balizas]) this._quitarBaliza(b); }
  /* cada cuadro, con el tiempo del juego (dt) y el estado del jugador (e) */
  cuadro(dt, e) {
    if (!this.activo || !(dt >= 0)) return;
    /* las balizas: giran, y se asientan en el suelo cuando su sector carga */
    for (const b of this.balizas) {
      b.anillo.rotation.y += dt * 1.6;
      if (!b.fijo && this.mundo?.datos?.has?.(this.mundo.idSector(b.p[0], b.p[1]))) { b.fijo = true; b.g.position.y = this.mundo.superficie(b.p[0], b.p[1], 9999).h; }
    }
    if (this.campo) { this._cuadroCampo(dt, e); if (this.activo) this._hud(e); return; }
    if (this.congelado) {   /* la cuenta de la salida (la bajada): 3, 2, 1, ¡ya! */
      const antes = Math.ceil(this.cuenta); this.cuenta -= dt; const ahora = Math.ceil(this.cuenta);
      if (ahora !== antes) { if (ahora > 0) { this.hud.avisar(String(ahora)); this.sonido?.tocar('click'); } }
      if (this.cuenta <= 0) {
        this.congelado = false; this.velAntes = this.jugador?.extraVel || 1;
        if (this.jugador) this.jugador.extraVel = PALMAS.extraVel;
        this.hud.avisar('¡Ya! ' + this.tramoP.nombre); this.sonido?.tocar('lane');
      }
      this._hud(e); return;
    }
    this.t += dt; this.reloj -= dt;
    const aqui = [e.x, e.z];
    if (this.modo === 'prestamo') {
      if (this.reloj < 0 && !this._avisado) { this._avisado = true; this.sonido?.tocar('warn'); this.hud.avisar('⚠ Se acabó el préstamo: renueva ya o es una amonestación'); }
      else if (this.reloj < 10 && this.reloj > 9.5 && !this._diez) { this._diez = true; this.hud.avisar('⏰ Quedan 10 segundos'); }
      if (this.reloj > 10) this._diez = false;
      if (dist(aqui, this.meta.p) < PRESTAMO.radio) this._llegoPrestamo(e);
    } else if (this.modo === 'palmas') {
      const c = this.controles[this.ic], sig = this.controles[this.ic + 1];
      /* pasar el control que sigue, o el de después (si la curva lo dejó por fuera del aro, se cuentan los dos) */
      if (dist(aqui, c.p) < PALMAS.radio) this._pasoControl(e);
      else if (sig && dist(aqui, sig.p) < PALMAS.radio) { this._pasoControl(e); if (this.activo) this._pasoControl(e); }
      if (this.activo && this.reloj < PALMAS.aviso_s && !this._avisado) { this._avisado = true; this.sonido?.tocar('warn'); this._decir('palmas_aviso_tiempo'); }
      if (this.activo && this.reloj <= 0) this.terminar('tiempo');
    } else if (this.modo === 'apoyo') {
      for (const q of this.objetivos) if (!this.abiertasTurno.includes(q.id) && dist(aqui, q.p) < APOYO.radio) { this._abrir(q, e); break; }
      if (this.activo && this.reloj <= 0) this.terminar('tiempo');
    }
    if (this.activo) this._hud(e);
  }
  _hud(e) {
    const aqui = [e.x, e.z];
    let nombre, paso, objetivo, quedan = this.reloj;
    if (this.modo === 'prestamo') {
      nombre = '🚲 Préstamo · ' + (this.tramo + 1) + '/' + PRESTAMO.tramos + (this.combo > 1 ? ' · ×' + Math.min(4, this.combo) : '') + (this.strikes ? ' · ⚠' + this.strikes : '');
      paso = (this.reloj < 0 ? '⚠ ¡Tarde! ' : '') + 'Renueva en la estación ' + this.meta.nombre; objetivo = this.meta.p;
    } else if (this.modo === 'palmas') {
      const c = this.controles[this.ic];
      nombre = '⛰️ ' + this.tramoP.nombre + (this.congelado ? '' : ' · ' + reloj(this.t));
      paso = this.congelado ? 'Prepárate: ' + Math.max(1, Math.ceil(this.cuenta)) : c.meta ? 'A la meta: ' + this.tramoP.llegada : 'Control ' + (this.ic + 1) + ' de ' + (this.controles.length - 1);
      objetivo = c.p;
    } else if (this.campo) {
      const C = this.campo, T = CAMPO[this.modo], tarea = this._tareaDe(this.meta), lista = C.fallas || C.ordenes;
      const otras = lista.filter(x => x !== tarea).length, extra = (C.combo > 1 ? ' · ×' + Math.min(3, C.combo) : '') + (C.vencidas ? ' · ⚠' + C.vencidas : '');
      if (this.modo === 'tecnico') {
        nombre = '🛠 Técnico · ' + C.reparadas + '/' + T.fallas + extra;
        paso = C.rep ? 'Reparando: ' + FALLAS[C.rep.falla.tipo].nombre : tarea ? (tarea.vencida ? '⚠ Vencida · ' : '') + FALLAS[tarea.tipo].nombre + ' · ' + tarea.estacion.nombre + (otras ? ' (+' + otras + ')' : '') : 'Espera la siguiente falla';
      } else {
        nombre = '🚚 Balance · ' + C.hechas + '/' + T.ordenes + ' · 🚲 ' + C.carga + '/' + T.cap + extra;
        paso = C.cargando ? (C.cargando.tipo === 'retirar' ? 'Cargando bicis…' : 'Descargando bicis…')
          : tarea ? (tarea.vencida ? '⚠ Vencida · ' : '') + (tarea.tipo === 'retirar' ? 'Retira ' : 'Lleva ') + (tarea.n - tarea.hecho) + (tarea.tipo === 'retirar' ? ' en ' : ' a ') + tarea.estacion.nombre + (otras ? ' (+' + otras + ')' : '') : 'Espera la siguiente orden';
      }
      objetivo = this.meta?.p || aqui; quedan = tarea && !tarea.vencida ? tarea.resto : 0;
    } else {
      nombre = '🔧 Apoyo · ' + this.zona.nombre + ' · ' + this.abiertasTurno.length + '/' + this.objetivos.length;
      paso = this.meta ? 'Abre la estación ' + this.meta.nombre : 'Listo'; objetivo = this.meta?.p || aqui;
    }
    this.hud.mision({ nombre, paso, dist: dist(aqui, objetivo), flecha: flechaHacia(aqui, e.rumbo || 0, objetivo), reloj: Math.max(0, quedan) });
  }
  /* se acaba: por la meta, por el tiempo, por la suspensión o porque el jugador lo pidió. El resultado queda para principal.js */
  terminar(motivo = 'salir') {
    if (!this.activo) return null;
    const modo = this.modo, M = this.M;
    this.activo = false; this.congelado = false;
    if (this.jugador && this.velAntes != null) { this.jugador.extraVel = this.velAntes; this.velAntes = null; }
    this._quitarBalizas(); this.gps?.cancelar?.(); this.hud.mision(null);
    let r;
    if (modo === 'prestamo') {
      const P = M.prestamo, record = motivo !== 'salir' && this.hojas > P.mejor;
      P.turnos++; if (motivo === 'suspension') P.suspensiones++; if (record) P.mejor = this.hojas;
      r = { modo, motivo, hojas: this.hojas, renovadas: this.renovadas, strikes: this.strikes, record, mejor: P.mejor };
      if (motivo === 'suspension') this.sonido?.tocar('crash');
    } else if (modo === 'palmas') {
      const P = M.palmas, t = this.tramoP, llego = motivo === 'meta';
      const medalla = llego ? medallaPalmas(this.t, t.metros) : null, previo = P.mejores[t.id] || 0;
      const record = llego && (!previo || this.t < previo);
      P.bajadas++;
      if (record) P.mejores[t.id] = Math.round(this.t * 10) / 10;
      const orden = ['bronce', 'plata', 'oro'];
      if (medalla && orden.indexOf(medalla) > orden.indexOf(P.medallas[t.id])) P.medallas[t.id] = medalla;
      let bono = 0; if (llego) { bono = PALMAS.hojas * (medalla === 'oro' ? 3 : medalla === 'plata' ? 2 : 1); this._ganar(bono, this.jugador?.e || { x: 0, y: 0, z: 0 }); }
      r = { modo, motivo, tramo: t.id, nombre: t.nombre, llegada: t.llegada, t: Math.round(this.t * 10) / 10, metros: t.metros, controles: this.ic, total: this.controles.length - 1, medalla, record, mejor: P.mejores[t.id], hojas: this.hojas };
      if (!llego && motivo === 'tiempo') this.sonido?.tocar('crash');
    } else if (CAMPO[modo] && this.campo) {
      const C = this.campo, res = C.terminar(motivo), P = M[modo];
      if (res.bono) this._ganar(res.bono, this.jugador?.e || { x: 0, y: 0, z: 0 });
      const record = motivo !== 'salir' && this.hojas > P.mejor;
      if (motivo !== 'salir') {
        P.turnos++; if (res.cumplido) P.cumplidos++; if (record) P.mejor = this.hojas;
        if (modo === 'tecnico') P.reparadas += res.reparadas; else P.bicis += res.movidas;
      }
      r = { ...res, modo, motivo, hojas: this.hojas, record, mejor: P.mejor, zona: this.zonaCampo?.centro.nombre || '' };
      if (motivo === 'relevo') this.sonido?.tocar('crash');
      this._cerrarReparacion(); this._quitarCamion();
      if (this.vehAntes && this.jugador && this.jugador.id !== this.vehAntes) this.jugador.cambiarVehiculo(this.vehAntes);
      this.vehAntes = null; this.campo = null;
    } else {
      const A = M.apoyo; A.turnos++;
      const zona = this.zona, abiertas = zona.estaciones.filter(q => A.abiertas.includes(q.id)).length, completa = abiertas >= zona.estaciones.length;
      if (completa && !A.zonas.includes(zona.id)) A.zonas.push(zona.id);
      let bono = 0; if (motivo === 'completo') { bono = Math.round(Math.max(0, this.reloj)); this._ganar(bono, this.jugador?.e || { x: 0, y: 0, z: 0 }); }
      r = { modo, motivo, zona: zona.nombre, abiertasTurno: this.abiertasTurno.length, objetivos: this.objetivos.length, abiertas, total: zona.estaciones.length, completa, bono, hojas: this.hojas };
    }
    /* lo que dice Gómez al cierre va en la tarjeta del resultado (principal.js), no en un diálogo debajo de ella */
    const cierre = modo === 'prestamo' ? (motivo === 'suspension' ? 'prestamo_suspension' : motivo === 'completo' && !this.strikes && this.tramo >= PRESTAMO.tramos ? 'prestamo_victoria' : null)
      : modo === 'palmas' ? (r.medalla ? 'palmas_meta' : motivo === 'tiempo' ? 'palmas_tiempo_agotado' : null)
      : modo === 'apoyo' ? (r.completa ? 'apoyo_zona_completa' : motivo === 'completo' && r.abiertasTurno === 3 ? 'apoyo_turno_completo' : null) : null;
    r.dicho = cierre ? this._dicho(cierre) : null;
    this.resultado = r; this.alGuardar?.();
    if (motivo !== 'salir' && (r.record || r.completa || motivo === 'completo' || motivo === 'meta')) this.sonido?.tocar(r.record ? 'rank' : 'gift');
    this.alTerminar?.(r);
    return r;
  }
  estado() {
    return {
      activo: this.activo, modo: this.modo, congelado: this.congelado, t: Math.round(this.t * 10) / 10, reloj: Math.round(this.reloj * 10) / 10,
      hojas: this.hojas || 0, combo: this.combo || 0, strikes: this.strikes || 0, tramo: this.modo === 'prestamo' ? this.tramo : this.tramoP?.id || null,
      meta: this.modo === 'palmas' && this.controles ? this.controles[this.ic]?.p || null : this.meta?.p || null,
      metaNombre: this.meta?.nombre || null, control: this.ic ?? null, controles: this.controles ? this.controles.length : 0,
      objetivos: this.objetivos ? this.objetivos.map(q => q.id) : [], abiertasTurno: this.abiertasTurno ? [...this.abiertasTurno] : [],
      zona: this.zona?.id || null, balizas: this.balizas.length, estaciones: this.estaciones.length, bajada: !!this.bajada, resultado: this.resultado,
      campo: this.campo ? this.campo.estado() : null, camion: this._camion?.grupo.parent ? { bicis: this._camion.bicis } : null, vehiculo: this.jugador?.id || null,
      panelReparacion: !!this._repCaja?.isConnected
    };
  }
}
