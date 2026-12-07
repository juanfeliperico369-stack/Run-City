/* Run City · El Metro · Modelo 3D del bus alimentador y bus de corredor (Ronda 6-dic § 2.2 · «los buses alimentadores»):
   - Módulo independiente para cero conflictos con comun/modelos/vehiculos.js.
   - Dos variantes sin marcas ni logotipos ajenos:
       • 'alimentador': bus urbano verde y blanco de rutas alimentadoras (~7,0 m base; × 1,2 = 8,4 m reales);
       • 'corredor': bus de corredor troncal en plata, azul y verde (~8,8 m base; × 1,2 = 10,6 m reales).
   - Soporta puertasAbiertas (abre las hojas derechas +X y enciende luz cálida de abordaje en paradero)
     y separarRuedas: true (4 ruedas independientes para giro real Δθ = v·dt/r).
   - Frente hacia −Z y apoyo exacto en y = 0. */
import { Malla } from './malla.js';
import { C } from './vehiculos.js';

export const VARIANTES_BUS = Object.freeze({
  alimentador: Object.freeze({ largo: 7.0, ancho: 2.1, alto: 2.65, cuerpo: '#f4faf7', banda: '#007c53', acento: '#f2b705' }),
  corredor: Object.freeze({ largo: 8.8, ancho: 2.2, alto: 2.75, cuerpo: '#eef3f5', banda: '#186db7', acento: '#007c53' })
});

export function busAlimentador({ variante = 'alimentador', puertasAbiertas = false, separarRuedas = true } = {}) {
  const cfg = VARIANTES_BUS[variante] || VARIANTES_BUS.alimentador;
  const m = new Malla({ separarRuedas });
  const { DK, GR, w, glass, lite, red } = C;
  const { largo, ancho, alto, cuerpo, banda, acento } = cfg;
  const l2 = largo * 0.5, a2 = ancho * 0.5;
  const vidrioOsc = '#244759', techoPod = '#d5dde0', ambar = '#f2b705', interior = '#ffe29e';
  const rRueda = 0.44;
  const zDel = -l2 + 1.55, zTras = l2 - 1.75;

  /* chasis, defensas y 4 ruedas giratorias apoyadas en y = 0 */
  m.caja(0, 0.42, 0, ancho - 0.14, 0.24, largo - 0.24, DK);
  m.caja(0, 0.42, -l2 - 0.02, ancho + 0.04, 0.22, 0.16, DK);
  m.caja(0, 0.42, l2 + 0.02, ancho + 0.04, 0.22, 0.16, DK);
  for (const sx of [-1, 1]) {
    for (const zr of [zDel, zTras]) {
      m.rueda(sx * (a2 - 0.12), rRueda, zr, rRueda, 0.28, w, 12, { r: 0.19, seg: 6, color: GR });
    }
    /* luces delanteras, direccionales y traseras */
    m.caja(sx * (a2 - 0.34), 0.72, -l2 - 0.02, 0.34, 0.16, 0.05, lite, 1);
    m.caja(sx * (a2 - 0.12), 0.72, -l2 - 0.02, 0.12, 0.14, 0.05, ambar, 0.75);
    m.caja(sx * (a2 - 0.26), 0.80, l2 + 0.02, 0.28, 0.24, 0.05, red, 0.95);
    m.caja(sx * (a2 - 0.26), 1.08, l2 + 0.02, 0.24, 0.12, 0.05, ambar, 0.65);
  }

  /* carrocería principal: franja inferior de identidad, acento y cuerpo superior */
  const yBase = 0.54;
  const hBanda = 0.66;
  const hSup = alto - yBase - hBanda;
  m.caja(0, yBase + hBanda * 0.5, 0, ancho, hBanda, largo, banda);
  m.caja(0, yBase + hBanda + 0.07, 0, ancho + 0.03, 0.14, largo + 0.02, acento, 0.22);
  m.caja(0, yBase + hBanda + 0.14 + (hSup - 0.14) * 0.5, 0, ancho, hSup - 0.14, largo, cuerpo);
  /* remate superior de techo y unidad de aire acondicionado / ventilación */
  m.caja(0, alto + 0.04, 0, ancho - 0.16, 0.08, largo - 0.22, techoPod);
  m.caja(0, alto + 0.18, 0.25, ancho * 0.56, 0.22, largo * 0.36, techoPod);
  m.caja(0, alto + 0.19, 0.25, ancho * 0.44, 0.14, largo * 0.30, GR);

  /* parabrisas panorámico frontal, tablero rutero LED ámbar (sin texto de marcas) y luneta trasera */
  m.caja(0, 1.76, -l2 - 0.01, ancho - 0.22, 0.96, 0.04, glass, 0.34);
  m.caja(0, alto - 0.24, -l2 - 0.02, ancho * 0.56, 0.24, 0.05, DK);
  m.caja(0, alto - 0.24, -l2 - 0.05, ancho * 0.44, 0.12, 0.03, ambar, 0.90);
  m.caja(0, 1.88, l2 + 0.01, ancho - 0.34, 0.72, 0.04, vidrioOsc, 0.24);

  /* espejos retrovisores exteriores en brazos */
  for (const sx of [-1, 1]) {
    m.caja(sx * (a2 + 0.14), 1.98, -l2 + 0.18, 0.28, 0.06, 0.06, DK);
    m.caja(sx * (a2 + 0.24), 1.82, -l2 + 0.14, 0.08, 0.34, 0.14, DK);
  }

  /* ventanales laterales continuos con parales divisorios */
  const yVent = 1.88, hVent = 0.80;
  /* costado izquierdo (−X): ventanales a todo lo largo */
  m.caja(-a2 - 0.01, yVent, 0.08, 0.04, hVent, largo - 0.75, vidrioOsc, 0.26);
  /* costado derecho (+X): ventanales entre puertas de abordaje */
  const zPuerta1 = -l2 + 0.78;
  const zPuerta2 = 0.65;
  m.caja(a2 + 0.01, yVent, (zPuerta1 + zPuerta2) * 0.5, 0.04, hVent, (zPuerta2 - zPuerta1) - 1.05, vidrioOsc, 0.26);
  m.caja(a2 + 0.01, yVent, (zPuerta2 + l2) * 0.5 + 0.16, 0.04, hVent, (l2 - zPuerta2) - 0.95, vidrioOsc, 0.26);
  const nParales = variante === 'corredor' ? 6 : 5;
  for (let i = 0; i < nParales; i++) {
    const zp = -l2 + 1.35 + (i / (nParales - 1)) * (largo - 2.3);
    m.caja(-a2 - 0.02, yVent, zp, 0.05, hVent + 0.04, 0.11, cuerpo);
  }

  /* puertas de pasajeros en el costado derecho (+X): cerradas al ras o abiertas con luz de abordaje */
  for (const zp of [zPuerta1, zPuerta2]) {
    const yP = 1.44, hP = 1.66, wP = 0.92;
    if (puertasAbiertas) {
      /* vano iluminado cálido de acceso y hojas plegadas hacia afuera */
      m.caja(a2 - 0.02, yP, zp, 0.08, hP, wP - 0.06, interior, 0.72);
      m.caja(a2 - 0.06, 0.64, zp, 0.14, 0.10, wP - 0.06, ambar, 0.45);
      for (const sz of [-1, 1]) {
        m.en(a2 + 0.20, yP, zp + sz * (wP * 0.48), sz * 0.35, 0, 0, 1, 1, 1, q => {
          q.caja(0, 0, 0, 0.42, hP, 0.06, banda);
          q.caja(0, 0.32, 0, 0.30, 0.72, 0.08, glass, 0.35);
        });
      }
    } else {
      m.caja(a2 + 0.015, yP, zp, 0.04, hP, wP, DK);
      m.caja(a2 + 0.025, 1.78, zp, 0.04, 0.88, wP - 0.12, glass, 0.30);
      m.caja(a2 + 0.03, yP, zp, 0.04, hP, 0.05, cuerpo);
    }
  }

  return m;
}
