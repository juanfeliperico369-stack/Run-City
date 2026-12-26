import { TALLAS as TRAZOS } from './tallas.js';
export const ICONOS = Object.freeze(Object.keys(TRAZOS));
export function svgIcono(nombre, tam = 24) {
const t = TRAZOS[nombre]; if (!t) return '';
return `<svg viewBox="0 0 24 24" width="${tam}" height="${tam}" fill="currentColor" fill-rule="evenodd" aria-hidden="true" focusable="false"><path d="${t}"/></svg>`;
}
export function pintar(boton, nombre, etiqueta = null, tam = 24) {
if (!boton) return;
if (boton.dataset.icono !== nombre) { boton.innerHTML = svgIcono(nombre, tam); boton.dataset.icono = nombre; boton.classList.add('icono'); }
if (etiqueta && boton.getAttribute('aria-label') !== etiqueta) { boton.setAttribute('aria-label', etiqueta); boton.title = etiqueta; }
}
export function accionPrincipal(j) {
if (j.avioneta) return j.e && !j.e.enSuelo ? { icono: 'despegar', etiqueta: 'Subir o planear con la avioneta' } : { icono: 'despegar', etiqueta: 'Despegar con la avioneta' };
if (j.vehiculo?.id === 'jetpack') return { icono: 'volar', etiqueta: 'Volar con el jetpack (sostén para subir)' };
if (j.biciActiva) return { icono: 'caballito', etiqueta: 'Saltar; sostenido rodando levanta la rueda' };
if (j.nadando) return { icono: 'saltar', etiqueta: 'Impulsarse en el agua' };
return { icono: 'saltar', etiqueta: 'Saltar' };
}
