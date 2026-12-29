/* Run City · el repartidor de EMSAY: el cuerpo articulado de Run Scooter (torso, muslos, canillas y brazos) con sus poses por
   vehículo y la cinemática inversa de las piernas (RunRunZero/src/models.js «rider» y render.js «drawPlayer» e «ik»),
   rehecho sobre Three.js a escala real: de pie mide 1,72 m (plan § 5: se nota la diferencia de tamaños).
   - crearPersonaje({ vestuario, vehiculo }) arma el cuerpo y su vehículo (con ruedas que giran).
   - posar(estado) mueve las piernas, los brazos y la inclinación según el vehículo, la velocidad y si va en el aire.
   El frente mira hacia −Z; el origen está en el suelo, entre los pies (o bajo el vehículo). */
import * as THREE from '../three.js';
import { Malla, materialPlano, mallaRueda } from './malla.js';
import { CABEZAS, ESPALDAS, patronRopa } from './vestuario-temporadas.js';   // 25‑dic: el vestuario de las temporadas
import { vehiculo, ESCALA_REAL, EN_LOS_PIES, GRANDES, C } from './vehiculos.js';

export const ALTO_PERSONA = 1.72;
/* de pie, en Run Scooter: cadera a 0,9 y la coronilla del casco 1,05 más arriba */
const ALTO_RS = 0.9 + 0.86 + 0.19;
export const ESCALA_CUERPO = ALTO_PERSONA / ALTO_RS;
const PIERNA_RS = 0.42;
const { DK, WH } = C;

export const VESTUARIO_BASE = Object.freeze({ piel: '#c98e62', pelo: 'corto', colorPelo: '#1b1410', camisa: '#e8e4c4', pantalon: '#1b4459', casco: '#0e6378', pintura: '#0e6378', camisaEmisiva: false, cascoEmisivo: false, pinturaEmisiva: false, accesorio: null, bigote: false, cascoCertificado: false, chalecoReflectivo: false, luzLed: false });

/* modula el brillo de un color hexadecimal para pliegues de tela, costuras y sombras de ropa (regla V8) */
function tono(hex, f) {
  if (typeof hex !== 'string' || !hex.startsWith('#') || hex.length < 7) return hex;
  const ch = i => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * f))).toString(16).padStart(2, '0');
  return '#' + ch(1) + ch(3) + ch(5);
}

/* las piezas del cuerpo adulto articulado (V8: proporciones ~1:7,8, ropa con pliegues y extremidades torneadas; origen en la cadera) */
function piezas(v) {
  const sh = v.camisa, pa = v.pantalon, he = v.casco || (v.cascoCertificado ? '#0e6378' : null), se = v.camisaEmisiva ? 1 : 0, hE = v.cascoEmisivo ? 1 : 0, piel = v.piel, hc = v.colorPelo;
  const shOsc = tono(sh, 0.84), shCla = tono(sh, 1.07), paOsc = tono(pa, 0.84), pielOsc = tono(piel, 0.92), heOsc = he ? tono(he, 0.82) : DK;
  const t = new Malla();

  /* pelvis esculpida, cinturón y hebilla metálica */
  t.en(0, -0.02, 0, 0, 0, 0, 1.14, 1, 0.72, m => m.cilindro(0, 0, 0, 0.146, 0.135, 8, paOsc, 0, 0.14));
  t.en(0, 0.11, 0, 0, 0, 0, 1.13, 1, 0.73, m => m.cilindro(0, 0, 0, 0.144, 0.042, 8, DK));
  t.caja(0, 0.131, -0.108, 0.052, 0.036, 0.016, '#c4b898');

  /* torso atlético en V con paneles de costura, solapa de chaqueta y cuello doblado */
  t.en(0, 0.145, 0, 0, 0, 0, 1.14, 1, 0.68, m => m.cilindro(0, 0, 0, 0.136, 0.435, 8, sh, se, 0.178));
  for (const sx of [-1, 1]) {
    t.en(sx * 0.145, 0.36, 0, 0, 0, sx * 0.09, 1, 1, 1, m => m.caja(0, 0, 0, 0.052, 0.4, 0.165, shOsc, se));
    t.ico(sx * 0.202, 0.54, 0.004, 0.068, shOsc, se, 0.92);
    t.en(sx * 0.055, 0.555, -0.088, 0, 0, sx * 0.35, 1, 1, 1, m => m.caja(0, 0, 0, 0.072, 0.052, 0.042, shCla, se));
  }
  t.caja(0, 0.355, -0.118, 0.032, 0.41, 0.016, shOsc, se);
  t.caja(0, 0.43, -0.112, 0.21, 0.18, 0.02, shCla, se);
  t.en(0, 0.57, 0.01, 0, 0, 0, 1.06, 1, 0.88, m => m.cilindro(0, 0, 0, 0.086, 0.045, 8, shOsc, se, 0.074));

  if (v.patron && !v.chalecoReflectivo) patronRopa(t, v.patron, v.tinta || '#f4c430', v.camisaEmisiva ? 0.9 : 0);

  /* chaleco reflectivo del valle (implemento de seguridad F4: amarillo vial y bandas plateadas reflectivas sin solapes) */
  if (v.chalecoReflectivo) {
    t.en(0, 0.16, 0, 0, 0, 0, 1.24, 1, 0.80, m => m.cilindro(0, 0, 0, 0.148, 0.38, 8, '#f4d35e', 0.24, 0.188));
    t.en(0, 0.15, 0, 0, 0, 0, 1.25, 1, 0.81, m => m.cilindro(0, 0, 0, 0.15, 0.028, 8, '#d4b032'));
    t.caja(0, 0.355, -0.116, 0.245, 0.37, 0.036, '#f4d35e', 0.24);
    t.caja(0, 0.355, -0.136, 0.022, 0.365, 0.014, '#2b333d');
    for (const sx of [-1, 1]) {
      t.en(sx * 0.152, 0.355, 0, 0, 0, sx * 0.09, 1, 1, 1, m => m.caja(0, 0, 0, 0.066, 0.385, 0.186, '#e5c142', 0.22));
      t.en(sx * 0.154, 0.255, 0, 0, 0, sx * 0.09, 1, 1, 1, m => m.caja(0, 0, 0, 0.072, 0.038, 0.194, '#f7fafc', 0.82));
      t.en(sx * 0.158, 0.355, 0, 0, 0, sx * 0.09, 1, 1, 1, m => m.caja(0, 0, 0, 0.072, 0.038, 0.194, '#f7fafc', 0.82));
      t.caja(sx * 0.088, 0.455, -0.14, 0.036, 0.165, 0.014, '#f7fafc', 0.82);
      t.caja(sx * 0.115, 0.555, 0.0, 0.058, 0.028, 0.185, '#f4d35e', 0.24);
    }
    t.en(0, 0.24, 0, 0, 0, 0, 1.27, 1, 0.83, m => m.cilindro(0, 0, 0, 0.156, 0.038, 8, '#f7fafc', 0.82, 0.162));
    t.en(0, 0.34, 0, 0, 0, 0, 1.27, 1, 0.83, m => m.cilindro(0, 0, 0, 0.168, 0.038, 8, '#f7fafc', 0.82, 0.174));
    t.caja(0, 0.255, -0.136, 0.255, 0.038, 0.016, '#f7fafc', 0.82);
    t.caja(0, 0.355, -0.136, 0.255, 0.038, 0.016, '#f7fafc', 0.82);
  }

  /* cuello y cabeza ovalada proporcionada (~13 % de la estatura: sin cabeza de esfera gigante) */
  t.cilindro(0, 0.59, -0.005, 0.054, 0.115, 7, pielOsc, 0, 0.049);
  t.en(0, 0.705, -0.01, 0, 0, 0, 0.86, 1, 0.92, m => m.cilindro(0, 0, 0, 0.068, 0.085, 8, pielOsc, 0, 0.106));
  t.en(0, 0.83, 0, 0, 0, 0, 0.92, 1.12, 1.0, m => m.ico(0, 0, 0, 0.116, piel));
  t.caja(0, 0.805, -0.116, 0.022, 0.042, 0.024, pielOsc);
  for (const sx of [-1, 1]) {
    t.caja(sx * 0.106, 0.818, 0.005, 0.018, 0.044, 0.03, pielOsc);
    t.caja(sx * 0.04, 0.838, -0.108, 0.028, 0.02, 0.016, DK);
    t.caja(sx * 0.042, 0.858, -0.11, 0.036, 0.012, 0.016, hc);
  }

  /* casco urbano ventilado con visera curva (cuando el vestuario o el equipo de seguridad llevan casco) */
  if (he && CABEZAS[v.formaCabeza] && !v.cascoCertificado) CABEZAS[v.formaCabeza](t, he);
  else if (he) {
    t.en(0, 0.888, 0.008, 0, -0.07, 0, 0.98, 1.02, 1.1, m => m.domo(0, 0, 0, 0.146, 10, 3, he, hE));
    t.en(0, 0.892, -0.15, 0, 0.14, 0, 1, 1, 1, m => m.caja(0, 0, 0, 0.21, 0.022, 0.082, heOsc, hE));
    for (const sx of [-0.045, 0.045]) t.caja(sx, 0.975, -0.04, 0.022, 0.022, 0.11, DK);
    t.caja(0, 0.862, 0.132, 0.14, 0.036, 0.03, DK);
    /* casco certificado EMSAY (implemento de seguridad F4): cresta reflectiva, reflejo trasero rojo y correas */
    if (v.cascoCertificado) {
      t.caja(0, 1.022, 0.005, 0.034, 0.026, 0.20, '#f4d35e', 0.55);
      t.caja(0, 0.864, 0.154, 0.082, 0.026, 0.018, '#e63946', 0.88);
      for (const sx of [-1, 1]) {
        t.caja(sx * 0.142, 0.918, -0.005, 0.014, 0.022, 0.095, '#f7fafc', 0.65);
        t.caja(sx * 0.106, 0.785, -0.018, 0.016, 0.125, 0.022, DK);
      }
    }
  }

  /* luz delantera LED 3D (implemento de seguridad F4): foco compacto en casco o arnés pectoral */
  if (v.luzLed) {
    const yL = he ? 0.922 : 0.445, zL = he ? -0.152 : -0.136;
    t.caja(0, yL, zL, 0.058, 0.038, 0.046, '#1b2026');
    t.caja(0, yL, zL - 0.024, 0.042, 0.024, 0.012, '#fff3b0', 0.98);
  }

  /* peinados adaptados a la cabeza adulta */
  const pelo = v.pelo || 'corto';
  if (pelo === 'afro') t.en(0, 0.855, 0.02, 0, 0, 0, 1.05, 1.0, 1.05, m => m.ico(0, 0, 0, 0.152, hc));
  else if (pelo !== 'calvo') {
    t.en(0, 0.86, 0.015, 0, 0, 0, 0.96, 0.86, 1.02, m => m.domo(0, 0, 0, 0.122, 8, 2, hc));
    t.caja(0, 0.805, 0.095, 0.185, 0.11, 0.06, hc);
  }
  if (pelo === 'coleta') { t.caja(0, 0.695, 0.155, 0.064, 0.24, 0.056, hc); t.caja(0, 0.805, 0.148, 0.075, 0.034, 0.042, '#c84b7a'); }
  if (pelo === 'moño') { t.ico(0, 0.965, 0.11, 0.072, hc); t.caja(0, 0.74, 0.12, 0.16, 0.085, 0.045, hc); }
  if (pelo === 'canoso') { for (const x of [-0.11, 0.11]) t.caja(x, 0.82, 0.01, 0.028, 0.085, 0.14, hc); t.caja(0, 0.768, -0.115, 0.095, 0.024, 0.024, hc); }
  if (v.bigote) t.caja(0, 0.77, -0.118, 0.092, 0.024, 0.02, '#e6e6e6');

  /* accesorios de los mentores de Orbe */
  const a = v.accesorio;
  if (a === 'gafas' || a === 'aviador') { t.caja(0, 0.84, -0.118, 0.195, 0.042, 0.018, a === 'aviador' ? '#c49a2c' : '#1b2026', 0.2); }
  if (a === 'banda') t.en(0, 0.885, 0, 0, 0, 0, 0.96, 1, 1.04, m => m.cilindro(0, 0, 0, 0.122, 0.036, 8, '#c84b7a'));
  if (a === 'gorra' || a === 'gorra2') {
    const cg = a === 'gorra' ? '#0e6378' : '#2d8a6e';
    t.en(0, 0.885, 0.005, 0, 0, 0, 0.96, 0.85, 1.04, m => m.domo(0, 0, 0, 0.136, 8, 2, cg));
    t.caja(0, 0.89, -0.155, 0.19, 0.022, 0.125, tono(cg, 0.85));
  }
  if (a === 'boina') t.en(0, 0.955, 0.015, 0, 0, 0.12, 1.05, 0.42, 1.05, m => m.ico(0, 0, 0, 0.14, '#3a3f4a'));
  if (a === 'silbato') t.caja(0.055, 0.49, -0.122, 0.042, 0.034, 0.034, '#d9a432', 0.25);

  /* morral de reparto EMSAY con solapa biselada, franja reflectiva y correas acolchadas */
  if (ESPALDAS[v.espalda]) ESPALDAS[v.espalda](t, v.colorEspalda || '#0e6378');
  else {
    t.caja(0, 0.37, 0.185, 0.32, 0.38, 0.155, '#0e6378');
    t.caja(0, 0.515, 0.192, 0.33, 0.11, 0.165, '#0a4d5e');
    t.caja(0, 0.49, 0.278, 0.32, 0.068, 0.012, '#e8e4c4', 0.45);
    t.caja(0.165, 0.30, 0.185, 0.035, 0.14, 0.085, '#094352');
  }
  for (const x of [-0.115, 0.115]) {
    t.caja(x, 0.39, -0.112, 0.036, 0.41, 0.022, DK);
    t.caja(x, 0.575, 0.02, 0.038, 0.026, 0.24, DK);
  }
  t.caja(0, 0.44, -0.12, 0.22, 0.024, 0.016, '#3a424d');

  /* muslo torneado (más ancho arriba, afinado hacia la rodilla + rótula redondeada) */
  const th = new Malla();
  th.en(0, -0.415, 0, 0, 0, 0, 0.96, 1, 1.04, m => m.cilindro(0, 0, 0, 0.062, 0.425, 8, pa, 0, 0.082));
  th.ico(0, -0.42, -0.006, 0.063, paOsc, 0, 0.92);

  /* pantorrilla torneada, borde de pantalón, tobillera y tenis deportivo de varias piezas */
  const sn = new Malla();
  sn.en(0, -0.385, 0, 0, 0, 0, 0.94, 1, 1.02, m => m.cilindro(0, 0, 0, 0.046, 0.385, 8, pa, 0, 0.063));
  sn.cilindro(0, -0.395, 0, 0.049, 0.032, 8, paOsc, 0, 0.051);
  sn.cilindro(0, -0.422, 0, 0.041, 0.036, 7, '#d8d4c8');
  sn.caja(0, -0.472, -0.046, 0.116, 0.026, 0.252, DK);
  sn.caja(0, -0.448, -0.044, 0.112, 0.03, 0.242, WH);
  sn.caja(0, -0.42, -0.014, 0.104, 0.05, 0.168, tono(pa, 0.72));
  sn.en(0, -0.424, -0.11, 0, 0.18, 0, 1, 1, 1, m => m.caja(0, 0, 0, 0.096, 0.036, 0.084, WH));

  /* brazo torneado con manga, codo, antebrazo afinado y guante urbano */
  const ar = new Malla();
  ar.cilindro(0, -0.255, 0, 0.046, 0.255, 8, sh, se, 0.056);
  ar.cilindro(0, -0.268, 0, 0.049, 0.026, 8, shOsc, se, 0.05);
  ar.ico(0, -0.275, 0, 0.045, pielOsc);
  ar.cilindro(0, -0.485, 0, 0.036, 0.215, 8, piel, 0, 0.045);
  ar.caja(0, -0.525, -0.004, 0.062, 0.074, 0.076, DK);
  ar.caja(0, -0.568, -0.008, 0.054, 0.03, 0.062, piel);

  return { t, th, sn, ar };
}

/* cinemática inversa de una pierna de dos tramos (muslo y canilla de largo L): ángulos de cadera y rodilla */
export function ik(dy, dz, L = PIERNA_RS) {
  let d = Math.hypot(dy, dz); d = Math.min(Math.max(d, 0.05), 2 * L * 0.999);
  const aT = Math.atan2(-dz, -dy), al = Math.acos(Math.min(1, Math.max(-1, d / (2 * L)))), be = Math.acos(Math.min(1, Math.max(-1, (2 * L * L - d * d) / (2 * L * L))));
  return [aT + al, -(Math.PI - be)];
}

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/* la pose articulada para cada vehículo y estado (Ruta 5: caminar, correr, montar, nadar, volar y caer con cuerpo suelto) */
export function pose(id, s) {
  /* empuja: con la dinámica real (3‑dic), el de la patineta y los patines solo empuja mientras acelera o sostiene la velocidad;
     dejándose ir, se desliza quieto (sin s.empujando, como antes: siempre) */
  const cr = s.agachado || 0, ph = s.fase || 0, t = s.tiempo || 0, v = s.rapidez || 0, enSuelo = s.enSuelo !== false, frena = !!s.frenando || s.empujando === false;
  const giro = s.giro || 0, caida = clamp(s.caida || 0, 0, 1);
  let hy, hz = 0, yaw = 0, lean, feet = null, arms, splay = 0.04, twist = 0, roll = 0;
  if (caida > 0.01 && (id === 'foot' || id === 'jetpack')) {
    /* caída con cuerpo suelto (referencia Grand Mountain Adventure): torso y extremidades rebotan sueltos al golpear */
    const w = Math.sin(t * 16), c2 = Math.cos(t * 13);
    hy = 0.52 + 0.38 * (1 - caida);
    lean = 0.65 * caida + 0.22 * w * caida;
    twist = 0.42 * c2 * caida;
    roll = 0.45 * w * caida;
    splay = 0.24 * caida;
    feet = [[0.22 + 0.16 * w * caida, -0.22 * caida], [0.22 - 0.16 * w * caida, 0.26 * caida]];
    arms = [[-0.9 * caida + 0.4 * c2, 0.75 * caida], [-0.9 * caida - 0.4 * c2, -0.75 * caida]];
    return { hy, hz, yaw, lean, twist, roll, feet, arms, splay, de_pie: false };
  }
  if (id === 'foot' || id === 'jetpack') {
    hy = 0.9 - 0.3 * cr; lean = 0.18 + 0.45 * cr;
    if (s.avioneta) {
      hy = 0.84; lean = 0.12;
      feet = [[0.36, -0.22], [0.36, -0.22]];
      arms = [[1.05, 0.14], [1.05, -0.14]];
      twist = clamp(giro * 0.1, -0.18, 0.18);
    } else if (s.lancha) {
      hy = 0.9; lean = 0.16 + clamp(v * 0.01, 0, 0.14); splay = 0.18;
      feet = [[0.06, -0.06], [0.06, 0.06]];
      arms = [[0.88, 0.16], [0.88, -0.16]];
      twist = clamp(giro * 0.12, -0.2, 0.2);
    } else if (s.parapente) {
      hy = 0.86; lean = -0.1; splay = 0.08;
      feet = [[0.34, -0.18], [0.34, -0.18]];
      arms = [[-2.35, 0.42], [-2.35, -0.42]];
      roll = clamp(-giro * 0.16, -0.25, 0.25);
    } else if (s.nadando) {
      const f = t * 5.2; hy = 0.88; lean = 0.06; splay = 0.1;
      feet = [[0.08 + 0.14 * Math.sin(f * 2), 0.12], [0.08 - 0.14 * Math.sin(f * 2), 0.12]];
      arms = [[1.55 + 1.05 * Math.sin(f), 0.24], [1.55 - 1.05 * Math.sin(f), -0.24]];
      twist = 0.2 * Math.sin(f);
    } else if (!enSuelo) {
      feet = [[0.44, -0.2], [0.3, 0.22]];
      arms = id === 'jetpack' ? [[0.35, 0.25], [0.35, -0.25]] : [[-0.55, 0.55], [-0.55, -0.55]];
      lean = 0.15;
    } else if (v < 0.15) {
      feet = [[0.04, -0.02], [0.04, 0.02]];
      arms = [[0.05, 0.08], [0.05, -0.08]];
      lean = 0.05 + 0.45 * cr;
    } else if (v <= 4.6) {
      /* caminar: zancada natural, tronco erguido y braceo relajado */
      const walk = clamp(v / 3.8, 0.18, 1), f = ph * 1.15;
      hy += Math.abs(Math.sin(f)) * 0.028 * walk;
      lean = 0.08 * walk + 0.45 * cr;
      feet = [0, 1].map(i => { const a = f + i * Math.PI; return [0.06 + Math.max(0, -Math.cos(a)) * 0.17 * walk, 0.27 * Math.sin(a) * walk]; });
      arms = [[0.54 * Math.sin(f) * walk, 0.08], [-0.54 * Math.sin(f) * walk, -0.08]];
      twist = -0.08 * Math.sin(f) * walk;
    } else {
      /* correr: inclinación atlética, rodillas altas y braceo enérgico */
      const sprint = clamp((v - 4.2) / 3.2, 0, 1), f = ph * 0.92;
      hy += Math.abs(Math.sin(f)) * (0.03 + 0.035 * sprint);
      lean = 0.14 + 0.22 * sprint + 0.45 * cr;
      feet = [0, 1].map(i => { const a = f + i * Math.PI; return [0.09 + Math.max(0, -Math.cos(a)) * (0.23 + 0.15 * sprint), (0.29 + 0.13 * sprint) * Math.sin(a)]; });
      arms = [[(0.68 + 0.42 * sprint) * Math.sin(f), 0.1], [-(0.68 + 0.42 * sprint) * Math.sin(f), -0.1]];
      twist = -(0.11 + 0.08 * sprint) * Math.sin(f);
    }
  } else if (id === 'scooter') { hy = 0.98 - 0.34 * cr; hz = 0.02; lean = 0.18 + 0.5 * cr; const f = t * 7.5, lift = Math.max(0, Math.cos(f)) * 0.16; feet = [[0.19, -0.06], enSuelo && cr < 0.5 && !frena && v > 0.5 ? [0.07 + lift, 0.2 + 0.25 * Math.sin(f)] : [0.19, 0.2]]; arms = [[0.72 + 0.3 * cr, 0.05], [0.72 + 0.3 * cr, -0.05]]; }
  else if (id === 'escooter') { hy = 1.02 - 0.34 * cr; hz = 0.03; lean = 0.12 + 0.5 * cr; feet = [[0.255, -0.17], [0.255, 0.2]]; arms = [[0.7 + 0.3 * cr, 0.05], [0.7 + 0.3 * cr, -0.05]]; }
  else if (id === 'bike' || id === 'trike' || id === 'ebike') { hy = 1.03 - 0.08 * cr; hz = 0.12; lean = 0.55 + clamp((v - 8) * 0.03, 0, 0.18) + 0.3 * cr; const f = ph * 0.7; feet = [[0.36 - 0.17 * Math.cos(f) + 0.07, -0.02 + 0.17 * Math.sin(f)], [0.36 + 0.17 * Math.cos(f) + 0.07, -0.02 - 0.17 * Math.sin(f)]]; arms = [[1.0, 0.08], [1.0, -0.08]]; }
  else if (id === 'uni') { hy = 1.12 - 0.12 * cr; lean = 0.1 + 0.5 * cr; const f = ph * 1.2; feet = [[0.4 - 0.13 * Math.cos(f), 0.13 * Math.sin(f)], [0.4 + 0.13 * Math.cos(f), -0.13 * Math.sin(f)]]; arms = [[0.2, -0.9 + 0.15 * Math.sin(t * 5)], [0.2, 0.9 + 0.15 * Math.sin(t * 5)]]; splay = 0.1; }
  else if (id === 'moped' || id === 'moto') { const mt = id === 'moto'; hy = (mt ? 0.94 : 0.88) - 0.1 * cr; hz = mt ? 0.2 : 0.28; lean = (mt ? 0.38 : 0.2) + clamp((v - 10) * 0.02, 0, 0.15) + 0.35 * cr; feet = mt ? [[0.4, -0.02], [0.4, -0.02]] : [[0.3, -0.12], [0.3, -0.12]]; arms = [[1.02, 0.1], [1.02, -0.1]]; splay = 0.16; }
  else if (id === 'euc') { hy = 1.02 - 0.34 * cr; lean = 0.1 + 0.5 * cr; feet = [[0.25, -0.02], [0.25, 0.02]]; arms = [[0.3, -0.6], [0.3, 0.6]]; splay = 0.12; }
  else if (id === 'skate' || id === 'long') { hy = 0.9 - 0.3 * cr; yaw = -1.35; lean = 0.15 + 0.4 * cr; arms = [[0.25, 0.95], [0.25, -0.95]]; }
  else { hy = (id === 'inline' ? 1.0 : 0.97) - 0.32 * cr; lean = 0.3 + 0.45 * cr; const f = t * (id === 'inline' ? 5.2 : 6.5) * (frena || v < 0.5 ? 0 : 1); feet = [[0.17 + Math.max(0, -Math.cos(f)) * 0.08, 0.22 * Math.sin(f)], [0.17 + Math.max(0, Math.cos(f)) * 0.08, -0.22 * Math.sin(f)]]; arms = [[0.45 * Math.sin(f), 0.15], [-0.45 * Math.sin(f), -0.15]]; splay = 0.1; }
  if (id !== 'foot' && id !== 'jetpack') {
    twist += clamp(giro * 0.12, -0.22, 0.22);
    if (caida > 0.01) { roll = Math.sin(t * 14) * 0.32 * caida; lean += 0.25 * caida; }
  }
  lean -= (s.freno || 0) * 0.28;
  return { hy, hz, yaw, lean, twist, roll, feet, arms, splay, de_pie: id === 'skate' || id === 'long' };
}

const cacheGeo = new Map();
const geo = (clave, fn) => { let g = cacheGeo.get(clave); if (!g) { g = fn(); cacheGeo.set(clave, g); } return g; };
let materialComun = null;
export const material = () => materialComun || (materialComun = materialPlano({ emision: 0.35, piel: 1 }));
/* el vehículo, con el mismo sombreador: solo cambia lo pulido (malla.js, GLSL_PULIDO) */
let materialPulido = null;
export const materialVehiculo = () => materialPulido || (materialPulido = materialPlano({ emision: 0.35, pulido: 1 }));

/* el personaje con su vehículo; devuelve { raiz, posar, ruedas, alto, id } */
export function crearPersonaje({ vestuario = VESTUARIO_BASE, vehiculo: vid = 'foot', mat = material() } = {}) {
  const v = { ...VESTUARIO_BASE, ...vestuario };
  const kv = ESCALA_REAL[vid] === 'cuerpo' ? ESCALA_CUERPO : ESCALA_REAL[vid];
  const kc = ESCALA_CUERPO / kv;
  const clave = JSON.stringify(v);
  const P = geo('cuerpo:' + clave, () => { const p = piezas(v); return { t: p.t.geometria(), th: p.th.geometria(), sn: p.sn.geometria(), ar: p.ar.geometria() }; });
  const raiz = new THREE.Group(); raiz.name = 'personaje:' + vid;
  const marco = new THREE.Group(); marco.scale.setScalar(kv); raiz.add(marco);
  const ruedas = [], matV = mat === materialComun ? materialVehiculo() : mat;
  let mVeh = null;
  if (vid !== 'foot' && vid !== 'jetpack' && !EN_LOS_PIES.has(vid)) {
    const mv = vehiculo(vid, v.pintura, v.pinturaEmisiva);
    const gv = geo('veh:' + vid + v.pintura + v.pinturaEmisiva, () => mv.geometria());
    mVeh = new THREE.Mesh(gv, matV); mVeh.castShadow = true; marco.add(mVeh);
    for (const r of mv.ruedas) {
      const gr = geo('rueda:' + [r.radio, r.ancho, r.color, r.seg, r.aro && r.aro.r].join(','), () => mallaRueda({ radio: r.radio, ancho: r.ancho, color: r.color, seg: r.seg, aro: r.aro }).geometria());
      const mr = new THREE.Mesh(gr, matV); mr.position.set(r.centro[0], r.centro[1], r.centro[2]); mr.castShadow = true;
      mVeh.add(mr); ruedas.push({ malla: mr, radio: r.radio * kv });
    }
  }
  const cadera = new THREE.Group(); marco.add(cadera);
  const cuerpo = new THREE.Group(); cuerpo.scale.setScalar(kc); cadera.add(cuerpo);
  const piernas = [0, 1].map(i => {
    const muslo = new THREE.Group(); muslo.position.x = i ? 0.095 : -0.095; muslo.rotation.order = 'YXZ'; cuerpo.add(muslo);
    const mM = new THREE.Mesh(P.th, mat); mM.castShadow = true; muslo.add(mM);
    const rodilla = new THREE.Group(); rodilla.position.y = -0.42; rodilla.rotation.order = 'YXZ'; muslo.add(rodilla);
    const mC = new THREE.Mesh(P.sn, mat); mC.castShadow = true; rodilla.add(mC);
    let patin = null;
    if (EN_LOS_PIES.has(vid)) {
      const tobillo = new THREE.Group(); tobillo.position.y = -0.42; tobillo.rotation.order = 'YXZ'; rodilla.add(tobillo);
      const gp = geo('veh:' + vid + v.pintura, () => vehiculo(vid, v.pintura, v.pinturaEmisiva).geometria());
      patin = new THREE.Mesh(gp, mat); patin.position.set(0, -0.09, -0.02); patin.scale.setScalar(1.08); tobillo.add(patin);
      patin.userData.tobillo = tobillo;
    }
    return { muslo, rodilla, patin };
  });
  const torso = new THREE.Group(); torso.rotation.order = 'YXZ'; cuerpo.add(torso);
  const mT = new THREE.Mesh(P.t, mat); mT.castShadow = true; torso.add(mT);
  let mochila = null;
  if (vid === 'jetpack') { const gj = geo('veh:jetpack' + v.pintura, () => vehiculo('jetpack', v.pintura, v.pinturaEmisiva).geometria()); mochila = new THREE.Mesh(gj, mat); torso.add(mochila); }
  const brazos = [0, 1].map(i => { const b = new THREE.Group(); b.position.set(i ? 0.228 : -0.228, 0.56, 0); b.rotation.order = 'YXZ'; torso.add(b); const mb = new THREE.Mesh(P.ar, mat); mb.castShadow = true; b.add(mb); return b; });
  if (GRANDES.has(vid)) cadera.visible = false;
  const L = PIERNA_RS * kc;

  /* estado: { rapidez, fase, tiempo, agachado, enSuelo, frenando, freno, dt } */
  function posar(estado = {}) {
    const p = pose(vid, estado);
    cadera.position.set(0, p.hy, p.hz); cadera.rotation.y = p.yaw;
    for (let i = 0; i < 2; i++) {
      const pi = piernas[i]; let a1, a2, rz = i ? -p.splay : p.splay;
      if (p.feet) { const f = p.feet[i], r = ik(f[0] - p.hy, f[1] - p.hz, L); a1 = r[0]; a2 = r[1]; }
      else { const cr = estado.agachado || 0; a1 = 0.3 + 0.5 * cr; a2 = -0.6 - 0.9 * cr; rz = i ? -0.26 : 0.26; }
      pi.muslo.rotation.set(a1, 0, rz); pi.rodilla.rotation.set(a2, 0, 0);
      if (pi.patin) pi.patin.userData.tobillo.rotation.set(-(a1 + a2), 0, -rz);
    }
    torso.rotation.x = -p.lean;
    torso.rotation.y = p.twist || 0;
    torso.rotation.z = p.roll || 0;
    for (let i = 0; i < 2; i++) brazos[i].rotation.set(p.arms[i][0] + (p.de_pie ? 0 : p.lean * 0.6), 0, p.arms[i][1]);
    const dt = estado.dt || 0, vr = estado.rapidez || 0;
    for (const r of ruedas) r.malla.rotation.x -= vr * dt / Math.max(0.02, r.radio);
  }
  posar({});
  return { raiz, posar, ruedas, id: vid, escalaVehiculo: kv, escalaCuerpo: ESCALA_CUERPO, vehiculo: mVeh };
}

/* el vestuario de Run Scooter (cosmeticos.json + pinturas de prestigio de Orbe → colores del cuerpo) */
export function vestuarioDe(cos, cosmeticos, extraPinturas = []) {
  const busca = (cat, id) => (cosmeticos.categorias[cat] || []).find(c => c.id === id) || cosmeticos.categorias[cat][0];
  const casco = busca('casco', cos.casco), ropa = busca('ropa', cos.ropa), piel = busca('piel', cos.piel), pelo = busca('pelo', cos.pelo);
  const pintExtra = Array.isArray(extraPinturas) ? extraPinturas.find(p => p.id === cos.pintura) : null;
  const pint = pintExtra
    ? { color: (pintExtra.colores && pintExtra.colores[0]) || '#0e6378', especial: pintExtra.id === 'pint_neon_noche' || pintExtra.id === 'pint_cobre_reloj' }
    : busca('pintura', cos.pintura);
  const espalda = (cosmeticos.categorias.espalda || []).find(e => e.id === cos.espalda);
  return { ...VESTUARIO_BASE, formaCabeza: casco.forma || null, patron: ropa.patron || null, tinta: ropa.tinta || null, espalda: espalda?.forma || null, colorEspalda: espalda?.color || null, casco: casco.color, cascoEmisivo: !!casco.especial, camisa: ropa.colores[0], pantalon: ropa.colores[1], camisaEmisiva: !!(ropa.especial || ropa.brilla), pintura: pint.color, pinturaEmisiva: !!pint.especial, piel: piel.color, pelo: pelo.pelo, colorPelo: pelo.color };
}

/* el aspecto de un mentor de Orbe (mentores.json → vestuario) */
export function vestuarioMentor(m) {
  const l = m.aspecto || {};
  return { ...VESTUARIO_BASE, piel: l.skin || VESTUARIO_BASE.piel, pelo: l.hair || 'corto', colorPelo: l.hc || '#1b1410', camisa: l.shirt || m.color, pantalon: '#2b2d33', casco: l.acc === 'casco' ? m.color : null, accesorio: l.acc || null, bigote: !!l.must };
}
