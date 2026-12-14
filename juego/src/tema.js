/* Run City · los tokens de interfaz del diseño G‑5 de Antigravity (comun/ui/temas.json) como variables CSS.
   estilos.css trae los mismos valores como respaldo: si el archivo no carga, la interfaz se ve igual.
   Solo se aceptan colores #rrggbb y números en su rango: un token mal escrito no rompe la pantalla. */
const HEX = /^#[0-9a-f]{6}$/i;
const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16 & 255}, ${n >> 8 & 255}, ${n & 255}, ${a})`; };

/* ── El contraste (A‑3 de la F7, Claude B, 6‑dic‑2026), con la fórmula de WCAG 2.x ──
   La interfaz pinta letra clara sobre los colores de la marca (los botones) y letra de color sobre el papel (la distancia de
   la misión, los enlaces). Un color de marca que no alcanza 4,5 : 1 se oscurece hacia el negro sin cambiar su tono; uno claro,
   como el amarillo de El Metro, conserva su color y lleva la letra en tinta. Así cualquier paleta queda legible. */
export const CLARO = '#faf8f5', PAPEL = '#eef1e8', TINTA = '#111111';
const canal = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const rgb = hex => { const n = parseInt(hex.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
/* la luminancia relativa de un color #rrggbb (0 el negro, 1 el blanco) */
export function luminancia(hex) { const [r, g, b] = rgb(hex); return 0.2126 * canal(r) + 0.7152 * canal(g) + 0.0722 * canal(b); }
/* el contraste entre dos colores: de 1 (iguales) a 21 (negro y blanco) */
export function contraste(a, b) { const x = luminancia(a), y = luminancia(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
/* el color, oscurecido lo justo para leerse al menos `minimo` : 1 con cada color claro de la lista (si ya alcanza, igual) */
export function oscurecerHasta(hex, claros = [CLARO], minimo = 4.5) {
  if (typeof hex !== 'string' || !HEX.test(hex)) return hex;
  const alcanza = c => claros.every(x => contraste(c, x) >= minimo);
  if (alcanza(hex)) return hex;
  const [r, g, b] = rgb(hex);
  for (let k = 0.98; k > 0; k -= 0.02) {
    const c = '#' + [r, g, b].map(v => Math.round(v * k).toString(16).padStart(2, '0')).join('');
    if (alcanza(c)) return c;
  }
  return '#000000';
}
/* el halo de una letra (estilos.css): papel alrededor de la letra en tinta y tinta alrededor de la letra clara */
export const haloPara = texto => (texto === TINTA ? 'var(--halo-papel)' : 'var(--halo-tinta)');
/* el par de un botón de la marca: { fondo, texto } que se lean al menos 4,5 : 1 */
export function parLegible(hex, claro = CLARO, tinta = TINTA) {
  if (typeof hex !== 'string' || !HEX.test(hex)) return { fondo: hex, texto: claro };
  if (contraste(hex, claro) >= 4.5) return { fondo: hex, texto: claro };
  if (luminancia(hex) >= 0.4 && contraste(hex, tinta) >= 4.5) return { fondo: hex, texto: tinta };
  return { fondo: oscurecerHasta(hex, [claro]), texto: claro };
}

export function aplicarTema(temas, juego = 'run_city', raiz = document.documentElement) {
  /* las superficies comunes, con las del juego encima si las trae (la identidad de Run City del 14‑dic tiñe de verde sus paneles) */
  const s = raiz.style, j = (temas && temas.juegos && temas.juegos[juego]) || {}, sup = { ...((temas && temas.superficies_comunes) || {}), ...(j.superficies || {}) }, erg = (temas && temas.ergonomia) || {};
  const color = (v, x) => { if (typeof x === 'string' && HEX.test(x)) { s.setProperty(v, x); return true; } return false; };
  const aplicados = [];
  if (typeof sup.panel_oscuro === 'string' && HEX.test(sup.panel_oscuro)) { const a = sup.panel_oscuro_alpha; s.setProperty('--panel', rgba(sup.panel_oscuro, a > 0 && a <= 1 ? a : 0.82)); aplicados.push('--panel'); }
  for (const [v, x] of [['--borde', sup.panel_borde], ['--texto', sup.texto_sobre_oscuro], ['--texto2', sup.texto_secundario_sobre_oscuro], ['--foco', sup.foco_visible],
    ['--ciclovia', j.acento_ciclovia]]) if (color(v, x)) aplicados.push(v);
  /* los colores de los botones, legibles (A‑3): el primario también es letra sobre el papel, así que se oscurece contra los dos */
  if (color('--primario', oscurecerHasta(j.primario_fondo, [CLARO, PAPEL]))) aplicados.push('--primario');
  const accion = parLegible(j.acento_accion);
  if (color('--accion', accion.fondo)) { s.setProperty('--accion-texto', accion.texto); s.setProperty('--accion-halo', haloPara(accion.texto)); aplicados.push('--accion'); }
  for (const m of j.monedas_visibles || []) if (/^[a-z]+$/.test(m.id) && color('--' + m.id, m.acento)) aplicados.push('--' + m.id);
  const lineas = erg.dialogo_max_lineas;
  if (Number.isInteger(lineas) && lineas >= 2 && lineas <= 4) { s.setProperty('--dialogo-lineas', String(lineas)); aplicados.push('--dialogo-lineas'); }
  return { juego, nombre: j.nombre_visible || 'Run City', monedas: (j.monedas_visibles || []).map(m => m.id), aplicados };
}
