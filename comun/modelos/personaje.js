/* Run City · el repartidor de EMSAY: el cuerpo articulado de Run Scooter (torso, muslos, canillas y brazos) con sus poses por
   vehículo y la cinemática inversa de las piernas (RunRunZero/src/models.js «rider» y render.js «drawPlayer» e «ik»),
   rehecho sobre Three.js a escala real: de pie mide 1,72 m (plan § 5: se nota la diferencia de tamaños).
   - crearPersonaje({ vestuario, vehiculo }) arma el cuerpo y su vehículo (con ruedas que giran).
   - posar(estado) mueve las piernas, los brazos y la inclinación según el vehículo, la velocidad y si va en el aire.
   El frente mira hacia −Z; el origen está en el suelo, entre los pies (o bajo el vehículo). */
import * as THREE from '../three.js';
import { Malla, materialPlano, mallaRueda } from './malla.js';
import { vehiculo, ESCALA_REAL, EN_LOS_PIES, GRANDES, C } from './vehiculos.js';

export const ALTO_PERSONA = 1.72;
/* de pie, en Run Scooter: cadera a 0,9 y la coronilla del casco 1,05 más arriba */
const ALTO_RS = 0.9 + 0.86 + 0.19;
export const ESCALA_CUERPO = ALTO_PERSONA / ALTO_RS;
const PIERNA_RS = 0.42;
const { DK, WH } = C;

export const VESTUARIO_BASE = Object.freeze({ piel: '#c98e62', pelo: 'corto', colorPelo: '#1b1410', camisa: '#e8e4c4', pantalon: '#1b4459', casco: '#0e6378', pintura: '#0e6378', camisaEmisiva: false, cascoEmisivo: false, pinturaEmisiva: false, accesorio: null, bigote: false });

/* las piezas del cuerpo (en medidas de Run Scooter, con el origen en la cadera) */
function piezas(v) {
  const sh = v.camisa, pa = v.pantalon, he = v.casco, se = v.camisaEmisiva ? 1 : 0, hE = v.cascoEmisivo ? 1 : 0, piel = v.piel, hc = v.colorPelo;
  const t = new Malla();
  t.caja(0, 0.06, 0, 0.36, 0.16, 0.22, pa); t.caja(0, 0.36, 0, 0.4, 0.5, 0.24, sh, se); t.caja(0, 0.62, 0, 0.13, 0.08, 0.13, piel);
  t.ico(0, 0.82, 0, 0.165, piel); for (const x of [-0.055, 0.055]) t.caja(x, 0.84, -0.155, 0.04, 0.035, 0.02, DK);
  if (v.casco) { t.domo(0, 0.86, 0, 0.19, 10, 3, he, hE); t.caja(0, 0.88, -0.18, 0.3, 0.035, 0.1, he, hE); }
  const pelo = v.pelo || 'corto';
  if (pelo === 'afro') t.ico(0, 0.8, 0.03, 0.205, hc, 0, 0.95);
  else if (pelo !== 'calvo') t.caja(0, 0.79, 0.12, 0.27, 0.13, 0.08, hc);
  if (pelo === 'coleta') { t.caja(0, 0.66, 0.2, 0.08, 0.28, 0.07, hc); t.caja(0, 0.79, 0.19, 0.09, 0.04, 0.05, '#ff2fb3'); }
  if (pelo === 'moño') { t.ico(0, 0.97, 0.15, 0.09, hc); t.caja(0, 0.7, 0.16, 0.22, 0.1, 0.05, hc); }
  if (pelo === 'canoso') { for (const x of [-0.16, 0.16]) t.caja(x, 0.82, 0.01, 0.04, 0.1, 0.18, hc); t.caja(0, 0.775, -0.165, 0.13, 0.03, 0.03, hc); }
  if (v.bigote) t.caja(0, 0.77, -0.16, 0.12, 0.03, 0.02, '#e6e6e6');
  /* accesorios de los mentores de Orbe (el retrato de Run Scooter los dibujaba en 2D) */
  const a = v.accesorio;
  if (a === 'gafas' || a === 'aviador') { t.caja(0, 0.85, -0.165, 0.26, 0.05, 0.02, a === 'aviador' ? '#c49a2c' : '#111', 0.2); }
  if (a === 'banda') t.caja(0, 0.9, 0, 0.35, 0.05, 0.35, '#ff2fb3');
  if (a === 'gorra' || a === 'gorra2') { t.domo(0, 0.88, 0, 0.18, 8, 2, a === 'gorra' ? '#0e6378' : '#2dffb3'); t.caja(0, 0.9, -0.2, 0.26, 0.025, 0.16, a === 'gorra' ? '#0e6378' : '#2dffb3'); }
  if (a === 'boina') t.ico(0, 0.97, 0.02, 0.17, '#3a3f4a', 0, 0.35);
  if (a === 'silbato') t.caja(0.06, 0.52, -0.13, 0.05, 0.04, 0.04, '#ffc23a', 0.3);
  /* el morral de reparto EMSAY y sus correas */
  t.caja(0, 0.38, 0.2, 0.36, 0.4, 0.18, '#0e6378'); t.caja(0, 0.5, 0.295, 0.36, 0.08, 0.01, '#e8e4c4', 0.5);
  for (const x of [-0.13, 0.13]) t.caja(x, 0.4, -0.125, 0.04, 0.46, 0.02, DK);
  const th = new Malla(); th.caja(0, -0.21, 0, 0.155, 0.44, 0.165, pa);
  const sn = new Malla(); sn.caja(0, -0.2, 0, 0.13, 0.42, 0.14, pa); sn.caja(0, -0.44, -0.05, 0.14, 0.09, 0.26, WH); sn.caja(0, -0.47, -0.05, 0.145, 0.03, 0.265, DK);
  const ar = new Malla(); ar.caja(0, -0.13, 0, 0.11, 0.27, 0.12, sh, se); ar.caja(0, -0.39, 0, 0.09, 0.26, 0.1, piel); ar.caja(0, -0.55, 0, 0.1, 0.09, 0.11, piel);
  return { t, th, sn, ar };
}

/* cinemática inversa de una pierna de dos tramos (muslo y canilla de largo L): ángulos de cadera y rodilla */
export function ik(dy, dz, L = PIERNA_RS) {
  let d = Math.hypot(dy, dz); d = Math.min(Math.max(d, 0.05), 2 * L * 0.999);
  const aT = Math.atan2(-dz, -dy), al = Math.acos(Math.min(1, Math.max(-1, d / (2 * L)))), be = Math.acos(Math.min(1, Math.max(-1, (2 * L * L - d * d) / (2 * L * L))));
  return [aT + al, -(Math.PI - be)];
}

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/* la pose de Run Scooter para cada vehículo: alto y fondo de la cadera, giro, inclinación, pies y brazos */
export function pose(id, s) {
  const cr = s.agachado || 0, ph = s.fase || 0, t = s.tiempo || 0, v = s.rapidez || 0, enSuelo = s.enSuelo !== false, frena = !!s.frenando;
  let hy, hz = 0, yaw = 0, lean, feet = null, arms, splay = 0.04;
  if (id === 'foot' || id === 'jetpack') {
    hy = 0.9 - 0.3 * cr; lean = 0.22 + 0.45 * cr; const run = clamp(v / 9, 0.12, 1), f = ph * 0.9;
    if (!enSuelo) { feet = [[0.44, -0.2], [0.3, 0.22]]; arms = id === 'jetpack' ? [[0.35, 0.25], [0.35, -0.25]] : [[-0.5, 0.5], [-0.5, -0.5]]; }
    else if (v < 0.15) { feet = [[0.04, -0.02], [0.04, 0.02]]; arms = [[0.05, 0.08], [0.05, -0.08]]; lean = 0.05 + 0.45 * cr; }
    else { feet = [0, 1].map(i => { const a = f + i * Math.PI; return [0.08 + Math.max(0, -Math.cos(a)) * 0.3 * run, 0.36 * Math.sin(a) * run]; }); arms = [[0.85 * Math.sin(f) * run, 0.08], [-0.85 * Math.sin(f) * run, -0.08]]; }
  } else if (id === 'scooter') { hy = 0.98 - 0.34 * cr; hz = 0.02; lean = 0.18 + 0.5 * cr; const f = t * 7.5, lift = Math.max(0, Math.cos(f)) * 0.16; feet = [[0.19, -0.06], enSuelo && cr < 0.5 && !frena && v > 0.5 ? [0.07 + lift, 0.2 + 0.25 * Math.sin(f)] : [0.19, 0.2]]; arms = [[0.72 + 0.3 * cr, 0.05], [0.72 + 0.3 * cr, -0.05]]; }
  else if (id === 'escooter') { hy = 1.02 - 0.34 * cr; hz = 0.03; lean = 0.12 + 0.5 * cr; feet = [[0.255, -0.17], [0.255, 0.2]]; arms = [[0.7 + 0.3 * cr, 0.05], [0.7 + 0.3 * cr, -0.05]]; }
  else if (id === 'bike' || id === 'trike' || id === 'ebike') { hy = 1.03 - 0.08 * cr; hz = 0.12; lean = 0.55 + 0.3 * cr; const f = ph * 0.7; feet = [[0.36 - 0.17 * Math.cos(f) + 0.07, -0.02 + 0.17 * Math.sin(f)], [0.36 + 0.17 * Math.cos(f) + 0.07, -0.02 - 0.17 * Math.sin(f)]]; arms = [[1.0, 0.08], [1.0, -0.08]]; }
  else if (id === 'uni') { hy = 1.12 - 0.12 * cr; lean = 0.1 + 0.5 * cr; const f = ph * 1.2; feet = [[0.4 - 0.13 * Math.cos(f), 0.13 * Math.sin(f)], [0.4 + 0.13 * Math.cos(f), -0.13 * Math.sin(f)]]; arms = [[0.2, -0.9 + 0.15 * Math.sin(t * 5)], [0.2, 0.9 + 0.15 * Math.sin(t * 5)]]; splay = 0.1; }
  else if (id === 'moped' || id === 'moto') { const mt = id === 'moto'; hy = (mt ? 0.94 : 0.88) - 0.1 * cr; hz = mt ? 0.2 : 0.28; lean = (mt ? 0.38 : 0.2) + 0.35 * cr; feet = mt ? [[0.4, -0.02], [0.4, -0.02]] : [[0.3, -0.12], [0.3, -0.12]]; arms = [[1.02, 0.1], [1.02, -0.1]]; splay = 0.16; }
  else if (id === 'euc') { hy = 1.02 - 0.34 * cr; lean = 0.1 + 0.5 * cr; feet = [[0.25, -0.02], [0.25, 0.02]]; arms = [[0.3, -0.6], [0.3, 0.6]]; splay = 0.12; }
  else if (id === 'skate' || id === 'long') { hy = 0.9 - 0.3 * cr; yaw = -1.35; lean = 0.15 + 0.4 * cr; arms = [[0.25, 0.95], [0.25, -0.95]]; }
  else { hy = (id === 'inline' ? 1.0 : 0.97) - 0.32 * cr; lean = 0.3 + 0.45 * cr; const f = t * (id === 'inline' ? 5.2 : 6.5) * (frena || v < 0.5 ? 0 : 1); feet = [[0.17 + Math.max(0, -Math.cos(f)) * 0.08, 0.22 * Math.sin(f)], [0.17 + Math.max(0, Math.cos(f)) * 0.08, -0.22 * Math.sin(f)]]; arms = [[0.45 * Math.sin(f), 0.15], [-0.45 * Math.sin(f), -0.15]]; splay = 0.1; }
  lean -= (s.freno || 0) * 0.28;
  return { hy, hz, yaw, lean, feet, arms, splay, de_pie: id === 'skate' || id === 'long' };
}

const cacheGeo = new Map();
const geo = (clave, fn) => { let g = cacheGeo.get(clave); if (!g) { g = fn(); cacheGeo.set(clave, g); } return g; };
let materialComun = null;
export const material = () => materialComun || (materialComun = materialPlano({ emision: 0.35 }));

/* el personaje con su vehículo; devuelve { raiz, posar, ruedas, alto, id } */
export function crearPersonaje({ vestuario = VESTUARIO_BASE, vehiculo: vid = 'foot', mat = material() } = {}) {
  const v = { ...VESTUARIO_BASE, ...vestuario };
  const kv = ESCALA_REAL[vid] === 'cuerpo' ? ESCALA_CUERPO : ESCALA_REAL[vid];
  const kc = ESCALA_CUERPO / kv;
  const clave = JSON.stringify(v);
  const P = geo('cuerpo:' + clave, () => { const p = piezas(v); return { t: p.t.geometria(), th: p.th.geometria(), sn: p.sn.geometria(), ar: p.ar.geometria() }; });
  const raiz = new THREE.Group(); raiz.name = 'personaje:' + vid;
  const marco = new THREE.Group(); marco.scale.setScalar(kv); raiz.add(marco);
  const ruedas = [];
  let mVeh = null;
  if (vid !== 'foot' && vid !== 'jetpack' && !EN_LOS_PIES.has(vid)) {
    const mv = vehiculo(vid, v.pintura, v.pinturaEmisiva);
    const gv = geo('veh:' + vid + v.pintura + v.pinturaEmisiva, () => mv.geometria());
    mVeh = new THREE.Mesh(gv, mat); mVeh.castShadow = true; marco.add(mVeh);
    for (const r of mv.ruedas) {
      const gr = geo('rueda:' + [r.radio, r.ancho, r.color, r.seg, r.aro && r.aro.r].join(','), () => mallaRueda({ radio: r.radio, ancho: r.ancho, color: r.color, seg: r.seg, aro: r.aro }).geometria());
      const mr = new THREE.Mesh(gr, mat); mr.position.set(r.centro[0], r.centro[1], r.centro[2]); mr.castShadow = true;
      mVeh.add(mr); ruedas.push({ malla: mr, radio: r.radio * kv });
    }
  }
  const cadera = new THREE.Group(); marco.add(cadera);
  const cuerpo = new THREE.Group(); cuerpo.scale.setScalar(kc); cadera.add(cuerpo);
  const piernas = [0, 1].map(i => {
    const muslo = new THREE.Group(); muslo.position.x = i ? 0.1 : -0.1; muslo.rotation.order = 'YXZ'; cuerpo.add(muslo);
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
  const brazos = [0, 1].map(i => { const b = new THREE.Group(); b.position.set(i ? 0.255 : -0.255, 0.58, 0); b.rotation.order = 'YXZ'; torso.add(b); const mb = new THREE.Mesh(P.ar, mat); mb.castShadow = true; b.add(mb); return b; });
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
    for (let i = 0; i < 2; i++) brazos[i].rotation.set(p.arms[i][0] + (p.de_pie ? 0 : p.lean * 0.6), 0, p.arms[i][1]);
    const dt = estado.dt || 0, vr = estado.rapidez || 0;
    for (const r of ruedas) r.malla.rotation.x -= vr * dt / Math.max(0.02, r.radio);
  }
  posar({});
  return { raiz, posar, ruedas, id: vid, escalaVehiculo: kv, escalaCuerpo: ESCALA_CUERPO, vehiculo: mVeh };
}

/* el vestuario de Run Scooter (cosmeticos.json → colores del cuerpo) */
export function vestuarioDe(cos, cosmeticos) {
  const busca = (cat, id) => (cosmeticos.categorias[cat] || []).find(c => c.id === id) || cosmeticos.categorias[cat][0];
  const casco = busca('casco', cos.casco), ropa = busca('ropa', cos.ropa), pint = busca('pintura', cos.pintura), piel = busca('piel', cos.piel), pelo = busca('pelo', cos.pelo);
  return { ...VESTUARIO_BASE, casco: casco.color, cascoEmisivo: casco.especial, camisa: ropa.colores[0], pantalon: ropa.colores[1], camisaEmisiva: ropa.especial, pintura: pint.color, pinturaEmisiva: pint.especial, piel: piel.color, pelo: pelo.pelo, colorPelo: pelo.color };
}

/* el aspecto de un mentor de Orbe (mentores.json → vestuario) */
export function vestuarioMentor(m) {
  const l = m.aspecto || {};
  return { ...VESTUARIO_BASE, piel: l.skin || VESTUARIO_BASE.piel, pelo: l.hair || 'corto', colorPelo: l.hc || '#1b1410', camisa: l.shirt || m.color, pantalon: '#2b2d33', casco: l.acc === 'casco' ? m.color : null, accesorio: l.acc || null, bigote: !!l.must };
}
