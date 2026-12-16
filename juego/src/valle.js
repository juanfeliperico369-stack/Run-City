/* Run City · F3 · lo propio del valle en el juego (el mundo de la llegada, mundo/valle/ciudad, de mundo/tuberia/valle/craquear.py):
   - Las Bicis (F3‑B3): rodar en bicicleta por el valle da Hojas, una cada 100 m (la moneda de Las Bicis y de EnCicla, § 14 del
     plan). La primera la celebra Gómez, el de Las Bicis (guion, valle_ext_03);
   - El Transporte Público (F3‑B3): junto a una estación del Metro o del tranvía, el botón del contexto lleva a la siguiente de su
     línea (un viaje en el sistema, no un teletransporte de prueba: es el juego) y da un Crédito, la bonificación por viajar
     bien (§ 14). El primero lo celebra Rosalba (valle_ext_04);
   - el Señor Lugares (F3‑B4): en la llegada, al Alto de Las Palmas, presenta la bajada (valle_ext_01); en el mirador avisa de
     las últimas curvas (valle_ext_02); y al llegar a cada estación cuenta su dato (red_metro.json de El Metro).
   - el acto 1, «el recién llegado» (F3‑B4, § 7 del plan): sus pasos vienen de contenido/run-city/acto1-llegada.json y se
     cumplen por el estado del juego (la bajada, la primera Hoja, la carrera por una ciclorruta, el primer viaje y tres
     estaciones), en el panel de la misión;
   - la neblina del Alto de Las Palmas (B‑F3‑2): arriba del mirador el lugar impone neblina; al pasar el mirador se abre;
   - los transbordos (El Transporte Público): en una estación de varias líneas (San Antonio: A, B y T) se elige en la taquilla
     la línea y el sentido, como en el sistema de verdad; en las de una línea, el botón sigue el sentido del viaje.
   Lo ya contado se guarda en guardado.valleVistos, para no repetirlo. Coordenadas del sector: [x, z] (z al norte). */
import { distanciaRodada } from './vuelo-persistente.js';
import { plazo, alCambiarPlazo } from './tiempo.js';
const BICIS = new Set(['bike', 'ebike']);
const FLECHAS = ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖'];
/* los cables del valle (2‑dic): lo que cuenta el Señor Lugares al llegar en cable, uno por línea (sin la marca de la empresa) */
const HECHOS_CABLE = {
  K: 'la línea K fue pionera en el mundo: abrió en 2004 como el primer cable aéreo integrado a un metro, y sube del valle a Santo Domingo Savio.',
  J: 'la línea J sube de San Javier a La Aurora por la ladera occidental desde 2008.',
  L: 'la línea L sale de Santo Domingo Savio hacia el Parque Arví, sobre el bosque, desde 2010.',
  H: 'la línea H sube de Oriente a Villa Sierra desde 2016 y empalma con el tranvía.',
  M: 'la línea M va de Miraflores a Trece de Noviembre desde 2019 y empalma con el tranvía.',
  P: 'la línea P, de 2021, va de Acevedo a El Progreso por el noroccidente.'
};
const flecha = (dx, dz, rumbo) => { const r = Math.atan2(dx, dz) - rumbo; return FLECHAS[Math.round((((r % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI / 4)) % 8]; };

export class Valle {
  constructor({ indice, guardado, hud, guion = [], lineas = [], acto = null, actos = [], ambiente = null, cicloviaCerca = null, alGuardar = () => {} }) {
    Object.assign(this, { indice, guardado, hud, acto, ambiente, cicloviaCerca, alGuardar });
    alCambiarPlazo(k => { if (this._reloj != null) this._reloj *= k; });   // A‑8, «Sin prisa»: el reloj en curso se estira
    this.actos = [];
    if (acto) this.actos.push(acto);
    for (const a of (actos || [])) if (a && a.id && !this.actos.some(x => x.id === a.id)) this.actos.push(a);
    /* el guion por id (guion.json, guion-acto1-valle.json, guion-actos-2-3-valle.json y el extendido): lo que dicen las misiones */
    this.lineasId = new Map([...guion, ...lineas].filter(l => l && l.id).map(l => [l.id, l]));
    /* los destinos de cada acto van en lat/lon; el marco del índice los pasa a metros del valle (x al oriente, z al norte) */
    const M = indice.marco;
    this._xz = new Map();
    if (M) for (const A of this.actos) for (const s of A.pasos || []) if (s.donde) {
      const xy = [(s.donde.lon - M.origen[0]) * M.escala_m_por_grado[0], (s.donde.lat - M.origen[1]) * M.escala_m_por_grado[1]];
      this._xz.set(A.id + ':' + s.id, xy);
      if (!this._xz.has(s.id)) this._xz.set(s.id, xy);
    }
    this._reloj = null; this._activo = null;
    this._carreraPrev = 0; this._destCiclo = null; this._tCiclo = 0;
    this.estaciones = indice.estaciones || [];
    this.lineas = indice.lineas || {};
    this.escenas = indice.escenas || [];
    this.lineasGuion = new Map(guion.map(l => [l.escena, l]));
    this.metros = 0; this.ultima = null;   // lo rodado en bici desde la última Hoja, medido por lo que de verdad se movió (§ 2c)
    if (!Array.isArray(guardado.valleVistos)) guardado.valleVistos = [];
    if (!Array.isArray(guardado.seguridad)) guardado.seguridad = [];
    for (const A of (this.actos.length ? this.actos : [{ id: 'acto1', version: 0 }])) this._asegurarActo(A);
  }
  _asegurarActo(A) {
    const k = A.id || 'acto1';
    if (!this.guardado[k] || !Array.isArray(this.guardado[k].estaciones)) this.guardado[k] = { v: 0, paso: 0, estaciones: [], terminado: false, carrera: 0, empezadas: [], misiones: [], ultima: '' };
    const p = this.guardado[k];
    if (!Number.isFinite(p.carrera)) p.carrera = 0;
    const v = A.pasos ? (A.version || 1) : null;
    if (v != null && p.v !== v) Object.assign(p, { v, paso: 0, terminado: false, empezadas: [], misiones: [], ultima: '' });
    if (!Array.isArray(p.empezadas)) p.empezadas = [];
    if (!Array.isArray(p.misiones)) p.misiones = [];
    return p;
  }
  _actoActual() {
    if (!this.actos.length) return { A: null, p: this.guardado.acto1 };
    for (const A of this.actos) { const p = this._asegurarActo(A); if (!p.terminado) return { A, p }; }
    const ult = this.actos[this.actos.length - 1];
    return { A: ult, p: this._asegurarActo(ult) };
  }
  _visto(id) { return this.guardado.valleVistos.includes(id); }
  _marcar(id) { if (!this._visto(id)) { this.guardado.valleVistos.push(id); this.alGuardar(); } }
  _decir(escena, extra = null) {
    const l = this.lineasGuion.get(escena); if (!l || this._visto(escena)) return false;
    this.hud.hablar([{ personaje: l.personaje, texto: l.texto }, ...(extra ? [extra] : [])]); this._marcar(escena); return true;
  }
  /* al empezar a jugar en el valle: la bienvenida del Señor Lugares (una sola vez) */
  llegada() { this._decir('llegada_rionegro_eleccion'); }
  /* después de un salto del jugador (el Metro, el bus o el viaje del mapa), lo rodado vuelve a medirse desde ahí */
  reiniciarMedicion() { this.ultima = null; }
  /* cada cuadro: las Hojas por rodar en bici y el mirador de la bajada */
  cuadro(e, vehiculo, dt, carrera = null) {
    /* en la carrera (la ciclorruta de Run Scooter) cuenta lo que avanza la carrera; fuera de ella, lo que rueda la bici */
    let rodado = 0;
    if (carrera) {
      rodado = Math.max(0, carrera.distancia - this._carreraPrev); this._carreraPrev = carrera.distancia;
      const dist = Math.round(carrera.distancia);
      this.guardado.acto1.carrera = Math.max(this.guardado.acto1.carrera || 0, dist);
      const { p } = this._actoActual();
      if (p) p.carrera = Math.max(p.carrera || 0, dist);
    }
    else { this._carreraPrev = 0; rodado = distanciaRodada(this.ultima, { x: e.x, z: e.z, velocidad: e.velocidad, enSuelo: e.enSuelo, vehiculo }, dt); }
    this.ultima = carrera ? null : { x: e.x, z: e.z, velocidad: e.velocidad, enSuelo: e.enSuelo, vehiculo };
    if (BICIS.has(vehiculo) && rodado > 0) {
      this.metros += rodado;
      while (this.metros >= 100) {
        this.metros -= 100; this.guardado.hojas = (this.guardado.hojas || 0) + 1;
        if (!this._decir('bienvenida_gomez_hojas') && this.guardado.hojas % 10 === 0) this.hud.avisar('❦ ' + this.guardado.hojas + ' Hojas de Las Bicis');
        this.alGuardar();
      }
    }
    for (const s of this.escenas) if (!this._visto(s.id) && Math.hypot(e.x - s.posicion[0], e.z - s.posicion[1]) < s.radio) this._decir(s.id);
    /* la neblina del Alto: arriba del mirador (más al sur), neblina; pasado el mirador, el valle se abre. Si el jugador fijó
       el tiempo en los ajustes, manda lo que eligió */
    /* (con el aeropuerto en el mundo, la neblina es solo la del Alto y su bajada, a menos de 1,2 km al oriente del Alto: Rionegro y la
       Variante van despejados) */
    const mirador = this.escenas.find(s => s.id === 'mirador_valle_despeje'), alto = (this.indice.puertas || []).find(p => p.id === 'alto_palmas');
    if (this.ambiente && mirador) this.ambiente.climaLocal = !this.ambiente.climaFijo && e.z < mirador.posicion[1] - mirador.radio && (!alto || e.x < alto.posicion[0] + 1200) ? 'neblina' : null;
    this._tCiclo -= dt; this._acto(e, dt);
  }
  /* lo que dicen las líneas del guion con esos ids (las que no existen se saltan) */
  _guion(ids) { const ls = (ids || []).map(id => this.lineasId.get(id)).filter(Boolean).map(l => ({ personaje: l.personaje, texto: l.texto })); if (ls.length) this.hud.hablar(ls); }
  _mision(A, id) { return ((A && A.misiones) || []).find(m => m.id === id) || null; }
  /* un paso que empieza: la entrega con reloj arranca su cuenta; la llegada en Metro a una estación olvida la llegada anterior */
  _activar(A, p, s) {
    this._activo = s ? (A.id + ':' + s.id) : null; this._reloj = s && s.limite_s ? plazo(s.limite_s) : null;
    if (s && s.tipo === 'estacion_destino' && p) p.ultima = '';
  }
  /* el premio de una misión, una sola vez (queda en el guardado) */
  _premiar(p, m) {
    if (!m || p.misiones.includes(m.id)) return;
    p.misiones.push(m.id);
    const q = m.premio || {}, partes = [];
    for (const [k, signo] of [['paginas', '▤'], ['hojas', '❦'], ['creditos', '◈']]) if (q[k] > 0) { this.guardado[k] = (this.guardado[k] || 0) + q[k]; partes.push('+' + q[k] + ' ' + signo); }
    this.hud.avisar('★ ' + m.nombre + ' · cumplida' + (partes.length ? ' · ' + partes.join(' ') : ''));
    this._guion(m.al_terminar);
  }
  /* progresión por actos (Acto 1 -> Acto 2 -> Acto 3): el paso actual en el panel de la misión, con distancia y flecha */
  _acto(e, dt = 0) {
    let { A, p } = this._actoActual();
    if (!A || p.terminado) { this.hud.mision(null); return; }
    let s = A.pasos[p.paso];
    if (s && this._activo !== A.id + ':' + s.id) this._activar(A, p, s);
    if (s && s.mision && !p.empezadas.includes(s.mision)) { p.empezadas.push(s.mision); this._guion(this._mision(A, s.mision)?.al_empezar); this.alGuardar(); }
    /* la entrega con reloj: si se acaba, se vuelve a recoger el paquete */
    if (s && this._reloj != null) {
      this._reloj -= dt;
      if (this._reloj <= 0 && !this._cumplido(A, p, s, e)) {
        const i = A.pasos.findIndex(x => x.id === s.volver_a), atras = i >= 0 && i < p.paso ? i : Math.max(0, p.paso - 1);
        this.hud.avisar('⌛ Se acabó el tiempo: vuelve a ' + (A.pasos[atras].lugar || 'empezar la entrega'));
        p.paso = atras; this.alGuardar(); s = A.pasos[p.paso]; this._activar(A, p, s);
      }
    }
    while (s && this._cumplido(A, p, s, e)) {
      this._guion(s.al_cumplir);
      const sig = A.pasos[p.paso + 1];
      p.paso++;
      if (s.mision && (!sig || sig.mision !== s.mision)) this._premiar(p, this._mision(A, s.mision));
      else if (sig) this.hud.avisar('✓ ' + (s.lugar ? 'Llegaste a ' + s.lugar : 'Paso cumplido'));
      this.alGuardar(); s = sig;
      if (s) { this._activar(A, p, s); if (s.mision && !p.empezadas.includes(s.mision)) { p.empezadas.push(s.mision); this._guion(this._mision(A, s.mision)?.al_empezar); } }
    }
    if (!s) {
      p.terminado = true; this.hud.avisar('★ ' + A.nombre + ' · cumplido');
      if (A.cierre) this.hud.hablar([A.cierre]);
      this.alGuardar();
      const prox = this._actoActual();
      if (!prox.A || prox.p.terminado || prox.A.id === A.id) { this.hud.mision(null); return; }
      A = prox.A; p = prox.p; s = A.pasos[p.paso];
      if (!s) { this.hud.mision(null); return; }
      this._activar(A, p, s);
      if (s.mision && !p.empezadas.includes(s.mision)) { p.empezadas.push(s.mision); this._guion(this._mision(A, s.mision)?.al_empezar); this.alGuardar(); }
    }
    const d = this._destino(A, p, s, e), m = s.mision ? this._mision(A, s.mision) : null;
    const pref = A.id === 'acto2' ? 'Acto 2 · ' : A.id === 'acto3' ? 'Acto 3 · ' : 'Acto 1 · ';
    this.hud.mision({ nombre: m ? pref + m.nombre : A.nombre, paso: s.cantidad && s.tipo === 'estaciones' ? s.texto + ' (' + Math.min(p.estaciones.length, s.cantidad) + '/' + s.cantidad + ')' : s.metros ? s.texto + ' (' + Math.min(p.carrera || 0, s.metros) + '/' + s.metros + ' m)' : s.texto,
      dist: d ? Math.hypot(d[0] - e.x, d[1] - e.z) : null, flecha: d ? flecha(d[0] - e.x, d[1] - e.z, e.rumbo) : '', reloj: this._reloj != null ? Math.max(0, this._reloj) : null });
  }
  _cumplido(A, p, s, e) {
    if (s.tipo === 'bajar') { const m = this.escenas.find(x => x.id === s.escena); return this._visto(s.escena) || (!!m && e.z >= m.posicion[1]); }   // pasó el mirador: ya va abajo
    if (s.tipo === 'hojas') return this._visto('bienvenida_gomez_hojas');
    if (s.tipo === 'estacion') return this._visto('bienvenida_rosalba_creditos');
    if (s.tipo === 'estaciones') return p.estaciones.length >= s.cantidad;
    if (s.tipo === 'carrera') return (p.carrera || 0) >= s.metros;
    if (s.tipo === 'llegar' || s.tipo === 'entregar') { const d = this._xz.get(A.id + ':' + s.id) || this._xz.get(s.id); return !!d && Math.hypot(e.x - d[0], e.z - d[1]) < (s.radio_m || A.radio_m || 30); }
    if (s.tipo === 'estacion_destino') return p.ultima === s.estacion;
    if (s.tipo === 'implemento') return (this.guardado.seguridad || []).length >= (s.cantidad || 1);
    if (s.tipo === 'cable') return (this.guardado.cablesUsados || 0) >= (s.cantidad || 1);
    if (s.tipo === 'encargo_vivo') return (this.guardado.encargosHechos || 0) >= (s.cantidad || 1);
    return false;
  }
  _destino(A, p, s, e) {
    if (s.tipo === 'llegar' || s.tipo === 'entregar') return this._xz.get(A.id + ':' + s.id) || this._xz.get(s.id) || null;
    if (s.tipo === 'estacion_destino') { let m = null, d = Infinity; for (const t of this.estaciones) if (t.nombre === s.estacion) { const k = Math.hypot(e.x - t.posicion[0], e.z - t.posicion[1]); if (k < d) { d = k; m = t; } } return m ? m.posicion : null; }
    if (s.tipo === 'cable') { let m = null, d = Infinity; for (const t of this.estaciones) if (t.cable) { const k = Math.hypot(e.x - t.posicion[0], e.z - t.posicion[1]); if (k < d) { d = k; m = t; } } return m ? m.posicion : null; }
    if (s.tipo === 'bajar') return this.escenas.find(x => x.id === s.escena)?.posicion || null;
    if (s.tipo === 'carrera') {   // la ciclorruta más cercana (se busca cada medio segundo: la rejilla de 40 m, hasta 400 m)
      if (this._tCiclo <= 0 && this.cicloviaCerca) { this._tCiclo = 0.5; const c = this.cicloviaCerca(e.x, e.z, 400); this._destCiclo = c ? c.tramo.puntos[Math.min(c.i, c.tramo.puntos.length - 1)] : null; }
      return this._destCiclo;
    }
    if (s.tipo === 'estacion' || s.tipo === 'estaciones') {
      const ya = new Set(p.estaciones); let m = null, d = Infinity;
      for (const t of this.estaciones) { const k = Math.hypot(e.x - t.posicion[0], e.z - t.posicion[1]); if (k < d && (s.tipo === 'estacion' || !ya.has(t.nombre))) { d = k; m = t; } }   // la próxima que falta conocer (no la de aquí)
      return m ? m.posicion : null;
    }
    return null;
  }
  /* la estación más cercana a menos de 40 m, o null */
  /* los cables (2‑dic, cables.json de herramientas/cables-valle.mjs): sus estaciones se suman a las del sistema, para tomarlos
     como el Metro (un Crédito por viaje). Acevedo queda de transbordo con la línea A; el índice del valle no se toca */
  sumarCables(cables) {
    if (!Array.isArray(cables) || !cables.length) return;
    const nuevas = [], orden = {};
    for (const L of cables) {
      if (!this.lineas[L.id]) this.lineas = { ...this.lineas, [L.id]: { nombre: 'Línea ' + L.id + ' (cable)', hechos: HECHOS_CABLE[L.id] ? [HECHOS_CABLE[L.id]] : [] } };
      for (const a of L.apoyos || []) if (a.estacion) {
        const k = orden[L.id] = (orden[L.id] ?? -1) + 1;
        nuevas.push({ id: 'cable_' + L.id.toLowerCase() + '_' + k, nombre: a.estacion, linea: L.id, orden: k, posicion: [a.x, a.z], altura_m: a.suelo, cable: true });
      }
    }
    this.estaciones = [...this.estaciones, ...nuevas];
  }
  estacionCerca(x, z) { let m = null, d = 40; for (const s of this.estaciones) { const k = Math.hypot(x - s.posicion[0], z - s.posicion[1]); if (k < d) { d = k; m = s; } } return m; }
  /* la taquilla: los viajes que salen de aquí (cada línea de la estación, en los dos sentidos). Una estación de varias líneas
     (San Antonio) son varias entradas del índice con el mismo nombre, a menos de 120 m: en San Antonio la parada del tranvía
     queda a 67 m de la del Metro, y el transbordo se hace caminando */
  opciones(est) {
    /* (16‑dic) y, con un cable de por medio, la estación más cercana de cada otra línea a menos de 300 m, caminando (en Miraflores,
       el cable M y el tranvía en Loyola). Las paradas de bus con el nombre de una estación, a 250 m (en Industriales, la del bus queda
       a 150 m de la del Metro, por el puente) */
    const lejos = s => Math.hypot(s.posicion[0] - est.posicion[0], s.posicion[1] - est.posicion[1]), porLinea = new Map();
    for (const s of this.estaciones) {
      const d = lejos(s), vale = s === est || (s.nombre === est.nombre && d < (s.bus || est.bus ? 250 : 120)) || (s.linea !== est.linea && (s.cable || est.cable) && d < 300);
      if (!vale) continue; const o = porLinea.get(s.linea); if (!o || s === est || (o !== est && d < lejos(o))) porLinea.set(s.linea, s);
    }
    const aqui = [...porLinea.values()], out = [];
    for (const s of aqui) {
      const misma = this.estaciones.filter(t => t.linea === s.linea).sort((a, b) => a.orden - b.orden), i = misma.indexOf(s);
      for (const paso of [1, -1]) { const d = misma[i + paso]; if (d) out.push({ desde: s, hasta: d, linea: s.linea, paso, texto: (s.linea === 'T' ? 'Tranvía' : s.bus ? '🚌 ' + (this.lineas[s.linea]?.corto || 'Bus') : (s.cable ? '🚡 ' : '') + 'Línea ' + s.linea) + ' → ' + d.nombre + (s.nombre !== est.nombre ? ' (caminando a ' + s.nombre + ')' : '') }); }
    }
    return out;
  }
  /* el botón de una estación del Metro, del tranvía o del cable sigue derecho aunque haya una parada de bus al lado: los buses se toman
     en su parada o al llegar (en el panel de la estación). En una parada de bus, en cambio, cuenta todo lo que hay cerca */
  esTransbordo(est) { return new Set(this.opciones(est).filter(o => est.bus || !o.desde.bus).map(o => o.linea)).size > 1; }
  elegir(op) { if (!this._sentido) this._sentido = {}; this._sentido[op.linea] = op.paso; }
  sentidoDe(linea) { return (this._sentido && this._sentido[linea]) || 1; }
  /* la siguiente estación de la misma línea (al llegar al final de la línea en la zona, se devuelve) */
  siguiente(est, mover = false) {
    const misma = this.estaciones.filter(s => s.linea === est.linea).sort((a, b) => a.orden - b.orden), i = misma.indexOf(est);
    if (misma.length < 2) return null;
    if (!this._sentido) this._sentido = {};
    let paso = this._sentido[est.linea] || 1;
    if (!misma[i + paso]) paso = -paso;
    if (mover) this._sentido[est.linea] = paso;   // solo el viaje cambia el sentido (el texto del botón solo mira)
    return misma[i + paso];
  }
  /* (16‑dic) las paradas de los buses (buses.json): cada una, una estación de su línea; los transbordos, por nombre, como el Metro */
  sumarBuses(lineas) {
    if (!Array.isArray(lineas) || !lineas.length) return;
    const nuevas = [];
    for (const L of lineas) {
      if (!this.lineas[L.id]) this.lineas = { ...this.lineas, [L.id]: { nombre: L.nombre, corto: L.corto, hechos: L.hechos || [] } };
      (L.paradas || []).forEach((p, k) => nuevas.push({ id: 'bus_' + L.id.toLowerCase() + '_' + k, nombre: p.nombre, linea: L.id, orden: k, posicion: p.p, altura_m: p.y, bus: true, corredor: L.tipo === 'corredor' }));
    }
    this.estaciones = [...this.estaciones, ...nuevas];
  }
  textoAccion(est) { if (this.esTransbordo(est)) return '🚇 Elegir línea';   /* el transbordo: la taquilla dice la estación */ const s = this.siguiente(est); return s ? (est.cable ? '🚡 Cable' : est.bus ? '🚌 Bus' : '🚇 ' + (est.linea === 'T' ? 'Tranvía' : 'Metro')) + ' a ' + s.nombre : null; }
  /* el viaje en el sistema: un Crédito, Rosalba la primera vez y el Señor Lugares con el dato de la estación de llegada */
  llegarA(est) {
    this.guardado.creditos = (this.guardado.creditos || 0) + 1;
    if (est.cable) this.guardado.cablesUsados = (this.guardado.cablesUsados || 0) + 1;
    if (!this.guardado.acto1.estaciones.includes(est.nombre)) this.guardado.acto1.estaciones.push(est.nombre);   // por nombre: San Antonio es una sola
    this.guardado.acto1.ultima = est.nombre;   // la última llegada en el sistema (para «llega en Metro a Prado»)
    const { p } = this._actoActual();
    if (p) { if (!p.estaciones.includes(est.nombre)) p.estaciones.push(est.nombre); p.ultima = est.nombre; }
    const linea = this.lineas[est.linea], dato = est.dato || (linea && linea.hechos.length ? linea.hechos[(est.orden || 0) % linea.hechos.length] : null);
    const delSeñor = dato ? { personaje: 'Señor Lugares', texto: est.nombre + ': ' + dato } : null;
    if (!this._decir('bienvenida_rosalba_creditos', delSeñor) && delSeñor) this.hud.hablar([delSeñor]);
    this.hud.avisar('◈ +1 Crédito · ' + (linea ? linea.nombre : 'El Transporte Público'));
    this.alGuardar();
  }
  estado() {
    const { A, p } = this._actoActual(), s = A && A.pasos[p.paso];
    const dest = s ? (this._xz.get(A.id + ':' + s.id) || this._xz.get(s.id) || null) : null;
    return { estaciones: this.estaciones.length, hojas: this.guardado.hojas || 0, creditos: this.guardado.creditos || 0, metros: Math.round(this.metros), vistos: [...this.guardado.valleVistos],
      actosTerminados: this.actos.filter(x => this.guardado[x.id]?.terminado).map(x => x.id),
      acto: { actoId: A ? A.id : 'acto1', paso: p.paso, id: s ? s.id : null, mision: s ? s.mision || null : null, misiones: [...(p.misiones || [])], reloj: this._reloj != null ? Math.round(this._reloj) : null, destino: dest, terminado: p.terminado, estaciones: [...p.estaciones], carrera: p.carrera || 0 }, neblina: this.ambiente ? this.ambiente.climaLocal === 'neblina' : null };
  }
}
