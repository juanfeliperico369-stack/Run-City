/* EnCicla · Panel 2D «Anfitrión» (Atender a la gente en la estación · Ronda 6-dic § 2.1)
   Módulo puro de interfaz + controlador DOM compatible con PanelOficio (juego/src/modos/oficios.js):
   - Vista panorámica SVG de la estación con anclajes libres/ocupados (cero logotipos ni recursos externos).
   - 4 tipos de solicitud con formas A-4 únicas: ● Préstamo, ▲ Devolución, ◆ Ruta / mapa, ■ Falla.
   - Contrato limpio de eventos: entregar_bici, recibir_bici, orientar_usuario, revisar_bici, pedir_balance,
     pausar y cerrar.
   - Aditivo (7‑dic, Claude B, la revisión de la tarjeta del original): si la persona trae `tarjeta` ({ numero, activa, motivo }),
     se muestra con ✓ o ✕ y aparece «✋ Negar con amabilidad» (negar_prestamo). Con `camionSeg`, el botón de balance dice cuánto
     falta para que llegue el camión. Sin esos campos, el panel queda igual que antes. */

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Math.max(0, Math.round(Number(v))) : d);

export const TIPOS_SOLICITUD = Object.freeze({
  prestamo: Object.freeze({ id: 'prestamo', forma: '●', etiqueta: 'Sacar bici', accion: 'entregar_bici', textoAccion: 'Entregar bicicleta' }),
  devolucion: Object.freeze({ id: 'devolucion', forma: '▲', etiqueta: 'Devolver bici', accion: 'recibir_bici', textoAccion: 'Recibir y anclar bici' }),
  orientacion: Object.freeze({ id: 'orientacion', forma: '◆', etiqueta: 'Pedir ruta', accion: 'orientar_usuario', textoAccion: 'Dar indicaciones de ciclorruta' }),
  revision: Object.freeze({ id: 'revision', forma: '■', etiqueta: 'Reportar falla', accion: 'revisar_bici', textoAccion: 'Apartar bici para taller' })
});

export const ACCIONES_ANFITRION = Object.freeze([
  'entregar_bici',
  'recibir_bici',
  'orientar_usuario',
  'revisar_bici',
  'pedir_balance',
  'negar_prestamo',
  'pausar',
  'cerrar'
]);

function svgPanoramaEstacion(bicis, capacidad, enFila) {
  const ranuras = 8;
  const llenas = Math.round((Math.min(bicis, capacidad) / Math.max(1, capacidad)) * ranuras);
  const anclajes = Array.from({ length: ranuras }, (_, i) => {
    const x = 36 + i * 36;
    const ocupada = i < llenas;
    const biciSvg = ocupada
      ? `<circle cx="${x + 6}" cy="84" r="7" fill="none" stroke="#186db7" stroke-width="3"/>
         <circle cx="${x + 22}" cy="84" r="7" fill="none" stroke="#186db7" stroke-width="3"/>
         <path d="M${x + 6} 84 L${x + 14} 73 L${x + 22} 84" fill="none" stroke="#26824b" stroke-width="3" stroke-linecap="round"/>`
      : `<rect x="${x + 11}" y="76" width="6" height="16" rx="2" fill="#8fa99b"/>`;
    return `<g aria-hidden="true">
      <rect x="${x}" y="90" width="28" height="6" rx="2" fill="#3a4c44"/>
      ${biciSvg}
    </g>`;
  }).join('');

  return `<svg class="anf-svg" viewBox="0 0 360 112" role="img" aria-label="Vista panorámica de la estación con ${bicis} de ${capacidad} bicicletas y ${enFila} personas en fila">
    <rect x="0" y="96" width="360" height="16" fill="#cde0d6"/>
    <!-- Cubierta ligera de estación de Las Bicis (sin marcas ajenas) -->
    <rect x="14" y="22" width="332" height="10" rx="4" fill="#186db7"/>
    <rect x="14" y="32" width="332" height="5" fill="#26824b"/>
    <rect x="20" y="37" width="8" height="59" fill="#3a4c44"/>
    <rect x="332" y="37" width="8" height="59" fill="#3a4c44"/>
    ${anclajes}
  </svg>`;
}

export function estadoDemoAnfitrion() {
  return {
    estacion: 'Estación Estadio',
    relojSeg: 110,
    bicis: 6,
    capacidad: 12,
    hojas: 110,
    atendidos: 5,
    satisfaccionPct: 94,
    pausado: false,
    mensajeGomez: '¡Buena energía en el punto! Atiende primero a quien tenga menos paciencia y mantén anclajes disponibles.',
    fila: [
      { id: 'u-01', nombre: 'Camila R.', tipo: 'prestamo', frase: 'Voy para la universidad por la ciclorruta de la 70.', pacienciaPct: 78 },
      { id: 'u-02', nombre: 'Don Hernán', tipo: 'devolucion', frase: 'Ya terminé mi diligencia, ¿me recibes la bici?', pacienciaPct: 52 },
      { id: 'u-03', nombre: 'Mateo P.', tipo: 'orientacion', frase: '¿Cómo empalmo hacia Parques del Río desde acá?', pacienciaPct: 86 }
    ]
  };
}

/* la tarjeta de quien pide prestado (aditivo): ✓ activa o ✕ con la sanción, para que el color no sea lo único que avise (A‑4) */
function tarjetaHtml(u) {
  const t = u?.tarjeta; if (!t) return '';
  return `<p class="anf-tarjeta ${t.activa ? 'activa' : 'sancion'}">🪪 Tarjeta ${esc(t.numero)} · ${t.activa ? '✓ Activa' : '✕ ' + esc(t.motivo || 'Con sanción')}</p>`;
}

export function htmlPanelAnfitrion(estadoEntrada = {}) {
  const e = { ...estadoDemoAnfitrion(), ...estadoEntrada };
  const cap = Math.max(1, num(e.capacidad, 12));
  const bicis = Math.min(cap, num(e.bicis, 0));
  const libres = Math.max(0, cap - bicis);
  const seg = num(e.relojSeg, 0);
  const mm = String(Math.floor(seg / 60)).padStart(2, '0');
  const ss = String(seg % 60).padStart(2, '0');
  const fila = Array.isArray(e.fila) ? e.fila : [];
  const necesitaBalance = bicis === 0 || libres === 0;

  const usuariosHtml = fila.map(u => {
    const meta = TIPOS_SOLICITUD[u.tipo] || TIPOS_SOLICITUD.orientacion;
    const pac = Math.min(100, num(u.pacienciaPct, 100));
    const clasePac = pac <= 35 ? 'baja' : pac <= 65 ? 'media' : '';
    const bloqueado =
      (meta.accion === 'entregar_bici' && bicis <= 0) ||
      (meta.accion === 'recibir_bici' && libres <= 0);
    const textoBtn = bloqueado
      ? (meta.accion === 'entregar_bici' ? 'Sin bicicletas (pide balance)' : 'Sin anclajes libres (pide balance)')
      : meta.textoAccion;

    return `<article class="anf-usuario" data-usuario-card="${esc(u.id)}">
      <div class="anf-usu-top">
        <div>
          <h4 class="anf-usu-nom">${esc(u.nombre)}</h4>
          <p class="anf-usu-frase">«${esc(u.frase)}»</p>
        </div>
        <span class="anf-badge ${esc(meta.id)}"><span aria-hidden="true">${meta.forma}</span>${esc(meta.etiqueta)}</span>
      </div>
      <div class="anf-pac" aria-label="Paciencia ${pac} por ciento">
        <span>Paciencia</span>
        <span class="anf-pac-pista" aria-hidden="true"><i class="anf-pac-lleno ${clasePac}" style="width:${pac}%"></i></span>
        <span>${pac}%</span>
      </div>
      ${tarjetaHtml(u)}
      <button type="button" class="anf-btn ${esc(meta.id)}" data-accion="${esc(meta.accion)}" data-usuario="${esc(u.id)}"${bloqueado ? ' disabled' : ''}>${esc(textoBtn)}</button>
      ${u.tarjeta && meta.id === 'prestamo' ? `<button type="button" class="anf-btn negar" data-accion="negar_prestamo" data-usuario="${esc(u.id)}">✋ Negar con amabilidad</button>` : ''}
    </article>`;
  }).join('') || '<p class="anf-gomez">Estación despejada por ahora. Espera al siguiente grupo de ciclistas.</p>';

  const camion = e.camionSeg != null && Number.isFinite(Number(e.camionSeg));
  const botonBalance = camion
    ? `<p class="anf-camion" role="status">🚚 El camión de balance llega en ${num(e.camionSeg)} s</p>`
    : necesitaBalance
    ? `<button type="button" class="anf-btn-balance" data-accion="pedir_balance">${bicis === 0 ? '☎ Pedir bicis al camión de balance' : '☎ Pedir retiro de bicis (balance)'}</button>`
    : '';

  return `<section class="anf-panel" role="region" aria-label="Modo Anfitrión en estación de EnCicla">
    <header class="anf-barra">
      <div class="anf-tit-wrap">
        <h2 class="anf-tit">Anfitrión · ${esc(e.estacion)}</h2>
        <p class="anf-sub">
          <span>Atendidos ${num(e.atendidos)}</span>
          <span>Servicio ${num(e.satisfaccionPct)}%</span>
          <span class="anf-hojas" aria-label="Hojas ganadas">❦ ${num(e.hojas)}</span>
        </p>
      </div>
      <div class="anf-top-btn">
        <button type="button" class="anf-btn-ico" data-accion="pausar" aria-label="${e.pausado ? 'Reanudar turno' : 'Pausar turno'}" aria-pressed="${e.pausado ? 'true' : 'false'}">${e.pausado ? '▶' : '❚❚'}</button>
        <button type="button" class="anf-btn-ico" data-accion="cerrar" aria-label="Salir de Anfitrión">✕</button>
      </div>
    </header>
    <div class="anf-cuerpo">
      <div class="anf-estacion">
        <div class="anf-kpis">
          <div class="anf-kpi"><span class="anf-kpi-n">${mm}:${ss}</span><span class="anf-kpi-etq">Tiempo</span></div>
          <div class="anf-kpi"><span class="anf-kpi-n">${bicis}/${cap}</span><span class="anf-kpi-etq">Bicis</span></div>
          <div class="anf-kpi"><span class="anf-kpi-n">${libres}</span><span class="anf-kpi-etq">Anclajes</span></div>
        </div>
        <div class="anf-panorama-wrap">${svgPanoramaEstacion(bicis, cap, fila.length)}</div>
        ${botonBalance}
      </div>
      <div class="anf-fila-wrap">
        <p class="anf-gomez" role="status" aria-live="polite"><b>Gómez:</b>${esc(e.mensajeGomez)}</p>
        <h3 class="anf-sec-tit">Personas esperando (${fila.length})</h3>
        <div class="anf-lista">${usuariosHtml}</div>
      </div>
    </div>
  </section>`;
}

export function montarAnfitrionEncicla(contenedor, { estadoInicial = estadoDemoAnfitrion(), alAccion = null } = {}) {
  let estado = { ...estadoInicial };
  const dibujar = () => {
    const activo = document.activeElement;
    const accionFoco = activo && contenedor.contains(activo) ? activo.dataset?.accion : null;
    const usuarioFoco = activo && contenedor.contains(activo) ? activo.dataset?.usuario : null;
    contenedor.innerHTML = htmlPanelAnfitrion(estado);
    if (accionFoco) {
      const sel = usuarioFoco
        ? `button[data-accion="${accionFoco}"][data-usuario="${usuarioFoco}"]`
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
      usuarioId: btn.dataset.usuario || null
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
