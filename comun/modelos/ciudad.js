/* Run City · lo que llena la ciudad: vegetación, mobiliario, obstáculos, casas, tiendas, gente y animales de Orbe.
   Las mismas formas de Run Scooter (RunRunZero/src/models.js y models2.js), rehechas sobre el constructor nuevo.
   - P(i, s) es un color de la paleta del barrio (como el «modo paleta» de Run Scooter): el mismo árbol cambia de color por barrio.
   - Lo que en Run Scooter llevaba letras (vallas, avisos, letreros) aquí lleva bloques de color sin texto ni marcas.
   - Todo en metros (Run Scooter ya usaba unidades de un metro para la ciudad), el frente hacia −Z y el suelo en y = 0. */
import { Malla, P, azar } from './malla.js';
import { C } from './vehiculos.js';

const { DK, GR, WH } = C;
const WOOD = '#a0703c', WOOD2 = '#7a5230';
/* un aviso sin letras: marco y bloques de color (iconografía de revista) */
function aviso(m, x0, y0, x1, y1, z, fondo, tinta, e = 0.6) {
  m.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], fondo, e);
  const w = x1 - x0, h = y1 - y0;
  m.quad([x0 + w * 0.08, y0 + h * 0.58, z - 0.005], [x0 + w * 0.62, y0 + h * 0.58, z - 0.005], [x0 + w * 0.62, y0 + h * 0.82, z - 0.005], [x0 + w * 0.08, y0 + h * 0.82, z - 0.005], tinta, e);
  m.quad([x0 + w * 0.08, y0 + h * 0.22, z - 0.005], [x0 + w * 0.45, y0 + h * 0.22, z - 0.005], [x0 + w * 0.45, y0 + h * 0.36, z - 0.005], [x0 + w * 0.08, y0 + h * 0.36, z - 0.005], tinta, e);
  m.quad([x0 + w * 0.7, y0 + h * 0.2, z - 0.005], [x0 + w * 0.92, y0 + h * 0.2, z - 0.005], [x0 + w * 0.92, y0 + h * 0.82, z - 0.005], [x0 + w * 0.7, y0 + h * 0.82, z - 0.005], tinta, e);
}

export const CIUDAD = {
  /* ---- vegetación (modo paleta) ---- */
  /* los árboles, rediseñados el 29‑nov (pedido del autor: «los árboles mejor diseñados»): un tronco que se adelgaza y se
     abre en ramas, y una copa de varios lóbulos en dos tonos (abajo más oscuro, arriba más claro, como los ilumina el sol).
     Cinco especies de las calles del valle: 0 frondoso, 1 samán (copa ancha de sombrilla), 2 guayacán amarillo y
     3 guayacán rosado (florecidos y casi sin hojas, como cuando pintan de color las calles de Medellín) y 4 mango (copa
     redonda y densa). Miden de 5 a 7 m y unos 90 a 140 triángulos. */
  arbol(especie = 0) {
    const m = new Malla(), r = azar(5 + especie * 7), e = Math.max(0, Math.min(4, especie | 0));
    const FORMA = [
      { H: 2.4, ramas: 3, inc: 0.55, L: 1.7, lob: [[0, 2.0, 0, 1.5, 0.85, 1.12], [1.15, 1.35, 0, 1.15, 0.8, 0.9], [-0.6, 1.3, 1.0, 1.1, 0.8, 0.84], [-0.55, 1.4, -1.0, 1.1, 0.8, 0.95]] },
      { H: 2.2, ramas: 3, inc: 0.95, L: 2.3, lob: [[0, 1.95, 0, 2.1, 0.42, 1.08], [1.8, 1.6, 0.3, 1.5, 0.45, 0.88], [-1.5, 1.6, 1.1, 1.45, 0.45, 0.92], [-0.6, 1.65, -1.7, 1.45, 0.45, 0.84]] },
      { H: 2.8, ramas: 3, inc: 0.45, L: 1.8, lob: [[0, 2.05, 0, 1.35, 0.8, 1.1], [1.0, 1.45, 0.3, 1.0, 0.75, 0.92], [-0.7, 1.4, 0.85, 1.0, 0.75, 0.85], [-0.4, 1.5, -0.95, 0.95, 0.75, 1]] },
      null,
      { H: 1.9, ramas: 2, inc: 0.5, L: 1.3, lob: [[0, 1.85, 0, 1.65, 0.92, 0.86], [0.95, 1.3, 0.4, 1.15, 0.88, 0.74], [-0.9, 1.3, -0.45, 1.15, 0.88, 0.92]] }
    ];
    const f = FORMA[e] || FORMA[2];
    const FLOR = e === 2 ? ['#f2c40f', '#ffd94d', '#e3ad00'] : e === 3 ? ['#f29ac0', '#ffc2dc', '#d9709e'] : null;
    m.cilindro(0, 0, 0, 0.22, f.H, 6, P(1, 0.92), 0, 0.15, false);
    for (let i = 0; i < f.ramas; i++) { const a = i * (Math.PI * 2 / f.ramas) + r() * 0.6; m.en(0, f.H * 0.88, 0, a, 0, f.inc + r() * 0.15, 1, 1, 1, q => q.cilindro(0, 0, 0, 0.12, f.L, 5, P(1, 0.86), 0, 0.05, false)); }
    f.lob.forEach(([x, y, z, rad, ky, tono], i) => m.ico(x, f.H + y, z, rad, FLOR ? (tono > 1.05 ? FLOR[1] : tono < 0.9 ? FLOR[2] : FLOR[0]) : P(0, tono), 0, ky, r, 0.28));
    return m;
  },
  /* la copa del monte (9‑dic, el verde del valle): el árbol barato de los bosques, los retiros de las quebradas, los cerros y los
     cementerios, donde van cientos por sector. Un tronco de cinco caras sin tapas y una copa de un icosaedro (30 triángulos, la
     cuarta parte del árbol de la calle). Variante 0: copa redonda; 1: alta y angosta (el eucalipto del monte, el ciprés del
     cementerio); 2: ancha y baja (el yarumo, el carbonero y el chagualo de las orillas) */
  copa(variante = 0) {
    const m = new Malla(), v = variante | 0, r = azar(31 + v * 5);
    const H = v === 1 ? 3.0 : 2.1, rad = v === 1 ? 1.2 : v === 2 ? 2.0 : 1.65, ky = v === 1 ? 2.0 : v === 2 ? 0.6 : 0.95;
    m.cilindro(0, 0, 0, 0.2, H + 0.3, 5, P(1, 0.9), 0, 0.12, false);
    m.ico(0, H + rad * ky * 0.72, 0, rad, P(0, v === 1 ? 0.8 : v === 2 ? 1.02 : 0.92), 0, ky, r, 0.24);
    return m;
  },
  /* (9‑dic, mundo/tuberia/valle/canchas.py) los muebles de las canchas del valle, de tubo blanco o gris, sin marcas. El arco: los dos
     palos, el travesaño y la base que va hacia atrás con sus tensores; variante 0 el de fútbol (7,32 × 2,44 m), 1 el de microfútbol
     (3 × 2 m). Mira a −Z (la cancha) */
  arco(variante = 0) {
    const m = new Malla(), v = variante | 0, w = v ? 3 : 7.32, h = v ? 2 : 2.44, f = v ? 1 : 1.8, t = 0.12, B = '#f4f4f0';
    for (const x of [-w / 2, w / 2]) { m.caja(x, h / 2, 0, t, h, t, B); m.caja(x, 0.04, f / 2, t, 0.08, f, B); m.barra(x, h, 0, 0.05, f, 0.05, '#dcdedd'); }
    m.caja(0, h, 0, w + t, t, t, B); m.caja(0, 0.04, f, w, 0.08, t, B);
    return m;
  },
  /* el tablero de baloncesto: el poste detrás de la línea, el brazo, el tablero blanco con su recuadro y el aro naranja a 3,05 m.
     Mira a −Z */
  tablero() {
    const m = new Malla(), G = '#5c6670', W = '#f2f2ee', A = '#e2672c', y = 3.05, R = 0.23, cz = -0.32;
    m.caja(0, 1.65, 1.25, 0.14, 3.3, 0.14, G); m.caja(0, 3.15, 0.65, 0.1, 0.1, 1.2, G);
    m.caja(0, 3.45, 0, 1.8, 1.05, 0.06, W); m.caja(0, 3.32, -0.035, 0.59, 0.45, 0.02, '#c84a3a'); m.caja(0, 3.32, -0.045, 0.47, 0.35, 0.02, W);
    m.caja(0, y, cz - R, 0.5, 0.035, 0.035, A); m.caja(0, y, cz + R, 0.5, 0.035, 0.035, A); m.caja(-R, y, cz, 0.035, 0.035, 0.5, A); m.caja(R, y, cz, 0.035, 0.035, 0.5, A);
    return m;
  },
  /* los juegos infantiles: el columpio de dos puestos (los marcos en A, el travesaño, las cadenas y las sillas) y, al lado, el
     rodadero (la escalera, la plataforma y la lámina), de colores vivos */
  juegos() {
    const m = new Malla(), T = '#3d7cc9', R = '#e94e77', Am = '#f2b134', V = '#2fa88a', G = '#8f969c';
    for (const x of [-1.6, 1.6]) { m.barra(x, 0, -0.9, 2.3, 0, 0.09, T); m.barra(x, 0, 0.9, 2.3, 0, 0.09, T); }
    m.caja(0, 2.32, 0, 3.3, 0.1, 0.1, T);
    for (const x of [-0.7, 0.7]) { m.caja(x - 0.2, 1.45, 0, 0.025, 1.7, 0.025, G); m.caja(x + 0.2, 1.45, 0, 0.025, 1.7, 0.025, G); m.caja(x, 0.58, 0, 0.48, 0.05, 0.2, x < 0 ? R : Am); }
    m.en(3.8, 0, 0, 0, 0, 0, 1, 1, 1, q => {
      for (const x of [-0.35, 0.35]) q.barra(x, 0, -1.25, 1.5, -0.75, 0.06, V);
      for (let k = 1; k <= 4; k++) q.caja(0, k * 0.3, -1.25 + k * 0.1, 0.7, 0.04, 0.05, V);
      q.caja(0, 1.5, -0.45, 0.9, 0.08, 0.6, Am);
      for (const x of [-0.42, 0.42]) q.caja(x, 0.75, -0.2, 0.07, 1.5, 0.07, V);
      q.quad([-0.35, 1.52, -0.15], [0.35, 1.52, -0.15], [0.35, 0.18, 1.9], [-0.35, 0.18, 1.9], R);
      q.caja(-0.37, 0.9, 0.85, 0.04, 0.2, 2.1, R); q.caja(0.37, 0.9, 0.85, 0.04, 0.2, 2.1, R);
    });
    return m;
  },
  /* el pino: cuatro pisos de ramas que se giran un poco entre sí, más oscuros abajo; el tronco asoma entre ellos */
  pino() {
    const m = new Malla(), r = azar(13);
    m.cilindro(0, 0, 0, 0.16, 4.6, 6, P(1, 0.88), 0, 0.06, false);
    [[0.9, 1.35, 1.7, 0.82], [1.85, 1.1, 1.45, 0.9], [2.7, 0.85, 1.3, 1], [3.45, 0.58, 1.25, 1.12]].forEach(([y, rad, h, tono], i) => m.en(0, y, 0, i * 0.45 + r() * 0.2, (r() - 0.5) * 0.06, 0, 1, 1, 1, q => q.cilindro(0, 0, 0, rad, h, 7, P(0, tono), 0, 0, false)));
    return m;
  },
  /* el arbusto: tres lóbulos bajos; la variante 1 es una veranera florecida (las buganvilias de los antejardines) */
  arbusto(variante = 0) {
    const m = new Malla(), r = azar(9 + (variante | 0));
    m.ico(0, 0.45, 0, 0.72, P(0, 0.9), 0, 0.7, r, 0.3); m.ico(0.5, 0.36, 0.2, 0.5, P(0, 1.05), 0, 0.75, r, 0.3); m.ico(-0.42, 0.34, -0.25, 0.46, P(0, 0.82), 0, 0.75, r, 0.3);
    if (variante === 1) for (let i = 0; i < 7; i++) {
      const a = r() * Math.PI * 2, d = 0.25 + r() * 0.4, x = Math.cos(a) * d, z = Math.sin(a) * d, y = 0.62 + r() * 0.16, c = i % 3 === 2 ? '#f6f2ea' : '#d6247a';
      m.tri([x - 0.09, y, z - 0.06], [x + 0.09, y, z - 0.06], [x, y + 0.02, z + 0.1], c);
    }
    return m;
  },
  palmera() {
    /* la palmera: el tronco curvo en seis tramos y ocho hojas que se arquean y caen (cada una en tres tramos con su
       nervio levantado), con dos cocos; unos 200 triángulos */
    const m = new Malla(), r = azar(21); let x = 0, y = 0;
    for (let i = 0; i < 6; i++) { const nx = x + 0.03 * i; m.en(nx, y, 0, 0, 0, -0.06 * i, 1, 1, 1, q => q.cilindro(0, 0, 0, 0.18 - i * 0.017, 0.76, 5, P(1, i % 2 ? 0.88 : 1.04), 0, 0.17 - i * 0.017, false)); x = nx + 0.05; y += 0.74; }
    const arco = [[0, 0], [0.85, 0.32], [1.75, 0.12], [2.45, -0.55]];
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2 + r() * 0.3, caida = r() * 0.25, tono = i % 2 ? 0.9 : 1.08;
      m.en(x, y + 0.05, 0, a, 0, 0, 1, 1, 1, q => {
        for (let k = 1; k < arco.length; k++) {
          const [u0, v0] = arco[k - 1], [u1, v1] = arco[k], w0 = 0.32 - k * 0.07, w1 = 0.32 - (k + 1) * 0.07 + 0.04;
          const A = [u0, v0 - caida * k * 0.3, 0], B = [u1, v1 - caida * (k + 1) * 0.3, 0];
          q.quad([A[0], A[1] + 0.05, A[2]], [A[0], A[1], A[2] - w0], [B[0], B[1], B[2] - w1], [B[0], B[1] + 0.05, B[2]], P(0, tono));
          q.quad([A[0], A[1] + 0.05, A[2]], [B[0], B[1] + 0.05, B[2]], [B[0], B[1], B[2] + w1], [A[0], A[1], A[2] + w0], P(0, tono * 0.92));
        }
      });
    }
    for (let i = 0; i < 2; i++) m.ico(x + Math.cos(i * 2.4) * 0.17, y - 0.16, Math.sin(i * 2.4) * 0.17, 0.13, P(1, 0.7));
    return m;
  },
  flores() {
    const m = new Malla(), r = azar(17);
    for (let i = 0; i < 9; i++) {
      const a = r() * 6.28, d = r() * 0.9, x = Math.cos(a) * d, z = Math.sin(a) * d, h = 0.25 + r() * 0.3;
      m.caja(x, h / 2, z, 0.03, h, 0.03, P(0, 0.8)); const pc = i % 3 ? P(4) : P(3, 1.15);
      for (let k = 0; k < 4; k++) { const b = k * Math.PI / 2 + r(); m.caja(x + Math.cos(b) * 0.06, h, z + Math.sin(b) * 0.06, 0.08, 0.025, 0.08, pc, 1); }
      m.caja(x, h + 0.01, z, 0.05, 0.04, 0.05, P(1, 1.3), 1);
    }
    for (let i = 0; i < 4; i++) m.cilindro((r() - 0.5) * 1.4, 0, (r() - 0.5) * 1.4, 0.16, 0.3 + r() * 0.2, 5, P(0, 1.05), 0, 0, false);
    return m;
  },
  cafetal() { const m = new Malla(), r = azar(23); for (let i = 0; i < 4; i++) { const z = -4.5 + i * 3; m.ico(0, 0.6, z, 0.75, P(0, 0.85 + r() * 0.2), 0, 0.9, r, 0.3); for (let k = 0; k < 7; k++) m.caja((r() - 0.5) * 1.1, 0.35 + r() * 0.7, z + (r() - 0.5) * 1.1, 0.1, 0.1, 0.1, P(4), 1); } return m; },
  seto() {
    const m = new Malla(), pl = '#b8643c', g1 = '#3f8a4f', g2 = '#2f6e3c';
    m.caja(0, 0.2, 0, 0.66, 0.4, 4, pl); m.caja(0, 0.41, 0, 0.72, 0.05, 4.02, '#d9d2b0');
    m.caja(0, 0.66, 0, 0.56, 0.46, 3.9, g1); for (const z of [-1.45, -0.5, 0.45, 1.4]) m.ico(0, 0.92, z, 0.3, g2, 0, 0.7);
    for (const [x, z, c] of [[0.24, -1.0, '#ff5a8a'], [-0.24, 0.1, '#ffd23a'], [0.24, 1.1, '#ffffff']]) m.ico(x, 0.98, z, 0.07, c, 0.3);
    return m;
  },
  jardinera() {
    const m = new Malla();
    m.caja(0, 0.08, 0, 1.56, 0.16, 4, '#c9c2a8'); m.caja(0, 0.175, 0, 1.4, 0.04, 3.9, '#5aa04a');
    for (const [x, z, c] of [[-0.4, -1.2, '#ffd23a'], [0.3, -0.3, '#ff5a8a'], [-0.2, 0.8, '#ffffff'], [0.45, 1.5, '#ffd23a']]) m.ico(x, 0.25, z, 0.08, c, 0.3);
    m.ico(0.1, 0.3, 0.3, 0.24, '#3f8a4f', 0, 0.75); m.ico(-0.35, 0.28, -0.6, 0.18, '#2f6e3c', 0, 0.7);
    return m;
  },
  loma() { const m = new Malla(); m.ico(0, 0, 0, 11, P(0, 0.8), 0, 0.4, azar(3), 0.3); return m; },
  montana() { const m = new Malla(); m.cilindro(0, -1, 0, 24, 30, 7, P(0, 0.72), 0, 0, false); m.cilindro(0, 19.6, 0, 7.6, 9.4, 7, P(3, 1.05), 0, 0, false); return m; },

  /* ---- mobiliario ---- */
  poste() { const m = new Malla(); m.cilindro(0, 0, 0, 0.08, 4.3, 6, P(1, 0.8)); m.caja(-0.7, 4.25, 0, 1.4, 0.09, 0.09, P(1, 0.8)); m.caja(-1.35, 4.12, 0, 0.5, 0.16, 0.3, P(1, 0.7)); m.caja(-1.35, 4.02, 0, 0.42, 0.05, 0.24, P(4), 1); m.caja(0, 0.15, 0, 0.3, 0.3, 0.3, P(1, 0.7)); return m; },
  banca() { const m = new Malla(); m.caja(0, 0.45, 0, 0.5, 0.07, 1.6, P(1, 1.1)); m.caja(0.22, 0.75, 0, 0.06, 0.4, 1.6, P(1, 1.1)); for (const z of [-0.65, 0.65]) m.caja(0, 0.22, z, 0.45, 0.45, 0.08, P(1, 0.6)); return m; },
  semaforo() {
    const m = new Malla(), k = '#25272c';
    m.cilindro(0, 0, 0, 0.08, 4, 6, k); m.caja(0, 0.1, 0, 0.3, 0.2, 0.3, k);
    m.caja(0, 3.25, 0.01, 0.34, 1.0, 0.24, k); m.caja(0, 3.25, -0.12, 0.5, 1.14, 0.02, '#f4f1e6');
    for (const y of [3.55, 3.25, 2.95]) { m.caja(0, y + 0.13, 0.19, 0.28, 0.025, 0.12, k); for (const sx of [-1, 1]) m.caja(sx * 0.135, y + 0.06, 0.19, 0.012, 0.14, 0.12, k); }
    m.caja(0, 4.0, 0, 0.18, 0.04, 0.18, k); return m;
  },
  /* las tres luces del semáforo, aparte para encenderlas (0 verde, 1 ámbar, 2 rojo; miran hacia +Z) */
  luzSemaforo(i = 0) { const m = new Malla(), col = ['#2dff6a', '#ffc23a', '#ff2a2a'][i], y = [2.95, 3.25, 3.55][i]; m.caja(0, y, 0.135, 0.2, 0.2, 0.02, col, 1); return m; },
  buzon() {
    const m = new Malla(), t = '#0e6378';
    m.caja(0, 0.55, 0, 0.09, 1.1, 0.09, GR); m.caja(0, 1.24, 0, 0.36, 0.34, 0.52, t); m.en(0, 1.4, 0, 0, Math.PI / 2, 0, 1, 1, 1, q => q.cilindro(0, -0.26, 0, 0.18, 0.52, 8, t, 0, 0.18, false));
    m.caja(-0.182, 1.26, 0, 0.01, 0.06, 0.3, DK); m.quad([0.182, 1.1, 0.2], [0.182, 1.1, -0.2], [0.182, 1.38, -0.2], [0.182, 1.38, 0.2], '#e8e4c4', 0.3); m.caja(0, 1.08, 0, 0.38, 0.05, 0.54, '#e8e4c4');
    return m;
  },
  bandera() { const m = new Malla(); m.caja(0, 0.16, 0, 0.025, 0.32, 0.025, GR); m.caja(0, 0.3, -0.09, 0.02, 0.12, 0.18, '#c0191c', 1); return m; },
  bolardos() { const m = new Malla(); for (const x of [-0.6, 0, 0.6]) { m.cilindro(x, 0, 0, 0.11, 0.75, 8, GR); m.cilindro(x, 0.5, 0, 0.115, 0.1, 8, WH, 1, 0.115, false); m.cilindro(x, 0.75, 0, 0.11, 0.06, 8, DK, 0, 0.06); } return m; },
  cono() { const m = new Malla(), o = '#ff5a2a'; m.caja(0, 0.025, 0, 0.56, 0.05, 0.56, DK); m.cilindro(0, 0.05, 0, 0.27, 0.6, 10, o, 0, 0.03); m.cilindro(0, 0.28, 0, 0.2, 0.12, 10, WH, 0, 0.175, false); return m; },
  vallaObra() {
    const m = new Malla(), red = '#c0191c';
    for (const x of [-0.8, 0.8]) { m.caja(x, 0.5, 0, 0.08, 1.0, 0.08, GR); m.caja(x, 0.03, 0, 0.12, 0.06, 0.5, DK); }
    for (const y of [0.56, 0.9]) for (let i = 0; i < 5; i++) m.caja(-0.72 + i * 0.36, y, 0, 0.36, 0.2, 0.06, i % 2 ? WH : red);
    m.caja(0.8, 1.06, 0, 0.12, 0.12, 0.12, '#ffc23a', 1); return m;
  },
  basura() {
    const m = new Malla(), r = azar(51), b = '#1c1d22', b2 = '#2a2c33';
    m.ico(-0.2, 0.3, 0.05, 0.32, b, 0, 0.95, r, 0.3); m.ico(0.25, 0.26, -0.1, 0.28, b2, 0, 0.95, r, 0.3); m.ico(0.05, 0.22, 0.28, 0.24, '#2f6e3c', 0, 0.9, r, 0.3);
    for (const [x, y, z] of [[-0.2, 0.64, 0.05], [0.25, 0.55, -0.1]]) m.caja(x, y, z, 0.08, 0.12, 0.08, b);
    m.caja(0.42, 0.12, 0.3, 0.3, 0.24, 0.26, '#c9935e'); m.caja(0.42, 0.25, 0.3, 0.32, 0.02, 0.06, '#d8c070'); return m;
  },
  contenedor() {
    const m = new Malla(), g1 = '#2f6e3c', g2 = '#245a30';
    m.caja(0, 0.62, 0, 1.18, 1.0, 1.15, g1); m.caja(0, 1.15, 0.03, 1.22, 0.08, 1.22, g2); m.caja(0, 1.2, -0.62, 1.1, 0.06, 0.08, '#111');
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) m.rueda(sx * 0.48, 0.08, sz * 0.45, 0.08, 0.06, '#111', 8);
    m.tri([-0.15, 0.55, 0.578], [0.15, 0.55, 0.578], [0, 0.82, 0.578], '#f4f1e6', 0.5); m.caja(0, 0.3, 0.58, 1.0, 0.06, 0.01, '#f4f1e6'); return m;
  },
  alcantarilla() {
    const m = new Malla(), ir = '#55585e';
    m.cilindro(0, 0.004, 0, 0.46, 0.012, 14, '#0a0a0c'); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; m.caja(Math.cos(a) * 0.5, 0.025, Math.sin(a) * 0.5, 0.16, 0.05, 0.12, ir); }
    m.en(0.62, 0.07, 0.15, 0.6, 0, 0.32, 1, 1, 1, q => { q.cilindro(0, 0, 0, 0.44, 0.05, 14, '#3d4048'); for (const z of [-0.2, 0, 0.2]) q.caja(0, 0.055, z, 0.7, 0.012, 0.05, '#6a6e76'); }); return m;
  },
  bache() { const m = new Malla(), r = azar(4); m.en(0, 0, 0, 0, 0, 0, 1, 1, 0.95, q => q.cilindro(0, 0.004, 0, 0.78, 0.014, 12, '#0d0d10')); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28; m.caja(Math.cos(a) * 0.78, 0.03, Math.sin(a) * 0.72, 0.18 + r() * 0.1, 0.06, 0.14, '#55585e'); } return m; },
  charco() { const m = new Malla(); m.en(0, 0, 0, 0, 0, 0, 1, 1, 1.55, q => { q.cilindro(0, 0.004, 0, 0.85, 0.012, 12, '#5fb4e6', 1); q.cilindro(0.25, 0.006, -0.2, 0.3, 0.012, 8, '#d8f1ff', 1); }); return m; },
  resalto() { const m = new Malla(); for (let i = 0; i < 6; i++) { const c = i % 2 ? '#111111' : '#ffc23a'; m.caja(-0.66 + i * 0.264, 0.05, 0, 0.264, 0.1, 0.5, c, i % 2 ? 0 : 0.3); m.caja(-0.66 + i * 0.264, 0.105, 0, 0.26, 0.02, 0.3, c); } return m; },
  arena() { const m = new Malla(), r = azar(61); m.en(0, 0, 0, 0, 0, 0, 1, 1, 2.0, q => q.cilindro(0, 0.004, 0, 0.82, 0.016, 12, '#e8cf8f')); for (let i = 0; i < 8; i++) m.ico((r() - 0.5) * 1.2, 0.02, (r() - 0.5) * 2.6, 0.18 + r() * 0.16, '#d9bd78', 0, 0.28, r, 0.4); m.caja(0.3, 0.02, 0.5, 0.12, 0.015, 0.22, '#ff5a2a'); return m; },
  hielo() { const m = new Malla(), r = azar(73); m.en(0, 0, 0, 0, 0, 0, 1, 1, 2.3, q => { q.cilindro(0, 0.004, 0, 0.84, 0.014, 12, '#cfe8ff', 0.25); q.cilindro(-0.2, 0.008, 0.1, 0.35, 0.012, 8, '#ffffff', 0.4); }); for (let i = 0; i < 5; i++) m.caja((r() - 0.5) * 1.1, 0.012, (r() - 0.5) * 3, 0.05, 0.01, 0.5, '#ffffff', 0.5); return m; },
  tronco() { const m = new Malla(), r = azar(71); m.en(0, 0.28, 0, 0, 0, Math.PI / 2, 1, 1, 1, q => { q.cilindro(0, -0.78, 0, 0.27, 1.56, 10, '#6b4a2b'); q.cilindro(0, -0.8, 0, 0.2, 0.03, 10, '#c9a26b'); q.cilindro(0, 0.78, 0, 0.2, 0.03, 10, '#c9a26b'); }); for (let i = 0; i < 3; i++) m.ico((r() - 0.5) * 1.2, 0.5, (r() - 0.5) * 0.2, 0.08, '#3d6b3f', 0, 0.6, r, 0.3); return m; },
  roca() { const m = new Malla(), r = azar(11); m.ico(0, 0.43, 0, 0.62, GR, 0, 0.7, r, 0.3); m.ico(0.45, 0.2, 0.25, 0.3, '#6f747b', 0, 0.7, r, 0.3); return m; },
  andamio() {
    const m = new Malla(), tb = '#9aa0aa', y = '#ffc23a', net = '#ff6a1a';
    for (const sx of [-1, 1]) { for (const sz of [-0.42, 0.42]) m.caja(sx * 0.86, 1.5, sz, 0.07, 3.0, 0.07, tb); m.caja(sx * 0.86, 2.4, 0, 0.06, 0.06, 0.92, tb); m.caja(sx * 0.86, 0.12, 0, 0.12, 0.06, 1.0, '#5b4636'); m.quad([sx * 0.9, 1.45, 0.42], [sx * 0.9, 1.45, -0.42], [sx * 0.9, 2.85, -0.42], [sx * 0.9, 2.85, 0.42], net, 0.15); }
    m.caja(0, 1.2, 0.42, 1.8, 0.07, 0.07, tb); m.caja(0, 1.2, -0.42, 1.8, 0.07, 0.07, tb); for (const z of [-0.3, 0, 0.3]) m.caja(0, 2.88, z, 1.8, 0.05, 0.26, '#b5824a');
    for (let i = 0; i < 7; i++) m.caja(-0.78 + i * 0.26, 1.08, 0.44, 0.26, 0.11, 0.015, i % 2 ? '#111111' : y, i % 2 ? 0 : 0.35);
    m.caja(0, 1.75, 0.45, 1.6, 0.42, 0.02, '#0e6378'); return m;
  },
  separador() { const m = new Malla(); m.caja(0, 0.12, 0, 0.42, 0.24, 4, '#c9c2a8'); m.caja(0, 0.12, 0, 0.44, 0.04, 4.01, '#ffc23a', 0.4); m.caja(0, 0.5, 0, 0.32, 0.55, 3.6, '#3f8a4f'); for (const z of [-1.2, 0, 1.2]) m.ico(0, 0.82, z, 0.24, '#2f6e3c', 0, 0.8); return m; },
  muro() {
    const m = new Malla(), con = '#b9bcc2', Pf = [[0.25, 0], [0.25, 0.08], [0.15, 0.33], [0.085, 0.85]], prof = [...Pf.map(p => [-p[0], p[1]]).reverse(), ...Pf];
    for (let i = 0; i < prof.length; i++) { const a = prof[i], b = prof[(i + 1) % prof.length]; m.quad([a[0], a[1], -2], [b[0], b[1], -2], [b[0], b[1], 2], [a[0], a[1], 2], con); }
    for (const z of [-2, 2]) for (let i = 1; i < prof.length - 1; i++) m.tri([prof[0][0], prof[0][1], z], [prof[i][0], prof[i][1], z], [prof[i + 1][0], prof[i + 1][1], z], con);
    for (let i = 0; i < 8; i++) m.caja(0, 0.925, -1.75 + i * 0.5, 0.17, 0.15, 0.5, i & 1 ? DK : '#ffc23a', i & 1 ? 0 : 0.3);
    return m;
  },
  /* baranda para deslizar (grind): 4 m */
  baranda() { const m = new Malla(), mt = '#c0c4ca'; m.caja(0, 0.55, 0, 0.08, 0.08, 4, mt, 0.15); m.caja(0, 0.03, 0, 0.12, 0.06, 4, GR); for (const z of [-1, 1]) { m.caja(0, 0.28, z, 0.06, 0.48, 0.06, GR); m.caja(0, 0.035, z, 0.42, 0.07, 0.26, DK); } return m; },
  rampa(h = 1.1, largo = 4, col = '#c49a6c') {
    const m = new Malla(); m.cuna(0, largo / 2, 1.84, largo, h, col);
    for (let t = 0.1; t < 0.95; t += 0.2) { const z = largo / 2 - largo * t, yy = h * t + 0.02, dz = largo * 0.07, dh = h * 0.07; m.quad([-0.92, yy, z], [0.92, yy, z], [0.92, yy + dh, z - dz], [-0.92, yy + dh, z - dz], DK); }
    for (const sx of [-1, 1]) m.caja(sx * 0.95, h * 0.5, -largo / 2 + 0.1, 0.08, h, 0.12, GR);
    return m;
  },
  cuartoTubo() {
    const m = new Malla(), wd = '#c49a6c', gy = '#8a8f96', Q = [];
    for (let i = 0; i <= 4; i++) { const t = i / 4 * Math.PI / 2; Q.push([1 - 2 * Math.sin(t), 2 - 2 * Math.cos(t)]); }
    for (let i = 0; i < 4; i++) { const [z0, y0] = Q[i], [z1, y1] = Q[i + 1]; m.quad([-1.5, y0, z0], [1.5, y0, z0], [1.5, y1, z1], [-1.5, y1, z1], i & 1 ? wd : '#b88c5e'); }
    for (const x of [-1.5, 1.5]) for (let i = 0; i < 4; i++) m.tri([x, 0, -1], [x, Q[i][1], Q[i][0]], [x, Q[i + 1][1], Q[i + 1][0]], gy);
    m.caja(0, 1.0, -1.4, 3, 2, 0.8, gy); m.caja(0, 2.02, -1.4, 3.02, 0.04, 0.82, '#5b4636');
    m.en(0, 2.0, -1.0, 0, 0, Math.PI / 2, 1, 1, 1, q => q.cilindro(0, -1.5, 0, 0.05, 3, 6, '#c0c4ca')); return m;
  },
  letreroBifurcacion() { const m = new Malla(); for (const x of [-1.9, 1.9]) m.caja(x, 1.6, 0, 0.14, 3.2, 0.14, DK); m.caja(0, 3.25, 0.02, 4.0, 1.05, 0.1, DK); m.quad([-1.95, 2.75, 0.08], [1.95, 2.75, 0.08], [1.95, 3.73, 0.08], [-1.95, 3.73, 0.08], '#ffc23a', 0.6); for (const sx of [-1, 1]) m.tri([sx * 0.4, 3.0, 0.1], [sx * 0.4, 3.5, 0.1], [sx * 1.4, 3.25, 0.1], '#111111', 0.2); return m; },
  posteIndicador(n = 3) {
    const m = new Malla(), wd = '#b5824a', wk = '#6b4a2a';
    m.caja(0, 2.1, 0, 0.17, 4.2, 0.17, wk); m.caja(0, 0.08, 0, 0.55, 0.16, 0.55, GR); m.caja(0, 4.22, 0, 0.26, 0.08, 0.26, wk);
    m.caja(-0.8, 2.7, 0, 1.45, 0.56, 0.1, wd); m.en(-1.52, 2.7, 0, 0, 0, Math.PI / 4, 1, 1, 1, q => q.caja(0, 0, 0, 0.4, 0.4, 0.1, wd));
    m.caja(-0.8, 2.7, 0, 1.47, 0.04, 0.11, wk);
    for (let i = 0; i < n; i++) for (const sz of [-1, 1]) m.caja(-0.45 - i * 0.32, 2.7, sz * 0.056, 0.12, 0.4, 0.01, WH, 0.4);
    for (const sz of [-1, 1]) m.tri([-1.2, 2.88, sz * 0.056], [-1.2, 2.52, sz * 0.056], [-1.42, 2.7, sz * 0.056], WH, 0.4);
    return m;
  },
  /* la valla de Run Scooter, corregida: el respaldo y los postes van detrás del aviso (2.5.1) y el aviso no lleva letras */
  valla(v = 0) {
    const m = new Malla(), F = [['#0e6378', '#e8e4c4'], ['#f3efe0', '#1d4e79'], ['#fbe7a9', '#111111'], ['#c0191c', '#111111'], ['#1b4459', '#ff5a2a'], ['#000000', '#39c8ff']][v % 6];
    for (const x of [-2, 2]) m.caja(x, 1.6, -0.1, 0.16, 3.2, 0.16, P(1, 0.8)); m.caja(0, 3.95, -0.07, 5.0, 1.95, 0.12, P(1, 0.7));
    aviso(m, -2.4, 3.05, 2.4, 4.85, 0.01, F[0], F[1]); return m;
  },
  portico(v = 0) {
    const m = new Malla(); for (const x of [-4.4, 4.4]) { m.caja(x, 3, 0, 0.5, 6, 0.5, P(1, 0.85)); m.caja(x, 0.2, 0, 0.8, 0.4, 0.8, P(1, 0.7)); }
    m.caja(0, 6.0, 0, 9.4, 0.4, 0.5, P(1, 0.85)); m.caja(0, 5.05, 0.02, 7.1, 2.0, 0.2, P(1, 0.6));
    aviso(m, -3.4, 4.15, 3.4, 5.9, -0.14, ['#0e6378', '#c0191c', '#a42cff'][v % 3], '#e8e4c4'); return m;
  },
  talanquera() { const m = new Malla(), y = '#ffc23a'; for (const sx of [-1, 1]) for (let j = 0; j < 6; j++) m.caja(sx * 0.98, 0.22 + j * 0.44, 0, 0.16, 0.44, 0.16, j % 2 ? DK : y); m.caja(0, 2.72, 0, 2.2, 0.16, 0.18, DK); m.caja(0.9, 2.86, 0, 0.14, 0.12, 0.14, '#ff2a2a', 1); return m; },
  barraTalanquera() { const m = new Malla(); for (let i = 0; i < 5; i++) m.caja(-0.76 + i * 0.38, 0, 0, 0.38, 0.16, 0.12, i % 2 ? WH : '#c0191c', i % 2 ? 0.3 : 0); return m; },
  arcoParque() {
    const m = new Malla(), y = '#ffc23a';
    for (const sx of [-1, 1]) { for (let j = 0; j < 6; j++) m.caja(sx * 4.3, 0.375 + j * 0.75, -0.25, 0.4, 0.75, 0.4, j & 1 ? DK : y); m.caja(sx * 4.3, 0.1, -0.25, 0.7, 0.2, 0.7, GR); }
    m.caja(0, 4.4, -0.25, 9.0, 0.3, 0.3, DK); m.caja(0, 4.2, -0.05, 5.2, 1.3, 0.1, DK); aviso(m, -2.5, 3.65, 2.5, 4.75, 0.01, '#2f8a3f', '#fff7d6'); return m;
  },
  muroAfiches() {
    const m = new Malla(), br = '#a5533a', mo = '#7d3e2b';
    m.caja(0, 1.3, 0, 0.2, 2.6, 3, br); m.caja(0, 2.66, 0, 0.3, 0.12, 3.1, '#d9d2b0'); m.caja(0, 0.06, 0, 0.26, 0.12, 3.06, GR);
    for (let y = 0.3; y < 2.5; y += 0.25) for (const sx of [-1, 1]) m.caja(sx * 0.101, y, 0, 0.004, 0.025, 2.98, mo);
    for (const [z, c] of [[-0.9, '#0e6378'], [0.15, '#c0191c'], [1.05, '#ffc23a']]) m.quad([0.105, 0.8, z - 0.4], [0.105, 0.8, z + 0.4], [0.105, 2.1, z + 0.4], [0.105, 2.1, z - 0.4], c, 0.3);
    return m;
  },

  /* ---- construcciones ---- */
  /* los 3 edificios de Run Scooter (alto, mediano y bajo), con sus ventanas encendidas o apagadas */
  edificio(v = 0, pi = 2) {
    const m = new Malla(), [w, h, d, cx, cy] = [[7, 18, 8, 3, 8], [8, 11, 9, 3, 5], [11, 6.5, 9, 5, 3]][v];
    m.caja(0, h / 2, 0, w, h, d, P(pi)); m.caja(0, h + 0.3, 0, w + 0.3, 0.6, d + 0.3, P(1, 0.9));
    for (let i = 0; i < cx; i++) for (let j = 0; j < cy; j++) {
      const wx = -w / 2 + (i + 0.5) * w / cx, wy = 1.6 + j * (h - 2.2) / cy, ww = w / cx * 0.5, wh = (h - 2.2) / cy * 0.5, lit = ((i * 7 + j * 3 + v) % 5) > 1 ? 1 : 0, col = lit ? P(4) : P(1, 0.6);
      for (const sz of [-1, 1]) m.quad([wx - ww / 2, wy, sz * (d / 2 + 0.02)], [wx + ww / 2, wy, sz * (d / 2 + 0.02)], [wx + ww / 2, wy + wh, sz * (d / 2 + 0.02)], [wx - ww / 2, wy + wh, sz * (d / 2 + 0.02)], col, lit);
      const zz = -d / 2 + (i + 0.5) * d / cx;
      for (const sx of [-1, 1]) m.quad([sx * (w / 2 + 0.02), wy, zz - ww / 2], [sx * (w / 2 + 0.02), wy, zz + ww / 2], [sx * (w / 2 + 0.02), wy + wh, zz + ww / 2], [sx * (w / 2 + 0.02), wy + wh, zz - ww / 2], col, lit);
    }
    return m;
  },
  casa(v = 0) {
    const m = new Malla(), wall = ['#e8e4c4', '#fbe7a9', '#9fd3c7'][v % 3], roof = ['#c0191c', '#1b4459', '#6b3f16'][v % 3], hx = 0;
    m.caja(hx, 1.05, 0, 2.6, 2.1, 2.6, wall); m.caja(hx, 0.08, 0, 2.8, 0.16, 2.8, '#8a8f96');
    const Y0 = 2.1, Y1 = 3.25; for (const s of [-1, 1]) m.quad([hx - 1.5, Y0, s * 1.5], [hx + 1.5, Y0, s * 1.5], [hx + 1.5, Y1, 0], [hx - 1.5, Y1, 0], roof);
    for (const xx of [hx - 1.3, hx + 1.3]) m.tri([xx, Y0, -1.3], [xx, Y0, 1.3], [xx, Y1, 0], wall);
    m.caja(hx + 0.4, 2.9, 0.6, 0.35, 0.8, 0.35, '#5b4636');
    m.caja(hx - 1.31, 1.25, -0.75, 0.04, 0.6, 0.6, '#ffd36b', 1); m.caja(hx - 1.33, 1.25, -0.75, 0.04, 0.66, 0.05, DK); m.caja(hx - 1.33, 1.25, -0.75, 0.04, 0.05, 0.66, DK);
    m.caja(hx - 1.32, 0.72, 0.4, 0.03, 1.42, 0.78, DK); m.caja(hx - 1.5, 0.08, 0.4, 0.4, 0.06, 0.9, '#b9bcc2');
    for (const z of [-1.2, 1.2]) m.ico(hx - 1.5, 0.3, z, 0.32, '#3f8a4f', 0, 0.8);
    return m;
  },
  puerta() { const m = new Malla(); m.caja(0, 0.66, -0.35, 0.05, 1.3, 0.7, '#8a5a32'); m.caja(-0.04, 0.66, -0.62, 0.04, 0.06, 0.06, '#ffc23a', 1); return m; },
  tienda(v = 0) {
    const m = new Malla(), wall = ['#d6e3ea', '#e9d3a8', '#fbe7a9'][v % 3], trim = ['#1d4e79', '#6b3f16', '#c0191c'][v % 3], aw = [['#1d4e79', '#2f8a3f', '#c0191c'][v % 3], WH];
    m.caja(2.5, 1.8, 0, 5, 3.6, 6, wall); m.caja(2.45, 3.62, 0, 5.1, 0.16, 6.1, trim); m.caja(-0.01, 0.15, 0, 0.04, 0.3, 6, trim);
    m.caja(-0.03, 1.05, 1.8, 0.06, 2.1, 1.0, '#5b4636'); m.caja(-0.07, 1.05, 1.45, 0.03, 0.06, 0.06, '#ffc23a', 1);
    m.caja(-0.03, 1.2, -0.9, 0.06, 1.4, 2.6, C.glass, 0.3); m.caja(-0.05, 0.48, -0.9, 0.06, 0.06, 2.7, trim); m.caja(-0.05, 1.92, -0.9, 0.06, 0.06, 2.7, trim); m.caja(-0.05, 1.2, -0.9, 0.05, 1.4, 0.06, trim);
    m.caja(-0.03, 2.9, 0, 0.06, 1.0, 4.6, DK);
    m.quad([-0.065, 2.45, -2.2], [-0.065, 2.45, 2.2], [-0.065, 3.35, 2.2], [-0.065, 3.35, -2.2], aw[0], 0.6);
    for (let i = 0; i < 8; i++) { const z0 = -3 + i * 0.75, z1 = z0 + 0.75, col = aw[i & 1]; m.quad([0, 2.35, z0], [0, 2.35, z1], [-1.0, 1.95, z1], [-1.0, 1.95, z0], col); m.quad([-1.0, 1.95, z0], [-1.0, 1.95, z1], [-1.0, 1.75, z1], [-1.0, 1.75, z0], col); }
    return m;
  },
  caseta(v = 0) {
    const m = new Malla(), base = ['#ffd23a', '#2f8a3f', '#ff5a2a'][v % 3], aw = [['#ffc23a', '#c49a2c', '#c0191c'][v % 3], WH], top = '#c49a6c';
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) m.caja(sx * 0.6, 0.95, sz * 0.6, 0.06, 1.9, 0.06, DK);
    m.caja(0, 0.45, 0.25, 1.2, 0.9, 0.7, base); m.caja(0, 0.93, 0.3, 1.3, 0.06, 0.8, top); m.caja(0, 0.3, 0.605, 1.18, 0.12, 0.02, WH);
    for (let i = 0; i < 4; i++) m.caja(-0.525 + i * 0.35, 2.0, 0, 0.35, 0.12, 1.4, aw[i & 1]);
    m.caja(0, 1.75, 0.62, 1.26, 0.41, 0.03, DK);
    return m;
  },
  kiosco() { const m = new Malla(), t = '#0e6378'; m.caja(0, 1.1, 0, 1.75, 2.2, 1.9, t); m.caja(0, 2.33, 0, 2.0, 0.18, 2.15, '#e8e4c4'); m.caja(0, 0.95, 1.0, 1.8, 0.1, 0.3, '#e8e4c4'); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const x = -0.55 + i * 0.55, yy = 1.25 + j * 0.6; m.quad([x - 0.2, yy, 0.96], [x + 0.2, yy, 0.96], [x + 0.2, yy + 0.5, 0.96], [x - 0.2, yy + 0.5, 0.96], ['#c0191c', '#ffc23a', '#39c8ff'][(i + j) % 3], 1); } m.quad([-0.86, 0.15, 0.96], [0.86, 0.15, 0.96], [0.86, 0.8, 0.96], [-0.86, 0.8, 0.96], '#e8e4c4', 0.3); return m; },
  carreta() { const m = new Malla(), y = '#ffd23a', g = '#2f8a3f'; for (const z of [-0.55, 0.55]) m.rueda(0, 0.28, z, 0.28, 1.5, DK, 10); m.caja(0, 0.85, 0, 1.45, 0.9, 1.6, y); m.caja(0, 0.75, 0, 1.47, 0.18, 1.62, g); m.caja(0, 1.45, 0, 1.2, 0.3, 1.3, '#bfe6ff', 1); m.cilindro(0, 1.3, 0, 0.04, 0.8, 5, GR); m.cilindro(0, 2.05, 0, 1.15, 0.45, 8, '#e03a2f', 0, 0.05, true); m.cilindro(0, 2.07, 0, 0.6, 0.3, 8, WH, 0, 0.05, false); return m; },
  fuente() { const m = new Malla(), st = '#c9c2a8', w = '#5fb4e6'; m.cilindro(0, 0, 0, 1.6, 0.45, 12, st); m.cilindro(0, 0.3, 0, 1.4, 0.18, 12, w, 1, 1.4, true); m.cilindro(0, 0, 0, 0.22, 1.3, 8, st); m.cilindro(0, 1.3, 0, 0.7, 0.18, 10, st, 0, 0.75); m.cilindro(0, 1.42, 0, 0.62, 0.06, 10, w, 1); m.cilindro(0, 1.45, 0, 0.06, 1.0, 6, '#bfe6ff', 1, 0.02); return m; },
  parqueInfantil() {
    const m = new Malla(), r1 = '#c0191c', y = '#ffc23a', b = '#39a0ff', gr = '#8a8f96';
    m.caja(0, 0.03, 0, 6, 0.06, 4.4, '#e9d8b4');
    for (const z of [-1.6, 0]) for (const x of [-2.4, -1.2]) m.caja(x, 1.0, z, 0.1, 2.0, 0.1, gr); m.caja(-1.8, 1.4, -0.8, 1.3, 0.12, 1.7, y); m.caja(-1.8, 2.05, -0.8, 1.35, 0.1, 1.75, r1);
    m.en(-0.3, 0.7, -0.8, 0, 0, -0.62, 1, 1, 1, q => q.caja(0, 0, 0, 2.2, 0.08, 0.7, b)); for (let i = 0; i < 4; i++) m.caja(-2.4, 0.3 + i * 0.3, -2.0, 0.5, 0.05, 0.08, gr);
    for (const x of [1.0, 2.6]) { m.en(x, 1.1, 1.0, 0, 0, 0.18, 1, 1, 1, q => q.caja(0, 0, 0, 0.1, 2.3, 0.1, r1)); m.en(x, 1.1, 1.0, 0, 0, -0.18, 1, 1, 1, q => q.caja(0, 0, 0, 0.1, 2.3, 0.1, r1)); }
    m.caja(1.8, 2.2, 1.0, 1.9, 0.1, 0.1, r1); for (const x of [1.45, 2.15]) { m.caja(x, 1.4, 1.0, 0.02, 1.6, 0.02, gr); m.caja(x, 0.58, 1.0, 0.4, 0.05, 0.25, y); }
    m.caja(1.8, 0.12, -1.3, 1.6, 0.24, 1.6, '#8a5a32'); m.caja(1.8, 0.2, -1.3, 1.4, 0.06, 1.4, '#f0d9a0'); return m;
  },
  picnic(v = 0) { const m = new Malla(), a = ['#c0191c', '#0e6378', '#c49a2c'][v % 3]; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) m.caja(-0.75 + i * 0.5, 0.02, -0.75 + j * 0.5, 0.5, 0.02, 0.5, (i + j) % 2 ? a : WH); m.caja(0.2, 0.2, 0.1, 0.45, 0.3, 0.3, '#8a5a32'); m.caja(0.2, 0.42, 0.1, 0.45, 0.06, 0.06, '#5b4636'); m.cilindro(-0.4, 0.04, -0.3, 0.08, 0.28, 6, '#2dbd5a'); m.caja(0.5, 0.06, -0.5, 0.3, 0.06, 0.2, '#ffd23a'); return m; },
  sombrilla() { const m = new Malla(); m.cilindro(0, 0, 0, 0.04, 2.2, 5, P(3, 1.6)); m.cilindro(0, 1.95, 0, 1.25, 0.5, 8, P(2), 0, 0.05, true); m.cilindro(0, 1.97, 0, 0.7, 0.32, 8, P(4), 0, 0.05, false); m.caja(0.9, 0.03, 0.3, 0.8, 0.04, 1.7, P(4, 1.1)); return m; },
  /* ---- la playa (Orbe II, O2‑B3) ---- */
  /* la ducha de playa: el tubo con su regadera y la llave, sobre una tarima de madera para quitarse la arena */
  ducha() { const m = new Malla(), tubo = '#c9d1d6'; m.caja(0, 0.06, 0, 1.2, 0.12, 1.2, '#8a5a3c'); for (let x = -0.45; x <= 0.46; x += 0.3) m.caja(x, 0.125, 0, 0.22, 0.01, 1.18, '#a06c48'); m.cilindro(0, 0.12, 0, 0.05, 2.3, 6, tubo); m.caja(0.22, 2.4, 0, 0.5, 0.07, 0.07, tubo); m.cilindro(0.45, 2.22, 0, 0.11, 0.12, 8, '#e8eef2', 0, 0.06); m.caja(0, 1.05, 0.07, 0.14, 0.12, 0.08, '#2d5fa8'); return m; },
  /* la torre del salvavidas: cuatro patas, la plataforma con baranda, la caseta roja con su ventana, la escalera y la bandera */
  salvavidas() {
    const m = new Malla(), madera = '#d8c39a', rojo = '#d64032', blanco = '#f4f1e6';
    for (const x of [-0.9, 0.9]) for (const z of [-0.9, 0.9]) m.caja(x, 1.1, z, 0.14, 2.2, 0.14, madera);
    m.caja(0, 2.25, 0, 2.3, 0.12, 2.3, madera);
    for (const sg of [-1, 1]) { m.caja(sg * 1.1, 2.75, 0, 0.06, 0.06, 2.25, blanco); m.caja(0, 2.75, sg * 1.1, 2.25, 0.06, 0.06, blanco); for (const k of [-0.7, 0, 0.7]) { m.caja(sg * 1.1, 2.5, k, 0.05, 0.5, 0.05, blanco); m.caja(k, 2.5, sg * 1.1, 0.05, 0.5, 0.05, blanco); } }
    m.caja(0, 3.0, -0.35, 1.5, 1.4, 1.2, rojo); m.caja(0, 3.05, 0.26, 1.2, 0.55, 0.02, '#35576a'); m.caja(0, 3.76, -0.35, 1.8, 0.12, 1.5, blanco);
    m.en(0, 1.15, 1.75, 0, -0.45, 0, 1, 1, 1, q => { for (const x of [-0.35, 0.35]) q.caja(x, 0, 0, 0.08, 2.6, 0.08, madera); for (let y = -1.1; y <= 1.15; y += 0.36) q.caja(0, y, 0, 0.7, 0.05, 0.09, madera); });
    m.cilindro(0.75, 3.82, -0.95, 0.03, 1.5, 5, blanco); m.caja(1.0, 5.05, -0.95, 0.5, 0.34, 0.02, '#ffd23a');
    return m;
  },
  /* la silla de playa: el marco de madera y la lona a rayas, recostada */
  silla(v = 0) {
    const m = new Malla(), madera = '#a87a4e', lona = ['#2d5fa8', '#e0a526', '#1f7a5a', '#c0392b'][v % 4];
    for (const x of [-0.28, 0.28]) { m.caja(x, 0.2, 0.25, 0.04, 0.4, 0.04, madera); m.caja(x, 0.2, -0.3, 0.04, 0.4, 0.04, madera); m.en(x, 0.55, -0.42, 0, -0.5, 0, 1, 1, 1, q => q.caja(0, 0, 0, 0.04, 0.75, 0.04, madera)); }
    m.caja(0, 0.36, 0, 0.56, 0.03, 0.62, lona); m.en(0, 0.62, -0.42, 0, -0.5, 0, 1, 1, 1, q => { q.caja(0, 0, 0, 0.56, 0.72, 0.03, lona); q.caja(0, 0, 0.02, 0.18, 0.72, 0.02, '#f4f1e6'); });
    return m;
  },
  bote() { const m = new Malla(); m.caja(0, 0.25, 0, 1.6, 0.5, 4.2, P(2)); m.caja(0, 0.52, 0, 1.7, 0.08, 4.3, P(4)); m.cilindro(0, 0.5, 0.3, 0.06, 3.4, 5, P(1)); m.tri([0, 3.8, 0.28], [0, 0.9, 0.28], [0, 0.9, -1.6], P(3, 1.2), 1); return m; },
  cerca() { const m = new Malla(); for (let z = -6; z <= 6; z += 2) m.caja(0, 0.55, z, 0.12, 1.1, 0.12, P(1, 1.1)); for (const y of [0.45, 0.85]) m.caja(0, y, 0, 0.06, 0.12, 12.2, P(1, 1.25)); return m; },
  barandaMuelle() { const m = new Malla(); for (let z = -6; z <= 6; z += 2) m.caja(0, 0.55, z, 0.14, 1.1, 0.14, P(2)); m.caja(0, 1.1, 0, 0.2, 0.12, 12.2, P(2, 1.1)); m.caja(0, 0.6, 0, 0.06, 0.08, 12.2, P(2, 0.9)); return m; },

  /* ---- gente y animales ---- */
  persona(v = 0) {
    const m = new Malla(), sh = ['#ff5a2a', '#2dffb3', '#a42cff', '#ffc23a'][v % 4], pa = ['#1b4459', '#3a3f4a', '#6b3f16', '#1d4e79'][v % 4], sk = ['#a8754e', '#6b4428', '#f0c9a8', '#c98e62'][v % 4], hc = ['#2b2112', '#1c1c22', '#c49a2c', '#5b4636'][v % 4];
    for (const sx of [-1, 1]) { m.caja(sx * 0.1, 0.45, 0, 0.14, 0.82, 0.16, pa); m.caja(sx * 0.1, 0.04, -0.04, 0.15, 0.08, 0.26, WH); }
    m.caja(0, 0.92, 0, 0.36, 0.16, 0.22, pa); m.caja(0, 1.2, 0, 0.4, 0.44, 0.24, sh); m.caja(0, 1.46, 0, 0.11, 0.08, 0.11, sk);
    m.ico(0, 1.56, 0, 0.13, sk); m.domo(0, 1.57, 0.01, 0.135, 8, 2, hc); m.caja(0, 1.53, 0.09, 0.24, 0.12, 0.06, hc);
    for (const x of [-0.045, 0.045]) m.caja(x, 1.57, -0.125, 0.03, 0.03, 0.02, DK);
    m.caja(-0.25, 1.15, 0, 0.1, 0.5, 0.11, sh); m.caja(-0.25, 0.85, 0, 0.08, 0.12, 0.09, sk);
    m.caja(0.25, 1.25, 0, 0.1, 0.3, 0.11, sh); m.barra(0.25, 1.12, 0, 1.05, -0.24, 0.08, sk);
    m.cilindro(0.25, 1.03, -0.27, 0.045, 0.13, 6, ['#fff6a0', '#d7d06a', '#e8e4c4', '#ff5a2a'][v % 4], 0.3); return m;
  },
  sentado(v = 0) {
    const m = new Malla(), c = ['#ff5a2a', '#a42cff', '#2dbd5a', '#39a0ff'][v % 4], sk = ['#c98e62', '#6b4428', '#f0c9a8', '#a8754e'][v % 4], p = '#1b4459';
    m.caja(0, 0.28, 0, 0.36, 0.5, 0.24, c); m.ico(0, 0.7, 0, 0.15, sk); m.domo(0, 0.74, 0.02, 0.16, 8, 2, '#2b2112');
    for (const sx of [-1, 1]) { m.caja(sx * 0.1, 0.06, -0.22, 0.14, 0.12, 0.46, p); m.caja(sx * 0.1, 0.06, -0.48, 0.14, 0.14, 0.12, WH); m.en(sx * 0.24, 0.45, -0.02, 0, 0.5, 0, 1, 1, 1, q => q.caja(0, -0.2, 0, 0.1, 0.4, 0.1, c)); }
    return m;
  },
  vecino(v = 0) {
    const m = new Malla(), c = ['#ff5a2a', '#2dffb3', '#a42cff'][v % 3];
    m.caja(0, 0.45, 0, 0.32, 0.5, 0.2, '#1b4459'); m.caja(0, 0.95, 0, 0.36, 0.5, 0.22, c); m.ico(0, 1.38, 0, 0.16, '#a8754e'); m.domo(0, 1.42, 0.02, 0.17, 8, 2, '#2b2112');
    m.caja(-0.08, 1.4, -0.15, 0.04, 0.035, 0.02, DK); m.caja(0.08, 1.4, -0.15, 0.04, 0.035, 0.02, DK); m.caja(0, 1.31, -0.155, 0.1, 0.025, 0.02, '#c0191c');
    m.en(-0.22, 1.18, 0, 0, 0, -0.2, 1, 1, 1, q => q.caja(0, -0.24, 0, 0.09, 0.48, 0.1, c)); return m;
  },
  patos() {
    const m = new Malla(), wt = '#f4f1e6', yl = '#ffd23a', or = '#ff8a1a';
    const pato = (x, s, col) => m.en(x, 0, 0, 0, 0, 0, s, s, s, q => {
      q.en(0, 0.14, 0, 0, 0, 0, 1.4, 0.8, 1, b => b.ico(0, 0, 0, 0.17, col));
      q.tri([-0.24, 0.12, -0.06], [-0.24, 0.12, 0.06], [-0.34, 0.24, 0], col);
      q.ico(0.2, 0.27, 0, 0.075, col); q.caja(0.3, 0.26, 0, 0.09, 0.03, 0.06, or);
      for (const sz of [-1, 1]) { q.caja(0.24, 0.29, sz * 0.055, 0.02, 0.02, 0.02, DK); q.caja(0.02, 0.02, sz * 0.06, 0.08, 0.04, 0.04, or); }
    });
    pato(0.5, 1, wt); pato(-0.15, 0.55, yl); pato(-0.7, 0.55, yl); return m;
  },
  pajaro() { const m = new Malla(), b = '#3a3f4a'; m.caja(0, 0, 0, 0.12, 0.1, 0.38, b); m.ico(0, 0.05, -0.22, 0.07, b); m.caja(0, 0.04, -0.3, 0.03, 0.03, 0.07, '#ffb02e'); m.caja(0, 0.02, 0.24, 0.16, 0.02, 0.12, b); for (const sx of [-1, 1]) m.tri([0, 0.02, -0.1], [sx * 0.5, 0.04, 0.06], [0, 0.02, 0.12], '#2d323c'); return m; },
  mascota(k = 'm1', col = '#c9935e', acento = null) {
    const m = new Malla(), c = col, w = '#f4f1e6';
    if (k === 'm1' || k === 'mascota_perrito') {
      const collar = acento || (k === 'mascota_perrito' ? '#e76f51' : '#c0191c');
      m.caja(0, 0.42, 0, 0.26, 0.24, 0.55, c); m.caja(0, 0.58, -0.36, 0.2, 0.2, 0.24, c); m.caja(0, 0.53, -0.5, 0.12, 0.09, 0.1, w); m.caja(0, 0.56, -0.56, 0.06, 0.05, 0.03, DK);
      for (const sx of [-1, 1]) { m.caja(sx * 0.11, 0.66, -0.3, 0.05, 0.16, 0.09, k === 'mascota_perrito' ? '#5b4636' : '#7a4f2a'); m.caja(sx * 0.06, 0.62, -0.48, 0.03, 0.03, 0.02, DK); for (const z of [-0.18, 0.18]) m.caja(sx * 0.09, 0.15, z, 0.07, 0.3, 0.07, c); }
      m.caja(0, 0.5, -0.12, 0.27, 0.05, 0.06, collar);
      if (k === 'mascota_perrito') m.tri([-0.1, 0.48, -0.16], [0.1, 0.48, -0.16], [0, 0.32, -0.22], collar);
    } else if (k === 'm2' || k === 'mascota_gatico') {
      m.caja(0, 0.32, 0, 0.2, 0.2, 0.46, c); m.ico(0, 0.48, -0.3, 0.13, c);
      for (const sx of [-1, 1]) { m.en(sx * 0.07, 0.6, -0.3, 0, 0, sx * -0.2, 1, 1, 1, q => q.cilindro(0, 0, 0, 0.05, 0.11, 4, c, 0, 0)); m.caja(sx * 0.05, 0.5, -0.42, 0.035, 0.03, 0.02, '#ffd23a', 1); for (const z of [-0.15, 0.15]) m.caja(sx * 0.07, 0.12, z, 0.05, 0.24, 0.05, k === 'mascota_gatico' ? '#faf6ee' : c); }
      if (k === 'mascota_gatico') { m.caja(0, 0.31, -0.24, 0.15, 0.15, 0.04, '#faf6ee'); m.caja(0, 0.4, -0.16, 0.22, 0.04, 0.05, acento || '#0e6378'); }
    } else if (k === 'mascota_paloma') {
      const ala = acento || '#6f767d';
      m.en(0, 0, 0, 0, 0, 0, 1.0, 0.85, 1.45, q => q.ico(0, 0, 0, 0.14, c));
      m.ico(0, 0.15, -0.14, 0.085, c); m.caja(0, 0.13, -0.24, 0.04, 0.04, 0.07, '#ffd166', 0.3);
      m.caja(0, 0.03, 0.22, 0.16, 0.025, 0.14, ala);
      for (const sx of [-1, 1]) {
        const a = [0, 0.04, -0.1], b = [sx * 0.44, 0.12, 0.04], d = [0, 0.04, 0.12];
        m.tri(a, b, d, ala); m.tri(a, d, b, ala);
        m.caja(sx * 0.04, 0.17, -0.2, 0.02, 0.02, 0.015, DK);
      }
    } else if (k === 'mascota_mariposa') {
      const borde = acento || '#f4a261';
      m.caja(0, 0, 0, 0.045, 0.05, 0.34, '#1a212b');
      m.ico(0, 0.02, -0.19, 0.038, '#1a212b');
      for (const sx of [-1, 1]) {
        const a1 = [0, 0.02, -0.12], b1 = [sx * 0.44, 0.18, -0.18], c1 = [sx * 0.36, 0.1, 0.06];
        const a2 = [0, 0.02, -0.02], b2 = [sx * 0.36, 0.1, 0.06], c2 = [sx * 0.26, 0.04, 0.22];
        m.tri(a1, b1, c1, c, 0.35); m.tri(a1, c1, b1, c, 0.35);
        m.tri(a2, b2, c2, borde, 0.35); m.tri(a2, c2, b2, borde, 0.35);
        m.caja(sx * 0.03, 0.06, -0.25, 0.015, 0.015, 0.1, '#1a212b');
      }
    } else {
      m.ico(0, 0, 0, 0.13, c, 0, 1.3); m.ico(0, 0.17, -0.06, 0.09, c); m.caja(0, 0.15, -0.16, 0.04, 0.05, 0.06, '#ffc23a'); m.caja(0, -0.2, 0.12, 0.07, 0.04, 0.22, '#c0191c'); for (const sx of [-1, 1]) m.caja(sx * 0.04, 0.2, -0.13, 0.025, 0.025, 0.01, DK);
    }
    return m;
  },
  cometa(v = 0) {
    const m = new Malla(), a = ['#ff2fb3', '#ffc23a', '#39c8ff'][v % 3], b = ['#ffc23a', '#c0191c', '#2dffb3'][v % 3];
    m.tri([0, 1.1, 0], [0.75, 0, 0], [0, 0, 0], a, 0.4); m.tri([0, 1.1, 0], [-0.75, 0, 0], [0, 0, 0], b, 0.4); m.tri([0, -1.4, 0], [0.75, 0, 0], [0, 0, 0], b, 0.4); m.tri([0, -1.4, 0], [-0.75, 0, 0], [0, 0, 0], a, 0.4);
    for (let i = 0; i < 6; i++) m.en(Math.sin(i) * 0.15, -1.6 - i * 0.45, 0, 0, 0, 0.6 * (i % 2 ? 1 : -1), 1, 1, 1, q => q.caja(0, 0, 0, 0.26, 0.08, 0.02, i % 2 ? a : b, 0.4));
    return m;
  },
  globo(v = 0) {
    const m = new Malla(), a = ['#c0191c', '#0e6378'][v % 2], b = ['#ffc23a', '#e8e4c4'][v % 2];
    m.ico(0, 6, 0, 3.4, a, 0.2, 1.15); m.cilindro(0, 3.4, 0, 2.6, 1.0, 10, b, 0.2, 3.1, false); m.cilindro(0, 2.2, 0, 1.2, 1.2, 8, b, 0.2, 2.6, false);
    for (const sx of [-0.4, 0.4]) for (const sz of [-0.4, 0.4]) m.caja(sx, 1.5, sz, 0.03, 1.4, 0.03, DK); m.caja(0, 0.4, 0, 1.0, 0.7, 1.0, '#8a5a32'); return m;
  }
};
