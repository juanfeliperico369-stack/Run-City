/* Run City · los 17 vehículos de Run Scooter (y el tráfico de Orbe) rehechos como generadores de malla.
   - Las mismas formas y colores de RunRunZero/src/models.js (veh) y models2.js (veh2, m2Car, m2Moto, m2Rider):
     se transcribieron sus medidas pieza por pieza sobre el constructor nuevo (comun/modelos/malla.js).
   - A escala real: cada vehículo lleva su factor (ESCALA_REAL) para que su largo sea el de verdad
     (la bici de Run Scooter ya medía 1,75 m; el auto pasa de 3,2 m a 4,1 m y el camión a 5,3 m).
   - Las ruedas van aparte (para girar con Δθ = v · dt / r), salvo en los patines, que van en los pies.
   El frente mira hacia −Z y el suelo está en y = 0. */
import { Malla } from './malla.js';

export const C = { DK: '#1c1c22', GR: '#8a8f96', WH: '#f4f1e6', SKIN: '#c98e62', w: '#2a2a30', cr: '#e8e4c4', teal: '#0e6378', glass: '#bfe6ff', lite: '#fff6c8', red: '#ff2a2a' };
const { DK, GR, WH } = C;

/* factor de escala real por vehículo (multiplica las medidas de Run Scooter); «cuerpo» = va con la escala del personaje */
export const ESCALA_REAL = Object.freeze({ foot: 'cuerpo', quad: 'cuerpo', inline: 'cuerpo', jetpack: 'cuerpo', skate: 0.95, long: 1.1, scooter: 1.15, uni: 0.92, bike: 1.0, trike: 1.1, ebike: 1.03, escooter: 1.15, euc: 0.85, moped: 1.35, moto: 1.1, auto: 1.28, camion: 1.2 });
/* los que van en los pies (se dibuja uno en cada pie) y los grandes (el conductor va adentro) */
export const EN_LOS_PIES = new Set(['quad', 'inline']);
export const GRANDES = new Set(['auto', 'camion']);

const hub = (r, ancho, seg = 8) => ({ r, ancho, seg, color: GR });
/* rueda con su cubo; «aro» es el cubo gris de Run Scooter */
function rueda(m, x, y, z, r, w, col, seg, cubo) { m.rueda(x, y, z, r, w, col, seg, cubo ? { r: cubo.r, seg: cubo.seg, color: cubo.color } : null); }
/* un panel crema con franja azul petróleo, sin letras (los cajones y furgones de EMSAY) */
function panelEmsay(m, a, b, c, d) { m.quad(a, b, c, d, C.cr, 0.25); }

function carro(m, c, e, letrero) {
  const { w, glass, lite, red } = C;
  m.caja(0, 0.47, 0, 1.3, 0.5, 3.2, c, e); m.caja(0, 0.24, 0, 1.24, 0.08, 3.0, DK);
  m.caja(0, 0.91, 0.15, 1.2, 0.42, 1.8, c, e); m.caja(0, 1.125, 0.15, 1.1, 0.03, 1.6, c, e);
  m.caja(0, 0.93, -0.756, 1.08, 0.3, 0.02, glass, 0.3); m.caja(0, 0.93, 1.056, 1.08, 0.3, 0.02, glass, 0.3);
  for (const sx of [-1, 1]) {
    m.caja(sx * 0.605, 0.93, 0.15, 0.02, 0.3, 1.6, glass, 0.3); m.caja(sx * 0.606, 0.93, 0.15, 0.02, 0.32, 0.05, c, e);
    for (const z of [-1.05, 1.05]) rueda(m, sx * 0.56, 0.28, z, 0.28, 0.16, w, 10, hub(0.12, 0.18, 6));
    m.caja(sx * 0.42, 0.56, -1.605, 0.26, 0.12, 0.02, lite, 1); m.caja(sx * 0.45, 0.6, 1.605, 0.22, 0.1, 0.02, red, 1);
  }
  for (const z of [-1.57, 1.57]) m.caja(0, 0.3, z, 1.32, 0.1, 0.06, DK);
  if (letrero) { m.caja(0, 1.15, 0.15, 0.06, 0.05, 0.2, DK); m.caja(0, 1.2, 0.15, 0.62, 0.1, 0.22, C.cr, 0.3); }
}
function moto(m, c, e, cuerpo2) {
  const { w, lite, red } = C;
  for (const z of [-0.62, 0.62]) rueda(m, 0, 0.3, z, 0.3, 0.12, w, 12, hub(0.12, 0.14, 6));
  m.barra(0, 0.3, -0.62, 1.0, -0.4, 0.07, GR); m.caja(0, 0.62, -0.58, 0.16, 0.04, 0.36, c, e);
  m.caja(0, 0.42, 0, 0.3, 0.3, 0.46, GR); m.caja(0, 0.4, 0, 0.32, 0.16, 0.3, DK);
  m.barra(0, 0.55, 0.22, 0.85, -0.4, 0.07, cuerpo2 || DK);
  m.caja(0, 0.78, -0.18, 0.32, 0.22, 0.42, c, e); m.caja(0, 0.78, 0.22, 0.28, 0.08, 0.5, DK);
  m.caja(0, 0.62, 0.32, 0.3, 0.2, 0.4, cuerpo2 || c, cuerpo2 ? 0 : e); m.caja(0, 0.66, 0.7, 0.16, 0.04, 0.34, cuerpo2 || c, cuerpo2 ? 0 : e);
  m.caja(0, 1.02, -0.4, 0.66, 0.04, 0.04, w); m.caja(0, 0.9, -0.47, 0.18, 0.18, 0.1, c, e); m.caja(0, 0.9, -0.525, 0.13, 0.11, 0.02, lite, 1);
  m.caja(0.18, 0.3, 0.38, 0.08, 0.08, 0.6, GR); m.caja(0.18, 0.32, 0.7, 0.09, 0.09, 0.06, DK);
  for (const sx of [-1, 1]) m.caja(sx * 0.2, 0.3, 0.02, 0.12, 0.03, 0.06, DK);
  m.caja(0, 0.7, 0.88, 0.14, 0.06, 0.04, red, 1);
}
/* conductor sentado de las motos del tráfico (de una pieza) */
export function motociclista(m, chaqueta, pantalon, casco, piel) {
  for (const sx of [-1, 1]) { m.barra(sx * 0.12, 0.86, 0.26, 0.66, -0.04, 0.13, pantalon); m.barra(sx * 0.15, 0.66, -0.04, 0.32, 0.04, 0.11, pantalon); m.caja(sx * 0.15, 0.3, -0.02, 0.12, 0.08, 0.2, DK); }
  m.caja(0, 0.88, 0.25, 0.34, 0.14, 0.24, pantalon);
  m.en(0, 0.88, 0.25, 0, -0.45, 0, 1, 1, 1, q => {
    q.caja(0, 0.27, 0, 0.4, 0.5, 0.25, chaqueta); q.caja(0, 0.55, 0, 0.12, 0.08, 0.12, piel); q.ico(0, 0.7, 0, 0.15, piel);
    q.domo(0, 0.71, 0, 0.18, 8, 2, casco); q.caja(0, 0.68, -0.165, 0.28, 0.1, 0.04, DK);
  });
  for (const sx of [-1, 1]) m.barra(sx * 0.25, 1.3, 0.03, 1.03, -0.38, 0.09, chaqueta);
}
/* el cuadro de la bicicleta (Run Scooter lo repite en la bici, la eléctrica y el triciclo) */
function cuadroBici(m, c, e, horquillaZ = -0.42, trasera = 0.52) {
  m.barra(0, 0.36, -0.02, 0.95, horquillaZ, 0.06, c, e); m.barra(0, 0.9, 0.12, 0.95, horquillaZ, 0.055, c, e); m.barra(0, 0.36, -0.02, 0.92, 0.12, 0.055, c, e);
  m.barra(0, 0.36, -0.02, 0.34, trasera, 0.04, c, e); m.barra(0, 0.9, 0.12, 0.34, trasera, 0.04, c, e);
}

/* El vehículo id con su pintura. Devuelve la malla en medidas de Run Scooter: el factor ESCALA_REAL la lleva a metros. */
export function vehiculo(id, pintura = '#0e6378', pinturaEmisiva = false) {
  const c = pintura, e = pinturaEmisiva ? 1 : 0, { w, cr, teal, lite, red } = C;
  const m = new Malla({ separarRuedas: !EN_LOS_PIES.has(id) });
  if (id === 'scooter') {
    m.caja(0, 0.1, 0.02, 0.16, 0.045, 0.66, c, e); m.caja(0, 0.13, 0.34, 0.14, 0.03, 0.12, w);
    rueda(m, 0, 0.09, 0.32, 0.09, 0.05, w, 10); rueda(m, 0, 0.09, -0.32, 0.09, 0.05, w, 10);
    m.barra(0, 0.1, -0.32, 1.0, -0.42, 0.05, c, e); m.caja(0, 1.0, -0.42, 0.54, 0.04, 0.04, w); m.caja(0, 0.98, -0.42, 0.62, 0.06, 0.06, DK);
  } else if (id === 'escooter') {
    m.caja(0, 0.15, 0, 0.22, 0.07, 0.86, c, e); m.caja(0, 0.1, 0, 0.18, 0.06, 0.6, DK);
    rueda(m, 0, 0.12, 0.4, 0.12, 0.07, w, 10); rueda(m, 0, 0.12, -0.42, 0.12, 0.07, w, 10);
    m.barra(0, 0.16, -0.42, 1.05, -0.48, 0.075, c, e); m.caja(0, 1.05, -0.48, 0.56, 0.045, 0.045, w); m.caja(0, 0.82, -0.5, 0.12, 0.08, 0.06, lite, 1);
    m.caja(0, 0.22, 0.46, 0.2, 0.04, 0.1, red, 1);
  } else if (id === 'bike') {
    for (const z of [0.52, -0.52]) rueda(m, 0, 0.34, z, 0.34, 0.04, w, 14, hub(0.08, 0.07, 8));
    cuadroBici(m, c, e); m.barra(0, 0.95, -0.42, 0.34, -0.52, 0.045, c, e);
    m.caja(0, 0.97, 0.14, 0.14, 0.05, 0.26, DK); m.caja(0, 1.05, -0.46, 0.56, 0.04, 0.04, w); m.barra(0, 0.95, -0.42, 1.05, -0.46, 0.04, w);
    m.caja(0, 0.36, -0.02, 0.32, 0.03, 0.06, DK);
    m.caja(0, 0.86, -0.72, 0.42, 0.04, 0.34, GR); for (const sx of [-1, 1]) m.caja(sx * 0.2, 0.96, -0.72, 0.03, 0.2, 0.34, GR); m.caja(0, 0.96, -0.89, 0.42, 0.2, 0.03, GR);
    m.caja(0, 0.95, -0.72, 0.34, 0.14, 0.26, cr); m.caja(0, 1.03, -0.72, 0.3, 0.04, 0.24, teal);
  } else if (id === 'skate') {
    m.caja(0, 0.12, 0, 0.25, 0.035, 0.6, c, e);
    m.en(0, 0.15, -0.36, 0, -0.35, 0, 1, 1, 1, q => q.caja(0, 0, 0, 0.25, 0.035, 0.16, c, e)); m.en(0, 0.15, 0.36, 0, 0.35, 0, 1, 1, 1, q => q.caja(0, 0, 0, 0.25, 0.035, 0.16, c, e));
    m.caja(0, 0.14, 0, 0.24, 0.01, 0.58, DK);
    for (const z of [-0.24, 0.24]) { m.caja(0, 0.085, z, 0.2, 0.04, 0.05, GR); for (const sx of [-1, 1]) rueda(m, sx * 0.11, 0.05, z, 0.05, 0.045, cr, 8); }
  } else if (id === 'trike') {
    for (const sx of [-1, 1]) rueda(m, sx * 0.42, 0.26, -0.62, 0.26, 0.05, w, 12);
    rueda(m, 0, 0.32, 0.55, 0.32, 0.04, w, 14); m.caja(0, 0.33, -0.62, 0.9, 0.05, 0.08, c, e);
    m.caja(0, 0.64, -0.62, 0.86, 0.5, 0.6, teal); m.caja(0, 0.9, -0.62, 0.9, 0.04, 0.64, cr);
    for (const sx of [-1, 1]) panelEmsay(m, [sx * 0.432, 0.45, -0.88], [sx * 0.432, 0.45, -0.36], [sx * 0.432, 0.84, -0.36], [sx * 0.432, 0.84, -0.88]);
    panelEmsay(m, [-0.3, 0.45, -0.922], [0.3, 0.45, -0.922], [0.3, 0.84, -0.922], [-0.3, 0.84, -0.922]);
    cuadroBici(m, c, e, -0.36, 0.55); m.barra(0, 0.36, -0.02, 0.36, -0.34, 0.05, c, e);
    m.caja(0, 0.97, 0.14, 0.14, 0.05, 0.26, DK); m.caja(0, 1.08, -0.4, 0.6, 0.04, 0.04, w); m.barra(0, 0.95, -0.36, 1.08, -0.4, 0.04, w); m.caja(0, 0.36, -0.02, 0.32, 0.03, 0.06, DK);
  } else if (id === 'euc') {
    rueda(m, 0, 0.3, 0, 0.3, 0.1, w, 14, hub(0.12, 0.13, 8));
    for (const sx of [-1, 1]) { m.caja(sx * 0.085, 0.36, 0, 0.05, 0.42, 0.5, c, e); m.caja(sx * 0.15, 0.17, 0, 0.12, 0.025, 0.2, DK); }
    m.caja(0, 0.6, 0, 0.2, 0.06, 0.36, c, e); m.caja(0, 0.45, -0.31, 0.1, 0.05, 0.03, lite, 1); m.caja(0, 0.45, 0.31, 0.1, 0.04, 0.03, red, 1);
  } else if (id === 'long') {
    m.caja(0, 0.13, 0, 0.27, 0.035, 1.0, c, e); m.caja(0, 0.152, 0, 0.26, 0.01, 0.96, DK);
    for (const z of [-0.36, 0.36]) { m.caja(0, 0.09, z, 0.24, 0.04, 0.06, GR); for (const sx of [-1, 1]) rueda(m, sx * 0.13, 0.06, z, 0.06, 0.055, '#ff5a2a', 10); }
  } else if (id === 'inline') {
    m.caja(0, 0.2, 0.02, 0.125, 0.24, 0.27, c, e); m.caja(0, 0.36, 0.07, 0.13, 0.12, 0.15, c, e); m.caja(0, 0.3, 0.075, 0.135, 0.03, 0.155, DK);
    m.caja(0, 0.07, 0, 0.045, 0.05, 0.36, GR); m.caja(0, 0.055, 0.2, 0.05, 0.07, 0.07, DK);
    for (const z of [-0.135, -0.045, 0.045, 0.135]) rueda(m, 0, 0.05, z, 0.05, 0.03, '#39c8ff', 8);
  } else if (id === 'quad') {
    m.caja(0, 0.16, 0.01, 0.13, 0.2, 0.27, c, e); m.caja(0, 0.24, 0.08, 0.12, 0.14, 0.12, c, e); m.caja(0, 0.05, 0, 0.14, 0.03, 0.28, GR); m.caja(0, 0.035, -0.16, 0.06, 0.06, 0.05, '#ff2fb3');
    for (const z of [-0.09, 0.09]) for (const sx of [-1, 1]) rueda(m, sx * 0.065, 0.045, z, 0.045, 0.035, cr, 8);
  } else if (id === 'uni') {
    rueda(m, 0, 0.33, 0, 0.33, 0.06, w, 14, hub(0.08, 0.1, 8));
    for (const sx of [-1, 1]) { m.barra(sx * 0.065, 0.33, 0, 0.7, 0, 0.035, c, e); m.caja(sx * 0.1, 0.33, sx * 0.07, 0.03, 0.03, 0.18, GR); m.caja(sx * 0.15, 0.33, sx * 0.15, 0.09, 0.03, 0.07, DK); }
    m.caja(0, 0.71, 0, 0.17, 0.05, 0.08, c, e); m.barra(0, 0.72, 0, 0.95, 0, 0.04, GR);
    m.caja(0, 0.98, 0, 0.14, 0.05, 0.28, DK); m.caja(0, 0.99, -0.13, 0.1, 0.06, 0.04, c, e);
  } else if (id === 'ebike') {
    for (const z of [0.52, -0.52]) rueda(m, 0, 0.34, z, 0.34, 0.04, w, 14, hub(0.08, 0.07, 8));
    cuadroBici(m, c, e); m.barra(0, 0.95, -0.42, 0.34, -0.52, 0.045, c, e);
    m.caja(0, 0.97, 0.14, 0.14, 0.05, 0.26, DK); m.caja(0, 1.05, -0.46, 0.56, 0.04, 0.04, w); m.barra(0, 0.95, -0.42, 1.05, -0.46, 0.04, w); m.caja(0, 0.36, -0.02, 0.32, 0.03, 0.06, DK);
    m.barra(0, 0.48, -0.1, 0.8, -0.32, 0.11, DK); for (const sx of [-1, 1]) m.caja(sx * 0.057, 0.66, -0.22, 0.01, 0.04, 0.05, '#2dff6a', 1);
    m.caja(0, 0.8, 0.46, 0.2, 0.03, 0.4, GR); for (const sx of [-1, 1]) { m.barra(sx * 0.09, 0.36, 0.56, 0.8, 0.6, 0.025, GR); m.caja(sx * 0.1, 0.83, 0.46, 0.02, 0.05, 0.4, GR); }
    m.barra(0, 0.92, 0.12, 0.8, 0.3, 0.025, GR);
    m.caja(0, 0.92, -0.5, 0.12, 0.09, 0.09, DK); m.caja(0, 0.92, -0.55, 0.09, 0.06, 0.02, lite, 1);
  } else if (id === 'moped') {
    for (const z of [-0.5, 0.5]) rueda(m, 0, 0.2, z, 0.2, 0.1, w, 12, hub(0.08, 0.12, 6));
    m.caja(0, 0.22, -0.02, 0.32, 0.06, 0.64, c, e); m.caja(0, 0.255, -0.02, 0.28, 0.01, 0.58, DK);
    m.caja(0, 0.45, 0.32, 0.34, 0.38, 0.42, c, e); m.caja(0, 0.42, 0.55, 0.14, 0.04, 0.2, c, e);
    m.caja(0, 0.69, 0.3, 0.3, 0.08, 0.42, DK);
    m.en(0, 0.55, -0.36, 0, -0.22, 0, 1, 1, 1, q => q.caja(0, 0, 0, 0.38, 0.62, 0.06, c, e));
    m.barra(0, 0.2, -0.5, 1.0, -0.42, 0.05, GR); m.caja(0, 0.42, -0.5, 0.12, 0.03, 0.3, c, e);
    m.caja(0, 1.0, -0.42, 0.6, 0.04, 0.04, w); m.caja(0, 0.9, -0.44, 0.18, 0.12, 0.08, c, e); m.caja(0, 0.9, -0.485, 0.13, 0.08, 0.02, lite, 1);
    m.caja(0, 0.58, 0.535, 0.16, 0.06, 0.02, red, 1);
  } else if (id === 'moto') {
    moto(m, c, e);
    m.caja(0, 0.79, 0.62, 0.12, 0.04, 0.3, GR);
    m.caja(0, 0.95, 0.62, 0.44, 0.4, 0.42, teal); m.caja(0, 1.0, 0.62, 0.45, 0.07, 0.43, cr); m.caja(0, 1.16, 0.62, 0.46, 0.03, 0.44, teal);
  } else if (id === 'auto') {
    carro(m, c, e, true);
  } else if (id === 'camion') {
    const { glass } = C;
    m.caja(0, 0.3, 0.05, 1.2, 0.16, 4.2, DK);
    m.caja(0, 0.95, -1.6, 1.4, 1.3, 1.2, c, e); m.caja(0, 1.62, -1.6, 1.3, 0.04, 1.1, c, e);
    m.caja(0, 1.3, -2.205, 1.2, 0.45, 0.02, glass, 0.3); for (const sx of [-1, 1]) m.caja(sx * 0.705, 1.3, -1.75, 0.02, 0.42, 0.7, glass, 0.3);
    m.caja(0, 1.15, 0.625, 1.4, 1.7, 3.15, teal); m.caja(0, 1.25, 0.625, 1.41, 0.16, 3.16, cr); m.caja(0, 1.99, 0.625, 1.42, 0.02, 3.17, cr);
    for (const sx of [-1, 1]) {
      for (const z of [-1.5, 1.35]) rueda(m, sx * 0.58, 0.32, z, 0.32, 0.22, w, 10, hub(0.13, 0.24, 6));
      m.caja(sx * 0.5, 0.55, -2.205, 0.26, 0.14, 0.02, lite, 1); m.caja(sx * 0.55, 0.5, 2.205, 0.2, 0.14, 0.02, red, 1);
    }
    m.caja(0, 0.32, -2.15, 1.42, 0.14, 0.1, DK); m.caja(0, 0.3, 2.15, 1.42, 0.12, 0.1, DK);
    m.caja(0, 1.15, 2.202, 0.02, 1.5, 0.01, DK);
  } else if (id === 'jetpack') {
    m.caja(0, 0.4, 0.15, 0.32, 0.42, 0.05, GR);
    for (const sx of [-1, 1]) {
      m.cilindro(sx * 0.11, 0.15, 0.24, 0.09, 0.5, 8, c, e); m.domo(sx * 0.11, 0.65, 0.24, 0.09, 8, 2, GR);
      m.cilindro(sx * 0.11, 0.03, 0.24, 0.075, 0.12, 8, DK, 0, 0.05); m.caja(sx * 0.11, 0.4, 0.24, 0.19, 0.04, 0.19, GR);
      m.caja(sx * 0.15, 0.6, 0, 0.06, 0.03, 0.27, DK); m.caja(sx * 0.15, 0.4, -0.125, 0.06, 0.4, 0.02, DK);
    }
    m.caja(0, 0.3, -0.13, 0.36, 0.05, 0.02, DK);
  } else if (id !== 'foot') {
    throw new RangeError('Vehículo desconocido: ' + id);
  }
  return m;
}

/* ---- el tráfico de Orbe (sin marcas): carros, motos, la moto del Agente Pito, ciclistas y el camión que descarga ---- */
const COL4 = ['#c0191c', '#1d4e79', '#e8c25a', '#2f8a3f'];
const PIEL4 = ['#a8754e', '#6b4428', '#f0c9a8', '#c98e62'];
export function carroTrafico(v) { const m = new Malla({ separarRuedas: false }); carro(m, COL4[v % 4], 0, false); return m; }
/* los carros de las carreras de Run City (N4 del pedido del 13‑dic), en metros y sin letras ni marcas, el frente hacia −z:
   - calle: el carro de siempre con alerón y una franja crema (escala 1,28, como el auto);
   - stock: el de óvalo, más bajo y ancho, con alerón y un panel crema en cada puerta (escala 1,28);
   - formula: el monoplaza de ruedas al aire, con alas, pontones, caja de aire y el arco que protege la cabeza (escala 1). */
export function carroCarrera(pintura = '#0e6378', tipo = 'calle') {
  const m = new Malla({ separarRuedas: false }), c = pintura, { w, cr, lite, red } = C;
  if (tipo === 'formula') {
    m.caja(0, 0.36, 0.25, 0.72, 0.34, 3.0, c); m.caja(0, 0.3, -1.85, 0.34, 0.22, 1.4, c); m.caja(0, 0.24, -2.45, 0.22, 0.14, 0.3, cr);
    m.caja(0, 0.14, -2.7, 1.86, 0.05, 0.42, DK); m.caja(0, 0.2, -2.7, 1.86, 0.04, 0.12, c);
    for (const sx of [-1, 1]) {
      m.caja(sx * 0.62, 0.4, 0.6, 0.5, 0.36, 1.7, c); m.caja(sx * 0.93, 0.22, -2.7, 0.04, 0.2, 0.5, DK); m.caja(sx * 0.52, 0.78, 2.5, 0.04, 0.5, 0.56, DK);
      rueda(m, sx * 0.82, 0.33, -1.6, 0.33, 0.36, w, 12); rueda(m, sx * 0.8, 0.36, 1.75, 0.36, 0.44, w, 12);
    }
    m.caja(0, 0.66, 1.35, 0.46, 0.5, 1.1, c); m.caja(0, 0.98, 2.5, 1.04, 0.06, 0.44, DK); m.caja(0, 1.06, 2.5, 1.04, 0.04, 0.2, c);
    m.caja(0, 0.78, -0.15, 0.05, 0.05, 0.85, DK); m.caja(0, 0.62, -0.55, 0.05, 0.3, 0.05, DK); m.ico(0, 0.74, 0.05, 0.17, cr);
    m.caja(0, 0.5, 2.92, 0.2, 0.1, 0.04, red, 1);
    return m;
  }
  carro(m, c, 0, false);
  if (tipo === 'stock') for (const sx of [-1, 1]) m.caja(sx * 0.66, 0.5, 0.15, 0.02, 0.32, 0.62, cr, 0.25);
  else m.caja(0, 0.73, 0, 0.3, 0.02, 3.24, cr, 0.25);
  m.caja(0, 1.0, 1.5, 1.2, 0.05, 0.28, DK); for (const sx of [-1, 1]) m.caja(sx * 0.5, 0.86, 1.52, 0.05, 0.26, 0.12, DK);
  m.caja(0, 0.38, -1.66, 1.3, 0.08, 0.12, lite, 0.6);
  return m;
}
export function motoTrafico(v) {
  const m = new Malla(); const c = ['#ff5a2a', '#1d4e79', '#a42cff', '#2f8a3f'][v % 4], j = ['#1b4459', '#c0191c', '#3a3f4a', '#c49a2c'][v % 4];
  moto(m, c, 0); motociclista(m, j, '#2b2b33', c, PIEL4[v % 4]); return m;
}
export function motoAgente() {
  const m = new Malla(), wt = '#f4f4f4', bl = '#1d4e9e', uni = '#1b2a4a';
  moto(m, wt, 0, bl);
  for (const sx of [-1, 1]) m.caja(sx * 0.26, 0.62, 0.55, 0.16, 0.3, 0.4, wt);
  for (const sx of [-1, 1]) m.caja(sx * 0.345, 0.62, 0.55, 0.01, 0.08, 0.4, bl);
  m.caja(0, 0.73, -0.18, 0.33, 0.06, 0.43, bl);
  m.caja(0, 1.1, 0.78, 0.04, 0.6, 0.04, GR); m.caja(0, 1.4, 0.78, 0.46, 0.04, 0.08, DK);
  m.caja(-0.12, 1.46, 0.78, 0.2, 0.09, 0.09, '#ff2020', 1); m.caja(0.12, 1.46, 0.78, 0.2, 0.09, 0.09, '#2050ff', 1);
  motociclista(m, uni, uni, wt, C.SKIN); m.caja(0, 1.15, 0.13, 0.3, 0.06, 0.02, '#d6ff3a', 0.6); return m;
}
export function ciclistaTrafico(v) {
  const m = new Malla(), c = ['#ff5a2a', '#2dffb3', '#a42cff', '#ffc23a'][v % 4], w = C.w, sk = '#a8754e';
  for (const z of [0.52, -0.52]) m.rueda(0, 0.34, z, 0.34, 0.04, w, 12);
  m.barra(0, 0.36, -0.02, 0.95, -0.42, 0.06, GR); m.barra(0, 0.9, 0.12, 0.95, -0.42, 0.055, GR); m.barra(0, 0.36, -0.02, 0.92, 0.12, 0.055, GR); m.barra(0, 0.95, -0.42, 0.34, -0.52, 0.045, GR);
  m.caja(0, 1.0, 0.1, 0.34, 0.16, 0.22, DK);
  m.en(0, 1.08, 0.05, 0, -0.5, 0, 1, 1, 1, q => { q.caja(0, 0.3, 0, 0.4, 0.55, 0.26, c); q.ico(0, 0.75, 0, 0.16, sk); q.domo(0, 0.79, 0, 0.18, 8, 2, c, 0); });
  for (const sx of [-1, 1]) { m.barra(sx * 0.1, 1.0, 0.1, 0.62, -0.18, 0.13, DK); m.barra(sx * 0.1, 0.62, -0.18, 0.25, -0.05, 0.11, DK); m.barra(sx * 0.22, 1.42, -0.2, 1.06, -0.46, 0.09, c); }
  return m;
}
export function camionDescargando(v) {
  const m = new Malla(), c = ['#0e6378', '#c0191c', '#c49a2c'][v % 3];
  m.caja(0, 1.35, 1.4, 1.86, 2.1, 11.2, c); m.caja(0, 2.42, 1.4, 1.9, 0.06, 11.25, '#d9d2b0');
  m.caja(0, 1.25, -5.6, 1.86, 1.9, 2.8, c); m.caja(0, 1.65, -7.02, 1.7, 0.8, 0.06, C.glass, 1);
  for (const sx of [-1, 1]) {
    panelEmsay(m, [sx * 0.94, 0.55, 6.8], [sx * 0.94, 0.55, -4.0], [sx * 0.94, 2.25, -4.0], [sx * 0.94, 2.25, 6.8]);
    for (const z of [5, 3.4, -5.4]) m.rueda(sx * 0.82, 0.38, z, 0.38, 0.3, DK, 10);
  }
  panelEmsay(m, [-0.9, 0.5, 7.02], [0.9, 0.5, 7.02], [0.9, 2.3, 7.02], [-0.9, 2.3, 7.02]);
  for (const x of [-0.8, 0.8]) m.caja(x, 0.55, 7.03, 0.2, 0.12, 0.05, '#ff2a2a', 1);
  m.caja(0, 0.28, 7.0, 1.9, 0.12, 0.2, DK);
  return m;
}

/* ---- Ronda 6-dic (§ 2.1 · modo Balance): camión portabicicletas de Las Bicis (0..8 bicis visibles en la plataforma,
   ruedas aparte para girar con Δθ = v·dt/r, frente hacia −Z, apoyado en y = 0, sin logotipos ni marcas ajenas) ---- */
export function camionBicis(bicisCargadas = 6, { separarRuedas = true } = {}) {
  const m = new Malla({ separarRuedas });
  const { w, glass, lite, red } = C;
  const blanco = '#f4faf7', azul = '#186db7', verde = '#26824b', plataforma = '#3a434a';
  const acero = '#7c868e', ambar = '#f2b705', sillin = '#22262b';
  const nBicis = Math.max(0, Math.min(8, Math.round(Number(bicisCargadas) || 0)));

  /* chasis, defensas y 4 ruedas con cubo (mismo apoyo y = 0 que camion) */
  m.caja(0, 0.34, 0.1, 1.32, 0.18, 4.45, DK);
  m.caja(0, 0.34, -2.26, 1.56, 0.16, 0.12, DK);
  m.caja(0, 0.32, 2.38, 1.56, 0.14, 0.12, DK);
  for (const sx of [-1, 1]) {
    for (const z of [-1.52, 1.48]) {
      rueda(m, sx * 0.64, 0.34, z, 0.34, 0.22, w, 10, hub(0.14, 0.24, 6));
    }
    m.caja(sx * 0.54, 0.56, -2.28, 0.28, 0.14, 0.04, lite, 1);
    m.caja(sx * 0.58, 0.54, 2.40, 0.22, 0.14, 0.04, red, 1);
  }

  /* cabina blanca con franja azul/verde, panorámico, espejos y baliza ámbar de servicio */
  m.caja(0, 1.04, -1.58, 1.52, 1.32, 1.32, blanco);
  m.caja(0, 0.72, -1.58, 1.55, 0.22, 1.35, azul);
  m.caja(0, 0.56, -1.58, 1.55, 0.10, 1.35, verde);
  m.caja(0, 1.72, -1.58, 1.42, 0.06, 1.22, blanco);
  m.caja(0, 1.36, -2.25, 1.32, 0.48, 0.03, glass, 0.35);
  for (const sx of [-1, 1]) {
    m.caja(sx * 0.77, 1.36, -1.66, 0.03, 0.44, 0.78, glass, 0.35);
    /* espejo retrovisor */
    m.caja(sx * 0.88, 1.34, -2.02, 0.16, 0.05, 0.05, DK);
    m.caja(sx * 0.94, 1.28, -2.02, 0.06, 0.24, 0.10, DK);
  }
  /* barra de baliza ámbar de operación en vía */
  m.caja(0, 1.80, -1.58, 0.72, 0.08, 0.18, DK);
  m.caja(0, 1.88, -1.58, 0.58, 0.10, 0.14, ambar, 0.85);

  /* plataforma trasera abierta con barandas laterales, rampa trasera plegada y rieles portabicis */
  const yPlat = 0.76, zPlat = 0.74, lPlat = 3.24, wPlat = 1.56;
  m.caja(0, yPlat, zPlat, wPlat, 0.14, lPlat, plataforma);
  /* baranda protectora trasera contra cabina */
  m.caja(0, yPlat + 0.58, zPlat - lPlat * 0.5 + 0.05, wPlat - 0.08, 1.02, 0.08, azul);
  m.caja(0, yPlat + 0.88, zPlat - lPlat * 0.5 + 0.05, wPlat - 0.04, 0.16, 0.10, verde);
  /* barandas laterales bajas con parales y franja verde/azul */
  for (const sx of [-1, 1]) {
    const xb = sx * (wPlat * 0.5 - 0.04);
    m.caja(xb, yPlat + 0.24, zPlat, 0.07, 0.34, lPlat, azul);
    m.caja(xb, yPlat + 0.52, zPlat, 0.06, 0.07, lPlat, verde);
    for (const zp of [-0.65, 0.28, 1.22, 2.24]) {
      m.caja(xb, yPlat + 0.32, zp, 0.08, 0.50, 0.08, acero);
    }
  }
  /* rampa de carga plegada en la compuerta trasera (+Z) */
  m.caja(0, yPlat + 0.32, zPlat + lPlat * 0.5 + 0.04, wPlat - 0.16, 0.56, 0.07, acero);
  m.caja(0, yPlat + 0.32, zPlat + lPlat * 0.5 + 0.08, wPlat - 0.36, 0.10, 0.03, ambar, 0.35);

  /* rieles transversales del bastidor portabicis */
  const zFilas = [-0.42, 0.34, 1.10, 1.86];
  for (const zf of zFilas) {
    m.caja(0, yPlat + 0.09, zf, wPlat - 0.22, 0.05, 0.09, acero);
  }

  /* bicicletas públicas estilizadas cargadas en la plataforma (2 columnas × hasta 4 filas = 8 bicis) */
  for (let i = 0; i < nBicis; i++) {
    const fila = Math.floor(i / 2);
    const col = i % 2 === 0 ? -1 : 1;
    const bx = col * 0.34;
    const bz = zFilas[fila];
    const by = yPlat + 0.12;
    const colCuadro = i % 2 === 0 ? azul : verde;
    /* bici orientada transversal/compacta para caber en la plataforma (ruedas + cuadro + manubrio + canasta) */
    m.en(bx, by, bz, col * 0.14, 0, 0, 0.72, 0.72, 0.72, q => {
      for (const rz of [-0.42, 0.42]) {
        q.en(0, 0.30, rz, 0, 0, Math.PI / 2, 1, 1, 1, r => r.cilindro(0, -0.03, 0, 0.28, 0.06, 8, w));
      }
      q.barra(0, 0.32, 0.0, 0.82, -0.34, 0.06, colCuadro);
      q.barra(0, 0.32, 0.0, 0.78, 0.12, 0.055, colCuadro);
      q.barra(0, 0.32, 0.0, 0.30, 0.42, 0.045, colCuadro);
      q.barra(0, 0.76, 0.12, 0.30, 0.42, 0.045, colCuadro);
      q.barra(0, 0.82, -0.34, 0.30, -0.42, 0.05, acero);
      q.caja(0, 0.84, 0.14, 0.14, 0.05, 0.22, sillin);
      q.caja(0, 0.92, -0.36, 0.46, 0.04, 0.04, sillin);
      q.caja(0, 0.78, -0.52, 0.26, 0.18, 0.20, acero);
    });
  }
  return m;
}

