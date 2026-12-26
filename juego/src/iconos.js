/* Run City · los íconos de los botones, tallados (25‑dic‑2026): planchas de 24 × 24 con cortes rectos y desiguales, del color del texto
   del botón (currentColor), de la misma mano que la letra de los títulos y los signos. Los dibujos están en
   herramientas/letras/signos.py y TRAZOS lo escribe herramientas/letras/tallar.py: no se edita a mano. Reemplazan la familia de línea
   fina de B7 (12‑dic). pintar(boton, nombre) pone el ícono y conserva el aria-label del botón.
   La prueba sin navegador: juego/pruebas/controles-b7.mjs. */
const TRAZOS = {
  saltar: 'M12.2 1.6L20.4 10.2L15.2 9.6L14.6 17L9.4 17.2L9.2 9.8L3.6 10.6zM4.2 19.4L20.2 18.8L19.6 21.8L4.8 22.2z',
  caballito: 'M10.6 17.2L8.6 19.7L5.6 20.5L2.9 18.9L1.4 16L2.4 13L5.1 11.2L8.3 11.9L10.3 13.9zM8.7 15.3L7.9 14L6.4 13.3L4.8 13.9L3.9 15.2L4.2 16.8L5.5 18L7.1 17.9L8.4 16.9zM21.9 8.9L20.1 11.3L17 12.2L14.3 10.5L13.1 7.8L14.2 5L16.7 3.4L19.7 3.8L21.8 5.9zM19.9 7.2L19.3 5.8L17.8 5.4L16.4 5.7L15.6 7.1L15.8 8.6L17 9.6L18.5 9.7L19.6 8.6zM5.1 15.4L9.6 7.3L11.5 8.7L6.9 16.8zM9.8 7.5L18.3 6.3L18.3 8.7L9.8 9.8zM13.7 8.5L11.4 15.6L9.8 14.9L11.7 7.6zM7.6 5.9L11.8 6.8L11.2 8.7L6.9 8zM11.6 20L22 19.2L21.6 21.8L12 22.2z',
  volar: 'M12.2 1.4L16.6 7.4L16.2 14.4L20.2 17.6L15.6 17L12 18.6L8.2 17L3.8 18L7.8 14.4L7.6 7.4zM13.6 7.6L12.1 6.6L10.6 7.3L10.2 8.9L11 10.2L12.7 10.3L13.8 9.1zM13.7 19.6L12.9 23.2L11.6 23L10.3 19.6z',
  despegar: 'M1.8 9.4L4.4 8.6L7 11L12.2 8.8L7.4 3.4L10.2 2.6L16.8 7L21 5.6L22.6 7.2L21.4 9L6.4 15.2L4.4 14.4zM2.4 18.8L21.6 18L21 21L3 21.6z',
  correr: 'M3 3.8L7.2 3.4L12.6 12L7 20.8L2.8 20.2L7.4 12zM11.8 3.8L15.8 3.2L21.8 12L15.8 20.8L11.6 20.2L16.2 12z',
  pedalear: 'M16.2 13.4L14.5 15.7L11.4 16.7L8.6 15.2L7.4 12.2L8.5 9.3L11 7.5L14.1 8L16 10.1zM14.4 11.6L13.7 10.2L12.2 9.5L10.7 10L9.9 11.4L10 13L11.2 14L12.9 14.2L14.3 13.2zM15.7 13.9L19.6 18.4L17.8 19.8L13.4 15.6zM8.3 10.1L4.4 5.6L6.2 4.2L10.6 8.4zM15 18.9L22.1 18.4L22.1 21L15 21.9zM2.2 2.7L9.3 2.2L9.3 4.8L2.2 5.7z',
  frenar: 'M7.8 1.8L16.4 2.2L22.2 8L21.8 16.4L16 22.2L7.6 21.8L1.8 15.8L2.2 7.6zM6 14.4L18 14L18.4 9.8L5.8 10.2z',
  vehiculo: 'M9.8 17.7L8.1 20.2L5.3 20.8L2.6 19.3L1.7 16.6L2.3 13.9L4.8 12.1L7.8 12.5L9.9 14.8zM8.1 16L7.4 14.7L6 14.1L4.6 14.5L3.7 15.9L4.1 17.3L5.1 18.4L6.6 18.4L7.9 17.4zM22.5 17.6L20.5 19.9L17.7 20.5L15.1 19.4L14.1 16.6L14.8 13.7L17.2 12.2L20.1 12.7L22.2 14.7zM20.5 16L19.8 14.7L18.4 14L17 14.5L16.2 15.8L16.4 17.3L17.5 18.4L19 18.4L20.3 17.4zM4.8 16.1L9.1 8.4L10.8 9.6L6.4 17.4zM9.3 8.6L16.2 8.3L16 10.4L9.1 10.7zM16.3 8.8L19.5 16.8L17.4 17.3L14.2 9.3zM10.9 8.9L13.3 16.3L11.5 16.6L8.9 9.2zM7.7 5.5L11.8 5.4L11.6 7.3L7.5 7.7zM13.8 4.8L18.3 5.1L17.9 7L13.4 6.8z',
  bajarse: 'M16.5 4.8L15.4 6.2L13.7 6.6L12.1 5.9L11.3 4.1L11.8 2.4L13.4 1.4L15.2 1.7L16.5 3zM9.4 8.4L14.4 7.4L18.2 10.8L21.4 10.6L21 13L17 13.4L14.4 11.6L13.4 14.4L16.2 17.6L15 22.4L12 22.2L12.6 18.4L8.8 15L9.8 11L6 13.8L4.4 11.8z',
  subirse: 'M9.6 18.6L8.1 21L5.3 21.5L2.7 20.3L1.5 17.6L2.3 14.8L4.9 13.4L7.7 13.6L9.7 15.7zM8.2 17L7.4 15.7L6 15L4.6 15.5L3.8 16.9L4.1 18.4L5.2 19.4L6.6 19.3L7.8 18.5zM22 18.7L20.4 20.8L17.7 21.5L15.1 20.3L13.9 17.6L14.8 14.9L17.3 13.4L20.2 13.6L22.2 15.9zM20.5 17L19.8 15.7L18.4 15L17 15.6L16.3 16.9L16.4 18.3L17.6 19.3L19.1 19.3L20.2 18.5zM4.8 17L9.2 10.3L10.8 11.7L6.4 18.4zM9.3 10.6L16 10.3L15.8 12.4L9.1 12.7zM16 10.7L19.5 17.7L17.5 18.4L14 11.4zM10.8 1.4L13.6 1.2L13.6 4.6L16.6 4.4L12.2 9.4L7.8 4.8L10.8 4.8z',
  lancha: 'M1.8 13L22.4 12L18.8 18.4L5.4 18.8zM7.4 11.4L7.8 7L13.6 6.6L17.2 11zM9.6 10.4L14 10.2L12.6 8.6L9.6 8.8zM1.7 20.8L6.3 18.5L7 20.5L2.4 22.8zM6.3 18.8L10.6 21.1L9.4 22.8L5 20.5zM8.7 20.8L13.3 18.5L14 20.5L9.4 22.8zM13.3 18.8L17.8 21L16.6 22.8L12 20.5zM16.1 20.7L21.9 18.7L22.3 20.8L16.4 22.8z',
  adelantar: 'M6.6 6.6L11.6 12.4L8.4 12.2L8 21.6L5 21.6L4.8 12.4L1.6 12.8zM17 1.6L22.6 8.2L18.8 8L18.6 21.4L15.2 21.6L15.2 8.2L11.4 8.6z',
  derrapar: 'M2.5 18L8.5 15.2L9.6 18.2L3.6 21.2zM6.8 16.6L9.7 10.1L12.4 11.5L9.7 18.1zM9.5 10.7L13.7 4.9L15.9 6.8L11.7 12.7zM13.8 5.1L18.1 4.1L18.4 6.7L14.2 7.9zM15.4 1.4L22.6 5L16.4 9.6zM3 22.3L10.1 21L10.1 22.3L3 23.9z',
  nitro: 'M13.4 10L20.2 9.4L8.8 22.8L10.2 13.4L4 13.8L14.6 1.2z',
  auto: 'M2.8 4L12.2 11.8L3.2 20.4zM12 4L21.8 11.8L12.4 20.4z',
  centrar: 'M18.9 14.2L16.2 18.3L11.1 19.3L6.3 17.3L4.3 12.4L6.1 7.6L10.2 4.2L15.4 5.1L18.9 8.9zM17.1 11.1L15.4 7.8L12.3 7L8.8 7.9L7.1 10.9L7.6 14.5L10.2 17L13.8 17L16.5 14.6zM14.1 12.7L12.8 14.1L10.8 14L9.8 12.3L10.4 10.5L12.2 9.8L13.7 10.8zM13.5 1L13.2 5.8L10.8 5.5L10.5 0.6zM10.5 23.2L10.8 18.2L13.2 18.4L13.5 23.6zM1 10.5L5.8 10.8L5.5 13.2L0.6 13.5zM23.2 13.5L18.2 13.2L18.4 10.8L23.6 10.5z',
  pausa: 'M5.4 3.6L10 3.2L10.4 20.8L5.8 21zM13.8 3.2L18.4 3.6L18.2 20.8L14 21.2z',
  camara: 'M1.6 6L15.4 5.2L15.8 18.8L2 19.2zM17 10L22.6 6.4L22.2 18L17 14.4zM7.1 8.4L5.7 8L4.6 9L4.9 10.4L6.3 10.9L7.5 9.8z',
  mapa: 'M12 1.4L18.4 4L20 10L12 22.8L4.2 10.4L5.8 3.8zM14.4 7.4L12.2 6.1L9.9 7L9 9.5L10.5 11.5L13.1 11.7L15 9.9z',
  reloj: 'M20.4 16L17.1 20.1L12.1 22.5L7 20.3L3.8 16.2L3.3 10.5L6.7 5.9L11.9 4L17 6.2L20.3 10.2zM18.4 12.6L17.2 9L13.6 7.1L9.7 7.2L6.8 9.7L6.1 13.6L7.5 17.3L10.6 19.2L14.6 18.9L17.8 16.4zM13.2 8.1L13.4 14.2L11 14L10.8 7.9zM12.5 12.2L17.3 14.5L16 16.5L11.2 14.2zM9 1L15.2 0.8L15 3.4L9.2 3.6z',
  circuito: 'M6.4 1.4L6.6 23.2L3.8 23L3.6 1.1zM6.4 2.8L20.8 2.2L17.4 7.2L21 12.6L6.6 13.2zM8.8 8L12.4 7.8L12.4 4.6L8.8 4.8zM12.4 11L16.2 11L16 7.6L12.4 7.8z',
  garaje: 'M18.6 2L14.8 5L15.2 8.4L18.6 9L22 5.6L22.6 9.2L19 13L14.6 12.8L5.4 22.2L2.2 21.4L2 18.4L11.6 10L11.4 5.2L15.6 1.4z',
  revista: 'M2 3.4L11.2 5.4L11.2 21.6L2 19.4zM12.8 5.4L22 3.4L22 19.4L12.8 21.6zM14.8 10.2L20 9L20 7.4L14.8 8.6zM14.8 13.8L20 12.6L20 11L14.8 12.2z',
  bolsillo: 'M2.4 2.8L10.6 2.4L10.8 10.6L2.6 10.8zM13.4 2.4L21.6 2.8L21.4 10.8L13.2 10.6zM2.6 13.4L10.8 13.2L10.6 21.4L2.4 21.6zM13.2 13.2L21.6 13.4L21.6 21.6L13.4 21.4zM15.6 19.2L19.2 19.2L19.2 15.6L15.6 15.6z',
  ajustes: 'M22.8 14.2L18.6 16.5L18.1 21.2L13.5 19.9L9.8 22.8L7.5 18.6L2.8 18.1L4.2 13.5L1.2 9.8L5.4 7.5L5.9 2.8L10.5 4.2L14.2 1.2L16.5 5.4L21.2 5.9L19.9 10.5zM15.2 10.4L13.1 8.6L10.3 9L8.5 11L8.9 13.7L10.9 15.6L13.6 15.2L15.4 13.1z',
  tren: 'M5 2L19 1.6L20.4 16L16.8 18.4L7 18.6L3.8 16zM6 10.6L18.2 10.2L17.6 4.8L6.6 5zM8.9 13.4L7.7 13L6.8 13.9L7.2 15L8.3 15.4L9.2 14.6zM17.1 13.2L15.9 12.8L15.1 13.7L15.3 14.8L16.5 15.2L17.3 14.4zM8.6 20L5.3 23.9L3.9 22.4L6.7 18.2zM17.5 18.2L20.3 22.5L18.5 23.4L15.2 19.5z',
  montes: 'M1.4 20.6L9 5.4L13 12L15.6 8.6L22.8 20.2zM7.6 13.2L9.4 11.6L11 12.4L9 8.8z'
};
export const ICONOS = Object.freeze(Object.keys(TRAZOS));
export function svgIcono(nombre, tam = 24) {
  const t = TRAZOS[nombre]; if (!t) return '';
  return `<svg viewBox="0 0 24 24" width="${tam}" height="${tam}" fill="currentColor" aria-hidden="true" focusable="false"><path d="${t}"/></svg>`;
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
