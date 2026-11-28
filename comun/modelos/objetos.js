/* Run City · lo que se recoge y se entrega: la página de revista (la moneda de EMSAY), la página perdida (la historia),
   los poderes de Run Scooter (imán, escudo, turbo, ×2, paraguas), el regalo, las letras de EMSAY y lo que se reparte.
   Las mismas formas de RunRunZero/src/models.js y models2.js; lo que allá era una textura con letras aquí es volumen. */
import { Malla } from './malla.js';
import { C } from './vehiculos.js';

const { DK, WH } = C;

/* las letras de EMSAY hechas con barras (para deletrear la palabra del día) */
function letra(m, ch, col, e = 1) {
  const b = (x, y, w, h, a = 0) => m.en(x, y, 0, 0, 0, a, 1, 1, 1, q => q.caja(0, 0, 0, w, h, 0.09, col, e));
  if (ch === 'E') { b(-0.18, 0, 0.1, 0.62); for (const y of [0.26, 0, -0.26]) b(0.02, y, 0.36, 0.1); }
  else if (ch === 'M') { b(-0.24, 0, 0.1, 0.62); b(0.24, 0, 0.1, 0.62); b(-0.1, 0.12, 0.09, 0.4, 0.5); b(0.1, 0.12, 0.09, 0.4, -0.5); }
  else if (ch === 'S') { for (const y of [0.26, 0, -0.26]) b(0, y, 0.38, 0.1); b(-0.15, 0.13, 0.1, 0.28); b(0.15, -0.13, 0.1, 0.28); }
  else if (ch === 'A') { b(-0.11, 0, 0.1, 0.66, -0.33); b(0.11, 0, 0.1, 0.66, 0.33); b(0, -0.08, 0.26, 0.09); }
  else if (ch === 'Y') { b(-0.1, 0.16, 0.1, 0.36, 0.6); b(0.1, 0.16, 0.1, 0.36, -0.6); b(0, -0.17, 0.1, 0.34); }
}

export const OBJETOS = {
  /* la página de revista de EMSAY: la moneda central de Run City (antes las monedas doradas de Run Scooter) */
  pagina() {
    const m = new Malla(), cr = '#f3efe0', teal = '#0e6378';
    m.caja(0, 0, 0, 0.34, 0.46, 0.025, cr, 0.35);
    for (const z of [-0.016, 0.016]) {
      m.caja(0, 0.17, z, 0.3, 0.07, 0.006, teal, 0.6);
      for (let i = 0; i < 4; i++) m.caja(i === 3 ? -0.04 : 0, 0.05 - i * 0.075, z, i === 3 ? 0.18 : 0.26, 0.026, 0.006, '#2b2b33', 0.2);
    }
    for (const sx of [-1, 1]) m.caja(sx * 0.175, 0, 0, 0.012, 0.47, 0.03, '#ffc23a', 1);
    return m;
  },
  /* una de las 112 páginas perdidas: más grande, doblada y con el ojo del editor */
  paginaPerdida() {
    const m = new Malla(), cr = '#e8e4c4';
    m.en(-0.14, 0, 0, 0.35, 0, 0, 1, 1, 1, q => q.caja(-0.14, 0, 0, 0.28, 0.74, 0.04, cr, 0.4));
    m.en(0.14, 0, 0, -0.35, 0, 0, 1, 1, 1, q => q.caja(0.14, 0, 0, 0.28, 0.74, 0.04, cr, 0.4));
    for (const sz of [-1, 1]) { m.caja(0, 0.1, sz * 0.05, 0.22, 0.14, 0.01, '#f2f2f2', 1); m.caja(0, 0.1, sz * 0.056, 0.09, 0.09, 0.01, '#111111', 0.6); m.caja(0, 0.1, sz * 0.06, 0.04, 0.04, 0.01, '#c0191c', 1); }
    return m;
  },
  regalo() {
    const m = new Malla(), mg = '#ff2fb3', au = '#ffc23a';
    m.caja(0, 0, 0, 0.62, 0.62, 0.62, mg, 0.2); m.caja(0, 0, 0, 0.66, 0.64, 0.14, au, 1); m.caja(0, 0, 0, 0.14, 0.64, 0.66, au, 1);
    m.en(0, 0.38, 0, 0.6, 0, 0.5, 1, 1, 1, q => q.caja(0, 0, 0, 0.32, 0.12, 0.1, au, 1)); m.en(0, 0.38, 0, -0.6, 0, -0.5, 1, 1, 1, q => q.caja(0, 0, 0, 0.32, 0.12, 0.1, au, 1));
    return m;
  },
  halo(col = '#ffc23a') { const m = new Malla(); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28; m.caja(Math.cos(a) * 0.62, Math.sin(a) * 0.62, 0, 0.12, 0.12, 0.06, col, 1); } return m; },
  iman() { const m = new Malla(), red = '#e03a2f'; for (const x of [-0.18, 0.18]) { m.caja(x, 0.05, 0, 0.13, 0.38, 0.14, red); m.caja(x, -0.2, 0, 0.13, 0.12, 0.14, WH, 1); } m.caja(0, 0.27, 0, 0.5, 0.12, 0.14, red); return m; },
  escudo() { const m = new Malla(), b = '#39c8ff'; m.domo(0, -0.15, 0, 0.36, 10, 3, b, 0.6); m.caja(0, -0.05, -0.33, 0.4, 0.08, 0.1, DK); return m; },
  turbo() {
    const m = new Malla(), y = '#ffc23a', Q = [[-0.05, 0.42], [0.22, 0.42], [0.04, 0.06], [0.2, 0.06], [-0.18, -0.45], [-0.02, -0.05], [-0.2, -0.05]];
    for (const z of [-0.05, 0.05]) {
      m.tri([Q[0][0], Q[0][1], z], [Q[1][0], Q[1][1], z], [Q[2][0], Q[2][1], z], y, 1); m.tri([Q[0][0], Q[0][1], z], [Q[2][0], Q[2][1], z], [Q[6][0], Q[6][1], z], y, 1);
      m.tri([Q[6][0], Q[6][1], z], [Q[3][0], Q[3][1], z], [Q[5][0], Q[5][1], z], y, 1); m.tri([Q[3][0], Q[3][1], z], [Q[4][0], Q[4][1], z], [Q[5][0], Q[5][1], z], y, 1);
      m.tri([Q[6][0], Q[6][1], z], [Q[2][0], Q[2][1], z], [Q[3][0], Q[3][1], z], y, 1);
    }
    for (let i = 0; i < Q.length; i++) { const a = Q[i], b = Q[(i + 1) % Q.length]; m.quad([a[0], a[1], -0.05], [b[0], b[1], -0.05], [b[0], b[1], 0.05], [a[0], a[1], 0.05], '#e09a12', 1); }
    return m;
  },
  x2() {
    const m = new Malla(), y = '#ffc23a';
    m.en(0, 0, 0, 0, Math.PI / 2, 0, 1, 1, 1, q => q.cilindro(0, -0.04, 0, 0.36, 0.08, 14, y, 1));
    for (const a of [0.78, -0.78]) m.en(-0.08, 0, 0, 0, 0, a, 1, 1, 1, q => q.caja(0, 0, 0, 0.06, 0.34, 0.1, '#111111', 0.3));
    m.caja(0.16, 0.08, 0, 0.13, 0.05, 0.1, '#111111', 0.3); m.caja(0.16, -0.12, 0, 0.13, 0.05, 0.1, '#111111', 0.3); m.en(0.16, -0.02, 0, 0, 0, -0.7, 1, 1, 1, q => q.caja(0, 0, 0, 0.05, 0.2, 0.1, '#111111', 0.3)); /* la diagonal del «2» va de arriba a la derecha hacia abajo a la izquierda (si no, se lee «ƨ») */
    return m;
  },
  letra(ch = 'E') { const m = new Malla(); m.en(0, 0, 0, 0, Math.PI / 2, 0, 1, 1, 1, q => q.cilindro(0, -0.03, 0, 0.42, 0.06, 14, '#ffc23a', 0.8)); letra(m, ch, '#1d4e79', 0.6); return m; },
  paraguas() {
    const m = new Malla(), a = '#0e6378', b = '#e8e4c4';
    for (let i = 0; i < 8; i++) { const a0 = i / 8 * 6.283, a1 = (i + 1) / 8 * 6.283; m.tri([0, 0.5, 0], [Math.cos(a0) * 1.05, 0, Math.sin(a0) * 1.05], [Math.cos(a1) * 1.05, 0, Math.sin(a1) * 1.05], i % 2 ? a : b, 0.25); }
    m.caja(0, -0.45, 0, 0.035, 1.0, 0.035, DK); m.caja(0.05, -0.95, 0, 0.12, 0.035, 0.035, DK); m.caja(0, 0.55, 0, 0.05, 0.12, 0.05, '#ffc23a', 1);
    return m;
  },
  /* impulsor del piso: flechas que brillan (Run Scooter: pad) */
  impulsor() { const m = new Malla(); m.caja(0, 0.02, 0, 1.24, 0.04, 2.2, '#1b4459'); for (const z of [-0.6, 0.1, 0.8]) for (const sx of [-1, 1]) m.en(sx * 0.18, 0.045, z, sx * 0.6, 0, 0, 1, 1, 1, q => q.caja(0, 0, 0, 0.12, 0.012, 0.5, '#39c8ff', 1)); return m; },
  /* lo que se reparte */
  sobre() { const m = new Malla(), cr = '#efe9d2'; m.caja(0, 0, 0, 0.3, 0.02, 0.2, cr); m.tri([-0.15, 0.011, -0.1], [0.15, 0.011, -0.1], [0, 0.011, 0.02], '#d9d2b0'); m.caja(0.1, 0.012, 0.05, 0.05, 0.006, 0.06, '#c0191c', 0.4); return m; },
  periodico() { const m = new Malla(); m.en(0, 0, 0, 0, 0, Math.PI / 2, 1, 1, 1, q => { q.cilindro(0, -0.17, 0, 0.05, 0.34, 8, '#d6d6d0'); q.cilindro(0, -0.03, 0, 0.053, 0.06, 8, '#0e6378'); }); return m; },
  revista() { const m = new Malla(); m.en(0, 0, 0, 0, 0, Math.PI / 2, 1, 1, 1, q => { q.cilindro(0, -0.16, 0, 0.06, 0.32, 8, '#e8e4c4'); q.cilindro(0, -0.05, 0, 0.065, 0.1, 8, '#0e6378', 0.4); }); return m; },
  paquete() {
    const m = new Malla(), cu = '#b08a4a';
    m.caja(0, -0.08, 0, 0.4, 0.14, 0.3, '#0e6378'); m.caja(0, 0.07, 0, 0.39, 0.16, 0.29, '#e8e4c4'); m.caja(0, 0.0, 0, 0.41, 0.015, 0.31, '#c0191c');
    m.caja(0, 0, 0, 0.42, 0.32, 0.04, cu); m.caja(0, 0, 0, 0.04, 0.32, 0.32, cu); m.caja(0, 0.17, 0, 0.1, 0.03, 0.06, cu); return m;
  }
};
