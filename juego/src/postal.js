/* Run City · Estudio de Postales EMSAY (Modo Postal):
   - 4 filtros fotográficos editoriales (Natural, Prensa cálida, Archivo EMSAY, Luz de tarde).
   - Composición de postal enmarcada en papel crema y tinta de imprenta (canvas 2D sin librerías),
     descargable en PNG con nombre limpio y cero marcas ajenas. */

import { tr } from './idioma.js';
export const FILTROS_POSTAL = Object.freeze([
  { id: 'natural',   nombre: 'Natural',       css: 'none' },
  { id: 'prensa',    nombre: 'Prensa cálida', css: 'contrast(1.06) saturate(1.14) sepia(0.14)' },
  { id: 'archivo',   nombre: 'Archivo EMSAY', css: 'contrast(1.08) sepia(0.55) brightness(1.02)' },
  { id: 'atardecer', nombre: 'Luz de tarde',  css: 'contrast(1.05) saturate(1.24) hue-rotate(-8deg) brightness(1.03)' }
]);

export function filtroPorId(id) {
  return FILTROS_POSTAL.find(f => f.id === id) || FILTROS_POSTAL[0];
}

export function siguienteFiltro(id) {
  const i = FILTROS_POSTAL.findIndex(f => f.id === id);
  return FILTROS_POSTAL[(i + 1) % FILTROS_POSTAL.length];
}

export function nombreMundoPostal(mundoId) {
  if (mundoId === 'valle') return 'Valle de Aburrá';
  if (mundoId === 'guatape') return 'Guatapé';
  return 'Orbe';
}

export function nombreArchivoPostal(barrio = '', mundoId = 'orbe') {
  const base = (barrio || nombreMundoPostal(mundoId))
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'orbe';
  return `postal-emsay-${base.slice(0, 36)}.png`;
}

export function componerPostal({ origen, barrio = '', mundoId = 'orbe', filtroId = 'natural', fecha = null, crearCanvas = null }) {
  const w = Math.max(320, origen?.width || 640);
  const h = Math.max(240, origen?.height || 480);
  const pad = Math.max(20, Math.round(Math.min(w, h) * 0.045));
  const cab = Math.max(58, Math.round(pad * 2.65));
  const pie = Math.max(72, Math.round(pad * 3.1));
  const W = w + pad * 2, H = h + cab + pie;
  const lienzo = crearCanvas ? crearCanvas(W, H) : Object.assign(document.createElement('canvas'), { width: W, height: H });
  const ctx = lienzo.getContext('2d');
  const fl = filtroPorId(filtroId);

  /* fondo de papel crema editorial y marco de tinta */
  ctx.fillStyle = '#f6f1e3';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#1a212b';
  ctx.lineWidth = Math.max(3, Math.round(pad * 0.16));
  const m = Math.max(6, Math.round(pad * 0.32));
  ctx.strokeRect(m, m, W - m * 2, H - m * 2);

  /* cabecera editorial EMSAY con respiro arriba y abajo */
  const selloH = Math.round(cab * 0.56);
  const selloW = Math.round(selloH * 2.65);
  const selloY = Math.round((cab - selloH) * 0.52);
  ctx.fillStyle = '#0e6378';
  ctx.fillRect(pad, selloY, selloW, selloH);
  ctx.fillStyle = '#f6f1e3';
  ctx.font = `800 ${Math.round(selloH * 0.54)}px Tallas,Chivo,system-ui,sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('EMSAY', pad + Math.round(selloW * 0.5), selloY + Math.round(selloH * 0.52));

  const maxDer = Math.max(80, w - selloW - Math.round(pad * 0.8));
  ctx.fillStyle = '#1a212b';
  ctx.font = `700 ${Math.round(selloH * 0.40)}px Tallas,Chivo,system-ui,sans-serif`;
  ctx.textAlign = 'right';
  ctx.fillText(tr('POSTAL ILUSTRADA · RUN CITY'), W - pad, selloY + Math.round(selloH * 0.52), maxDer);
  ctx.textAlign = 'left';

  /* fotografía 3D con el filtro editorial activo */
  ctx.save();
  if ('filter' in ctx) ctx.filter = fl.css;
  if (origen) ctx.drawImage(origen, pad, cab, w, h);
  ctx.restore();
  ctx.strokeStyle = '#1a212b';
  ctx.lineWidth = Math.max(2, Math.round(pad * 0.08));
  ctx.strokeRect(pad, cab, w, h);

  /* pie de postal: barrio, ciudad y fecha en español de Colombia */
  const ciudad = nombreMundoPostal(mundoId);
  const yaDiceCiudad = barrio && barrio.toLowerCase().includes(ciudad.toLowerCase());
  const titulo = barrio ? (yaDiceCiudad ? barrio : `${barrio} · ${ciudad}`) : ciudad;
  const fechaTxt = fecha || new Date().toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' });
  const yPie = cab + h + Math.round(pie * 0.34);
  ctx.fillStyle = '#1a212b';
  ctx.font = `800 ${Math.round(pie * 0.28)}px Tallas,Chivo,system-ui,sans-serif`;
  ctx.fillText(tr(titulo), pad, yPie, w);
  ctx.fillStyle = '#535c66';
  ctx.font = `600 ${Math.round(pie * 0.20)}px Tallas,Chivo,system-ui,sans-serif`;
  const sub = fl.id === 'natural' ? `${fechaTxt} · Edición de colección` : `${fechaTxt} · ${fl.nombre}`;
  ctx.fillText(tr(sub), pad, yPie + Math.round(pie * 0.34), w);

  return { lienzo, nombre: nombreArchivoPostal(barrio, mundoId), filtro: fl, titulo };
}
