/* Run City · Fase 3 (G-F3-2) · Componentes de interfaz del Valle de Aburrá (sin marcas ajenas ni nombres de IA):
   - Billetera por mundo alineada con juego/src/viaje-valle.js (Orbe: Páginas + Estrellas; Valle: Páginas + Hojas + Créditos);
   - Tarjetas interactivas de Estación Las Bicis (Gómez), Estación El Transporte Público (Rosalba), Señor Lugares y Puente Aéreo.
   Módulo puro reutilizable: funciona en navegador y se valida directamente desde pruebas Node sin dependencias. */

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const fmt = n => Math.max(0, Math.round(Number(n) || 0)).toLocaleString('es-CO');

export const MONEDAS_MUNDO = Object.freeze({
  orbe: ['paginas', 'estrellas'],
  'orbe-ii': ['paginas', 'estrellas'],
  valle: ['paginas', 'hojas', 'creditos']
});

export const ICONOS_MONEDA = Object.freeze({
  paginas: '<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><rect x="2.5" y="1.5" width="11" height="13" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M5 5h6M5 8h6M5 11h4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
  estrellas: '<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><path d="M8 1.5l1.9 4 4.4.6-3.2 3 .8 4.4L8 11.4 4.1 13.5l.8-4.4-3.2-3 4.4-.6z" fill="currentColor"/></svg>',
  hojas: '<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><path d="M13.5 2.5C7 2.5 3 6.2 3 12.5c6.3 0 10.5-3.7 10.5-10z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3 13l5.5-5.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
  creditos: '<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M5.5 8h5M8 5.5v5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>'
});

const NOMBRES_MONEDA = {
  paginas: 'Páginas de EMSAY',
  estrellas: 'Estrellas de Orbe',
  hojas: 'Hojas de Las Bicis',
  creditos: 'Créditos de El Transporte Público'
};

export function billeteraVisible(mundo = 'valle', saldo = {}) {
  const claves = MONEDAS_MUNDO[mundo] || MONEDAS_MUNDO.valle;
  return claves.map(id => ({
    id,
    etiqueta: NOMBRES_MONEDA[id],
    valor: Math.max(0, Math.round(Number(saldo[id]) || 0))
  }));
}

export function htmlBilleteraValle({ mundo = 'valle', paginas = 0, estrellas = 0, hojas = 0, creditos = 0 } = {}) {
  const items = billeteraVisible(mundo, { paginas, estrellas, hojas, creditos });
  return '<div class="v-billetera" role="status" aria-label="Billetera">' + items.map(it =>
    `<span class="v-sello-moneda" data-moneda="${it.id}" title="${esc(it.etiqueta)}"><span class="v-ico">${ICONOS_MONEDA[it.id]}</span><span>${fmt(it.valor)}</span><span class="v-etq">${esc(it.etiqueta)}</span></span>`
  ).join('') + '</div>';
}

export function htmlEstacionBicis({
  estacion = 'Estación Las Bicis · Parque Berrío',
  bicisDisponibles = 6,
  anclajesLibres = 4,
  hojas = 0,
  enBici = false,
  mensajeGomez = '¡Quiubo, parce! Pedalea limpio por la ciclorruta y suma Hojas para tu equipo de seguridad.',
  mejoras = [
    { id: 'casco_ref', nombre: 'Casco reflectivo', costo: 40 },
    { id: 'luces_led', nombre: 'Luces urbanas LED', costo: 75 }
  ]
} = {}) {
  const lista = mejoras.map(m =>
    `<div class="v-linea"><span>${esc(m.nombre)}</span><span class="v-chip bicis">${fmt(m.costo)} Hojas</span></div>`
  ).join('');
  return `<section class="v-tarjeta" aria-label="Estación de Las Bicis">
    <div class="v-encabezado">
      <div class="v-insignia bicis" aria-hidden="true">B</div>
      <div><h2>${esc(estacion)}</h2><small>Las Bicis · Gómez · Moneda: Hojas</small></div>
    </div>
    <p class="v-cita bicis"><b>Gómez</b>${esc(mensajeGomez)}</p>
    <div class="v-metricas">
      <div class="v-dato"><span>Bicis listas</span><strong>${fmt(bicisDisponibles)} / ${fmt(bicisDisponibles + anclajesLibres)}</strong></div>
      <div class="v-dato"><span>Tus Hojas</span><strong>${fmt(hojas)}</strong></div>
    </div>
    <div class="v-lineas">${lista}</div>
    <div class="v-acciones">
      <button type="button" class="v-btn bicis" data-accion="${enBici ? 'devolver-bici' : 'tomar-bici'}">${enBici ? 'Devolver bici' : 'Tomar bicicleta'}</button>
      <button type="button" class="v-btn" data-accion="cerrar">Seguir rodando</button>
    </div>
  </section>`;
}

export function htmlEstacionTransporte({
  estacion = 'Estación San Antonio · El Transporte Público',
  creditos = 0,
  proximoTrenSeg = 45,
  lineas = [
    { codigo: 'Línea A', ruta: 'Viaducto Norte ↔ Sur', espera: '45 s' },
    { codigo: 'Tranvía T', ruta: 'San Antonio ↔ Oriente', espera: '1 min 20 s' }
  ],
  mensajeRosalba = 'Aquí cada tren y cada tranvía marcha como un relojito. Valida a tiempo y suma Créditos.'
} = {}) {
  const filas = lineas.map(l =>
    `<div class="v-linea"><span><span class="v-chip">${esc(l.codigo)}</span> ${esc(l.ruta)}</span><strong>${esc(l.espera)}</strong></div>`
  ).join('');
  return `<section class="v-tarjeta" aria-label="Estación de El Transporte Público">
    <div class="v-encabezado">
      <div class="v-insignia transporte" aria-hidden="true">T</div>
      <div><h2>${esc(estacion)}</h2><small>El Transporte Público · Rosalba · Moneda: Créditos</small></div>
    </div>
    <p class="v-cita transporte"><b>Rosalba</b>${esc(mensajeRosalba)}</p>
    <div class="v-metricas">
      <div class="v-dato"><span>Próxima salida</span><strong>${fmt(proximoTrenSeg)} s</strong></div>
      <div class="v-dato"><span>Tus Créditos</span><strong>${fmt(creditos)}</strong></div>
    </div>
    <div class="v-lineas">${filas}</div>
    <div class="v-acciones">
      <button type="button" class="v-btn transporte" data-accion="validar-viaje">Validar tiquete</button>
      <button type="button" class="v-btn" data-accion="cerrar">Volver a la calle</button>
    </div>
  </section>`;
}

export function htmlSenorLugares({
  mision = 'M-09 · Doble Pulso del Valle',
  objetivo = 'Coordina una entrega combinada entre Las Bicis y El Transporte Público para abrir el regreso aéreo a Orbe.',
  pistasEncontradas = 2,
  pistasTotal = 4,
  mensaje = 'Ya conoces las tres llaves de Run City: Páginas de EMSAY, Hojas de Las Bicis y Créditos de El Transporte Público.'
} = {}) {
  return `<section class="v-tarjeta" aria-label="Señor Lugares">
    <div class="v-encabezado">
      <div class="v-insignia lugares" aria-hidden="true">SL</div>
      <div><h2>Señor Lugares</h2><small>${esc(mision)}</small></div>
    </div>
    <p class="v-cita"><b>Señor Lugares</b>${esc(mensaje)}</p>
    <div class="v-metricas">
      <div class="v-dato"><span>Pistas del Valle</span><strong>${fmt(pistasEncontradas)} / ${fmt(pistasTotal)}</strong></div>
      <div class="v-dato"><span>Monedas activas</span><strong>P · H · C</strong></div>
    </div>
    <div class="v-lineas"><div class="v-linea"><span>${esc(objetivo)}</span></div></div>
    <div class="v-acciones">
      <button type="button" class="v-btn primario ancho" data-accion="seguir-ruta">Seguir ruta en el mapa</button>
    </div>
  </section>`;
}

export function htmlPuenteAereo({
  origen = 'valle',
  aeropuerto = 'Aeropuerto de Oriente · Rionegro',
  distanciaM = 18,
  prologoCompleto = true,
  acto1Completo = true
} = {}) {
  const esIda = origen !== 'valle';
  const destinoNombre = esIda ? 'Valle de Aburrá (Rionegro)' : 'Isla de Orbe (Terminal del Este)';
  const cerca = Number.isFinite(distanciaM) && distanciaM <= 30;
  const habilitado = cerca && prologoCompleto && (esIda || acto1Completo);
  const motivo = !cerca
    ? `Acércate a menos de 30 m de la terminal (estás a ${fmt(distanciaM)} m).`
    : !prologoCompleto
      ? 'Completa primero el prólogo de Orbe.'
      : !esIda && !acto1Completo
        ? 'Completa el Acto 1 en el valle antes de volar de regreso a Orbe.'
        : 'Embarque listo. Tus Páginas y vestuario viajan contigo; las Estrellas se quedan seguras en Orbe.';
  return `<section class="v-tarjeta" aria-label="Puente aéreo Orbe y Valle">
    <div class="v-encabezado">
      <div class="v-insignia vuelo" aria-hidden="true">✈</div>
      <div><h2>${esc(aeropuerto)}</h2><small>Puente aéreo EMSAY → ${esc(destinoNombre)}</small></div>
    </div>
    <div class="v-lineas">
      <div class="v-linea"><span>Estado del embarque</span><span class="v-chip ${habilitado ? 'ok' : 'espera'}">${habilitado ? 'Disponible' : 'Pendiente'}</span></div>
      <div class="v-linea"><span>${esc(motivo)}</span></div>
    </div>
    <div class="v-acciones">
      <button type="button" class="v-btn vuelo" data-accion="abordar-vuelo"${habilitado ? '' : ' disabled'}>${esIda ? 'Volar al Valle' : 'Regresar a Orbe'}</button>
      <button type="button" class="v-btn" data-accion="cerrar">Quedarme aquí</button>
    </div>
  </section>`;
}
