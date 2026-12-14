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

/* El gráfico destacado de la tienda (1024 × 500, pedido del autor del 14‑dic: «la calle no sigue»): una calle del valle
   que entra por la derecha y sale por abajo, sin cortarse, con su ciclorruta verde y quien va por ella en su mismo sentido,
   los edificios de un lado, los guayacanes y el sol; a la izquierda, la marca y el lema. */
export function calle() {
  const s = 20, cx = 846, cy = 300;
  const P = (x, y, z) => [cx + (x - y) * C30 * s, cy + (x + y) * 0.5 * s - z * s];
  const f = v => v.toFixed(1);
  const pol = (pts, fill) => `<path d="M${pts.map(q => f(q[0]) + ' ' + f(q[1])).join(' L')}Z" fill="${fill}"/>`;
  const caja = (x0, y0, x1, y1, z0, z1, [arriba, izq, der]) =>
    pol([P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)], izq)
    + pol([P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1)], der)
    + pol([P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)], arriba);
  const tira = (x0, x1, y0, y1, z, c) => pol([P(x0, y0, z), P(x1, y0, z), P(x1, y1, z), P(x0, y1, z)], c);
  const o = [`<rect width="1024" height="500" fill="${PALETA.cerro}"/>`, `<circle cx="680" cy="82" r="56" fill="${PALETA.rosado}"/>`];
  /* el piso de la cuadra, con su lado de ladrillo hacia adelante, como la isla */
  o.push(tira(-8, 8, -40, 50, 0, PALETA.niebla), pol([P(8, -40, 0), P(8, 50, 0), P(8, 50, -1.2), P(8, -40, -1.2)], '#93391F'));
  /* la vía con su línea amarilla y la ciclorruta verde al lado: entran y salen del cuadro */
  o.push(tira(-1.2, 1.2, -40, 50, 0.01, '#2C3A35'), tira(1.45, 2.45, -40, 50, 0.01, '#2E9D55'));
  for (let y = -40; y < 50; y += 1.7) o.push(tira(-0.1, 0.1, y, y + 0.9, 0.02, PALETA.guayacan));
  const cosas = [];
  const edificio = (y0, y1, alto, ladrillo) => cosas.push([-4.6 + (y0 + y1) / 2, () => {
    const x0 = -6.6, x1 = -2.6, c = ladrillo ? ['#D7764E', '#B24A2D', '#8A3420'] : ['#FBFCF8', '#E2E8DB', '#BFCABA'];
    let t = caja(x0, y0, x1, y1, 0, alto, c);
    const [vi, vd] = ladrillo ? ['#F9D45C', '#C98F2A'] : [PALETA.cerroMedio, '#24533F'];
    for (let z = 0.9; z < alto - 0.6; z += 1.3) {
      for (let x = x0 + 0.5; x < x1 - 0.5; x += 1.2) t += pol([P(x, y1, z), P(x + 0.6, y1, z), P(x + 0.6, y1, z + 0.7), P(x, y1, z + 0.7)], vi);
      for (let y = y0 + 0.5; y < y1 - 0.5; y += 1.1) t += pol([P(x1, y, z), P(x1, y + 0.6, z), P(x1, y + 0.6, z + 0.7), P(x1, y, z + 0.7)], vd);
    }
    return t;
  }]);
  const arbol = (x, y, flor) => cosas.push([x + y, () => {
    const [tx, ty] = P(x, y, 0), [ax, ay] = P(x, y, 2.6);
    return `<path d="M${f(tx)} ${f(ty)} L${f(ax)} ${f(ay)}" stroke="#5A3A22" stroke-width="${f(0.3 * s)}" stroke-linecap="round"/>`
      + `<circle cx="${f(ax)}" cy="${f(ay)}" r="${f(1.4 * s)}" fill="${flor}"/><circle cx="${f(ax - 0.5 * s)}" cy="${f(ay - 0.45 * s)}" r="${f(0.6 * s)}" fill="#FFFFFF" opacity=".35"/>`;
  }]);
  [[-13, -9.6, 9, 1], [-8.6, -5.4, 5.2, 0], [-4.4, -1, 7.4, 1], [0, 3.2, 4, 0], [4.2, 7.4, 5.6, 1], [8.4, 11.6, 3, 0], [12.6, 15.8, 2.4, 1], [16.8, 20, 2, 0]]
    .forEach(([a, b, h, l]) => edificio(a, b, h, l));
  [[-1.9, -9.1, PALETA.guayacan], [-1.9, 3.7, PALETA.rosado], [-1.9, 12.1, PALETA.guayacan], [3.4, -6, PALETA.rosado], [3.4, 13, PALETA.guayacan]].forEach(([x, y, c]) => arbol(x, y, c));
  /* quien va por la ciclorruta, en su sentido, con su estela detrás */
  cosas.push([1.95 + 2.6, () => {
    let t = '';
    for (const [y, r, op] of [[-0.6, 0.3, 0.35], [0.4, 0.4, 0.6], [1.4, 0.5, 0.85]]) { const [a, b] = P(1.95, y, 0.35); t += `<circle cx="${f(a)}" cy="${f(b)}" r="${f(r * s)}" fill="${PALETA.rosado}" opacity="${op}"/>`; }
    const [a, b] = P(1.95, 2.6, 0.75);
    return t + `<circle cx="${f(a)}" cy="${f(b)}" r="${f(0.8 * s)}" fill="${PALETA.rosado}" stroke="${PALETA.cerro}" stroke-width="${f(0.16 * s)}"/>`;
  }]);
  cosas.sort((a, b) => a[0] - b[0]).forEach(([, dibujo]) => o.push(dibujo()));
  /* a la izquierda, la marca y el lema (el emblema ya va en el ícono de la ficha) */
  const dentro = t => t.slice(t.indexOf('>') + 1, t.lastIndexOf('</svg>'));
  const m = marca(), vb = m.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number), alto = 330 * vb[3] / vb[2];
  o.push(`<svg x="44" y="180" width="330" height="${f(alto)}" viewBox="${vb.join(' ')}">${dentro(m)}</svg>`,
    `<rect x="44" y="${f(198 + alto)}" width="344" height="36" rx="10" fill="${PALETA.rosado}"/>`,
    `<text x="216" y="${f(223 + alto)}" text-anchor="middle" textLength="318" lengthAdjust="spacingAndGlyphs" font-family="system-ui, sans-serif" font-size="21" font-weight="800" font-style="italic" fill="${PALETA.tinta}">¡Las palabras se fueron a rodar!</text>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 500" role="img" aria-label="Run City">\n${o.join('\n')}\n</svg>\n`;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const LOGO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../arte/logo');
  fs.writeFileSync(path.join(LOGO, 'emblema.svg'), emblema());
  fs.writeFileSync(path.join(LOGO, 'emblema-adaptable.svg'), emblema({ s: 15.5, cy: 289 }));
  fs.writeFileSync(path.join(LOGO, 'marca.svg'), marca());
  fs.writeFileSync(path.join(LOGO, '../tienda/grafico-destacado.svg'), calle());
  console.log('✓ el logo: emblema.svg, emblema-adaptable.svg y marca.svg en arte/logo/, y el gráfico destacado en arte/tienda/');
}
