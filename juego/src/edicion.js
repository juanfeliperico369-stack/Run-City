/* Run City · Fase 5 (R5 y R6 de docs/PLAN-RUN-CITY.md) · Motor de ediciones derivadas (EnCicla y El Metro).
   Comparte el mundo 3D único del Valle de Aburrá, la física arcade y Motor City sin duplicar mapas ni motor:
   - EnCicla (?edicion=encicla): moneda única Hojas (❦), guía Gómez, 11 encargos/oficios (E-01..E-11), arranque en bici en Parque Berrío.
   - El Metro (?edicion=metro): moneda única Créditos (◈), guía Rosalba, 8 capítulos multimodales (T-01..T-08), arranque en San Antonio (A/B/T).
   - Ranura de guardado aislada ('encicla' / 'metro') para nunca mezclar ni pisar la partida de Run City. */
import { CLARO, PAPEL, haloPara, oscurecerHasta, parLegible } from './tema.js';
import { leer as leerEnVoz, vozDisponible } from './voz.js';

/* nombres legibles en español de Colombia para las zonas del valle (nunca mostrar slugs técnicos con guiones al jugador) */
export const ZONAS_ETIQUETA = Object.freeze({
  'atanasio-girardot': 'Estadio Atanasio Girardot',
  'centro': 'Centro',
  'cerro-nutibara': 'Cerro Nutibara',
  'ciudad-del-rio': 'Ciudad del Río',
  'comuna-13': 'Comuna 13',
  'distrito-norte': 'Distrito Norte',
  'eje-civico': 'Eje Cívico',
  'parques-del-rio': 'Parques del Río',
  'poblado': 'El Poblado',
  'puente-4-sur': 'Puente de la 4 Sur',
  'santo-domingo': 'Santo Domingo',
  'tranvia-ayacucho': 'Tranvía de Ayacucho'
});

export function etiquetaZona(slug) {
  if (!slug) return '';
  if (ZONAS_ETIQUETA[slug]) return ZONAS_ETIQUETA[slug];
  return String(slug).replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

/* los colores de la marca en los botones, legibles (A‑3 de la F7, 6‑dic‑2026): el azul de EnCicla y el verde de El Metro
   se oscurecen lo justo para la letra clara y para leerse como letra sobre el papel; el amarillo de El Metro se queda y lleva
   la letra en tinta. Lo prueba juego/pruebas/contraste-y-formas.mjs */
export function coloresDeMarca(primario, accion) {
  const a = parLegible(accion);
  return { '--primario': oscurecerHasta(primario, [CLARO, PAPEL]), '--accion': a.fondo, '--accion-texto': a.texto, '--accion-halo': haloPara(a.texto) };
}

export const EDICIONES = Object.freeze({
  encicla: {
    id: 'encicla',
    nombre: 'EnCicla',
    titulo: 'EnCicla · Valle de Aburrá',
    sello: 'ENCICLA',
    edicion: 'Guía ciclista · Valle de Aburrá',
    antetitulo: 'Pedalea limpio de Caldas a Barbosa',
    lema: '¡Tu bici pública te espera en cada estación!',
    jugar: '▶ Salir a rodar',
    historiaTitulo: 'Diario de Oficios',
    historiaSub: '11 encargos con Gómez',
    moneda: 'hojas',
    monedaSimbolo: '❦',
    monedaNombre: 'hojas',
    vehiculoInicial: 'bike',
    inicio: [14540.16, 25957.69],
    guia: 'Gómez',
    bienvenida: ['encicla_01', 'encicla_02'],
    avisoInicio: '🚲 EnCicla · rueda limpio con Gómez y suma Hojas en cada estación',
    carpeta: '../contenido/encicla/',
    archivoIdentidad: 'identidad-y-hud-encicla.json',
    archivoMisiones: 'misiones-encicla.json'
  },
  metro: {
    id: 'metro',
    nombre: 'El Metro',
    titulo: 'El Metro · Valle de Aburrá',
    sello: 'EL METRO',
    edicion: 'Tablero operativo · Valle de Aburrá',
    antetitulo: 'Líneas A, B, Tranvía T y cables aéreos',
    lema: '¡Cultura, puntualidad y todo el valle conectado!',
    jugar: '▶ Conducir la línea',
    historiaTitulo: 'Capítulos y Líneas',
    historiaSub: '8 capítulos con Rosalba',
    moneda: 'creditos',
    monedaSimbolo: '◈',
    monedaNombre: 'créditos',
    vehiculoInicial: 'foot',
    inicio: [14403.16, 25660.68],
    guia: 'Rosalba',
    bienvenida: ['metro_01', 'metro_02', 'metro_03'],
    avisoInicio: '🚇 El Metro · estás en San Antonio (Líneas A, B y T) con Rosalba',
    carpeta: '../contenido/metro/',
    archivoIdentidad: 'identidad-y-hud-metro.json',
    archivoMisiones: 'misiones-metro.json'
  }
});

/* A7 (0.54, el autor el 12‑dic, M‑21: «que se quede lo mejor siempre; lo demás no»): los modos rehechos de EnCicla y El Metro
   dentro de Run City (?edicion=) se retiraron, porque sus originales enteros viven en EnCicla 3D (BicicletasUno) y El Metro 3D
   (MetroZero). Lo mejor se quedó en Run City, sin marcas: el Maquinista y los Miradores, como modos de El Transporte Público en
   el valle. ?edicion= ya no activa nada; EDICIONES y EdicionDerivada quedan solo para las pruebas de su lógica */
export function detectarEdicion(busqueda = '', doc = null) { return null; }

const json = r => fetch(r).then(x => { if (!x.ok) throw new Error(r + ': ' + x.status); return x.json(); });

export async function cargarDatosEdicion(cfg) {
  if (!cfg) return null;
  const [identidad, misiones, guion] = await Promise.all([
    json(cfg.carpeta + cfg.archivoIdentidad).catch(() => null),
    json(cfg.carpeta + cfg.archivoMisiones).catch(() => ({ misiones: [] })),
    json(cfg.carpeta + 'guion.json').catch(() => [])
  ]);
  return {
    cfg,
    identidad,
    misiones: Array.isArray(misiones?.misiones) ? misiones.misiones : [],
    guion: Array.isArray(guion) ? guion : []
  };
}

const METAS_EDICION = Object.freeze({
  'E-01': { tipo: 'bici_m', meta: 120, etiqueta: 'm en bici' },
  'E-02': { tipo: 'ciclovia_o_bici', metaCiclo: 150, metaBici: 350, etiqueta: 'm en ciclorruta' },
  'E-03': { tipo: 'barrios', meta: 2, etiqueta: 'barrios en bici' },
  'E-04': { tipo: 'bici_m', meta: 800, etiqueta: 'm en bici' },
  'E-05': { tipo: 'barrios', meta: 3, etiqueta: 'barrios en bici' },
  'E-06': { tipo: 'bici_m', meta: 1400, etiqueta: 'm en bici' },
  'E-07': { tipo: 'ciclovia_o_bici', metaCiclo: 400, metaBici: 2000, etiqueta: 'm en ciclorruta' },
  'E-08': { tipo: 'barrios', meta: 4, etiqueta: 'barrios en bici' },
  'E-09': { tipo: 'bici_m', meta: 2800, etiqueta: 'm en bici' },
  'E-10': { tipo: 'barrios', meta: 5, etiqueta: 'barrios en bici' },
  'E-11': { tipo: 'bici_m', meta: 3600, etiqueta: 'm en bici' },
  'T-01': { tipo: 'viajes', meta: 1, etiqueta: 'viaje en la red' },
  'T-02': { tipo: 'estaciones', meta: 2, etiqueta: 'estaciones' },
  'T-03': { tipo: 'viajes', meta: 2, etiqueta: 'viajes en la red' },
  'T-04': { tipo: 'estaciones', meta: 3, etiqueta: 'estaciones' },
  'T-05': { tipo: 'viajes', meta: 3, etiqueta: 'viajes en la red' },
  'T-06': { tipo: 'estaciones', meta: 4, etiqueta: 'estaciones' },
  'T-07': { tipo: 'viajes', meta: 5, etiqueta: 'viajes en la red' },
  'T-08': { tipo: 'estaciones', meta: 6, etiqueta: 'estaciones' }
});

export class EdicionDerivada {
  constructor({ datos, guardado, hud, alGuardar = null, alCompletar = null, doc = typeof document !== 'undefined' ? document : null } = {}) {
    this.cfg = datos.cfg;
    this.identidad = datos.identidad;
    this.misiones = datos.misiones || [];
    this.lineas = new Map((datos.guion || []).map(l => [l.id, l]));
    this.guardado = guardado;
    this.hud = hud;
    this.alGuardar = alGuardar;
    this.alCompletar = alCompletar;
    this.doc = doc;
    if (!guardado.edicionProg || typeof guardado.edicionProg !== 'object') {
      guardado.edicionProg = { activa: this.misiones[0]?.id || null, hechas: [], bienvenidaVista: false };
    }
    this.prog = guardado.edicionProg;
    if (!Array.isArray(this.prog.hechas)) this.prog.hechas = [];
    if (!this.prog.stats || typeof this.prog.stats !== 'object') {
      this.prog.stats = { bici_m: 0, ciclovia_m: 0, viajes: 0, barrios: [], estaciones: [] };
    }
    const st = this.prog.stats;
    if (!Array.isArray(st.barrios)) st.barrios = [];
    if (!Array.isArray(st.estaciones)) st.estaciones = [];
    st.bici_m = Number(st.bici_m) || 0;
    st.ciclovia_m = Number(st.ciclovia_m) || 0;
    st.viajes = Number(st.viajes) || 0;
    /* sin misión activa (la primera vez, o un guardado donde ya se cumplieron todas): la primera que falte, o ninguna */
    if (!this.prog.activa && this.misiones.length) this.prog.activa = (this.misiones.find(m => !this.prog.hechas.includes(m.id)) || {}).id || null;
    this._ultimoHud = '';
  }

  aplicarIdentidad() {
    const doc = this.doc;
    if (!doc) return;
    const { cfg, identidad } = this;
    doc.title = cfg.titulo;
    doc.body.classList.add('ed-' + cfg.id);
    const r = doc.documentElement.style;
    const pal = identidad?.identidad_visual?.paleta || {};
    const marca = cfg.id === 'encicla' ? coloresDeMarca(pal.primario || '#1E88E5', pal.secundario_hoja || '#2E9E5B')
      : cfg.id === 'metro' ? coloresDeMarca(pal.primario_linea || '#00875A', pal.acento_aviso || '#F2B705') : null;
    if (marca) for (const [v, x] of Object.entries(marca)) r.setProperty(v, x);
    /* R5: en los juegos derivados existe UNA sola moneda (Hojas en EnCicla, Créditos en El Metro) */
    for (const m of doc.querySelectorAll('#billetera .moneda')) {
      m.hidden = !m.classList.contains(cfg.moneda);
    }
    /* Portada propia de la edición derivada */
    const q = s => doc.querySelector(s);
    const setTxt = (s, t) => { const el = q(s); if (el) el.textContent = t; };
    setTxt('#portada .sello', cfg.sello);
    setTxt('#portada .edicion > span:first-child', cfg.edicion);
    setTxt('#portada .antetitulo', cfg.antetitulo);
    setTxt('#portada .lema', cfg.lema);
    setTxt('#p-jugar', cfg.jugar);
    setTxt('#carga h1', cfg.nombre);
    for (const t of doc.querySelectorAll('#portada .marca text')) t.textContent = cfg.sello;
    const histBtn = q('#p-historia');
    if (histBtn) {
      const ico = histBtn.querySelector('.et-ico');
      const sm = histBtn.querySelector('small');
      if (ico) {
        const svg = ico.querySelector('svg');
        ico.textContent = '';
        if (svg) ico.append(svg);
        ico.append(cfg.historiaTitulo);
      }
      if (sm) sm.textContent = cfg.historiaSub;
    }
    setTxt('#p-racha small', cfg.id === 'encicla' ? 'Entregas rápidas en el valle' : 'Turnos rápidos en la red');
    /* Ocultar barras específicas del prólogo de Orbe en la portada derivada */
    for (const b of doc.querySelectorAll('#portada .barra-f')) b.hidden = true;
  }

  pintarPortada(barrioNombre, vehiculoNombre) {
    const doc = this.doc;
    if (!doc) return;
    const { cfg } = this;
    const act = this.misionActiva();
    const saldo = Math.round(this.guardado[cfg.moneda] || 0);
    const set = (id, t) => { const el = doc.getElementById(id); if (el) el.textContent = t; };
    set('p-hoy-t', act ? act.id + ' · ' + act.nombre : cfg.nombre + ' · Valle libre');
    set('p-hoy-d', (barrioNombre || 'Valle de Aburrá') + ' · ' + this.prog.hechas.length + '/' + this.misiones.length + ' completadas');
    set('p-nivel', String(Math.min(5, 1 + Math.floor(this.prog.hechas.length / 2))));
    set('p-rango', cfg.id === 'encicla' ? 'Ciclista del Valle' : 'Operador de Red');
    set('p-vehiculo', (vehiculoNombre || 'a pie').toLowerCase());
    const datos = doc.querySelector('#portada .ficha-repartidor .datos');
    if (datos) {
      datos.innerHTML = `<span>${cfg.monedaSimbolo} <b>${saldo.toLocaleString('es-CO')}</b> ${cfg.monedaNombre}</span><span>✓ <b>${this.prog.hechas.length}/${this.misiones.length}</b> ${cfg.id === 'encicla' ? 'oficios' : 'capítulos'}</span>`;
    }
  }

  misionActiva() {
    return this.misiones.find(m => m.id === this.prog.activa) || this.misiones.find(m => !this.prog.hechas.includes(m.id)) || this.misiones[0] || null;
  }

  progresoMision(m) {
    if (!m) return null;
    const regla = METAS_EDICION[m.id];
    const st = this.prog.stats;
    if (!regla) return { actual: 0, meta: 1, texto: '', cumplido: false };
    if (regla.tipo === 'bici_m') {
      const a = Math.round(st.bici_m);
      return { actual: a, meta: regla.meta, texto: `${Math.min(a, regla.meta)}/${regla.meta} ${regla.etiqueta}`, cumplido: a >= regla.meta };
    }
    if (regla.tipo === 'ciclovia_o_bici') {
      const c = Math.round(st.ciclovia_m), b = Math.round(st.bici_m);
      const cumplido = c >= regla.metaCiclo || b >= regla.metaBici;
      const texto = c > 0 ? `${Math.min(c, regla.metaCiclo)}/${regla.metaCiclo} ${regla.etiqueta}` : `${Math.min(b, regla.metaBici)}/${regla.metaBici} m en bici`;
      return { actual: c > 0 ? c : b, meta: c > 0 ? regla.metaCiclo : regla.metaBici, texto, cumplido };
    }
    if (regla.tipo === 'barrios') {
      const a = st.barrios.length;
      return { actual: a, meta: regla.meta, texto: `${Math.min(a, regla.meta)}/${regla.meta} ${regla.etiqueta}`, cumplido: a >= regla.meta };
    }
    if (regla.tipo === 'viajes') {
      const a = st.viajes;
      return { actual: a, meta: regla.meta, texto: `${Math.min(a, regla.meta)}/${regla.meta} ${regla.etiqueta}`, cumplido: a >= regla.meta };
    }
    if (regla.tipo === 'estaciones') {
      const a = st.estaciones.length;
      return { actual: a, meta: regla.meta, texto: `${Math.min(a, regla.meta)}/${regla.meta} ${regla.etiqueta}`, cumplido: a >= regla.meta };
    }
    return { actual: 0, meta: 1, texto: '', cumplido: false };
  }

  _actualizarHudMision() {
    const act = this.misionActiva();
    if (!this.hud?.mision) return;
    if (!act || this.prog.hechas.includes(act.id)) {
      if (this._ultimoHud !== '') { this._ultimoHud = ''; this.hud.mision(null); }
      return;
    }
    const pr = this.progresoMision(act);
    const nombre = pr?.texto ? `${act.id} · ${act.nombre} (${pr.texto})` : `${act.id} · ${act.nombre}`;
    const clave = nombre + '|' + act.objetivo;
    if (clave !== this._ultimoHud) {
      this._ultimoHud = clave;
      this.hud.mision({ nombre, paso: act.objetivo });
    }
  }

  cuadro({ dt = 0, vehiculo = 'foot', velocidad = 0, enCiclovia = false, barrio = null, estacion = null } = {}) {
    if (dt <= 0) return false;
    const st = this.prog.stats;
    if (this.cfg.id === 'encicla') {
      if (vehiculo === 'bike' && velocidad > 0.5) {
        const d = velocidad * dt;
        st.bici_m += d;
        if (enCiclovia) st.ciclovia_m += d;
        if (barrio && !st.barrios.includes(barrio)) st.barrios.push(barrio);
      }
    } else if (this.cfg.id === 'metro') {
      if (estacion && !st.estaciones.includes(estacion)) st.estaciones.push(estacion);
    }
    const act = this.misionActiva();
    if (act && !this.prog.hechas.includes(act.id)) {
      const pr = this.progresoMision(act);
      if (pr?.cumplido) {
        this.completar(act.id, { auto: true });
        return true;
      }
      this._actualizarHudMision();
    }
    return false;
  }

  registrarViaje(dest) {
    const st = this.prog.stats;
    st.viajes += 1;
    if (dest?.nombre && !st.estaciones.includes(dest.nombre)) st.estaciones.push(dest.nombre);
    this.alGuardar?.();
    const act = this.misionActiva();
    if (act && !this.prog.hechas.includes(act.id)) {
      const pr = this.progresoMision(act);
      if (pr?.cumplido) { this.completar(act.id, { auto: true }); return true; }
      this._actualizarHudMision();
    }
    return false;
  }

  alEntrar() {
    const { cfg } = this;
    if (!this.prog.bienvenidaVista) {
      const ls = cfg.bienvenida.map(id => this.lineas.get(id)).filter(Boolean).map(l => ({ personaje: l.personaje, texto: l.texto }));
      if (ls.length && this.hud?.hablar) this.hud.hablar(ls);
      this.prog.bienvenidaVista = true;
      this.alGuardar?.();
    }
    this._ultimoHud = '';
    this._actualizarHudMision();
    this.hud?.avisar?.(cfg.avisoInicio);
  }

  activar(id) {
    const m = this.misiones.find(x => x.id === id);
    if (!m) return false;
    this.prog.activa = m.id;
    const ls = (m.dialogos_ids || []).map(d => this.lineas.get(d)).filter(Boolean).map(l => ({ personaje: l.personaje, texto: l.texto }));
    if (ls.length && this.hud?.hablar) this.hud.hablar(ls);
    this._ultimoHud = '';
    this._actualizarHudMision();
    this.hud?.avisar?.((this.cfg.id === 'encicla' ? '🚲 ' : '🚇 ') + m.id + ' · ' + m.nombre);
    this.alGuardar?.();
    return true;
  }

  completar(id, { auto = false } = {}) {
    const m = this.misiones.find(x => x.id === id);
    if (!m || this.prog.hechas.includes(m.id)) return false;
    this.prog.hechas.push(m.id);
    const premio = Number(m.recompensas?.[this.cfg.moneda] || 0);
    if (premio > 0) this.guardado[this.cfg.moneda] = (this.guardado[this.cfg.moneda] || 0) + premio;
    const sig = this.misiones.find(x => !this.prog.hechas.includes(x.id)) || null;
    this.prog.activa = sig ? sig.id : null;
    this._ultimoHud = '';
    this._actualizarHudMision();
    this.hud?.avisar?.('✓ ' + m.id + ' cumplida · +' + premio + ' ' + this.cfg.monedaSimbolo);
    this.alCompletar?.(m, { auto });
    if (auto && sig) {
      const ls = (sig.dialogos_ids || []).map(d => this.lineas.get(d)).filter(Boolean).map(l => ({ personaje: l.personaje, texto: l.texto }));
      if (ls.length && this.hud?.hablar) this.hud.hablar(ls);
    }
    this.alGuardar?.();
    return true;
  }

  abrirDiario(alCerrar = null, alActivar = null) {
    if (!this.hud?.abrirPanel) return null;
    const { cfg } = this;
    const saldo = Math.round(this.guardado[cfg.moneda] || 0);
    const conVoz = vozDisponible();
    const filas = this.misiones.map(m => {
      const hecha = this.prog.hechas.includes(m.id);
      const activa = this.prog.activa === m.id;
      const premio = Number(m.recompensas?.[cfg.moneda] || 0);
      const sub = m.oficio || m.modo_transporte || '';
      const zonasTxt = m.zonas?.length ? m.zonas.map(etiquetaZona).join(', ') : '';
      const pr = !hecha ? this.progresoMision(m) : null;
      const btnLeer = conVoz ? `<button class="b48" data-ed-leer="${m.id}" aria-label="Leer en voz alta ${m.id} ${m.nombre}">🔊 Leer</button>` : '';
      return `<div class="ed-mision${activa ? ' activa' : ''}${hecha ? ' hecha' : ''}">`
        + `<div class="ed-m-cab"><b>${m.id} · ${m.nombre}</b><span>${premio} ${cfg.monedaSimbolo}</span></div>`
        + `<small>${sub}${zonasTxt ? ' · ' + zonasTxt : ''}</small>`
        + `<p>${m.objetivo}</p>`
        + (pr?.texto ? `<small class="ed-prog">Meta en el valle: ${pr.texto}</small>` : '')
        + `<div class="ed-m-acc">`
        + `<button class="b48" data-ed-act="${m.id}">${activa ? '▶ Escuchar guía' : '▶ Activar'}</button>`
        + btnLeer
        /* 6‑dic: una misión con meta medible se cumple sola al llegar a la meta (cuadro y registrarViaje); el botón de
           completar a mano daba el premio sin rodar ni viajar. Queda solo para las misiones sin meta medible */
        + (hecha ? `<span class="ed-ok">✓ Cumplida</span>` : METAS_EDICION[m.id] ? `<span class="ed-sola">Se cumple sola al llegar a la meta (+${premio} ${cfg.monedaSimbolo})</span>` : `<button class="b48 primario" data-ed-fin="${m.id}">✓ Completar (+${premio} ${cfg.monedaSimbolo})</button>`)
        + `</div></div>`;
    }).join('');
    const html = `<p class="d">${cfg.edicion} · Saldo: <b>${saldo.toLocaleString('es-CO')} ${cfg.monedaSimbolo}</b> · ${this.prog.hechas.length}/${this.misiones.length} completadas.</p><div class="ed-lista">${filas}</div>`;
    const cuerpo = this.hud.abrirPanel(cfg.historiaTitulo + ' · ' + cfg.nombre, html, alCerrar);
    for (const b of cuerpo.querySelectorAll('[data-ed-act]')) {
      b.onclick = () => { this.hud.alCerrarPanel = null; this.hud.cerrarPanel(); (alActivar || alCerrar)?.(); this.activar(b.dataset.edAct); };
    }
    for (const b of cuerpo.querySelectorAll('[data-ed-leer]')) {
      b.onclick = () => {
        const m = this.misiones.find(x => x.id === b.dataset.edLeer);
        if (m) leerEnVoz(`${m.id}. ${m.nombre}. ${m.objetivo}`, { siempre: true });
      };
    }
    for (const b of cuerpo.querySelectorAll('[data-ed-fin]')) {
      b.onclick = () => { this.completar(b.dataset.edFin); this.abrirDiario(alCerrar, alActivar); };
    }
    return cuerpo;
  }

  estado() {
    const act = this.misionActiva();
    return {
      id: this.cfg.id,
      nombre: this.cfg.nombre,
      moneda: this.cfg.moneda,
      saldo: Math.round(this.guardado[this.cfg.moneda] || 0),
      guia: this.cfg.guia,
      total: this.misiones.length,
      hechas: this.prog.hechas.length,
      activa: this.prog.activa,
      progreso: act && !this.prog.hechas.includes(act.id) ? this.progresoMision(act)?.texto || null : null,
      stats: {
        bici_m: Math.round(this.prog.stats.bici_m),
        ciclovia_m: Math.round(this.prog.stats.ciclovia_m),
        viajes: this.prog.stats.viajes,
        barrios: this.prog.stats.barrios.length,
        estaciones: this.prog.stats.estaciones.length
      }
    };
  }
}
