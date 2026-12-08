/* Run City · El Metro 3D · «Buses» (Corredores troncales y Alimentadores).
   Motor de simulación pura y determinista (sin DOM ni Three.js) siguiendo la vibra de
   simulación real de `maquinista.js` (skill `run-city-simulacion`):
   - Tracción escalonada A1..A4, Neutro N, Freno de servicio F1..F4 y Emergencia EM.
   - Pendiente real del relieve del Valle de Aburrá (subir lomas exige palanca firme; bajar exige freno suave),
     con retención en loma al detenerse para no rodarse hacia atrás.
   - Velocidad máxima urbana (50 km/h en corredor troncal, 40 km/h en alimentador de barrio) con limitador de flota.
   - Bahía de paradero (12 m), precisión de detención, enclavamiento de puertas (5 s de abordaje),
     semáforos urbanos deterministas, puntualidad y comodidad del pasajero.
   Consume directamente las rutas reales de `contenido/metro/rutas-buses.json` y expone `punto()`
   (`{ x, z, y, rumbo, pendiente }`) para enchufar en la ranura `paseo` junto a `busAlimentador`. */

export const ACEL_BUS = [0, 0.45, 0.85, 1.2, 1.45];
export const FRENO_BUS = [0, 0.6, 1.2, 1.8, 2.4];
export const EMERGENCIA_BUS = 3.8;
export const RODAR_BUS = 0.12;
export const GRAVEDAD = 9.81;
export const VMAX_BUS = { corredor: 50 / 3.6, alimentador: 40 / 3.6 };
export const BAHIA_M = 12;
export const PUERTAS_BUS_S = 5;
export const CICLO_SEMAFORO = { verde: 20, amarillo: 4, rojo: 12, total: 36 };

export const nombreMuescaBus = n => (
  n > 0 ? 'A' + n : n === 0 ? 'N' : n <= -5 ? 'EM' : 'F' + (-n)
);

const acotar = (v, min, max) => Math.max(min, Math.min(max, v));

/** Aceleración neta del bus (m/s²) dada la muesca, velocidad actual y pendiente (dy/ds). */
export function acelBusDe(muesca, v, pendiente = 0) {
  const traccion = muesca > 0
    ? ACEL_BUS[Math.min(4, muesca)]
    : muesca === 0
      ? 0
      : muesca <= -5
        ? -EMERGENCIA_BUS
        : -FRENO_BUS[Math.min(4, -muesca)];
  const p = acotar(pendiente || 0, -0.15, 0.15);
  /* Hill-hold: detenido con freno o en neutro el bus no rueda hacia atrás en loma. */
  if (v <= 0 && muesca <= 0) return 0;
  const grav = -GRAVEDAD * p;
  const rod = v > 0 ? -RODAR_BUS : 0;
  const neta = traccion + grav + rod;
  /* En subida fuerte con A1..A4, el motor diésel/eléctrico siempre logra vencer la pendiente desde cero. */
  if (v <= 0 && muesca > 0) return Math.max(0.25, neta);
  return neta;
}

/** Nota de precisión al detenerse en la bahía del paradero (metros a la marca). */
export function notaParadaBus(d) {
  const abs = Math.abs(d);
  if (abs <= 0.8) return [100, '¡Clavado en la bahía!'];
  if (abs <= 2.5) return [82, 'Muy buena'];
  if (abs <= 6) return [60, 'Buena'];
  if (abs <= BAHIA_M) return [30, 'Lejos del paradero'];
  return [0, 'Paradero sin servicio'];
}

/** Tiempo de referencia realista (segundos) para un tramo urbano de `largo` metros. */
export function tiempoReferenciaBus(largo, vmax, { semaforos = 0, factorPlazo = 1 } = {}) {
  const v = vmax * 0.82;
  const a = 0.95;
  const d = (v * v) / a;
  const marcha = largo >= d ? (2 * v) / a + (largo - d) / v : 2 * Math.sqrt(Math.max(0, largo) / a);
  const esperaSemaforo = semaforos * 7;
  return (marcha + esperaSemaforo + 18) * Math.max(0.5, factorPlazo);
}

/** Interpola posición [x, z, y], rumbo (rad, 0 = norte) y pendiente (dy/ds) a `metros` sobre una ruta. */
export function muestrearRuta(puntos, metros) {
  if (!Array.isArray(puntos) || !puntos.length) return null;
  if (puntos.length === 1 || metros <= puntos[0][3]) {
    const a = puntos[0], b = puntos[Math.min(1, puntos.length - 1)];
    const ds = Math.max(1e-6, Math.hypot(b[0] - a[0], b[1] - a[1]));
    const dy = (a[2] != null && b[2] != null) ? (b[2] - a[2]) : 0;
    return { x: a[0], z: a[1], y: a[2] ?? 0, rumbo: Math.atan2(b[0] - a[0], b[1] - a[1]), pendiente: acotar(dy / ds, -0.15, 0.15) };
  }
  const ult = puntos[puntos.length - 1];
  if (metros >= ult[3]) {
    const a = puntos[puntos.length - 2], b = ult;
    const ds = Math.max(1e-6, Math.hypot(b[0] - a[0], b[1] - a[1]));
    const dy = (a[2] != null && b[2] != null) ? (b[2] - a[2]) : 0;
    return { x: b[0], z: b[1], y: b[2] ?? 0, rumbo: Math.atan2(b[0] - a[0], b[1] - a[1]), pendiente: acotar(dy / ds, -0.15, 0.15) };
  }
  /* Búsqueda binaria sobre metros acumulados (monótonos). */
  let lo = 0, hi = puntos.length - 1;
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (puntos[mid][3] <= metros) lo = mid;
    else hi = mid;
  }
  const a = puntos[lo], b = puntos[hi];
  const dm = Math.max(1e-6, b[3] - a[3]);
  const t = acotar((metros - a[3]) / dm, 0, 1);
  const dx = b[0] - a[0], dz = b[1] - a[1];
  const ds = Math.max(1e-6, Math.hypot(dx, dz));
  const ya = a[2] ?? 0, yb = b[2] ?? ya;
  return {
    x: a[0] + dx * t,
    z: a[1] + dz * t,
    y: ya + (yb - ya) * t,
    rumbo: Math.atan2(dx, dz),
    pendiente: acotar((yb - ya) / ds, -0.15, 0.15)
  };
}

/** Estado de un semáforo determinista en el instante `t` (segundos). */
export function estadoSemaforo(t, fase_s = 0) {
  const c = ((t + fase_s) % CICLO_SEMAFORO.total + CICLO_SEMAFORO.total) % CICLO_SEMAFORO.total;
  if (c < CICLO_SEMAFORO.verde) return { luz: 'verde', cambiaEn_s: Math.ceil(CICLO_SEMAFORO.verde - c) };
  if (c < CICLO_SEMAFORO.verde + CICLO_SEMAFORO.amarillo) {
    return { luz: 'amarillo', cambiaEn_s: Math.ceil(CICLO_SEMAFORO.verde + CICLO_SEMAFORO.amarillo - c) };
  }
  return { luz: 'rojo', cambiaEn_s: Math.ceil(CICLO_SEMAFORO.total - c) };
}

function construirSemaforos(ruta) {
  const lista = [];
  const paradas = ruta.paradas || [];
  let idx = 0;
  for (let i = 1; i < paradas.length; i++) {
    const m0 = paradas[i - 1].metros;
    const m1 = paradas[i].metros;
    const largo = m1 - m0;
    if (largo >= 450) {
      const m = Math.round(m0 + largo * 0.48);
      lista.push({ id: `sem_${idx}`, tramo: i, metros: m, fase_s: (idx * 11 + 5) % CICLO_SEMAFORO.total, cruzado: false, respetado: false });
      idx++;
    }
    if (largo >= 1600) {
      const m = Math.round(m0 + largo * 0.78);
      lista.push({ id: `sem_${idx}`, tramo: i, metros: m, fase_s: (idx * 13 + 17) % CICLO_SEMAFORO.total, cruzado: false, respetado: false });
      idx++;
    }
  }
  return lista;
}

function pasajerosEnParada(parada, indiceParada, semilla) {
  const base = parada.demanda === 'alta' ? 14 : parada.demanda === 'media' ? 9 : 5;
  const varSuben = ((semilla * 17 + indiceParada * 23) % 9);
  const suben = base + varSuben;
  const bajan = indiceParada <= 1 ? Math.floor(suben * 0.35) : Math.max(2, Math.floor((base + ((semilla * 11 + indiceParada * 7) % 7)) * 0.7));
  return { suben, bajan };
}

export class ConducirBus {
  constructor({ hud = null, sonido = null, semilla = 101 } = {}) {
    this.hud = hud;
    this.sonido = sonido;
    this.semilla = semilla;
    this.activo = false;
    this.terminado = false;
    this.pausado = false;
    this.llegando = false;
    this.ruta = null;
    this.resultado = null;
    this.alTerminar = null;
    this.textoAccion = null;
    this.muesca = 0;
    this.v = 0;
    this.recorrido = 0;
    this.tiempo_s = 0;
    this.puertas = 'cerradas';
    this.tPuertas = 0;
    this.comodidad = 100;
    this.pasajerosAbordo = 10;
    this.pasajerosTotales = 10;
    this.infracciones = 0;
    this.semaforosRespetados = 0;
    this.paradas = [];
    this.semaforos = [];
    this.k = 1;
    this.tTramo = 0;
    this.tRef = 0;
    this.factorPlazo = 1;
    this.conSemaforos = true;
    this._servida = false;
    this._excesoActivo = false;
    this._ultimoAviso = '';
    this._puntoActual = { x: 0, z: 0, y: 0, rumbo: 0, pendiente: 0 };
  }

  /** Inicia un turno real sobre una ruta de `contenido/metro/rutas-buses.json`. */
  iniciar(ruta, { factorPlazo = 1, conSemaforos = true } = {}) {
    if (!ruta?.paradas || ruta.paradas.length < 2 || !ruta.puntos?.length) return false;
    this.ruta = ruta;
    this.activo = true;
    this.terminado = false;
    this.pausado = false;
    this.llegando = false;
    this.resultado = null;
    this.factorPlazo = Math.max(0.5, factorPlazo);
    this.conSemaforos = !!conSemaforos;
    this.vmax = (ruta.vmax_kmh ? ruta.vmax_kmh / 3.6 : VMAX_BUS[ruta.tipo] || VMAX_BUS.alimentador);
    this.muesca = 0;
    this.v = 0;
    this.recorrido = ruta.paradas[0].metros || 0;
    this.tiempo_s = 0;
    this.puertas = 'cerradas';
    this.tPuertas = 0;
    this.comodidad = 100;
    this.pasajerosAbordo = ruta.tipo === 'corredor' ? 24 : 12;
    this.pasajerosTotales = this.pasajerosAbordo;
    this.infracciones = 0;
    this.semaforosRespetados = 0;
    this.paradas = [];
    this.semaforos = this.conSemaforos ? construirSemaforos(ruta) : [];
    this.k = 1;
    this._servida = false;
    this._excesoActivo = false;
    this._iniciarTramo(1);
    this._puntoActual = muestrearRuta(this.ruta.puntos, this.recorrido);
    this._avisar(`🚌 ${ruta.nombre} · sube la palanca (A1–A4) para salir hacia ${ruta.paradas[1].nombre}`);
    return true;
  }

  _iniciarTramo(k) {
    this.k = k;
    this.tTramo = 0;
    this._servida = false;
    const largo = Math.max(50, this.ruta.paradas[k].metros - this.ruta.paradas[k - 1].metros);
    const semsTramo = this.semaforos.filter(s => s.tramo === k).length;
    this.tRef = tiempoReferenciaBus(largo, this.vmax, { semaforos: semsTramo, factorPlazo: this.factorPlazo });
  }

  _avisar(texto) {
    this._ultimoAviso = texto;
    this.hud?.avisar?.(texto);
  }

  fijarPausa(si) {
    this.pausado = !!si;
  }

  get paradaObjetivo() {
    return this.ruta?.paradas?.[this.k] || null;
  }

  get faltaParada_m() {
    const p = this.paradaObjetivo;
    return p ? p.metros - this.recorrido : 0;
  }

  get enBahia() {
    return this.v === 0 && Math.abs(this.faltaParada_m) <= BAHIA_M;
  }

  /** Cambia la palanca de mando en `delta` muescas (+1 o -1). */
  mover(delta) {
    if (!this.activo || this.pausado || this.terminado) return false;
    if (delta > 0 && this.puertas !== 'cerradas') {
      this._avisar('🚪 Puertas abiertas: ciérralas primero antes de arrancar');
      return false;
    }
    const antes = this.muesca;
    const base = this.muesca <= -5 ? -4 : this.muesca;
    this.muesca = acotar(base + delta, -4, 4);
    if (Math.abs(this.muesca - antes) > 2) {
      this.comodidad = Math.max(0, this.comodidad - 6);
    }
    this.sonido?.tocar?.('click');
    return true;
  }

  /** Freno de emergencia inmediato (EM). */
  emergencia() {
    if (!this.activo || this.pausado || this.terminado || this.muesca <= -5) return false;
    this.muesca = -5;
    this.comodidad = Math.max(0, this.comodidad - 22);
    this._avisar('⛔ Freno de emergencia del bus');
    this.sonido?.tocar?.('warn');
    return true;
  }

  /** Botón de acción: abrir puertas detenido en bahía o cerrarlas tras el abordaje. */
  accion() {
    if (!this.activo || this.pausado || this.terminado) return false;
    if (this.puertas === 'cerradas' && this.enBahia && !this._servida) {
      this._abrirPuertas();
      return true;
    }
    if (this.puertas === 'abiertas' && this.tPuertas >= PUERTAS_BUS_S - 1e-6) {
      this.puertas = 'cerradas';
      this.tPuertas = 0;
      this.textoAccion = null;
      this.sonido?.tocar?.('click');
      this._siguienteTramo();
      return true;
    }
    return false;
  }

  _abrirPuertas() {
    const parada = this.paradaObjetivo;
    const d = Math.abs(this.faltaParada_m);
    const [nota, etiqueta] = notaParadaBus(d);
    const atraso = Math.round(this.tTramo + 18 - this.tRef);
    const { suben, bajan } = pasajerosEnParada(parada, this.k, this.semilla);
    const cap = this.ruta.tipo === 'corredor' ? 95 : 42;
    const bajanReal = Math.min(this.pasajerosAbordo, bajan);
    const subenReal = Math.min(cap - (this.pasajerosAbordo - bajanReal), suben);
    this.pasajerosAbordo = this.pasajerosAbordo - bajanReal + subenReal;
    this.pasajerosTotales += subenReal;
    this.paradas.push({
      id: parada.id,
      paradero: parada.nombre,
      distancia_m: Math.round(d * 10) / 10,
      nota,
      etiqueta,
      atraso_s: atraso,
      suben: subenReal,
      bajan: bajanReal
    });
    this.puertas = 'abiertas';
    this.tPuertas = 0;
    this._servida = true;
    this.muesca = Math.min(0, this.muesca);
    this.sonido?.tocar?.(nota >= 80 ? 'gift' : 'coin');
    this._avisar(`🚪 ${parada.nombre} · ${etiqueta} (${d.toFixed(1)} m) · suben ${subenReal}, bajan ${bajanReal}`);
  }

  _siguienteTramo() {
    if (this.k + 1 >= this.ruta.paradas.length) {
      this._cerrarTurno();
      return;
    }
    this._iniciarTramo(this.k + 1);
    const prox = this.paradaObjetivo;
    const falta = Math.round(prox.metros - this.recorrido);
    this._avisar(`🚌 Próximo paradero: ${prox.nombre} · a ${falta} m`);
  }

  _proximoSemaforo() {
    for (const s of this.semaforos) {
      if (s.cruzado) continue;
      if (s.metros >= this.recorrido - 1) {
        const est = estadoSemaforo(this.tiempo_s, s.fase_s);
        return { id: s.id, metros: s.metros, distancia_m: Math.max(0, Math.round(s.metros - this.recorrido)), ...est };
      }
    }
    return null;
  }

  /** Avanza la simulación `dt` segundos (no hace nada si está pausado o inactivo). */
  paso(dt) {
    if (!this.activo || this.pausado || this.terminado || !(dt > 0)) return;
    const pasoDt = Math.min(dt, 0.25);
    this.tiempo_s += pasoDt;

    if (this.puertas === 'abiertas') {
      this.tPuertas += pasoDt;
      this.v = 0;
      this.textoAccion = this.tPuertas >= PUERTAS_BUS_S - 1e-6 ? '🚪 Cerrar puertas y salir' : '⏳ Abordando pasajeros…';
      return;
    }

    this.tTramo += pasoDt;
    const pt = muestrearRuta(this.ruta.puntos, this.recorrido);
    this._puntoActual = pt;
    const a = acelBusDe(this.muesca, this.v, pt.pendiente);
    const vAntes = this.v;
    this.v = Math.max(0, this.v + a * pasoDt);
    /* Si frenó hasta detenerse, mantener v = 0 exacto. */
    if (this.muesca < 0 && vAntes > 0 && this.v < 0.05) this.v = 0;

    /* Control de velocidad urbana (limitador de flota) */
    const excesoLeve = this.vmax + 4 / 3.6;
    const excesoFuerte = this.vmax + 8 / 3.6;
    if (this.v > excesoFuerte) {
      this.muesca = -3;
      this.comodidad = Math.max(0, this.comodidad - 12);
      this._excesoActivo = true;
      this._avisar(`⚠️ Limitador: más de ${Math.round(this.vmax * 3.6)} km/h, frenado automático`);
      this.sonido?.tocar?.('warn');
    } else if (this.v > excesoLeve) {
      if (!this._excesoActivo) {
        this._excesoActivo = true;
        this.comodidad = Math.max(0, this.comodidad - 8);
        this._avisar(`⚠️ Límite urbano de ${Math.round(this.vmax * 3.6)} km/h`);
      }
    } else if (this.v <= this.vmax) {
      this._excesoActivo = false;
    }

    const rAntes = this.recorrido;
    this.recorrido = Math.min(this.ruta.metros + BAHIA_M + 5, this.recorrido + this.v * pasoDt);
    this._puntoActual = muestrearRuta(this.ruta.puntos, Math.min(this.recorrido, this.ruta.metros));

    /* Evaluar cruces semaforizados */
    for (const s of this.semaforos) {
      if (s.cruzado) continue;
      const est = estadoSemaforo(this.tiempo_s, s.fase_s);
      if (rAntes < s.metros && this.recorrido >= s.metros) {
        s.cruzado = true;
        if (est.luz === 'rojo' && this.v > 0.5) {
          this.infracciones++;
          this.comodidad = Math.max(0, this.comodidad - 15);
          this._avisar('🚦 Semáforo en rojo: en el corredor rojo es rojo');
          this.sonido?.tocar?.('crash');
        }
      } else if (!s.respetado && est.luz === 'rojo' && this.v === 0 && s.metros - this.recorrido <= 18 && s.metros - this.recorrido >= 0) {
        s.respetado = true;
        this.semaforosRespetados++;
        this._avisar('🚦 Detenido ante luz roja · esperando el verde');
      }
    }

    /* Verificar si el bus se pasó del paradero */
    const falta = this.faltaParada_m;
    if (falta < -BAHIA_M && !this._servida) {
      const parada = this.paradaObjetivo;
      this.paradas.push({
        id: parada.id,
        paradero: parada.nombre,
        distancia_m: Math.round(-falta * 10) / 10,
        nota: 0,
        etiqueta: 'Paradero sin servicio',
        atraso_s: Math.round(this.tTramo + 18 - this.tRef),
        suben: 0,
        bajan: 0
      });
      this._servida = true;
      this._avisar(`❌ Te pasaste ${parada.nombre}: quedó sin servicio`);
      this.sonido?.tocar?.('warn');
      this._siguienteTramo();
    }

    this.textoAccion = this.enBahia && !this._servida ? '🚪 Abrir puertas' : null;
  }

  _cerrarTurno() {
    this.terminado = true;
    this.activo = false;
    this.textoAccion = null;
    const n = this.paradas.length || 1;
    const precision = Math.round(this.paradas.reduce((s, p) => s + p.nota, 0) / n);
    const puntualidad = Math.round(
      this.paradas.reduce((s, p) => s + Math.max(0, 100 - 3.5 * Math.max(0, Math.abs(p.atraso_s) - 6)), 0) / n
    );
    const comodidad = Math.round(this.comodidad);
    const seguridad = Math.max(0, 100 - this.infracciones * 20);
    const total = Math.round((precision + puntualidad + comodidad + seguridad) / 4);
    const servidas = this.paradas.filter(p => p.nota > 0).length;
    const creditos = Math.max(0, Math.round((total / 10) * Math.max(1, servidas)));
    this.resultado = {
      rutaId: this.ruta.id,
      codigo: this.ruta.codigo,
      rutaNombre: this.ruta.nombre,
      tipo: this.ruta.tipo,
      paradas: this.paradas,
      servidas,
      totalParadas: this.ruta.paradas.length - 1,
      pasajeros: this.pasajerosTotales,
      infracciones: this.infracciones,
      semaforosRespetados: this.semaforosRespetados,
      precision,
      puntualidad,
      comodidad,
      seguridad,
      total,
      creditos,
      duracion_s: Math.round(this.tiempo_s)
    };
    this.sonido?.tocar?.(total >= 75 ? 'rank' : 'deliver');
    this.alTerminar?.(this.resultado);
  }

  terminar() {
    if (!this.activo) return;
    this._cerrarTurno();
  }

  /** Punto actual sobre la calle real (compatible con la ranura `paseo` de `principal.js`). */
  punto() {
    return { ...this._puntoActual };
  }

  /** Fotografía completa del tablero del conductor para HUD / pruebas. */
  vista() {
    const p = this.paradaObjetivo;
    return {
      activo: this.activo,
      terminado: this.terminado,
      pausado: this.pausado,
      rutaId: this.ruta?.id || null,
      codigo: this.ruta?.codigo || '',
      rutaNombre: this.ruta?.nombre || '',
      tipo: this.ruta?.tipo || '',
      velocidad_kmh: Math.round(this.v * 3.6),
      vmax_kmh: Math.round((this.vmax || 0) * 3.6),
      muesca: nombreMuescaBus(this.muesca),
      muescaNum: this.muesca,
      puertas: this.puertas,
      tPuertas: Math.round(this.tPuertas * 10) / 10,
      enBahia: this.enBahia,
      paraderoActual: p?.nombre || '',
      transbordo: p?.transbordo || null,
      falta_m: Math.round(this.faltaParada_m * 10) / 10,
      quedanHorario_s: Math.round(this.tRef - 18 - this.tTramo),
      pendiente_pct: Math.round((this._puntoActual?.pendiente || 0) * 1000) / 10,
      proximoSemaforo: this._proximoSemaforo(),
      comodidad: Math.round(this.comodidad),
      pasajerosAbordo: this.pasajerosAbordo,
      infracciones: this.infracciones,
      paradasCompletadas: this.paradas.length,
      totalParadas: this.ruta ? this.ruta.paradas.length - 1 : 0,
      textoAccion: this.textoAccion,
      aviso: this._ultimoAviso,
      punto: this.punto()
    };
  }

  estado() {
    if (!this.activo) return { activo: false, resultado: this.resultado };
    return this.vista();
  }

  resumen() {
    return this.resultado;
  }
}
