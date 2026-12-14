#!/usr/bin/env node
/* Run City · el logo nuevo (14‑dic‑2026): dibuja con números el emblema y la marca, y los deja en arte/logo/.
   - emblema.svg: una manzana del valle sobre la isla, en isométrico y con la luz de arriba a la izquierda, como el 3D.
     Lleva la torre de ladrillo con las ventanas encendidas, el bloque blanco, un guayacán, la vía con su línea amarilla y
     quien corre por ella (el punto rosado y su estela), con el sol rosado de la tarde, sobre el verde del cerro.
   - emblema-adaptable.svg: el mismo, más chico, para el primer plano del ícono adaptable de Android (la zona segura es el
     círculo central del 61 %).
   - marca.svg: «RUN CITY» con letras de bloque propias y su volumen de ladrillo hacia abajo a la derecha, como los
     edificios del emblema. Las letras son trazos sobre una línea central, recortados arriba y abajo para que todas tengan
     la misma altura.
   La paleta (el valle en flor) se toma en parte de Run Scooter (el naranja, ahora ladrillo) y de EMSAY (el papel y el
   amarillo, ahora niebla y guayacán). Después: node herramientas/logo/generar.mjs (los PNG de la web y de Android).
   Uso: node herramientas/logo/dibujar.mjs */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const PALETA = {
  cerro: '#17382F', cerroMedio: '#2F6B52', guayacan: '#F4C430', rosado: '#E9879F',
  ladrillo: '#A8442B', niebla: '#EEF1E8', tinta: '#12201B',
};
const C30 = Math.cos(Math.PI / 6);

/* s: el tamaño de un módulo en px (la isla mide 10 × 10); (cx, cy): dónde cae el centro de la isla en el lienzo de 512 */
export function emblema({ s = 18.5, cx = 256, cy = 296, sol = true } = {}) {
  const P = (x, y, z) => [cx + (x - y) * C30 * s, cy + (x + y) * 0.5 * s - z * s - 5 * s];
  const f = v => v.toFixed(1);
  const pol = (pts, fill) => `<path d="M${pts.map(p => f(p[0]) + ' ' + f(p[1])).join(' L')}Z" fill="${fill}"/>`;
  /* una caja: la cara de adelante‑izquierda (y = y1), la de adelante‑derecha (x = x1) y la de arriba */
  const caja = (x0, y0, x1, y1, z0, z1, [arriba, izq, der]) =>
    pol([P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)], izq)
    + pol([P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1)], der)
    + pol([P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)], arriba);
  const venI = (x, y, z, w, h, c) => pol([P(x, y, z), P(x + w, y, z), P(x + w, y, z + h), P(x, y, z + h)], c);
  const venD = (x, y, z, w, h, c) => pol([P(x, y, z), P(x, y + w, z), P(x, y + w, z + h), P(x, y, z + h)], c);
  const o = [`<rect width="512" height="512" fill="${PALETA.cerro}"/>`];
  if (sol) o.push(`<circle cx="${f(cx + 3.57 * s)}" cy="${f(cy - 7.89 * s)}" r="${f(4.3 * s)}" fill="${PALETA.rosado}"/>`);
  const [sx, sy] = P(5, 5, -3.3);
  o.push(`<ellipse cx="${f(sx)}" cy="${f(sy + 0.9 * s)}" rx="${f(7.4 * C30 * s)}" ry="${f(2.2 * s)}" fill="#0C2019" opacity=".6"/>`);
  /* la isla: la tierra de abajo y el piso con su borde de ladrillo */
  o.push(caja(0, 0, 10, 10, -2.4, -1, ['#6B2716', '#8E3A25', '#6B2716']));
  o.push(caja(0, 0, 10, 10, -1, 0, [PALETA.niebla, '#B24A2D', '#93391F']));
  /* la vía de lado a lado, con su línea amarilla y su corte en el borde de la isla */
  o.push(pol([P(0, 6.3, 0.01), P(10, 6.3, 0.01), P(10, 8.5, 0.01), P(0, 8.5, 0.01)], '#2C3A35'));
  o.push(pol([P(10, 6.3, 0), P(10, 8.5, 0), P(10, 8.5, -1), P(10, 6.3, -1)], '#3A2A24'));
  for (let x = 0.5; x < 9.8; x += 1.7) o.push(pol([P(x, 7.3, 0.02), P(x + 0.9, 7.3, 0.02), P(x + 0.9, 7.5, 0.02), P(x, 7.5, 0.02)], PALETA.guayacan));
  /* la torre de ladrillo con sus ventanas encendidas */
  o.push(caja(1, 1, 4.2, 4.2, 0, 7.6, ['#D7764E', '#B24A2D', '#8A3420']));
  for (let z = 1.2; z < 7; z += 1.45) {
    for (const x of [1.55, 2.95]) o.push(venI(x, 4.2, z, 0.7, 0.75, '#F9D45C'));
    for (const y of [1.55, 2.95]) o.push(venD(4.2, y, z, 0.7, 0.75, '#C98F2A'));
  }
  /* el bloque blanco con sus ventanas */
  o.push(caja(5.3, 1, 8.9, 4.4, 0, 4.4, ['#FBFCF8', '#E2E8DB', '#BFCABA']));
  for (let z = 0.9; z < 4; z += 1.25) {
    for (let x = 5.8; x < 8.6; x += 1.1) o.push(venI(x, 4.4, z, 0.6, 0.6, PALETA.cerroMedio));
    for (let y = 1.5; y < 4.1; y += 1.1) o.push(venD(8.9, y, z, 0.6, 0.6, '#24533F'));
  }
  /* el guayacán amarillo */
  const [tx, ty] = P(9.3, 5.3, 0), [ax, ay] = P(9.3, 5.3, 2.9);
  o.push(`<path d="M${f(tx)} ${f(ty)} L${f(ax)} ${f(ay)}" stroke="#5A3A22" stroke-width="${f(0.34 * s)}" stroke-linecap="round"/>`);
  o.push(`<circle cx="${f(ax)}" cy="${f(ay)}" r="${f(1.6 * s)}" fill="${PALETA.guayacan}"/><circle cx="${f(ax - 0.55 * s)}" cy="${f(ay - 0.5 * s)}" r="${f(0.7 * s)}" fill="#FBE07A"/>`);
  /* quien corre: el punto rosado y su estela */
  for (const [x, r, op] of [[1.6, 0.26, 0.35], [2.4, 0.34, 0.6], [3.3, 0.42, 0.85]]) {
    const [a, b] = P(x, 7.4, 0.35);
    o.push(`<circle cx="${f(a)}" cy="${f(b)}" r="${f(r * s)}" fill="${PALETA.rosado}" opacity="${op}"/>`);
  }
  const [a, b] = P(4.5, 7.4, 0.62);
  o.push(`<circle cx="${f(a)}" cy="${f(b)}" r="${f(0.66 * s)}" fill="${PALETA.rosado}" stroke="${PALETA.cerro}" stroke-width="${f(0.16 * s)}"/>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" role="img" aria-label="Run City">\n${o.join('\n')}\n</svg>\n`;
}

/* Las letras: [ancho, trazo] en una altura de 100, con un grueso de 22. Las puntas cuadradas pasan de 0 y de 100 y el
   recorte las deja parejas; la C va con puntas rectas para que su corte quede a lo largo del radio. */
const GRUESO = 22;
const LETRAS = {
  R: [70, 'M11 100V11H36A23 23 0 0 1 36 57H11M29 57L57 100'],
  U: [72, 'M11 0V64A25 26 0 0 0 61 64V0'],
  N: [72, 'M11 100V0L61 100V0'],
  C: [62, 'M51.1 23.2A23 40 0 1 0 51.1 76.8', 'butt'],
  I: [22, 'M11 0V100'],
  T: [66, 'M11 11H55M33 11V100'],
  Y: [70, 'M12 0L35 50L58 0M35 50V100'],
};
export function marca({ texto = 'RUN CITY', cara = PALETA.niebla, volumen = PALETA.ladrillo, sombra = PALETA.tinta, prof = 9 } = {}) {
  const ARRIBA = 14, ESPACIO = 26, ENTRE = 12;
  let x = 10; const trazos = [];
  for (const ch of texto) {
    if (ch === ' ') { x += ESPACIO; continue; }
    const [w, d, punta] = LETRAS[ch];
    trazos.push(`<path transform="translate(${x} ${ARRIBA})" d="${d}"${punta ? ` stroke-linecap="${punta}"` : ''}/>`);
    x += w + ENTRE;
  }
  const ancho = Math.round(x - ENTRE + 10 + prof);
  const usar = (k, clip, color, grueso) => `<use href="#rc-letras"${k ? ` transform="translate(${k} ${k})"` : ''} clip-path="url(#${clip})" stroke="${color}" stroke-width="${grueso}"/>`;
  const capas = [usar(prof, 'rc-borde', sombra, GRUESO + 7)];
  for (let k = prof; k >= 1; k--) capas.push(usar(k, 'rc-banda', volumen, GRUESO));
  capas.push(usar(0, 'rc-borde', sombra, GRUESO + 6), usar(0, 'rc-banda', cara, GRUESO));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 0 ${ancho + 12} ${100 + 2 * ARRIBA + prof}" role="img" aria-label="Run City">
<defs><g id="rc-letras">${trazos.join('')}</g>
<clipPath id="rc-banda"><rect x="-20" y="${ARRIBA}" width="${ancho + 40}" height="100"/></clipPath>
<clipPath id="rc-borde"><rect x="-20" y="${ARRIBA - 3}" width="${ancho + 40}" height="106"/></clipPath></defs>
<g fill="none" stroke-linejoin="miter" stroke-miterlimit="10" stroke-linecap="square">
${capas.join('\n')}
</g>
</svg>
`;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const LOGO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../arte/logo');
  fs.writeFileSync(path.join(LOGO, 'emblema.svg'), emblema());
  fs.writeFileSync(path.join(LOGO, 'emblema-adaptable.svg'), emblema({ s: 15.5, cy: 289 }));
  fs.writeFileSync(path.join(LOGO, 'marca.svg'), marca());
  console.log('✓ el logo: emblema.svg, emblema-adaptable.svg y marca.svg en arte/logo/');
}
