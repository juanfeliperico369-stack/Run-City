/* Run City · la interfaz del juego (DOM encima del lienzo), con el diseño G‑5:
   la billetera de las 3 monedas arriba a la izquierda, la pausa y la cámara arriba a la derecha, el barrio y el rumbo arriba
   al centro, un solo aviso a la vez (cola, 2,2 s), el botón del contexto («➜ Seguir la ciclorruta»), los diálogos abajo sin
   tapar el centro, y los paneles: garaje, historia, ajustes, pausa y la página encontrada. */
import { retrato } from './vineta.js';
import { tr, IDIOMAS, idiomaActual } from './idioma.js';
import { leer as leerEnVoz, callar as callarVoz, vozDisponible, lecturaActiva } from './voz.js';
import { VEHICULOS as DINAMICA } from './dinamica.js';
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const fmt = n => Math.round(n).toLocaleString('es-CO');
const RUMBOS = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];

/* los créditos y los datos (F7, 5‑dic): la atribución que piden las licencias de los datos y del código de terceros (la ODbL de
   OpenStreetMap y de las huellas de Microsoft, la CC BY 4.0 de las de Google y la MIT de Three.js), y que no se recogen datos
   personales. Va plegada al final de los ajustes (un <details> nativo: se abre con el dedo, con el teclado y con el lector de pantalla) */
const CREDITOS = `<details class="creditos" id="a-creditos"><summary>Créditos y datos</summary>
<p>Run City © 2026, una obra de su autor. Todos los derechos reservados.</p>
<p>El Valle de Aburrá y Guatapé se arman con datos abiertos:</p>
<ul>
<li>El mapa: © colaboradores de OpenStreetMap (licencia ODbL), vía Overture Maps Foundation.</li>
<li>Las huellas de los edificios: Google Open Buildings (CC BY 4.0) y Microsoft ML Building Footprints (ODbL), vía Overture Maps Foundation.</li>
<li>El relieve: SRTM de la NASA (dominio público), vía AWS Terrain Tiles.</li>
<li>Los barrios, la malla vial y el espacio público: datos abiertos de la Alcaldía de Medellín y de Itagüí, Envigado y Sabaneta.</li>
<li>Los pisos de los edificios de El Poblado, Popular, Robledo y Villa Hermosa: el catastro de la Alcaldía de Medellín, en sus datos abiertos.</li>
</ul>
<p>El mapa del juego es una base de datos derivada de OpenStreetMap y se comparte con la misma licencia ODbL.</p>
<p>Los gráficos 3D usan Three.js (licencia MIT; Copyright 2010–2024 Three.js Authors).</p>
<p>Run City no recoge datos personales: tu avance se guarda solo en este equipo.</p>
</details>`;
export class Hud {
  constructor({ alAccion = () => {}, alPausa = () => {}, alCamara = () => {}, alVehiculo = () => {} } = {}) {
    this.cola = []; this.avisoHasta = 0; this.dialogos = []; this.dialogoHasta = 0;
    $('b-accion').addEventListener('click', () => alAccion());
    $('b-pausa').addEventListener('click', () => alPausa());
    $('b-camara').addEventListener('click', () => alCamara());
    $('b-vehiculo').addEventListener('click', () => alVehiculo());
    $('dialogo-seguir').addEventListener('click', () => this._siguienteDialogo());
    $('panel-cerrar').addEventListener('click', () => this.cerrarPanel());
    this.alCerrarPanel = null;
    /* A‑1 (F7): el panel es un diálogo modal (role="dialog" y aria-modal en index.html). Mientras está abierto, lo de atrás
       queda inerte (ni el teclado ni TalkBack llegan al juego), Tab da la vuelta dentro de él y Escape o P lo cierran */
    this._origenFoco = null; this._inertes = []; this._cerrando = false; this._porEnfocar = false; this._focoPreferido = null;
    document.addEventListener('keydown', e => this._teclaPanel(e), true);
  }
  mostrar(si) { $('hud').hidden = !si; }
  /* la billetera y el panel de la misión se llaman en cada cuadro: solo tocan la página cuando algo cambia (cada escritura
     obliga al navegador a recalcular estilos y medidas, y en un celular eso se nota en la fluidez) */
  billetera(e) {
    const k = e.paginas + '|' + (e.estrellas || 0) + '|' + e.hojas + '|' + e.creditos; if (k === this._billetera) return; this._billetera = k;
    $('m-paginas').textContent = fmt(e.paginas); $('m-estrellas').textContent = fmt(e.estrellas || 0); $('m-hojas').textContent = fmt(e.hojas); $('m-creditos').textContent = fmt(e.creditos);
  }
  /* el nivel, bajo las monedas (25‑dic): solo se toca el DOM si cambió */
  nivel(n, temporadas) { const p = Math.round(temporadas.nv.barra(temporadas.p).parte * 50) * 2, k = n + '|' + p; if (k === this._nivelK) return; this._nivelK = k; const el = $('nivel-hud'); el.firstElementChild.textContent = n; el.style.setProperty('--p', p + '%'); }
  lugar(barrio, rumboRad, fuera = 'Orbe') {
    const n = barrio ? barrio.nombre : fuera;
    if (n !== this._barrio) { this._barrio = n; $('barrio').textContent = n; }
    const k = Math.round((((rumboRad % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI / 4)) % 8;
    if (k !== this._rumbo) { this._rumbo = k; $('rumbo').textContent = RUMBOS[k]; }
  }
  velocidad(mps) {
    const el = $('vel-hud'); if (!el) return;
    const kmh = mps > 0.5 ? Math.round(mps * 3.6) : 0;
    if (kmh === this._kmh) return;
    this._kmh = kmh;
    if (kmh > 0) { el.textContent = kmh + ' km/h'; el.hidden = false; } else el.hidden = true;
  }
  accion(texto) { const b = $('b-accion'); if (!texto) { b.hidden = true; return; } if (b.textContent !== texto) b.textContent = texto; b.hidden = false; }
  mision(m) {
    if (this.cedido && !m?.encargo) return;   /* el encargo al paso en curso manda (principal.js) */
    const el = $('mision'); if (!m) { if (!el.hidden) el.hidden = true; return; } if (el.hidden) el.hidden = false;
    if (m.nombre !== this._mNombre) { this._mNombre = m.nombre; $('mision-nombre').textContent = m.nombre; }
    if (m.paso !== this._mPaso) { this._mPaso = m.paso; $('mision-paso').textContent = m.paso; }
    const reloj = m.reloj != null ? ' · ⏱ ' + Math.floor(m.reloj / 60) + ':' + String(Math.floor(m.reloj % 60)).padStart(2, '0') : '';
    const d = (m.dist != null ? Math.round(m.dist) + ' m ' + (m.flecha || '') : '') + reloj;
    if (d !== this._mDist) { this._mDist = d; $('mision-dist').textContent = d; }
  }
  /* { ya: true } es la respuesta a un toque del jugador: sale en el cuadro siguiente, delante de los avisos que esperaban
     en la fila, para que el botón no parezca muerto */
  avisar(texto, { ya = false } = {}) {
    if (ya) { this.cola = [texto, ...this.cola.filter(t => t !== texto)].slice(0, 6); this.avisoHasta = 0; return; }
    if (this.cola[this.cola.length - 1] !== texto && this.cola.length < 6) this.cola.push(texto);
  }
  /* 7‑dic: arriba, en el celular parado, nada se tapa. La tarjeta de la misión crece hacia abajo con los nombres
     largos («Lleva 2 a Museo de Antioquia» ocupa dos líneas); el letrero del GPS va a la izquierda del radar, a la altura de su
     borde de abajo; el aviso va al centro, más abajo, y el botón del mapa debajo del radar. Se cruzaban. Ahora, medido en la
     pantalla de verdad:
     - si la tarjeta alcanza el letrero, el letrero baja lo justo (--letrero-baja);
     - el aviso va debajo de todo lo que tenga encima en su columna (el letrero del lugar, la tarjeta, el letrero, el radar y,
       con la interfaz grande, el botón del mapa): --aviso-arriba, y estilos.css nunca lo sube de su sitio de siempre. La
       columna es la mitad del centro de la pantalla, lo más ancho que puede ser el aviso (left: 50%), así que todos los avisos
       salen a la misma altura. En el celular acostado el aviso va arriba al centro y, al 100 %, nada cae en su columna; con
       la interfaz grande, la tarjeta y el botón del mapa sí, y el aviso baja.
     ResizeObserver avisa solo cuando algo cambia de tamaño, así que no se mide nada en el bucle. Las medidas de
     getBoundingClientRect son de la pantalla; el letrero y el aviso van con zoom (--escala-ui), por eso se divide por la escala */
  vigilarLetrero(letrero) {
    if (!letrero || typeof ResizeObserver !== 'function') return;
    const mision = $('mision'), raiz = document.documentElement;
    const caja = el => { if (!el || el.hidden || !el.offsetParent) return null; const r = el.getBoundingClientRect(); return r.width && r.height ? r : null; };
    let baja = 0, aviso = 0;
    const acomodar = () => {
      const z = parseFloat(raiz.style.getPropertyValue('--escala-ui')) || 1, m = caja(mision), l = caja(letrero);
      let nueva = 0, abajo = 0;
      if (m && l) {
        const arriba = l.top - baja * z;   // donde iría el letrero sin bajar
        if (m.right > l.left && m.left < l.right && m.bottom + 4 * z > arriba) nueva = Math.ceil((m.bottom + 4 * z - arriba) / z);
      }
      const W = innerWidth, izq = W / 4 + 2, der = W * 3 / 4 - 2, radar = document.getElementById('gps-mini');
      const encima = [caja($('lugar')), m, l && { left: l.left, right: l.right, bottom: l.bottom + (nueva - baja) * z }, caja(radar?.querySelector('canvas')), caja(document.getElementById('b-gps'))];
      for (const r of encima) if (r && r.left < der && r.right > izq) abajo = Math.max(abajo, r.bottom + 8 * z);
      const nuevoAviso = abajo ? Math.ceil(abajo / z) : 0;
      if (nueva !== baja) { baja = nueva; raiz.style.setProperty('--letrero-baja', baja + 'px'); }
      if (nuevoAviso !== aviso) { aviso = nuevoAviso; if (aviso) raiz.style.setProperty('--aviso-arriba', aviso + 'px'); else raiz.style.removeProperty('--aviso-arriba'); }
    };
    this._vigia = new ResizeObserver(acomodar);
    this._vigia.observe(mision); this._vigia.observe(letrero);
    const radar = document.getElementById('gps-mini'); if (radar) this._vigia.observe(radar);
    addEventListener('resize', acomodar);
  }
  /* diálogos del guion: { personaje, texto }. Caben en las líneas del diseño G‑5 (dialogo_max_lineas): si una línea es más
     larga, se parte en páginas por palabras (nada queda recortado ni escondido). Siguen solas o con «Seguir»; el juego no se detiene. */
  /* (29‑dic) en la carrera nadie habla encima: el diálogo se guarda entero, con lo que se diga mientras tanto, y sale al terminar */
  callar(si = true) {
    if (si === !!this._mudo) return; this._mudo = si;
    if (si) { if (this.dialogoActivo) { this.dialogos.unshift(this._linea); this._cerrarDialogo(); } } else if (this.dialogos.length) this._siguienteDialogo();
  }
  hablar(lineas) { for (const l of lineas) if (l) this.dialogos.push(l); if (!this.dialogoActivo && !this._mudo) this._siguienteDialogo(); }
  _paginar(texto) {
    const p = $('dialogo-texto'), paginas = [];
    const cabe = s => { p.textContent = s; return p.scrollHeight <= p.clientHeight + 1; };
    let resto = texto.trim().split(/\s+/);
    while (resto.length) {
      if (cabe(resto.join(' '))) { paginas.push(resto.join(' ')); break; }
      let lo = 1, hi = resto.length - 1, mejor = 1;
      while (lo <= hi) { const mid = (lo + hi) >> 1; if (cabe(resto.slice(0, mid).join(' ') + ' …')) { mejor = mid; lo = mid + 1; } else hi = mid - 1; }
      paginas.push(resto.slice(0, mejor).join(' ') + ' …'); resto = resto.slice(mejor);
    }
    return paginas;
  }
  _cerrarDialogo() { $('dialogo').hidden = true; this.dialogoActivo = false; this.paginas = null; document.body.classList.remove('hablando'); this._callar(); this._pagina = null; this._cortada = false; }
  _siguienteDialogo() {
    const el = $('dialogo');
    if (this.paginas && this.paginas.length) return this._mostrarPagina();
    const l = this.dialogos.shift();
    if (!l) { this._cerrarDialogo(); return; }
    this._linea = l;
    this.dialogoActivo = true; el.hidden = false; document.body.classList.add('hablando'); $('dialogo-quien').textContent = l.personaje;
    el.querySelector('.retrato')?.remove(); const cara = retrato(l.personaje, 46); el.classList.toggle('con-cara', !!cara); if (cara) el.insertAdjacentHTML('afterbegin', cara);   /* 25‑dic: quién habla, en tinta */
    this.paginas = this._paginar(tr(l.texto)); this.nPaginas = this.paginas.length;
    this._mostrarPagina();
    /* si el diálogo se abre encima de un aviso que ya estaba, el aviso vuelve a la cola y sale cuando el diálogo termine */
    const av = $('aviso');
    if (this._avisoChoca()) { this.cola.unshift(av.textContent); av.hidden = true; this.avisoHasta = 0; }
  }
  _mostrarPagina() {
    const t = this.paginas.shift(), i = this.nPaginas - this.paginas.length;
    $('dialogo-texto').textContent = t;
    $('dialogo-seguir').textContent = this.nPaginas > 1 ? 'Seguir ' + i + '/' + this.nPaginas : 'Seguir';
    this.dialogoHasta = performance.now() + Math.max(4500, t.length * 75);
    this._pagina = { t, i }; this._cortada = false;
    this._leerPagina();
  }
  /* A‑9 («Leer en voz alta»): se lee la página del diálogo (con quién habla, en la primera) y el diálogo no sigue solo hasta
     que la voz termine. Si la voz nunca avisa que terminó (pasa en algunos navegadores), sigue igual al cabo de un tope
     generoso. Mientras haya un panel abierto (la pausa, una página, el mapa), el diálogo espera callado, y al cerrarlo se
     lee la página otra vez desde el principio. Con la lectura apagada, nada de esto cambia el diálogo. */
  _leerPagina() {
    const cortada = this._cortada;
    this._esperaVoz = false; this._cortada = false;
    if (!this._pagina) return;
    /* apagaron la lectura con la página cortada: el diálogo vuelve a seguir solo */
    if (!lecturaActiva()) { if (cortada) this.dialogoHasta = Math.min(this.dialogoHasta, performance.now() + 1500); return; }
    if (!$('panel').hidden) { this._cortada = true; return; }
    const { t, i } = this._pagina;
    const token = this._lectura = (this._lectura || 0) + 1, quien = $('dialogo-quien').textContent;
    const dicho = (i === 1 && quien ? quien + '. ' : '') + t.replace(/\s…$/, '');
    const alTerminar = () => { if (this._lectura === token && this._esperaVoz) { this._esperaVoz = false; this.dialogoHasta = performance.now() + 900; } };
    if (leerEnVoz(dicho, { alTerminar })) { this._esperaVoz = true; this.dialogoHasta = performance.now() + Math.max(8000, dicho.length * 160); }
  }
  /* calla la voz. Si cortó una página del diálogo, queda pendiente: se lee otra vez al cerrar el panel */
  _callar() {
    callarVoz(); this._lectura = (this._lectura || 0) + 1;
    if (this._esperaVoz) { this._esperaVoz = false; this._cortada = true; }
  }
  cuadro(ahora = performance.now()) {
    const el = $('aviso');
    if (ahora > this.avisoHasta) {
      const t = this.cola.shift();
      if (t) {
        el.textContent = t; el.hidden = false; this.avisoHasta = ahora + 2200;
        /* 0.58: en un celular bajito (360 × 640) un aviso largo crecía hasta meterse debajo del diálogo y quedaba cortado. Su
           sitio ya es el más alto libre (debajo del radar y del botón del mapa), así que no sube: espera a que el diálogo
           termine. Se mide una vez por aviso, no en cada cuadro */
        if (this._avisoChoca()) { el.hidden = true; this.cola.unshift(t); this.avisoHasta = ahora + 400; }
      } else el.hidden = true;
    }
    /* con una página del diálogo cortada por un panel (A‑9), el diálogo espera a que se cierre */
    if (this.dialogoActivo && ahora > this.dialogoHasta && !(this._cortada && !$('panel').hidden)) this._siguienteDialogo();
  }
  /* el aviso visible se cruza con el diálogo visible */
  _avisoChoca() {
    const a = $('aviso'), d = $('dialogo');
    if (!a || !d || a.hidden || d.hidden || !this.dialogoActivo) return false;
    const r = a.getBoundingClientRect(), q = d.getBoundingClientRect();
    return r.height > 0 && q.height > 0 && r.bottom + 4 > q.top && r.top < q.bottom && r.right > q.left && r.left < q.right;
  }
  /* ---- paneles ---- */
  /* tipo: la forma del panel (13‑dic: 'mapa' es el mapa grande a pantalla completa, como el de EnCicla); vacío, la tarjeta de siempre */
  abrirPanel(titulo, html, alCerrar = null, tipo = '') {
    const panel = $('panel');
    /* el botón que lo abrió, para devolverle el foco al cerrar. Si un panel abre otro al cerrarse (los ajustes vuelven a la
       pausa), se conserva el del primero */
    if (panel.hidden && !this._cerrando) this._origenFoco = document.activeElement;
    this._callar();
    if (panel.hidden || this._titulo !== titulo) panel.firstElementChild.scrollTop = 0;   /* un panel distinto empieza por arriba; el mismo, rehecho, se queda donde iba */
    this._titulo = titulo; $('panel-titulo').textContent = titulo; $('panel-cuerpo').innerHTML = html; panel.dataset.tipo = tipo; panel.hidden = false; this.alCerrarPanel = alCerrar;
    this._modal(); this._enfocar();
    return $('panel-cuerpo');
  }
  cerrarPanel() {
    this._callar();
    $('panel').hidden = true; const f = this.alCerrarPanel; this.alCerrarPanel = null;
    this._cerrando = true;
    try { if (f) f(); } finally { this._cerrando = false; }
    /* si al cerrarse se abrió otro, el diálogo sigue; si no, el juego vuelve a ser de uno y la página del diálogo que se
       cortó se lee otra vez (A‑9) */
    if ($('panel').hidden) { this._soltar(); if (this._cortada && this.dialogoActivo) this._leerPagina(); }
  }
  get panelAbierto() { return !$('panel').hidden; }
  /* ---- el diálogo (A‑1) ---- */
  _enfocables() {
    return [...$('panel').querySelectorAll('button, [href], input, select, textarea, summary, [tabindex]:not([tabindex="-1"])')]
      .filter(el => !el.disabled && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden');
  }
  /* lo de atrás (el lienzo, el HUD, la portada…) queda inerte mientras el panel está abierto */
  _modal() {
    if (this._inertes.length) return;
    for (const el of document.body.children) if (el.id !== 'panel' && el.tagName !== 'SCRIPT' && !el.inert) { el.inert = true; this._inertes.push(el); }
  }
  /* el foco entra al panel cuando el que lo abrió termina de llenarlo (la pausa le agrega botones después de abrirlo):
     al botón equivalente si se rehízo (el garaje al comprar); si no, al primer control, si se ve sin bajar; si no se ve
     (un texto largo, como una página perdida), al título, para que el lector de pantalla empiece por arriba */
  _enfocar() {
    if (this._porEnfocar) return; this._porEnfocar = true;
    queueMicrotask(() => {
      this._porEnfocar = false;
      const panel = $('panel'), pref = this._focoPreferido; this._focoPreferido = null;
      if (panel.hidden) return;
      const lista = this._enfocables();
      let el = pref ? lista.find(x => x.matches(pref)) : null;
      if (!el) {
        const tarjeta = panel.querySelector('.tarjeta').getBoundingClientRect(), cabeza = panel.querySelector('.cabeza').getBoundingClientRect();
        const primero = lista.find(x => x !== $('panel-cerrar')), r = primero && primero.getBoundingClientRect();
        el = r && r.top >= cabeza.bottom - 1 && r.bottom <= tarjeta.bottom + 1 ? primero : $('panel-titulo');
      }
      el.focus({ preventScroll: true });
    });
  }
  /* el control con el foco, por sus atributos data-*, para volver a él cuando el panel se rehace */
  _claveFoco() {
    const a = document.activeElement; if (!a || !$('panel-cuerpo').contains(a)) return null;
    const d = [...a.attributes].filter(x => x.name.startsWith('data-'));
    return d.length ? a.tagName.toLowerCase() + d.map(x => `[${x.name}="${CSS.escape(x.value)}"]`).join('') : null;
  }
  _soltar() {
    for (const el of this._inertes) el.inert = false; this._inertes = [];
    const o = this._origenFoco; this._origenFoco = null;
    if (o && o !== document.body && o.isConnected && !o.closest('[hidden], [inert]') && o.getClientRects().length) o.focus({ preventScroll: true });
    else if ($('panel').contains(document.activeElement)) document.activeElement.blur();
  }
  /* en la fase de captura, antes que el teclado del juego: Escape y P cierran; Tab no se sale del panel */
  _teclaPanel(e) {
    if (!this.panelAbierto) return;
    const t = e.target, escribe = !!t && (['INPUT', 'SELECT', 'TEXTAREA'].includes(t.tagName) || t.isContentEditable);
    if (e.key === 'Escape' || (e.code === 'KeyP' && !escribe && !e.ctrlKey && !e.metaKey && !e.altKey)) {
      e.preventDefault(); e.stopPropagation();
      if (!e.repeat) this.cerrarPanel();
      return;
    }
    if (e.key !== 'Tab') return;
    const lista = this._enfocables(); if (!lista.length) return;
    const a = document.activeElement, i = lista.indexOf(a), dentro = $('panel').contains(a);
    if (e.shiftKey ? !dentro || i <= 0 : !dentro || i === lista.length - 1) { e.preventDefault(); (e.shiftKey ? lista[lista.length - 1] : lista[0]).focus(); }
  }
  /* vestuario (opcional): { items: [{ id, nombre, cat, color, precio }], estrellas, comprados, puestos, alComprar(id), alPoner(id) }:
     el vestuario de prestigio de Orbe, que se paga con estrellas (decisión del autor del 28‑nov) */
  garaje(catalogo, estado, alElegir, vestuario = null, extras = null) {
    const CAT = { casco: 'casco', ropa: 'ropa', pintura: 'pintura', piel: 'piel', pelo: 'pelo', estela: 'estela', mascota: 'compañero', espalda: 'espalda' };
    /* 25‑dic: lo que es del jugador. Lo que falta dice en qué nivel se gana y se puede adelantar con páginas (o, si la tienda está abierta, con dinero) */
    const PR = extras?.propiedad || null, falta = it => { const n = PR?.nivel(it.id); return (n ? 'Se gana en el nivel ' + n : '') + (it.causa ? (n ? ' · ' : '') + esc(it.causa) : ''); }, dolar = id => PR?.dolar(id) || '';
    const prest = vestuario && vestuario.items.length ? '<div class="prestigio"><h3>★ Vestuario de prestigio · tienes ' + fmt(vestuario.estrellas) + ' estrellas</h3><p class="d">Las estrellas se ganan con logros en Orbe (páginas perdidas, pistas, misiones, rachas y carreras) y solo se gastan aquí.</p><div class="lista">' + vestuario.items.map(it => {
      const tiene = vestuario.comprados.includes(it.id), puesto = vestuario.puestos.includes(it.id);
      const boton = puesto ? '<button class="b48" disabled>Puesto</button>' : tiene ? `<button class="b48" data-poner="${it.id}">Poner</button>` : `<button class="b48 primario" data-comprar="${it.id}"${vestuario.estrellas < it.precio ? ' disabled' : ''}>★ ${it.precio}</button>`;
      return `<div class="ficha"><span class="t"><i class="muestra" style="background:${esc(it.color || '#ccc')}"></i>${esc(it.nombre)}</span>${boton}<span class="d">${CAT[it.cat] || it.cat}${tiene ? ' · tuyo' : ''}</span></div>`;
    }).join('') + '</div></div>' : '';
    const seg = extras?.seguridad && extras.seguridad.items?.length ? '<div class="prestigio"><h3>🛡 Implementos de seguridad · ' + fmt(extras.seguridad.hojas) + ' ❦ · ' + fmt(extras.seguridad.creditos) + ' ◈</h3><p class="d">Se compran con Hojas de Las Bicis o Créditos de El Transporte Público y funcionan de verdad al rodar.</p><div class="lista">' + extras.seguridad.items.map(it => {
      const tiene = extras.seguridad.comprados.includes(it.id);
      const saldo = it.moneda === 'creditos' ? extras.seguridad.creditos : extras.seguridad.hojas;
      const signo = it.moneda === 'creditos' ? '◈' : '❦';
      const boton = tiene ? '<button class="b48" disabled>✓ Equipado</button>' : `<button class="b48 primario" data-seg="${it.id}"${saldo < it.precio ? ' disabled' : ''}>${signo} ${it.precio}</button>`;
      return `<div class="ficha${tiene ? ' actual' : ''}"><span class="t"><i class="muestra" style="background:${esc(it.color || '#0e6378')}"></i>${esc(it.nombre)}</span>${boton}<span class="d">${esc(it.beneficio)}</span></div>`;
    }).join('') + '</div></div>' : '';
    const acu = extras?.acuaticos && extras.acuaticos.items?.length ? '<div class="prestigio"><h3>🚤 Flota acuática · agua y Guatapé</h3><p class="d">Elige qué embarcación usarás al tocar 🚤 en el agua (sin cambiar tus 17 vehículos terrestres).</p><div class="lista">' + extras.acuaticos.items.map(it => {
      const actual = extras.acuaticos.actual === it.id;
      const vel = Math.round((it.velocidad_m_s || 12) * 3.6) + ' km/h';
      return `<div class="ficha${actual ? ' actual' : ''}"><span class="t"><i class="muestra" style="background:${esc(it.color || '#1f6fa8')}"></i>${esc(it.nombre)}</span><button class="b48${actual ? ' primario' : ''}" data-aq="${it.id}">${actual ? 'En uso' : 'Elegir'}</button><span class="d">${esc(it.ventaja)} · ${vel}</span></div>`;
    }).join('') + '</div></div>' : '';
    const pers = extras?.personaje && extras.personaje.categorias?.length ? (() => {
      const P = extras.personaje, cat = P.categorias.find(c => c.id === P.catActiva) || P.categorias[0];
      const tabs = '<div class="tabs-cos">' + P.categorias.map(c => `<button class="b48${c.id === cat.id ? ' primario' : ''}" data-cos-tab="${c.id}">${esc(c.nombre)}</button>`).join('') + '</div>';
      const items = cat.items.map(it => {
        const puesto = P.puestos?.[cat.id] === it.id;
        const gratis = !it.precio || it.precio <= 0;
        const tiene = gratis || P.comprados.includes(it.id);
        const boton = puesto ? '<button class="b48" disabled>Puesto</button>' : tiene ? `<button class="b48" data-cos-cat="${cat.id}" data-cos-id="${it.id}">Usar</button>` : `<button class="b48 primario" data-cos-cat="${cat.id}" data-cos-id="${it.id}"${P.paginas < it.precio ? ' disabled' : ''}>▤ ${fmt(it.precio)}</button>`;
        const muestra = it.color || (it.colores && it.colores[0]) || '#ccc';
        return `<div class="ficha${puesto ? ' actual' : ''}"><span class="t"><i class="muestra" style="background:${esc(muestra)}"></i>${esc(it.nombre)}</span>${boton}<span class="d">${gratis ? 'Gratis' : tiene ? (it.causa ? esc(it.causa) : 'Tuyo') : falta(it) || fmt(it.precio) + ' páginas'}</span>${tiene ? '' : dolar(it.id)}</div>`;
      }).join('');
      return `<div class="prestigio"><h3>🧑‍🎨 Tu repartidor · ${fmt(P.paginas)} ▤</h3><p class="d">Piel, pelo, casco, ropa, espalda y pintura: lo que eliges se ve al momento en tu personaje.</p><div class="lista">${tabs}${items}</div></div>`;
    })() : '';
    const comp = extras?.companeros && extras.companeros.items?.length ? '<div class="prestigio"><h3>🐾 Compañeros y estelas · ' + fmt(extras.companeros.paginas) + ' ▤</h3><p class="d">Alguien que ruede contigo, y algo que dejar atrás.</p><div class="lista">' + extras.companeros.items.map(it => {
      const puesto = extras.companeros.puestos[it.cat] === it.id;
      const gratis = !it.precio || it.precio <= 0;
      const tiene = gratis || extras.companeros.comprados.includes(it.id);
      const boton = puesto ? '<button class="b48" disabled>Puesto</button>' : tiene ? `<button class="b48" data-comp-cat="${it.cat}" data-comp-id="${it.id}">Usar</button>` : `<button class="b48 primario" data-comp-cat="${it.cat}" data-comp-id="${it.id}"${extras.companeros.paginas < it.precio ? ' disabled' : ''}>▤ ${fmt(it.precio)}</button>`;
      return `<div class="ficha${puesto ? ' actual' : ''}"><span class="t"><i class="muestra" style="background:${esc(it.color || '#c9935e')}"></i>${esc(it.nombre)}</span>${boton}<span class="d">${CAT[it.cat] || it.cat}${gratis ? ' · gratis' : tiene ? ' · tuyo' : ' · ' + (falta(it) || fmt(it.precio) + ' páginas')}</span>${tiene ? '' : dolar(it.id)}</div>`;
    }).join('') + '</div></div>' : '';
    const html = '<p class="d">Elige cómo recorrer la ciudad. Cada vehículo se gana subiendo de nivel, y con páginas lo puedes adelantar.</p><div class="lista">' + catalogo.vehiculos.map(v => {
      /* la velocidad real en plano (dinamica.js, 3‑dic: la que muestra el marcador); a pie y el jetpack, las de siempre */
      const kmh = DINAMICA[v.id] ? DINAMICA[v.id].vmax : typeof v.mundo_abierto.velocidad_m_s === 'number' ? Math.round(v.mundo_abierto.velocidad_m_s * 3.6) : null;
      const vel = kmh ? 'hasta ' + kmh + ' km/h' + (DINAMICA[v.id] && !DINAMICA[v.id].salto ? ' · no salta' : '') : 'camina 13 · corre 25 km/h';
      /* las barras: la velocidad en el mundo abierto (sobre 90 km/h) y el manejo de la carrera (sobre 1,3) */
      const pv = Math.round(100 * Math.min(1, (kmh || 25) / 90)), pm = Math.round(100 * Math.min(1, (v.carrera.manejo || 1) / 1.3));
      const actual = estado.vehiculo === v.id, mio = !PR || actual || PR.suyo(v.id);
      return `<div class="ficha${actual ? ' actual' : ''}"><span class="t">${esc(v.nombre)}</span>${mio ? `<button class="b48${actual ? ' primario' : ''}" data-v="${v.id}">${actual ? 'En uso' : 'Usar'}</button>` : `<button class="b48 primario" data-vp="${v.id}"${PR.paginas < v.precio ? ' disabled' : ''}>▤ ${fmt(v.precio)}</button>`}<span class="d">${esc(v.ventaja)} · ${vel}${mio ? '' : ' · Se gana en el nivel ' + PR.nivel(v.id)}</span>${mio ? '' : dolar(v.id)}<span class="barras-v">Velocidad<i style="--p:${pv}%"></i>Manejo<i style="--p:${pm}%"></i></span></div>`;
    }).join('') + '</div>' + seg + acu + pers + comp + prest;
    const cuerpo = this.abrirPanel('Garaje · 17 vehículos', html);
    cuerpo.querySelectorAll('button[data-v]').forEach(b => b.addEventListener('click', () => { alElegir(b.dataset.v); this.cerrarPanel(); }));
    /* se rehace con el panel abierto: no se mueve lo que se ve, y el foco vuelve al botón equivalente (A‑1) */
    const refrescarTodo = () => { const f = this.alCerrarPanel, foco = this._claveFoco(); this.garaje(catalogo, estado, alElegir, vestuario ? vestuario.refrescar() : null, extras ? extras.refrescar() : null); this.alCerrarPanel = f; this._focoPreferido = foco; };
    if (PR) { PR.cablear(cuerpo, refrescarTodo); cuerpo.querySelectorAll('button[data-vp]').forEach(b => b.addEventListener('click', () => { if (PR.comprar(b.dataset.vp)) refrescarTodo(); })); }
    if (vestuario) {
      cuerpo.querySelectorAll('button[data-comprar]').forEach(b => b.addEventListener('click', () => { if (vestuario.alComprar(b.dataset.comprar)) refrescarTodo(); }));
      cuerpo.querySelectorAll('button[data-poner]').forEach(b => b.addEventListener('click', () => { vestuario.alPoner(b.dataset.poner); refrescarTodo(); }));
    }
    if (extras?.seguridad) {
      cuerpo.querySelectorAll('button[data-seg]').forEach(b => b.addEventListener('click', () => { if (extras.seguridad.alComprar(b.dataset.seg)) refrescarTodo(); }));
    }
    if (extras?.acuaticos) {
      cuerpo.querySelectorAll('button[data-aq]').forEach(b => b.addEventListener('click', () => { extras.acuaticos.alElegir(b.dataset.aq); refrescarTodo(); }));
    }
    if (extras?.personaje) {
      cuerpo.querySelectorAll('button[data-cos-tab]').forEach(b => b.addEventListener('click', () => { extras.personaje.alTab(b.dataset.cosTab); refrescarTodo(); }));
      cuerpo.querySelectorAll('button[data-cos-id]').forEach(b => b.addEventListener('click', () => { if (extras.personaje.alElegir(b.dataset.cosCat, b.dataset.cosId)) refrescarTodo(); }));
    }
    if (extras?.companeros) {
      cuerpo.querySelectorAll('button[data-comp-id]').forEach(b => b.addEventListener('click', () => { if (extras.companeros.alElegir(b.dataset.compCat, b.dataset.compId)) refrescarTodo(); }));
    }
  }
  /* la historia: el prólogo de Orbe, los 3 actos del Valle de Aburrá, las postales anfibias de Guatapé,
     las páginas perdidas encontradas y las pistas del Señor Lugares */
  historia(paginas, prologo, estado, totalPistas = 7, ruta = [], cronica = null) {
    const tomadas = new Set(estado.perdidas);
    const paradas = ruta.map(p => `<div class="parada ${p.estado}"><i aria-hidden="true"></i><span><b>${esc(p.id)} · ${esc(p.nombre)}</b><small>${esc(p.estado === 'hecha' ? 'Entregada' : p.objetivo || '')}</small></span></div>`).join('');
    const bloqueOrbe = (ruta.length ? `<p class="kicker">La ruta del prólogo · Orbe</p><div class="ruta">${paradas}</div>` : '') +
      `<p class="kicker">Páginas perdidas de EMSAY · ${tomadas.size} de ${paginas.paginas.length}</p><p class="d">En Orbe se esconden las primeras ${prologo.paginas_perdidas.length}.</p><div class="lista">` + prologo.paginas_perdidas.map(p => {
      const pg = paginas.paginas[p.n - 1];
      const boton = vozDisponible() ? `<button class="b48 leer" data-leer="${p.n}" aria-label="Leer en voz alta la página ${p.n}">🔊 Leer</button>` : '';
      return tomadas.has(p.n) ? `<div class="ficha"><span class="t">${p.n}. ${esc(pg.titulo)}</span>${boton}<span class="d">${esc(pg.texto)}</span></div>` : `<div class="ficha"><span class="t">${p.n}. ???</span><span class="d">Dicen que está en ${esc(p.donde)}.</span></div>`;
    }).join('') + `</div><p class="kicker">Pistas del Señor Lugares · ${estado.pistas.length} de ${totalPistas}</p>`;
    const bloqueValle = cronica?.actosValle?.length ? cronica.actosValle.map(a => {
      const ms = a.misiones.map(m => `<div class="parada ${m.estado}"><i aria-hidden="true"></i><span><b>${esc(m.id)} · ${esc(m.nombre)}</b><small>${esc(m.estado === 'hecha' ? 'Cumplida · ' + m.mentor : m.mentor + (m.detalle ? ' · ' + m.detalle : ''))}</small></span></div>`).join('');
      return `<p class="kicker">${esc(a.titulo)}</p><div class="ruta">${ms}</div>`;
    }).join('') : '';
    const bloqueGuatape = cronica?.postalesGuatape?.length ? (() => {
      const halladas = cronica.postalesGuatape.filter(p => p.hallada).length;
      const tarjetas = cronica.postalesGuatape.map((p, i) => {
        const btn = p.hallada && vozDisponible() ? `<button class="b48 leer" data-leer-postal="${i}" aria-label="Leer en voz alta la postal ${esc(p.nombre)}">🔊 Leer</button>` : '';
        return p.hallada
          ? `<div class="ficha actual"><span class="t">📮 ${esc(p.nombre)}</span>${btn}<span class="d">${esc(p.texto)}</span></div>`
          : `<div class="ficha"><span class="t">📮 ${esc(p.nombre)} · sin hallar</span><span class="d">Boya flotante en ${esc(p.lugar || 'aguas abiertas')} del embalse de Guatapé.</span></div>`;
      }).join('');
      return `<p class="kicker">Postales anfibias de Guatapé · ${halladas} de ${cronica.postalesGuatape.length}</p><div class="lista">${tarjetas}</div>`;
    })() : '';
    const bloqueLogros = cronica?.logros?.items?.length ? (() => {
      const L = cronica.logros;
      const tarjetas = L.items.map(it => it.hecho
        ? `<div class="ficha actual"><span class="t">★ +${it.estrellas} · ${esc(it.nombre)}</span><span class="d">${esc(it.descripcion)}${it.frase ? ' · «' + esc(it.frase) + '»' : ''}</span></div>`
        : `<div class="ficha"><span class="t">☆ +${it.estrellas} · ${esc(it.nombre)}</span><span class="d">${esc(it.descripcion)}</span></div>`).join('');
      return `<p class="kicker">★ Logros y estrellas de Orbe · ${L.desbloqueados} de ${L.total} · tienes ${fmt(L.estrellas)} ★</p><p class="d">Cada logro suma estrellas ★ exclusivas para el Vestuario de prestigio del Garaje (pinturas, estelas 3D y mascotas de prestigio).</p><div class="lista">${tarjetas}</div>`;
    })() : '';
    const bloqueAgenda = cronica?.agenda?.items?.length ? (() => {
      const A = cronica.agenda;
      const lugar = A.lugar || 'Orbe';
      const evTxt = A.eventoActivo ? `Ahora en ${esc(lugar)}: <b>${esc(A.eventoActivo.nombre)}</b> · ${esc(A.eventoActivo.barrios.join(', '))}.` : `Encuentra a los 8 mentores en sus barrios ${lugar.startsWith('el ') ? 'del ' + esc(lugar.slice(3)) : 'de ' + esc(lugar)}.`;
      const tarjetas = A.items.map(it => {
        const badge = it.hecha ? '✓ Cumplida' : it.enHorario ? '● En horario' : it.horarioTexto;
        const habTxt = it.habilidad ? ` · 🎓 ${it.habilidad}` : '';
        const boton = cronica.alGuiarMentor ? `<button class="b48${it.enHorario && !it.hecha ? ' primario' : ''}" data-mentor-guia="${esc(it.actividadId)}">🧭 Guiar</button>` : '';
        return `<div class="ficha${it.hecha ? ' actual' : ''}"><span class="t"><i class="muestra" style="background:${esc(it.color)}"></i>${esc(it.nombreMentor)} · ${esc(it.titulo)}</span>${boton}<span class="d">${esc(it.barrio)} · ${esc(badge)}${esc(habTxt)} · +${it.paginas} ▤${it.hecha ? '' : ' · ★ +' + it.estrella}</span></div>`;
      }).join('');
      return `<p class="kicker">🗓 Agenda de los 8 mentores · ${A.completadas} de ${A.total}</p><p class="d">${evTxt} Completa los 8 para ganar el logro ★ +2 «Aprendiz de los ocho mentores».</p><div class="lista">${tarjetas}</div>`;
    })() : '';
    const html = cronica?.prioridad === 'guatape' ? bloqueGuatape + bloqueValle + bloqueOrbe + bloqueAgenda + bloqueLogros
      : cronica?.prioridad === 'valle' ? bloqueValle + bloqueGuatape + bloqueOrbe + bloqueAgenda + bloqueLogros
      : bloqueOrbe + bloqueAgenda + bloqueLogros + bloqueValle + bloqueGuatape;
    const c = this.abrirPanel('Historia', html);
    /* A‑9: el botón «🔊 Leer» de cada página o postal encontrada la lee con la voz del teléfono, aunque la lectura esté apagada */
    c.querySelectorAll('button[data-leer]').forEach(b => b.addEventListener('click', () => {
      const pg = paginas.paginas[+b.dataset.leer - 1]; if (pg) leerEnVoz(`${tr('Página ' + b.dataset.leer)}. ${tr(pg.titulo)}. ${tr(pg.texto)}`, { siempre: true });
    }));
    c.querySelectorAll('button[data-leer-postal]').forEach(b => b.addEventListener('click', () => {
      const p = cronica?.postalesGuatape?.[+b.dataset.leerPostal]; if (p) leerEnVoz(`${tr(p.nombre)}. ${tr(p.texto)}`, { siempre: true });
    }));
    if (cronica?.alGuiarMentor) {
      c.querySelectorAll('button[data-mentor-guia]').forEach(b => b.addEventListener('click', () => {
        this.cerrarPanel();
        cronica.alGuiarMentor(b.dataset.mentorGuia);
      }));
    }
  }
  pagina(pg) {
    const btn = vozDisponible() ? `<p><button class="b48 leer" data-leer-pag="1" aria-label="Leer en voz alta la página ${pg.n}">🔊 Leer</button></p>` : '';
    const c = this.abrirPanel('Página perdida ' + pg.n + ' · ' + pg.seccion, `<h3>${esc(pg.titulo)}</h3><div class="pagina-texto">${esc(pg.texto)}</div>${btn}`);
    c.querySelector('button[data-leer-pag]')?.addEventListener('click', () => leerEnVoz(`${tr('Página ' + pg.n)}. ${tr(pg.titulo)}. ${tr(pg.texto)}`, { siempre: true }));
    leerEnVoz(tr(pg.titulo) + '. ' + tr(pg.texto));
  }
  ajustes(a, alCambiar, alCerrar = null) {
    const fila = (id, etiqueta, control) => `<label class="ajuste" for="a-${id}"><span>${etiqueta}</span>${control}</label>`;
    /* B7 (§ 2.5 del relevo del sábado 12‑dic): agrupados en Controles, Imagen, Sonido y Accesibilidad; cada cambio se ve al momento */
    const grupo = (titulo, filas) => `<h3 class="ajustes-grupo">${titulo}</h3>` + filas.join('');
    const html = [
      grupo('Idioma', [fila('idioma', 'Idioma del juego', `<select id="a-idioma" translate="no">${Object.entries(IDIOMAS).map(([k, n]) => `<option value="${k}"${k === idiomaActual() ? ' selected' : ''}>${n}</option>`).join('')}</select>`)]),
      grupo('Controles', [
        fila('manejo', 'Manejo', `<select id="a-manejo"><option value="libre">Libre: la palanca apunta adonde vas</option><option value="manubrio">Manubrio: de lado gira, arriba acelera</option><option value="avanza">Avanza solo: toca a un lado para girar</option></select>`),
        fila('palanca', 'Palanca', `<select id="a-palanca"><option value="flotante">Flotante (donde toques)</option><option value="fija">Fija</option></select>`),
        fila('tamano', 'Tamaño de la palanca', `<input id="a-tamano" type="range" min="96" max="160" step="4" value="${a.tamano}">`),
        fila('opacidad', 'Opacidad de la palanca', `<input id="a-opacidad" type="range" min="0.3" max="1" step="0.05" value="${a.opacidad}">`),
        fila('zurdo', 'Modo zurdo (palanca a la derecha)', `<input id="a-zurdo" type="checkbox" ${a.zurdo ? 'checked' : ''}>`),
        fila('vuelo', 'Volar sin sostener: un toque a saltar enciende el jetpack o la avioneta y otro lo apaga', `<input id="a-vuelo" type="checkbox" ${a.vueloFijo ? 'checked' : ''}>`),
        fila('vibrar', 'Vibración al tocar los botones (donde el teléfono la tiene)', `<input id="a-vibrar" type="checkbox" ${a.vibrar !== false ? 'checked' : ''}>`),
        fila('autosubir', 'Avance automático al subir a un vehículo', `<input id="a-autosubir" type="checkbox" ${a.autoAlSubir ? 'checked' : ''}>`),
        fila('sensibilidad', 'Sensibilidad de la cámara', `<input id="a-sensibilidad" type="range" min="0.5" max="2" step="0.1" value="${a.sensibilidadCamara ?? 1}">`),
        fila('invertir', 'Invertir el giro de la cámara', `<input id="a-invertir" type="checkbox" ${a.invertirCamara ? 'checked' : ''}>`)
      ]),
      grupo('Imagen', [
        fila('perspectiva', 'Perspectiva al empezar', `<select id="a-perspectiva"><option value="maqueta">Maqueta (vista de pájaro)</option><option value="justa">Justa</option><option value="cercano">Rumbo cercano</option></select>`),
        fila('hora', 'Hora del día', `<select id="a-hora"><option value="ciclo">Corre con el juego (un día = 24 min)</option><option value="manana">Siempre de mañana</option><option value="tarde">Siempre de tarde</option><option value="noche">Siempre de noche</option></select>`),
        fila('clima', 'El tiempo', `<select id="a-clima"><option value="cambia">Cambia (nubes, llovizna, neblina)</option><option value="despejado">Siempre despejado</option><option value="nublado">Nublado</option><option value="llovizna">Con llovizna</option><option value="neblina">Con neblina</option></select>`),
        fila('calidad', 'Calidad (al reiniciar)', `<select id="a-calidad"><option value="auto">Automática</option><option value="alta">Alta</option><option value="media">Media</option><option value="baja">Baja (celular modesto)</option></select>`),
        fila('golpes', 'Voces de cómic (¡ZAS!) en las jugadas', `<input id="a-golpes" type="checkbox" ${a.golpes !== false ? 'checked' : ''}>`),
        fila('curvo', 'Mundo redondeado (se aplica al volver a abrir el juego)', `<input id="a-curvo" type="checkbox" ${a.mundoCurvo !== false ? 'checked' : ''}>`),
        fila('escala', 'Tamaño de la interfaz', `<select id="a-escala"><option value="0.92">Compacta</option><option value="1">Normal</option><option value="1.15">Grande</option><option value="1.3">Muy grande</option></select>`)
      ]),
      grupo('Sonido', [
        fila('sonido', 'Sonido', `<input id="a-sonido" type="checkbox" ${a.sonido ? 'checked' : ''}>`),
        fila('musica', 'Música', `<input id="a-musica" type="checkbox" ${a.musica !== false ? 'checked' : ''}>`),
        fila('volumen', 'Volumen de la música', `<input id="a-volumen" type="range" min="0.1" max="1" step="0.1" value="${a.volumenMusica ?? 0.7}">`),
        vozDisponible() ? fila('voz', 'Leer en voz alta los diálogos y las páginas, con la voz del teléfono', `<input id="a-voz" type="checkbox" ${a.leerEnVoz ? 'checked' : ''}>`) : ''
      ]),
      grupo('Accesibilidad', [
        fila('menos', 'Menos movimiento (sin vaivén de cámara)', `<input id="a-menos" type="checkbox" ${a.menosMovimiento ? 'checked' : ''}>`),
        fila('prisa', 'Sin prisa: el doble de tiempo en los encargos, la racha y las misiones con reloj', `<input id="a-prisa" type="checkbox" ${a.sinPrisa ? 'checked' : ''}>`)
      ]),
      this.alCopia ? grupo('Tu partida', ['<button id="a-copia" class="b48">Guardar o traer una copia</button>']) : ''
    ].join('') + CREDITOS;
    const c = this.abrirPanel('Ajustes', html, alCerrar);
    c.querySelector('#a-palanca').value = a.palanca; c.querySelector('#a-calidad').value = a.calidad; c.querySelector('#a-manejo').value = a.manejo || 'libre'; c.querySelector('#a-escala').value = String(a.escalaUi ?? 1); c.querySelector('#a-perspectiva').value = a.perspectiva || 'justa'; c.querySelector('#a-hora').value = a.hora || 'ciclo'; c.querySelector('#a-clima').value = a.clima || 'cambia';
    const leer = () => alCambiar({ golpes: c.querySelector('#a-golpes').checked, hora: c.querySelector('#a-hora').value, clima: c.querySelector('#a-clima').value, escalaUi: +c.querySelector('#a-escala').value, sensibilidadCamara: +c.querySelector('#a-sensibilidad').value, invertirCamara: c.querySelector('#a-invertir').checked, perspectiva: c.querySelector('#a-perspectiva').value, autoAlSubir: c.querySelector('#a-autosubir').checked, manejo: c.querySelector('#a-manejo').value, palanca: c.querySelector('#a-palanca').value, tamano: +c.querySelector('#a-tamano').value, opacidad: +c.querySelector('#a-opacidad').value, zurdo: c.querySelector('#a-zurdo').checked, vueloFijo: c.querySelector('#a-vuelo').checked, sonido: c.querySelector('#a-sonido').checked, musica: c.querySelector('#a-musica').checked, volumenMusica: +c.querySelector('#a-volumen').value, menosMovimiento: c.querySelector('#a-menos').checked, sinPrisa: c.querySelector('#a-prisa').checked, ...(c.querySelector('#a-voz') ? { leerEnVoz: c.querySelector('#a-voz').checked } : {}), mundoCurvo: c.querySelector('#a-curvo').checked, calidad: c.querySelector('#a-calidad').value, vibrar: c.querySelector('#a-vibrar').checked });
    c.querySelector('#a-copia')?.addEventListener('click', () => { this.alCerrarPanel = null; this.alCopia(alCerrar); });
    c.querySelectorAll('select, input').forEach(el => el.addEventListener('change', el.id === 'a-idioma' ? () => alCambiar({ idioma: el.value }) : leer));
  }
  /* (29‑dic, H10 de la auditoría) la copia de la partida, para pasarla a otro teléfono o no perderla: se copia o se baja como archivo, y se
     trae pegándola o abriendo el archivo. traer(texto) devuelve false si no es una copia del juego */
  copia(texto, traer, alCerrar = null) {
    const c = this.abrirPanel('Copia de tu partida', `<p class="d">Tu avance vive solo en este aparato. Guarda una copia para no perderlo o para seguir en otro.</p>
      <div class="lista"><button id="co-copiar" class="b48 primario">Copiar mi partida</button>${globalThis.Capacitor?.isNativePlatform?.() ? '' : '<button id="co-bajar" class="b48">Bajar como archivo</button>'}</div>
      <label class="co-traer" for="co-texto">Para traer una copia, pégala aquí o abre su archivo:</label><textarea id="co-texto" rows="3" spellcheck="false" translate="no"></textarea>
      <div class="lista"><label class="b48 co-abrir" for="co-archivo">Abrir un archivo</label><input id="co-archivo" type="file" accept=".json,application/json,text/plain"><button id="co-traer" class="b48">Traer esta copia</button></div>
      <p id="co-dice" class="d" role="status" aria-live="polite"></p>`, alCerrar);
    const q = id => c.querySelector('#' + id), dice = t => { q('co-dice').textContent = t; }; let seguro = false;
    q('co-copiar').onclick = async () => { try { await navigator.clipboard.writeText(texto()); dice('Copiada. Pégala en un mensaje o en una nota tuya'); } catch (e) { q('co-texto').value = texto(); q('co-texto').select(); dice('Aquí está tu copia: selecciónala y cópiala'); } };
    if (q('co-bajar')) q('co-bajar').onclick = () => { const u = URL.createObjectURL(new Blob([texto()], { type: 'application/json' })), a = document.createElement('a'); a.href = u; a.download = 'run-city-partida.json'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000); dice('Copia bajada'); };
    q('co-archivo').onchange = async e => { const f = e.target.files?.[0]; if (f) { q('co-texto').value = (await f.text()).slice(0, 400000); seguro = false; } };
    q('co-traer').onclick = () => {
      if (!traer(q('co-texto').value, false)) { dice('Eso no es una copia de Run City'); return; }
      if (!seguro) { seguro = true; q('co-traer').textContent = 'Sí, reemplazar mi partida'; dice('Esto reemplaza la partida de este aparato. Toca otra vez para seguir'); return; }
      traer(q('co-texto').value, true);
    };
    return c;
  }
  pausa(alSeguir, alAjustes, alPortada, alPostal = null) {
    const c = this.abrirPanel('Pausa', '<div class="lista"><button id="z-seguir" class="b56 primario">Seguir</button><button id="z-ajustes" class="b48">Ajustes</button>' + (alPostal ? '<button id="z-postal" class="b48">Modo postal (mirar la ciudad)</button>' : '') + '<button id="z-portada" class="b48">Volver a la portada</button></div>', alSeguir);
    if (alPostal) c.querySelector('#z-postal').addEventListener('click', () => { this.alCerrarPanel = null; this.cerrarPanel(); alPostal(); });
    c.querySelector('#z-seguir').addEventListener('click', () => this.cerrarPanel());
    c.querySelector('#z-ajustes').addEventListener('click', () => { this.alCerrarPanel = null; alAjustes(); });
    c.querySelector('#z-portada').addEventListener('click', () => { this.alCerrarPanel = null; this.cerrarPanel(); alPortada(); });
    return c;
  }
  carga(texto, frac) { $('carga-texto').textContent = texto; $('carga-barra').style.width = Math.round(frac * 100) + '%'; }
  listo() { $('carga').hidden = true; }
}
