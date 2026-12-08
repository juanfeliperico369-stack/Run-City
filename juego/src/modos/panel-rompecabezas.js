/* Run City · el panel de los rompecabezas de los juegos originales (7‑dic, Claude B): el Circuito LED, el Tótem Óptico, el
   Laberinto de Moravia, el Semaforero, el Despacho y el Maquinista Línea A de EnCicla; los Semáforos del Metroplús, el Reparto
   de alimentadores y «Arma el cable» de El Metro; y el Turno Roguelite.
   El contrato de los paneles de comun/ui: montarRompecabezas(contenedor, { estadoInicial, alAccion }) → { actualizar, destruir }.
   - La barra, el mensaje del guía (Gómez en EnCicla, Rosalba en El Metro) y los botones se pintan con lo que llega a
     actualizar (el anfitrión lo hace unas cuatro veces por segundo, y en el acto después de cada toque).
   - El tablero es un lienzo que se dibuja en cada cuadro con el turno vivo (estado.ver()): los carros, los buses y el rayo se
     mueven suave aunque la barra se pinte despacio.
   - Todo se juega sin tocar el tablero: botones grandes (≥ 48 px) y el teclado del anfitrión (flechas, Enter, 1 a 9).
   - Los colores van con una forma (● ▲ ■ ◆, ↔ ↕) para quien no distingue los colores (F7, A‑4); nada parpadea (A‑6).
   Sin librerías ni recursos externos: el estilo va aquí mismo. */
import { FORMAS, VEHICULOS_METROPLUS } from './rompecabezas.js';

const ESTILO = `
.rz-panel { box-sizing: border-box; width: 100%; height: 100%; display: grid; grid-template-columns: minmax(0, 1fr);
  grid-template-rows: auto auto minmax(0, 1fr) auto; grid-template-areas: "barra" "guia" "tablero" "botones";
  background: #0b1712; color: #f4f1ea; font: 15px/1.35 system-ui, -apple-system, 'Segoe UI', Roboto, 'Noto Sans', sans-serif;
  --rz-acento: #26824b; --rz-acento-claro: #7fd39c; }
.rz-panel.rz-metro { --rz-acento: #1c5c9c; --rz-acento-claro: #8fc1f0; }
.rz-panel *, .rz-panel *::before, .rz-panel *::after { box-sizing: border-box; }
.rz-panel button { font: inherit; font-weight: 700; min-height: 48px; min-width: 48px; border-radius: 12px; cursor: pointer;
  border: 2px solid #0b1712; background: #f4f1ea; color: #10231c; padding: 6px 12px; touch-action: manipulation; }
.rz-panel button:focus-visible { outline: 3px solid #ffd84a; outline-offset: 2px; }
.rz-panel button:disabled { opacity: .55; cursor: default; }
.rz-barra { grid-area: barra; display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; padding: 8px 10px 6px;
  background: #10231c; border-bottom: 3px solid var(--rz-acento); }
.rz-tit { flex: 1 1 180px; min-width: 0; }
.rz-tit h2 { margin: 0; font-size: 17px; line-height: 1.2; }
.rz-tit p { margin: 2px 0 0; font-size: 13px; color: #c9d6cf; }
.rz-top { display: flex; gap: 8px; }
.rz-top button { width: 48px; padding: 0; font-size: 18px; }
.rz-datos { flex: 1 1 100%; display: flex; flex-wrap: wrap; gap: 6px; margin: 0; padding: 0; list-style: none; }
.rz-datos li { background: #1b3a2e; border-radius: 999px; padding: 3px 10px; font-size: 14px; font-weight: 700; white-space: nowrap; }
.rz-metro .rz-datos li { background: #18324d; }
.rz-guia { grid-area: guia; margin: 0; padding: 6px 12px; font-size: 14px; background: #13261f; color: #f4f1ea; }
.rz-metro .rz-guia { background: #142638; }
.rz-guia b { color: var(--rz-acento-claro); margin-right: 4px; }
.rz-tablero { grid-area: tablero; position: relative; min-height: 0; min-width: 0; }
.rz-lienzo { position: absolute; inset: 0; width: 100%; height: 100%; display: block; touch-action: none; outline: none; }
.rz-lienzo:focus-visible { box-shadow: inset 0 0 0 3px #ffd84a; }
.rz-elegir { position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: center; gap: 10px; padding: 12px;
  background: rgba(8, 18, 14, .86); overflow: auto; }
.rz-elegir[hidden] { display: none; }
.rz-elegir h3 { margin: 0 0 2px; text-align: center; font-size: 18px; }
.rz-mejora { display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: 2px 10px; text-align: left; min-height: 64px !important; }
.rz-mejora .rz-ico { grid-row: span 2; font-size: 26px; }
.rz-mejora small { grid-column: 2; font-weight: 400; font-size: 14px; }
.rz-mejora kbd { grid-row: span 2; grid-column: 3; font: 700 14px system-ui, sans-serif; border: 2px solid #10231c; border-radius: 6px; padding: 1px 7px; }
.rz-botones { grid-area: botones; display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; padding: 8px 10px calc(8px + env(safe-area-inset-bottom, 0px));
  background: #10231c; border-top: 1px solid #234a3b; }
.rz-metro .rz-botones { background: #10233a; border-top-color: #22405e; }
.rz-botones:empty { display: none; }
.rz-botones button { flex: 1 1 64px; max-width: 220px; }
.rz-botones button.on { background: #1f7a43; color: #fff; border-color: #f4f1ea; }
@media (orientation: landscape) and (max-height: 560px) {
  .rz-panel { grid-template-columns: minmax(0, 1fr) minmax(220px, 36%); grid-template-rows: auto minmax(0, 1fr) auto;
    grid-template-areas: "barra barra" "tablero guia" "tablero botones"; }
  .rz-guia { align-self: start; }
  .rz-botones { border-top: 0; align-content: flex-end; }
}
`;

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mmss = s => { s = Math.max(0, Math.round(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/* los colores de las líneas de El Metro (arte/06-guia-unica-ia.md de El Metro) */
const LINEA = { A: '#1C5C9C', B: '#E38835', K: '#B8CF40', J: '#F6C538', P: '#EC343A', MP1: '#0E6F76', MP2: '#65A9AC' };
const CARROS = ['#e9eef3', '#c43a26', '#2a5a92', '#f5c400', '#3f8f5a'];
const PETALOS = ['#ff8fc7', '#ffd84a', '#ff6b5a', '#b07cff', '#ffffff'];

export function montarRompecabezas(contenedor, { estadoInicial = {}, alAccion = null } = {}) {
  const doc = contenedor.ownerDocument || globalThis.document, vent = doc.defaultView || globalThis;
  if (!doc.getElementById('rz-estilo')) { const st = doc.createElement('style'); st.id = 'rz-estilo'; st.textContent = ESTILO; doc.head.append(st); }
  let e = { ...estadoInicial };
  const metro = e.edicion === 'metro';
  /* la barra, el lienzo y los botones se crean una vez; después solo se les cambia lo que cambió */
  contenedor.innerHTML = `<section class="rz-panel${metro ? ' rz-metro' : ''}" role="region" aria-label="${esc(e.titulo || 'Rompecabezas')}">
    <header class="rz-barra"><div class="rz-tit"><h2></h2><p></p></div>
      <div class="rz-top"><button type="button" data-accion="pausar" aria-label="Pausa" aria-pressed="false">❚❚</button><button type="button" data-accion="cerrar" aria-label="Salir">✕</button></div>
      <ul class="rz-datos"></ul></header>
    <p class="rz-guia" role="status" aria-live="polite"></p>
    <div class="rz-tablero"><canvas class="rz-lienzo" role="img" tabindex="0"></canvas><div class="rz-elegir" hidden></div></div>
    <div class="rz-botones"></div>
  </section>`;
  const raiz = contenedor.firstElementChild, guia = raiz.querySelector('.rz-guia'), h2 = raiz.querySelector('.rz-tit h2'), sub = raiz.querySelector('.rz-tit p'),
    bPausa = raiz.querySelector('[data-accion="pausar"]'), datos = raiz.querySelector('.rz-datos'),
    cv = raiz.querySelector('.rz-lienzo'), elegir = raiz.querySelector('.rz-elegir'), botonera = raiz.querySelector('.rz-botones');
  const C = cv.getContext('2d');
  const enviar = ev => { if (typeof alAccion === 'function') alAccion(ev, e); };

  /* ---------- la parte del DOM: solo se toca lo que cambió (el lector de pantalla no repite, y el foco no salta) ---------- */
  const previo = { datos: '', guia: '', elegir: '', claves: null, aria: '' };
  const poner = (el, clave, html) => { if (previo[clave] !== html) { previo[clave] = html; el.innerHTML = html; } };
  const fijar = (el, prop, v) => { if (el[prop] !== v) el[prop] = v; };
  const atributo = (el, k, v) => { if (el.getAttribute(k) !== v) el.setAttribute(k, v); };
  function pintar() {
    const et = e.etapa || {}, ronda = e.puntos != null, mon = e.moneda || (metro ? '◈' : '❦');
    fijar(h2, 'textContent', e.titulo || '');
    fijar(sub, 'textContent', `${ronda ? 'Ronda' : 'Etapa'} ${(et.i ?? 0) + 1} de ${et.n ?? 1} · ${et.nombre || ''}`);
    fijar(bPausa, 'textContent', e.pausado ? '▶' : '❚❚'); atributo(bPausa, 'aria-pressed', e.pausado ? 'true' : 'false');
    poner(datos, 'datos', [
      `<li aria-label="${e.cuentaAtras ? 'Quedan' : 'Llevas'} ${mmss(e.relojSeg)}">⏱ ${mmss(e.relojSeg)}</li>`,
      `<li aria-label="${e.hojas | 0} ${mon === '◈' ? 'créditos' : 'hojas'}">${mon} ${e.hojas | 0}</li>`,
      e.racha > 0 ? `<li aria-label="Racha de ${e.racha}">🔥 ${e.racha}${e.combo > 1 ? ' · ×' + e.combo : ''}</li>` : '',
      e.vidas != null ? `<li aria-label="Vidas: ${esc(e.vidas)}">♥ ${esc(e.vidas)}</li>` : '',
      ronda ? `<li aria-label="${e.puntos} puntos">★ ${e.puntos}</li>` : '',
      (c => c ? `<li>${esc(c)}</li>` : '')(cifra(e.ver?.()?.et))
    ].join(''));
    poner(guia, 'guia', `<b>${metro ? 'Rosalba' : 'Gómez'}:</b>${esc(e.mensajeGomez)}`);
    /* los botones: si son los mismos, se les cambia el texto en su sitio (en el Metroplús cambian con cada luz) */
    const lista = e.botones || [], claves = lista.map(b => b.k).join('|');
    if (claves !== previo.claves) { previo.claves = claves; botonera.innerHTML = lista.map(b => `<button type="button" data-accion="boton-${esc(b.k)}"></button>`).join(''); }
    lista.forEach((b, i) => { const el = botonera.children[i]; if (!el) return; fijar(el, 'textContent', b.texto); atributo(el, 'aria-label', b.aria || b.texto); el.classList.toggle('on', !!b.on); fijar(el, 'disabled', !!e.pausado); });
    /* las mejoras del Roguelite: al salir, el foco del teclado pasa a la primera; al escoger, vuelve al tablero */
    const el = e.elegir, focoAqui = raiz.contains(doc.activeElement), enElegir = elegir.contains(doc.activeElement);
    poner(elegir, 'elegir', el ? `<h3>Escoge una mejora</h3>` + el.map((p, i) => `<button type="button" class="rz-mejora" data-accion="mejora-${i}"><span class="rz-ico" aria-hidden="true">${esc(p.icono)}</span><span>${esc(p.nombre)}</span><small>${esc(p.texto)}</small><kbd aria-hidden="true">${i + 1}</kbd></button>`).join('') : '');
    const antes = elegir.hidden; elegir.hidden = !el;
    try { if (el && antes && focoAqui) elegir.querySelector('button')?.focus({ preventScroll: true }); else if (!el && !antes && (enElegir || !raiz.contains(doc.activeElement))) cv.focus({ preventScroll: true }); } catch (x) { /* sin foco no pasa nada */ }
    const aria = describir();
    if (previo.aria !== aria) { previo.aria = aria; cv.setAttribute('aria-label', aria); }
  }
  /* lo que dice el tablero a quien no lo ve. En los de girar cambia con cada toque (así se oye el avance); en los que corren
     solos es fijo: lo que pasa lo dice la línea del guía, que es la que se anuncia */
  function describir() {
    const E = e.ver?.()?.et; if (!E) return 'Tablero';
    switch (E.tipo) {
      case 'conexiones': { const on = E.conectadas(), n = E.m.filter(v => v).length; return `${E.tema === 'cable' ? 'Ladera' : 'Tablero'} de ${E.W} por ${E.H}: ${on.filter((v, i) => v && E.m[i]).length} de ${n} piezas conectadas, ${E.giros} giros. Flechas: mover el cursor; Enter: girar la pieza.`; }
      case 'espejos': return `Tótem de ${E.n} por ${E.n}: el rayo ${E.traza().llega ? 'ya llega' : 'todavía no llega'} al lector, ${E.giros} giros. Flechas: mover el cursor; Enter: girar el espejo.`;
      case 'laberinto': return `Jardín de ${E.n} por ${E.n}: la bola está en la columna ${E.bx + 1}, fila ${E.by + 1}; la flor, abajo a la derecha. ${E.movidas} movidas. Flechas: rodar la bola.`;
      case 'semaforero': return 'El cruce del semáforo dañado: la calle va de norte a sur y la avenida de oriente a occidente. Teclas 1 y 2: PARE o SIGA.';
      case 'desvios': return (E.reparto ? 'La calle de los alimentadores, con tres estaciones' : E.tema === 'metro' ? 'La vía, con tres andenes' : 'La banda, con tres bahías') + ' y dos desvíos. Teclas 1 y 2: cambiar los desvíos.';
      case 'metroplus': return `${E.P.n}: ${E.X.length} ${E.X.length === 1 ? 'cruce' : 'cruces'} con semáforo y el carril del Metroplús. Teclas 1 a ${E.X.length}: cambiar el verde.`;
      default: return 'Tablero';
    }
  }

  /* ---------- tocar el tablero ---------- */
  let medida = { w: 1, h: 1 };
  const geo = (E, w = medida.w, h = medida.h) => { const tam = E.tam || { w: 1, h: 1 }, pad = 10, s = Math.max(0.01, Math.min((w - 2 * pad) / tam.w, (h - 2 * pad) / tam.h)); return { s, ox: (w - tam.w * s) / 2, oy: (h - tam.h * s) / 2 }; };
  let abajo = null;
  const alBajar = ev => { abajo = { x: ev.clientX, y: ev.clientY, id: ev.pointerId }; try { cv.setPointerCapture(ev.pointerId); } catch (x) { /* sin captura no pasa nada */ } ev.preventDefault(); };
  const alSubir = ev => {
    if (!abajo || ev.pointerId !== abajo.id) return; const a = abajo; abajo = null;
    const E = e.ver?.()?.et; if (!E || e.pausado || e.elegir) return;
    const dx = ev.clientX - a.x, dy = ev.clientY - a.y, largo = Math.hypot(dx, dy);
    /* en Moravia, deslizar hace rodar la bola hacia allá (como en el original); en lo demás, un dedo que se corre poco es un toque */
    if (largo > 24 && E.tipo === 'laberinto') { enviar({ tipo: 'mover', d: Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0) }); return; }
    if (largo > 48) return;
    const r = cv.getBoundingClientRect(), G = geo(E, r.width, r.height);
    enviar({ tipo: 'tocar', x: (a.x - r.left - G.ox) / G.s, y: (a.y - r.top - G.oy) / G.s });
  };
  const alCancelar = () => { abajo = null; };
  cv.addEventListener('pointerdown', alBajar); cv.addEventListener('pointerup', alSubir); cv.addEventListener('pointercancel', alCancelar);
  const alClick = ev => {
    const b = ev.target.closest('button[data-accion]'); if (!b || b.disabled || !raiz.contains(b)) return;
    const a = b.dataset.accion;
    if (a === 'pausar' || a === 'cerrar') return enviar({ tipo: a });
    if (a.startsWith('mejora-')) return enviar({ tipo: 'mejora', k: Number(a.slice(7)) });
    if (a.startsWith('boton-')) { const k = a.slice(6), d = (e.botones || []).find(x => x.k === k); if (d) enviar(d.ev ? { ...d.ev } : { tipo: 'boton', k }); }
  };
  raiz.addEventListener('click', alClick);

  /* ---------- el lienzo: cada cuadro, con el turno vivo ---------- */
  let ro = null;
  const medir = () => { const r = cv.getBoundingClientRect(); medida = { w: Math.max(1, r.width), h: Math.max(1, r.height) }; };
  if (vent.ResizeObserver) { ro = new vent.ResizeObserver(medir); ro.observe(cv); }
  medir();
  let raf = 0, vivo = true;
  const cuadro = ms => {
    if (!vivo) return; raf = vent.requestAnimationFrame(cuadro);
    if (!ro) medir();
    const dpr = Math.min(2, vent.devicePixelRatio || 1), w = Math.round(medida.w * dpr), h = Math.round(medida.h * dpr);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    C.setTransform(dpr, 0, 0, dpr, 0, 0); C.clearRect(0, 0, medida.w, medida.h);
    const T = e.ver?.(), E = T?.et; if (!E) return;
    const t = ms / 1000, G = geo(E);
    C.save(); C.translate(G.ox, G.oy); C.scale(G.s, G.s); C.beginPath(); C.rect(0, 0, E.tam.w, E.tam.h); C.clip();
    try { (DIBUJOS[E.tipo] || (() => {}))(C, E, t, T, e); } catch (x) { /* un cuadro mal dibujado no tumba el panel */ }
    C.restore();
    if (e.pausado || e.elegir) { C.fillStyle = 'rgba(8, 18, 14, .55)'; C.fillRect(0, 0, medida.w, medida.h); }
    if (e.pausado) { C.fillStyle = '#f4f1ea'; C.font = '700 22px system-ui, sans-serif'; C.textAlign = 'center'; C.textBaseline = 'middle'; C.fillText('En pausa', medida.w / 2, medida.h / 2); }
  };
  raf = vent.requestAnimationFrame(cuadro);
  pintar();

  return {
    actualizar(nuevo) { e = { ...e, ...nuevo }; pintar(); },
    destruir() {
      vivo = false; vent.cancelAnimationFrame?.(raf); ro?.disconnect();
      cv.removeEventListener('pointerdown', alBajar); cv.removeEventListener('pointerup', alSubir); cv.removeEventListener('pointercancel', alCancelar);
      raiz.removeEventListener('click', alClick); contenedor.innerHTML = '';
    }
  };
}

/* la cifra de la etapa, en la barra (en el lienzo tapaba la esquina del tablero) */
function cifra(E) {
  if (!E) return '';
  if (E.tipo === 'conexiones' || E.tipo === 'espejos') return `Giros ${E.giros}${E.ideal ? ' · ideal ' + E.ideal : ''}`;
  if (E.tipo === 'laberinto') return `Movidas ${E.movidas}`;
  if (E.tipo === 'semaforero') return `🚗 ${E.pasaron}/${E.meta}${E.choques ? ' · 💥 ' + E.choques : ''}`;
  if (E.tipo === 'desvios') return E.reparto ? `🚆 ${E.trenes} ${E.trenes === 1 ? 'tren' : 'trenes'}` : `${E.tema === 'metro' ? '🚇' : '📦'} ${E.ok}${E.meta ? '/' + E.meta : ''}`;
  if (E.tipo === 'metroplus') return `🚌 ${E.buses}/${E.meta} · 🚏 ${E.servidas}`;
  return '';
}

function redondo(C, x, y, w, h, r) { C.beginPath(); C.moveTo(x + r, y); C.arcTo(x + w, y, x + w, y + h, r); C.arcTo(x + w, y + h, x, y + h, r); C.arcTo(x, y + h, x, y, r); C.arcTo(x, y, x + w, y, r); C.closePath(); }
/* el texto se escribe siempre con letra de 32 px y se escala: en el Metroplús y Moravia la unidad es una casilla, y una letra
   de menos de un píxel se ve mal en algunos navegadores */
function texto(C, s, x, y, tam, color, borde = 'rgba(0,0,0,.65)') {
  const k = tam / 32; C.save(); C.translate(x, y); C.scale(k, k);
  C.font = '700 32px system-ui, sans-serif'; C.textAlign = 'center'; C.textBaseline = 'middle';
  if (borde) { C.lineWidth = 7; C.lineJoin = 'round'; C.strokeStyle = borde; C.strokeText(s, 0, 0); }
  C.fillStyle = color; C.fillText(s, 0, 0); C.restore();
}
const grado = m => (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1) + ((m >> 3) & 1);

/* ---------- cada tablero ---------- */
const DIBUJOS = {
  /* el Circuito LED (piezas de cable sobre la placa) y Arma el cable (la ladera con casas, torres y estaciones) */
  conexiones(C, E, t, T) {
    const { W, H, m } = E, on = E.conectadas(), cable = E.tema === 'cable';
    const linea = LINEA[/Línea (\w)/.exec(T?.nombreEtapa || '')?.[1]] || LINEA.MP1;
    if (cable) {
      const g = C.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#7aa86a'); g.addColorStop(1, '#4f7d45'); C.fillStyle = g; C.fillRect(0, 0, W, H);
      C.strokeStyle = 'rgba(255,255,255,.08)'; C.lineWidth = 0.03; for (let k = 1; k < H * 2; k++) { C.beginPath(); C.moveTo(0, k * 0.5); C.bezierCurveTo(W * 0.3, k * 0.5 - 0.25, W * 0.7, k * 0.5 + 0.25, W, k * 0.5); C.stroke(); }
    } else { C.fillStyle = '#0f241c'; C.fillRect(0, 0, W, H); C.strokeStyle = '#1d3d31'; C.lineWidth = 0.03; for (let x = 0; x <= W; x++) { C.beginPath(); C.moveTo(x, 0); C.lineTo(x, H); C.stroke(); } for (let y = 0; y <= H; y++) { C.beginPath(); C.moveTo(0, y); C.lineTo(W, y); C.stroke(); } }
    for (let i = 0; i < m.length; i++) {
      const x = i % W, y = (i / W) | 0, v = m[i];
      if (!v) { if (cable) casas(C, x, y, i); continue; }
      const prendida = on[i], gd = grado(v);
      C.save(); C.translate(x + 0.5, y + 0.5); C.rotate(-(E.gira[i] || 0) * Math.PI / 2);
      const brazos = (ancho, color) => { C.strokeStyle = color; C.lineWidth = ancho; C.lineCap = 'round'; C.beginPath(); for (let d = 0; d < 4; d++) if (v & (1 << d)) { C.moveTo(0, 0); C.lineTo([0, 0.5, 0, -0.5][d], [-0.5, 0, 0.5, 0][d]); } C.stroke(); };
      if (cable) {
        brazos(0.09, prendida ? '#1c1f22' : '#4a4f52');
        if (gd === 1) { C.fillStyle = '#f4f1ea'; C.fillRect(-0.3, -0.24, 0.6, 0.44); C.fillStyle = prendida ? linea : '#8f979b'; C.fillRect(-0.36, -0.34, 0.72, 0.14); C.fillStyle = '#2b2f33'; C.fillRect(-0.08, -0.04, 0.16, 0.24); }
        else if (gd >= 3) { C.strokeStyle = '#2b2f33'; C.lineWidth = 0.05; C.strokeRect(-0.16, -0.16, 0.32, 0.32); C.beginPath(); C.moveTo(-0.16, -0.16); C.lineTo(0.16, 0.16); C.moveTo(0.16, -0.16); C.lineTo(-0.16, 0.16); C.stroke(); }
        else { C.fillStyle = prendida ? linea : '#6b7377'; C.beginPath(); C.arc(0, 0, 0.09, 0, TAU); C.fill(); }
      } else {
        if (prendida) brazos(0.26, 'rgba(124,255,107,.22)');
        brazos(0.12, prendida ? '#7cff6b' : '#56786a');
        if (i === E.fuente) { C.fillStyle = '#ffd84a'; redondo(C, -0.24, -0.24, 0.48, 0.48, 0.08); C.fill(); texto(C, '⚡', 0, 0.01, 0.32, '#10231c', null); }
        else if (gd === 1) { C.fillStyle = prendida ? '#ffe14d' : '#3f5a4f'; C.beginPath(); C.arc(0, 0, 0.17, 0, TAU); C.fill(); C.strokeStyle = '#0f241c'; C.lineWidth = 0.04; C.stroke(); }
      }
      C.restore();
    }
    /* al cerrar la línea, las cabinas ruedan */
    if (cable && E.ganado) for (let i = 0; i < m.length; i++) for (const [b, dx, dy] of [[2, 1, 0], [4, 0, 1]]) if (m[i] & b) {
      const x = i % W + 0.5, y = ((i / W) | 0) + 0.5, u = (t * 0.7 + i * 0.37) % 1;
      C.fillStyle = linea; redondo(C, x + dx * u - 0.13, y + dy * u - 0.1, 0.26, 0.22, 0.05); C.fill(); C.fillStyle = '#e8f3ff'; C.fillRect(x + dx * u - 0.08, y + dy * u - 0.05, 0.16, 0.07);
    }
    if (!E.ganado) cursor(C, E.cursor % W, (E.cursor / W) | 0);
  },
  /* el Tótem Óptico: la antena a la izquierda, los espejos, los bloques y el lector verde */
  espejos(C, E) {
    const n = E.n, { pts, llega } = E.traza();
    C.fillStyle = '#0b141d'; C.fillRect(0, 0, n + 1, n); C.fillStyle = '#152536'; C.fillRect(1, 0, n, n);
    C.strokeStyle = '#21364c'; C.lineWidth = 0.03; for (let x = 1; x <= n + 1; x++) { C.beginPath(); C.moveTo(x, 0); C.lineTo(x, n); C.stroke(); } for (let y = 0; y <= n; y++) { C.beginPath(); C.moveTo(1, y); C.lineTo(n + 1, y); C.stroke(); }
    /* la antena */
    C.strokeStyle = '#cfd8e3'; C.lineWidth = 0.06; C.beginPath(); C.moveTo(0.5, E.sy + 0.85); C.lineTo(0.5, E.sy + 0.3); C.stroke();
    for (const r of [0.14, 0.26]) { C.beginPath(); C.arc(0.5, E.sy + 0.3, r, -Math.PI * 0.35, Math.PI * 0.35); C.stroke(); }
    /* el lector */
    C.fillStyle = llega ? '#46f08a' : '#1f9d55'; C.fillRect(E.tx + 1.18, E.ty + 0.18, 0.64, 0.64); C.fillStyle = '#0b141d'; C.beginPath(); C.arc(E.tx + 1.5, E.ty + 0.5, 0.14, 0, TAU); C.fill();
    for (let i = 0; i < E.celda.length; i++) {
      const c = E.celda[i], x = i % n + 1, y = (i / n) | 0; if (!c) continue;
      if (c === 3) { C.fillStyle = '#5b6470'; C.fillRect(x + 0.1, y + 0.1, 0.8, 0.8); C.fillStyle = '#727c89'; C.fillRect(x + 0.1, y + 0.1, 0.8, 0.12); continue; }
      C.lineCap = 'round'; C.strokeStyle = '#7d8a99'; C.lineWidth = 0.16; C.beginPath();
      if (c === 1) { C.moveTo(x + 0.18, y + 0.82); C.lineTo(x + 0.82, y + 0.18); } else { C.moveTo(x + 0.18, y + 0.18); C.lineTo(x + 0.82, y + 0.82); } C.stroke();
      C.strokeStyle = '#e8eef5'; C.lineWidth = 0.08; C.stroke();
    }
    /* el rayo */
    const col = llega ? '#46f08a' : '#ff4d3a';
    for (const [ancho, color] of [[0.22, llega ? 'rgba(70,240,138,.28)' : 'rgba(255,77,58,.28)'], [0.07, col]]) {
      C.strokeStyle = color; C.lineWidth = ancho; C.lineCap = 'round'; C.lineJoin = 'round'; C.beginPath();
      pts.forEach(([x, y], k) => { const px = x + 1.5, py = y + 0.5; if (k) C.lineTo(px, py); else C.moveTo(px, py); }); C.stroke();
    }
    if (!E.ganado) cursor(C, E.cursor % n + 1, (E.cursor / n) | 0);
  },
  /* el Laberinto de Moravia: los setos, la flor y la bola que rueda */
  laberinto(C, E) {
    const n = E.n; C.fillStyle = '#8cc46f'; C.fillRect(0, 0, n, n);
    C.strokeStyle = '#1f5a2c'; C.lineWidth = 0.14; C.lineCap = 'round'; C.beginPath();
    for (let i = 0; i < n * n; i++) { const x = i % n, y = (i / n) | 0, w = E.muro[i]; if (w & 1) { C.moveTo(x, y); C.lineTo(x + 1, y); } if (w & 8) { C.moveTo(x, y); C.lineTo(x, y + 1); } if (w & 4) { C.moveTo(x, y + 1); C.lineTo(x + 1, y + 1); } if (w & 2) { C.moveTo(x + 1, y); C.lineTo(x + 1, y + 1); } }
    C.stroke();
    const fx = E.gx + 0.5, fy = E.gy + 0.5; for (let k = 0; k < 5; k++) { C.fillStyle = PETALOS[k]; C.beginPath(); C.arc(fx + Math.cos(k * 1.2566) * 0.17, fy + Math.sin(k * 1.2566) * 0.17, 0.13, 0, TAU); C.fill(); }
    C.fillStyle = '#f2b51d'; C.beginPath(); C.arc(fx, fy, 0.09, 0, TAU); C.fill();
    let bx = E.bx + 0.5, by = E.by + 0.5;
    if (E.rueda) { const k = 1 - clamp(E.rueda.t / 0.16, 0, 1), s = 1 - (1 - k) * (1 - k); bx = E.rueda.x + 0.5 + (E.bx - E.rueda.x) * s; by = E.rueda.y + 0.5 + (E.by - E.rueda.y) * s; }
    C.fillStyle = 'rgba(0,0,0,.25)'; C.beginPath(); C.ellipse(bx + 0.05, by + 0.08, 0.28, 0.2, 0, 0, TAU); C.fill();
    C.fillStyle = '#ffffff'; C.beginPath(); C.arc(bx, by, 0.3, 0, TAU); C.fill(); C.strokeStyle = '#1f5a2c'; C.lineWidth = 0.04; C.stroke();
    C.fillStyle = '#d7e6f5'; C.beginPath(); C.arc(bx - 0.09, by - 0.09, 0.09, 0, TAU); C.fill();
  },
  /* el Semaforero: el cruce, sus luces y los carros que llegan de los cuatro lados */
  semaforero(C, E) {
    const { cx, cy } = E; C.fillStyle = '#5d9c4b'; C.fillRect(0, 0, 200, 200);
    C.fillStyle = '#3d4454'; C.fillRect(0, cy - 12, 200, 24); C.fillRect(cx - 12, 0, 24, 200);
    C.fillStyle = '#e8e8e0'; for (let k = 0; k < 200; k += 10) { if (Math.abs(k + 2.5 - cx) > 20) C.fillRect(k, cy - 0.5, 5, 1); if (Math.abs(k + 2.5 - cy) > 20) C.fillRect(cx - 0.5, k, 1, 5); }
    for (let k = -10; k < 10; k += 4) { C.fillRect(cx + k, cy - 17, 2, 4); C.fillRect(cx + k, cy + 13, 2, 4); C.fillRect(cx - 17, cy + k, 4, 2); C.fillRect(cx + 13, cy + k, 4, 2); }
    const luz = (x, y, siga) => { C.fillStyle = '#11151d'; redondo(C, x - 4, y - 7, 8, 14, 2); C.fill(); C.fillStyle = siga ? '#33404d' : '#ff4b3a'; C.beginPath(); C.arc(x, y - 3, 2.4, 0, TAU); C.fill(); C.fillStyle = siga ? '#4cff6a' : '#33404d'; C.beginPath(); C.arc(x, y + 3, 2.4, 0, TAU); C.fill(); };
    luz(cx - 20, cy - 24, E.go[0]); luz(cx + 20, cy + 24, E.go[1]); luz(cx + 24, cy - 20, E.go[2]); luz(cx - 24, cy + 20, E.go[3]);
    for (const c of E.autos) {
      const [x, y] = E.pos(c.a, c.p), largo = c.moto ? 7 : 11, ancho = c.moto ? 3.6 : 6.4, ang = [Math.PI / 2, -Math.PI / 2, Math.PI, 0][c.a];
      C.save(); C.translate(x, y); C.rotate(ang); C.fillStyle = 'rgba(0,0,0,.25)'; C.fillRect(-largo / 2 + 0.8, -ancho / 2 + 0.8, largo, ancho);
      C.fillStyle = c.moto ? '#20242b' : CARROS[c.color % CARROS.length]; redondo(C, -largo / 2, -ancho / 2, largo, ancho, 1.4); C.fill();
      C.fillStyle = c.moto ? CARROS[c.color % CARROS.length] : 'rgba(20,30,45,.75)'; if (c.moto) { C.beginPath(); C.arc(0, 0, 1.4, 0, TAU); C.fill(); } else C.fillRect(largo / 2 - 3.6, -ancho / 2 + 1, 1.8, ancho - 2);
      C.restore();
    }
    for (const g of E.golpes) { C.globalAlpha = clamp(g.t, 0, 1); C.fillStyle = 'rgba(255,106,61,.6)'; C.beginPath(); C.arc(g.x, g.y, 10 - g.t * 4, 0, TAU); C.fill(); texto(C, g.texto, g.x, g.y - 12, 9, '#ffffff'); C.globalAlpha = 1; }
  },
  /* el Despacho (la banda), la Línea A (la vía) y el Reparto (la calle de los alimentadores) */
  desvios(C, E, t) {
    const g = E.g, T = E.T, tema = E.tema, A = [[g.x0, g.ym, g.xj1, g.ym]], rutas = [[[g.xj1, g.ym, g.xj1 + 10, g.yA], [g.xj1 + 10, g.yA, g.xe, g.yA]], [[g.xj1, g.ym, g.xj2, g.ym], [g.xj2, g.ym, g.xj2 + 10, g.yB], [g.xj2 + 10, g.yB, g.xe, g.yB]], [[g.xj2, g.ym, g.xj2 + 10, g.yC], [g.xj2 + 10, g.yC, g.xe, g.yC]]];
    C.fillStyle = tema === 'metro' ? '#cbbf9f' : tema === 'reparto' ? '#c9c3b5' : '#d7dde2'; C.fillRect(0, 0, 200, 150);
    /* el camino: lo que está abierto, fuerte; lo cerrado, tenue */
    const tramos = [[A, true], [rutas[0], E.sw[0] === 0], [[rutas[1][0]], E.sw[0] === 1], [rutas[1].slice(1), E.sw[0] === 1 && E.sw[1] === 0], [rutas[2], E.sw[0] === 1 && E.sw[1] === 1]];
    const tramo = (segs, vivo) => {
      for (const [ax, ay, bx, by] of segs) {
        C.globalAlpha = vivo ? 1 : 0.38; C.lineCap = 'round';
        if (tema === 'metro') { C.strokeStyle = '#8a7d6b'; C.lineWidth = 11; line(C, ax, ay, bx, by); C.strokeStyle = '#5a4632'; C.lineWidth = 9; C.setLineDash([1.6, 2.6]); line(C, ax, ay, bx, by); C.setLineDash([]); C.strokeStyle = '#d7dbde'; C.lineWidth = 1.1; const L = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / L * 2.6, ny = (bx - ax) / L * 2.6; line(C, ax + nx, ay + ny, bx + nx, by + ny); line(C, ax - nx, ay - ny, bx - nx, by - ny); }
        else if (tema === 'reparto') { C.strokeStyle = '#4a4f5a'; C.lineWidth = 13; line(C, ax, ay, bx, by); C.strokeStyle = '#f4f1ea'; C.lineWidth = 0.8; C.setLineDash([4, 4]); C.lineDashOffset = -t * 12; line(C, ax, ay, bx, by); C.setLineDash([]); }
        else { C.strokeStyle = '#2b2f36'; C.lineWidth = 12; line(C, ax, ay, bx, by); C.strokeStyle = '#4a515c'; C.lineWidth = 10; C.setLineDash([1.2, 3]); C.lineDashOffset = -t * T.v * 0.6; line(C, ax, ay, bx, by); C.setLineDash([]); }
        C.globalAlpha = 1;
      }
    };
    for (const [segs, vivo] of tramos) if (!vivo) tramo(segs, false);   // lo cerrado primero; lo abierto encima
    for (const [segs, vivo] of tramos) if (vivo) tramo(segs, true);
    /* las salidas: la bahía, el andén o la estación, con su color y su forma */
    [g.yA, g.yB, g.yC].forEach((y, k) => {
      const col = E.reparto ? E.pide[k] : k, c = T.colores[col];
      C.fillStyle = '#10231c'; redondo(C, g.xe - 1, y - 10, 21, 20, 3); C.fill(); C.fillStyle = c; redondo(C, g.xe + 1, y - 8, 17, 16, 2); C.fill();
      texto(C, FORMAS[col], g.xe + 9.5, y - 0.5, 10, '#10231c', 'rgba(255,255,255,.7)');
      if (E.reparto) for (let q = 0; q < E.cupo; q++) { C.fillStyle = q < E.llenas[k] ? '#ffffff' : 'rgba(0,0,0,.35)'; C.fillRect(g.xe + 2 + q * 5.4, y + 10.5, 4, 2.4); }
      else texto(C, T.cosas[k], g.xe - 2, y - 14.5, 6.4, '#10231c', 'rgba(255,255,255,.85)');
    });
    /* los dos desvíos, con su número */
    [[g.xj1, 0], [g.xj2, 1]].forEach(([x, k]) => { C.fillStyle = '#ffd84a'; C.beginPath(); C.arc(x, g.ym, 6.5, 0, TAU); C.fill(); C.strokeStyle = '#10231c'; C.lineWidth = 1.2; C.stroke(); texto(C, k ? '②' : '①', x, g.ym + 0.4, 8, '#10231c', null); });
    /* lo que va por el camino */
    for (const it of E.cosas) {
      const p = E.pos(it), c = T.colores[it.k];
      if (tema === 'despacho') { C.fillStyle = '#10231c'; C.fillRect(p.x - 5.5, p.y - 5.5, 11, 11); C.fillStyle = c; C.fillRect(p.x - 4.5, p.y - 4.5, 9, 9); }
      else { C.fillStyle = '#10231c'; redondo(C, p.x - 8, p.y - 4.5, 16, 9, 2); C.fill(); C.fillStyle = tema === 'reparto' ? '#f4f1ea' : c; redondo(C, p.x - 7, p.y - 3.5, 14, 7, 1.6); C.fill(); if (tema === 'reparto') { C.fillStyle = c; C.fillRect(p.x - 7, p.y - 1.2, 14, 2.4); } }
      texto(C, FORMAS[it.k], p.x, p.y + 0.3, 6.5, tema === 'reparto' ? '#10231c' : '#ffffff');
    }
    for (const q of E.golpes) { C.globalAlpha = clamp(q.t, 0, 1); texto(C, q.texto, clamp(q.x + 10, 42, 158), q.y, 7.5, q.bien ? '#ffffff' : '#ffd0c4', q.bien ? 'rgba(16,35,28,.85)' : 'rgba(120,20,10,.85)'); C.globalAlpha = 1; }
  },
  /* los Semáforos del Metroplús: las calles, el carril exclusivo con sus estaciones, los cruces y el tráfico */
  metroplus(C, E, t) {
    const { W, H } = E, mp = LINEA.MP1;
    C.fillStyle = '#d6cfbd'; C.fillRect(0, 0, W, H);
    for (const r of E.vias) { C.fillStyle = '#4b505b'; if (r.ax === 'h') C.fillRect(0, r.c - r.hw, W, 2 * r.hw); else C.fillRect(r.c - r.hw, 0, 2 * r.hw, H); }
    for (const r of E.vias) {
      if (r.mp) { C.fillStyle = 'rgba(14,111,118,.45)'; if (r.ax === 'h') C.fillRect(0, r.c - 1, W, 2); else C.fillRect(r.c - 1, 0, 2, H); }
      C.strokeStyle = r.mp ? '#f4f1ea' : '#f2c400'; C.lineWidth = 0.06; C.setLineDash(r.mp ? [] : [0.5, 0.5]);
      const ls = r.mp ? [r.c - 1, r.c + 1] : [r.c]; for (const c of ls) { C.beginPath(); if (r.ax === 'h') { C.moveTo(0, c); C.lineTo(W, c); } else { C.moveTo(c, 0); C.lineTo(c, H); } C.stroke(); }
      C.setLineDash([]);
    }
    const rmp = E.vias.find(r => r.mp);
    if (rmp) for (const sp of E.paradas) { C.fillStyle = '#f4f1ea'; if (rmp.ax === 'h') C.fillRect(sp - 1.5, rmp.c - 0.13, 3, 0.26); else C.fillRect(rmp.c - 0.13, sp - 1.5, 0.26, 3); C.fillStyle = mp; if (rmp.ax === 'h') C.fillRect(sp - 1.5, rmp.c - 0.05, 3, 0.1); else C.fillRect(rmp.c - 0.05, sp - 1.5, 0.1, 3); }
    E.X.forEach((X, i) => {
      C.fillStyle = '#41454f'; C.fillRect(X.x - X.hw, X.y - X.hh, 2 * X.hw, 2 * X.hh);
      C.fillStyle = 'rgba(244,241,234,.85)'; for (let k = -X.hw + 0.15; k < X.hw - 0.1; k += 0.4) { C.fillRect(X.x + k, X.y - X.hh - 0.45, 0.22, 0.38); C.fillRect(X.x + k, X.y + X.hh + 0.07, 0.22, 0.38); }
      for (let k = -X.hh + 0.15; k < X.hh - 0.1; k += 0.4) { C.fillRect(X.x - X.hw - 0.45, X.y + k, 0.38, 0.22); C.fillRect(X.x + X.hw + 0.07, X.y + k, 0.38, 0.22); }
      const viejo = X.pendiente === 'h' ? 'v' : 'h', color = ax => X.verde === ax ? '#3ddc5f' : X.verde === 'y' && viejo === ax ? '#ffc93c' : '#ff4b3a';
      const lampara = (x, y, ax) => { C.fillStyle = '#11151d'; C.beginPath(); C.arc(x, y, 0.36, 0, TAU); C.fill(); C.fillStyle = color(ax); C.beginPath(); C.arc(x, y, 0.27, 0, TAU); C.fill(); texto(C, ax === 'h' ? '↔' : '↕', x, y + 0.02, 0.36, '#10231c', null); };
      lampara(X.x + X.hw + 0.5, X.y - X.hh - 0.5, 'h'); lampara(X.x - X.hw - 0.5, X.y + X.hh + 0.5, 'v');
      C.fillStyle = '#10231c'; redondo(C, X.x - X.hw - 0.95, X.y - X.hh - 0.95, 0.8, 0.8, 0.2); C.fill(); texto(C, String(i + 1), X.x - X.hw - 0.55, X.y - X.hh - 0.53, 0.55, '#ffffff', null);
    });
    for (const v of E.veh) {
      const p = E.pos(v), T = VEHICULOS_METROPLUS[v.ti], L = T.len, Wd = T.wid;
      C.save(); C.translate(p.x, p.y); C.rotate(p.a);
      C.fillStyle = 'rgba(0,0,0,.22)'; C.fillRect(-L / 2 + 0.06, -Wd / 2 + 0.06, L, Wd);
      if (v.ti === 'mp') { C.fillStyle = mp; redondo(C, -L / 2, -Wd / 2, L * 0.48, Wd, 0.12); C.fill(); redondo(C, -L / 2 + L * 0.52, -Wd / 2, L * 0.48, Wd, 0.12); C.fill(); C.fillStyle = '#f4f1ea'; C.fillRect(-L / 2 + 0.1, -Wd * 0.16, L - 0.2, Wd * 0.32); }
      else if (v.ti === 'alimentador') { C.fillStyle = '#2f9b57'; redondo(C, -L / 2, -Wd / 2, L, Wd, 0.12); C.fill(); C.fillStyle = '#f4f1ea'; C.fillRect(-L / 2 + 0.1, -Wd * 0.16, L - 0.2, Wd * 0.32); }
      else if (v.ti === 'moto') { C.fillStyle = '#20242b'; redondo(C, -L / 2, -Wd / 2, L, Wd, 0.12); C.fill(); C.fillStyle = v.color; C.beginPath(); C.arc(0, 0, Wd * 0.38, 0, TAU); C.fill(); }
      else { C.fillStyle = v.color; redondo(C, -L / 2, -Wd / 2, L, Wd, 0.16); C.fill(); C.fillStyle = 'rgba(20,30,45,.7)'; C.fillRect(L / 2 - 0.5, -Wd / 2 + 0.1, 0.22, Wd - 0.2); }
      C.fillStyle = '#fff6c2'; C.fillRect(L / 2 - 0.08, -Wd / 2 + 0.06, 0.08, 0.16); C.fillRect(L / 2 - 0.08, Wd / 2 - 0.22, 0.08, 0.16);
      C.restore();
      if (v.espera > 3.2) { const f = clamp((v.espera - 3.2) / 9, 0, 1); C.strokeStyle = f > 0.65 ? '#ff3b2f' : '#ffc23a'; C.lineWidth = 0.12; C.beginPath(); C.arc(p.x, p.y - 0.75, 0.32, -Math.PI / 2, -Math.PI / 2 + TAU * f); C.stroke(); }
    }
    for (const f of E.fx) { C.globalAlpha = clamp(f.t, 0, 1); if (f.k === 'choque') { C.fillStyle = 'rgba(255,106,61,.65)'; C.beginPath(); C.arc(f.x, f.y, 1.4 - clamp(f.t, 0, 1) * 0.6, 0, TAU); C.fill(); } texto(C, f.texto, clamp(f.x, 1.6, W - 1.6), clamp(f.y - 0.9, 0.6, H - 0.6), 0.6, f.k === 'bien' ? '#ffffff' : f.k === 'pito' ? '#ffffff' : '#ffd0c4', f.k === 'bien' ? 'rgba(14,111,118,.9)' : 'rgba(120,20,10,.85)'); C.globalAlpha = 1; }
  }
};
function line(C, ax, ay, bx, by) { C.beginPath(); C.moveTo(ax, ay); C.lineTo(bx, by); C.stroke(); }
/* las casas de la ladera, de ladrillo y con techos de colores (las de cada casilla son siempre las mismas) */
function casas(C, x, y, i) {
  const h = k => ((Math.imul(i * 7 + k, 2654435761) >>> 0) % 1000) / 1000;
  for (let k = 0; k < 2; k++) {
    const w = 0.3 + h(k) * 0.12, hh = 0.24 + h(k + 3) * 0.18, px = x + 0.12 + k * 0.42, py = y + 0.86 - hh;
    C.fillStyle = h(k + 5) < 0.6 ? '#b5562f' : '#e7d7b8'; C.fillRect(px, py, w, hh);
    C.fillStyle = ['#c43a26', '#2a5a92', '#f2c400', '#3f8f5a'][Math.floor(h(k + 7) * 4)]; C.fillRect(px - 0.02, py - 0.06, w + 0.04, 0.07);
    C.fillStyle = 'rgba(16,35,28,.55)'; C.fillRect(px + w * 0.25, py + hh * 0.35, w * 0.18, hh * 0.25);
  }
}
/* el cursor del teclado y de los botones ◀ ▲ ▼ ▶ */
function cursor(C, x, y) { C.save(); C.strokeStyle = '#ffd84a'; C.lineWidth = 0.06; C.setLineDash([0.14, 0.08]); C.strokeRect(x + 0.05, y + 0.05, 0.9, 0.9); C.restore(); }
