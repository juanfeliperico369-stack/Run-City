/* Run City · los circuitos de las carreras (N4 del pedido del autor del 13‑dic, docs/PEDIDO-DEL-AUTOR-13DIC.md § 4.2). Lógica pura,
   sin Three.js; la prueba sin navegador es juego/pruebas/circuitos.mjs.
   - trazarCircuito(): un circuito cerrado sobre las calles del mundo, cerca del jugador. Prefiere las avenidas anchas y las
     colectoras, no repite ninguna esquina, no tiene vueltas en U y mide de 1,4 a 3,2 km. Las esquinas se redondean con un arco
     (nada de quiebres en seco) y la línea se muestrea cada 4 m, con su ancho, su curva y la velocidad a la que se toma.
   - La salida va en la recta más larga. En la pista, la zona de adelantamiento va en esa recta, con su punto de detección antes,
     y los pits a la derecha de la salida.
   - Rival: un piloto que corre sobre la línea con la misma dinámica del jugador (juego/src/dinamica.js) y el manejo del motor
     (motor-v6/src/fisica/manejo-carrera.js): frena antes de cada curva lo que le permite su freno, se abre para pasar cuando va en
     el rebufo de otro y vuelve a su carril.
   Las coordenadas son las del mundo: x, z en metros; rumbo 0 hacia +z (x += sen·d, z += cos·d). */
import { pasoDinamico } from './dinamica.js';
import { rebufo, pasoManejo, aplicarDinamica } from './motor.js';

const PASO = 4, limitar = (v, a, b) => (v < a ? a : v > b ? b : v), dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/* la preferencia de cada tipo de vía (más, mejor): las anchas primero */
export const PREFERENCIA = Object.freeze({ avenida: 3, colectora: 2.2, carretera: 1.6, glorieta: 1.1, local: 1 });
/* la calzada de cada tipo de vía, sin los andenes (los datos de Orbe: avenida 26 m con andenes de 6, colectora 13 con 3, local 10,4 con
   2,2): la carrera va por la calzada y las vallas van en su borde */
export const CALZADA = Object.freeze({ avenida: 14, colectora: 7, local: 6, glorieta: 8, carretera: 7 });
const calzadaDe = t => t.calzada_m || CALZADA[t.tipo] || (t.ancho_m || 8) * 0.55;
/** Las vías donde se puede correr: las de carros (con sus puentes), sin las peatonales ni las escaleras. */
export const tramosDeCarrera = tramos => (tramos || []).filter(t => (!t.red || t.red === 'vial') && t.tipo !== 'peatonal' && t.tipo !== 'escalera');

/* una cola de prioridad mínima, para Dijkstra */
class Cola {
  constructor() { this.k = []; this.v = []; }
  get size() { return this.k.length; }
  poner(k, v) { const K = this.k, V = this.v; let i = K.length; K.push(k); V.push(v); while (i) { const p = (i - 1) >> 1; if (K[p] <= k) break; K[i] = K[p]; V[i] = V[p]; i = p; } K[i] = k; V[i] = v; }
  sacar() {
    const K = this.k, V = this.v, k0 = K[0], v0 = V[0], k = K.pop(), v = V.pop(), n = K.length;
    if (n) { let i = 0; for (;;) { let h = 2 * i + 1; if (h >= n) break; if (h + 1 < n && K[h + 1] < K[h]) h++; if (K[h] >= k) break; K[i] = K[h]; V[i] = V[h]; i = h; } K[i] = k; V[i] = v; }
    return [k0, v0];
  }
}

/** El grafo de las vías cerca de centro (a menos de radio): nodos con su posición y aristas con su largo y su peso. */
export function grafoVial(tramos, centro, radio = 1300) {
  const nodos = new Map(), aristas = [];
  const nodo = (id, p) => { let n = nodos.get(id); if (!n) { n = { id, p: [p[0], p[1]], ady: [] }; nodos.set(id, n); } return n; };
  for (const t of tramos || []) {
    if (t.red && t.red !== 'vial') continue;
    const P = t.puntos; if (!t.desde || !t.hasta || t.desde === t.hasta || !P || P.length < 2) continue;
    if (!P.some(p => dist(p, centro) < radio)) continue;
    let L = 0; for (let i = 1; i < P.length; i++) L += dist(P[i - 1], P[i]);
    if (L < 1) continue;
    const k = aristas.length, pref = PREFERENCIA[t.tipo] || 1;
    aristas.push({ k, id: t.id, desde: t.desde, hasta: t.hasta, puntos: P, L, tipo: t.tipo, ancho: calzadaDe(t), peso: L / pref });
    nodo(t.desde, P[0]).ady.push(k); nodo(t.hasta, P[P.length - 1]).ady.push(k);
  }
  return { nodos, aristas };
}

/* el camino más liviano de a a b sin pasar por los nodos prohibidos (Dijkstra); devuelve la lista de aristas o null */
function camino(G, a, b, prohibidos, aristasFuera) {
  const costo = new Map([[a, 0]]), de = new Map(), Q = new Cola(); Q.poner(0, a);
  while (Q.size) {
    const [c, u] = Q.sacar(); if (u === b) break; if (c > (costo.get(u) ?? Infinity)) continue;
    for (const k of G.nodos.get(u).ady) {
      if (aristasFuera.has(k)) continue;
      const e = G.aristas[k], w = e.desde === u ? e.hasta : e.desde;
      if (w !== b && prohibidos.has(w)) continue;
      const cw = c + e.peso;
      if (cw < (costo.get(w) ?? Infinity)) { costo.set(w, cw); de.set(w, k); Q.poner(cw, w); }
    }
  }
  if (!de.has(b)) return null;
  const lista = []; for (let u = b; u !== a;) { const k = de.get(u), e = G.aristas[k]; lista.push(k); u = e.desde === u ? e.hasta : e.desde; }
  return lista.reverse();
}
const nodoCerca = (G, p, fuera) => { let m = null, dm = Infinity; for (const n of G.nodos.values()) { if (fuera.has(n.id)) continue; const d = dist(n.p, p); if (d < dm) { dm = d; m = n; } } return m; };

/* la línea de una arista recorrida desde el nodo u */
const lineaDesde = (e, u) => (e.desde === u ? e.puntos : [...e.puntos].reverse());

/** Suaviza una línea cerrada: la muestrea cada 2 m y le pasa tres veces el promedio de ±r m. Las esquinas quedan como arcos,
 *  también donde las vías traen puntos muy juntos cerca de los cruces (nada de quiebres en seco). */
export function suavizar(P, r = 8) {
  let { pts } = remuestrear(P, 2); const n = pts.length, k = Math.max(1, Math.round(r / 2)), m = 2 * k + 1;
  for (let vez = 0; vez < 3; vez++) {
    const out = new Array(n);
    for (let i = 0; i < n; i++) { let x = 0, z = 0; for (let j = -k; j <= k; j++) { const q = pts[(i + j + n) % n]; x += q[0]; z += q[1]; } out[i] = [x / m, z / m]; }
    pts = out;
  }
  return pts;
}

/** Muestrea una línea cerrada cada paso metros; cada muestra lleva el valor de la muestra original más cercana (anchos). */
export function remuestrear(P, paso = PASO, valores = null) {
  const n = P.length, segs = []; let L = 0;
  for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], l = dist(a, b); segs.push({ a, b, l, i, s: L }); L += l; }
  const N = Math.max(8, Math.round(L / paso)), h = L / N, pts = [], val = []; let j = 0;
  for (let k = 0; k < N; k++) {
    const s = k * h; while (j < segs.length - 1 && segs[j].s + segs[j].l < s) j++;
    const g = segs[j], t = g.l > 0 ? (s - g.s) / g.l : 0;
    pts.push([g.a[0] + (g.b[0] - g.a[0]) * t, g.a[1] + (g.b[1] - g.a[1]) * t]);
    if (valores) val.push(t < 0.5 ? valores[g.i] : valores[(g.i + 1) % n]);
  }
  return { pts, L, h, val };
}

/** Un circuito cerrado cerca de p0, o null si no hay uno bueno. opciones: largo [min, max] en m, radio de búsqueda, rumbo. */
export function trazarCircuito(tramos, p0, { largo = [1400, 3200], radio = 1300, rumbo = 0 } = {}) {
  const G = grafoVial(tramos, p0, radio);
  if (G.aristas.length < 8) return null;
  /* las aristas de salida: las anchas más cerca del jugador */
  const salidas = G.aristas.map(e => ({ e, d: Math.min(...e.puntos.map(p => dist(p, p0))) })).filter(o => o.d < 450)
    .sort((a, b) => a.d / (PREFERENCIA[a.e.tipo] || 1) - b.d / (PREFERENCIA[b.e.tipo] || 1)).slice(0, 4);
  let mejor = null;
  for (const { e: e0 } of salidas) for (const R of [420, 560, 320, 700]) for (const lado of [1, -1]) for (const giroBase of [0, 0.5, -0.5]) {
    const u = e0.desde, v = e0.hasta, pu = G.nodos.get(u).p, pv = G.nodos.get(v).p;
    const dir = Math.atan2(pv[0] - pu[0], pv[1] - pu[1]) + giroBase, mid = [(pu[0] + pv[0]) / 2, (pu[1] + pv[1]) / 2];
    const C = [mid[0] + Math.sin(dir + lado * Math.PI / 2) * R, mid[1] + Math.cos(dir + lado * Math.PI / 2) * R];
    const usados = new Set([u, v]), lista = [e0.k], fuera = new Set([e0.k]);
    let actual = v, bien = true;
    for (const ang of [0.35, 1, 1.65]) {   /* tres metas alrededor del centro, en el sentido de la vuelta */
      const a = dir + lado * Math.PI / 2 + Math.PI + lado * ang * Math.PI;
      const meta = nodoCerca(G, [C[0] + Math.sin(a) * R, C[1] + Math.cos(a) * R], usados);
      if (!meta) { bien = false; break; }
      const c = camino(G, actual, meta.id, usados, fuera);
      if (!c) { bien = false; break; }
      for (const k of c) { const e = G.aristas[k]; lista.push(k); fuera.add(k); actual = e.desde === actual ? e.hasta : e.desde; usados.add(actual); }
    }
    if (!bien) continue;
    usados.delete(u);
    const c = camino(G, actual, u, usados, fuera);
    if (!c) continue;
    for (const k of c) { const e = G.aristas[k]; lista.push(k); actual = e.desde === actual ? e.hasta : e.desde; }
    /* la vuelta: cada nodo una vez (nada de ocho) */
    const nodosVuelta = []; let w = u;
    for (const k of lista) { nodosVuelta.push(w); const e = G.aristas[k]; w = e.desde === w ? e.hasta : e.desde; }
    if (w !== u || new Set(nodosVuelta).size !== nodosVuelta.length) continue;
    const L = lista.reduce((s, k) => s + G.aristas[k].L, 0);
    if (L < largo[0] || L > largo[1]) continue;
    /* la línea y sus giros en las esquinas: ninguno en U */
    const linea = [], anchos = []; w = u;
    for (const k of lista) { const e = G.aristas[k], l = lineaDesde(e, w); for (let i = 0; i < l.length - 1; i++) { linea.push(l[i]); anchos.push(e.ancho); } w = e.desde === w ? e.hasta : e.desde; }
    let enU = false, cerradas = 0;
    for (let i = 0; i < linea.length; i++) {
      const a = linea[(i - 1 + linea.length) % linea.length], b = linea[i], c2 = linea[(i + 1) % linea.length];
      const g = Math.abs(Math.atan2((b[0] - a[0]) * (c2[1] - b[1]) - (b[1] - a[1]) * (c2[0] - b[0]), (b[0] - a[0]) * (c2[0] - b[0]) + (b[1] - a[1]) * (c2[1] - b[1])));
      if (g > 2.35) enU = true; else if (g > 1.3) cerradas++;
    }
    if (enU) continue;
    const anchas = lista.reduce((s, k) => s + G.aristas[k].L * (PREFERENCIA[G.aristas[k].tipo] || 1), 0) / L;
    const puntaje = anchas - 0.06 * cerradas - Math.abs(L - 2200) / 4000;
    if (!mejor || puntaje > mejor.puntaje) mejor = { puntaje, linea, anchos, L, tramos: lista.map(k => G.aristas[k].id) };
  }
  if (!mejor) return null;
  return armarCircuito(mejor.linea, mejor.anchos, { rumbo, tramos: mejor.tramos });
}

/** Arma el circuito desde su línea central (cerrada) y el ancho de la vía en cada punto. */
export function armarCircuito(linea, anchos, { rumbo = 0, tramos = [] } = {}) {
  const P = linea, A = anchos;
  const r = suavizar(P, 8);
  const m = remuestrear(r, PASO), pts = m.pts, N = pts.length;
  /* el ancho de cada muestra: el de la vía más cercana de la línea original */
  const ancho = pts.map(p => { let k = 0, dm = Infinity; for (let i = 0; i < P.length; i++) { const d = dist(P[i], p); if (d < dm) { dm = d; k = i; } } return A[k]; });
  const C = { pts, ancho, N, h: m.h, L: m.L, tramos };
  curvas(C);
  /* la salida: en la recta más larga; la zona de adelantamiento, en esa recta; la detección, 150 m antes */
  const recta = rectaMasLarga(C);
  const s0 = (recta.desde + recta.largo * 0.35) % C.L;
  rotar(C, Math.round(s0 / C.h));
  if (Math.cos(rumboEn(C, 0) - rumbo) < -0.2) invertir(C);
  const r2 = rectaMasLarga(C);
  C.zona = { desde: r2.desde, hasta: (r2.desde + r2.largo * 0.8) % C.L };
  C.deteccion = (r2.desde - 150 + C.L) % C.L;
  C.pits = { desde: (C.L - 90) % C.L, hasta: 60, box: [C.L - 20, 0], lado: 1 };
  return C;
}
function curvas(C) {
  const { pts, N } = C, k = Math.max(2, Math.round(12 / C.h));
  C.radio = new Float64Array(N); C.rumbo = new Float64Array(N);
  for (let i = 0; i < N; i++) {
    const a = pts[(i - k + N) % N], b = pts[i], c = pts[(i + k) % N];
    const ab = dist(a, b), bc = dist(b, c), ca = dist(c, a), cruz = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
    C.radio[i] = cruz < 1e-6 ? 1e4 : Math.min(1e4, ab * bc * ca / (2 * cruz));
    const d = pts[(i + 1) % N]; C.rumbo[i] = Math.atan2(d[0] - b[0], d[1] - b[1]);
  }
}
function rectaMasLarga(C) {
  let mejor = { desde: 0, largo: 0 }, ini = -1;
  for (let j = 0; j < 2 * C.N; j++) {
    const i = j % C.N, recta = C.radio[i] > 180;
    if (recta && ini < 0) ini = j;
    if ((!recta || j === 2 * C.N - 1) && ini >= 0) { const largo = Math.min(C.L, (j - ini) * C.h); if (largo > mejor.largo) mejor = { desde: (ini % C.N) * C.h, largo }; ini = -1; }
  }
  if (!mejor.largo) mejor = { desde: 0, largo: C.L * 0.2 };
  return mejor;
}
function rotar(C, k) { k = ((k % C.N) + C.N) % C.N; C.pts = C.pts.slice(k).concat(C.pts.slice(0, k)); C.ancho = C.ancho.slice(k).concat(C.ancho.slice(0, k)); curvas(C); }
function invertir(C) { C.pts = [C.pts[0], ...C.pts.slice(1).reverse()]; C.ancho = [C.ancho[0], ...C.ancho.slice(1).reverse()]; curvas(C); }
export const rumboEn = (C, s) => C.rumbo[Math.floor(((s % C.L) + C.L) % C.L / C.h) % C.N];

/** El punto de la línea en s (m), corrido d metros a la derecha; con su rumbo. */
export function puntoEn(C, s, d = 0) {
  const u = (((s % C.L) + C.L) % C.L) / C.h, i = Math.floor(u) % C.N, t = u - Math.floor(u), a = C.pts[i], b = C.pts[(i + 1) % C.N];
  const x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, r = Math.atan2(b[0] - a[0], b[1] - a[1]);
  /* la derecha de quien mira hacia rumbo r (x = sen, z = cos) es (cos r, −sen r) */
  return { x: x + Math.cos(r) * d, z: z - Math.sin(r) * d, rumbo: r, ancho: C.ancho[i] };
}
/** Proyecta p sobre la línea, buscando cerca de la última s (o en toda la vuelta): s, d (+ a la derecha) y el ancho. */
export function proyectarEn(C, p, sAntes = null) {
  const N = C.N, desde = sAntes == null ? 0 : Math.floor(sAntes / C.h) - 30, n = sAntes == null ? N : 61;
  let mejor = null;
  for (let j = 0; j < n; j++) {
    const i = ((desde + j) % N + N) % N, a = C.pts[i], b = C.pts[(i + 1) % N], dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz || 1;
    const t = limitar(((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / l2, 0, 1), qx = a[0] + dx * t, qz = a[1] + dz * t, d2 = (p[0] - qx) ** 2 + (p[1] - qz) ** 2;
    if (!mejor || d2 < mejor.d2) { const l = Math.sqrt(l2); mejor = { d2, s: (i + t) * C.h, d: ((p[0] - qx) * dz - (p[1] - qz) * dx) / l, ancho: C.ancho[i], i }; }
  }
  return { s: mejor.s, d: mejor.d, ancho: mejor.ancho, i: mejor.i, fuera: Math.sqrt(mejor.d2) };
}
/** La velocidad a la que se toma cada punto con el agarre a (m/s²) y el tope vmax: √(a·R). */
export function velocidadesCurva(C, agarre, vmax) { const v = new Float64Array(C.N); for (let i = 0; i < C.N; i++) v[i] = Math.min(vmax, Math.sqrt(agarre * C.radio[i])); return v; }

/** Un piloto rival: corre sobre la línea (s) con un carril (d), con la dinámica D del vehículo y el manejo m del motor. */
export class Rival {
  constructor(C, { s = 0, d = 0, D, manejo, habilidad = 1, id = 0, azar = Math.random }) {
    Object.assign(this, { C, s, d, D, m: manejo, habilidad, id, azar, v: 0, w: 0, vueltas: 0, carrilMeta: d, termino: false, tiempo: 0 });
    this.vc = velocidadesCurva(C, D.agarre * 0.92 * habilidad, D.vmax * 1.6);
  }
  get pos() { const p = puntoEn(this.C, this.s, this.d); return { x: p.x, z: p.z, rumbo: p.rumbo, v: this.v }; }
  /* la velocidad que puede llevar aquí para frenar a tiempo en lo que viene (150 m), con la mitad de su freno */
  _meta(D) {
    const C = this.C, b = D.freno * 0.5, i0 = Math.floor(this.s / C.h), n = Math.ceil(Math.max(60, this.v * this.v / (2 * b) + 20) / C.h);
    let v = D.vmax;
    for (let j = 0; j <= n; j++) { const i = (i0 + j) % C.N; v = Math.min(v, Math.sqrt(this.vc[i] * this.vc[i] * this.habilidad + 2 * b * j * C.h)); }
    return v;
  }
  /** un paso: otros son los demás carros ({x, z, rumbo, v}); e, lo del manejo (vuelta, deteccion, zona…) */
  paso(dt, otros, e = {}) {
    if (this.termino) { this.v = Math.max(0, this.v - 4 * dt); this.s = (this.s + this.v * dt) % this.C.L; return null; }
    const yo = this.pos, rb = rebufo(yo, otros, this.m.perfil);
    const x = pasoManejo(this.m, { v: this.v, w: this.w, agarreMax: this.D.agarre }, { nitro: this.m.nitro > 0.6 && Math.abs(this.C.radio[Math.floor(this.s / this.C.h) % this.C.N]) > 300 }, dt, { ...e, rebufo: rb });
    const D = aplicarDinamica(this.D, x), meta = Math.min(this._meta(D), D.vmax * this.habilidad);
    const r = pasoDinamico({ x: 0, z: 0, v: this.v, rumbo: 0, w: 0 }, { avance: limitar(meta / D.vmax, 0, 1), freno: this.v > meta + 1, giro: 0 }, dt, D);
    /* no atravesar al de adelante en el mismo carril: se pone detrás y busca el otro carril */
    let v = r.v, w2 = this.C.ancho[Math.floor(this.s / this.C.h) % this.C.N] / 2 - 1.6;
    if (rb.lider >= 0) {
      const o = otros[rb.lider], al = (o.x - yo.x) * Math.sin(yo.rumbo) + (o.z - yo.z) * Math.cos(yo.rumbo);
      if (al < 9 && v > o.v) { this.carrilMeta = this.d > 0 ? -Math.min(3, w2) : Math.min(3, w2); if (al < 5.2) v = Math.min(v, o.v); }
    } else if (Math.abs(this.d) > 0.3 && this.azar() < dt * 0.25) this.carrilMeta = 0;
    this.carrilMeta = limitar(this.carrilMeta, -w2, w2);
    this.d += limitar(this.carrilMeta - this.d, -1.6 * dt, 1.6 * dt);
    const s1 = this.s + v * dt;
    if (s1 >= this.C.L) this.vueltas++;
    const rumbo0 = yo.rumbo; this.s = s1 % this.C.L; this.v = v;
    const r1 = rumboEn(this.C, this.s); this.w = Math.atan2(Math.sin(r1 - rumbo0), Math.cos(r1 - rumbo0)) / Math.max(dt, 1e-3);
    return x;
  }
}
