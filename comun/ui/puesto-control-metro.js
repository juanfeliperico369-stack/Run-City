/* El Metro · Panel 2D «Puesto de Control (agujas)» (Ronda 6-dic § 2.2)
   Módulo puro de interfaz ferroviaria + controlador DOM desacoplado de la simulación de trenes:
   - Sin dependencias externas: funciona en navegador y se prueba directo en Node.
   - Lectura accesible por forma además del color (A-4):
       Señales: ● Vía libre (verde), ◆ Precaución (ámbar), ■ Alto (rojo).
       Agujas:  ━ Recto, ⑂ Desvío.
   - Contrato limpio de eventos para conectar la lógica de despacho:
       cambiar_aguja, cambiar_senal, despachar_tren, seleccionar_linea, pausar y cerrar. */

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Math.max(0, Math.round(Number(v))) : d);

export const ASPECTOS_SENAL = Object.freeze({
  verde: Object.freeze({ id: 'verde', forma: '●', etiqueta: 'Vía libre', siguiente: 'ambar' }),
  ambar: Object.freeze({ id: 'ambar', forma: '◆', etiqueta: 'Precaución', siguiente: 'rojo' }),
  rojo: Object.freeze({ id: 'rojo', forma: '■', etiqueta: 'Alto', siguiente: 'verde' })
});

export const POSICIONES_AGUJA = Object.freeze({
  recto: Object.freeze({ id: 'recto', forma: '━', etiqueta: 'Recto', siguiente: 'desvio' }),
  desvio: Object.freeze({ id: 'desvio', forma: '⑂', etiqueta: 'Desvío', siguiente: 'recto' })
});

export const LINEAS_CONTROL = Object.freeze([
  { id: 'A', placa: 'A', nombre: 'Línea A', tramo: 'Niquía – La Estrella', estaciones: ['Niquía', 'Acevedo', 'Prado', 'San Antonio', 'Poblado', 'La Estrella'] },
  { id: 'B', placa: 'B', nombre: 'Línea B', tramo: 'San Antonio – San Javier', estaciones: ['San Antonio', 'Cisneros', 'Suramericana', 'Estadio', 'Floresta', 'San Javier'] },
  { id: 'T', placa: 'T', nombre: 'Tranvía T', tramo: 'San Antonio – Oriente', estaciones: ['San Antonio', 'San José', 'Bicentenario', 'Buenos Aires', 'Miraflores', 'Oriente'] }
]);

export const ACCIONES_PUESTO_CONTROL = Object.freeze([
  'cambiar_aguja',
  'cambiar_senal',
  'despachar_tren',
  'seleccionar_linea',
  'pausar',
  'cerrar'
]);

export function estadoDemoPuestoControl() {
  return {
    hora: '06:40',
    puntualidadPct: 96,
    creditos: 85,
    despachos: 12,
    pausado: false,
    lineaActiva: 'A',
    mensajeRosalba: 'Buen turno en el Puesto de Control. Revisa la aguja de San Antonio antes de dar vía libre al tren A-04.',
    agujas: [
      { id: 'ag-san-antonio', linea: 'A', nombre: 'Aguja San Antonio', detalle: 'Empalme central A / B', posicion: 'recto', senal: 'ambar' },
      { id: 'ag-acevedo', linea: 'A', nombre: 'Empalme Acevedo', detalle: 'Retorno norte y patios', posicion: 'desvio', senal: 'verde' },
      { id: 'ag-estadio', linea: 'B', nombre: 'Cambio Estadio', detalle: 'Paso hacia San Javier', posicion: 'recto', senal: 'verde' },
      { id: 'ag-miraflores', linea: 'T', nombre: 'Cruce Miraflores', detalle: 'Rampa hacia Oriente', posicion: 'recto', senal: 'rojo' }
    ],
    trenes: [
      { id: 'A-04', linea: 'A', estacion: 'San Antonio', destino: 'La Estrella', estado: 'listo', retrasoMin: 0 },
      { id: 'A-07', linea: 'A', estacion: 'Acevedo', destino: 'Niquía', estado: 'en_via', retrasoMin: 1 },
      { id: 'B-02', linea: 'B', estacion: 'Estadio', destino: 'San Javier', estado: 'listo', retrasoMin: 0 },
      { id: 'T-03', linea: 'T', estacion: 'Buenos Aires', destino: 'Oriente', estado: 'listo', retrasoMin: 0 }
    ]
  };
}

export function htmlPanelPuestoControl(estadoEntrada = {}) {
  const e = { ...estadoDemoPuestoControl(), ...estadoEntrada };
  const lineaObj = LINEAS_CONTROL.find(l => l.id === e.lineaActiva) || LINEAS_CONTROL[0];
  const agujas = (Array.isArray(e.agujas) ? e.agujas : []).filter(a => a.linea === lineaObj.id);
  const trenes = (Array.isArray(e.trenes) ? e.trenes : []).filter(t => t.linea === lineaObj.id);
  const ocupadas = new Set(trenes.map(t => t.estacion));
  const retenidos = (Array.isArray(e.agujas) ? e.agujas : []).filter(a => a.senal === 'rojo').length;

  /* 7‑dic (Claude B, aditivo): e.avisos[linea] marca la pestaña de otra línea que pide atención (un tren listo, uno detenido, uno
     que va para el patio): una marca fija, sin parpadeo (A‑6), y dicha en voz alta */
  const tabsHtml = LINEAS_CONTROL.map(l => {
    const sel = l.id === lineaObj.id, aviso = !sel && !!(e.avisos && e.avisos[l.id]);
    return `<button type="button" role="tab" class="pc-tab${aviso ? ' aviso' : ''}" aria-selected="${sel ? 'true' : 'false'}"${aviso ? ` aria-label="${esc(l.nombre)} · pide atención"` : ''} data-accion="seleccionar_linea" data-linea="${esc(l.id)}"><span class="pc-tab-placa ${esc(l.placa)}" aria-hidden="true">${esc(l.placa)}</span><span>${esc(l.nombre)}</span>${aviso ? '<span class="pc-tab-aviso" aria-hidden="true">!</span>' : ''}</button>`;
  }).join('');

  const nodosHtml = lineaObj.estaciones.map(est => {
    const hayTren = ocupadas.has(est);
    return `<div class="pc-nodo${hayTren ? ' ocupado' : ''}">
      <span class="pc-punto" aria-hidden="true">${hayTren ? '▶' : ''}</span>
      <span class="pc-nodo-nom">${esc(est)}</span>
    </div>`;
  }).join('');

  const agujasHtml = agujas.map(ag => {
    const pos = POSICIONES_AGUJA[ag.posicion] || POSICIONES_AGUJA.recto;
    const sen = ASPECTOS_SENAL[ag.senal] || ASPECTOS_SENAL.verde;
    return `<article class="pc-card" data-aguja-card="${esc(ag.id)}">
      <div class="pc-card-top">
        <div>
          <h4 class="pc-card-nom">${esc(ag.nombre)}</h4>
          <span class="pc-card-det">${esc(ag.detalle)}</span>
        </div>
        <span class="pc-badge ${esc(sen.id)}"><span aria-hidden="true">${sen.forma}</span>${esc(sen.etiqueta)}</span>
      </div>
      <div class="pc-fila-btn">
        <button type="button" class="pc-btn ${pos.id === 'desvio' ? 'azul' : ''}" data-accion="cambiar_aguja" data-aguja="${esc(ag.id)}">${pos.forma} Aguja: ${esc(pos.etiqueta)}</button>
        <button type="button" class="pc-btn ${sen.id === 'ambar' ? 'ambar' : sen.id === 'verde' ? 'verde' : ''}" data-accion="cambiar_senal" data-aguja="${esc(ag.id)}">${sen.forma} Cambiar señal</button>
      </div>
    </article>`;
  }).join('') || '<p class="pc-rosalba">Sin agujas activas en esta línea.</p>';

  const trenesHtml = trenes.map(tr => {
    const listo = tr.estado === 'listo';
    const badgeClase = tr.retrasoMin > 0 ? 'ambar' : 'verde';
    const badgeTxt = tr.retrasoMin > 0 ? `◆ +${num(tr.retrasoMin)} min` : '● A tiempo';
    return `<article class="pc-card" data-tren-card="${esc(tr.id)}">
      <div class="pc-card-top">
        <div>
          <h4 class="pc-card-nom">Tren ${esc(tr.id)} · ${esc(tr.estacion)}</h4>
          <span class="pc-card-det">Rumbo a ${esc(tr.destino)}</span>
        </div>
        <span class="pc-badge ${badgeClase}">${esc(badgeTxt)}</span>
      </div>
      <div class="pc-fila-btn">
        <button type="button" class="pc-btn ${listo ? 'verde' : ''}" data-accion="despachar_tren" data-tren="${esc(tr.id)}"${listo ? '' : ' disabled'}>${listo ? '▶ Despachar tren' : esc(tr.textoEstado || '● En marcha')}</button>
      </div>
    </article>`;
  }).join('') || '<p class="pc-rosalba">No hay trenes en plataforma en esta línea.</p>';

  return `<section class="pc-panel" role="region" aria-label="Puesto de Control ferroviario de El Metro">
    <header class="pc-barra">
      <div class="pc-titulo-wrap">
        <h2 class="pc-titulo">Puesto de Control · Agujas</h2>
        <p class="pc-sub">
          <span>Operación ${esc(e.hora)}</span>
          <span>${esc(lineaObj.tramo)}</span>
          <span class="pc-creditos" aria-label="Créditos ganados">◈ ${num(e.creditos)}</span>
        </p>
      </div>
      <div class="pc-acciones-top">
        <button type="button" class="pc-btn-ico" data-accion="pausar" aria-label="${e.pausado ? 'Reanudar operación' : 'Pausar operación'}" aria-pressed="${e.pausado ? 'true' : 'false'}">${e.pausado ? '▶' : '❚❚'}</button>
        <button type="button" class="pc-btn-ico" data-accion="cerrar" aria-label="Salir del Puesto de Control">✕</button>
      </div>
    </header>
    <div class="pc-cuerpo">
      <aside class="pc-lateral" aria-label="Líneas e indicadores">
        <div class="pc-lineas" role="tablist" aria-label="Seleccionar línea del sistema">${tabsHtml}</div>
        <div class="pc-kpis">
          <div class="pc-kpi ok"><span class="pc-kpi-n">${num(e.puntualidadPct)}%</span><span class="pc-kpi-etq">Puntual</span></div>
          <div class="pc-kpi"><span class="pc-kpi-n">${num(e.despachos)}</span><span class="pc-kpi-etq">Salidas</span></div>
          <div class="pc-kpi ${retenidos > 0 ? 'aviso' : ''}"><span class="pc-kpi-n">${retenidos}</span><span class="pc-kpi-etq">En alto</span></div>
        </div>
        <p class="pc-rosalba" role="status" aria-live="polite"><b>Rosalba:</b>${esc(e.mensajeRosalba)}</p>
      </aside>
      <div class="pc-principal">
        <div class="pc-sinoptico" aria-label="Diagrama sinóptico de ${esc(lineaObj.nombre)}">
          <h3 class="pc-sec-tit">Sinóptico · ${esc(lineaObj.nombre)} (${esc(lineaObj.tramo)})</h3>
          <div class="pc-via">${nodosHtml}</div>
        </div>
        <div>
          <h3 class="pc-sec-tit">Agujas y señales</h3>
          <div class="pc-grid">${agujasHtml}</div>
        </div>
        <div>
          <h3 class="pc-sec-tit">Trenes en despacho</h3>
          <div class="pc-grid">${trenesHtml}</div>
        </div>
      </div>
    </div>
  </section>`;
}

export function montarPuestoControlMetro(contenedor, { estadoInicial = estadoDemoPuestoControl(), alAccion = null } = {}) {
  let estado = { ...estadoInicial };
  const dibujar = () => {
    contenedor.innerHTML = htmlPanelPuestoControl(estado);
  };
  const alClick = ev => {
    const btn = ev.target.closest('button[data-accion]');
    if (!btn || btn.disabled) return;
    const evento = {
      tipo: btn.dataset.accion,
      lineaId: btn.dataset.linea || estado.lineaActiva,
      agujaId: btn.dataset.aguja || null,
      trenId: btn.dataset.tren || null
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
