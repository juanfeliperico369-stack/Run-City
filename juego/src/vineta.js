/* Run City · la novela gráfica (25‑dic‑2026: «una estética un poco más de novela gráfica o cómic, un tanto ruda y cambiante»):
   - los retratos: cada personaje, en tinta y dos planos de color, dibujado en SVG propio, para los globos de diálogo y las temporadas;
   - los golpes: la palabra que estalla (¡ZAS!) cuando pasa algo grande, en el paquete de voces que lleve puesto el jugador;
   - la tinta de la edición: los colores de la interfaz de la temporada, en variables de CSS (comic.css).
   Nada cubre el centro: los golpes salen a un lado y duran menos de un segundo. Con «menos movimiento» o los golpes apagados, no salen. */
const N = '#12201b';
/* Los retratos (rehechos el 25‑dic: «que no parezcan hechos por la IA»). Cada cara está tallada: el color va un poco corrido de la
   línea, como en un cartel de taller; la sombra son cortes de gubia y no un degradado; y cada personaje tiene su propia cabeza, sus
   ojos, su nariz, su boca y, detrás, el sitio al que pertenece.
   piel, pelo, color del pelo, ropa, fondo, accesorio · cabeza, ojos, nariz, boca, seña, lo de atrás */
const CARAS = {
  'Kiko Parkour': ['#c98c5e', 'cresta', '#1b1b1f', '#e76f51', '#8fd3ff', 'banda', 'punta', 'vivos', 'recta', 'risa', 'curita', 'escalera'],
  'La Patinadora': ['#8d5a3b', 'coleta', '#ff3fa4', '#241046', '#16b8c4', 'gafas', 'larga', 'vivos', 'chata', 'lado', 'lunar', 'rayos'],
  'Doña Correo': ['#e0b089', 'mono', '#d8d8d8', '#0e6378', '#f4c430', 'lentes', 'ancha', 'dulces', 'chata', 'risa', 'arrugas', 'sobres'],
  'Entrenador Tito': ['#7a4a2f', 'gorra', '#d1481f', '#f2a71b', '#fff1cf', 'silbato', 'cuadrada', 'serios', 'chata', 'grito', 'barba', 'franjas'],
  'Maestra Freno': ['#b9784f', 'corto', '#3a2016', '#0b2447', '#e2a018', 'casco', 'larga', 'serios', 'aguilena', 'seria', 'lunar', 'rayos'],
  'Ollie': ['#f0c8a0', 'coleta', '#3b1530', '#5f8f4e', '#f58fb5', 'gorra', 'punta', 'vivos', 'chata', 'lado', 'pecas', 'olas'],
  'Señor Lugares': ['#c98c5e', 'sombrero', '#6b4a2c', '#8a3b22', '#8fc7a5', 'bigote', 'larga', 'dulces', 'aguilena', 'nada', 'arrugas', 'monte'],
  'Capitana Cometa': ['#a0683f', 'aviador', '#7a4a24', '#6b3f21', '#8fd3ff', 'gafasAviador', 'ancha', 'vivos', 'recta', 'risa', 'cicatriz', 'nubes'],
  'El Relámpago de la Tinta': ['#101014', 'cascoRayo', '#101014', '#0d0d12', '#d3122a', 'visor', 'larga', 'nada', 'nada', 'nada', 'nada', 'rayos'],
  'Don Gustavo': ['#e8c4a0', 'boina', '#e6e6e6', '#17382f', '#f7c548', 'bigote', 'cuadrada', 'dulces', 'aguilena', 'nada', 'arrugas', 'hojas'],
  'Editora de EMSAY': ['#a86b45', 'corto', '#2a1a12', '#a8442b', '#eef1e8', 'lentes', 'punta', 'serios', 'recta', 'lado', 'lunar', 'renglones'],
  'Gómez': ['#c98c5e', 'casco', '#2563a8', '#2f8f5b', '#dfe9f5', 'bigote', 'cuadrada', 'vivos', 'chata', 'nada', 'barba', 'monte'],
  'Rosalba': ['#8d5a3b', 'mono', '#1b1b1f', '#2f6b52', '#f4c430', 'aretes', 'ancha', 'dulces', 'recta', 'risa', 'lunar', 'rieles']
};
const CABEZA = {
  larga: 'M19 21 17.6 35 22 47 31.4 53.4 40.6 48.6 46 36 45.4 21z', ancha: 'M15.6 22 15 36 20 46.6 31 51.6 43 47.6 49 36.4 48 22z',
  punta: 'M18 21 18.6 36 25.4 47.4 32.8 54.6 41 46 46.4 34.6 46 21z', cuadrada: 'M16.8 21 16.4 41 22.4 50.4 41.4 51.4 47.6 41.6 47.4 21z'
};
/* lo de atrás: el sitio de cada quien, en la tinta del cartel */
const ATRAS = {
  escalera: 'M0 64V52h9V42h9V32h10V22h11V12h12V3h13v61z', rayos: 'M32 40 0 18V6zM32 40 12 0h9zM32 40 33 0h10zM32 40 58 0h6v8zM32 40 64 20v11zM32 40 64 45v13zM32 40 0 34v13z',
  sobres: 'M3 6h19l-1 12-18 1zM42 3l19 2-2 12-18-2zM2 30h11v12H3zM52 27l11 1v12l-12-1z', franjas: 'M0 0h9l-4 64H0zM17 0h9l-3 64h-9zM35 0h9l-2 64h-9zM53 0h9l-1 64h-9z',
  olas: 'M0 12l8-6 8 6 8-6 8 6 8-6 8 6 8-6 8 5v7l-8-5-8 6-8-6-8 6-8-6-8 6-8-6-8 6zM0 32l8-6 8 6 8-6 8 6 8-6 8 6 8-6 8 5v7l-8-5-8 6-8-6-8 6-8-6-8 6-8-6-8 6z',
  monte: 'M0 64V31l11-15 7 9L31 4l10 16 6-7 17 20v31z', nubes: 'M0 11l12-5 7 4 11-6 6 5-3 5H0zM40 23l9-7 8 4 7-3v10H42zM0 35l9-4 7 3-2 6H0z',
  hojas: 'M2 26C0 14 7 6 18 4c2 10-4 20-16 22zM63 24C64 13 56 5 46 4c0 10 5 18 17 20zM1 48c0-8 4-12 11-14 1 8-3 13-11 14zM63 46c0-7-4-11-10-12-1 7 3 11 10 12z',
  renglones: 'M4 6h55l-1 4H4zM4 15h47l-1 3H4zM4 23h56v4H4zM4 32h50l-1 3H4zM4 40h56v4H4z', rieles: 'M22 0h4L12 64H4zM38 0h4l18 64h-8zM19 8h27l1 4H18zM15 22h34l2 5H14zM11 38h42l2 6H9z'
};
export const tieneRetrato = quien => Object.keys(CARAS).find(k => String(quien || '').startsWith(k)) || null;
export function retrato(quien, tam = 56) {
  const k = tieneRetrato(quien); if (!k) return '';
  const [piel, pelo, cp, ropa, fondo, acc, cabeza, ojos, nariz, boca, sena, atrasDe] = CARAS[k];
  const L = (d, w = 2.3) => `<path d="${d}" fill="none" stroke="${N}" stroke-width="${w}" stroke-linejoin="miter" stroke-miterlimit="3"/>`, M = (d, c = N) => `<path d="${d}" fill="${c}"/>`;
  const C = (d, c, w) => `<path d="${d}" fill="${c}" transform="translate(1.5 1)"/>` + L(d, w);   /* el color corrido y su línea */
  const calvas = c => `<g stroke="${c}" stroke-width="1.5" fill="none">`;
  const atras = { coleta: C('M44 17 56 20 60 32 55 47 47 39 46 28z', cp) + calvas('#fff') + '<path d="M50 24l5 9M49 30l4 9" opacity=".55"/></g>', mono: C('M24 9 28 2.6 37 2 41.4 8 38 15H27z', cp), aviador: C('M17 25 12.6 45 21.4 48.4 22 30zM47 25 51.6 45 43 48.4 42 30z', cp) }[pelo] || '';
  const encima = {
    cresta: C('M17 25 20 11 25.6 16 29 4.4 35 13.4 42 6 43.4 15.6 49 16 46 25.4 37 20.4z', cp), coleta: C('M16.4 29 18 16.6 28 9.6 40 10.4 48 18.6 48 28.6 41.6 25.4 36 18.4 30 25 23 26z', cp) + '<path d="M24 16l9-4M23 20l7-4" stroke="#fff" stroke-width="1.5" opacity=".6"/>',
    mono: C('M16 28 18 17 27 10.6 38 10.4 47 17.4 48.6 28 39 25.6 32 18 25 24.6z', cp) + `<path d="M23 21l5-7M41 21l-5-7" stroke="${N}" stroke-width="1.5"/>`, corto: C('M15.4 33 14 19 23.6 10 39 9.4 49.6 18.6 48.6 33 45.6 24.4 33 19.4 26 25 19 25.4z', cp) + '<path d="M22 18l10-5M35 13l8 4" stroke="#fff" stroke-width="1.4" opacity=".35"/>',
    gorra: C('M15.6 25 17.4 14.6 27 8.6 39 9 47.4 15 48.4 24 60 26.6 57 31 47 28.4 15.8 28.4z', cp) + L('M32 9 31 24', 1.6), sombrero: C('M6 25.4 19 21.4 22.6 8.6 32 5.4 42 8.4 45 21 59 24.6 48 29.6 32 31 15 29.8z', '#ead9a8') + M('M20 18.4 44 17.8 45 22 32 24 19 22.2z') + `<path d="M12 26l9-1M27 27.4l9 .2M44 26l8-1M28 9l-2 8M37 9l1.4 8" stroke="${N}" stroke-width="1.2"/>`,
    aviador: C('M15 30 15.6 17 25 9 40 9.4 48.6 17.6 49 30 40 26.4 24 26.4z', cp) + L('M32 9.4V26', 1.6), casco: C('M13 27.4 16 14 26 7.4 39 7.6 48.4 14.6 51.6 27.4z', cp) + `<path d="M24.6 12 22 25M32 9.6V25M39.4 12 43 25" stroke="${N}" stroke-width="2.6"/>`,
    boina: C('M11 23.4 13 13.6 25 7.4 41 9.4 52 17.6 50 23.6 32 21z', '#7b2d26') + M('M30 8.4 31.4 3.4 34 3.8 33.6 8.8z') + '<path d="M18 18l10-5" stroke="#fff" stroke-width="1.6" opacity=".45"/>',
    cascoRayo: `<path d="M13 43 14 21 25 9 40 9 50.4 21.4 51 43 45.4 53 19 53z" fill="${cp}" stroke="#f7f7f2" stroke-width="2"/>` + M('M37 8 26 20.4 32.4 20 26 31 43 17.4 36 17.6 42 8z', '#f7d747')
  }[pelo] || '';
  const tapados = ['lentes', 'gafas'].includes(acc);
  const cara = pelo === 'cascoRayo' ? '' : C('M17.4 31 13.4 31.4 14 39 18 40zM46.4 31 50.6 31.4 50 39 46 40z', piel, 2) + C(CABEZA[cabeza], piel, 2.6)
    + M('M45.4 27 46.4 37 41 47.4 37.6 49.6 42 40.4 42.4 31z') + `<path d="M36.6 47.4 41.4 38.6M34 48.6 38.6 41.4M40 34.6 42.6 29.6" stroke="${N}" stroke-width="1.3"/>`   /* la sombra: un tajo y sus cortes */
    + ({ vivos: M('M20.6 31.6 24.6 28 29.4 29.4 28.6 34.4 23.6 35zM35 29.4 39.6 28 43 31.4 40.4 35 35.4 34.4z', '#fffdf6') + M('M24.6 29.4 28 29.6 27.6 34.6 24.4 34.4zM37 29.4 40.4 29.4 40 34.4 36.8 34.4z') + M('M20 28.6 25 24.6 30 26 29.6 28 25 27.4zM34.6 26 39.6 24.6 44 28 39.6 27.2 35 28z'),
      dulces: M('M20.4 33.4 25 29.4 29.6 33 28.6 34.8 25 32.4 21.6 35zM35 33 39.4 29.4 43.6 33.2 42.4 34.8 39.2 32.4 36 34.8z') + M('M21 27.6 25 25.2 29.4 26.6 25 27.4zM35.4 26.6 39.4 25.2 43.6 27.4 39.4 27.4z'),
      serios: M('M20.8 31 29.6 31.4 28.8 34.8 23 34.6zM35 31.4 43.4 30.8 41.4 34.4 35.8 34.8z', '#fffdf6') + M('M20 29.4 30 30.4 30 32 20.6 31.8zM34.6 30.4 44 29.2 43.6 31.6 34.8 32zM24.6 31 28 31.2 27.4 35 25 34.8zM36.4 31.2 39.8 31 39.4 34.8 37 35z') + M('M19.8 25 30.4 27.8 30 30 20 27.2zM34.4 27.8 44.4 24.8 44.2 27 34.8 30z') }[ojos] || '')
    + ({ recta: M('M31.6 29 33.8 29.4 35.6 39.4 30 40.4 32.6 38.2z'), chata: M('M31.4 33 33.4 33 37 39.4 34.4 41 28.4 40.4 29 38.4 33 38.8z'), aguilena: M('M31.4 28 34 28.4 37.6 35 35.6 41 29.8 40.6 33 38.4z') }[nariz] || '')
    + ({ risa: M('M24 42.4 39.4 41.6 36.4 47.4 30.6 48.8 26 46.4z') + M('M26.4 43.4 37 42.8 35.6 45 28 45.4z', '#fffdf6'), lado: M('M25.6 45.4 34 45.6 39.6 41.4 38 46.4 33 48 27 47.4z'), seria: M('M26 44.8 38.4 44.2 37.8 46.4 27 47z'), grito: M('M26.4 42 38 41.6 38.4 48 33 50.4 27 48.4z') + M('M28 43.2 36.6 43 36 44.8 28.6 45z', '#fffdf6') }[boca] || '')
    + ({ curita: `<path d="M21 38.6l6 2.6-1.2 2.8-6-2.6z" fill="#fff1cf" stroke="${N}" stroke-width="1.2"/>`, lunar: M('M23 41 25 40.8 25.2 42.8 23.2 43z'), pecas: M('M21.6 37.4l1.6.2-.4 1.4-1.4-.2zM24.6 38.8l1.5.2-.3 1.4-1.4-.1zM22 40.6l1.4.2-.4 1.3-1.2-.2zM38.6 38l1.5-.2.2 1.4-1.4.2z'), arrugas: `<path d="M19.4 36.4l3.4 1M19.8 39.2l3-.2M23.4 41.4l-2 5M26 23.6l11-.4" stroke="${N}" stroke-width="1.3"/>`,
      barba: `<path d="M21 43.4l1.4 4M24 46l1.2 4M27.6 49l.6 2.6M31.6 50l.2 2.4M35.6 49.6l.2 2" stroke="${N}" stroke-width="1.6"/>`, cicatriz: `<path d="M20.6 36l4.6 6M21 40.4l3.6-2.4" stroke="${N}" stroke-width="1.4"/>` }[sena] || '');
  const extra = {
    banda: C('M16.6 24 32 20.4 47.6 23.6 47 28.4 32 25.2 17 28.8z', '#f4c430', 2) + M('M47 24 56 21 53 26 57 30 47 28z'), gafas: C('M18.6 28.6 30.4 28.6 30 35.6 20.4 35zM33.6 28.6 46 28.4 43.6 35 34.4 35.6z', '#16b8c4', 2.4) + '<path d="M21.6 33l4-3.4M37 33.4l4-3.4" stroke="#fff" stroke-width="1.7"/>' + L('M30 30.6h4', 2.2),
    lentes: `<g fill="#fff" fill-opacity=".34" stroke="${N}" stroke-width="2.1"><path d="M19 28 27.6 26.8 30.6 32 27.4 37.6 21 37 18.4 32.6zM34 32 36.6 26.8 44.4 27.4 46 32.6 43 37 37 37.6z"/></g>` + L('M30.4 31.4 34 31.2', 2.1),
    silbato: L('M22 52 34 57 44 51.4', 1.5) + C('M31 53.6 40.4 53.4 43.6 57.4 40 61 33 60.4z', '#c9ced4', 1.8), casco: C('M12.6 27 15.4 13.4 26 6.6 40 7 49 14 52 27z', '#e2a018') + M('M10.6 25.4 54 25.2 53.6 29 11 29.2z') + '<path d="M20 18l7-7" stroke="#fff" stroke-width="2" opacity=".6"/>', gorra: C('M16 22.4 18.4 12.6 28 7.6 40 8.6 47.6 15.6 48.4 25.4 32 22 17 26.4 5 26.6 6.4 22.6z', '#5f8f4e') + L('M33 8 32 21.6', 1.5),
    bigote: M('M21 44.6 25 40.4 31.8 41 39.4 40 43.4 44 38 47 32 44.4 26 47.2z', k === 'Don Gustavo' ? '#fffdf6' : N) + (k === 'Don Gustavo' ? L('M21 44.6 25 40.4 31.8 41 39.4 40 43.4 44 38 47 32 44.4 26 47.2z', 1.7) : ''),
    gafasAviador: C('M17.6 17.4 30.4 16.6 31 24.4 20 25.6zM34 16.6 47 17.2 45 25.4 34.4 24.4z', '#8fd3ff', 2.3) + '<path d="M21 23l4-4.4M38 22.4l4-4.4" stroke="#fff" stroke-width="1.8"/>', visor: M('M16.4 29 47.6 28.6 46 39.4 32 41 18.4 39.6z', '#f7f7f2') + M('M20 31.4 30 31 26 37.6 20.6 37z', '#d3122a'), aretes: C('M13 41 17.6 40.6 18.4 46 15.4 48.4 12.4 45.6zM46.6 40.6 51 41 51.6 45.6 48.6 48.4 45.8 46z', '#f4c430', 1.7)
  }[acc] || '';
  return `<svg class="retrato" viewBox="0 0 64 64" width="${tam}" height="${tam}" aria-hidden="true"><rect width="64" height="64" fill="${fondo}"/>${`<path d="${ATRAS[atrasDe]}" fill="${N}" opacity=".2"/>`}${atras}${C('M6 66 9.6 55 20.6 50.6 32 53 43.6 50.4 54.6 55 58.4 66z', ropa, 2.6)}${`<path d="M14 58l4 7M19 55l5 9M49.4 57l-3 7" stroke="${N}" stroke-width="1.4"/>`}${C('M27 47 26.6 53.4 32 58 38 53.2 37.6 47z', piel, 2)}${cara}${tapados && pelo !== 'coleta' ? extra + encima : encima + extra}</svg>`;
}

/* la edición puesta: sus tintas en la interfaz */
export function vestirInterfaz(ed, doc = document) {
  if (!ed) return; const s = doc.documentElement.style;
  s.setProperty('--ed-tinta', ed.tinta); s.setProperty('--ed-luz', ed.luz); s.setProperty('--ed-golpe', ed.golpe); s.setProperty('--ed-papel', ed.papel);
  doc.documentElement.dataset.edicion = ed.id;
}

export class Golpes {
  constructor({ caja, voces }) { this.caja = caja; this.voces = voces; this.t = -1e9; this.n = 0; this.activos = true; }
  /* fuerza: 1 pequeño, 2 grande (los grandes no esperan) */
  dar(fuerza = 1, palabra = null) {
    const ahora = performance.now(); if (!this.activos || (fuerza < 2 && ahora - this.t < 2600)) return false;
    this.t = ahora; const v = this.voces(), lado = this.n++ % 2 ? 'izq' : 'der', el = document.createElement('b');
    el.className = `golpe ${lado} f${fuerza}`; el.textContent = palabra || v.voces[Math.floor(this.n * 1.7) % v.voces.length]; el.style.setProperty('--golpe-c', v.color);
    this.caja.append(el); setTimeout(() => el.remove(), 900); return true;
  }
}
