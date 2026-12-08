/* EnCicla · Panel 2D de Taller «Mecánico» (vista lateral · Ronda 6-dic § 2.1)
   Módulo puro de interfaz + controlador DOM desacoplado de la lógica de turnos:
   - Plano vectorial SVG en vista lateral de bicicleta pública (sin logotipos ajenos ni recursos externos).
   - Lectura por forma además del color (A-4): ● Lista, ▲ Avería, ◆ Ajuste.
   - 4 herramientas táctiles (>= 48 px) y 5 piezas diagnosticables listas para conectar el simulador. */

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Math.max(0, Math.round(Number(v))) : d);

export const ESTADOS_PIEZA = Object.freeze({
  ok: Object.freeze({ id: 'ok', forma: '●', etiqueta: 'Lista', color: '#26824b' }),
  averia: Object.freeze({ id: 'averia', forma: '▲', etiqueta: 'Avería', color: '#b83c24' }),
  desgaste: Object.freeze({ id: 'desgaste', forma: '◆', etiqueta: 'Ajuste', color: '#8a4b00' })
});

export const HERRAMIENTAS_TALLER = Object.freeze([
  { id: 'parche', icono: '🩹', nombre: 'Parche y bomba', sirvePara: ['rueda_del'] },
  { id: 'llave', icono: '🔧', nombre: 'Llave Allen', sirvePara: ['frenos', 'sillin'] },
  { id: 'aceite', icono: '💧', nombre: 'Aceite y tensor', sirvePara: ['cadena'] },
  { id: 'probador', icono: '⚡', nombre: 'Probador LED', sirvePara: ['luces'] }
]);

export const ACCIONES_MECANICO = Object.freeze([
  'seleccionar_herramienta',
  'aplicar_en_pieza',
  'siguiente_bici',
  'pausar',
  'cerrar'
]);

/* Coordenadas en el plano lateral SVG (viewBox 0 0 360 190) para resaltar cada pieza */
const PUNTOS_SVG = Object.freeze({
  rueda_del: { x: 274, y: 126 },
  frenos: { x: 244, y: 58 },
  cadena: { x: 158, y: 128 },
  sillin: { x: 132, y: 52 },
  luces: { x: 284, y: 66 }
});

export function estadoDemoMecanico() {
  return {
    biciCodigo: 'Bici #104',
    estacionOrigen: 'Parque Berrío',
    relojSeg: 75,
    hojas: 120,
    racha: 2,
    pausado: false,
    herramientaActiva: 'parche',
    mensajeGomez: '¡Al taller! Selecciona la herramienta correcta y repara las piezas marcadas antes de que cierre el turno.',
    piezas: [
      { id: 'rueda_del', nombre: 'Rueda delantera', detalle: 'Llanta pinchada sin presión', estado: 'averia', herramientaIdeal: 'parche' },
      { id: 'cadena', nombre: 'Cadena y tensor', detalle: 'Cadena floja y reseca', estado: 'desgaste', herramientaIdeal: 'aceite' },
      { id: 'frenos', nombre: 'Frenos y guayas', detalle: 'Pastilla desajustada', estado: 'desgaste', herramientaIdeal: 'llave' },
      { id: 'sillin', nombre: 'Sillín y abrazadera', detalle: 'Altura firme y segura', estado: 'ok', herramientaIdeal: 'llave' },
      { id: 'luces', nombre: 'Canasta y farola LED', detalle: 'Luz frontal en orden', estado: 'ok', herramientaIdeal: 'probador' }
    ]
  };
}

function svgBicicletaLateral(piezas) {
  const marcadores = piezas.map(p => {
    const pt = PUNTOS_SVG[p.id];
    if (!pt) return '';
    const meta = ESTADOS_PIEZA[p.estado] || ESTADOS_PIEZA.ok;
    return `<g aria-hidden="true">
      <circle cx="${pt.x}" cy="${pt.y}" r="14" fill="${meta.color}" stroke="#ffffff" stroke-width="2.5"/>
      <text x="${pt.x}" y="${pt.y + 4.5}" text-anchor="middle" font-size="13" font-weight="900" fill="#ffffff">${meta.forma}</text>
    </g>`;
  }).join('');

  return `<svg class="mec-svg" viewBox="0 0 360 190" role="img" aria-label="Vista lateral de bicicleta pública en banco de taller">
    <rect x="0" y="168" width="360" height="8" rx="4" fill="#c9dcd2"/>
    <!-- Rueda trasera y delantera -->
    <circle cx="94" cy="126" r="40" fill="none" stroke="#1e272c" stroke-width="9"/>
    <circle cx="94" cy="126" r="32" fill="none" stroke="#9eb2a8" stroke-width="2"/>
    <circle cx="94" cy="126" r="6" fill="#3b4952"/>
    <circle cx="274" cy="126" r="40" fill="none" stroke="#1e272c" stroke-width="9"/>
    <circle cx="274" cy="126" r="32" fill="none" stroke="#9eb2a8" stroke-width="2"/>
    <circle cx="274" cy="126" r="6" fill="#3b4952"/>
    <!-- Cuadro paso bajo en azul y verde (sin logos) -->
    <path d="M94 126 L160 126 L236 74 L274 126 M94 126 L142 74 L160 126 M142 74 L132 54 M236 74 L228 46 L252 46" fill="none" stroke="#186db7" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M160 126 L222 86" fill="none" stroke="#26824b" stroke-width="7" stroke-linecap="round"/>
    <!-- Cadena, plato y sillín -->
    <circle cx="160" cy="126" r="11" fill="#3b4952"/>
    <line x1="94" y1="133" x2="160" y2="136" stroke="#222a2e" stroke-width="3" stroke-dasharray="5 3"/>
    <rect x="116" y="46" width="32" height="9" rx="4" fill="#1e272c"/>
    <!-- Canasta delantera y farola -->
    <rect x="256" y="54" width="34" height="24" rx="4" fill="none" stroke="#455660" stroke-width="4"/>
    <circle cx="292" cy="68" r="5" fill="#f2b705" stroke="#1e272c" stroke-width="1.5"/>
    ${marcadores}
  </svg>`;
}

export function htmlPanelMecanico(estadoEntrada = {}) {
  const e = { ...estadoDemoMecanico(), ...estadoEntrada };
  const piezas = Array.isArray(e.piezas) ? e.piezas : [];
  const pendientes = piezas.filter(p => p.estado !== 'ok').length;
  const listaCompleta = pendientes === 0;
  const seg = num(e.relojSeg, 0);
  const mm = String(Math.floor(seg / 60)).padStart(2, '0');
  const ss = String(seg % 60).padStart(2, '0');

  const herrHtml = HERRAMIENTAS_TALLER.map(h => {
    const sel = e.herramientaActiva === h.id;
    return `<button type="button" role="radio" class="mec-herr" aria-checked="${sel ? 'true' : 'false'}" data-accion="seleccionar_herramienta" data-herramienta="${esc(h.id)}"><span aria-hidden="true">${h.icono}</span><span>${esc(h.nombre)}</span></button>`;
  }).join('');

  const piezasHtml = piezas.map(p => {
    const meta = ESTADOS_PIEZA[p.estado] || ESTADOS_PIEZA.ok;
    const claseBtn = p.estado === 'averia' ? 'reparar' : p.estado === 'desgaste' ? 'ajustar' : '';
    const textoBtn = p.estado === 'ok' ? '● Lista' : (p.estado === 'averia' ? 'Reparar' : 'Ajustar');
    return `<article class="mec-pieza" data-pieza-card="${esc(p.id)}">
      <div class="mec-pieza-info">
        <h4 class="mec-pieza-nom">${esc(p.nombre)}</h4>
        <span class="mec-pieza-det">${esc(p.detalle)}</span>
        <span class="mec-badge ${esc(meta.id)}"><span aria-hidden="true">${meta.forma}</span>${esc(meta.etiqueta)}</span>
      </div>
      <button type="button" class="mec-btn ${claseBtn}" data-accion="aplicar_en_pieza" data-pieza="${esc(p.id)}"${p.estado === 'ok' ? ' disabled' : ''}>${textoBtn}</button>
    </article>`;
  }).join('');

  /* en el juego (Claude B, 7‑dic): el botón dice lo que paga (premioEntrega), y mientras falten piezas queda su lugar, sin la
     acción, para que las herramientas no salten de sitio cuando aparece */
  const premio = e.premioEntrega != null ? num(e.premioEntrega, 20) : 20;
  const botonSiguiente = listaCompleta
    ? `<button type="button" class="mec-btn siguiente" data-accion="siguiente_bici">✓ Entregar bici y seguir (+${premio} Hojas)</button>`
    : e.turnoSeg != null ? `<button type="button" class="mec-btn siguiente espera" disabled>Entregar bici · ${pendientes === 1 ? 'falta 1 pieza' : `faltan ${pendientes} piezas`}</button>` : '';

  return `<section class="mec-panel" role="region" aria-label="Taller Mecánico de EnCicla">
    <header class="mec-barra">
      <div class="mec-tit-wrap">
        <h2 class="mec-tit">Taller · Mecánico</h2>
        <p class="mec-sub">
          ${e.turnoSeg != null ? `<span class="mec-turno" aria-label="Tiempo del turno">⏱ ${Math.floor(num(e.turnoSeg) / 60)}:${String(num(e.turnoSeg) % 60).padStart(2, '0')}</span>` : ''}
          ${e.progreso ? `<span aria-label="Bicis reparadas">🔧 ${esc(e.progreso)}</span>` : ''}
          <span>Racha ${num(e.racha)}</span>
          <span class="mec-hojas" aria-label="Hojas ganadas">❦ ${num(e.hojas)}</span>
        </p>
      </div>
      <div class="mec-top-btn">
        <button type="button" class="mec-btn-ico" data-accion="pausar" aria-label="${e.pausado ? 'Reanudar taller' : 'Pausar taller'}" aria-pressed="${e.pausado ? 'true' : 'false'}">${e.pausado ? '▶' : '❚❚'}</button>
        <button type="button" class="mec-btn-ico" data-accion="cerrar" aria-label="Salir del taller">✕</button>
      </div>
    </header>
    <div class="mec-cuerpo">
      <div class="mec-taller">
        <div class="mec-ficha-bici">
          <span>${esc(e.biciCodigo)} · ${esc(e.estacionOrigen)}</span>
          <span class="mec-reloj${e.turnoSeg != null && seg <= 5 && !listaCompleta ? ' apurada' : ''}" aria-label="${e.turnoSeg != null ? 'La bici espera' : 'Tiempo restante'}">${e.turnoSeg != null && seg <= 5 && !listaCompleta ? '⌛ ' : ''}${mm}:${ss}</span>
        </div>
        <div class="mec-plano-wrap">${svgBicicletaLateral(piezas)}</div>
        <p class="mec-gomez" role="status" aria-live="polite"><b>Gómez:</b>${esc(e.mensajeGomez)}</p>
      </div>
      <div class="mec-controles">
        ${botonSiguiente}
        <div>
          <h3 class="mec-sec-tit">1. Elige herramienta</h3>
          <div class="mec-herramientas" role="radiogroup" aria-label="Herramientas del taller">${herrHtml}</div>
        </div>
        <div>
          <h3 class="mec-sec-tit">2. Aplica en las piezas (${pendientes} pendientes)</h3>
          <div class="mec-piezas">${piezasHtml}</div>
        </div>
      </div>
    </div>
  </section>`;
}

export function montarMecanicoEncicla(contenedor, { estadoInicial = estadoDemoMecanico(), alAccion = null } = {}) {
  let estado = { ...estadoInicial };
  const dibujar = () => {
    contenedor.innerHTML = htmlPanelMecanico(estado);
  };
  const alClick = ev => {
    const btn = ev.target.closest('button[data-accion]');
    if (!btn || btn.disabled) return;
    const evento = {
      tipo: btn.dataset.accion,
      herramientaId: btn.dataset.herramienta || estado.herramientaActiva,
      piezaId: btn.dataset.pieza || null
    };
    if (typeof alAccion === 'function') alAccion(evento, estado);
  };
  contenedor.addEventListener('click', alClick);
  dibujar();
  return {
    actualizar(nuevoEstado) {
      estado = { ...estado, ...nuevoEstado };
      dibujar();
    },
    destruir() {
      contenedor.removeEventListener('click', alClick);
      contenedor.innerHTML = '';
    }
  };
}
