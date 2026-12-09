/* Run City · EnCicla 3D · la Sala de Control («Monitoreo»), 7‑dic. El pedido del autor: que estén todos los modos del EnCicla
   original en su edición 3D, sin cambiar lo que son. En el original (BicicletasUno 3.11.1, 50-modes.js, ModeMonitoreo) era la
   estrategia desde la sala: mandar camiones para que ninguna estación quede vacía ni llena. Aquí es lo mismo, sobre el panel 2D de
   Gemini (comun/ui/monitoreo-encicla.js), que también trae las fallas (el técnico) y las estaciones cerradas (la apertura).
   - El turno va de las 5:30 a. m. a las 10 p. m. del reloj del juego, en unos 4 minutos (el doble con «Sin prisa»).
   - Son 16 estaciones de verdad del valle, 4 por zona (Centro, Sur / Poblado, Occidente y Norte), escogidas de las 130 que hay.
   - La gente sale y llega como en el original (StationSim, 30-ride.js): cada estación es de vivienda, de trabajo, de
     universidad o mixta; el pico de la mañana es a las 7:30 (de los barrios al trabajo) y el de la tarde a las 6 p. m. (de vuelta).
     Quien llega a una estación llena busca la más cercana con anclaje libre.
   - Lo que hace el jugador:
     - «Llevar» o «Retirar» bicis: un camión de balance va a la bodega si le faltan, y deja la estación a la mitad;
     - «Enviar técnico» a una estación con falla (no presta ni recibe bicis mientras tanto);
     - «Abrir estación» en las que no abrieron solas a las 5:30.
   - El nivel de servicio es el del original: la parte del turno en que las estaciones no estuvieron vacías, llenas, cerradas ni
     dañadas. La meta es el 75 %.
   - Las novedades del día (contenido/encicla/novedades.json, de Gemini) cambian la demanda: la lluvia la baja, el día sin carro
     la sube, el partido llena el Occidente por la noche…
   Todo es puro (sin DOM ni Three.js) y con su propio azar con semilla, para probarlo en Node. */

export const SALA = {
  inicio: 330, cierre: 1320,          // 5:30 a. m. y 10:00 p. m., en minutos del día
  real_s: 240,                        // lo que dura el turno de verdad, en segundos
  porZona: 4,
  camiones: 2, capCamion: 20, tecnicos: 2, bodega: 60,
  vCamion: 420, vTecnico: 500, vApoyo: 330,   // metros por minuto del juego (25, 30 y 20 km/h)
  cargarMin: 6, repararMin: 15, abrirMin: 4,
  fallaPorMin: 3.5e-4, cerradas: 3,
  demanda: 0.09,                      // salidas por minuto de una estación, antes de su curva (el original usa 0,045; con 0,09 y
                                      // 990 minutos en 4 de verdad, quien atiende cada 8 s pasa la meta y quien atiende cada 20 s no)
  umbral: 0.15,                       // por debajo del 15 % está «vacía» y por encima del 85 %, «llena»
  objetivo: 75
};

export const ZONAS_SALA = { centro: 'Centro', sur: 'Sur / Poblado', occidente: 'Occidente', norte: 'Norte' };
const NORTE = new Set(['Bello', 'Copacabana', 'Girardota', 'Barbosa']);
const SUR = new Set(['Envigado', 'Itagüí', 'Sabaneta', 'La Estrella', 'Caldas']);
export const BERRIO = [14627.8, 26012];
/* la línea A del Metro va por el río: sus estaciones, de norte a sur ([x, z] del valle), separan el Occidente de El Poblado */
const LINEA_A = [[17276, 35746], [16158, 34955], [15987, 33274], [15615, 31560], [14955, 30466], [14409, 29013], [14814, 28132],
  [15092, 27470], [14812, 26739], [14540, 25958], [14403, 25661], [14221, 25162], [14036, 24711], [13788, 23808], [13514, 21841],
  [13080, 19727], [12656, 18935], [11349, 17652], [10344, 16287], [9208, 15724], [8223, 15248]];
export function rioX(z) {
  if (z >= LINEA_A[0][1]) return LINEA_A[0][0];
  for (let i = 1; i < LINEA_A.length; i++) {
    const [x0, z0] = LINEA_A[i - 1], [x1, z1] = LINEA_A[i];
    if (z >= z1) return x0 + (x1 - x0) * (z0 - z) / (z0 - z1);
  }
  return LINEA_A[LINEA_A.length - 1][0];
}
export function zonaSala(e) {
  if (NORTE.has(e.municipio)) return 'norte';
  if (SUR.has(e.municipio)) return 'sur';
  const [x, z] = e.p;
  if (Math.hypot(x - BERRIO[0], z - BERRIO[1]) < 1800) return 'centro';
  if (z > BERRIO[1] + 1200) return 'norte';
  return x < rioX(z) ? 'occidente' : 'sur';
}

/* el azar con semilla (mulberry32): el mismo turno con la misma semilla */
export function azarCon(semilla) {
  let a = semilla >>> 0;
  return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const gauss = (m, c, s) => Math.exp(-((m - c) ** 2) / (2 * s * s));
/* cuánta gente sale de una estación y cuánta quiere llegar, según su clase y la hora (StationSim del original, igual) */
export const salidas = (k, m) => { const a = gauss(m, 450, 60), e = gauss(m, 1080, 70); return k === 'res' ? .25 + 1.6 * a + .5 * e : k === 'work' ? .25 + .4 * a + 1.6 * e : k === 'uni' ? .3 + .6 * a + 1.0 * e + .5 * gauss(m, 780, 90) : .5 + .7 * a + .7 * e; };
export const llegadas = (k, m) => { const a = gauss(m, 450, 60), e = gauss(m, 1080, 70); return k === 'res' ? .3 + .3 * a + 1.5 * e : k === 'work' ? .3 + 1.6 * a + .3 * e : k === 'uni' ? .3 + 1.4 * a + .5 * e : .7; };
export const hhmm = m => { const h = Math.floor(m / 60) % 24, n = Math.floor(m % 60); return String(h).padStart(2, '0') + ':' + String(n).padStart(2, '0'); };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const CLASE = { uni: 3, work: 2, mix: 1, res: 0 };

/** Escoge las 16 estaciones del turno: 4 por zona, mezclando clases (la de universidad y la de trabajo primero, después
    vivienda), con la semilla del turno para que cada turno sea otro. `estaciones`: [{ id, nombre, p, municipio, demanda, tipo }]. */
export function escogerEstaciones(estaciones, azar, porZona = SALA.porZona) {
  const por = { centro: [], sur: [], occidente: [], norte: [] };
  for (const e of estaciones) por[zonaSala(e)]?.push(e);
  const elegidas = [];
  for (const z of Object.keys(por)) {
    const L = por[z].map(e => ({ e, r: azar() })).sort((a, b) => a.r - b.r).map(x => x.e);
    /* una de vivienda y otra de trabajo o universidad, si las hay, para que haya pico en los dos sentidos; lo demás, al azar */
    const res = L.find(e => (e.demanda || 'mix') === 'res'), att = L.find(e => CLASE[e.demanda] >= 2);
    const zona = [res, att].filter(Boolean);
    for (const e of L) { if (zona.length >= porZona) break; if (!zona.includes(e)) zona.push(e); }
    elegidas.push(...zona.map(e => ({ ...e, zona: z })));
  }
  /* si una zona tenía menos de 4, se completa con las que falten de cualquier parte */
  const total = porZona * 4;
  for (const e of estaciones) { if (elegidas.length >= total) break; if (!elegidas.some(q => q.id === e.id)) elegidas.push({ ...e, zona: zonaSala(e) }); }
  return elegidas.slice(0, total);
}

/** Lo que cambia cada novedad del día (contenido/encicla/novedades.json): un multiplicador de la demanda por hora y zona */
export function efectoNovedad(id) {
  switch (id) {
    case 'lluvia': return { texto: 'sale menos gente a pedalear', demanda: () => 0.65 };
    case 'dia_sin_carro': return { texto: 'mucha más gente en bici todo el día', demanda: () => 1.45 };
    case 'pico_y_placa': return { texto: 'más viajes al Centro y a los trabajos en las horas pico', demanda: (m, z, k) => (k === 'work' || z === 'centro') && (gauss(m, 450, 70) > 0.3 || gauss(m, 1080, 80) > 0.3) ? 1.3 : 1 };
    case 'partido_atanasio': return { texto: 'el Occidente se llena antes del partido y se vacía al final', demanda: (m, z) => z === 'occidente' && m >= 1050 && m <= 1290 ? 1.9 : 1, atrae: (m, z) => z === 'occidente' && m >= 1020 && m <= 1140 ? 2.2 : 1 };
    case 'feria_flores': return { texto: 'el Centro se llena en la tarde', demanda: (m, z) => z === 'centro' && m >= 720 ? 1.35 : 1.1, atrae: (m, z) => z === 'centro' && m >= 600 && m <= 1020 ? 1.6 : 1 };
    case 'ciclovia': return { texto: 'paseos en la mañana desde los barrios', demanda: (m, z, k) => m >= 420 && m <= 780 && k !== 'work' ? 1.4 : 1 };
    case 'alumbrados': return { texto: 'la noche llena el Centro', demanda: (m) => m >= 1080 ? 1.35 : 1, atrae: (m, z) => z === 'centro' && m >= 1080 ? 1.8 : 1 };
    default: return {};
  }
}

export class SalaControl {
  /**
   * @param estaciones las del valle (de 126), con { id, nombre, p, municipio, demanda, tipo }
   * @param opciones { semilla, real_s (lo que dura el turno de verdad), novedad: { id, nombre, aviso, que_cambia } | null }
   */
  constructor(estaciones, { semilla = 1, real_s = SALA.real_s, novedad = null } = {}) {
    this.azar = azarCon(semilla); this.semilla = semilla;
    const elegidas = escogerEstaciones(estaciones, this.azar);
    if (elegidas.length < 4) throw new Error('La Sala de Control necesita estaciones del valle');
    this.st = elegidas.map((e, i) => {
      const cap = (e.tipo === 'automatica' ? 20 : 14) + 2 * Math.floor(this.azar() * 2);
      return { i, id: e.id, nombre: e.nombre, zona: e.zona, kind: e.demanda || 'mix', p: e.p, cap, bicis: Math.round(cap * (0.35 + 0.35 * this.azar())),
        abierta: true, falla: false, malT: 0, vacioT: 0, llenoT: 0, sinBici: 0, sinAnclaje: 0, tarea: null, _aviso: '' };
    });
    /* las que no abrieron solas: de las automáticas, si las hay */
    const auto = this.st.filter((s, i) => elegidas[i].tipo === 'automatica').map(s => [s, this.azar()]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
    for (const s of (auto.length >= SALA.cerradas ? auto : this.st).slice(0, SALA.cerradas)) s.abierta = false;
    /* la bodega: en el centro de las 16 (como en el original, junto a la sala) */
    const c = this.st.reduce((a, s) => [a[0] + s.p[0] / this.st.length, a[1] + s.p[1] / this.st.length], [0, 0]);
    this.base = c;
    this.camiones = Array.from({ length: SALA.camiones }, (_, k) => ({ id: k + 1, p: [...c], carga: 0, tarea: null }));
    this.tecnicos = Array.from({ length: SALA.tecnicos }, (_, k) => ({ id: k + 1, p: [...c], tarea: null }));
    this.bodega = SALA.bodega;
    this.viajes = []; this.hechos = 0;
    this.reloj = SALA.inicio; this.tasa = (SALA.cierre - SALA.inicio) / real_s;
    this.pausado = false; this.terminado = false; this.motivo = null;
    this.hojas = 0; this.movidas = 0; this.reparadas = 0; this.abiertas = 0; this.ordenes = 0;
    this.novedad = novedad; this.efecto = efectoNovedad(novedad?.id);
    this.mensaje = `Son las 5:30 y el sistema abre. Hay ${this.st.filter(s => !s.abierta).length} estaciones cerradas (■): ábrelas primero. Después vigila las que se vacían (▼) en el pico de la mañana.`;
    this._avisos = new Set();
  }

  /* ---- lo que ve el panel ---- */
  estadoDe(s) {
    if (!s.abierta) return 'cerrada';
    if (s.falla) return 'falla';
    if (s.bicis <= Math.floor(s.cap * SALA.umbral)) return 'vacia';
    if (s.bicis >= Math.ceil(s.cap * (1 - SALA.umbral))) return 'llena';
    return 'ok';
  }
  libres(lista) { return lista.filter(q => !q.tarea).length; }
  servicio() {
    const T = Math.max(1, this.reloj - SALA.inicio) * this.st.length;
    let mal = 0; for (const s of this.st) mal += s.malT;
    return Math.max(0, Math.min(1, 1 - mal / T));
  }
  vista() {
    return {
      hora: hhmm(this.reloj), novedad: this.novedad ? `${this.novedad.icono ? this.novedad.icono + ' ' : ''}${this.novedad.nombre}${this.efecto.texto ? ': ' + this.efecto.texto : ''}` : 'Día normal en el valle',
      hojas: Math.round(this.hojas), pausado: this.pausado,
      camionesLibres: this.libres(this.camiones), tecnicosLibres: this.libres(this.tecnicos),
      mensajeGomez: this.mensaje,
      estaciones: this.st.map(s => ({ id: s.id, nombre: s.nombre, zona: s.zona, zonaNombre: ZONAS_SALA[s.zona], bicis: s.bicis, capacidad: s.cap, estado: this.estadoDe(s), enCamino: s.tarea ? s.tarea.texto : '' }))
    };
  }

  /* ---- las órdenes del jugador (el contrato del panel de Gemini) ---- */
  accion(ev) {
    if (this.terminado) return false;
    const s = this.st.find(q => q.id === ev.estacionId);
    if (ev.tipo === 'pausar') { this.pausado = !this.pausado; return true; }
    if (!s || s.tarea) return false;
    const est = this.estadoDe(s);
    if (ev.tipo === 'despachar_balance' && (est === 'vacia' || est === 'llena')) return this._balance(s, est === 'vacia' ? 'llevar' : 'recoger');
    if (ev.tipo === 'enviar_tecnico' && est === 'falla') return this._tecnico(s);
    if (ev.tipo === 'abrir_estacion' && est === 'cerrada') return this._abrir(s);
    return false;
  }
  _mejor(lista, p) { let m = null, d = Infinity; for (const q of lista) { if (q.tarea) continue; const k = dist(q.p, p); if (k < d) { d = k; m = q; } } return m; }
  _balance(s, tipo) {
    const c = this._mejor(this.camiones, s.p); if (!c) return false;
    const mitad = Math.round(s.cap / 2), n = Math.max(2, Math.abs(mitad - s.bicis));
    const pasos = [];
    let p = c.p, t = this.reloj;
    /* si le faltan bicis para llevar, o no le caben las que va a retirar, pasa primero por la bodega */
    if ((tipo === 'llevar' && c.carga < n) || (tipo === 'recoger' && c.carga + n > SALA.capCamion)) { t += dist(p, this.base) / SALA.vCamion; pasos.push({ hasta: t, que: tipo === 'llevar' ? 'bodega' : 'descargar', n }); t += SALA.cargarMin; p = this.base; }
    t += dist(p, s.p) / SALA.vCamion; pasos.push({ hasta: t, que: tipo, n }); t += SALA.cargarMin; pasos.push({ hasta: t, que: 'listo' });
    c.tarea = { s, tipo, pasos }; s.tarea = { quien: c, texto: `🚚 Camión ${c.id} ${tipo === 'llevar' ? 'lleva' : 'retira'} ${n} · llega ${hhmm(pasos[pasos.length - 2].hasta)}` };
    this.ordenes++; this.mensaje = `🚚 El camión ${c.id} va a ${s.nombre} a ${tipo === 'llevar' ? 'llevar' : 'retirar'} ${n} bicis.`;
    return true;
  }
  _tecnico(s) {
    const q = this._mejor(this.tecnicos, s.p); if (!q) return false;
    const llega = this.reloj + dist(q.p, s.p) / SALA.vTecnico;
    q.tarea = { s, pasos: [{ hasta: llega, que: 'llega' }, { hasta: llega + SALA.repararMin, que: 'reparada' }] };
    s.tarea = { quien: q, texto: `🔧 Técnico ${q.id} en camino · llega ${hhmm(llega)}` };
    this.ordenes++; this.mensaje = `🔧 El técnico ${q.id} sale para ${s.nombre}.`;
    return true;
  }
  _abrir(s) {
    const llega = this.reloj + dist(this.base, s.p) / SALA.vApoyo + SALA.abrirMin;
    s.tarea = { quien: null, apoyo: true, hasta: llega, texto: `🔑 Apoyo en camino · abre ${hhmm(llega)}` };
    this.ordenes++; this.mensaje = `🔑 El equipo de Apoyo sale en bici a abrir ${s.nombre}.`;
    return true;
  }

  /* ---- el paso del tiempo: dt en segundos de verdad ---- */
  paso(dt) {
    if (this.pausado || this.terminado || !(dt > 0)) return;
    let dm = dt * this.tasa;
    /* en pasos de un minuto como mucho, para que nadie se salte una llegada */
    while (dm > 0 && !this.terminado) { const d = Math.min(1, dm); this._minuto(d); dm -= d; }
  }
  escalar(k) { this.tasa /= k; }   /* «Sin prisa» encendido o apagado a mitad del turno */
  _minuto(dm) {
    const m = this.reloj, E = this.efecto, N = this.st.length;
    for (const s of this.st) {
      if (!s.abierta || s.falla || s.bicis <= 0 || s.bicis >= s.cap) s.malT += dm;
      if (s.bicis <= 0 && s.abierta && !s.falla) s.vacioT += dm; else if (s.bicis >= s.cap && s.abierta && !s.falla) s.llenoT += dm;
      if (!s.abierta || s.falla) continue;
      const lam = SALA.demanda * salidas(s.kind, m) * (E.demanda ? E.demanda(m, s.zona, s.kind) : 1) * dm;
      let k = Math.floor(lam) + (this.azar() < lam % 1 ? 1 : 0);
      while (k-- > 0) {
        if (s.bicis <= 0) { s.sinBici++; continue; }
        const d = this._destino(s, m);
        if (!d) continue;
        s.bicis--; this.viajes.push({ o: s.i, d: d.i, t: m + 4 + dist(s.p, d.p) / 250 });
      }
      /* las fallas: una estación que funciona se puede dañar (no si ya va alguien) */
      if (!s.tarea && this.azar() < SALA.fallaPorMin * dm) { s.falla = true; this.mensaje = `◆ Falla en ${s.nombre}: no presta ni recibe bicis. Manda un técnico.`; }
    }
    for (let j = this.viajes.length - 1; j >= 0; j--) {
      const v = this.viajes[j]; if (v.t > m) continue;
      const d = this.st[v.d];
      if (d.abierta && !d.falla && d.bicis < d.cap) { d.bicis++; this.viajes.splice(j, 1); this.hechos++; }
      else { if (!v.r) d.sinAnclaje++; v.r = true; const alt = this._cercanaLibre(d); if (alt) { v.d = alt.i; v.t = m + 3 + dist(d.p, alt.p) / 250; } else v.t = m + 5; }
    }
    this._tareas(m);
    for (const s of this.st) {
      const e = this.estadoDe(s), a = e === 'vacia' && s.bicis <= 0 ? 'vacía' : e === 'llena' && s.bicis >= s.cap ? 'llena' : '';
      if (a && s._aviso !== a && !s.tarea) this.mensaje = `📻 ${s.nombre} está ${a}.`;
      s._aviso = a;
    }
    if (m < 450 && m + dm >= 405 && !this._avisos.has('pico1')) { this._avisos.add('pico1'); this.mensaje = '⏰ Empieza el pico de la mañana: la gente sale de los barrios hacia el trabajo y la universidad.'; }
    if (m < 1080 && m + dm >= 1020 && !this._avisos.has('pico2')) { this._avisos.add('pico2'); this.mensaje = '⏰ Pico de la tarde: todos vuelven a casa. Las estaciones de los barrios se llenan.'; }
    if (m < 1290 && m + dm >= 1290 && !this._avisos.has('cierre')) { this._avisos.add('cierre'); this.mensaje = '⏰ ¡Se acerca el cierre! Media hora para dejar el sistema en orden.'; }
    this.reloj = m + dm;
    if (this.reloj >= SALA.cierre) this.terminar('fin');
  }
  _destino(s, m) {
    const E = this.efecto; let tot = 0; const w = this._w || (this._w = new Float64Array(this.st.length));
    for (const t of this.st) {
      let x = 0; const d = dist(s.p, t.p);
      if (t !== s && t.abierta && !t.falla && d > 300) x = llegadas(t.kind, m) * (d < 6000 ? 1 : 0.3) * (E.atrae ? E.atrae(m, t.zona) : 1);
      w[t.i] = x; tot += x;
    }
    if (!(tot > 0)) return null;
    let r = this.azar() * tot;
    for (const t of this.st) { r -= w[t.i]; if (r <= 0 && w[t.i] > 0) return t; }
    return null;
  }
  _cercanaLibre(d) { let m = null, b = Infinity; for (const t of this.st) { if (t === d || !t.abierta || t.falla || t.bicis >= t.cap) continue; const k = dist(t.p, d.p); if (k < b) { b = k; m = t; } } return m; }
  _tareas(m) {
    for (const c of this.camiones) {
      const T = c.tarea; if (!T) continue;
      while (T.pasos.length && T.pasos[0].hasta <= m) {
        const p = T.pasos.shift(), s = T.s;
        if (p.que === 'descargar') { this.bodega += c.carga; c.carga = 0; c.p = [...this.base]; }
        else if (p.que === 'bodega') { const k = Math.max(0, Math.min(SALA.capCamion - c.carga, p.n + 2 - c.carga, this.bodega)); c.carga += k; this.bodega -= k; c.p = [...this.base]; }
        else if (p.que === 'llevar') { const k = Math.max(0, Math.min(c.carga, Math.round(s.cap / 2) - s.bicis)); c.carga -= k; s.bicis += k; this._hecho(k, s, 'dejó'); c.p = [...s.p]; }
        else if (p.que === 'recoger') { const k = Math.max(0, Math.min(SALA.capCamion - c.carga, s.bicis - Math.round(s.cap / 2))); c.carga += k; s.bicis -= k; this._hecho(k, s, 'retiró'); c.p = [...s.p]; }
        else if (p.que === 'listo') { c.tarea = null; s.tarea = null; break; }
      }
    }
    for (const q of this.tecnicos) {
      const T = q.tarea; if (!T) continue;
      while (T.pasos.length && T.pasos[0].hasta <= m) {
        const p = T.pasos.shift(), s = T.s;
        if (p.que === 'llega') { q.p = [...s.p]; s.tarea.texto = `🔧 Técnico ${q.id} reparando · lista ${hhmm(T.pasos[0]?.hasta ?? m)}`; }
        else { s.falla = false; this.reparadas++; this.hojas += 6; q.tarea = null; s.tarea = null; this.mensaje = `✓ ${s.nombre} quedó reparada. +6 ❦`; }
      }
    }
    for (const s of this.st) if (s.tarea?.apoyo && s.tarea.hasta <= m) { s.abierta = true; s.tarea = null; this.abiertas++; this.hojas += 4; this.mensaje = `🔑 ${s.nombre} ya está abierta. +4 ❦`; }
  }
  _hecho(k, s, verbo) {
    if (k <= 0) { this.mensaje = `🚚 El camión llegó a ${s.nombre}, pero ya no hacía falta.`; return; }
    /* el original daba 10 + 2 por bici en puntos; aquí son hojas de la billetera, así que se pagan como un encargo (45 a 125 ❦ por turno bien hecho) */
    const n = 1 + Math.round(k / 3);
    this.movidas += k; this.hojas += n; this.mensaje = `🚚 El camión ${verbo} ${k} bicis en ${s.nombre}. +${n} ❦`;
  }

  /* ---- el final del turno ---- */
  terminar(motivo = 'fin') {
    if (this.terminado) return this.resultado;
    this.terminado = true; this.motivo = motivo;
    for (const c of this.camiones) { this.bodega += c.carga; c.carga = 0; }   /* lo que llevan los camiones vuelve a la bodega */
    const serv = Math.round(this.servicio() * 1000) / 10, cumplio = motivo === 'fin' && serv >= SALA.objetivo;
    let bono = 0;
    if (motivo === 'fin') bono = Math.max(0, Math.round(serv - 60));
    const pct = motivo === 'fin' ? (this.novedad?.que_cambia?.bono_hojas_pct || 0) : 0;
    const hojas = Math.round((this.hojas + bono) * (1 + pct / 100));
    this.resultado = { modo: 'monitoreo', motivo, servicio: serv, objetivo: SALA.objetivo, cumplio, estaciones: this.st.length, movidas: this.movidas,
      reparadas: this.reparadas, abiertas: this.abiertas, viajes: this.hechos, sinBici: this.st.reduce((a, s) => a + s.sinBici, 0),
      sinAnclaje: this.st.reduce((a, s) => a + s.sinAnclaje, 0), bono, pct, hojas, novedad: this.novedad?.nombre || null };
    return this.resultado;
  }

  /** El bot de la prueba y de la demostración (como el del original): abre, repara y balancea lo que más se aleja de la mitad */
  bot() {
    const L = this.st.filter(s => !s.tarea);
    for (const s of L) if (this.estadoDe(s) === 'cerrada') return this.accion({ tipo: 'abrir_estacion', estacionId: s.id });
    for (const s of L) if (this.estadoDe(s) === 'falla' && this.libres(this.tecnicos)) return this.accion({ tipo: 'enviar_tecnico', estacionId: s.id });
    const c = L.filter(s => ['vacia', 'llena'].includes(this.estadoDe(s))).sort((a, b) => Math.abs(b.bicis / b.cap - 0.5) - Math.abs(a.bicis / a.cap - 0.5))[0];
    if (c && this.libres(this.camiones)) return this.accion({ tipo: 'despachar_balance', estacionId: c.id });
    return false;
  }

  estado() {
    return { activo: !this.terminado, reloj: this.reloj, hora: hhmm(this.reloj), servicio: Math.round(this.servicio() * 1000) / 10, hojas: Math.round(this.hojas),
      camionesLibres: this.libres(this.camiones), tecnicosLibres: this.libres(this.tecnicos), bodega: this.bodega, pausado: this.pausado,
      alertas: this.st.filter(s => this.estadoDe(s) !== 'ok').length, novedad: this.novedad?.id || null,
      estaciones: this.st.map(s => ({ id: s.id, estado: this.estadoDe(s), bicis: s.bicis, cap: s.cap, tarea: !!s.tarea })), resultado: this.resultado || null };
  }
}
