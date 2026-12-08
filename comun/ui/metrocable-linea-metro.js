/* El Metro · Panel 2D «Metrocable · Arma la línea» (Ronda 6-dic § 2.2)
   Módulo puro de interfaz + evaluador de ingeniería + controlador DOM compatible con PanelOficio
   (juego/src/modos/oficios.js):
   - Perfil topográfico SVG de ladera del Valle de Aburrá (sin marcas ajenas ni recursos externos).
   - 4 estructuras con formas A-4 únicas: ▲ Pilona media, ◆ Pilona alta, ● Estación de barrio, ■ Libre.
   - Evaluación honesta de despeje sobre terreno, longitud de vano, presupuesto y capacidad/hora.
   - Eventos limpios: seleccionar_tramo, colocar_estructura, ajustar_cabinas, probar_linea,
     siguiente_corredor, pausar y cerrar. */

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Math.round(Number(v)) : d);

export const ESTRUCTURAS_CABLE = Object.freeze({
  pilona_media: Object.freeze({
    id: 'pilona_media',
    forma: '▲',
    etiqueta: 'Pilona media',
    alturaM: 22,
    costo: 45,
    bonoPasajeros: 0,
    resumen: '22 m · ◈ 45'
  }),
  pilona_alta: Object.freeze({
    id: 'pilona_alta',
    forma: '◆',
    etiqueta: 'Pilona alta',
    alturaM: 36,
    costo: 75,
    bonoPasajeros: 0,
    resumen: '36 m · ◈ 75'
  }),
  estacion_intermedia: Object.freeze({
    id: 'estacion_intermedia',
    forma: '●',
    etiqueta: 'Estación barrio',
    alturaM: 26,
    costo: 105,
    bonoPasajeros: 450,
    resumen: '+450 pax/h · ◈ 105'
  }),
  quitar: Object.freeze({
    id: 'quitar',
    forma: '■',
    etiqueta: 'Dejar libre',
    alturaM: 0,
    costo: 0,
    bonoPasajeros: 0,
    resumen: 'Sin obra · ◈ 0'
  })
});

export const ACCIONES_METROCABLE = Object.freeze([
  'seleccionar_tramo',
  'colocar_estructura',
  'ajustar_cabinas',
  'probar_linea',
  'siguiente_corredor',
  'pausar',
  'cerrar'
]);

export const CORREDORES_METROCABLE = Object.freeze([
  Object.freeze({
    id: 'nororiental',
    nombre: 'Acevedo → Santo Domingo',
    subtitulo: 'Ladera Nororiental · 2,1 km',
    presupuesto: 240,
    metaPasajeros: 1600,
    terrenoM: [0, 34, 78, 128, 166, 210],
    notasTramo: ['Estación Valle', 'Ladera Andalucía', 'Cresta Popular', 'Quebrada profunda', 'Mirador alto', 'Estación Cumbre'],
    tramosIniciales: ['pilona_media', null, null, 'pilona_media']
  }),
  Object.freeze({
    id: 'occidente',
    nombre: 'San Javier → La Aurora',
    subtitulo: 'Ladera Occidente · 2,7 km',
    presupuesto: 280,
    metaPasajeros: 2000,
    terrenoM: [0, 48, 84, 152, 186, 224],
    notasTramo: ['Estación Valle', 'Filo Juan XXIII', 'Barrio Vallejuelos', 'Cresta empinada', 'Meseta oeste', 'Estación Cumbre'],
    tramosIniciales: [null, 'estacion_intermedia', null, null]
  }),
  Object.freeze({
    id: 'centro_oriente',
    nombre: 'Oriente → Villa Sierra',
    subtitulo: 'Ladera Centro-Oriente · 1,6 km',
    presupuesto: 260,
    metaPasajeros: 1850,
    terrenoM: [0, 44, 102, 134, 188, 228],
    notasTramo: ['Estación Valle', 'Ladera Alejandro', 'Barrio Trece', 'Paso de ladera', 'Cresta oriental', 'Estación Cumbre'],
    tramosIniciales: ['pilona_media', null, null, null]
  })
]);

export function estadoDemoMetrocable(corredorIdx = 0) {
  const c = CORREDORES_METROCABLE[corredorIdx % CORREDORES_METROCABLE.length];
  return {
    corredorIdx: corredorIdx % CORREDORES_METROCABLE.length,
    corredor: c.nombre,
    subtitulo: c.subtitulo,
    presupuesto: c.presupuesto,
    metaPasajeros: c.metaPasajeros,
    terrenoM: [...c.terrenoM],
    notasTramo: [...c.notasTramo],
    tramos: [...c.tramosIniciales],
    tramoSeleccionado: 2,
    cabinas: 8,
    creditos: 180,
    lineasAprobadas: 1,
    pruebaEstado: 'diseno',
    pausado: false,
    mensajeRosalba: 'Revisa los vanos sobre la cresta: cada tramo necesita altura segura para que las cabinas suban sin roce.'
  };
}

/**
 * Evalúa la geometría, despeje sobre el terreno, longitud de vanos, presupuesto
 * y capacidad horaria de la línea de Metrocable armada.
 */
export function evaluarLineaMetrocable(estadoEntrada = {}) {
  const e = { ...estadoDemoMetrocable(0), ...estadoEntrada };
  const terreno = Array.isArray(e.terrenoM) && e.terrenoM.length === 6 ? e.terrenoM : CORREDORES_METROCABLE[0].terrenoM;
  const tramos = Array.isArray(e.tramos) && e.tramos.length === 4 ? e.tramos : [null, null, null, null];
  const cabinas = Math.max(4, Math.min(16, num(e.cabinas, 8)));

  // Nodos con soporte: estación inicial (0), tramos equipados (1..4) y estación cumbre (5)
  const nodos = [{ idx: 0, elevM: terreno[0] + 18, tipo: 'estacion_valle' }];
  let costo = 0;
  let bonoEstaciones = 0;

  for (let i = 0; i < 4; i++) {
    const tipo = tramos[i];
    const spec = tipo && ESTRUCTURAS_CABLE[tipo] && tipo !== 'quitar' ? ESTRUCTURAS_CABLE[tipo] : null;
    if (spec) {
      costo += spec.costo;
      bonoEstaciones += spec.bonoPasajeros;
      nodos.push({ idx: i + 1, elevM: terreno[i + 1] + spec.alturaM, tipo: spec.id });
    }
  }
  nodos.push({ idx: 5, elevM: terreno[5] + 18, tipo: 'estacion_cumbre' });

  const vanos = [];
  let despejeMinM = Infinity;
  let vanoMaxTramos = 0;
  let tieneRoce = false;
  let tieneVanoLargo = false;

  for (let k = 0; k < nodos.length - 1; k++) {
    const a = nodos[k];
    const b = nodos[k + 1];
    const salto = b.idx - a.idx;
    if (salto > vanoMaxTramos) vanoMaxTramos = salto;
    // Flecha física (catenaria) realista: ~5,8 m en 1 tramo, ~17,2 m en 2 tramos, ~36,2 m en 3 tramos
    const flechaM = 2 + salto * salto * 3.8;
    let despejeVano = Infinity;

    for (let s = 1; s <= 12; s++) {
      const t = s / 13;
      const posIdx = a.idx + (b.idx - a.idx) * t;
      const i0 = Math.floor(posIdx);
      const i1 = Math.min(5, i0 + 1);
      const frac = posIdx - i0;
      const sueloM = terreno[i0] + (terreno[i1] - terreno[i0]) * frac;
      const cableRectoM = a.elevM + (b.elevM - a.elevM) * t;
      const catenariaM = cableRectoM - 4 * flechaM * t * (1 - t);
      const holgura = catenariaM - sueloM;
      if (holgura < despejeVano) despejeVano = holgura;
    }

    // Mostrar por debajo y decidir con el valor real: 7,98 m no alcanza 8 m.
    const despejeRed = Math.floor(despejeVano);
    if (despejeRed < despejeMinM) despejeMinM = despejeRed;
    const estadoVano = despejeVano < 8 ? 'roce' : salto >= 3 ? 'largo' : 'seguro';
    if (estadoVano === 'roce') tieneRoce = true;
    if (estadoVano === 'largo') tieneVanoLargo = true;

    vanos.push({ desde: a.idx, hasta: b.idx, salto, flechaM, despejeM: despejeRed, estado: estadoVano });
  }

  const presupuesto = Math.max(100, num(e.presupuesto, 240));
  const metaPasajeros = Math.max(800, num(e.metaPasajeros, 1600));
  const pasajerosHora = cabinas * 165 + bonoEstaciones;
  const sobrePresupuesto = costo > presupuesto;
  const faltaCapacidad = pasajerosHora < metaPasajeros;
  const listaParaPrueba = !tieneRoce && !tieneVanoLargo && !sobrePresupuesto && !faltaCapacidad;

  let nivelDiag = 'ok';
  let textoDiag = '✓ Se cumplen los criterios del juego. ¡Lista para la prueba inaugural!';
  if (tieneRoce) {
    nivelDiag = 'fallo';
    textoDiag = `✕ Roce con la ladera (despeje ${despejeMinM} m): pon una pilona media o alta en los tramos sin soporte.`;
  } else if (tieneVanoLargo) {
    nivelDiag = 'alerta';
    textoDiag = '⚠ Vano demasiado largo entre pilonas: agrega un apoyo intermedio para estabilizar el cable al viento.';
  } else if (sobrePresupuesto) {
    nivelDiag = 'fallo';
    textoDiag = `✕ Presupuesto excedido (◈ ${costo} / ◈ ${presupuesto}): cambia una obra costosa por una pilona más ligera.`;
  } else if (faltaCapacidad) {
    nivelDiag = 'alerta';
    textoDiag = `⚠ Capacidad baja (${pasajerosHora} / ${metaPasajeros} pax/h): suma cabinas o instala una estación de barrio (●).`;
  }

  return {
    nodos,
    vanos,
    costo,
    presupuesto,
    despejeMinM: Number.isFinite(despejeMinM) ? despejeMinM : 0,
    vanoMaxTramos,
    pasajerosHora,
    metaPasajeros,
    cabinas,
    tieneRoce,
    tieneVanoLargo,
    sobrePresupuesto,
    faltaCapacidad,
    listaParaPrueba,
    nivelDiag,
    textoDiag
  };
}

function svgPerfilMetrocable(e, ev) {
  const xPos = idx => 26 + idx * 61.6;
  const yElev = m => 140 - (m / 270) * 116;

  // Polígono de la ladera andina
  const puntosLadera = e.terrenoM.map((m, i) => `${xPos(i).toFixed(1)},${yElev(m).toFixed(1)}`).join(' ');
  const laderaSvg = `<polygon points="0,156 0,${yElev(e.terrenoM[0]).toFixed(1)} ${puntosLadera} 360,${yElev(e.terrenoM[5]).toFixed(1)} 360,156" fill="#5e7f67"/>
    <polyline points="0,${yElev(e.terrenoM[0]).toFixed(1)} ${puntosLadera} 360,${yElev(e.terrenoM[5]).toFixed(1)}" fill="none" stroke="#2d4c37" stroke-width="2.5"/>`;

  // Siluetas discretas de casas de ladera (identidad paisa sin texto ni ruido)
  const casitas = [1, 2, 3, 4].map(i => {
    const cx = xPos(i) - 18;
    const cy = yElev((e.terrenoM[i - 1] + e.terrenoM[i]) / 2);
    return `<rect x="${cx.toFixed(1)}" y="${(cy - 5).toFixed(1)}" width="8" height="6" fill="#c7754e" opacity="0.85"/>
      <rect x="${(cx + 9).toFixed(1)}" y="${(cy - 7).toFixed(1)}" width="7" height="8" fill="#d9a166" opacity="0.85"/>`;
  }).join('');

  // Estación Valle (0) y Estación Cumbre (5)
  const est = (idx, color) => {
    const x = xPos(idx);
    const ySuelo = yElev(e.terrenoM[idx]);
    const yTecho = yElev(e.terrenoM[idx] + 18);
    return `<g aria-hidden="true">
      <rect x="${(x - 14).toFixed(1)}" y="${yTecho.toFixed(1)}" width="28" height="${Math.max(8, ySuelo - yTecho).toFixed(1)}" rx="2" fill="#183247"/>
      <rect x="${(x - 16).toFixed(1)}" y="${(yTecho - 3).toFixed(1)}" width="32" height="4" rx="2" fill="${color}"/>
    </g>`;
  };

  // Tramos 1..4 (pilonas, estación intermedia o pad libre)
  const estructurasSvg = e.tramos.map((tipo, i) => {
    const idx = i + 1;
    const x = xPos(idx);
    const ySuelo = yElev(e.terrenoM[idx]);
    const activo = e.tramoSeleccionado === idx;
    const aro = activo
      ? `<circle cx="${x.toFixed(1)}" cy="${(ySuelo + 2).toFixed(1)}" r="11" fill="none" stroke="#0e1d29" stroke-width="2.2" stroke-dasharray="3 2"/>`
      : '';
    const spec = tipo && ESTRUCTURAS_CABLE[tipo] && tipo !== 'quitar' ? ESTRUCTURAS_CABLE[tipo] : null;
    if (!spec) {
      return `<g aria-hidden="true">
        ${aro}
        <rect x="${(x - 6).toFixed(1)}" y="${(ySuelo - 3).toFixed(1)}" width="12" height="5" rx="1.5" fill="#152838"/>
        <text x="${x.toFixed(1)}" y="${(ySuelo + 12).toFixed(1)}" text-anchor="middle" font-size="9" font-weight="800" fill="#ffffff">${idx}</text>
      </g>`;
    }
    const yTope = yElev(e.terrenoM[idx] + spec.alturaM);
    if (spec.id === 'estacion_intermedia') {
      return `<g aria-hidden="true">
        ${aro}
        <rect x="${(x - 11).toFixed(1)}" y="${yTope.toFixed(1)}" width="22" height="${Math.max(8, ySuelo - yTope).toFixed(1)}" rx="2" fill="#1b7a4c"/>
        <rect x="${(x - 13).toFixed(1)}" y="${(yTope - 3).toFixed(1)}" width="26" height="4" rx="2" fill="#7ee3ad"/>
        <text x="${x.toFixed(1)}" y="${(ySuelo + 12).toFixed(1)}" text-anchor="middle" font-size="9" font-weight="800" fill="#ffffff">${idx}</text>
      </g>`;
    }
    const colorTorre = spec.id === 'pilona_alta' ? '#5e3b96' : '#185e96';
    return `<g aria-hidden="true">
      ${aro}
      <line x1="${(x - 5).toFixed(1)}" y1="${ySuelo.toFixed(1)}" x2="${x.toFixed(1)}" y2="${yTope.toFixed(1)}" stroke="${colorTorre}" stroke-width="2.6"/>
      <line x1="${(x + 5).toFixed(1)}" y1="${ySuelo.toFixed(1)}" x2="${x.toFixed(1)}" y2="${yTope.toFixed(1)}" stroke="${colorTorre}" stroke-width="2.6"/>
      <line x1="${(x - 7).toFixed(1)}" y1="${yTope.toFixed(1)}" x2="${(x + 7).toFixed(1)}" y2="${yTope.toFixed(1)}" stroke="#0e1d29" stroke-width="2.8" stroke-linecap="round"/>
      <text x="${x.toFixed(1)}" y="${(ySuelo + 12).toFixed(1)}" text-anchor="middle" font-size="9" font-weight="800" fill="#ffffff">${idx}</text>
    </g>`;
  }).join('');

  // Cable en catenaria por cada vano (color + patrón A-4: sólido seguro, rayado largo, punteado roce)
  const cablesSvg = ev.vanos.map(v => {
    const nA = ev.nodos.find(n => n.idx === v.desde);
    const nB = ev.nodos.find(n => n.idx === v.hasta);
    const x1 = xPos(nA.idx);
    const y1 = yElev(nA.elevM);
    const x2 = xPos(nB.idx);
    const y2 = yElev(nB.elevM);
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2 + (v.flechaM / 270) * 116 * 1.45;
    const color = v.estado === 'roce' ? '#b33224' : v.estado === 'largo' ? '#8c5000' : '#0e1d29';
    const dash = v.estado === 'roce' ? ' stroke-dasharray="3 3"' : v.estado === 'largo' ? ' stroke-dasharray="7 4"' : '';
    const cabina = e.pruebaEstado === 'aprobada' || v.estado === 'seguro'
      ? `<g aria-hidden="true">
          <line x1="${mx.toFixed(1)}" y1="${((y1 + y2) / 2 + (my - (y1 + y2) / 2) * 0.5).toFixed(1)}" x2="${mx.toFixed(1)}" y2="${((y1 + y2) / 2 + (my - (y1 + y2) / 2) * 0.5 + 6).toFixed(1)}" stroke="#0e1d29" stroke-width="1.5"/>
          <rect x="${(mx - 5).toFixed(1)}" y="${((y1 + y2) / 2 + (my - (y1 + y2) / 2) * 0.5 + 5).toFixed(1)}" width="10" height="8" rx="2" fill="${e.pruebaEstado === 'aprobada' ? '#28a768' : '#d48c1c'}" stroke="#0e1d29" stroke-width="1.2"/>
        </g>`
      : '';
    return `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="${color}" stroke-width="2.4"${dash}/>${cabina}`;
  }).join('');

  return `<svg class="mc-svg" viewBox="0 0 360 156" role="img" aria-label="Perfil de ladera de ${esc(e.corredor)} con despeje mínimo de ${ev.despejeMinM} metros y ${ev.cabinas} cabinas">
    <defs>
      <linearGradient id="mcCielo" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#c9e2f2"/>
        <stop offset="100%" stop-color="#eef5f9"/>
      </linearGradient>
    </defs>
    <rect x="0" y="0" width="360" height="156" fill="url(#mcCielo)"/>
    <path d="M0 112 Q95 72 190 92 T360 58 L360 156 L0 156 Z" fill="#b4ccd9" opacity="0.55"/>
    ${laderaSvg}
    ${casitas}
    ${est(0, '#28a768')}
    ${est(5, '#d48c1c')}
    ${estructurasSvg}
    ${cablesSvg}
  </svg>`;
}

export function htmlPanelMetrocable(estadoEntrada = {}) {
  const e = { ...estadoDemoMetrocable(0), ...estadoEntrada };
  const ev = evaluarLineaMetrocable(e);
  const sel = Math.max(1, Math.min(4, num(e.tramoSeleccionado, 1)));
  const bloqueado = e.pausado || e.pruebaEstado === 'aprobada';
  const tipoActual = e.tramos[sel - 1] || 'quitar';
  const notaActual = (e.notasTramo && e.notasTramo[sel]) || `Tramo ${sel}`;
  const cotaM = (e.terrenoM && e.terrenoM[sel]) ?? 0;

  const botonesTramos = [1, 2, 3, 4].map(idx => {
    const t = e.tramos[idx - 1] || 'quitar';
    const spec = ESTRUCTURAS_CABLE[t] || ESTRUCTURAS_CABLE.quitar;
    const activo = sel === idx;
    return `<button type="button" class="mc-btn-tramo${activo ? ' activo' : ''}" data-accion="seleccionar_tramo" data-tramo="${idx}"${bloqueado ? ' disabled' : ''} aria-pressed="${activo ? 'true' : 'false'}">
      <span class="mc-tramo-forma" aria-hidden="true">${spec.forma}</span>
      <span>Tramo ${idx}</span>
    </button>`;
  }).join('');

  const botonesObra = ['pilona_media', 'pilona_alta', 'estacion_intermedia', 'quitar'].map(id => {
    const spec = ESTRUCTURAS_CABLE[id];
    const actual = tipoActual === id;
    return `<button type="button" class="mc-btn-obra ${id}${actual ? ' actual' : ''}" data-accion="colocar_estructura" data-tramo="${sel}" data-tipo="${id}"${bloqueado ? ' disabled' : ''} aria-pressed="${actual ? 'true' : 'false'}">
      <span><span aria-hidden="true">${spec.forma}</span> ${esc(spec.etiqueta)}</span>
      <span class="mc-obra-sub">${esc(spec.resumen)}</span>
    </button>`;
  }).join('');

  const botonPrincipal = e.pruebaEstado === 'aprobada'
    ? `<button type="button" class="mc-btn-principal siguiente" data-accion="siguiente_corredor"${e.pausado ? ' disabled' : ''}>${e.corredorIdx === CORREDORES_METROCABLE.length - 1 ? '✓ Terminar construcción' : '▶ Siguiente ladera del valle'}</button>`
    : `<button type="button" class="mc-btn-principal" data-accion="probar_linea"${ev.listaParaPrueba && !e.pausado ? '' : ' disabled'}>${ev.listaParaPrueba ? (e.premioDisponible === false ? '▶ Probar línea inaugural' : '▶ Probar línea inaugural (+◈ 40)') : 'Completa una línea segura para probar'}</button>`;

  const textoDiagVisible = e.pruebaEstado === 'aprobada'
    ? '✓ Línea aprobada en la simulación del juego.'
    : ev.textoDiag;

  const clasePres = ev.sobrePresupuesto ? 'fallo' : 'ok';
  const claseDesp = ev.tieneRoce ? 'fallo' : ev.tieneVanoLargo ? 'alerta' : 'ok';
  const claseCap = ev.faltaCapacidad ? 'alerta' : 'ok';

  return `<section class="mc-panel" role="region" aria-label="Modo Metrocable Arma la línea de El Metro">
    <header class="mc-barra">
      <div class="mc-tit-wrap">
        <h2 class="mc-tit">Metrocable · ${esc(e.corredor)}</h2>
        <p class="mc-sub">
          <span>${esc(e.subtitulo)}</span>
          <span>Líneas ${num(e.lineasAprobadas)}</span>
          <span class="mc-creditos" aria-label="Créditos ganados">◈ ${num(e.creditos)}</span>
        </p>
      </div>
      <div class="mc-top-btn">
        <button type="button" class="mc-btn-ico" data-accion="pausar" aria-label="${e.pausado ? 'Reanudar obra' : 'Pausar obra'}" aria-pressed="${e.pausado ? 'true' : 'false'}">${e.pausado ? '▶' : '❚❚'}</button>
        <button type="button" class="mc-btn-ico" data-accion="cerrar" aria-label="Salir de Metrocable">✕</button>
      </div>
    </header>
    <div class="mc-cuerpo">
      <div class="mc-escena">
        <div class="mc-kpis">
          <div class="mc-kpi"><span class="mc-kpi-n ${clasePres}">◈ ${ev.costo}/${ev.presupuesto}</span><span class="mc-kpi-etq">Presupuesto</span></div>
          <div class="mc-kpi"><span class="mc-kpi-n ${claseDesp}">${ev.despejeMinM} m</span><span class="mc-kpi-etq">Despeje mín.</span></div>
          <div class="mc-kpi"><span class="mc-kpi-n ${claseCap}">${ev.pasajerosHora}/${ev.metaPasajeros}</span><span class="mc-kpi-etq">Pax / hora</span></div>
        </div>
        <div class="mc-perfil-wrap">${svgPerfilMetrocable(e, ev)}</div>
        <div class="mc-leyenda" aria-hidden="true">
          <span>▲ Media</span><span>◆ Alta</span><span>● Estación</span><span>■ Libre</span>
        </div>
      </div>
      <div class="mc-controles">
        <p class="mc-rosalba" role="status" aria-live="polite"><b>Rosalba:</b>${esc(e.pausado && !e.confirmandoSalida ? 'Obra en pausa. Pulsa ▶ para continuar.' : e.mensajeRosalba)}</p>
        <div class="mc-acciones-principales">${botonPrincipal}</div>
        <p class="mc-diag ${ev.nivelDiag}">${esc(textoDiagVisible)}</p>
        <h3 class="mc-sec-tit">1. Elige un tramo de la ladera</h3>
        <div class="mc-tramos">${botonesTramos}</div>
        <div class="mc-tarjeta">
          <div class="mc-tramo-info">
            <h4 class="mc-tramo-nom">Tramo ${sel} · ${esc(notaActual)}</h4>
            <span class="mc-terreno-chip">Cota +${cotaM} m</span>
          </div>
          <div class="mc-catalogo">${botonesObra}</div>
        </div>
        <div class="mc-cabinas-fila">
          <div class="mc-cabinas-txt">
            <strong>Cabinas en línea: ${ev.cabinas}</strong>
            <span>Cada par suma +330 pasajeros/hora</span>
          </div>
          <div class="mc-cabinas-ctrl">
            <button type="button" class="mc-btn-step" data-accion="ajustar_cabinas" data-delta="-2" aria-label="Quitar 2 cabinas"${bloqueado || ev.cabinas <= 4 ? ' disabled' : ''}>−</button>
            <button type="button" class="mc-btn-step" data-accion="ajustar_cabinas" data-delta="2" aria-label="Agregar 2 cabinas"${bloqueado || ev.cabinas >= 16 ? ' disabled' : ''}>+</button>
          </div>
        </div>
      </div>
    </div>
  </section>`;
}

export function montarMetrocableLinea(contenedor, { estadoInicial = estadoDemoMetrocable(0), alAccion = null } = {}) {
  let estado = { ...estadoInicial, tramos: [...(estadoInicial.tramos || [null, null, null, null])] };
  const dibujar = () => {
    const activo = document.activeElement;
    const accionFoco = activo && contenedor.contains(activo) ? activo.dataset?.accion : null;
    const tramoFoco = activo && contenedor.contains(activo) ? activo.dataset?.tramo : null;
    const tipoFoco = activo && contenedor.contains(activo) ? activo.dataset?.tipo : null;
    const deltaFoco = activo && contenedor.contains(activo) ? activo.dataset?.delta : null;
    contenedor.innerHTML = htmlPanelMetrocable(estado);
    if (accionFoco) {
      let sel = `button[data-accion="${accionFoco}"]`;
      if (tramoFoco) sel += `[data-tramo="${tramoFoco}"]`;
      if (tipoFoco) sel += `[data-tipo="${tipoFoco}"]`;
      if (deltaFoco) sel += `[data-delta="${deltaFoco}"]`;
      const sig = contenedor.querySelector(sel) || contenedor.querySelector('button[data-accion]:not(:disabled)');
      if (sig) sig.focus({ preventScroll: true });
    }
  };
  const alClick = ev => {
    const btn = ev.target.closest('button[data-accion]');
    if (!btn || btn.disabled) return;
    const evento = {
      tipo: btn.dataset.accion,
      tramoIndex: btn.dataset.tramo ? Number(btn.dataset.tramo) : null,
      estructura: btn.dataset.tipo || null,
      delta: btn.dataset.delta ? Number(btn.dataset.delta) : null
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
        tramos: nuevoEstado?.tramos ? [...nuevoEstado.tramos] : estado.tramos
      };
      dibujar();
    },
    destruir() {
      contenedor.removeEventListener('click', alClick);
      contenedor.innerHTML = '';
    }
  };
}
