/* EnCicla · Panel 2D «Supervisor» (Turno completo encadenando oficios · Ronda 6-dic § 2.1)
   Módulo puro de interfaz + evaluador de turno + controlador DOM compatible con PanelOficio
   (juego/src/modos/oficios.js):
   - Conecta los 5 frentes de EnCicla con formas A-4 únicas: ● Anfitrión, ▲ Mecánico, ◆ Bodega,
     ■ Sala de Control y ★ Balance.
   - Sin marcas ajenas ni recursos externos; SVG sinóptico propio del estado de los 5 frentes.
   - Eventos limpios: abrir_oficio, abrir_siguiente_urgente, cerrar_turno, nuevo_turno, pausar y cerrar. */

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Math.max(0, Math.round(Number(v))) : d);

export const OFICIOS_SUPERVISOR = Object.freeze([
  Object.freeze({
    id: 'anfitrion',
    forma: '●',
    nombre: 'Anfitrión',
    resumen: 'Fila de estaciones y entregas',
    textoAbrir: 'Abrir frente Anfitrión',
    colorSvg: '#186db7'
  }),
  Object.freeze({
    id: 'mecanico',
    forma: '▲',
    nombre: 'Mecánico',
    resumen: 'Frenos, cadenas y llantas',
    textoAbrir: 'Abrir frente Mecánico',
    colorSvg: '#217a46'
  }),
  Object.freeze({
    id: 'bodega',
    forma: '◆',
    nombre: 'Bodega',
    resumen: 'Clasificación de repuestos',
    textoAbrir: 'Abrir frente Bodega',
    colorSvg: '#633c9e'
  }),
  Object.freeze({
    id: 'monitoreo',
    forma: '■',
    nombre: 'Sala de Control',
    resumen: 'Red de 16 estaciones',
    textoAbrir: 'Abrir Sala de Control',
    colorSvg: '#0e6378'
  }),
  Object.freeze({
    id: 'balance',
    forma: '★',
    nombre: 'Balance',
    resumen: 'Camión de reparto de bicis',
    textoAbrir: 'Despachar camión de Balance',
    colorSvg: '#8a4b00'
  })
]);

export const ACCIONES_SUPERVISOR = Object.freeze([
  'abrir_oficio',
  'abrir_siguiente_urgente',
  'cerrar_turno',
  'nuevo_turno',
  'pausar',
  'cerrar'
]);

export function estadoDemoSupervisor() {
  return {
    jornada: 'Turno de la mañana · 06:30',
    novedadDia: 'Ciclovía en la Avenida El Poblado: alta demanda en estaciones del sur.',
    relojSeg: 195,
    hojas: 220,
    turnosCompletados: 1,
    turnoCerrado: false,
    pausado: false,
    mensajeGomez: 'Como supervisor tienes la foto completa del sistema. Atiende primero los frentes urgentes para cerrar el turno en verde.',
    frentes: {
      anfitrion: { saludPct: 48, detalle: 'Estación Estadio con 3 personas esperando', cumplido: false },
      mecanico: { saludPct: 62, detalle: '2 bicicletas en banco por freno trasero', cumplido: false },
      bodega: { saludPct: 84, detalle: 'Cajas de pedales y guayas surtidas', cumplido: true },
      monitoreo: { saludPct: 74, detalle: '14 de 16 estaciones operando estables', cumplido: false },
      balance: { saludPct: 36, detalle: 'Estación Universidad casi sin bicis', cumplido: false }
    }
  };
}

/**
 * Evalúa el estado global del turno de Supervisor: índice de servicio,
 * urgencias activas, frentes cumplidos, prioridad sugerida y si está listo para cierre.
 */
export function evaluarTurnoSupervisor(estadoEntrada = {}) {
  const base = estadoDemoSupervisor();
  const frentesMapa = { ...base.frentes, ...(estadoEntrada.frentes || {}) };

  const lista = OFICIOS_SUPERVISOR.map(meta => {
    const raw = frentesMapa[meta.id] || { saludPct: 50, detalle: meta.resumen, cumplido: false };
    const saludPct = Math.min(100, num(raw.saludPct, 50));
    const cumplido = Boolean(raw.cumplido) || saludPct >= 85;
    const nivel = cumplido ? 'al_dia' : saludPct < 55 ? 'urgente' : 'atencion';
    const simboloEstado = nivel === 'al_dia' ? '✓' : nivel === 'urgente' ? '!' : '◔';
    const etiquetaEstado = nivel === 'al_dia' ? 'Al día' : nivel === 'urgente' ? 'Urgente' : 'En marcha';
    return {
      ...meta,
      saludPct,
      detalle: raw.detalle || meta.resumen,
      cumplido,
      nivel,
      simboloEstado,
      etiquetaEstado
    };
  });

  const suma = lista.reduce((acc, f) => acc + f.saludPct, 0);
  const indiceGlobalPct = Math.round(suma / lista.length);
  const urgentes = lista.filter(f => f.nivel === 'urgente').length;
  const cumplidos = lista.filter(f => f.cumplido).length;
  const pendientes = lista.filter(f => !f.cumplido).sort((a, b) => a.saludPct - b.saludPct);
  const oficioPrioritario = pendientes[0] || null;
  const turnoListoParaCierre = cumplidos === lista.length || (indiceGlobalPct >= 82 && urgentes === 0);

  return {
    lista,
    indiceGlobalPct,
    urgentes,
    cumplidos,
    totalFrentes: lista.length,
    oficioPrioritario,
    turnoListoParaCierre
  };
}

function svgTableroSupervisor(ev) {
  const nodos = ev.lista.map((f, i) => {
    const x = 38 + i * 71;
    const y = 52;
    const trazo = f.nivel === 'urgente' ? '#b33224' : f.nivel === 'atencion' ? '#8a4b00' : '#217a46';
    const relleno = f.cumplido ? '#217a46' : f.colorSvg;
    const barraW = Math.round((f.saludPct / 100) * 44);
    const lineaSig = i < ev.lista.length - 1
      ? `<line x1="${x + 20}" y1="${y}" x2="${x + 51}" y2="${y}" stroke="${f.cumplido ? '#217a46' : '#8ea89b'}" stroke-width="3" stroke-dasharray="${f.cumplido ? '' : '5 3'}"/>`
      : '';
    return `<g aria-hidden="true">
      ${lineaSig}
      <circle cx="${x}" cy="${y}" r="20" fill="${relleno}" stroke="${trazo}" stroke-width="3.5"/>
      <text x="${x}" y="${y + 6}" text-anchor="middle" font-size="16" font-weight="800" fill="#ffffff">${f.forma}</text>
      <rect x="${x - 22}" y="80" width="44" height="7" rx="3.5" fill="#d7e7df"/>
      <rect x="${x - 22}" y="80" width="${barraW}" height="7" rx="3.5" fill="${trazo}"/>
      <text x="${x}" y="100" text-anchor="middle" font-size="10" font-weight="800" fill="#152b22">${f.simboloEstado} ${f.saludPct}%</text>
    </g>`;
  }).join('');

  return `<svg class="sup-svg" viewBox="0 0 360 110" role="img" aria-label="Sinóptico del turno de Supervisor: servicio global al ${ev.indiceGlobalPct} por ciento, ${ev.cumplidos} de ${ev.totalFrentes} frentes al día">
    <rect x="0" y="0" width="360" height="110" rx="8" fill="#f6fbf8"/>
    <text x="180" y="18" text-anchor="middle" font-size="10.5" font-weight="800" fill="#344e43">RED OPERATIVA · 5 FRENTES ENCADENADOS</text>
    ${nodos}
  </svg>`;
}

export function htmlPanelSupervisor(estadoEntrada = {}) {
  const e = { ...estadoDemoSupervisor(), ...estadoEntrada };
  const ev = evaluarTurnoSupervisor(e);
  const seg = num(e.relojSeg, 0);
  const mm = String(Math.floor(seg / 60)).padStart(2, '0');
  const ss = String(seg % 60).padStart(2, '0');

  const claseIndice = ev.urgentes > 0 ? 'critico' : ev.indiceGlobalPct >= 80 ? 'ok' : 'alerta';
  const claseUrg = ev.urgentes > 0 ? 'critico' : 'ok';

  let botonPrincipal = '';
  if (e.turnoCerrado) {
    botonPrincipal = `<button type="button" class="sup-btn-principal cerrado" data-accion="nuevo_turno">▶ Iniciar siguiente turno del valle</button>`;
  } else if (ev.turnoListoParaCierre) {
    botonPrincipal = `<button type="button" class="sup-btn-principal" data-accion="cerrar_turno">★ Cerrar turno de Supervisor (+❦ 50)</button>`;
  } else if (ev.oficioPrioritario) {
    botonPrincipal = `<button type="button" class="sup-btn-principal urgente" data-accion="abrir_siguiente_urgente" data-oficio="${esc(ev.oficioPrioritario.id)}">▶ Atender prioritario: ${ev.oficioPrioritario.forma} ${esc(ev.oficioPrioritario.nombre)}</button>`;
  }

  // Ordenar por urgencia para que lo crítico quede siempre arriba en el móvil
  const ordenados = [...ev.lista].sort((a, b) => Number(a.cumplido) - Number(b.cumplido) || a.saludPct - b.saludPct);

  const tarjetasHtml = ordenados.map(f => {
    const textoBtn = f.cumplido ? `✓ Revisar ${f.nombre} (al día)` : f.textoAbrir;
    return `<article class="sup-tarjeta ${f.nivel}" data-oficio-card="${esc(f.id)}">
      <div class="sup-tar-top">
        <div>
          <h4 class="sup-tar-nom"><span aria-hidden="true">${f.forma}</span> ${esc(f.nombre)}</h4>
          <p class="sup-tar-det">${esc(f.detalle)}</p>
        </div>
        <span class="sup-badge ${f.nivel}"><span aria-hidden="true">${f.simboloEstado}</span> ${esc(f.etiquetaEstado)}</span>
      </div>
      <div class="sup-salud" aria-label="Estado de ${esc(f.nombre)} ${f.saludPct} por ciento">
        <span>Estado</span>
        <span class="sup-salud-pista" aria-hidden="true"><i class="sup-salud-lleno ${f.nivel}" style="width:${f.saludPct}%"></i></span>
        <span>${f.saludPct}%</span>
      </div>
      <button type="button" class="sup-btn-oficio ${esc(f.id)}${f.cumplido ? ' al_dia' : ''}" data-accion="abrir_oficio" data-oficio="${esc(f.id)}">${esc(textoBtn)}</button>
    </article>`;
  }).join('');

  return `<section class="sup-panel" role="region" aria-label="Modo Supervisor de turno completo en EnCicla">
    <header class="sup-barra">
      <div class="sup-tit-wrap">
        <h2 class="sup-tit">Supervisor · ${esc(e.jornada)}</h2>
        <p class="sup-sub">
          <span>Turnos ${num(e.turnosCompletados)}</span>
          <span>Al día ${ev.cumplidos}/${ev.totalFrentes}</span>
          <span class="sup-hojas" aria-label="Hojas ganadas">❦ ${num(e.hojas)}</span>
        </p>
      </div>
      <div class="sup-top-btn">
        <button type="button" class="sup-btn-ico" data-accion="pausar" aria-label="${e.pausado ? 'Reanudar turno' : 'Pausar turno'}" aria-pressed="${e.pausado ? 'true' : 'false'}">${e.pausado ? '▶' : '❚❚'}</button>
        <button type="button" class="sup-btn-ico" data-accion="cerrar" aria-label="Salir de Supervisor">✕</button>
      </div>
    </header>
    <div class="sup-cuerpo">
      <div class="sup-resumen">
        <div class="sup-kpis">
          <div class="sup-kpi"><span class="sup-kpi-n">${mm}:${ss}</span><span class="sup-kpi-etq">Tiempo</span></div>
          <div class="sup-kpi"><span class="sup-kpi-n ${claseIndice}">${ev.indiceGlobalPct}%</span><span class="sup-kpi-etq">Servicio</span></div>
          <div class="sup-kpi"><span class="sup-kpi-n ${claseUrg}">${ev.urgentes}</span><span class="sup-kpi-etq">Urgentes</span></div>
        </div>
        <div class="sup-svg-wrap">${svgTableroSupervisor(ev)}</div>
        <p class="sup-novedad">☀ Novedad del día: ${esc(e.novedadDia)}</p>
      </div>
      <div class="sup-frentes-wrap">
        <p class="sup-gomez" role="status" aria-live="polite"><b>Gómez:</b>${esc(e.mensajeGomez)}</p>
        ${botonPrincipal}
        <h3 class="sup-sec-tit">Frentes del turno (por prioridad)</h3>
        <div class="sup-lista">${tarjetasHtml}</div>
      </div>
    </div>
  </section>`;
}

export function montarSupervisorEncicla(contenedor, { estadoInicial = estadoDemoSupervisor(), alAccion = null } = {}) {
  let estado = {
    ...estadoInicial,
    frentes: { ...(estadoInicial.frentes || {}) }
  };
  const dibujar = () => {
    const activo = document.activeElement;
    const accionFoco = activo && contenedor.contains(activo) ? activo.dataset?.accion : null;
    const oficioFoco = activo && contenedor.contains(activo) ? activo.dataset?.oficio : null;
    contenedor.innerHTML = htmlPanelSupervisor(estado);
    if (accionFoco) {
      const sel = oficioFoco
        ? `button[data-accion="${accionFoco}"][data-oficio="${oficioFoco}"]`
        : `button[data-accion="${accionFoco}"]`;
      const sig = contenedor.querySelector(sel) || contenedor.querySelector('button[data-accion]:not(:disabled)');
      if (sig) sig.focus({ preventScroll: true });
    }
  };
  const alClick = ev => {
    const btn = ev.target.closest('button[data-accion]');
    if (!btn || btn.disabled) return;
    const evento = {
      tipo: btn.dataset.accion,
      oficioId: btn.dataset.oficio || null
    };
    if (typeof alAccion === 'function') alAccion(evento, estado);
  };
  contenedor.addEventListener('click', alClick);
  dibujar();
  return {
    actualizar(nuevoEstado) {
      estado = {
        ...estado,
        ...nuevoEstado,
        frentes: nuevoEstado?.frentes ? { ...estado.frentes, ...nuevoEstado.frentes } : estado.frentes
      };
      dibujar();
    },
    destruir() {
      contenedor.removeEventListener('click', alClick);
      contenedor.innerHTML = '';
    }
  };
}
