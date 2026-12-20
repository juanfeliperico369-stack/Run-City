/* Run City · una sola familia de íconos para los botones del juego (B7 del pedido del autor del 12‑dic, § 2.5 de
   docs/RELEVO-SABADO-12DIC.md: «hoy se mezclan emojis, letras y dibujos»). Todos con el mismo trazo: 24 × 24, la línea de 2,1 con
   puntas y uniones redondas, del color del texto del botón (currentColor) y sin relleno, sobre el mismo círculo translúcido.
   Dibujos propios, de figuras simples. pintar(boton, nombre) pone el ícono y conserva el aria-label del botón.
   La prueba sin navegador: juego/pruebas/controles-b7.mjs. */
const TRAZOS = {
  saltar: '<path d="M12 18V5"/><path d="M6.5 10.5 12 5l5.5 5.5"/><path d="M6 21h12"/>',
  caballito: '<circle cx="6.5" cy="16.5" r="3.5"/><circle cx="17" cy="9" r="3.5"/><path d="M6.5 16.5 12 12l5-3"/><path d="M12 12l-1-4h-2"/><path d="M4 21h16"/>',
  volar: '<path d="M12 3c2.6 2.4 3.8 5.3 3.8 8.6L12 14.6l-3.8-3C8.2 8.3 9.4 5.4 12 3z"/><circle cx="12" cy="8.6" r="1.4"/><path d="M10 17.5 12 21l2-3.5"/>',
  despegar: '<path d="M3 17h18"/><path d="M4.5 13.5 19 8.5c1-.4 2 .4 1.4 1.3L14 14l-5 3-1.5-2.4z"/><path d="M8 10.5 5 8"/>',
  correr: '<path d="M5 6l6 6-6 6"/><path d="M12.5 6l6 6-6 6"/>',
  pedalear: '<circle cx="12" cy="12" r="2.6"/><path d="M13.8 13.8 18 18"/><path d="M10.2 10.2 6 6"/><path d="M16 19.5h4"/><path d="M4 4.5h4"/>',
  frenar: '<path d="M8.3 3h7.4L21 8.3v7.4L15.7 21H8.3L3 15.7V8.3z"/><path d="M8 12h8"/>',
  vehiculo: '<circle cx="6" cy="16" r="3.4"/><circle cx="18" cy="16" r="3.4"/><path d="M6 16l4.2-7h5.3L18 16"/><path d="M10.2 9 8.4 6H6.5"/><path d="M14 6h2.6"/>',
  bajarse: '<circle cx="13.5" cy="4.2" r="1.8"/><path d="M11 21l2-5.5-2.6-2.7 1.4-4.6 3 2.8h3"/><path d="M10.4 12.8 7 14.8"/>',
  subirse: '<circle cx="6" cy="17" r="3"/><circle cx="18" cy="17" r="3"/><path d="M6 17l4-6h5l3 6"/><path d="M12 3v5"/><path d="M9.5 5.5 12 8l2.5-2.5"/>',
  lancha: '<path d="M3 13.5h18l-2.6 4.2c-.4.6-1 .8-1.6.8H7.2c-.6 0-1.2-.2-1.6-.8z"/><path d="M8 13.5V9h6l2.5 4.5"/><path d="M3 21c1.5 0 1.5-1 3-1s1.5 1 3 1 1.5-1 3-1 1.5 1 3 1 1.5-1 3-1 1.5 1 3 1"/>',
  adelantar: '<path d="M7 20V9"/><path d="M3.5 12.5 7 9l3.5 3.5"/><path d="M17 20V4"/><path d="M13.5 7.5 17 4l3.5 3.5"/>',
  derrapar: '<path d="M4 18c3.5 0 5-2.5 6.5-6S14 5 20 5"/><path d="M16.5 2.5 20 5l-3.5 2.5"/><path d="M4 21h5"/>',
  nitro: '<path d="M13.5 2.5 5.5 13h6l-1 8.5 8-10.5h-6z"/>',
  auto: '<path d="M4.5 6l7 6-7 6z"/><path d="M12.5 6l7 6-7 6z"/>',
  centrar: '<circle cx="12" cy="12" r="6.5"/><circle cx="12" cy="12" r="1.3"/><path d="M12 2v3.5"/><path d="M12 18.5V22"/><path d="M2 12h3.5"/><path d="M18.5 12H22"/>',
  pausa: '<path d="M9 5.5v13"/><path d="M15 5.5v13"/>'
};
export const ICONOS = Object.freeze(Object.keys(TRAZOS));
export function svgIcono(nombre, tam = 24) {
  const t = TRAZOS[nombre]; if (!t) return '';
  return `<svg viewBox="0 0 24 24" width="${tam}" height="${tam}" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${t}</svg>`;
}
/* pone el ícono en el botón solo si cambió (no rehace el DOM en cada cuadro); la etiqueta, si viene, va en el aria-label */
export function pintar(boton, nombre, etiqueta = null, tam = 24) {
  if (!boton) return;
  if (boton.dataset.icono !== nombre) { boton.innerHTML = svgIcono(nombre, tam); boton.dataset.icono = nombre; boton.classList.add('icono'); }
  if (etiqueta && boton.getAttribute('aria-label') !== etiqueta) { boton.setAttribute('aria-label', etiqueta); boton.title = etiqueta; }
}
/* el botón principal es contextual (§ 2.5): dice lo que hace aquí. j: el jugador */
export function accionPrincipal(j) {
  if (j.avioneta) return j.e && !j.e.enSuelo ? { icono: 'despegar', etiqueta: 'Subir o planear con la avioneta' } : { icono: 'despegar', etiqueta: 'Despegar con la avioneta' };
  if (j.vehiculo?.id === 'jetpack') return { icono: 'volar', etiqueta: 'Volar con el jetpack (sostén para subir)' };
  if (j.biciActiva) return { icono: 'caballito', etiqueta: 'Saltar; sostenido rodando levanta la rueda' };
  if (j.nadando) return { icono: 'saltar', etiqueta: 'Impulsarse en el agua' };
  return { icono: 'saltar', etiqueta: 'Saltar' };
}
