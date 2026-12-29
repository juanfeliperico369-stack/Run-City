/* Run City · los hitos de Orbe (plan § 4.0 y G‑0 § 2), modelados con el mismo constructor y el estilo de Run Scooter:
   la Sede de EMSAY con su torre del reloj y la Rotativa en la azotea, la cruz del Kilómetro Cero con la bicicleta de
   Don Gustavo, el faro, los molinos de la Colina del Viento, la terminal y la torre del aeropuerto, los hangares, el Cine al
   Aire, el Teatro Neón, el Mirador, la escuela de frenos, la bodega postal y la heladería del puerto.
   Cada uno se arma centrado en el origen: «ancho» va a lo largo de x, «fondo» a lo largo de z, y el frente mira a −z.
   Sin letreros con texto ajeno: lo único que se lee es EMSAY, la editorial del juego. */
import { Malla } from './malla.js';
import { inteligenteRio, estadioAbierto } from './hitos-valle.js';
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
  /* el avión de pasajeros (F3, ruta 2a): uno genérico de pasillo único, unos 38 m de largo y 34 de envergadura, sin aerolínea ni
     logos (fuselaje blanco, panza gris, una franja y la cola teal). Centrado en el origen, la nariz hacia −z (el frente) */
  avion_comercial(envergadura = 34, largo = 38) {
    const m = new Malla(), k = largo / 38, F = 3.3 * k, R = 2 * k, BL = '#f4f5f2', PZ = '#b9bec4', AL = '#c9ced3', MO = '#8f969d';
    m.en(0, F, -14 * k, 0, Math.PI / 2, 0, 1, 1, 1, q => q.cilindro(0, 0, 0, R, 28 * k, 12, BL, 0, R, false));          // el fuselaje
    m.en(0, F, -14 * k, 0, -Math.PI / 2, 0, 1, 1, 1, q => q.cilindro(0, 0, 0, R, 5 * k, 12, BL, 0, 0.35 * k, true));      // la nariz
    m.en(0, F + 0.4 * k, 14 * k, 0, Math.PI / 2, 0, 1, 1, 1, q => q.cilindro(0, -0.4 * k, 0, R, 6 * k, 12, BL, 0, 0.5 * k, true));   // la cola
    m.caja(0, F - 1.35 * k, -1 * k, 2.6 * k, 0.9 * k, 26 * k, PZ);                                                            // la panza
    for (const s of [-1, 1]) {
      m.caja(s * 1.96 * k, F + 0.55 * k, -1.5 * k, 0.12, 0.38 * k, 25 * k, '#2b3540');                                     // las ventanillas
      m.caja(s * 1.93 * k, F - 0.25 * k, -1 * k, 0.12, 0.42 * k, 30 * k, TEAL);                                            // la franja
      m.en(s * 9.3 * k, F - 1.2 * k, 1.4 * k, s * -0.42, 0, s * 0.08, 1, 1, 1, q => q.caja(0, 0, 0, envergadura / 2 - 1.8 * k, 0.45 * k, 4.6 * k, AL));   // el ala
      m.en(s * 5.9 * k, F - 2.1 * k, -2.2 * k, 0, Math.PI / 2, 0, 1, 1, 1, q => q.cilindro(0, 0, 0, 1.05 * k, 4.2 * k, 10, MO, 0, 0.95 * k, true));    // el motor
      m.en(s * 3.4 * k, F + 0.6 * k, 16.4 * k, s * -0.5, 0, 0, 1, 1, 1, q => q.caja(0, 0, 0, 5.4 * k, 0.3 * k, 2.4 * k, AL));                         // el estabilizador
      m.caja(s * 2.4 * k, 0.75 * k, 1.8 * k, 0.5, 1.5 * k, 0.9, DK);                                                       // el tren principal
    }
    m.en(0, F + 4.4 * k, 16.6 * k, 0, -0.55, 0, 1, 1, 1, q => q.caja(0, 0, 0, 0.35 * k, 6.2 * k, 3.6 * k, TEAL));            // la deriva
    m.caja(0, F + 1.0 * k, -16.9 * k, 2.2 * k, 0.5 * k, 0.9 * k, '#2b3540');                                                 // la cabina
    m.caja(0, 0.75 * k, -12 * k, 0.4, 1.5 * k, 0.6, DK);                                                                    // el tren de nariz
    return m;
  },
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
  },
  /* ---- Fase 3 · El Valle I: terminales aéreas, miradores de Las Palmas e hitos del Centro (G-4, cero marcas ajenas) ---- */
  aeropuerto_oriente(ancho = 58, fondo = 36) {
    const m = new Malla(), titanio = '#edf2f7', acero = '#4a5568', vidrio = '#72b5d8';
    m.caja(0, 4.5, 0, ancho, 9, fondo, '#dde5ec');
    m.caja(0, 4.6, -fondo / 2 - 0.15, ancho - 6, 6.2, 0.25, vidrio, 0.45);
    /* cubierta curva facetada en abanico con costillas metálicas */
    for (let i = 0; i < 9; i++) {
      const x = -ancho / 2 + (i + 0.5) * (ancho / 9), elev = 9.5 + Math.sin((i / 8) * Math.PI) * 5.2;
      m.caja(x, elev, 0, ancho / 9 + 0.4, 0.9, fondo + 4, i % 2 ? titanio : '#dbe4ec');
    }
    m.caja(0, 9.2, -fondo / 2 - 3.5, ancho, 0.45, 7, acero);
    letras(m, 'EMSAY', -7.5, 11.4, -fondo / 2 - 2.3, 2.1, '#0e6378');
    /* zona de salida ciclista (R13) con toldo coral y bicis listas */
    m.caja(-ancho * 0.36, 2.9, fondo / 2 + 4.5, 14, 0.35, 5.5, '#e76f51', 0.2);
    for (const sx of [-1, 1]) m.cilindro(-ancho * 0.36 + sx * 6.2, 0, fondo / 2 + 4.5, 0.22, 2.9, 6, acero);
    /* torre de control octagonal oriental */
    m.cilindro(ancho * 0.38, 0, fondo * 0.28, 3.6, 20, 8, titanio, 0, 2.8);
    m.cilindro(ancho * 0.38, 20, fondo * 0.28, 4.8, 3.2, 8, vidrio, 0.55, 5.2);
    m.cilindro(ancho * 0.38, 23.2, fondo * 0.28, 5.4, 0.7, 8, TEAL, 0, 4.0);
    m.ico(ancho * 0.38, 24.4, fondo * 0.28, 0.7, '#ffd166', 1);
    /* avión postal de EMSAY en plataforma */
    m.en(-ancho * 0.26, 2.1, -fondo / 2 - 12, 0.35, 0, 0, 1, 1, 1, q => {
      q.en(0, 0, 0, 0, Math.PI / 2, 0, 1, 1, 1, r => r.cilindro(0, -7, 0, 1.35, 14, 8, WH));
      q.caja(0, 0.15, 0.5, 16, 0.3, 2.6, TEAL);
      q.caja(0, 2.0, 5.8, 0.35, 3.2, 2.4, '#f2b705', 0.25);
    });
    return m;
  },
  terminal_rionegro(ancho = 58, fondo = 36) { return HITOS.aeropuerto_oriente(ancho, fondo); },
  salida_oriente(ancho = 20, fondo = 12) {
    const m = new Malla(), madera = '#7a4f2b', piedra = '#5c6470', coral = '#e76f51';
    m.caja(0, 0.45, 0, ancho, 0.9, fondo, piedra);
    /* pórtico de madera altoandina que marca el arranque de la bajada por Las Palmas */
    for (const sx of [-1, 1]) {
      m.caja(sx * (ancho * 0.42), 3.6, 0, 1.1, 6.4, 1.1, madera);
      m.caja(sx * (ancho * 0.42), 1.4, 0, 1.7, 1.8, 1.7, '#75808c');
    }
    m.caja(0, 6.9, 0, ancho * 0.94, 1.1, 1.6, madera);
    m.caja(0, 7.65, 0, ancho * 0.98, 0.45, 2.2, '#2d6a4f');
    m.caja(0, 6.9, -0.88, ancho * 0.72, 0.35, 0.12, '#ffd166', 0.65);
    /* talanquera ciclista coral y pinos pátula flanqueando */
    m.caja(-ancho * 0.25, 1.3, fondo * 0.38, 6.5, 0.22, 0.22, coral, 0.3);
    for (const sx of [-1, 1]) {
      const px = sx * (ancho * 0.46), pz = fondo * 0.3;
      m.cilindro(px, 0.9, pz, 0.35, 3.2, 6, '#5c3d22');
      m.cilindro(px, 3.4, pz, 2.6, 4.8, 7, '#1e4d2b', 0, 0.4);
      m.cilindro(px, 6.8, pz, 1.9, 3.8, 7, '#2d6a4f', 0, 0.2);
    }
    return m;
  },
  mirador_valle(ancho = 24, fondo = 13) {
    const m = new Malla(), piedra = '#646c78', deck = '#9e6b3f', oscuro = '#5b3c20', coral = '#e76f51', oro = '#ffd166';
    /* plataforma en voladizo de piedra y madera sobre la ladera de Las Palmas */
    m.caja(0, 0.7, 1.2, ancho, 1.4, fondo * 0.78, piedra);
    m.caja(0, 1.6, -0.8, ancho + 1.2, 0.45, fondo, deck);
    for (const sx of [-0.36, 0, 0.36]) m.caja(sx * ancho, 0.75, -fondo * 0.34, 1.2, 1.5, 1.2, piedra);
    /* baranda panorámica amarilla/coral de alta visibilidad desde cámara cenital */
    m.caja(0, 2.55, -fondo / 2 - 0.55, ancho + 1.0, 0.18, 0.18, coral, 0.35);
    m.caja(0, 2.15, -fondo / 2 - 0.55, ancho + 1.0, 0.12, 0.12, oro, 0.4);
    for (let i = -4; i <= 4; i++) m.caja(i * (ancho / 8.5), 2.15, -fondo / 2 - 0.55, 0.16, 0.95, 0.16, oscuro);
    /* pérgola lateral de sombra y par de binoculares panorámicos */
    for (const [px, pz] of [[-ancho * 0.38, 1.2], [-ancho * 0.12, 1.2], [-ancho * 0.38, 4.2], [-ancho * 0.12, 4.2]]) m.caja(px, 3.6, pz, 0.42, 3.8, 0.42, oscuro);
    m.caja(-ancho * 0.25, 5.65, 2.7, ancho * 0.34, 0.35, 3.8, '#2d6a4f');
    for (const bx of [ancho * 0.12, ancho * 0.3]) {
      m.cilindro(bx, 1.8, -fondo * 0.32, 0.14, 1.25, 6, '#3b4657');
      m.caja(bx, 3.1, -fondo * 0.36, 0.55, 0.26, 0.75, '#c49a6c');
    }
    /* farol cálido de carretera y tótem editorial EMSAY */
    m.cilindro(ancho * 0.44, 1.8, 2.4, 0.14, 4.2, 6, '#3b4657');
    m.ico(ancho * 0.44, 6.1, 2.4, 0.48, '#ffe6a8', 1);
    m.caja(ancho * 0.34, 2.9, 3.4, 1.5, 2.2, 0.35, TEAL, 0.2);
    m.caja(ancho * 0.34, 3.3, 3.2, 1.2, 0.9, 0.08, CREMA, 0.55);
    return m;
  },
  mirador_sur(ancho = 22, fondo = 12) { return HITOS.mirador_valle(ancho, fondo); },
  entrada_poblado(ancho = 24, fondo = 14) {
    const m = new Malla(), ladrillo = '#b85d3b', crema = '#f2e9dc', azul = '#3a86ff', verde = '#52b788';
    /* plazoleta de encuentro con el Señor Lugares + kiosco editorial EMSAY */
    m.caja(0, 0.2, 0, ancho, 0.4, fondo, '#d7cec0');
    m.caja(-ancho * 0.22, 2.4, 1.2, 8.6, 4.0, 6.2, ladrillo);
    m.caja(-ancho * 0.22, 4.75, 1.2, 9.6, 0.7, 7.2, '#8e3b24');
    m.caja(-ancho * 0.22, 2.3, -2.0, 5.2, 2.1, 0.2, crema, 0.45);
    letras(m, 'EMSAY', ancho * 0.22 - 1.4, 3.85, -2.02, 0.85, '#f2b705');
    /* primera estación de Las Bicis integrada al costado oriental */
    m.caja(ancho * 0.24, 3.6, 0.8, 9.5, 0.4, 5.2, azul, 0.25);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) m.cilindro(ancho * 0.24 + sx * 4.1, 0.4, 0.8 + sz * 2.0, 0.18, 3.2, 6, '#d9e2ec');
    m.caja(ancho * 0.46, 1.6, 0.8, 0.8, 2.4, 1.2, verde, 0.3);
    /* farol cálido de bienvenida */
    m.cilindro(0, 0.4, -fondo * 0.35, 0.16, 4.6, 6, DK);
    m.ico(0, 5.2, -fondo * 0.35, 0.5, '#ffe6a8', 1);
    return m;
  },
  torre_aguja(ancho = 34, fondo = 24) {
    /* la torre del Centro (1‑dic): 175 m hasta la punta y 36 pisos, como la real. El podio de 12 m; el cuerpo claro de 116 m
       con costillas verticales y franjas de vidrio oscuro; arriba, la aguja: las dos caras anchas suben rectas hasta 138 m y
       se cierran en ojiva hasta la punta a 175 m, con el «ojo» (la ranura que la nombra) entre 148 y 163 m. Sin letras ni marcas */
    const m = new Malla(), crema = '#ece9e1', costilla = '#f8f6f0', vidrio = '#2a3946', podio = '#bdb6a8', luz = '#ffe6a8';
    const W = Math.min(ancho * 0.8, 27), D = Math.min(fondo * 0.74, 17), y0 = 12, y1 = 128, yR = 138, yP = 175;
    m.caja(0, y0 / 2, 0, ancho, y0, fondo, podio);
    m.caja(0, y0 + 0.4, 0, ancho + 0.8, 0.8, fondo + 0.8, '#46525c');
    m.caja(0, (y0 + y1) / 2, 0, W, y1 - y0, D, crema);
    /* el vidrio de las caras anchas y las costillas encima (cada 2,4 m) */
    for (const sz of [-1, 1]) {
      m.caja(0, (y0 + y1) / 2, sz * (D / 2 + 0.06), W - 1.2, y1 - y0 - 2, 0.12, vidrio, 0.12);
      for (let x = -W / 2 + 0.6; x <= W / 2 - 0.5; x += 2.4) m.caja(x, (y0 + y1) / 2, sz * (D / 2 + 0.3), 0.6, y1 - y0, 0.5, costilla);
    }
    for (const sx of [-1, 1]) for (let z = -D / 2 + 1.5; z <= D / 2 - 1.4; z += 3) m.caja(sx * (W / 2 + 0.25), (y0 + y1) / 2, z, 0.5, y1 - y0, 0.5, costilla);
    /* la aguja: un prisma con las caras anchas en punta (rectas hasta yR y luego se cierran en yP), un poco más delgado */
    const d = D * 0.8, perfil = [[-W / 2, y1], [-W / 2, yR], [-W * 0.36, yR + (yP - yR) * 0.5], [-W * 0.15, yR + (yP - yR) * 0.8], [0, yP], [W * 0.15, yR + (yP - yR) * 0.8], [W * 0.36, yR + (yP - yR) * 0.5], [W / 2, yR], [W / 2, y1]];   /* la ojiva: sube recta y se cierra en punta, como una aguja */
    for (const sz of [-1, 1]) for (let i = 1; i < perfil.length - 2; i++) m.tri([perfil[0][0], perfil[0][1], sz * d / 2], [perfil[i][0], perfil[i][1], sz * d / 2], [perfil[i + 1][0], perfil[i + 1][1], sz * d / 2], crema);
    for (let i = 0; i < perfil.length - 1; i++) { const a = perfil[i], b = perfil[i + 1]; m.quad([a[0], a[1], -d / 2], [b[0], b[1], -d / 2], [b[0], b[1], d / 2], [a[0], a[1], d / 2], crema); }
    /* el ojo de la aguja, en las dos caras (de noche brilla un poco) y el pararrayos con su luz */
    for (const sz of [-1, 1]) m.caja(0, 156, sz * (d / 2 + 0.05), W * 0.13, 15, 0.1, '#1d2730', 0.08);
    for (const sz of [-1, 1]) m.caja(0, y1 + 0.5, sz * (D / 2 + 0.1), W + 0.4, 1, 0.3, '#d9d5cc');
    m.cilindro(0, yP - 1, 0, 0.3, 7, 6, '#46525c');
    m.ico(0, yP + 6.4, 0, 0.7, luz, 1);
    return m;
  },
  palacio_cultura(ancho = 46, fondo = 34) {
    const m = new Malla(), negro = '#23282e', blanco = '#f3efe6', cupula = '#5c6670';
    /* el ajedrezado que lo hace reconocible (1‑dic): el volumen blanco y, en sus cuatro fachadas, una placa negra en cada casilla
       alterna de 3 × 3 m (siete hileras hasta la cornisa) */
    m.caja(0, 10.5, 0, ancho, 21, fondo, blanco);
    /* cada casilla es un cuadro plano a 6 cm de la fachada (2 triángulos, no una caja de 12: el presupuesto del hito es de 1800) */
    const h = 1.5, Zf = fondo / 2 + 0.06, Xf = ancho / 2 + 0.06;
    for (let i = 0; i < 7; i++) {
      const y = 1.5 + i * 3;
      for (let x = -ancho / 2 + 1.5, j = 0; x < ancho / 2; x += 3, j++) if ((i + j) % 2) {
        m.quad([x + h, y - h, -Zf], [x - h, y - h, -Zf], [x - h, y + h, -Zf], [x + h, y + h, -Zf], negro);
        m.quad([x - h, y - h, Zf], [x + h, y - h, Zf], [x + h, y + h, Zf], [x - h, y + h, Zf], negro);
      }
      for (let z = -fondo / 2 + 1.5, j = 0; z < fondo / 2; z += 3, j++) if ((i + j) % 2) {
        m.quad([Xf, y - h, z + h], [Xf, y - h, z - h], [Xf, y + h, z - h], [Xf, y + h, z + h], negro);
        m.quad([-Xf, y - h, z - h], [-Xf, y - h, z + h], [-Xf, y + h, z + h], [-Xf, y + h, z - h], negro);
      }
    }
    /* arcos iluminados en fachada frontal (-Z) */
    for (let i = -3; i <= 3; i++) m.caja(i * 5.2, 4.5, -fondo / 2 - 0.15, 2.4, 4.2, 0.2, '#ffd88a', 0.72);
    m.caja(0, 22.6, 0, ancho + 1.2, 1.2, fondo + 1.2, negro);
    /* cuatro torreones de esquina ajedrezados */
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      m.caja(sx * (ancho / 2 - 2.5), 14, sz * (fondo / 2 - 2.5), 6, 28, 6, blanco);
      m.cilindro(sx * (ancho / 2 - 2.5), 28, sz * (fondo / 2 - 2.5), 3.6, 4.5, 4, negro, 0, 0.2);
    }
    /* cúpula central facetada */
    m.cilindro(0, 22.5, 0, 9.5, 4, 10, blanco);
    m.cilindro(0, 26.5, 0, 8.8, 7.5, 10, cupula, 0, 2.2);
    m.cilindro(0, 34, 0, 1.2, 3.2, 8, '#ffd166', 0.95, 0.2);
    return m;
  },
  catedral_bolivar(ancho = 44, fondo = 58) {
    /* la Catedral Metropolitana frente al Parque Bolívar (1‑dic: que se reconozca): la gran basílica neorrománica de ladrillo, en
       cruz latina (la huella de Overture, ~63 × 98 m): la nave alta con su techo a dos aguas, las naves laterales más bajas, el
       crucero, la cúpula sobre el cruce con su tambor y su linterna, y la fachada hacia el parque (−Z) con dos torres de
       campanario de ~52 m (29‑dic, H19: antes salían de 61), su portada y su rosetón. Sin letreros */
    const m = new Malla(), ladrillo = '#b8573a', oscuro = '#8f3f28', piedra = '#dcd2c2', techo = '#5d5e60', vano = '#2f2a28';
    const L = fondo * 0.9, zF = -L / 2, nw = Math.min(ancho * 0.42, 24), hn = 24, aw = Math.min(ancho * 0.22, 12), ha = 13;
    m.caja(0, 0.8, 0, ancho * 0.95, 1.6, L + 2, piedra);                                   // el zócalo de piedra
    m.caja(0, hn / 2, 4, nw, hn, L - 8, ladrillo);                                          // la nave central
    for (const sx of [-1, 1]) m.caja(sx * (nw / 2 + aw / 2), ha / 2, 6, aw, ha, L - 14, ladrillo);   // las naves laterales
    /* los techos a dos aguas (un prisma: dos faldones y los dos hastiales) */
    const dosAguas = (x0, x1, z0, z1, y, alto, col) => { const xm = (x0 + x1) / 2, yc = y + alto;
      m.quad([x0, y, z0], [xm, yc, z0], [xm, yc, z1], [x0, y, z1], col); m.quad([xm, yc, z0], [x1, y, z0], [x1, y, z1], [xm, yc, z1], col);
      m.tri([x0, y, z0], [x1, y, z0], [xm, yc, z0], ladrillo); m.tri([x1, y, z1], [x0, y, z1], [xm, yc, z1], ladrillo); };
    dosAguas(-nw / 2 - 0.6, nw / 2 + 0.6, zF + 8, L / 2, hn, 7, techo);
    for (const sx of [-1, 1]) m.caja(sx * (nw / 2 + aw / 2), ha + 0.4, 6, aw + 0.8, 0.8, L - 13, techo);
    /* el crucero (a lo ancho, en la mitad de atrás) con su techo */
    const zc = L * 0.18, cd = Math.min(fondo * 0.2, 18);
    m.caja(0, hn / 2, zc, ancho * 0.94, hn, cd, ladrillo);
    m.en(0, 0, zc, Math.PI / 2, 0, 0, 1, 1, 1, q => { const a = ancho * 0.47 + 0.6, b = cd / 2 + 0.6; q.quad([-b, hn, -a], [0, hn + 7, -a], [0, hn + 7, a], [-b, hn, a], techo); q.quad([0, hn + 7, -a], [b, hn, -a], [b, hn, a], [0, hn + 7, a], techo); });
    /* la cúpula sobre el cruce: el tambor octogonal, la media naranja y la linterna */
    m.cilindro(0, hn + 2, zc, 9, 9, 8, ladrillo);
    m.domo(0, hn + 11, zc, 9.2, 8, 4, techo);
    m.cilindro(0, hn + 19.5, zc, 1.8, 4, 8, piedra);
    m.cilindro(0, hn + 23.5, zc, 2.1, 2.4, 8, techo, 0, 0.1);
    /* la fachada al parque: las dos torres de campanario, la portada y el rosetón */
    for (const sx of [-1, 1]) {
      const tx = sx * (nw / 2 + 4.5), tz = zF + 5.5;
      m.caja(tx, 20.5, tz, 10, 41, 10, ladrillo);
      m.caja(tx, 41.6, tz, 11, 1.2, 11, piedra);
      for (const [fx, fz] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) m.caja(tx + fx * 5.06, 35.5, tz + fz * 5.06, fz ? 3.2 : 0.12, 6.5, fz ? 0.12 : 3.2, vano);   // el campanario
      m.cilindro(tx, 42.2, tz, 6.2, 10, 8, oscuro, 0, 0.25);                                 // el chapitel
    }
    m.caja(0, 14, zF + 4.5, nw, 28, 9, ladrillo);                                            // el hastial de la fachada
    m.caja(0, 6.5, zF - 0.1, 9, 12, 0.3, vano);                                              // la portada
    m.en(0, 19, zF - 0.2, 0, Math.PI / 2, 0, 1, 1, 1, q => q.cilindro(0, -0.2, 0, 3.4, 0.4, 12, '#ffe6a8', 0.6));   // el rosetón
    return m;
  },

  estacion_bicis(ancho = 16, fondo = 8) {
    const m = new Malla(), azul = '#3a86ff', verde = '#52b788', acero = '#d9e2ec';
    m.caja(0, 0.15, 0, ancho, 0.3, fondo, '#c9d1d9');
    /* postes metálicos y cubierta azul cielo característica de Las Bicis */
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) m.cilindro(sx * (ancho / 2 - 1.2), 0.3, sz * (fondo / 2 - 1.2), 0.22, 3.4, 8, acero);
    m.caja(0, 3.9, 0, ancho + 0.8, 0.45, fondo + 0.8, azul, 0.35);
    m.caja(0, 4.25, 0, ancho * 0.88, 0.25, fondo * 0.76, '#62a1ff', 0.4);
    /* tótems verdes de préstamo en los extremos */
    for (const sx of [-1, 1]) {
      m.caja(sx * (ancho / 2 + 0.6), 1.4, 0, 0.8, 2.8, 1.4, verde, 0.35);
      m.caja(sx * (ancho / 2 + 0.6), 2.1, -0.75, 0.55, 0.7, 0.08, '#faf8f5', 0.9);
    }
    /* 4 bicicletas aparcadas listas en el anclaje */
    for (let i = 0; i < 4; i++) {
      const bx = -ancho * 0.32 + i * (ancho * 0.21);
      m.caja(bx, 0.45, 0, 0.22, 0.6, 1.6, '#2a333d');
      m.caja(bx, 0.92, 0.1, 0.14, 0.14, 1.05, azul);
      m.caja(bx, 1.05, -0.45, 0.7, 0.09, 0.12, DK);
    }
    return m;
  },
  /* la estación elevada del Transporte Público (9‑dic, pedido del autor: «mira cómo El Metro diseñó mejor la estación»): como la dibuja el
     original, dos andenes a los lados de las vías, cada uno con su cubierta, la franja amarilla del borde y su baranda de vidrio, las
     vías y los trenes a la vista en el medio (antes una bóveda blanca lo tapaba todo, vista de arriba) y los puentes peatonales azules
     con sus escaleras a los dos andenes de la calle. Las pilas dejan pasar por debajo; el tren de verdad es el que llega */
  estacion_transporte(ancho = 22, fondo = 42) {
    const m = new Malla(), concreto = '#b8bec4', concretoOsc = '#8f979e', acento = '#2a9d8f', techo = '#e9eef0', techoBajo = '#aeb8bd';
    const vidrio = '#7cc4cf', anden = '#dcd8cf', amarillo = '#f2c230', balasto = '#4a4d52', riel = '#9aa1a8', azul = '#4f86b8', azulOsc = '#2f5f8c';
    const yD = 8.2, wA = ancho * 0.27, xA = ancho / 2 - wA / 2, L = fondo - 2;
    /* pilas estructurales (paso libre inferior) y el tablero */
    for (const sz of [-fondo * 0.34, 0, fondo * 0.34]) for (const sx of [-1, 1]) m.caja(sx * ancho * 0.32, 3.8, sz, 2.2, 7.6, 2.6, concreto);
    m.caja(0, 7.6, 0, ancho, 1.2, fondo, concreto);
    m.caja(0, 7.2, 0, ancho + 0.5, 0.5, fondo + 0.3, acento, 0.4);   // la franja verde agua del canto
    /* las dos vías en el medio, a la vista: el balasto, los durmientes y los rieles */
    m.caja(0, yD + 0.05, 0, ancho - 2 * wA, 0.1, fondo, balasto);
    for (const xv of [-ancho * 0.1, ancho * 0.1]) {
      for (const d of [-0.72, 0.72]) m.caja(xv + d, yD + 0.2, 0, 0.12, 0.16, fondo, riel);
      for (let z = -fondo / 2 + 1; z < fondo / 2; z += 2.4) m.caja(xv, yD + 0.12, z, 2.4, 0.06, 0.3, '#6b5a48');
    }
    for (const sx of [-1, 1]) {
      const x = sx * xA, xi = x - sx * (wA / 2 - 0.35), xe = x + sx * (wA / 2 - 0.15);
      /* el andén, con la franja amarilla del borde y la baranda de vidrio por fuera */
      m.caja(x, yD + 0.45, 0, wA, 0.9, L, anden);
      m.caja(xi, yD + 0.93, 0, 0.6, 0.06, L, amarillo, 0.3);
      m.caja(xe, yD + 1.5, 0, 0.12, 1.1, L, vidrio, 0.45);
      /* la cubierta del andén: un ala que se levanta hacia la calle, sobre columnas, con su canto verde agua */
      for (const z of [-L * 0.4, -L * 0.13, L * 0.13, L * 0.4]) m.caja(x + sx * wA * 0.18, yD + 2.9, z, 0.35, 3.9, 0.35, concretoOsc);
      m.en(x, yD + 4.95, 0, 0, 0, sx * 0.09, 1, 1, 1, q => { q.caja(0, 0, 0, wA + 1.6, 0.3, L + 1, techo); q.caja(0, -0.2, 0, wA + 1.2, 0.1, L, techoBajo); q.caja(sx * (wA / 2 + 0.8), 0.05, 0, 0.3, 0.5, L + 1, acento, 0.35); });
    }
    /* los puentes peatonales azules, uno a cada lado de la estación: del andén a la calle, con su escalera bajando a lo largo */
    for (const sz of [-1, 1]) {
      const zP = sz * fondo * 0.36;
      for (const sx of [-1, 1]) {
        const x0 = sx * (ancho / 2), x1 = sx * (ancho / 2 + 6.5), xc = (x0 + x1) / 2;
        m.caja(xc, yD + 0.75, zP, 6.5, 0.4, 3, azul);
        for (const dz of [-1.45, 1.45]) m.caja(xc, yD + 1.5, zP + dz, 6.5, 0.9, 0.1, azulOsc, 0.15);
        m.caja(x1, yD - 3.3, zP, 0.6, 8.1, 0.6, concretoOsc);   // la columna del descanso
        /* la escalera: baja 8,4 m en 13 m hacia el centro de la estación, por fuera del tablero (+0,16: la losa inclinada apoya en el andén, no se mete bajo el suelo) */
        const xe = x1 - sx * 0.2, zA = zP - sz * 1.5, zB = zA - sz * 13, ang = Math.atan2(yD + 0.6, 13);
        m.en(xe, (yD + 0.6) / 2 + 0.16, (zA + zB) / 2, 0, -sz * ang, 0, 1, 1, 1, q => { q.caja(0, 0, 0, 2.6, 0.35, Math.hypot(13, yD + 0.6), azul); q.caja(0, 0.25, 0, 2.1, 0.12, Math.hypot(13, yD + 0.6) - 0.6, '#9fb7cc'); });
      }
    }
    return m;
  },
  terminal_olaya(ancho = 54, fondo = 32) {
    const m = new Malla(), blanco = '#f4f1e6', teja = '#c15c3d', vidrio = '#6db1cf';
    m.caja(0, 4.2, 0, ancho, 8.4, fondo, blanco);
    m.caja(0, 9.1, 0, ancho + 1.6, 1.4, fondo + 1.6, teja);
    for (let i = -3; i <= 3; i++) m.caja(i * 6.5, 3.5, -fondo / 2 - 0.15, 4.2, 5.2, 0.25, vidrio, 0.72);
    /* torre patrimonial central */
    m.caja(0, 12.5, 0, 12, 9, 12, blanco);
    m.caja(0, 17.6, 0, 13.2, 1.2, 13.2, teja);
    m.cilindro(0, 18.2, 0, 4.5, 3.2, 8, vidrio, 0.8, 4.5);
    return m;
  },
  cerro_nutibara(ancho = 32, fondo = 28) {
    const m = new Malla(), blanco = '#f4f0e6', teja = '#c15c3d', piedra = '#c8bfb0', madera = '#6b4226', azul = '#2b6cb0';
    /* plazoleta empedrada en la cima del cerro y fuente central */
    m.caja(0, 0.4, 0, ancho, 0.8, fondo, piedra);
    m.cilindro(0, 0.8, 0, 3.2, 1.1, 8, '#a49b8c');
    m.cilindro(0, 1.75, 0, 2.5, 0.2, 8, '#5eb3cc', 0.35);
    /* capillita paisa blanca con espadaña y techo de teja de barro */
    m.caja(0, 4.0, -fondo * 0.28, 10.5, 6.4, 11.5, blanco);
    m.caja(0, 7.6, -fondo * 0.28, 11.8, 1.1, 12.6, teja);
    m.caja(0, 9.4, -fondo * 0.46, 4.4, 4.2, 1.2, blanco);
    m.caja(0, 11.8, -fondo * 0.46, 5.0, 0.7, 1.6, teja);
    m.caja(0, 2.4, -fondo * 0.48, 2.4, 3.4, 0.2, madera);
    /* faroles cálidos en las esquinas de la plazoleta */
    for (const sx of [-1, 1]) {
      m.cilindro(sx * (ancho * 0.36), 0.8, -fondo * 0.36, 0.14, 3.8, 6, DK);
      m.ico(sx * (ancho * 0.36), 4.8, -fondo * 0.36, 0.42, '#ffe6a8', 1);
    }
    /* casitas laterales con balcones y puertas coloridas */
    for (const sx of [-1, 1]) {
      const cx = sx * (ancho * 0.34);
      m.caja(cx, 3.1, fondo * 0.14, 7.2, 4.6, 12.5, blanco);
      m.caja(cx, 5.7, fondo * 0.14, 8.2, 0.9, 13.4, teja);
      m.caja(cx - sx * 3.7, 2.8, fondo * 0.14, 0.25, 2.8, 8.0, sx > 0 ? azul : '#2e6b3a');
    }
    return m;
  },
  /* ---- G-F3-1 · Los 6 hitos restantes de docs/zonas/centro.md a escala OBB real de Overture (9/9 completos) ---- */
  plaza_esculturas(ancho = 48, fondo = 36) {
    const m = new Malla(), piedra = '#dcd5c7', borde = '#b9b09f', bronce = '#2b241f', pedestal = '#bfb6a6';
    /* explanada abierta de piedra clara con mosaico central */
    m.caja(0, 0.2, 0, ancho, 0.4, fondo, piedra);
    m.caja(0, 0.42, 0, ancho - 6, 0.08, fondo - 6, borde);
    /* 6 esculturas voluminosas de bronce oscuro sobre pedestales de piedra */
    for (const [sx, sz, r] of [[-14, -8, 1.5], [0, -9, 1.8], [14, -8, 1.4], [-13, 8, 1.6], [0, 9, 1.5], [13, 8, 1.7]]) {
      m.caja(sx, 1.15, sz, 2.4, 1.5, 2.4, pedestal);
      m.ico(sx, 3.0, sz, r, bronce, 0, 1.15);
      m.ico(sx, 4.35, sz, r * 0.55, '#3b322b', 0, 1.0);
    }
    /* palmeras facetadas en las esquinas y faroles cálidos */
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const px = sx * (ancho * 0.41), pz = sz * (fondo * 0.38);
      m.cilindro(px, 0.4, pz, 0.28, 7.2, 6, '#7a5c3e', 0, 0.18);
      m.ico(px, 8.1, pz, 2.5, '#347b44', 0, 0.55);
      m.cilindro(px - sx * 3.5, 0.4, pz, 0.12, 4.2, 6, DK);
      m.ico(px - sx * 3.5, 4.75, pz, 0.38, '#ffe6a8', 1);
    }
    return m;
  },
  museo_centro(ancho = 78, fondo = 43) {
    const m = new Malla(), crema = '#ece4d4', piedra = '#c8bfb0', ventana = '#32414c', patio = '#7aa06c';
    /* cuerpo horizontal art déco en piedra crema con patio interior abierto visible a 50° */
    m.caja(0, 0.6, 0, ancho + 1.5, 1.2, fondo + 1.5, piedra);
    const ala = 11.5;
    m.caja(0, 10.2, -fondo / 2 + ala / 2, ancho, 18.8, ala, crema);
    m.caja(0, 10.2, fondo / 2 - ala / 2, ancho, 18.8, ala, crema);
    m.caja(-ancho / 2 + ala / 2, 10.2, 0, ala, 18.8, fondo - ala * 2, crema);
    m.caja(ancho / 2 - ala / 2, 10.2, 0, ala, 18.8, fondo - ala * 2, crema);
    /* patio verde central y cornisas art déco escalonadas */
    m.caja(0, 0.9, 0, ancho - ala * 2 - 2, 0.6, fondo - ala * 2 - 2, patio);
    m.caja(0, 19.9, -fondo / 2 + ala / 2, ancho + 0.8, 0.9, ala + 0.8, piedra);
    m.caja(0, 19.9, fondo / 2 - ala / 2, ancho + 0.8, 0.9, ala + 0.8, piedra);
    /* ritmos verticales de ventanas art déco en fachada frontal (-Z) */
    for (let i = -5; i <= 5; i++) {
      m.caja(i * 6.4, 10.2, -fondo / 2 - 0.12, 2.2, 12.5, 0.2, i % 2 === 0 ? '#ffd88a' : ventana, i % 2 === 0 ? 0.55 : 0.2);
    }
    /* pórtico central de ingreso */
    m.caja(0, 4.2, -fondo / 2 - 1.2, 12, 7.2, 2.2, '#b9ae9c');
    return m;
  },
  parque_berrio(ancho = 64, fondo = 25) {
    const m = new Malla(), blanco = '#f5f1e8', teja = '#c15c3d', zocalo = '#d8d0c0', oro = '#ffd88a';
    /* Basílica de La Candelaria (OBB Overture 63,9 × 24,9 m, alto 16 m) con dos torres blancas y cupulines */
    m.caja(0, 0.6, 0, ancho + 1.5, 1.2, fondo + 1.5, zocalo);
    m.caja(0, 6.2, 1.5, ancho * 0.86, 10.4, fondo * 0.78, blanco);
    m.caja(0, 11.9, 1.5, ancho * 0.88, 1.1, fondo * 0.82, teja);
    /* dos torres blancas gemelas coronadas por cupulines */
    for (const sx of [-1, 1]) {
      const tx = sx * (ancho * 0.24), tz = -fondo * 0.34;
      m.caja(tx, 8.2, tz, 7.4, 14.4, 7.4, blanco);
      m.caja(tx, 12.2, tz - 3.8, 2.6, 3.2, 0.2, oro, 0.7);
      m.domo(tx, 15.4, tz, 3.6, 8, 3, teja);
      m.cilindro(tx, 18.8, tz, 0.35, 1.6, 6, '#f2b705', 0.8);
    }
    /* atrio central con tres arcos */
    for (const ax of [-4.2, 0, 4.2]) m.caja(ax, 3.6, -fondo * 0.42, 2.6, 5.2, 0.25, '#5b3c20');
    m.en(0, 9.2, -fondo * 0.42, 0, Math.PI / 2, 0, 1, 1, 1, q => q.cilindro(0, -0.15, 0, 1.9, 0.3, 10, oro, 0.75));
    return m;
  },
  basilica_candelaria(ancho = 64, fondo = 25) { return HITOS.parque_berrio(ancho, fondo); },
  galeria_carabobo(ancho = 82, fondo = 42) {
    /* el Palacio Nacional sobre Carabobo (1‑dic: que se reconozca): el bloque neorrománico crema de cinco pisos que ocupa la
       manzana (la huella de Overture, 81,7 × 41,7 m, y 24 m de alto), con la arcada de la planta baja, filas de ventanas de arco en
       las cuatro fachadas, la cornisa y, arriba, la azotea clara con la gran claraboya del patio central, que es como se ve desde el
       aire. Las ventanas son cuadros planos (2 triángulos) para no pasar del presupuesto */
    const m = new Malla(), crema = '#ecdfc4', ocre = '#c9a274', cornisa = '#d8c6a3', azotea = '#b9b4aa', vidrio = '#8fb3c4', vano = '#3a4957', arco = '#ffd88a';
    const H = 24, hx = ancho / 2, hz = fondo / 2;
    m.caja(0, H / 2, 0, ancho, H, fondo, crema);
    m.caja(0, 6.1, 0, ancho + 0.4, 0.7, fondo + 0.4, ocre);            // la imposta sobre la arcada
    m.caja(0, H + 0.4, 0, ancho + 1.2, 0.8, fondo + 1.2, cornisa);     // la cornisa
    m.caja(0, H + 0.85, 0, ancho - 0.6, 0.1, fondo - 0.6, azotea);     // la azotea clara
    m.caja(0, H + 1.6, 0, ancho * 0.46, 1.4, fondo * 0.5, vidrio, 0.12); // la claraboya del patio central
    m.caja(0, H + 2.5, 0, ancho * 0.2, 0.6, fondo * 0.5, '#e6e9eb');   // su lomo
    /* los vanos: un cuadro plano por ventana, a 5 cm de la fachada; la planta baja, arcos altos (de noche brillan las vitrinas) */
    const ventana = (u, y, w, h, cara, color, em = 0) => {
      const a = w / 2, b = h / 2;
      if (cara === 'S') m.quad([u + a, y - b, -hz - 0.05], [u - a, y - b, -hz - 0.05], [u - a, y + b, -hz - 0.05], [u + a, y + b, -hz - 0.05], color, em);
      else if (cara === 'N') m.quad([u - a, y - b, hz + 0.05], [u + a, y - b, hz + 0.05], [u + a, y + b, hz + 0.05], [u - a, y + b, hz + 0.05], color, em);
      else if (cara === 'E') m.quad([hx + 0.05, y - b, u + a], [hx + 0.05, y - b, u - a], [hx + 0.05, y + b, u - a], [hx + 0.05, y + b, u + a], color, em);
      else m.quad([-hx - 0.05, y - b, u - a], [-hx - 0.05, y - b, u + a], [-hx - 0.05, y + b, u + a], [-hx - 0.05, y + b, u - a], color, em);
    };
    for (const [cara, largo] of [['S', ancho], ['N', ancho], ['E', fondo], ['W', fondo]]) {
      const n = Math.max(3, Math.floor(largo / 5.2)), paso = largo / n;
      for (let k = 0; k < n; k++) {
        const u = -largo / 2 + paso * (k + 0.5);
        ventana(u, 3.1, paso * 0.62, 5.2, cara, arco, 0.55);             // la arcada de la planta baja
        for (const y of [9.2, 13.0, 16.8, 20.6]) ventana(u, y, paso * 0.42, 2.3, cara, vano, 0.2);
      }
    }
    return m;
  },

  teatro_la_playa(ancho = 60, fondo = 35) {
    const m = new Malla(), concreto = '#d8d4cc', ladrillo = '#b85c3e', marquesina = '#0e6378', luz = '#ffd88a';
    /* volumen moderno con marquesina saliente y plazoleta arbolada (OBB Overture 60,1 × 35,0 m, alto 14 m) */
    m.caja(0, 0.3, -4, ancho + 6, 0.6, fondo + 10, '#cfc8bc');
    m.caja(0, 7.2, 2, ancho * 0.88, 13.6, fondo * 0.78, concreto);
    m.caja(0, 14.3, 2, ancho * 0.9, 0.8, fondo * 0.82, ladrillo);
    /* marquesina saliente iluminada sobre la plazoleta frontal */
    m.caja(0, 5.0, -fondo * 0.38, ancho * 0.64, 1.1, 6.2, marquesina, 0.35);
    m.caja(0, 5.0, -fondo * 0.38 - 3.15, ancho * 0.58, 0.45, 0.12, luz, 0.9);
    for (let i = -3; i <= 3; i++) m.caja(i * 5.8, 2.4, -fondo * 0.29, 3.6, 3.8, 0.2, luz, 0.65);
    return m;
  },
  casa_memoria(ancho = 66, fondo = 29) {
    const m = new Malla(), concreto = '#e2dfd8', techo = '#b8bec4', agua = '#4ea5bd', jardin = '#3f8a4f';
    /* cubierta inclinada facetada en concreto claro rodeada por espejos de agua (OBB Overture 66,0 × 29,4 m, alto 12 m) */
    m.caja(0, 0.25, 0, ancho + 6, 0.5, fondo + 8, jardin);
    /* dos espejos de agua calmada flanqueando el volumen */
    m.caja(-ancho * 0.34, 0.54, -fondo * 0.34, ancho * 0.28, 0.14, 7.5, agua, 0.3);
    m.caja(ancho * 0.34, 0.54, -fondo * 0.34, ancho * 0.28, 0.14, 7.5, agua, 0.3);
    /* nave principal escalonada con cubierta inclinada */
    for (let i = 0; i < 4; i++) {
      const h = 7.2 + i * 1.45, x = -ancho * 0.33 + i * (ancho * 0.22);
      m.caja(x, 0.5 + h / 2, 1.5, ancho * 0.23, h, fondo * 0.66, concreto);
      m.caja(x, 0.6 + h, 1.5, ancho * 0.24, 0.5, fondo * 0.7, techo);
    }
    /* ventanal cálido de acceso hacia el Parque Bicentenario */
    m.caja(0, 3.8, -fondo * 0.29, ancho * 0.52, 4.4, 0.25, '#ffe6a8', 0.65);
    return m;
  },
  /* los modelos «hero» (#57, hitos-valle.js), anclados a su huella real con hitos-valle.mjs: el Edificio Inteligente del Río.
     (7‑dic) El Estadio Atanasio Girardot (la variante histórica, `atanasio` de hitos-valle.js) estaba aquí también, pero en un
     objeto la última clave manda: siempre se dibujó el del acto 2 (`estadio_atanasio`, más abajo). Se quita la línea que no se usaba */
  inteligente_rio: (ancho, fondo) => inteligenteRio(ancho, fondo),
  /* 6‑dic: el estadio abierto de municipio o de barrio, a escala real, para la fidelidad del valle (herramientas/hitos-valle.mjs) */
  estadio_abierto: (ancho, fondo) => estadioAbierto(ancho, fondo),

  /* ---- Fase 4 · Guatapé y la Piedra del Peñol (R13, cero marcas ajenas) ---- */
  piedra_penol(ancho = 128, fondo = 104) {
    const m = new Malla();
    const granito = '#4f5459', sombra = '#3e4348', claro = '#666c72', escalon = '#ebe6da', teja = '#c45b3a', crema = '#f3eee2';
    const rx = ancho * 0.48, rz = fondo * 0.48;
    /* faldón de roca hundido (-18..2 m) para anclarse sin rendija a la ladera empinada */
    m.cilindro(0, -18, 0, rx * 1.12, 20, 10, '#353a3f', 0, rx);
    m.cilindro(rx * 0.36, -18, rz * 0.14, rx * 0.48, 20, 8, '#353a3f', 0, rx * 0.42);
    /* cuerpo monolítico escalonado en 5 anillos de granito facetado hasta 124 m sobre la colina base */
    m.cilindro(0, 0, 0, rx, 28, 10, sombra, 0, rx * 0.88);
    m.cilindro(0, 26, 0, rx * 0.89, 34, 10, granito, 0, rx * 0.76);
    m.cilindro(0, 58, 0, rx * 0.77, 34, 10, claro, 0, rx * 0.62);
    m.cilindro(0, 90, 0, rx * 0.63, 24, 10, granito, 0, rx * 0.48);
    m.cilindro(0, 112, 0, rx * 0.49, 12, 10, claro, 0, rx * 0.36);
    /* contrafuerte lateral asimétrico (hombro característico del peñón) */
    m.cilindro(rx * 0.36, 0, rz * 0.14, rx * 0.42, 64, 8, sombra, 0, rx * 0.24);
    /* grieta frontal con la famosa escalera en zigzag cosida a la piedra (675+ escalones estilizados) */
    for (let k = 0; k < 14; k++) {
      const t = k / 13, y = 10 + t * 106, r = rx * (0.94 - t * 0.52);
      const sx = (k % 2 === 0 ? -1 : 1) * 5.2;
      m.caja(sx * 0.5, y, -r - 0.6, 11.5, 1.4, 2.2, escalon);
      m.caja(sx, y + 3.8, -r - 0.8, 3.2, 7.6, 2.4, teja);
    }
    /* torre mirador en la cumbre (124..142 m) */
    m.caja(0, 126.5, 0, 18, 5, 14, crema);
    m.caja(0, 132.5, 0, 12, 7, 10, crema);
    m.caja(0, 137.0, 0, 13.6, 1.4, 11.6, teja);
    m.caja(0, 139.2, 0, 8, 3.2, 8, '#72b5d8', 0.45);
    m.caja(0, 141.3, 0, 9.2, 0.9, 9.2, TEAL);
    return m;
  },
  muelle_guatape(ancho = 28, fondo = 18) {
    const m = new Malla();
    const crema = '#f3eee2', azul = '#1e5aa8', coral = '#e76f51', amarillo = '#f2c14e', madera = '#8b5a2b', teja = '#c45b3a';
    /* plazoleta con zócalos coloridos frente al embalse */
    m.caja(0, 0.4, 0, ancho, 0.8, fondo, '#cfc8bc');
    m.caja(0, 3.0, -fondo * 0.28, ancho * 0.86, 4.4, 6.2, crema);
    m.caja(0, 1.35, -fondo * 0.28 - 3.16, ancho * 0.86, 1.3, 0.16, azul);
    m.caja(0, 1.35, -fondo * 0.28 + 3.16, ancho * 0.86, 1.3, 0.16, coral);
    m.caja(0, 5.55, -fondo * 0.28, ancho * 0.92, 0.9, 7.4, teja);
    letras(m, 'EMSAY', -7.2, 4.0, -fondo * 0.28 - 3.22, 1.5, amarillo);
    /* embarcadero de madera saliendo hacia el agua con pilotes y bolardos */
    m.caja(0, 0.55, fondo * 0.48, 7.5, 0.35, 14, madera);
    for (const sx of [-3.3, 3.3]) for (const sz of [3.5, 8.5, 13.5]) {
      m.cilindro(sx, -2.2, sz, 0.22, 3.3, 6, '#5c3b1e');
      m.cilindro(sx, 0.72, sz, 0.24, 0.65, 6, amarillo);
    }
    return m;
  },

  /* ---- Acto 2 (§ 7) · Skatepark 3D del Puente de la 4 Sur (sin marcas ajenas) ---- */
  skatepark_4sur(ancho = 38, fondo = 28) {
    const m = new Malla();
    const losa = '#cfd4da', zocalo = '#9aa3ad', rampa = '#b8c0c8', coral = '#e76f51', teal = '#0e6378', amarillo = '#f2c14e', acero = '#495057', poste = '#343a40';
    const dy = 1.45;
    /* zócalo de cimentación hundido para absorber la pendiente completa del terreno + losa pulida */
    m.caja(0, -0.35, 0, ancho + 0.6, 3.6, fondo + 0.6, zocalo);
    m.caja(0, dy + 0.2, 0, ancho, 0.4, fondo, losa);
    /* dos quarter-pipes opuestos en los extremos con coping metálico y muros de color urbano */
    for (const sx of [-1, 1]) {
      const bx = sx * (ancho * 0.42);
      m.caja(bx, dy + 1.45, 0, 4.4, 2.5, fondo * 0.78, rampa);
      m.caja(bx - sx * 2.5, dy + 0.95, 0, 2.2, 1.5, fondo * 0.76, losa);
      m.caja(bx - sx * 3.8, dy + 0.52, 0, 1.6, 0.65, fondo * 0.74, rampa);
      m.caja(bx + sx * 2.25, dy + 1.45, 0, 0.25, 2.5, fondo * 0.78, sx < 0 ? coral : teal);
      m.caja(bx - sx * 2.15, dy + 2.74, 0, 0.22, 0.16, fondo * 0.78, acero);
    }
    /* funbox central con rampas de acceso y baranda metálica para grinds */
    m.caja(0, dy + 0.95, -2.2, 7.6, 1.5, 5.2, rampa);
    m.caja(-5.2, dy + 0.62, -2.2, 3.2, 0.85, 5.0, losa);
    m.caja(5.2, dy + 0.62, -2.2, 3.2, 0.85, 5.0, losa);
    m.caja(0, dy + 1.78, -2.2, 7.8, 0.16, 0.16, amarillo);
    m.caja(-3.2, dy + 1.4, -2.2, 0.14, 0.75, 0.14, acero);
    m.caja(3.2, dy + 1.4, -2.2, 0.14, 0.75, 0.14, acero);
    /* cajón / ledge de trucos y grada de espectadores */
    m.caja(0, dy + 0.68, 6.2, 9.2, 0.95, 2.4, teal);
    m.caja(0, dy + 1.18, 5.05, 9.2, 0.12, 0.18, acero);
    m.caja(0, dy + 0.65, 11.4, 14, 0.9, 2.2, coral);
    /* 4 postes de luminaria nocturna en las esquinas */
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const px = sx * (ancho * 0.45), pz = sz * (fondo * 0.44);
      m.cilindro(px, dy + 0.4, pz, 0.22, 9.2, 6, poste);
      m.caja(px - sx * 0.7, dy + 9.5, pz - sz * 0.5, 1.6, 0.35, 0.8, '#ffe6a8', 0.85);
    }
    return m;
  },

  /* ---- Acto 2 · Corredor Universidad: Parque de la Ciencia y Orquideorama (sin marcas ajenas) ---- */
  parque_ciencia(ancho = 38, fondo = 38) {
    const m = new Malla();
    const rojo = '#c92a2a', rojoOsc = '#9c1f1f', concreto = '#d6d2c8', pila = '#646b73', acuario = '#38bdf8', verde = '#3c8d4f';
    /* plazoleta arbolada y espejo de agua */
    m.caja(0, 0.3, 0, ancho + 6, 0.6, fondo + 6, concreto);
    m.caja(-ancho * 0.34, 0.66, -fondo * 0.36, ancho * 0.28, 0.14, 5.2, verde);
    m.caja(ancho * 0.34, 0.66, -fondo * 0.36, ancho * 0.28, 0.14, 5.2, acuario, 0.35);
    /* 4 cajas rojas en voladizo sobre pilotes (silueta icónica del corredor norte de Medellín) */
    const cajas = [
      [-ancho * 0.24, -fondo * 0.18, ancho * 0.36, 9.2, fondo * 0.34, 5.2],
      [ ancho * 0.22, -fondo * 0.12, ancho * 0.38, 10.6, fondo * 0.36, 6.2],
      [-ancho * 0.18,  fondo * 0.20, ancho * 0.38, 9.8, fondo * 0.34, 5.6],
      [ ancho * 0.24,  fondo * 0.22, ancho * 0.34, 8.6, fondo * 0.32, 4.8]
    ];
    for (const [cx, cz, w, h, d, elev] of cajas) {
      for (const px of [-w * 0.32, w * 0.32]) for (const pz of [-d * 0.32, d * 0.32]) {
        m.cilindro(cx + px, 0.5, cz + pz, 0.55, elev + 0.4, 6, pila);
      }
      m.caja(cx, elev + h / 2, cz, w, h, d, rojo);
      m.caja(cx, elev + h + 0.3, cz, w * 0.96, 0.6, d * 0.96, rojoOsc);
      m.caja(cx, elev + h * 0.45, cz - d / 2 - 0.08, w * 0.62, 1.3, 0.16, '#ffd88a', 0.7);
    }
    /* puente de conexión vidriado entre volúmenes */
    m.caja(0, 9.6, 0, ancho * 0.42, 3.2, 4.8, '#2b6cb0', 0.4);
    return m;
  },
  orquideorama(ancho = 46, fondo = 46) {
    const m = new Malla();
    const madera = '#b0723b', maderaOsc = '#7c4d24', hoja = '#2f855a', sendero = '#e2dccd', flor = '#f6ad55';
    /* jardín base con sendero de piedra y jardineras */
    m.caja(0, 0.25, 0, ancho, 0.5, fondo, hoja);
    m.caja(0, 0.54, 0, ancho * 0.84, 0.14, fondo * 0.84, sendero);
    /* 7 módulos hexagonales («flores de madera») entrelazados */
    const R = Math.min(ancho, fondo) * 0.165;
    const centros = [[0, 0]];
    for (let k = 0; k < 6; k++) {
      const a = k * Math.PI / 3;
      centros.push([Math.cos(a) * R * 1.72, Math.sin(a) * R * 1.72]);
    }
    for (let i = 0; i < centros.length; i++) {
      const [cx, cz] = centros[i], alto = i === 0 ? 14.5 : 12.2 + (i % 2) * 1.4;
      /* tronco hueco de madera */
      m.cilindro(cx, 0.5, cz, 1.65, alto - 2.6, 6, maderaOsc, 0, 1.15);
      /* cáliz acampanado y cubierta hexagonal en celosía cálida */
      m.cilindro(cx, alto - 2.4, cz, 1.5, 2.2, 6, madera, 0, R * 0.95);
      m.cilindro(cx, alto - 0.3, cz, R * 0.98, 0.75, 6, maderaOsc, 0, R * 0.92);
      /* anillo central luminoso (luz cenital del bosque) */
      m.cilindro(cx, alto + 0.35, cz, R * 0.28, 0.35, 6, flor, 0.45);
    }
    return m;
  },

  /* ---- Acto 2 (M-10) · Edificio Inteligente del Río (sin marcas ajenas) ---- */
  edificio_rio(ancho = 82, fondo = 106, alto = 49) {
    const m = new Malla();
    const granito = '#7a8086', plaza = '#d8d2c5', agua = '#3ba1bf', vidrio1 = '#2a7b84', vidrio2 = '#39939b', vidrio3 = '#4da9b1';
    const piedra = '#dfd7c5', metal = '#2f3840', verde = '#3e8c4c', luz = '#ffe8a8';
    /* zócalo de cimentación profundo (-10 m) para abrazar el talud del río + plazoleta y espejo de agua */
    m.caja(0, -4.2, 0, ancho + 8, 11.6, fondo + 8, granito);
    m.caja(0, 1.9, 0, ancho + 6, 0.8, fondo + 6, plaza);
    m.caja(-ancho * 0.36, 2.38, 0, ancho * 0.24, 0.16, fondo * 0.84, agua, 0.25);
    m.caja(ancho * 0.38, 2.45, -fondo * 0.28, ancho * 0.18, 0.35, fondo * 0.32, verde);
    /* 5 terrazas escalonadas en vidrio esmeralda con aleros claros horizontales */
    const niveles = [
      { y0: 2.3, h: 10.5, w: ancho * 0.72, d: fondo * 0.80, ox: 4, col: vidrio1 },
      { y0: 12.8, h: 9.8, w: ancho * 0.64, d: fondo * 0.70, ox: 6, col: vidrio2 },
      { y0: 22.6, h: 9.4, w: ancho * 0.54, d: fondo * 0.58, ox: 8, col: vidrio2 },
      { y0: 32.0, h: 8.6, w: ancho * 0.44, d: fondo * 0.46, ox: 9, col: vidrio3 },
      { y0: 40.6, h: Math.max(6.4, alto - 40.6), w: ancho * 0.34, d: fondo * 0.34, ox: 10, col: vidrio3 }
    ];
    for (const nv of niveles) {
      const ym = nv.y0 + nv.h / 2;
      m.caja(nv.ox, ym, 0, nv.w, nv.h, nv.d, nv.col);
      /* alero solar perimetral de piedra clara + franja verde en terraza */
      m.caja(nv.ox, nv.y0 + nv.h - 0.35, 0, nv.w + 1.8, 0.7, nv.d + 1.8, piedra);
      m.caja(nv.ox - nv.w * 0.44, nv.y0 + nv.h + 0.12, 0, 2.2, 0.24, nv.d * 0.86, verde);
      /* costillas verticales oscuras */
      for (const sx of [-0.36, 0, 0.36]) m.caja(nv.ox + sx * nv.w, ym, -nv.d / 2 - 0.18, 0.7, nv.h, 0.36, metal);
    }
    /* corona de atrio luminoso */
    const top = niveles[niveles.length - 1];
    const yTop = top.y0 + top.h;
    m.caja(top.ox, yTop + 1.1, 0, top.w * 0.68, 2.2, top.d * 0.68, luz, 0.48);
    m.caja(top.ox, yTop + 2.35, 0, top.w * 0.74, 0.35, top.d * 0.74, metal);
    return m;
  },

  /* ---- Acto 2 (M-11) · Estadio Atanasio Girardot en Laureles (sin marcas ajenas) ---- */
  estadio_atanasio(ancho = 158, fondo = 196, alto = 32) {
    const m = new Malla();
    const concreto = '#dfd7c6', costilla = '#c5bca9', zocalo = '#8e959c', techo = '#f3f0e8', acero = '#495057';
    const grama1 = '#3c8d40', grama2 = '#49a04c', linea = '#f7f6f0';
    const bandas = ['#0e6378', '#2e7d5a', '#c95d3c', '#e8b848'];
    const yCampo = 6.8;
    const rxOut = ancho * 0.49, rzOut = fondo * 0.49;
    const rxIn = ancho * 0.29, rzIn = fondo * 0.31;
    /* base ovalada de cimentación profunda (-8 m hasta yCampo) para garantizar cero pasto cortado por relieve */
    m.en(0, -8, 0, 0, 0, 0, rxOut, 1, rzOut, q => q.cilindro(0, 0, 0, 1, yCampo + 8.0, 16, zocalo));
    /* cancha verde a franjas + líneas reglamentarias y arcos */
    const wPitch = ancho * 0.43, dPitch = fondo * 0.54;
    const franjas = 8, df = dPitch / franjas;
    for (let i = 0; i < franjas; i++) {
      const zc = -dPitch / 2 + df * (i + 0.5);
      m.caja(0, yCampo + 0.08, zc, wPitch, 0.18, df + 0.1, i % 2 ? grama1 : grama2);
    }
    /* líneas blancas: laterales, fondo, mediocampo, áreas y círculo central */
    m.caja(0, yCampo + 0.22, 0, wPitch * 0.92, 0.08, 0.65, linea, 0.25);
    for (const sx of [-1, 1]) m.caja(sx * wPitch * 0.46, yCampo + 0.22, 0, 0.65, 0.08, dPitch * 0.92, linea, 0.25);
    for (const sz of [-1, 1]) {
      m.caja(0, yCampo + 0.22, sz * dPitch * 0.46, wPitch * 0.92, 0.08, 0.65, linea, 0.25);
      m.caja(0, yCampo + 0.22, sz * dPitch * 0.34, wPitch * 0.44, 0.08, 0.55, linea, 0.25);
      /* arcos de fútbol */
      m.caja(0, yCampo + 2.8, sz * dPitch * 0.47, 8.2, 0.35, 0.35, linea, 0.3);
      for (const px of [-4.0, 4.0]) m.caja(px, yCampo + 1.45, sz * dPitch * 0.47, 0.35, 2.7, 0.35, linea, 0.3);
    }
    m.cilindro(0, yCampo + 0.18, 0, 8.5, 0.08, 14, linea, 0.25);
    m.cilindro(0, yCampo + 0.21, 0, 7.6, 0.08, 14, grama1);
    /* anillo de tribunas en 16 segmentos elípticos: pared exterior + 3 graderías interiores de color */
    const segs = 16;
    const hBowl = Math.max(20, alto - yCampo);
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const segW = (Math.PI * 2 * Math.hypot(rxOut * sa, rzOut * ca)) / segs;
      /* +Z local apunta hacia el centro de la cancha; −Z local hacia afuera */
      const ry = Math.atan2(-ca * rzOut, -sa * rxOut);
      /* muro exterior + costilla estructural */
      m.en(ca * (rxOut - 3), yCampo, sa * (rzOut - 3), ry, 0, 0, 1, 1, 1, q => {
        q.caja(0, hBowl * 0.5, 0, segW * 1.12, hBowl, 6.5, concreto);
        q.caja(0, hBowl * 0.52, -3.5, 2.2, hBowl * 1.04, 1.4, costilla);
      });
      /* 3 gradas escalonadas hacia la cancha */
      for (let t = 0; t < 3; t++) {
        const f = 0.22 + t * 0.30;
        const rx = rxIn + (rxOut - rxIn - 5) * f;
        const rz = rzIn + (rzOut - rzIn - 5) * f;
        const ht = 4.2 + t * 5.8;
        const segT = (Math.PI * 2 * Math.hypot(rx * sa, rz * ca)) / segs;
        m.en(ca * rx, yCampo, sa * rz, ry, 0, 0, 1, 1, 1, q => {
          q.caja(0, ht * 0.5, 0, segT * 1.12, ht, 9.5, bandas[(i + t) % bandas.length]);
        });
      }
      /* cubierta curva en voladizo sobre la tribuna occidental (costado oeste: cos(a) < -0.22) */
      if (ca < -0.22) {
        const rxC = rxOut - 10, rzC = rzOut - 10;
        const segC = (Math.PI * 2 * Math.hypot(rxC * sa, rzC * ca)) / segs;
        m.en(ca * rxC, yCampo + hBowl + 2.4, sa * rzC, ry, 0, 0, 1, 1, 1, q => {
          q.caja(0, 0, 4.5, segC * 1.14, 1.4, 24, techo);
          q.caja(0, -1.6, -5.5, 1.4, 3.8, 1.4, acero);
        });
      }
    }
    /* 4 torres luminarias monumentales en las esquinas diagonales */
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const tx = sx * rxOut * 0.78, tz = sz * rzOut * 0.78;
      m.cilindro(tx, yCampo, tz, 1.6, 38, 6, acero, 0, 1.0);
      m.en(tx - sx * 2.2, yCampo + 38.5, tz - sz * 2.2, Math.atan2(-tx, -tz), 0, 0, 1, 1, 1, q => {
        q.caja(0, 0, 0, 12.5, 5.2, 1.8, acero);
        q.caja(0, 0, 1.0, 11.4, 4.2, 0.35, '#fff5d6', 0.95);
      });
    }
    return m;
  },

  /* ---- Actos 2–3 · Pueblito Paisa en la cima del Cerro Nutibara (V53_97, sin marcas ajenas) ---- */
  pueblito_paisa(ancho = 32, fondo = 32, alto = 21) {
    const m = new Malla();
    const piedra = '#8c8478', plaza = '#d7c8ae', muro = '#c4b79e', cal = '#f8f4ea', teja = '#b84a2e', tejaOsc = '#943a22';
    const madera = '#5c3824', agua = '#2b9eb3', campana = '#d9a432', farol = '#ffe39e';
    const zocalos = ['#1e5aa8', '#c4452b', '#2a7b4f'];
    const yP = 2.4;
    /* cimentación profunda de muro en piedra (-10 m) para abrazar la cumbre inclinada del Cerro Nutibara */
    m.caja(0, -3.8, 0, ancho + 4, 12.4, fondo + 4, piedra);
    m.caja(0, yP + 0.15, 0, ancho + 2, 0.35, fondo + 2, plaza);
    /* murete perimetral colonial con 4 faroles de esquina */
    for (const sx of [-1, 1]) {
      m.caja(sx * (ancho * 0.5), yP + 0.75, 0, 0.9, 1.1, fondo, muro);
      for (const sz of [-1, 1]) {
        m.cilindro(sx * (ancho * 0.48), yP + 0.3, sz * (fondo * 0.48), 0.24, 3.2, 6, madera);
        m.caja(sx * (ancho * 0.48), yP + 3.65, sz * (fondo * 0.48), 0.65, 0.75, 0.65, farol, 0.65);
      }
    }
    /* fuente central colonial en piedra con espejo de agua turquesa */
    m.cilindro(0, yP + 0.2, 2.2, 3.6, 0.85, 8, muro);
    m.cilindro(0, yP + 0.95, 2.2, 3.1, 0.16, 8, agua, 0.22);
    m.cilindro(0, yP + 0.9, 2.2, 0.65, 2.0, 8, piedra);
    m.cilindro(0, yP + 2.7, 2.2, 1.45, 0.45, 8, muro);
    /* capilla antioqueña encalada en el costado norte (-Z) con campanario y techo a dos aguas en teja de barro */
    const zCap = -fondo * 0.28;
    m.caja(0, yP + 3.4, zCap, 8.6, 6.8, 12.4, cal);
    m.caja(0, yP + 0.65, zCap, 8.9, 1.3, 12.7, '#c4452b');
    /* techo en teja escalonada */
    for (let s = 0; s < 4; s++) {
      m.caja(0, yP + 7.1 + s * 0.65, zCap, 9.6 - s * 2.0, 0.7, 13.0 - s * 0.4, s % 2 ? tejaOsc : teja);
    }
    /* torre campanario blanca central con portada de madera, rosetón vertical, campana dorada y aguja en teja */
    const hTorre = Math.max(12.5, alto - yP - 5.5);
    const zTorre = zCap + 4.75;
    m.caja(0, yP + hTorre * 0.5, zTorre, 3.9, hTorre, 3.9, cal);
    m.caja(0, yP + 2.2, zTorre + 1.98, 2.1, 4.0, 0.3, madera);
    m.en(0, yP + 5.6, zTorre + 1.95, 0, Math.PI / 2, 0, 1, 1, 1, q => q.cilindro(0, 0, 0, 0.78, 0.24, 8, '#d4c3a3'));
    m.caja(0, yP + hTorre + 1.4, zTorre, 3.4, 2.8, 3.4, cal);
    m.caja(0, yP + hTorre + 1.35, zTorre, 2.0, 1.9, 3.6, '#262b30');
    m.caja(0, yP + hTorre + 1.35, zTorre, 3.6, 1.9, 2.0, '#262b30');
    m.cilindro(0, yP + hTorre + 0.95, zTorre, 0.55, 0.95, 7, campana, 0.32, 0.3);
    m.cilindro(0, yP + hTorre + 2.85, zTorre, 2.25, 2.4, 4, teja, 0, 0.15);
    m.caja(0, yP + hTorre + 5.85, zTorre, 0.28, 1.6, 0.28, cal, 0.25);
    m.caja(0, yP + hTorre + 6.1, zTorre, 1.05, 0.26, 0.26, cal, 0.25);
    /* casitas coloniales con zócalos y balcones de colores en los costados este y oeste */
    for (const sx of [-1, 1]) {
      for (let k = 0; k < 3; k++) {
        const zc = -fondo * 0.18 + k * 7.4;
        const colZ = zocalos[(k + (sx > 0 ? 1 : 0)) % zocalos.length];
        const xc = sx * (ancho * 0.34);
        m.caja(xc, yP + 2.6, zc, 6.2, 5.2, 6.6, cal);
        m.caja(xc, yP + 0.7, zc, 6.45, 1.4, 6.8, colZ);
        /* balcón de madera pintada hacia la plaza */
        const xBal = xc - sx * 3.35;
        m.caja(xBal, yP + 3.2, zc, 1.0, 1.1, 4.4, colZ);
        m.caja(xBal, yP + 1.4, zc, 0.28, 2.4, 1.6, madera);
        /* techo en teja de barro */
        m.caja(xc, yP + 5.55, zc, 7.2, 0.75, 7.1, teja);
        m.caja(xc, yP + 6.2, zc, 4.8, 0.7, 6.9, tejaOsc);
      }
    }
    return m;
  },

  /* ---- Actos 2–3 · Terminal Art-Deco del Aeropuerto Olaya Herrera (V49_90, sin marcas ajenas) ---- */
  terminal_olaya_artdeco(ancho = 176, fondo = 42, alto = 28) {
    const m = new Malla();
    const zocalo = '#8f959c', marfil = '#f4efe3', crema = '#e6decb', cornisa = '#d4cab4';
    const vidrio = '#1e5f70', vidrioTorre = '#1d7874', metal = '#3a424a', luz = '#ffe9b8', baliza = '#e63946';
    const y0 = 0.8;
    /* plataforma de cimentación profunda (-6 m) alineada con la pista del Olaya Herrera */
    m.caja(0, -2.6, 0, ancho + 6, 6.8, fondo + 6, zocalo);
    /* cuerpo central Art-Deco de doble altura con cornisas horizontales y ventanal corrido */
    const wCen = Math.min(58, ancho * 0.34), dCen = fondo * 0.82, hCen = 13.2;
    m.caja(0, y0 + hCen * 0.5, 0, wCen, hCen, dCen, marfil);
    m.caja(0, y0 + hCen + 0.45, 0, wCen + 2.4, 0.9, dCen + 2.4, cornisa);
    m.caja(0, y0 + hCen * 0.52, -dCen * 0.5 - 0.18, wCen * 0.82, 5.4, 0.45, vidrio, 0.24);
    m.caja(0, y0 + hCen * 0.52, dCen * 0.5 + 0.18, wCen * 0.82, 5.4, 0.45, vidrio, 0.24);
    m.caja(0, y0 + 2.2, -dCen * 0.5 - 0.25, wCen * 0.72, 2.8, 0.4, luz, 0.32);
    /* pilastras verticales Art-Deco en el pabellón central */
    for (let i = -3; i <= 3; i++) {
      const px = i * (wCen * 0.12);
      m.caja(px, y0 + hCen * 0.52, -dCen * 0.5 - 0.42, 1.3, hCen * 0.92, 0.75, crema);
      m.caja(px, y0 + hCen * 0.52, dCen * 0.5 + 0.42, 1.3, hCen * 0.92, 0.75, crema);
    }
    /* alas horizontales aerodinámicas (oriente y occidente) con marquesinas curvas y puertas de abordaje */
    const wAla = (ancho - wCen) * 0.5 + 2, dAla = fondo * 0.60, hAla = 8.8;
    for (const sx of [-1, 1]) {
      const xa = sx * (wCen * 0.5 + wAla * 0.5 - 1);
      m.caja(xa, y0 + hAla * 0.5, 0, wAla, hAla, dAla, marfil);
      m.caja(xa, y0 + hAla + 0.35, 0, wAla + 2.0, 0.75, dAla + 2.4, cornisa);
      /* marquesina aerodinámica de plataforma y franja de ventanales */
      m.caja(xa, y0 + 4.4, -dAla * 0.5 - 1.8, wAla * 0.94, 0.55, 3.8, crema);
      m.caja(xa, y0 + 6.3, -dAla * 0.5 - 0.15, wAla * 0.88, 2.3, 0.38, vidrio, 0.22);
      m.caja(xa, y0 + 6.3, dAla * 0.5 + 0.15, wAla * 0.88, 2.3, 0.38, vidrio, 0.22);
      /* remate semicircular Art-Deco en los extremos del terminal */
      m.cilindro(sx * (ancho * 0.5 - 3.5), y0, 0, dAla * 0.48, hAla + 0.6, 10, crema);
    }
    /* torre de control octogonal Art-Deco central con cabina acristalada verde y domo radar */
    const yTorre = y0 + hCen + 0.8;
    const hFuste = Math.max(8.5, alto - yTorre - 5.5);
    m.cilindro(0, yTorre, 0, 5.4, hFuste, 8, marfil, 0, 4.6);
    m.cilindro(0, yTorre + hFuste - 0.3, 0, 6.8, 0.85, 8, cornisa);
    m.cilindro(0, yTorre + hFuste + 0.5, 0, 5.8, 3.4, 8, vidrioTorre, 0.34, 6.3);
    m.cilindro(0, yTorre + hFuste + 3.9, 0, 6.9, 0.75, 8, marfil);
    m.domo(0, yTorre + hFuste + 4.65, 0, 2.4, 8, 2, '#faf8f5');
    m.cilindro(0, yTorre + hFuste + 6.8, 0, 0.22, 2.6, 6, metal);
    m.ico(0, yTorre + hFuste + 9.5, 0, 0.55, baliza, 0.95);
    /* manga de viento aeronáutica naranja y blanca en el extremo de plataforma */
    const xM = -ancho * 0.46, zM = -fondo * 0.42;
    m.cilindro(xM, y0, zM, 0.22, 7.6, 6, metal);
    for (let s = 0; s < 4; s++) {
      m.caja(xM + 0.9 + s * 0.85, y0 + 7.2 - s * 0.12, zM, 0.82, 0.72 - s * 0.08, 0.72 - s * 0.08, s % 2 ? '#faf8f5' : '#e76f51', 0.25);
    }
    return m;
  },

  /* ---- Ronda 6-dic (fidelidad del valle · § 5): mirador de cerros tutelares, campus universitario,
     coliseo deportivo y estación detallada con andén largo, bóveda curva y escaleras. Sin marcas ni logos. ---- */
  mirador_cerro(ancho = 18, fondo = 18) {
    const m = new Malla();
    const piedra = '#8f887d', piso = '#cfc5b4', concreto = '#b6b0a6';
    const acero = '#2f3740', madera = '#7c5132', maderaOsc = '#5c3a22';
    const acento = '#2a9d8f', bronce = '#d9a432', luz = '#ffe4a8';
    const r = Math.min(ancho, fondo) * 0.44;
    /* terraza octagonal en piedra escalonada y balcón en voladizo hacia −Z (vista al valle) */
    m.cilindro(0, 0, 0, r + 0.9, 0.35, 8, piedra);
    m.cilindro(0, 0.35, 0, r, 0.35, 8, piso);
    const zBal = -r - 1.3;
    m.caja(0, 0.52, zBal, ancho * 0.56, 0.36, 3.2, piso);
    /* ménsulas inclinadas de apoyo del balcón (ancladas sobre y = 0) */
    for (const sx of [-1, 1]) {
      m.barra(sx * (ancho * 0.21), 0.22, -r + 0.3, 0.52, zBal - 1.2, 0.42, concreto);
    }
    /* baranda perimetral panorámica de acero oscuro con pasamanos continuo de madera */
    const nArc = 7, ptsArc = [];
    for (let i = 0; i <= nArc; i++) {
      const ang = -Math.PI * 0.92 + (i / nArc) * (Math.PI * 0.84);
      const px = Math.cos(ang) * (r - 0.35), pz = Math.sin(ang) * (r - 0.35);
      ptsArc.push([px, pz]);
      m.caja(px, 1.2, pz, 0.14, 1.0, 0.14, acero);
    }
    for (let i = 0; i < ptsArc.length - 1; i++) {
      const [x0, z0] = ptsArc[i], [x1, z1] = ptsArc[i + 1];
      const dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz), ry = Math.atan2(dx, dz);
      m.en((x0 + x1) * 0.5, 1.72, (z0 + z1) * 0.5, ry, 0, 0, 1, 1, 1, q => {
        q.caja(0, 0, 0, 0.16, 0.12, L + 0.12, madera);
        q.caja(0, -0.48, 0, 0.08, 0.08, L + 0.08, acero);
      });
    }
    const wBal = ancho * 0.54;
    for (const bx of [-wBal * 0.48, -wBal * 0.16, wBal * 0.16, wBal * 0.48]) {
      m.caja(bx, 1.2, zBal - 1.45, 0.14, 1.0, 0.14, acero);
    }
    m.caja(0, 1.72, zBal - 1.45, wBal, 0.14, 0.18, madera);
    m.caja(0, 1.22, zBal - 1.45, wBal, 0.08, 0.10, acero);
    for (const sx of [-1, 1]) {
      m.caja(sx * (wBal * 0.5), 1.72, zBal + 0.05, 0.18, 0.14, 3.1, madera);
      m.caja(sx * (wBal * 0.5), 1.22, zBal + 0.05, 0.10, 0.08, 3.1, acero);
    }
    /* mesa panorámica inclinada con rosa de los vientos y dos binoculares de mirador */
    m.caja(0, 1.05, zBal - 0.9, 0.26, 0.72, 0.26, acero);
    m.en(0, 1.48, zBal - 0.95, 0, -0.35, 0, 1, 1, 1, q => {
      q.caja(0, 0, 0, 1.9, 0.10, 0.95, concreto);
      q.caja(0, 0.06, 0, 1.65, 0.04, 0.72, acento, 0.22);
      q.cilindro(0, 0.08, 0, 0.22, 0.04, 8, bronce, 0.35);
    });
    for (const sx of [-1, 1]) {
      const vx = sx * (wBal * 0.34);
      m.cilindro(vx, 0.7, zBal - 0.85, 0.10, 1.05, 6, acero);
      m.en(vx, 1.82, zBal - 0.92, 0, Math.PI / 2, 0, 1, 1, 1, q => {
        q.cilindro(-0.12, -0.25, 0, 0.11, 0.52, 6, bronce);
        q.cilindro(0.12, -0.25, 0, 0.11, 0.52, 6, bronce);
      });
    }
    /* pérgola sombreada de madera y acero en la mitad trasera (+Z) con 2 bancas y 2 faroles */
    const zPer = r * 0.32, wPer = ancho * 0.58, dPer = fondo * 0.30, hPer = 3.7;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      m.caja(sx * (wPer * 0.45), 0.7 + hPer * 0.5, zPer + sz * (dPer * 0.42), 0.28, hPer, 0.28, acero);
    }
    for (const sz of [-1, 1]) {
      m.caja(0, 0.7 + hPer + 0.12, zPer + sz * (dPer * 0.42), wPer + 0.6, 0.24, 0.26, acero);
    }
    for (let k = -4; k <= 4; k++) {
      m.caja(k * (wPer / 8.5), 0.7 + hPer + 0.32, zPer, 0.22, 0.16, dPer + 0.9, k % 2 ? madera : maderaOsc);
    }
    /* 2 bancas orientadas hacia el valle y 2 luminarias cálidas de sendero */
    for (const sx of [-1, 1]) {
      const bx = sx * (wPer * 0.24);
      m.caja(bx, 1.15, zPer, 2.4, 0.14, 0.65, madera);
      m.caja(bx, 1.55, zPer + 0.28, 2.4, 0.45, 0.12, maderaOsc);
      m.caja(bx - 0.9, 0.92, zPer, 0.16, 0.45, 0.55, acero);
      m.caja(bx + 0.9, 0.92, zPer, 0.16, 0.45, 0.55, acero);
      const lx = sx * (r * 0.78), lz = 0.2;
      m.cilindro(lx, 0.7, lz, 0.11, 2.6, 6, acero);
      m.caja(lx, 3.45, lz, 0.42, 0.38, 0.42, luz, 0.72);
    }
    return m;
  },

  campus_universidad(ancho = 48, fondo = 32) {
    const m = new Malla();
    const ladrillo = '#b0543a', ladrilloOsc = '#8f402b', concreto = '#d8d3c8', zocalo = '#aba59a';
    const vidrio = '#2d6878', sombra = '#3e464e', verde = '#3f8a4f', acento = '#2a9d8f', claro = '#eef2f3';
    /* plazoleta elevada de acceso y escalinata frontal hacia −Z */
    m.caja(0, 0.3, 0, ancho + 2, 0.6, fondo + 2, zocalo);
    m.caja(0, 0.2, -fondo * 0.5 - 2.0, ancho * 0.38, 0.4, 2.4, concreto);
    /* dos alas académicas laterales en ladrillo a la vista y bandas horizontales de concreto */
    const wAla = ancho * 0.31, dAla = fondo * 0.86, hAla = 10.2;
    for (const sx of [-1, 1]) {
      const xa = sx * (ancho * 0.5 - wAla * 0.5);
      m.caja(xa, 0.6 + hAla * 0.5, 0.8, wAla, hAla, dAla, ladrillo);
      /* bandas de losa de concreto visto entre pisos y cornisa */
      for (const yl of [3.9, 7.2, 10.7]) {
        m.caja(xa, yl, 0.8, wAla + 0.7, 0.55, dAla + 0.7, concreto);
      }
      /* ventanales corridos protegidos del sol en fachada frontal y lateral */
      for (const yv of [2.3, 5.6, 8.9]) {
        m.caja(xa, yv, 0.8 - dAla * 0.5 - 0.12, wAla * 0.78, 1.9, 0.28, vidrio, 0.24);
        m.caja(xa, yv, 0.8 + dAla * 0.5 + 0.12, wAla * 0.78, 1.9, 0.28, vidrio, 0.20);
      }
      /* lucernario inclinado en la cubierta de cada bloque */
      m.caja(xa, hAla + 1.5, 0.8, wAla * 0.62, 1.4, dAla * 0.52, ladrilloOsc);
      m.caja(xa, hAla + 1.6, 0.8 - dAla * 0.26 - 0.1, wAla * 0.56, 1.0, 0.22, claro, 0.35);
    }
    /* puente académico / biblioteca central sobre pórtico sombreado de doble altura */
    const wCen = ancho - wAla * 2 + 1.4, dCen = fondo * 0.54;
    m.caja(0, 8.2, 2.2, wCen, 5.4, dCen, concreto);
    m.caja(0, 8.2, 2.2 - dCen * 0.5 - 0.15, wCen * 0.86, 3.2, 0.32, vidrio, 0.32);
    m.caja(0, 8.2, 2.2 + dCen * 0.5 + 0.15, wCen * 0.86, 3.2, 0.32, vidrio, 0.25);
    m.caja(0, 11.15, 2.2, wCen + 0.9, 0.55, dCen + 0.9, sombra);
    /* cubierta con 3 claraboyas en diente de sierra sobre el puente central */
    for (let k = -1; k <= 1; k++) {
      const zc = 2.2 + k * (dCen * 0.27);
      m.caja(0, 12.1, zc, wCen * 0.72, 1.5, dCen * 0.18, claro, 0.28);
      m.caja(0, 12.95, zc, wCen * 0.76, 0.25, dCen * 0.22, concreto);
    }
    /* columnata rítmica bajo el puente central */
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      m.cilindro(sx * (wCen * 0.32), 0.6, 2.2 + sz * (dCen * 0.38), 0.45, 5.0, 8, concreto);
    }
    /* patio delantero sombreado: jardineras tropicales, arco escultórico geométrico (sin logos) y biciestación */
    for (const sx of [-1, 1]) {
      const jx = sx * (wCen * 0.28), jz = -fondo * 0.30;
      m.caja(jx, 0.95, jz, 3.8, 0.7, 3.2, ladrilloOsc);
      m.ico(jx, 2.2, jz, 1.35, verde, 0, 0.82);
    }
    /* pérgola / pórtico ligero de entrada */
    m.caja(0, 3.6, -fondo * 0.36, wCen * 0.42, 0.32, 2.2, acento, 0.25);
    for (const sx of [-1, 1]) m.caja(sx * (wCen * 0.18), 2.1, -fondo * 0.36, 0.34, 3.0, 0.34, sombra);
    /* 6 módulos de cicloparqueadero público frente al acceso */
    for (let i = 0; i < 6; i++) {
      const rx = -5.0 + i * 2.0, rz = -fondo * 0.46;
      m.caja(rx, 0.95, rz, 0.12, 0.72, 0.95, sombra);
    }
    return m;
  },

  coliseo_deportivo(ancho = 64, fondo = 48) {
    const m = new Malla();
    const zocalo = '#a8aeb4', concreto = '#cfd5da', costilla = '#8f9ba4';
    const techo = '#e8edf0', techoInt = '#c2ccd4', vidrio = '#285e70';
    const foco = '#ffe2a6', acento = '#1e8a7e', acero = '#374048';
    /* plataforma base y escalinatas amplias de acceso en los frentes −Z y +Z */
    m.caja(0, 0.5, 0, ancho + 2.4, 1.0, fondo + 2.4, zocalo);
    for (const sz of [-1, 1]) {
      m.caja(0, 0.3, sz * (fondo * 0.5 + 2.6), ancho * 0.42, 0.6, 3.0, concreto);
    }
    /* núcleo perimetral acristalado retranqueado con vestíbulo cálido en planta baja */
    const wIn = ancho * 0.86, dIn = fondo * 0.84, hMuro = 10.6;
    m.caja(0, 1.0 + hMuro * 0.5, 0, wIn, hMuro, dIn, vidrio, 0.26);
    m.caja(0, 2.5, 0, wIn + 0.35, 2.6, dIn + 0.35, foco, 0.34);
    m.caja(0, 1.0 + hMuro - 0.55, 0, wIn + 1.2, 1.1, dIn + 1.2, concreto);
    /* contrafuertes estructurales inclinados alrededor del perímetro (ritmo de unidad deportiva) */
    const nLat = 7;
    for (let i = 0; i < nLat; i++) {
      const px = -ancho * 0.42 + (i / (nLat - 1)) * (ancho * 0.84);
      for (const sz of [-1, 1]) {
        m.barra(px, 1.0, sz * (fondo * 0.49), 1.0 + hMuro + 0.6, sz * (fondo * 0.43), 0.95, concreto);
      }
    }
    const nExt = 5;
    for (let i = 0; i < nExt; i++) {
      const pz = -fondo * 0.34 + (i / (nExt - 1)) * (fondo * 0.68);
      for (const sx of [-1, 1]) {
        m.en(sx * (ancho * 0.46), 1.0 + hMuro * 0.5, pz, 0, 0, sx * 0.12, 1, 1, 1, q => {
          q.caja(0, 0, 0, 0.95, hMuro + 1.1, 0.95, concreto);
        });
      }
    }
    /* cubierta escultórica en bóveda parabólica (cara exterior con normal hacia +Y y cara interior hacia −Y) */
    const N = 10, a2 = ancho * 0.52, l2 = fondo * 0.52, yAlero = 1.0 + hMuro + 0.2, flecha = 7.2;
    const zSegs = [-l2, -l2 * 0.5, 0, l2 * 0.5, l2];
    const yTecho = (u, z) => {
      const elevSilla = 1.1 * (z / l2) * (z / l2);
      return yAlero + flecha * (1 - u * u) + elevSilla;
    };
    for (let j = 0; j < zSegs.length - 1; j++) {
      const z0 = zSegs[j], z1 = zSegs[j + 1];
      for (let i = 0; i < N; i++) {
        const u0 = -1 + (2 * i) / N, u1 = -1 + (2 * (i + 1)) / N;
        const x0 = u0 * a2, x1 = u1 * a2;
        const y00 = yTecho(u0, z0), y10 = yTecho(u1, z0), y11 = yTecho(u1, z1), y01 = yTecho(u0, z1);
        m.quad([x0, y01, z1], [x1, y11, z1], [x1, y10, z0], [x0, y00, z0], techo);
        m.quad([x0, y00 - 0.35, z0], [x1, y10 - 0.35, z0], [x1, y11 - 0.35, z1], [x0, y01 - 0.35, z1], techoInt);
      }
    }
    /* costillas estructurales arqueadas tangentes a la bóveda (incluidos los remates de fachada −l2 y +l2) */
    for (const zc of zSegs) {
      for (let i = 0; i < N; i++) {
        const u0 = -1 + (2 * i) / N, u1 = -1 + (2 * (i + 1)) / N;
        const x0 = u0 * a2, x1 = u1 * a2, y0 = yTecho(u0, zc), y1 = yTecho(u1, zc);
        const segL = Math.hypot(x1 - x0, y1 - y0), ang = Math.atan2(y1 - y0, x1 - x0);
        m.en((x0 + x1) * 0.5, (y0 + y1) * 0.5 + 0.14, zc, 0, 0, ang, 1, 1, 1, q => {
          q.caja(0, 0, 0, segL + 0.25, 0.58, 0.82, costilla);
        });
      }
    }
    m.caja(0, yAlero + flecha + 0.85, 0, 2.4, 0.9, fondo * 0.84, acento, 0.32);
    /* 4 mástiles arquitectónicos de esquina para silueta nocturna */
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const mx = sx * (ancho * 0.47), mz = sz * (fondo * 0.47);
      m.cilindro(mx, 1.0, mz, 0.42, hMuro + 4.8, 6, acero);
      m.caja(mx, hMuro + 5.9, mz, 1.8, 0.65, 0.8, foco, 0.85);
    }
    return m;
  },

  estacion_metro_arco(ancho = 24, fondo = 76) {
    const m = new Malla();
    const concreto = '#b6bcc2', concretoOsc = '#8f969e', acero = '#38434d';
    const acento = '#1f9d8f', techo = '#e8eef0', techoInt = '#c2ccd2';
    const vidrio = '#79c2ce', tactil = '#f2c94c', luz = '#fff0c4';
    /* 5 pares de pilas de concreto a lo largo del andén (paso libre inferior para calle/viaducto) */
    const zPilas = [-fondo * 0.40, -fondo * 0.20, 0, fondo * 0.20, fondo * 0.40];
    for (const zp of zPilas) {
      for (const sx of [-1, 1]) {
        m.caja(sx * (ancho * 0.34), 3.7, zp, 2.0, 7.4, 2.4, concreto);
      }
      /* viga cabezal transversal bajo el tablero del andén */
      m.caja(0, 6.8, zp, ancho * 0.88, 1.1, 1.8, concretoOsc);
    }
    /* plataforma principal larga (y = 7,4 m), franja de identidad y bordes táctiles amarillos */
    m.caja(0, 7.55, 0, ancho, 0.9, fondo, concreto);
    m.caja(0, 8.15, 0, ancho + 0.5, 0.55, fondo + 0.4, acento, 0.35);
    /* andenes laterales elevados con franja amarilla de seguridad frente a la doble vía central */
    const wAnden = ancho * 0.27, xAnden = ancho * 0.5 - wAnden * 0.5;
    for (const sx of [-1, 1]) {
      m.caja(sx * xAnden, 8.35, 0, wAnden, 0.65, fondo - 1.0, '#d8dde0');
      m.caja(sx * (xAnden - wAnden * 0.5 + 0.35), 8.70, 0, 0.55, 0.08, fondo - 2.0, tactil, 0.28);
      /* antepechos acristalados de protección climática a lo largo del andén */
      m.caja(sx * (ancho * 0.5 - 0.35), 10.4, 0, 0.28, 3.2, fondo - 2.4, vidrio, 0.42);
    }
    /* rieles de la doble vía central */
    for (const rx of [-2.4, 2.4]) {
      m.caja(rx - 0.65, 8.08, 0, 0.14, 0.16, fondo + 1.0, acero);
      m.caja(rx + 0.65, 8.08, 0, 0.14, 0.16, fondo + 1.0, acero);
    }
    /* cubierta curva abovedada continua (cara exterior normal +Y, cara interior normal −Y) */
    const N = 10, R0 = 12.1, flecha = 4.1, a2 = (ancho + 1.8) * 0.5, l2 = (fondo + 1.8) * 0.5;
    for (let i = 0; i < N; i++) {
      const u0 = -1 + (2 * i) / N, u1 = -1 + (2 * (i + 1)) / N;
      const x0 = u0 * a2, x1 = u1 * a2;
      const y0 = R0 + flecha * (1 - u0 * u0), y1 = R0 + flecha * (1 - u1 * u1);
      m.quad([x0, y0, l2], [x1, y1, l2], [x1, y1, -l2], [x0, y0, -l2], techo);
      m.quad([x0, y0 - 0.24, -l2], [x1, y1 - 0.24, -l2], [x1, y1 - 0.24, l2], [x0, y0 - 0.24, l2], techoInt);
    }
    /* 5 costillas estructurales arqueadas tangentes a la cubierta + luminarias bajo la bóveda */
    for (const zp of zPilas) {
      for (let i = 0; i < N; i++) {
        const u0 = -1 + (2 * i) / N, u1 = -1 + (2 * (i + 1)) / N;
        const x0 = u0 * a2, x1 = u1 * a2;
        const y0 = R0 + flecha * (1 - u0 * u0), y1 = R0 + flecha * (1 - u1 * u1);
        const segL = Math.hypot(x1 - x0, y1 - y0), ang = Math.atan2(y1 - y0, x1 - x0);
        m.en((x0 + x1) * 0.5, (y0 + y1) * 0.5 + 0.10, zp, 0, 0, ang, 1, 1, 1, q => {
          q.caja(0, 0, 0, segL + 0.16, 0.42, 0.55, acero);
        });
      }
      m.caja(0, R0 + flecha - 0.45, zp, ancho * 0.45, 0.18, 0.45, luz, 0.78);
    }
    m.caja(0, R0 + flecha + 0.36, 0, 1.35, 0.36, fondo + 0.8, acento, 0.38);
    /* mezanine central (y = 4,1 m) y dos módulos de escaleras laterales cubiertas hasta nivel de calle (y = 0) */
    const wMez = ancho + 5.6, dMez = 11.0;
    m.caja(0, 4.1, 0, wMez, 0.75, dMez, concretoOsc);
    m.caja(0, 5.2, 0, wMez + 0.2, 1.4, dMez + 0.2, vidrio, 0.30);
    for (const sx of [-1, 1]) {
      const xEsc = sx * (ancho * 0.5 + 3.2);
      /* descanso superior conectado al mezanine y columnas de soporte */
      m.caja(xEsc, 4.1, 0, 3.6, 0.65, 5.2, concreto);
      m.caja(xEsc, 2.0, 0, 0.7, 4.0, 0.7, concretoOsc);
      /* dos tramos de escalera escalonada bajando hacia −Z y +Z hasta y = 0 */
      for (const sz of [-1, 1]) {
        const pasos = 7;
        for (let k = 0; k < pasos; k++) {
          const frac = (k + 0.5) / pasos;
          const yPaso = (1 - frac) * 3.8 + 0.18;
          const zPaso = sz * (2.6 + frac * 7.8);
          m.caja(xEsc, yPaso, zPaso, 2.8, 0.36, 1.25, concreto);
        }
        /* vigas laterales inclinadas (zancas) y pasamanos desde descanso hasta el piso */
        for (const dx of [-1.45, 1.45]) {
          m.barra(xEsc + dx, 4.1, sz * 2.5, 0.15, sz * 10.6, 0.24, acero);
          m.barra(xEsc + dx, 5.1, sz * 2.5, 1.15, sz * 10.6, 0.14, acento);
        }
        /* marquesina ligera en el acceso peatonal a nivel de calle */
        m.caja(xEsc, 3.1, sz * 11.4, 3.4, 0.24, 2.4, acento, 0.30);
        m.caja(xEsc - 1.4, 1.55, sz * 12.2, 0.22, 3.1, 0.22, acero);
        m.caja(xEsc + 1.4, 1.55, sz * 12.2, 0.22, 3.1, 0.22, acero);
      }
    }
    return m;
  },

  /* ---- Los emblemáticos del centro y de las laderas (9‑dic, pedido del autor: «sigue también con las arquitecturas más
     emblemáticas de la Ciudad»). Sin marcas ni letreros: la silueta es lo que se reconoce desde el aire y desde la calle ---- */
  /* la plaza de las luces: un bosque de postes blancos de luz, de unos 24 m, en rejilla, cada uno con su luz arriba. Sin losa: la
     plaza es el suelo del valle, que aquí baja unos 7 m, y cada poste arranca 8 m bajo la base para no quedar en el aire */
  parque_luces(ancho = 64, fondo = 50) {
    const m = new Malla(), poste = '#f1f3f5', luz = '#fff1c2', guadua = '#5f9b4c', paso = 6.2;
    const nx = Math.max(2, Math.floor(ancho / paso)), nz = Math.max(2, Math.floor(fondo / paso));
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const x = (i - (nx - 1) / 2) * paso, z = (j - (nz - 1) / 2) * paso, h = 22 + ((i * 7 + j * 13) % 5) * 0.3;
      m.cilindro(x, -8, z, 0.32, h + 8, 5, poste, 0.22, 0.2, false);
      m.caja(x, h + 0.25, z, 0.7, 0.5, 0.7, luz, 0.9);
    }
    /* el bosquecito de guadua del costado norte */
    for (let k = 0; k < 8; k++) m.cilindro((k - 3.5) * ancho / 8.5, -2, fondo / 2 + 2.4, 1.1, 9 + (k % 3), 5, guadua, 0, 0.45);
    return m;
  },
  /* la biblioteca de la plaza de las luces: la pirámide invertida forrada de lámina oxidada (acero corten), con sus bandas, la
     cubierta con claraboyas y el vestíbulo de vidrio abajo */
  biblioteca_piramide(ancho = 40, fondo = 40) {
    const m = new Malla(), corten = '#b85a2b', cortenOsc = '#7e3a1c', vidrio = '#8ec3d4', techo = '#5b5f63', H = 26, y0 = 4.4;
    const s = Math.min(ancho, fondo), R2 = s / 2 * Math.SQRT2, R1 = R2 * 0.42, r = y => R1 + (R2 - R1) * y / H;
    m.caja(0, y0 / 2, 0, s * 0.5, y0, s * 0.5, vidrio, 0.35);
    m.en(0, 0, 0, Math.PI / 4, 0, 0, 1, 1, 1, q => {
      q.cilindro(0, y0, 0, r(y0), H - y0, 4, corten, 0, R2);
      for (const y of [9, 14, 19, 23.5]) q.cilindro(0, y, 0, r(y) + 0.14, 0.45, 4, cortenOsc, 0, r(y + 0.45) + 0.14, false);
      q.cilindro(0, H, 0, R2 * 0.97, 0.6, 4, techo, 0, R2 * 0.95);
    });
    for (const [x, z] of [[-6, -6], [6, -6], [-6, 6], [6, 6]]) m.caja(x, H + 0.85, z, 5, 0.5, 5, '#cfe8f2', 0.55);
    m.caja(0, 0.15, 0, s, 0.3, s, '#cfc8bb');   // la plazoleta de la biblioteca
    return m;
  },
  /* el monumento de la plazoleta del centro administrativo: un remolino de concreto y bronce de unos 38 m que sube torciéndose
     desde un espejo de agua, con sus figuras de bronce alrededor */
  monumento_raza(ancho = 18, fondo = 18) {
    const m = new Malla(), agua = '#3f8fb5', piedra = '#b9b2a4', bronce = '#8b6a3e', bronceClaro = '#b08a52';
    m.caja(0, 0.4, 0, ancho, 0.8, fondo, piedra);
    m.caja(0, 0.86, 0, ancho - 1.6, 0.12, fondo - 1.6, agua, 0.25);
    for (let i = 0; i < 14; i++) {
      const t = i / 13, a = t * Math.PI * 0.95, w = 3.6 - t * 1.7;
      m.en(-ancho * 0.2 + Math.sin(a) * ancho * 0.26, 2.2 + t * 33, Math.cos(a) * fondo * 0.1, t * 1.9, 0, -0.35 + Math.sin(a) * 0.5, 1, 1, 1,
        q => q.caja(0, 0, 0, w, 3.6, w * 0.8, i % 3 ? piedra : bronce));
    }
    for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; m.ico(Math.cos(a) * ancho * 0.24, 2.4, Math.sin(a) * fondo * 0.24, 1.25, k % 2 ? bronce : bronceClaro, 0, 1.5); }
    return m;
  },
  /* el planetario del corredor norte: la gran cúpula blanca sobre su tambor y el edificio de acceso, vidriado hacia el parque */
  planetario(ancho = 28, fondo = 58) {
    const m = new Malla(), blanco = '#eef1f3', tambor = '#c7ccd2', anexo = '#e3ddd0', vidrio = '#93cbe0', gris = '#9aa3ab';
    const R = Math.min(ancho * 0.5, fondo * 0.3) - 0.5, zc = fondo / 2 - R - 1, dA = Math.max(6, fondo - 2 * R - 2);
    m.cilindro(0, 0, zc, R + 0.6, 7, 20, tambor);
    m.domo(0, 7, zc, R, 20, 6, blanco);
    m.cilindro(0, 6.6 + R, zc, 1.4, 1.6, 8, gris);
    /* el edificio de acceso, bajo, con su franja de vidrio corrida al frente y a los lados, y la cubierta gris */
    m.caja(0, 3, -fondo / 2 + dA / 2, ancho - 2, 6, dA, anexo);
    m.caja(0, 6.25, -fondo / 2 + dA / 2, ancho - 1.2, 0.5, dA + 0.6, gris);
    m.caja(0, 3.3, -fondo / 2 + 0.95, ancho - 4, 2.6, 0.2, vidrio, 0.5);
    for (const sx of [-1, 1]) m.caja(sx * (ancho / 2 - 0.95), 3.3, -fondo / 2 + dA / 2, 0.2, 2.6, dA - 2, vidrio, 0.5);
    return m;
  },
  /* la biblioteca de la ladera nororiental: tres rocas oscuras y angulosas al borde de la montaña, mirando al valle (el frente),
     sobre su plataforma; arrancan 4 m bajo la base, metidas en la ladera, y las cruzan ranuras de luz */
  biblioteca_espana(ancho = 46, fondo = 30) {
    const m = new Malla(), roca = '#2c2f34', rocaClara = '#41454c', plataforma = '#9d978a', ranura = '#f3d79a';
    m.caja(0, 0.5, fondo * 0.18, ancho, 1, fondo * 0.64, plataforma);
    for (const [x, z, w, h, d, ry, rz] of [[-ancho * 0.31, -fondo * 0.05, ancho * 0.3, 17, fondo * 0.62, 0.18, 0.07], [0, -fondo * 0.12, ancho * 0.34, 20, fondo * 0.7, -0.12, -0.06], [ancho * 0.31, -fondo * 0.02, ancho * 0.28, 15, fondo * 0.58, 0.1, 0.05]]) {
      m.en(x, -4, z, ry, -0.08, rz, 1, 1, 1, q => {
        q.caja(0, h / 2, 0, w, h, d, roca);
        q.caja(0, h + 0.3, 0, w * 0.92, 0.6, d * 0.9, rocaClara);
        for (const y of [h * 0.38, h * 0.64]) q.caja(0, y, -d / 2 - 0.06, w * 0.7, 0.5, 0.12, ranura, 0.7);
      });
    }
    return m;
  },
  /* el gran teatro del centro: el volumen de ladrillo, la sala con su cubierta en rampa que sube hasta la torre del escenario
     (atrás) y el vestíbulo vidriado con su marquesina al frente */
  teatro_metropolitano(ancho = 60, fondo = 80) {
    const m = new Malla(), ladrillo = '#a4532f', ladrilloOsc = '#82401f', concreto = '#c9c2b4', vidrio = '#8fc4d8';
    const dT = fondo * 0.26, zT = fondo / 2 - dT / 2, L = fondo * 0.6, zc = zT - dT / 2 - L / 2;
    m.caja(0, 7, 3, ancho, 14, fondo - 6, ladrillo);
    for (const y of [4.6, 9.4]) m.caja(0, y, -fondo / 2 + 5.94, ancho - 2, 0.5, 0.12, ladrilloOsc);
    m.en(0, 14, zc, Math.PI, 0, 0, 1, 1, 1, q => q.cuna(0, L / 2, ancho * 0.86, L, 9, ladrilloOsc));
    m.caja(0, 16.5, zT, ancho * 0.6, 33, dT, ladrillo);
    m.caja(0, 33.3, zT, ancho * 0.62, 0.6, dT + 0.4, ladrilloOsc);
    m.caja(0, 3.4, -fondo / 2 + 3, ancho * 0.7, 6.8, 5.6, vidrio, 0.4);
    m.caja(0, 7.1, -fondo / 2 + 2.8, ancho * 0.8, 0.6, 6.2, concreto);
    m.caja(0, 0.25, -fondo / 2 + 0.6, ancho * 0.8, 0.5, 1.2, concreto);
    return m;
  }
};
