/* EnCicla · Panel 2D de Sala de Control («Monitoreo», Ronda 6-dic § 2.1)
   Módulo puro de interfaz + controlador DOM desacoplado de la lógica de simulación:
   - Sin dependencias externas: funciona en navegador y se prueba directo en Node.
   - Lectura accesible por forma además del color (A-4): ● Estable, ▲ Llena, ▼ Vacía, ◆ Falla, ■ Cerrada.
   - Contrato limpio de acciones para conectar el simulador de turnos: despachar_balance, enviar_tecnico,
     abrir_estacion, filtrar_zona, pausar y cerrar. */

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Math.max(0, Math.round(Number(v))) : d);

export const ESTADOS_ESTACION = Object.freeze({
  ok: Object.freeze({ id: 'ok', forma: '●', etiqueta: 'Estable', accion: null }),
  llena: Object.freeze({ id: 'llena', forma: '▲', etiqueta: 'Llena', accion: 'despachar_balance', textoAccion: 'Retirar bicis (balance)' }),
  vacia: Object.freeze({ id: 'vacia', forma: '▼', etiqueta: 'Vacía', accion: 'despachar_balance', textoAccion: 'Llevar bicis (balance)' }),
  falla: Object.freeze({ id: 'falla', forma: '◆', etiqueta: 'Falla', accion: 'enviar_tecnico', textoAccion: 'Enviar técnico' }),
  cerrada: Object.freeze({ id: 'cerrada', forma: '■', etiqueta: 'Cerrada', accion: 'abrir_estacion', textoAccion: 'Abrir estación' })
});

export const ZONAS_MONITOREO = Object.freeze([
  { id: 'todas', nombre: 'Todas' },
  { id: 'centro', nombre: 'Centro' },
  { id: 'sur', nombre: 'Sur / Poblado' },
  { id: 'occidente', nombre: 'Occidente' },
  { id: 'norte', nombre: 'Norte' }
]);

export const ACCIONES_MONITOREO = Object.freeze([
  'despachar_balance',
  'enviar_tecnico',
  'abrir_estacion',
  'filtrar_zona',
  'pausar',
  'cerrar'
]);

export function estadoDemoMonitoreo() {
  return {
    hora: '07:15',
    novedad: 'Pico y placa · Mayor demanda hacia el Centro',
    hojas: 145,
    pausado: false,
    zonaActiva: 'todas',
    camionesLibres: 2,
    tecnicosLibres: 2,
    mensajeGomez: '¡Pilas en la sala! Si una estación queda vacía o llena, despacha el camión de balance antes de que se arme fila.',
    estaciones: [
      { id: 'parque-berrio', nombre: 'Parque Berrío', zona: 'centro', zonaNombre: 'Centro', bicis: 0, capacidad: 18, estado: 'vacia', enCamino: '' },
      { id: 'universidad', nombre: 'Ciudad Universitaria', zona: 'norte', zonaNombre: 'Norte', bicis: 16, capacidad: 16, estado: 'llena', enCamino: '' },
      { id: 'estadio', nombre: 'Unidad Deportiva', zona: 'occidente', zonaNombre: 'Occidente', bicis: 7, capacidad: 14, estado: 'falla', enCamino: '' },
      { id: 'parques-rio', nombre: 'Parques del Río', zona: 'centro', zonaNombre: 'Centro', bicis: 9, capacidad: 16, estado: 'ok', enCamino: '' },
      { id: 'poblado-parque', nombre: 'Parque El Poblado', zona: 'sur', zonaNombre: 'Sur / Poblado', bicis: 11, capacidad: 14, estado: 'cerrada', enCamino: '' },
      { id: 'laureles-primer', nombre: 'Primer Parque Laureles', zona: 'occidente', zonaNombre: 'Occidente', bicis: 8, capacidad: 14, estado: 'ok', enCamino: '' }
    ]
  };
}

function claseBotonAccion(estadoId) {
  if (estadoId === 'vacia') return 'urgente';
  if (estadoId === 'llena') return 'primario';
  if (estadoId === 'falla') return 'tecnico';
  if (estadoId === 'cerrada') return 'abrir';
  return '';
}

export function htmlPanelMonitoreo(estadoEntrada = {}) {
  const e = { ...estadoDemoMonitoreo(), ...estadoEntrada };
  const lista = Array.isArray(e.estaciones) ? e.estaciones : [];
  const total = lista.length;
  const alertas = lista.filter(s => s.estado && s.estado !== 'ok').length;
  const pctOk = total ? Math.round(((total - alertas) / total) * 100) : 100;
  const filtradas = e.zonaActiva && e.zonaActiva !== 'todas'
    ? lista.filter(s => s.zona === e.zonaActiva)
    : lista;

  const tabsHtml = ZONAS_MONITOREO.map(z => {
    const activo = (e.zonaActiva || 'todas') === z.id;
    return `<button type="button" role="tab" class="mon-tab" aria-selected="${activo ? 'true' : 'false'}" data-accion="filtrar_zona" data-zona="${esc(z.id)}">${esc(z.nombre)}</button>`;
  }).join('');

  const tarjetasHtml = filtradas.map(st => {
    const meta = ESTADOS_ESTACION[st.estado] || ESTADOS_ESTACION.ok;
    const cap = Math.max(1, num(st.capacidad, 14));
    const bicis = Math.min(cap, num(st.bicis, 0));
    const libres = Math.max(0, cap - bicis);
    const pct = Math.round((bicis / cap) * 100);
    const sinRecurso =
      (meta.accion === 'despachar_balance' && num(e.camionesLibres, 0) <= 0) ||
      (meta.accion === 'enviar_tecnico' && num(e.tecnicosLibres, 0) <= 0);
    const botonHtml = st.enCamino
      ? `<button type="button" class="mon-btn" disabled>${esc(st.enCamino)}</button>`
      : meta.accion
        ? `<button type="button" class="mon-btn ${claseBotonAccion(meta.id)}" data-accion="${esc(meta.accion)}" data-estacion="${esc(st.id)}"${sinRecurso ? ' disabled' : ''}>${esc(meta.textoAccion)}</button>`
        : `<button type="button" class="mon-btn" disabled>● Operando normal</button>`;

    return `<article class="mon-est ${esc(meta.id)}" data-estacion-card="${esc(st.id)}">
      <div class="mon-est-top">
        <div>
          <h3 class="mon-est-nom">${esc(st.nombre)}</h3>
          <span class="mon-est-zona">${esc(st.zonaNombre || st.zona || 'Valle')}</span>
        </div>
        <span class="mon-badge ${esc(meta.id)}"><span aria-hidden="true">${meta.forma}</span>${esc(meta.etiqueta)}</span>
      </div>
      <div class="mon-ocup" aria-label="${bicis} bicicletas y ${libres} anclajes libres">
        <span>${bicis}/${cap} bicis</span>
        <span class="mon-barra-pista" aria-hidden="true"><i class="mon-barra-lleno" style="width:${pct}%"></i></span>
        <span>${libres} lib.</span>
      </div>
      <div class="mon-est-acciones">${botonHtml}</div>
    </article>`;
  }).join('') || '<p class="mon-gomez">No hay estaciones registradas en esta zona.</p>';

  return `<section class="mon-panel" role="region" aria-label="Sala de control Monitoreo EnCicla">
    <header class="mon-barra">
      <div class="mon-titulo-wrap">
        <h2 class="mon-titulo">Sala de control · Monitoreo</h2>
        <p class="mon-sub">
          <span>Turno ${esc(e.hora)}</span>
          <span>Red ${pctOk}% operativa</span>
        </p>
      </div>
      <div class="mon-acciones-top">
        <button type="button" class="mon-btn-ico" data-accion="pausar" aria-label="${e.pausado ? 'Reanudar turno' : 'Pausar turno'}" aria-pressed="${e.pausado ? 'true' : 'false'}">${e.pausado ? '▶' : '❚❚'}</button>
        <button type="button" class="mon-btn-ico" data-accion="cerrar" aria-label="Salir de Monitoreo">✕</button>
      </div>
    </header>
    <div class="mon-cuerpo">
      <aside class="mon-resumen" aria-label="Resumen operativo y filtros">
        <div class="mon-novedad">
          <span><strong>Novedad:</strong> ${esc(e.novedad)}</span>
          <span class="mon-hojas" aria-label="Hojas ganadas">❦ ${num(e.hojas)}</span>
        </div>
        <div class="mon-kpis">
          <div class="mon-kpi"><span class="mon-kpi-n">${num(e.camionesLibres)}</span><span class="mon-kpi-etq">Balance</span></div>
          <div class="mon-kpi"><span class="mon-kpi-n">${num(e.tecnicosLibres)}</span><span class="mon-kpi-etq">Técnicos</span></div>
          <div class="mon-kpi ${alertas > 0 ? 'alerta' : ''}"><span class="mon-kpi-n">${alertas}</span><span class="mon-kpi-etq">Alertas</span></div>
        </div>
        <div class="mon-filtros" role="tablist" aria-label="Filtrar estaciones por zona">${tabsHtml}</div>
      </aside>
      <div class="mon-lista-wrap">
        <p class="mon-gomez" role="status" aria-live="polite"><b>Gómez:</b>${esc(e.mensajeGomez)}</p>
        <div class="mon-grid">${tarjetasHtml}</div>
      </div>
    </div>
  </section>`;
}

export function montarMonitoreoEncicla(contenedor, { estadoInicial = estadoDemoMonitoreo(), alAccion = null } = {}) {
  let estado = { ...estadoInicial };
  const dibujar = () => {
    contenedor.innerHTML = htmlPanelMonitoreo(estado);
  };
  const alClick = ev => {
    const btn = ev.target.closest('button[data-accion]');
    if (!btn || btn.disabled) return;
    const evento = {
      tipo: btn.dataset.accion,
      estacionId: btn.dataset.estacion || null,
      zona: btn.dataset.zona || null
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
