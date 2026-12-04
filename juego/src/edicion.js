/* Run City · Fase 5 (R5 y R6 de docs/PLAN-RUN-CITY.md) · Motor de ediciones derivadas (EnCicla y El Metro).
   Comparte el mundo 3D único del Valle de Aburrá, la física arcade y Motor City sin duplicar mapas ni motor:
   - EnCicla (?edicion=encicla): moneda única Hojas (❦), guía Gómez, 11 encargos/oficios (E-01..E-11), arranque en bici en Parque Berrío.
   - El Metro (?edicion=metro): moneda única Créditos (◈), guía Rosalba, 8 capítulos multimodales (T-01..T-08), arranque en San Antonio (A/B/T).
   - Ranura de guardado aislada ('encicla' / 'metro') para nunca mezclar ni pisar la partida de Run City. */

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

export function detectarEdicion(busqueda = typeof location !== 'undefined' ? location.search : '', doc = typeof document !== 'undefined' ? document : null) {
  const q = new URLSearchParams(busqueda).get('edicion');
  const meta = doc?.querySelector?.('meta[name="run-city-edicion"]')?.content;
  const id = (q || meta || '').toLowerCase().trim();
  return EDICIONES[id] || null;
}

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

export class EdicionDerivada {
  constructor({ datos, guardado, hud, alGuardar = null, doc = typeof document !== 'undefined' ? document : null } = {}) {
    this.cfg = datos.cfg;
    this.identidad = datos.identidad;
    this.misiones = datos.misiones || [];
    this.lineas = new Map((datos.guion || []).map(l => [l.id, l]));
    this.guardado = guardado;
    this.hud = hud;
    this.alGuardar = alGuardar;
    this.doc = doc;
    if (!guardado.edicionProg || typeof guardado.edicionProg !== 'object') {
      guardado.edicionProg = { activa: this.misiones[0]?.id || null, hechas: [], bienvenidaVista: false };
    }
    this.prog = guardado.edicionProg;
    if (!Array.isArray(this.prog.hechas)) this.prog.hechas = [];
    if (!this.prog.activa && this.misiones.length) this.prog.activa = this.misiones[0].id;
  }

  aplicarIdentidad() {
    const doc = this.doc;
    if (!doc) return;
    const { cfg, identidad } = this;
    doc.title = cfg.titulo;
    doc.body.classList.add('ed-' + cfg.id);
    const r = doc.documentElement.style;
    const pal = identidad?.identidad_visual?.paleta || {};
    if (cfg.id === 'encicla') {
      r.setProperty('--primario', pal.primario || '#1E88E5');
      r.setProperty('--accion', pal.secundario_hoja || '#2E9E5B');
    } else if (cfg.id === 'metro') {
      r.setProperty('--primario', pal.primario_linea || '#00875A');
      r.setProperty('--accion', pal.acento_aviso || '#F2B705');
    }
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

  alEntrar() {
    const { cfg } = this;
    if (!this.prog.bienvenidaVista) {
      const ls = cfg.bienvenida.map(id => this.lineas.get(id)).filter(Boolean).map(l => ({ personaje: l.personaje, texto: l.texto }));
      if (ls.length && this.hud?.hablar) this.hud.hablar(ls);
      this.prog.bienvenidaVista = true;
      this.alGuardar?.();
    }
    const act = this.misionActiva();
    if (act && this.hud?.mision) this.hud.mision({ nombre: act.id + ' · ' + act.nombre, paso: act.objetivo });
    this.hud?.avisar?.(cfg.avisoInicio);
  }

  activar(id) {
    const m = this.misiones.find(x => x.id === id);
    if (!m) return false;
    this.prog.activa = m.id;
    const ls = (m.dialogos_ids || []).map(d => this.lineas.get(d)).filter(Boolean).map(l => ({ personaje: l.personaje, texto: l.texto }));
    if (ls.length && this.hud?.hablar) this.hud.hablar(ls);
    if (this.hud?.mision) this.hud.mision({ nombre: m.id + ' · ' + m.nombre, paso: m.objetivo });
    this.hud?.avisar?.((this.cfg.id === 'encicla' ? '🚲 ' : '🚇 ') + m.id + ' · ' + m.nombre);
    this.alGuardar?.();
    return true;
  }

  completar(id) {
    const m = this.misiones.find(x => x.id === id);
    if (!m || this.prog.hechas.includes(m.id)) return false;
    this.prog.hechas.push(m.id);
    const premio = Number(m.recompensas?.[this.cfg.moneda] || 0);
    if (premio > 0) this.guardado[this.cfg.moneda] = (this.guardado[this.cfg.moneda] || 0) + premio;
    const sig = this.misiones.find(x => !this.prog.hechas.includes(x.id)) || null;
    this.prog.activa = sig ? sig.id : null;
    if (this.hud?.mision) this.hud.mision(sig ? { nombre: sig.id + ' · ' + sig.nombre, paso: sig.objetivo } : null);
    this.hud?.avisar?.('✓ ' + m.id + ' cumplida · +' + premio + ' ' + this.cfg.monedaSimbolo);
    this.alGuardar?.();
    return true;
  }

  abrirDiario(alCerrar = null, alActivar = null) {
    if (!this.hud?.abrirPanel) return null;
    const { cfg } = this;
    const saldo = Math.round(this.guardado[cfg.moneda] || 0);
    const filas = this.misiones.map(m => {
      const hecha = this.prog.hechas.includes(m.id);
      const activa = this.prog.activa === m.id;
      const premio = Number(m.recompensas?.[cfg.moneda] || 0);
      const sub = m.oficio || m.modo_transporte || '';
      return `<div class="ed-mision${activa ? ' activa' : ''}${hecha ? ' hecha' : ''}">`
        + `<div class="ed-m-cab"><b>${m.id} · ${m.nombre}</b><span>${premio} ${cfg.monedaSimbolo}</span></div>`
        + `<small>${sub}${m.zonas?.length ? ' · ' + m.zonas.join(', ') : ''}</small>`
        + `<p>${m.objetivo}</p>`
        + `<div class="ed-m-acc">`
        + `<button class="b48" data-ed-act="${m.id}">${activa ? '▶ Escuchar guía' : '▶ Activar'}</button>`
        + (hecha ? `<span class="ed-ok">✓ Cumplida</span>` : `<button class="b48 primario" data-ed-fin="${m.id}">✓ Completar (+${premio} ${cfg.monedaSimbolo})</button>`)
        + `</div></div>`;
    }).join('');
    const html = `<p class="d">${cfg.edicion} · Saldo: <b>${saldo.toLocaleString('es-CO')} ${cfg.monedaSimbolo}</b> · ${this.prog.hechas.length}/${this.misiones.length} completadas.</p><div class="ed-lista">${filas}</div>`;
    const cuerpo = this.hud.abrirPanel(cfg.historiaTitulo + ' · ' + cfg.nombre, html, alCerrar);
    for (const b of cuerpo.querySelectorAll('[data-ed-act]')) {
      b.onclick = () => { this.hud.alCerrarPanel = null; this.hud.cerrarPanel(); (alActivar || alCerrar)?.(); this.activar(b.dataset.edAct); };
    }
    for (const b of cuerpo.querySelectorAll('[data-ed-fin]')) {
      b.onclick = () => { this.completar(b.dataset.edFin); this.abrirDiario(alCerrar, alActivar); };
    }
    return cuerpo;
  }

  estado() {
    return {
      id: this.cfg.id,
      nombre: this.cfg.nombre,
      moneda: this.cfg.moneda,
      saldo: Math.round(this.guardado[this.cfg.moneda] || 0),
      guia: this.cfg.guia,
      total: this.misiones.length,
      hechas: this.prog.hechas.length,
      activa: this.prog.activa
    };
  }
}
