/* Run City · la novela gráfica (25‑dic‑2026: «una estética un poco más de novela gráfica o cómic, un tanto ruda y cambiante»):
   - los retratos: cada personaje, en tinta y dos planos de color, dibujado en SVG propio, para los globos de diálogo y las temporadas;
   - los golpes: la palabra que estalla (¡ZAS!) cuando pasa algo grande, en el paquete de voces que lleve puesto el jugador;
   - la tinta de la edición: los colores de la interfaz de la temporada, en variables de CSS (comic.css).
   Nada cubre el centro: los golpes salen a un lado y duran menos de un segundo. Con «menos movimiento» o los golpes apagados, no salen. */
const N = '#12201b';
/* piel, pelo, color del pelo, ropa, fondo, accesorio */
const CARAS = {
  'Kiko Parkour': ['#c98c5e', 'cresta', '#1b1b1f', '#e76f51', '#8fd3ff', 'banda'], 'La Patinadora': ['#8d5a3b', 'coleta', '#ff3fa4', '#241046', '#16b8c4', 'gafas'],
  'Doña Correo': ['#e0b089', 'mono', '#d8d8d8', '#0e6378', '#f4c430', 'lentes'], 'Entrenador Tito': ['#7a4a2f', 'gorra', '#d1481f', '#f2a71b', '#fff1cf', 'silbato'],
  'Maestra Freno': ['#b9784f', 'corto', '#3a2016', '#0b2447', '#e2a018', 'casco'], 'Ollie': ['#f0c8a0', 'coleta', '#3b1530', '#5f8f4e', '#f58fb5', 'gorra'],
  'Señor Lugares': ['#c98c5e', 'sombrero', '#6b4a2c', '#8a3b22', '#8fc7a5', 'bigote'], 'Capitana Cometa': ['#a0683f', 'aviador', '#7a4a24', '#6b3f21', '#8fd3ff', 'gafasAviador'],
  'El Relámpago de la Tinta': ['#101014', 'cascoRayo', '#101014', '#0d0d12', '#d3122a', 'visor'], 'Don Gustavo': ['#e8c4a0', 'boina', '#e6e6e6', '#17382f', '#f7c548', 'bigote'],
  'Editora de EMSAY': ['#a86b45', 'corto', '#2a1a12', '#a8442b', '#eef1e8', 'lentes'], 'Gómez': ['#c98c5e', 'casco', '#2563a8', '#2f8f5b', '#dfe9f5', 'bigote'],
  'Rosalba': ['#8d5a3b', 'mono', '#1b1b1f', '#2f6b52', '#f4c430', 'aretes']
};
export const tieneRetrato = quien => Object.keys(CARAS).find(k => String(quien || '').startsWith(k)) || null;
export function retrato(quien, tam = 56) {
  const k = tieneRetrato(quien); if (!k) return '';
  const [piel, pelo, cp, ropa, fondo, acc] = CARAS[k], tr = `stroke="${N}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"`;
  const id = 'rt' + k.replace(/[^A-Za-z]/g, '');
  const atras = { coleta: `<path d="M44 20c12 2 12 18 6 28l-8-6z" fill="${cp}" ${tr}/>`, mono: `<circle cx="32" cy="9" r="7" fill="${cp}" ${tr}/>`, aviador: `<path d="M17 26l-3 20 8 2zM47 26l3 20-8 2z" fill="${cp}" ${tr}/>` }[pelo] || '';
  const encima = {
    cresta: `<path d="M18 24l3-12 5 5 4-10 5 9 7-7 1 9 5 1-3 8-9-5z" fill="${cp}" ${tr}/>`, coleta: `<path d="M17 28c0-16 30-18 31 0-7-2-10-8-13-9-4 5-10 7-18 9z" fill="${cp}" ${tr}/>`,
    mono: `<path d="M17 27c1-15 29-15 30 0-9-1-13-6-15-8-3 4-8 7-15 8z" fill="${cp}" ${tr}/>`, corto: `<path d="M16 32c-2-20 34-22 32 0l-3-7c-8 0-14-3-17-6-2 4-6 6-9 6z" fill="${cp}" ${tr}/>`,
    gorra: `<path d="M16 25c0-15 32-15 32 0l9 2c-2 4-8 3-12 2H16z" fill="${cp}" ${tr}/>`, sombrero: `<path d="M20 22l3-13c5-3 13-3 18 0l3 13c9 1 13 3 14 5-14 4-38 4-52 0 1-2 5-4 14-5z" fill="#ead9a8" ${tr}/><path d="M20 21c8 3 16 3 24 0" fill="none" ${tr}/>`,
    aviador: `<path d="M16 29c-2-21 34-21 32 0-10-4-22-4-32 0z" fill="${cp}" ${tr}/>`, casco: `<path d="M14 27c0-20 36-20 36 0z" fill="${cp}" ${tr}/><path d="M23 14v10M32 11v13M41 14v10" ${tr}/>`,
    boina: `<path d="M13 23c-2-9 12-15 24-13 10 2 15 7 13 11-12-2-25-2-37 2z" fill="#7b2d26" ${tr}/>`, cascoRayo: `<path d="M14 44c-4-36 40-36 36 0l-4 8H18z" fill="${cp}" stroke="#f7f7f2" stroke-width="2"/><path d="M36 8l-8 9h6l-5 8" fill="none" stroke="#f7d747" stroke-width="3" stroke-linejoin="round"/>`
  }[pelo] || '';
  const cara = pelo === 'cascoRayo' ? '' : `<path d="M18 24c-1 18 6 27 14 27s15-9 14-27c-4-9-24-9-28 0z" fill="${piel}" ${tr}/><path d="M39 21c4 12 1 23-6 29 9-1 14-11 13-26z" fill="${N}" opacity=".28"/><path d="M23 32h5M36 32h5" ${tr}/><path d="M32 33l-2 6h3" fill="none" stroke="${N}" stroke-width="2"/><path d="M27 44c3 2 7 2 9-1" fill="none" ${tr}/>`;
  const extra = {
    banda: `<path d="M17 25c9-3 21-3 30 0v4c-9-3-21-3-30 0z" fill="#f4c430" ${tr}/>`, gafas: `<path d="M20 29h11v5H21zM34 29h11l-1 5H34z" fill="#16b8c4" ${tr}/>`, lentes: `<circle cx="25" cy="33" r="5" fill="#fff" fill-opacity=".45" ${tr}/><circle cx="39" cy="33" r="5" fill="#fff" fill-opacity=".45" ${tr}/><path d="M30 33h4" ${tr}/>`,
    silbato: `<path d="M34 46h9l3 4-4 3h-6z" fill="#c9ced4" ${tr}/>`, casco: `<path d="M14 26c0-20 36-20 36 0z" fill="#e2a018" ${tr}/><path d="M13 26h38" ${tr}/>`, gorra: `<path d="M16 23c0-14 32-14 32 0H8c0 4 4 4 8 4z" fill="#5f8f4e" ${tr}/>`, bigote: `<path d="M23 42c4-5 7-3 9-1 2-2 6-4 9 1-4 1-7 1-9-1-2 2-5 2-9 1z" fill="${k === 'Don Gustavo' ? '#e6e6e6' : N}" ${tr}/>`,
    gafasAviador: `<path d="M18 21h13v7H19zM33 21h13l-1 7H33z" fill="#8fd3ff" ${tr}/>`, visor: '<path d="M18 30h28l-2 9H20z" fill="#f7f7f2"/>', aretes: `<circle cx="17" cy="40" r="3" fill="#f4c430" ${tr}/><circle cx="47" cy="40" r="3" fill="#f4c430" ${tr}/>`
  }[acc] || '';
  return `<svg class="retrato" viewBox="0 0 64 64" width="${tam}" height="${tam}" aria-hidden="true"><defs><pattern id="${id}" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><circle cx="2.5" cy="2.5" r="1.25" fill="${N}"/></pattern></defs><rect width="64" height="64" fill="${fondo}"/><path d="M0 64V40l64-26v50z" fill="url(#${id})" opacity=".3"/>${atras}<path d="M8 66c2-12 12-17 24-17s22 5 24 17z" fill="${ropa}" ${tr}/><path d="M28 48v6l4 3 4-3v-6z" fill="${piel}" ${tr}/>${cara}${encima}${extra}</svg>`;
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
