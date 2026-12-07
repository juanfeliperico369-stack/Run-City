/* EnCicla · Panel 2D «Bodega» (Clasificar repuestos · Ronda 6-dic § 2.1)
   Módulo puro de interfaz + controlador DOM desacoplado compatible con PanelOficio (juego/src/modos/oficios.js):
   - 4 cajas con formas A-4 únicas (● Rodaje, ▲ Transmisión, ◆ Frenos y dirección, ■ Luces y chasis)
     + acción dedicada ✕ Descarte para repuestos dañados.
   - Ilustraciones vectoriales SVG integradas para los repuestos (cero dependencias ni marcas ajenas).
   - Contrato limpio de acciones: clasificar_en_caja, descartar_pieza, pausar y cerrar. */

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Math.max(0, Math.round(Number(v))) : d);

export const CAJAS_BODEGA = Object.freeze([
  Object.freeze({ id: 'rodaje', forma: '●', nombre: 'Rodaje', ejemplos: 'Llantas, rines y neumáticos' }),
  Object.freeze({ id: 'transmision', forma: '▲', nombre: 'Transmisión', ejemplos: 'Cadenas, pedales y piñones' }),
  Object.freeze({ id: 'frenos', forma: '◆', nombre: 'Frenos y dirección', ejemplos: 'Guayas, zapatas y manubrios' }),
  Object.freeze({ id: 'electrico', forma: '■', nombre: 'Luces y chasis', ejemplos: 'Farolas LED, canastas y sillines' })
]);

export const ACCIONES_BODEGA = Object.freeze([
  'clasificar_en_caja',
  'descartar_pieza',
  'pausar',
  'cerrar'
]);

function svgRepuesto(icono = 'llanta', danado = false) {
  const trazo = danado ? '#b83c24' : '#186db7';
  const acento = danado ? '#7d2515' : '#26824b';
  let dibujo = '';
  if (icono === 'cadena') {
    dibujo = `<rect x="12" y="27" width="48" height="18" rx="9" fill="none" stroke="${trazo}" stroke-width="6"/>
      <circle cx="22" cy="36" r="4" fill="${acento}"/><circle cx="36" cy="36" r="4" fill="${acento}"/><circle cx="50" cy="36" r="4" fill="${acento}"/>`;
  } else if (icono === 'freno') {
    dibujo = `<path d="M18 52 Q36 12 54 52" fill="none" stroke="${trazo}" stroke-width="6" stroke-linecap="round"/>
      <rect x="12" y="46" width="14" height="10" rx="3" fill="${acento}"/><rect x="46" y="46" width="14" height="10" rx="3" fill="${acento}"/>`;
  } else if (icono === 'farola') {
    dibujo = `<rect x="14" y="24" width="28" height="24" rx="6" fill="${trazo}"/>
      <polygon points="44,28 60,18 60,54 44,44" fill="#f2b705" stroke="#162921" stroke-width="2"/>`;
  } else if (icono === 'sillin') {
    dibujo = `<path d="M14 34 Q36 24 58 34 L52 44 L18 42 Z" fill="${trazo}"/>
      <rect x="32" y="42" width="8" height="18" rx="2" fill="${acento}"/>`;
  } else if (icono === 'pedal') {
    dibujo = `<rect x="14" y="28" width="44" height="16" rx="4" fill="${trazo}"/>
      <line x1="18" y1="36" x2="54" y2="36" stroke="#ffffff" stroke-width="3" stroke-dasharray="6 4"/>`;
  } else {
    /* llanta / rueda por defecto */
    dibujo = `<circle cx="36" cy="36" r="24" fill="none" stroke="#162921" stroke-width="7"/>
      <circle cx="36" cy="36" r="16" fill="none" stroke="${trazo}" stroke-width="3"/>
      <circle cx="36" cy="36" r="5" fill="${acento}"/>`;
  }
  const marcaDano = danado
    ? `<line x1="14" y1="14" x2="58" y2="58" stroke="#b83c24" stroke-width="4" stroke-linecap="round"/>`
    : '';
  return `<svg class="bod-svg" viewBox="0 0 72 72" aria-hidden="true">${dibujo}${marcaDano}</svg>`;
}

export function estadoDemoBodega() {
  return {
    relojSeg: 90,
    hojas: 95,
    racha: 3,
    combo: 2,
    aciertos: 6,
    total: 7,
    pausado: false,
    mensajeGomez: '¡Orden en la bodega! Envía cada repuesto apto a su estante y saca a reciclaje las piezas dañadas.',
    conteoCajas: { rodaje: 2, transmision: 2, frenos: 1, electrico: 1 },
    piezaActual: {
      id: 'rep-01',
      nombre: 'Neumático reforzado 26"',
      nota: 'Lote nuevo · listo para estación',
      categoria: 'rodaje',
      icono: 'llanta',
      danado: false
    },
    proximas: [
      { id: 'rep-02', nombre: 'Cadena antioxidante', categoria: 'transmision', icono: 'cadena', danado: false },
      { id: 'rep-03', nombre: 'Guaya de freno rota', categoria: 'frenos', icono: 'freno', danado: true },
      { id: 'rep-04', nombre: 'Farola LED frontal', categoria: 'electrico', icono: 'farola', danado: false }
    ]
  };
}

export function htmlPanelBodega(estadoEntrada = {}) {
  const e = { ...estadoDemoBodega(), ...estadoEntrada };
  const seg = num(e.relojSeg, 0);
  const mm = String(Math.floor(seg / 60)).padStart(2, '0');
  const ss = String(seg % 60).padStart(2, '0');
  const actual = e.piezaActual || null;
  const conteos = e.conteoCajas || {};
  const proximas = Array.isArray(e.proximas) ? e.proximas.slice(0, 3) : [];
  const pctPrecision = e.total > 0 ? Math.round((num(e.aciertos) / num(e.total, 1)) * 100) : 100;

  const actualHtml = actual
    ? `<div class="bod-pieza-actual" data-repuesto-actual="${esc(actual.id)}">
        <div class="bod-svg-wrap">${svgRepuesto(actual.icono, Boolean(actual.danado))}</div>
        <div>
          <h3 class="bod-pieza-nom">${esc(actual.nombre)}</h3>
          <p class="bod-pieza-nota">${esc(actual.nota || (actual.danado ? 'No apto · requiere reciclaje' : 'Repuesto verificado'))}</p>
          <span class="bod-estado ${actual.danado ? 'danado' : 'apto'}">${actual.danado ? '✕ Dañado · Descarte' : '● Apto para estante'}</span>
        </div>
      </div>`
    : `<div class="bod-pieza-actual"><div class="bod-svg-wrap">${svgRepuesto('llanta', false)}</div><div><h3 class="bod-pieza-nom">Banda al día</h3><p class="bod-pieza-nota">No quedan repuestos pendientes en el turno.</p></div></div>`;

  const colaHtml = proximas.length
    ? `<div class="bod-cola" aria-label="Próximos repuestos"><span>Siguen:</span>${proximas.map(p => `<span class="bod-chip-cola">${p.danado ? '✕ ' : ''}${esc(p.nombre)}</span>`).join('')}</div>`
    : '';

  const cajasHtml = CAJAS_BODEGA.map(c => {
    const n = num(conteos[c.id], 0);
    return `<button type="button" class="bod-caja ${esc(c.id)}" data-accion="clasificar_en_caja" data-caja="${esc(c.id)}" data-repuesto="${esc(actual?.id || '')}"${actual ? '' : ' disabled'}>
      <span class="bod-caja-top">
        <span class="bod-caja-forma" aria-hidden="true">${c.forma}</span>
        <span class="bod-caja-n">${n} uds.</span>
      </span>
      <span class="bod-caja-nom">${esc(c.nombre)}</span>
      <span class="bod-caja-ej">${esc(c.ejemplos)}</span>
    </button>`;
  }).join('');

  return `<section class="bod-panel" role="region" aria-label="Bodega de repuestos de EnCicla">
    <header class="bod-barra">
      <div class="bod-tit-wrap">
        <h2 class="bod-tit">Bodega · Repuestos</h2>
        <p class="bod-sub">
          <span>Combo ×${Math.max(1, num(e.combo, 1))}</span>
          <span>Precisión ${pctPrecision}%</span>
          <span class="bod-hojas" aria-label="Hojas ganadas">❦ ${num(e.hojas)}</span>
        </p>
      </div>
      <div class="bod-top-btn">
        <button type="button" class="bod-btn-ico" data-accion="pausar" aria-label="${e.pausado ? 'Reanudar bodega' : 'Pausar bodega'}" aria-pressed="${e.pausado ? 'true' : 'false'}">${e.pausado ? '▶' : '❚❚'}</button>
        <button type="button" class="bod-btn-ico" data-accion="cerrar" aria-label="Salir de la bodega">✕</button>
      </div>
    </header>
    <div class="bod-cuerpo">
      <div class="bod-banda">
        <div class="bod-kpis">
          <div class="bod-kpi"><span class="bod-kpi-n">${mm}:${ss}</span><span class="bod-kpi-etq">Tiempo</span></div>
          <div class="bod-kpi"><span class="bod-kpi-n">${num(e.racha)}</span><span class="bod-kpi-etq">Racha</span></div>
          <div class="bod-kpi"><span class="bod-kpi-n">${num(e.aciertos)}/${num(e.total)}</span><span class="bod-kpi-etq">En orden</span></div>
        </div>
        ${actualHtml}
        ${colaHtml}
      </div>
      <div class="bod-estantes">
        <p class="bod-gomez" role="status" aria-live="polite"><b>Gómez:</b>${esc(e.mensajeGomez)}</p>
        <h3 class="bod-sec-tit">Elige el estante correspondiente</h3>
        <div class="bod-grid-cajas">${cajasHtml}</div>
        <button type="button" class="bod-descarte" data-accion="descartar_pieza" data-repuesto="${esc(actual?.id || '')}"${actual ? '' : ' disabled'}>✕ Enviar a reciclaje / revisión (piezas dañadas)</button>
      </div>
    </div>
  </section>`;
}

export function montarBodegaEncicla(contenedor, { estadoInicial = estadoDemoBodega(), alAccion = null } = {}) {
  let estado = { ...estadoInicial };
  const dibujar = () => {
    contenedor.innerHTML = htmlPanelBodega(estado);
  };
  const alClick = ev => {
    const btn = ev.target.closest('button[data-accion]');
    if (!btn || btn.disabled) return;
    const evento = {
      tipo: btn.dataset.accion,
      cajaId: btn.dataset.caja || null,
      piezaId: btn.dataset.repuesto || null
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
