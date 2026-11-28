/* Run City · los tokens de interfaz del diseño G‑5 de Antigravity (comun/ui/temas.json) como variables CSS.
   estilos.css trae los mismos valores como respaldo: si el archivo no carga, la interfaz se ve igual.
   Solo se aceptan colores #rrggbb y números en su rango: un token mal escrito no rompe la pantalla. */
const HEX = /^#[0-9a-f]{6}$/i;
const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16 & 255}, ${n >> 8 & 255}, ${n & 255}, ${a})`; };

export function aplicarTema(temas, juego = 'run_city', raiz = document.documentElement) {
  const s = raiz.style, sup = (temas && temas.superficies_comunes) || {}, j = (temas && temas.juegos && temas.juegos[juego]) || {}, erg = (temas && temas.ergonomia) || {};
  const color = (v, x) => { if (typeof x === 'string' && HEX.test(x)) { s.setProperty(v, x); return true; } return false; };
  const aplicados = [];
  if (typeof sup.panel_oscuro === 'string' && HEX.test(sup.panel_oscuro)) { const a = sup.panel_oscuro_alpha; s.setProperty('--panel', rgba(sup.panel_oscuro, a > 0 && a <= 1 ? a : 0.82)); aplicados.push('--panel'); }
  for (const [v, x] of [['--borde', sup.panel_borde], ['--texto', sup.texto_sobre_oscuro], ['--texto2', sup.texto_secundario_sobre_oscuro], ['--foco', sup.foco_visible],
    ['--primario', j.primario_fondo], ['--accion', j.acento_accion], ['--ciclovia', j.acento_ciclovia]]) if (color(v, x)) aplicados.push(v);
  for (const m of j.monedas_visibles || []) if (/^[a-z]+$/.test(m.id) && color('--' + m.id, m.acento)) aplicados.push('--' + m.id);
  const lineas = erg.dialogo_max_lineas;
  if (Number.isInteger(lineas) && lineas >= 2 && lineas <= 4) { s.setProperty('--dialogo-lineas', String(lineas)); aplicados.push('--dialogo-lineas'); }
  return { juego, nombre: j.nombre_visible || 'Run City', monedas: (j.monedas_visibles || []).map(m => m.id), aplicados };
}
