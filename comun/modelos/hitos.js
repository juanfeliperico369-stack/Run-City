/* Run City · los hitos de Orbe (plan § 4.0 y G‑0 § 2), modelados con el mismo constructor y el estilo de Run Scooter:
   la Sede de EMSAY con su torre del reloj y la Rotativa en la azotea, la cruz del Kilómetro Cero con la bicicleta de
   Don Gustavo, el faro, los molinos de la Colina del Viento, la terminal y la torre del aeropuerto, los hangares, el Cine al
   Aire, el Teatro Neón, el Mirador, la escuela de frenos, la bodega postal y la heladería del puerto.
   Cada uno se arma centrado en el origen: «ancho» va a lo largo de x, «fondo» a lo largo de z, y el frente mira a −z.
   Sin letreros con texto ajeno: lo único que se lee es EMSAY, la editorial del juego. */
import { Malla } from './malla.js';
import { vehiculo, C } from './vehiculos.js';

const { DK, GR, WH } = C;
const TEAL = '#0e6378', CREMA = '#e8e4c4', COBALTO = '#2e5eaa';

/* letras de EMSAY con barras (para la fachada de la sede y la bodega). La fachada mira hacia −z: quien la ve de frente tiene
   el +x a su izquierda, así que las letras van de +x a −x y cada trazo se refleja; x0 es el borde izquierdo visto de frente.
   (Antes iban de −x a +x y el letrero se leía al revés, como en un espejo: «YASME».) */
function letras(m, texto, x0, y, z, alto, col) {
  const g = alto * 0.12, w = alto * 0.62, paso = alto * 0.82;
  [...texto].forEach((ch, k) => {
    const cx = -(x0 + k * paso), b = (x, yy, ww, hh, a = 0) => m.en(cx - x, y + yy, z, 0, 0, -a, 1, 1, 1, q => q.caja(0, 0, 0, ww, hh, g, col, 1));
    if (ch === 'E') { b(-w / 2 + g / 2, 0, g, alto); for (const yy of [alto / 2 - g / 2, 0, -alto / 2 + g / 2]) b(0, yy, w, g); }
    else if (ch === 'M') { b(-w / 2 + g / 2, 0, g, alto); b(w / 2 - g / 2, 0, g, alto); b(-w * 0.2, alto * 0.18, g, alto * 0.62, 0.45); b(w * 0.2, alto * 0.18, g, alto * 0.62, -0.45); }
    else if (ch === 'S') { for (const yy of [alto / 2 - g / 2, 0, -alto / 2 + g / 2]) b(0, yy, w, g); b(-w / 2 + g / 2, alto / 4, g, alto / 2); b(w / 2 - g / 2, -alto / 4, g, alto / 2); }
    else if (ch === 'A') { b(-w * 0.22, 0, g, alto * 1.04, -0.32); b(w * 0.22, 0, g, alto * 1.04, 0.32); b(0, -alto * 0.12, w * 0.55, g); }
    else if (ch === 'Y') { b(-w * 0.2, alto * 0.25, g, alto * 0.55, 0.55); b(w * 0.2, alto * 0.25, g, alto * 0.55, -0.55); b(0, -alto * 0.25, g, alto * 0.5); }
  });
}

export const HITOS = {
  sede_emsay(ancho = 85, fondo = 75) {
    const m = new Malla();
    m.caja(0, 6, 0, ancho, 12, fondo, CREMA); m.caja(0, 12.2, 0, ancho + 0.8, 0.6, fondo + 0.8, TEAL);
    m.caja(0, 17.5, 4, ancho - 16, 10, fondo - 16, CREMA); m.caja(0, 22.7, 4, ancho - 15, 0.5, fondo - 15, TEAL);
    m.caja(0, 25.5, 8, ancho - 36, 5, fondo - 32, CREMA); m.caja(0, 28.2, 8, ancho - 35, 0.5, fondo - 31, COBALTO);
    /* franjas de ventanas corridas en cada piso */
    for (const [y, w, z] of [[3, ancho, -fondo / 2 - 0.05], [8, ancho, -fondo / 2 - 0.05], [16, ancho - 16, 4 - (fondo - 16) / 2 - 0.05], [20.5, ancho - 16, 4 - (fondo - 16) / 2 - 0.05]]) m.caja(0, y, z, w - 4, 2, 0.1, '#5b6b78', 0.6);
    /* la entrada y la escalinata al Kilómetro Cero */
    m.caja(0, 2.4, -fondo / 2 - 1.5, 18, 4.8, 3, TEAL); m.caja(0, 0.3, -fondo / 2 - 5, 24, 0.6, 7, '#d9d2b0');
    /* la torre del reloj (38 m, el reloj adelantado 5 minutos) */
    m.caja(0, 19, -fondo / 2 + 6, 10, 38, 10, CREMA); m.caja(0, 38.6, -fondo / 2 + 6, 11, 1.2, 11, TEAL); m.cilindro(0, 39.2, -fondo / 2 + 6, 5.5, 4, 4, COBALTO, 0, 0.3);
    for (const [dx, dz, ry] of [[0, -5.06, 0], [5.06, 0, Math.PI / 2], [0, 5.06, Math.PI], [-5.06, 0, -Math.PI / 2]]) m.en(dx, 33, -fondo / 2 + 6 + dz, ry, Math.PI / 2, 0, 1, 1, 1, q => { q.cilindro(0, 0, 0, 3.2, 0.12, 16, WH, 0.6); q.caja(0.8, 0.14, 0, 1.8, 0.05, 0.25, DK); q.caja(0, 0.14, -1.1, 0.25, 0.05, 2.4, DK); });
    /* EMSAY en la fachada, sobre la entrada */
    letras(m, 'EMSAY', -13.1, 8.2, -fondo / 2 - 0.35, 4.2, TEAL);
    /* la Rotativa en la azotea: rodillos y su estructura, que se ven desde lejos */
    m.en(0, 28.4, 8, 0, 0, 0, 1, 1, 1, q => {
      q.caja(0, 1, 0, 22, 2, 9, GR); for (const x of [-7, 0, 7]) q.en(x, 4, 0, 0, 0, Math.PI / 2, 1, 1, 1, r => r.cilindro(0, -4.5, 0, 1.6, 9, 12, x === 0 ? TEAL : '#c0c4ca'));
      q.caja(0, 6.3, 0, 22, 0.5, 9.6, DK); for (const sx of [-11, 11]) q.caja(sx, 3.5, 0, 0.6, 6, 9.6, DK);
      q.en(12.5, 4, 0, 0, 0, 0, 1, 1, 1, r => { for (let i = 0; i < 6; i++) r.caja(i * 0.9, 0, 0, 0.8, 0.05, 7, i % 2 ? WH : CREMA, 0.4); });
    });
    return m;
  },
  kilometro_cero() {
    const m = new Malla();
    m.cilindro(0, 0, 0, 4.2, 0.5, 8, '#c9c2a8'); m.cilindro(0, 0.5, 0, 3.2, 0.5, 8, '#d9d2b0');
    m.caja(0, 2.4, 0, 1.0, 3.4, 1.0, CREMA); m.caja(0, 4.4, 0, 3.6, 0.9, 0.9, TEAL); m.caja(0, 4.4, 0, 0.9, 0.9, 3.6, TEAL); m.caja(0, 5.4, 0, 0.9, 1.4, 0.9, TEAL);
    m.en(0, 4.9, 0, 0, 0, 0, 1, 1, 1, q => { q.ico(0, 1.3, 0, 0.45, '#ffc23a', 1); });
    /* la bicicleta antigua de Don Gustavo, apoyada en la base */
    const b = vehiculo('bike', CREMA, false); b.ruedas.length = 0;
    m.en(2.4, 0.5, 1.2, 0.5, 0, 0.18, 1, 1, 1, q => { for (let i = 0; i < b.v.length; i += 9) q.tri([b.v[i], b.v[i + 1], b.v[i + 2]], [b.v[i + 3], b.v[i + 4], b.v[i + 5]], [b.v[i + 6], b.v[i + 7], b.v[i + 8]], [b.col[(i / 3) * 3], b.col[(i / 3) * 3 + 1], b.col[(i / 3) * 3 + 2]]); });
    for (const z of [0.52, -0.52]) m.en(2.4, 0.84, 1.2 + z, 0.5, 0, Math.PI / 2 + 0.18, 1, 1, 1, q => q.cilindro(0, -0.02, 0, 0.34, 0.04, 14, '#2a2a30'));
    return m;
  },
  faro_este() {
    const m = new Malla();
    m.cilindro(0, 0, 0, 7, 1.2, 10, '#c9c2a8');
    for (let i = 0; i < 6; i++) m.cilindro(0, 1.2 + i * 3.6, 0, 4.6 - i * 0.28, 3.6, 10, i % 2 ? '#c0191c' : WH, 0, 4.6 - (i + 1) * 0.28);
    m.cilindro(0, 22.8, 0, 3.2, 0.6, 10, DK); m.cilindro(0, 23.4, 0, 2.2, 2.2, 10, '#fff3c4', 1); m.cilindro(0, 25.6, 0, 2.6, 1.6, 10, '#c0191c', 0, 0.2);
    return m;
  },
  molino(alto = 24) {
    const m = new Malla();
    m.cilindro(0, 0, 0, 1.6, alto, 8, WH, 0, 0.8); m.caja(0, alto + 0.6, -0.6, 1.8, 1.6, 3.2, '#d9d2b0');
    return m;
  },
  aspas() { const m = new Malla(); m.caja(0, 0, 0, 0.6, 0.6, 0.8, GR); for (let i = 0; i < 3; i++) m.en(0, 0, 0, 0, 0, i * 2.094, 1, 1, 1, q => q.caja(0, 6.5, 0, 1.1, 12, 0.12, WH, 0.1)); return m; },
  terminal_orbe(ancho = 70, fondo = 120) {
    const m = new Malla(), vidrio = '#bfe6ff';
    m.caja(0, 4, 0, ancho, 8, fondo, '#d6e3ea'); m.caja(0, 4, -fondo / 2 - 0.1, ancho - 6, 6, 0.2, vidrio, 0.5); m.caja(-ancho / 2 - 0.1, 4, 0, 0.2, 6, fondo - 8, vidrio, 0.5);
    /* el techo ondulado */
    for (let i = 0; i < 12; i++) { const z = -fondo / 2 + (i + 0.5) * fondo / 12, h = 9 + Math.sin(i / 11 * Math.PI) * 5; m.caja(0, h, z, ancho + 4, 0.8, fondo / 12 + 0.2, i % 2 ? WH : '#e8eef2'); m.caja(0, (h + 8) / 2, z, ancho - 2, h - 8, fondo / 12, '#c7d6de'); }
    m.caja(0, 1.2, -fondo / 2 - 4, ancho, 0.3, 8, GR); for (const x of [-25, -10, 10, 25]) m.caja(x, 3, -fondo / 2 - 7, 0.4, 6, 0.4, DK); m.caja(0, 6.2, -fondo / 2 - 4, ancho, 0.4, 9, TEAL);
    return m;
  },
  torre_control() { const m = new Malla(); m.cilindro(0, 0, 0, 4.5, 26, 10, '#d6e3ea', 0, 3.4); m.cilindro(0, 26, 0, 6, 0.8, 12, DK); m.cilindro(0, 26.8, 0, 5.6, 3.6, 12, '#8fd0f0', 0.6, 6.2); m.cilindro(0, 30.4, 0, 6.6, 0.8, 12, TEAL, 0, 5); m.cilindro(0, 31.2, 0, 0.3, 4, 6, '#c0191c', 1); return m; },
  hangar(ancho = 80, fondo = 70) {
    const m = new Malla(), seg = 10;
    for (let i = 0; i < seg; i++) { const a0 = i / seg * Math.PI, a1 = (i + 1) / seg * Math.PI, r = ancho / 2; m.quad([-Math.cos(a0) * r, Math.sin(a0) * 14, -fondo / 2], [-Math.cos(a1) * r, Math.sin(a1) * 14, -fondo / 2], [-Math.cos(a1) * r, Math.sin(a1) * 14, fondo / 2], [-Math.cos(a0) * r, Math.sin(a0) * 14, fondo / 2], i % 2 ? '#c9ccd2' : '#b9bcc2'); }
    for (const z of [-fondo / 2, fondo / 2]) for (let i = 0; i < seg; i++) { const a0 = i / seg * Math.PI, a1 = (i + 1) / seg * Math.PI, r = ancho / 2; m.tri([0, 0, z], [-Math.cos(a0) * r, Math.sin(a0) * 14, z], [-Math.cos(a1) * r, Math.sin(a1) * 14, z], z < 0 ? TEAL : '#9aa0aa'); }
    return m;
  },
  cine_aire(ancho = 70, fondo = 40) {
    const m = new Malla();
    for (const x of [-9, 9]) m.caja(x, 4.5, fondo / 2 - 4, 0.5, 9, 0.5, DK); m.caja(0, 6, fondo / 2 - 4.3, 20, 8, 0.3, WH, 0.8); m.caja(0, 6, fondo / 2 - 4.1, 21, 9, 0.2, DK);
    for (let f = 0; f < 5; f++) for (let k = -4; k <= 4; k++) m.caja(k * 3.2, 0.4, -fondo / 2 + 6 + f * 4, 2.4, 0.8, 1.2, ['#c0191c', '#ffc23a', '#2f9fd1'][(f + k + 9) % 3]);
    return m;
  },
  teatro_neon(ancho = 60, fondo = 50) {
    const m = new Malla(), neon = ['#a42cff', '#2dffb3', '#39c8ff', '#ff2fb3'];
    m.caja(0, 9, 0, ancho, 18, fondo, '#1a0636'); m.caja(0, 18.4, 0, ancho + 1, 0.8, fondo + 1, '#0b0418');
    for (let i = 0; i < 4; i++) m.caja(0, 4 + i * 3.6, -fondo / 2 - 0.1, ancho - 4, 0.3, 0.2, neon[i], 1);
    m.caja(0, 13, -fondo / 2 - 1.6, 30, 6, 0.4, '#0b0418'); m.caja(0, 13, -fondo / 2 - 1.85, 28, 0.4, 0.2, neon[0], 1); m.caja(0, 10.2, -fondo / 2 - 1.85, 28, 0.4, 0.2, neon[1], 1);
    m.caja(0, 3, -fondo / 2 - 3, 24, 0.4, 6, '#39c8ff', 0.8); for (const x of [-11, 11]) m.caja(x, 1.5, -fondo / 2 - 5.5, 0.4, 3, 0.4, DK);
    return m;
  },
  mirador_rio(ancho = 22, fondo = 18) {
    const m = new Malla();
    m.caja(0, 0.4, 0, ancho, 0.8, fondo, '#c9c2a8'); for (const [x, z] of [[-ancho / 2 + 1, -fondo / 2 + 1], [ancho / 2 - 1, -fondo / 2 + 1], [-ancho / 2 + 1, fondo / 2 - 1], [ancho / 2 - 1, fondo / 2 - 1]]) m.caja(x, 3.5, z, 0.6, 6, 0.6, '#6b4a2a');
    m.caja(0, 6.6, 0, ancho - 1, 0.4, fondo - 1, '#7a3b1f'); m.caja(0, 1.6, -fondo / 2 + 0.2, ancho, 0.1, 0.1, GR); m.caja(0, 1.2, -fondo / 2 + 0.2, ancho, 0.8, 0.06, GR);
    m.en(0, 0.8, fondo / 2 - 3, 0, 0, 0, 1, 1, 1, q => { q.caja(0, 0.25, 0, 1.6, 0.5, 0.5, '#c49a6c'); q.caja(0, 0.7, 0.2, 1.6, 0.4, 0.1, '#c49a6c'); });
    return m;
  },
  escuela_frenos(ancho = 24, fondo = 16) {
    const m = new Malla();
    m.caja(0, 2.5, 0, ancho, 5, fondo, '#f4f1e6'); m.caja(0, 5.3, 0, ancho + 1, 0.6, fondo + 1, '#c0191c'); m.caja(0, 1.5, -fondo / 2 - 0.05, 4, 3, 0.1, '#8a5a32');
    for (let i = 0; i < 6; i++) m.en(-9 + i * 3.6, 0, -fondo / 2 - 5, 0, 0, 0, 1, 1, 1, q => { q.cilindro(0, 0, 0, 0.27, 0.6, 8, '#ff5a2a', 0, 0.03); q.cilindro(0, 0.28, 0, 0.2, 0.12, 8, WH, 0, 0.17, false); });
    return m;
  },
  bodega_postal(ancho = 80, fondo = 90) {
    const m = new Malla();
    m.caja(0, 4.5, 0, ancho, 9, fondo, '#3a3d44'); m.caja(0, 9.3, 0, ancho + 1, 0.6, fondo + 1, TEAL);
    for (let i = 0; i < 4; i++) m.caja(-ancho / 2 + 12 + i * 18.6, 3, -fondo / 2 - 0.1, 10, 6, 0.2, i % 2 ? TEAL : '#ffc23a');
    letras(m, 'EMSAY', -8, 7, -fondo / 2 - 0.25, 2.4, CREMA);
    return m;
  },
  heladeria_puerto(ancho = 20, fondo = 16) {
    const m = new Malla();
    m.caja(0, 2, 0, ancho, 4, fondo, '#f4a6c0'); m.caja(0, 4.3, 0, ancho + 0.6, 0.6, fondo + 0.6, WH);
    for (let i = 0; i < 8; i++) m.caja(-ancho / 2 + (i + 0.5) * ancho / 8, 3.2, -fondo / 2 - 1, ancho / 8, 0.2, 2, i % 2 ? WH : '#ff5a2a');
    m.en(0, 4.6, 0, 0, 0, 0, 1, 1, 1, q => { q.cilindro(0, 0, 0, 1.2, 1.6, 8, '#c49a6c', 0, 0.4); q.ico(0, 2.0, 0, 1.0, '#ffe9a8', 0.4); q.ico(0, 2.9, 0, 0.8, '#f4a6c0', 0.4); });
    return m;
  },
  /* el pilón del Puente del Río Mundo (atirantado): en forma de A, 34 m */
  pilon(alto = 34, apertura = 16) {
    const m = new Malla();
    for (const sx of [-1, 1]) m.en(sx * apertura / 4, alto / 2, 0, 0, 0, -sx * Math.atan2(apertura / 2, alto), 1, 1, 1, q => q.caja(0, 0, 0, 1.6, alto * 1.02, 2.2, '#4a4f58'));
    m.caja(0, alto * 0.62, 0, apertura * 0.42, 1.2, 1.6, '#2f7fb0'); m.caja(0, alto - 0.5, 0, 2.2, 1.6, 2.6, '#2f7fb0'); m.cilindro(0, alto + 0.3, 0, 0.3, 3, 6, '#ff2a2a', 1);
    return m;
  }
};
