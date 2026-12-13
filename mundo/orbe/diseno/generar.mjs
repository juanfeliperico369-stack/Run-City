#!/usr/bin/env node
/* Run City · Orbe · convierte el diseño (orbe.mjs) en los sectores de la ciudad, en el formato versión 1 de Codex.
   Pasos: el agua y el relieve → las vías (principales, glorietas y la rejilla de cada barrio) → los puentes → las ciclovías →
   los cruces (cada corte es un nodo, con su semáforo, cebra o prioridad) → los edificios a lo largo de las calles →
   el relieve ajustado bajo las vías → 24 sectores de 500 m, el índice, un resumen y un plano en SVG.
   Es determinista: la misma semilla da la misma isla (las pruebas lo comprueban).
   Uso: node mundo/orbe/diseno/generar.mjs [carpeta de salida]   (por defecto mundo/orbe/ciudad) */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as G from './geo.mjs';
import * as D from './orbe.mjs';

const { dist, sub, add, mul, norm, perp, dot, corte, distPuntoSegmento, longitud, desplazar, curva, dentro, Rejilla, r2, rp } = G;
const AQUI = path.dirname(fileURLToPath(import.meta.url));

/* ============ 1. El agua ============ */
function cintaDe(pts, anchos) {
  const izq = [], der = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], n = perp(norm(sub(b, a))), w = anchos[i] / 2;
    izq.push(add(pts[i], mul(n, w))); der.push(sub(pts[i], mul(n, w)));
  }
  return [...izq, ...der.reverse()];
}
const circulo = (c, r, n = 16) => Array.from({ length: n }, (_, i) => [c[0] + Math.cos(i / n * Math.PI * 2) * r, c[1] + Math.sin(i / n * Math.PI * 2) * r]);
const RIO_PTS = D.RIO.map(p => [p[0], p[1]]);
export const AGUA = {
  rio: { id: 'rio_mundo', poligono: cintaDe(RIO_PTS, D.RIO.map(p => p[3])), centro: D.RIO },
  canales: D.CANALES.map(c => ({ ...c, poligono: cintaDe(c.puntos, c.puntos.map(() => c.ancho)) })),
  lagunas: D.LAGUNAS.map(l => ({ ...l, poligono: circulo(l.centro, l.radio) }))
};
const POLS_AGUA = [AGUA.rio.poligono, ...AGUA.canales.map(c => c.poligono), ...AGUA.lagunas.map(l => l.poligono)];
/* lo que dice el río en un punto: distancia a su eje, su nivel y su ancho ahí */
export function rioEn(p) {
  let mejor = { d: Infinity, nivel: 0, ancho: 10 };
  for (let i = 1; i < D.RIO.length; i++) {
    const a = D.RIO[i - 1], b = D.RIO[i], { t, punto } = G.proyectar(p, a, b), d = dist(p, punto);
    if (d < mejor.d) mejor = { d, nivel: a[2] + (b[2] - a[2]) * t, ancho: a[3] + (b[3] - a[3]) * t };
  }
  return mejor;
}
const enAgua = (p, margen = 0) => POLS_AGUA.some(pol => dentro(p, pol) || (margen > 0 && G.distPoligono(p, pol) < margen));
const distCosta = p => (dentro(p, D.COSTA) ? 1 : -1) * G.distPoligono(p, D.COSTA);

/* ============ 2. El relieve diseñado ============ */
const suave = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
/* la isla sin agua dulce: la llanura que sube desde la costa, las colinas y los llanos del puerto y del aeropuerto */
export function relieveSeco([x, z]) {
  const dc = distCosta([x, z]);
  if (dc < 0) return Math.max(-8, -1 + dc * 0.08);
  let h = 2 + 13 * suave(dc / 650);
  for (const [cx, cz, A, s] of D.COLINAS) h += A * Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / (2 * s * s));
  for (const l of D.LLANOS) {
    const [x0, z0, x1, z1] = l.caja, dx = Math.max(x0 - x, 0, x - x1), dz = Math.max(z0 - z, 0, z - z1), d = Math.hypot(dx, dz);
    h += (l.altura - h) * (1 - suave(d / l.borde));
  }
  if (dc < 70) h = 0.6 + (h - 0.6) * suave(dc / 70);
  return h;
}
/* el nivel del río y de los canales sale del relieve: 3,5 m por debajo de la llanura y siempre bajando hacia el mar */
{
  let prev = Infinity;
  for (let i = 0; i < D.RIO.length; i++) {
    const p = D.RIO[i], v = dentro([p[0], p[1]], D.COSTA) ? relieveSeco([p[0], p[1]]) - 3.5 : 0;
    prev = Math.max(0, Math.min(v, prev - 0.05)); p[2] = Math.round(prev * 100) / 100;
  }
  for (const c of AGUA.canales) c.nivel = Math.round((Math.min(...c.puntos.map(relieveSeco)) - 1.8) * 100) / 100;
}
const BANCO_RIO = 0.2, BANCO_CANAL = 0.25;
export function relieveBase([x, z]) {
  let h = relieveSeco([x, z]);
  if (distCosta([x, z]) < 0) return h;
  const r = rioEn([x, z]), w = r.ancho / 2;
  if (r.d < w) h = Math.min(h, r.nivel - 1.6);
  else h = Math.min(h, r.nivel + 0.6 + (r.d - w) * BANCO_RIO);
  for (const c of AGUA.canales) {
    let d = Infinity; for (let i = 1; i < c.puntos.length; i++) d = Math.min(d, distPuntoSegmento([x, z], c.puntos[i - 1], c.puntos[i]));
    const w2 = c.ancho / 2; h = d < w2 ? Math.min(h, c.nivel - 1.4) : Math.min(h, c.nivel + 0.7 + (d - w2) * BANCO_CANAL);
  }
  for (const l of AGUA.lagunas) {
    const d = dist([x, z], l.centro); if (d < l.radio + 60) h = d < l.radio ? Math.min(h, l.nivel - 1.2) : Math.min(h, l.nivel + 0.5 + (d - l.radio) * 0.2);
  }
  return h;
}
for (const l of AGUA.lagunas) l.nivel = Math.round((relieveSeco(l.centro) - 1.5) * 10) / 10;

/* ============ 3. Las vías ============ */
const anchoVia = t => D.VIAS[t].calzada + 2 * D.VIAS[t].anden;
const lineas = [];
function agregar(pl, atr) { if (pl.length >= 2 && longitud(pl) > 4) lineas.push({ pts: pl.map(p => [p[0], p[1]]), ...atr }); }
/* quita de una polilínea lo que queda dentro del círculo (para meter las glorietas) */
function fueraDeCirculo(pl, c, r) {
  const piezas = []; let cur = [];
  const fuera = p => dist(p, c) >= r;
  for (let i = 0; i < pl.length; i++) {
    const b = pl[i];
    if (i > 0) {
      const a = pl[i - 1], fa = fuera(a), fb = fuera(b);
      if (fa !== fb) {
        const d = sub(b, a), f = sub(a, c), A = dot(d, d), B = 2 * dot(f, d), C = dot(f, f) - r * r, disc = Math.sqrt(Math.max(0, B * B - 4 * A * C));
        const ts = [(-B - disc) / (2 * A), (-B + disc) / (2 * A)].filter(t => t >= 0 && t <= 1), t = fa ? Math.min(...ts) : Math.max(...ts);
        const p = G.lerp2(a, b, t);
        if (fa) { cur.push(p); piezas.push(cur); cur = []; } else cur.push(p);
      }
    }
    if (fuera(b)) cur.push(b);
  }
  if (cur.length) piezas.push(cur);
  return piezas.filter(p => p.length > 1);
}
const PRINC = new Map();
for (const v of D.PRINCIPALES) {
  let pl = v.curva ? curva(v.puntos, 14) : densificar(v.puntos, 25);
  PRINC.set(v.id, pl);
  let piezas = [pl];
  for (const g of D.GLORIETAS) piezas = piezas.flatMap(p => fueraDeCirculo(p, g.centro, g.radio));
  for (const p of piezas) agregar(p, { red: 'vial', tipo: v.tipo, nombre: v.nombre, via: v.id });
}
function densificar(pts, paso) {
  const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) { const n = Math.max(1, Math.ceil(dist(pts[i - 1], pts[i]) / paso)); for (let k = 1; k <= n; k++) out.push(G.lerp2(pts[i - 1], pts[i], k / n)); }
  return out;
}
for (const g of D.GLORIETAS) { const anillo = circulo(g.centro, g.radio, 32); anillo.push([...anillo[0]]); agregar(anillo, { red: 'vial', tipo: 'glorieta', nombre: g.nombre, via: g.id }); }

/* la rejilla de calles de cada barrio */
const segsPrincipales = [];
for (const l of lineas) for (let i = 1; i < l.pts.length; i++) segsPrincipales.push([l.pts[i - 1], l.pts[i]]);
const rejPrinc = new Rejilla(60); segsPrincipales.forEach(s => rejPrinc.agregar(s, G.caja(s, 30)));
function cercaDePrincipalParalela(a, b) {
  const dir = norm(sub(b, a)), m = G.lerp2(a, b, 0.5);
  for (const [c, d] of rejPrinc.buscar(G.caja([a, b], 30))) {
    const dd = norm(sub(d, c)); if (Math.abs(dot(dir, dd)) < 0.94) continue;
    if (distPuntoSegmento(m, c, d) < 30) return true;
  }
  return false;
}
const protegidos = [...D.HITOS.filter(h => h.huella).map(h => h.huella), ...D.PARQUES.filter(p => p.id !== 'playa').map(p => p.poligono)];
let calleN = 0;
for (const b of D.BARRIOS) {
  const R = b.rejilla; if (!R) continue;
  const ang = R.angulo * Math.PI / 180, u = [Math.cos(ang), Math.sin(ang)], v = perp(u);
  const zona = R.solo || b.poligono, bb = G.caja(zona), diag = Math.hypot(bb[2] - bb[0], bb[3] - bb[1]), c0 = R.origen;
  const familias = [[v, u, R.dx], [u, v, R.dz]];
  for (const [dirLinea, dirPaso, paso] of familias) {
    for (let k = -Math.ceil(diag / paso) - 1; k <= Math.ceil(diag / paso) + 1; k++) {
      const base = add(c0, mul(dirPaso, k * paso)), a0 = add(base, mul(dirLinea, -diag * 1.5)), a1 = add(base, mul(dirLinea, diag * 1.5));
      let pl = densificar([a0, a1], 12);
      if (R.torcer) pl = pl.map((p, i) => add(p, mul(dirPaso, R.torcer * Math.sin(i * 0.9 + k * 1.7))));
      /* recorta la línea al barrio, fuera del agua, de los hitos, de los parques y de las glorietas */
      const trozos = []; let cur = [];
      for (const p of pl) {
        const ok = dentro(p, zona) && G.distPoligono(p, D.COSTA) > 25 && dentro(p, D.COSTA) && !enAgua(p, 12) && !(dentro(p, AGUA.rio.poligono) || G.distPoligono(p, AGUA.rio.poligono) < 26) && !protegidos.some(pol => dentro(p, pol) || G.distPoligono(p, pol) < 8) && !D.GLORIETAS.some(g => dist(p, g.centro) < g.radio + 18);
        if (ok) cur.push(p); else { if (cur.length > 1) trozos.push(cur); cur = []; }
      }
      if (cur.length > 1) trozos.push(cur);
      for (const t of trozos) {
        /* las partes que corren pegadas y paralelas a una vía principal sobran: la principal ya está ahí */
        let sub2 = [], cur2 = [];
        for (let i = 1; i < t.length; i++) { if (cercaDePrincipalParalela(t[i - 1], t[i])) { if (cur2.length > 1) sub2.push(cur2); cur2 = []; } else { if (!cur2.length) cur2.push(t[i - 1]); cur2.push(t[i]); } }
        if (cur2.length > 1) sub2.push(cur2);
        for (const s of sub2) if (longitud(s) > 40) agregar(s, { red: 'vial', tipo: R.tipo, nombre: null, via: 'calle_' + b.id + '_' + (++calleN), barrio: b.id, familia: dirLinea === v ? 'carrera' : 'calle' });
      }
    }
  }
}

/* ============ 4. Las ciclovías ============ */
const ciclos = [];
for (const c of D.CICLOVIAS) {
  let pl;
  if (c.puntos) pl = c.curva ? curva(c.puntos, 12) : densificar(c.puntos, 20);
  else if (c.arco) { const { centro, radio, desde, hasta } = c.arco; pl = []; for (let a = desde; a <= hasta + 1e-6; a += 6) pl.push([centro[0] + Math.cos(a * Math.PI / 180) * radio, centro[1] + Math.sin(a * Math.PI / 180) * radio]); }
  else {
    const base = PRINC.get(c.junto.via); let off = desplazar(base, c.junto.lado * c.junto.d);
    const L = longitud(off), s0 = c.junto.desde || 0, s1 = c.junto.hasta ? (c.junto.hasta < 0 ? L + c.junto.hasta : c.junto.hasta) : L;
    pl = recortarPorLargo(off, s0, s1);
  }
  ciclos.push({ pts: pl, red: 'ciclovia', tipo: c.ancho, nombre: c.nombre, via: c.id, ancho: D.CICLO[c.ancho] });
}
function recortarPorLargo(pl, s0, s1) {
  const out = []; let acc = 0;
  for (let i = 1; i < pl.length; i++) {
    const a = pl[i - 1], b = pl[i], l = dist(a, b);
    if (acc + l >= s0 && acc <= s1) {
      const t0 = Math.max(0, (s0 - acc) / l), t1 = Math.min(1, (s1 - acc) / l);
      if (!out.length) out.push(G.lerp2(a, b, t0));
      out.push(G.lerp2(a, b, t1));
    }
    acc += l;
  }
  return out;
}
/* las ciclovías que no llegan a otra se conectan a la más cercana (una red continua, como pide el validador) */
function conectarCiclos() {
  for (const c of ciclos) {
    for (const extremo of [0, 1]) {
      const p = extremo ? c.pts[c.pts.length - 1] : c.pts[0];
      let mejor = null;
      for (const o of ciclos) { if (o === c) continue; for (let i = 1; i < o.pts.length; i++) { const { punto } = G.proyectar(p, o.pts[i - 1], o.pts[i]), d = dist(p, punto); if (!mejor || d < mejor.d) mejor = { d, punto }; } }
      if (mejor && mejor.d > 0.5 && mejor.d < 70 && !enAgua(G.lerp2(p, mejor.punto, 0.5))) {
        if (extremo) c.pts.push(mejor.punto); else c.pts.unshift(mejor.punto);
      }
    }
  }
}
conectarCiclos();
for (const c of ciclos) if (c.pts.length >= 2) lineas.push(c);

/* ============ 5. Los puentes: lo que cruza el río va a nivel 1; los canales, a nivel 0 con baranda ============ */
const zonaPuente = cintaDe(RIO_PTS, D.RIO.map(p => p[3] + 24));
function partirPorPuentes(l) {
  const piezas = []; let cur = [l.pts[0]], dentroAhora = dentro(l.pts[0], zonaPuente);
  for (let i = 1; i < l.pts.length; i++) {
    const a = l.pts[i - 1], b = l.pts[i], ts = [];
    for (let k = 0; k < zonaPuente.length; k++) { const x = corte(a, b, zonaPuente[k], zonaPuente[(k + 1) % zonaPuente.length]); if (x && x.t > 1e-6 && x.t < 1 - 1e-6) ts.push(x.t); }
    ts.sort((p, q) => p - q);
    for (const t of ts) { const p = G.lerp2(a, b, t); cur.push(p); piezas.push({ pts: cur, puente: dentroAhora }); cur = [p]; dentroAhora = !dentroAhora; }
    cur.push(b);
  }
  piezas.push({ pts: cur, puente: dentroAhora });
  return piezas.filter(p => longitud(p.pts) > 0.5).map(p => ({ ...l, pts: p.pts, nivel: p.puente ? 1 : 0, puente: p.puente ? 'rio' : null }));
}
let todas = lineas.flatMap(partirPorPuentes);
/* un tramo a nivel 1 que no cruza agua de verdad (roza la zona) vuelve a nivel 0 */
todas = todas.map(l => (l.nivel === 1 && !l.pts.some((p, i) => i > 0 && G.fueraDe(l.pts[i - 1], p, AGUA.rio.poligono).length !== 1) ? { ...l, nivel: 0, puente: null } : l));

/* ============ 6. Los cruces: cada corte entre dos líneas al mismo nivel es un nodo ============ */
function nodar(lineasIn) {
  const cortes = lineasIn.map(() => []);
  const segs = []; lineasIn.forEach((l, li) => { for (let i = 1; i < l.pts.length; i++) segs.push({ li, i, a: l.pts[i - 1], b: l.pts[i] }); });
  const rej = new Rejilla(40); segs.forEach(s => rej.agregar(s, G.caja([s.a, s.b], 0.1)));
  for (const s of segs) {
    for (const o of rej.buscar(G.caja([s.a, s.b], 0.1))) {
      if (o === s || (o.li === s.li && Math.abs(o.i - s.i) <= 1)) continue;
      if (o.li < s.li || (o.li === s.li && o.i < s.i)) continue;
      if ((lineasIn[s.li].nivel || 0) !== (lineasIn[o.li].nivel || 0)) continue;
      const x = corte(s.a, s.b, o.a, o.b); if (!x) continue;
      cortes[s.li].push({ s: s.i - 1 + x.t, p: x.punto }); cortes[o.li].push({ s: o.i - 1 + x.u, p: x.punto });
    }
  }
  /* uniones en T: un extremo que cae a menos de 3 m de otra línea se pega a ella y la parte */
  lineasIn.forEach((l, li) => {
    for (const p of [l.pts[0], l.pts[l.pts.length - 1]]) {
      let mejor = null;
      for (const o of rej.buscar(G.caja([p], 3.5))) {
        if (o.li === li || (lineasIn[o.li].nivel || 0) !== (l.nivel || 0)) continue;
        const { t, punto } = G.proyectar(p, o.a, o.b), d = dist(p, punto);
        if (d < 3 && (!mejor || d < mejor.d)) mejor = { d, o, t, punto };
      }
      if (mejor) { cortes[mejor.o.li].push({ s: mejor.o.i - 1 + mejor.t, p: mejor.punto }); if (mejor.d > 1e-6) { if (p === l.pts[0]) l.pts[0] = mejor.punto; else l.pts[l.pts.length - 1] = mejor.punto; } }
    }
  });
  return cortes;
}
let cortes = nodar(todas);

/* agrupa puntos cercanos en nodos (a menos de 1,5 m son el mismo cruce) */
const rejNodos = new Rejilla(10), nodos = [];
function nodoEn(p, crear = true) {
  for (const n of rejNodos.buscar(G.caja([p], 1.5))) if (dist(n.p, p) < 1.5) return n;
  if (!crear) return null;
  const n = { id: null, p: [...p], tramos: [], redes: new Set(), tipos: new Set() };
  nodos.push(n); rejNodos.agregar(n, G.caja([p], 0)); return n;
}
const tramos = [];
todas.forEach((l, li) => {
  const marcas = [{ s: 0, p: l.pts[0] }, ...cortes[li], { s: l.pts.length - 1, p: l.pts[l.pts.length - 1] }].sort((a, b) => a.s - b.s);
  const unicas = []; for (const m of marcas) if (!unicas.length || dist(unicas[unicas.length - 1].p, m.p) > 1.5) unicas.push(m); else if (m.s === l.pts.length - 1) unicas[unicas.length - 1] = m;
  for (let k = 1; k < unicas.length; k++) {
    const A = unicas[k - 1], B = unicas[k], pts = [A.p];
    for (let i = Math.floor(A.s) + 1; i <= Math.ceil(B.s) - 1; i++) if (i > A.s + 1e-9 && i < B.s - 1e-9) pts.push(l.pts[i]);
    pts.push(B.p);
    const na = nodoEn(A.p), nb = nodoEn(B.p); if (na === nb) continue;
    tramos.push({ ...l, na, nb, pts });
  }
});

/* ============ 7. Limpieza y continuidad de cada red ============ */
function limpiarPuntos(t) {
  const pts = [t.na.p];
  for (let i = 1; i < t.pts.length - 1; i++) { const q = t.pts[i]; if (dist(q, pts[pts.length - 1]) > 0.8 && dist(q, t.nb.p) > 0.8) pts.push(q); }
  pts.push(t.nb.p);
  /* sin devolverse: quita vértices que forman un pico de ida y vuelta */
  for (let i = 1; i < pts.length - 1; i++) { const a = norm(sub(pts[i], pts[i - 1])), b = norm(sub(pts[i + 1], pts[i])); if (dot(a, b) < -0.2) { pts.splice(i, 1); i = Math.max(0, i - 2); } }
  const r = pts.map(rp), out = [r[0]];
  for (let i = 1; i < r.length; i++) { if (dist(r[i], out[out.length - 1]) > 0.05) out.push(r[i]); else if (i === r.length - 1) out[out.length - 1] = r[i]; }
  if (out.length < 2) out.push(rp(t.nb.p));
  t.pts = out;
}
for (const t of tramos) limpiarPuntos(t);
let vivos = tramos.filter(t => longitud(t.pts) > 1);
/* duplicados de la misma red entre los mismos nodos: queda uno */
{ const vistos = new Map(); vivos = vivos.filter(t => { const k = t.red + ':' + [nodos.indexOf(t.na), nodos.indexOf(t.nb)].sort().join('-'); if (vistos.has(k)) return false; vistos.set(k, t); return true; }); }
function componentes(red) {
  const ts = vivos.filter(t => t.red === red), ady = new Map();
  for (const t of ts) { for (const [a, b] of [[t.na, t.nb], [t.nb, t.na]]) { if (!ady.has(a)) ady.set(a, []); ady.get(a).push(b); } }
  const comp = new Map(); let k = 0;
  for (const n of ady.keys()) { if (comp.has(n)) continue; const pila = [n]; comp.set(n, k); while (pila.length) { const x = pila.pop(); for (const y of ady.get(x)) if (!comp.has(y)) { comp.set(y, k); pila.push(y); } } k++; }
  const tam = new Map(); for (const c of comp.values()) tam.set(c, (tam.get(c) || 0) + 1);
  const mayor = [...tam.entries()].sort((a, b) => b[1] - a[1])[0][0];
  return { comp, mayor, ts };
}
const descartes = { vial: 0, ciclovia: 0 };
for (const red of ['vial', 'ciclovia']) {
  const { comp, mayor, ts } = componentes(red);
  for (const t of ts) if (comp.get(t.na) !== mayor) { t.fuera = true; descartes[red]++; }
}
vivos = vivos.filter(t => !t.fuera);

/* ============ 8. Alturas, cruces y nombres de los nodos ============ */
const usados = new Set(); vivos.forEach(t => { usados.add(t.na); usados.add(t.nb); });
const nodosVivos = nodos.filter(n => usados.has(n));
const g0 = Object.entries(D.NODOS_G0);
let nid = 0;
for (const n of nodosVivos) {
  n.p = rp(n.p);
  const ref = g0.find(([, q]) => dist(q, n.p) < 12);
  n.id = ref && !nodosVivos.some(m => m !== n && m.id === ref[0]) ? ref[0] : 'n' + (++nid);
  n.altura = r2(relieveBase(n.p));
}
for (const t of vivos) { t.na.tramos.push(t); t.nb.tramos.push(t); t.na.redes.add(t.red); t.nb.redes.add(t.red); t.na.tipos.add(t.tipo); t.nb.tipos.add(t.tipo); }
/* un nodo en un puente (a nivel 1, sin tierra debajo) toma la altura de la recta entre los estribos */
for (const n of nodosVivos) {
  if (n.tramos.length && n.tramos.every(t => t.nivel === 1)) { const t = n.tramos[0], o = t.na === n ? t.nb : t.na; n.altura = r2(Math.max(n.altura, relieveBase(o.p))); }
}
for (const n of nodosVivos) {
  const viales = n.tramos.filter(t => t.red === 'vial'), ciclo = n.tramos.filter(t => t.red === 'ciclovia');
  const grandes = viales.filter(t => t.tipo === 'avenida' || t.tipo === 'colectora').length;
  if (viales.length && ciclo.length) n.cruce = grandes ? 'semaforo' : 'cebra';
  else if (viales.length >= 3) n.cruce = viales.some(t => t.tipo === 'glorieta') ? 'prioridad' : grandes >= 3 ? 'semaforo' : 'prioridad';
  else if (ciclo.length >= 3) n.cruce = 'prioridad';
  else n.cruce = 'ninguno';
}
/* el semáforo del Kilómetro Cero y los de G‑0 se respetan */
for (const n of nodosVivos) if (D.NODOS_G0[n.id] && n.cruce === 'ninguno' && n.tramos.length > 2) n.cruce = 'semaforo';

/* nombres de las calles de la rejilla, a la manera de Medellín: calles de oriente a occidente y carreras de norte a sur */
let nCalle = 0, nCarrera = 0;
const porVia = new Map(); for (const t of vivos) { if (!porVia.has(t.via)) porVia.set(t.via, []); porVia.get(t.via).push(t); }
const viasRejilla = [...porVia.keys()].filter(v => v.startsWith('calle_')).map(v => { const ts = porVia.get(v), m = ts[0].pts[0]; return { v, ts, m, fam: ts[0].familia }; });
viasRejilla.filter(x => x.fam === 'calle').sort((a, b) => a.m[1] - b.m[1] || a.m[0] - b.m[0]).forEach(x => { nCalle++; x.ts.forEach(t => { t.nombre = 'Calle ' + nCalle; }); });
viasRejilla.filter(x => x.fam === 'carrera').sort((a, b) => a.m[0] - b.m[0] || a.m[1] - b.m[1]).forEach(x => { nCarrera++; x.ts.forEach(t => { t.nombre = 'Carrera ' + nCarrera; }); });

/* ============ 9. Los edificios a lo largo de las calles ============ */
const azar = G.azar(D.SEMILLA);
const objetos = [];
const rejObj = new Rejilla(40);
const rejTramos = new Rejilla(40);
const segsTramos = [];
for (const t of vivos) for (let i = 1; i < t.pts.length; i++) { const s = { a: t.pts[i - 1], b: t.pts[i], r: t.ancho_m ?? (t.red === 'vial' ? anchoVia(t.tipo) : t.ancho) }; segsTramos.push(s); rejTramos.agregar(s, G.caja([s.a, s.b], s.r / 2 + 1)); }
const pista = D.HITOS.find(h => h.id === 'pista_aeropuerto');
const zonaPista = G.rectangulo([pista.puntos[0][0], (pista.puntos[0][1] + pista.puntos[1][1]) / 2], [0, 1], 760 + 120, pista.ancho_m + 160);
export const RECHAZOS = { costa: 0, agua: 0, via: 0, edificio: 0, parque: 0, pista: 0 };
function libre(pol, margen = 0.6) {
  if (!pol.every(p => dentro(p, D.COSTA) && G.distPoligono(p, D.COSTA) > 10)) { RECHAZOS.costa++; return false; }
  if (pol.some(p => enAgua(p, 6)) || POLS_AGUA.some(w => pol.some(p => dentro(p, w)) || w.some(q => dentro(q, pol)))) { RECHAZOS.agua++; return false; }
  for (const s of rejTramos.buscar(G.caja(pol, 16))) if (G.distSegmentoPoligono(s.a, s.b, pol) <= s.r / 2 + margen) { RECHAZOS.via++; return false; }
  for (const o of rejObj.buscar(G.caja(pol, 3))) if (G.seTocan(o.huella, pol, 1.2)) { RECHAZOS.edificio++; return false; }
  for (const pp of D.PARQUES) if (pol.some(p => dentro(p, pp.poligono)) || pp.poligono.some(q => dentro(q, pol))) { RECHAZOS.parque++; return false; }
  if (G.seTocan(zonaPista, pol)) { RECHAZOS.pista++; return false; }
  return true;
}
function agregarObjeto(o) { objetos.push(o); rejObj.agregar(o, G.caja(o.huella, 0)); }
const baseBajo = pol => r2(Math.min(...pol.map(relieveBase), relieveBase(G.lerp2(pol[0], pol[2], 0.5))));
for (const h of D.HITOS) if (h.huella) agregarObjeto({ id: h.id, huella: h.huella.map(rp), altura_m: h.altura_m, base_m: baseBajo(h.huella), uso: 'hito', nombre: h.nombre, hito: true, frente: h.frente || 'sur', ...(h.torre_m ? { torre_m: h.torre_m } : {}) });
const barrioDe = p => D.BARRIOS.find(b => dentro(p, b.poligono));
let edificios = 0;
for (const t of vivos) {
  if (t.red !== 'vial' || t.nivel === 1 || t.tipo === 'glorieta') continue;
  const m = G.enPolilinea(t.pts, longitud(t.pts) / 2).punto, b = barrioDe(m); if (!b || !b.edificios) continue;
  const E = b.edificios, L = longitud(t.pts), r = anchoVia(t.tipo) / 2;
  if (E.rural) {
    if (t.tipo !== 'carretera' && t.tipo !== 'local') continue;
    for (let s = 20 + azar() * E.cada; s < L - 15; s += E.cada * (0.6 + azar() * 0.8)) {
      const { punto, dir } = G.enPolilinea(t.pts, s), lado = azar() < 0.5 ? 1 : -1, w = E.frente[0] + azar() * (E.frente[1] - E.frente[0]), f = E.fondo[0] + azar() * (E.fondo[1] - E.fondo[0]);
      const c = add(punto, mul(perp(dir), lado * (r + 4 + f / 2))), pol = G.rectangulo(c, dir, w, f).map(rp);
      if (!libre(pol)) continue;
      const pisos = E.pisos[0] + Math.floor(azar() * (E.pisos[1] - E.pisos[0] + 1));
      agregarObjeto({ id: 'e' + (++edificios), huella: pol, pisos, altura_m: r2(pisos * 3.0 + 1.2), base_m: baseBajo(pol), uso: 'casa', barrio: b.id, zona: b.zona });
    }
    continue;
  }
  for (const lado of [1, -1]) {
    let s = 4 + azar() * 6;
    while (s < L - 4) {
      const w = E.frente[0] + azar() * (E.frente[1] - E.frente[0]), f = E.fondo[0] + azar() * (E.fondo[1] - E.fondo[0]);
      if (s + w > L - 3) break;
      const { punto, dir } = G.enPolilinea(t.pts, s + w / 2), c = add(punto, mul(perp(dir), lado * (r + E.retiro + 0.8 + f / 2))), pol = G.rectangulo(c, dir, w, f).map(rp);
      if (libre(pol)) {
        const pisos = E.pisos[0] + Math.floor(Math.pow(azar(), 1.6) * (E.pisos[1] - E.pisos[0] + 1)), pm = E.piso_m || 3.1;
        agregarObjeto({ id: 'e' + (++edificios), huella: pol, pisos, altura_m: r2(pisos * pm + 0.8), base_m: baseBajo(pol), uso: E.piso_m ? 'bodega' : 'edificio', barrio: b.id, zona: b.zona });
        s += w + E.hueco;
      } else s += 3;
    }
  }
}

/* ============ 10. Sectores, relieve ajustado e índice ============ */
const S = D.TAMANO.sector, cols = D.TAMANO.x / S, filas = D.TAMANO.z / S;
const idSector = (x, z) => 'ABCDEF'[Math.min(cols - 1, Math.max(0, Math.floor(x / S)))] + (filas - Math.min(filas - 1, Math.max(0, Math.floor(z / S))));
const sectores = new Map();
for (let j = 0; j < filas; j++) for (let i = 0; i < cols; i++) {
  const id = 'ABCDEF'[i] + (filas - j), origen = [i * S, j * S], centro = [origen[0] + S / 2, origen[1] + S / 2], b = barrioDe(centro);
  sectores.set(id, { id, version: 1, unidad: 'm', origen, tamano_m: S, nombre: 'Orbe', barrio: b ? b.nombre : (dentro(centro, D.COSTA) ? 'Orbe' : 'Mar'), zona: b ? 'zona_' + String(b.zona + 1).padStart(2, '0') : null, fuente: 'Diseño de Orbe (mundo/orbe/diseno/orbe.mjs, semilla ' + D.SEMILLA + ') sobre G‑0 (docs/orbe/diseno.md)', nodos: [], tramos: [], objetos: [], hitos: [], agua: [] });
}
for (const n of nodosVivos) sectores.get(idSector(...n.p)).nodos.push({ id: n.id, posicion: n.p, altura_m: n.altura, cruce: n.cruce });
let tid = 0;
for (const t of vivos) {
  const largoT = longitud(t.pts), ancho = t.red === 'vial' ? anchoVia(t.tipo) : t.ancho;
  const o = { id: (t.red === 'vial' ? 'v' : 'c') + (++tid), red: t.red, desde: t.na.id, hasta: t.nb.id, ancho_m: ancho, pendiente: Math.round((t.nb.altura - t.na.altura) / largoT * 1e5) / 1e5, nivel: t.nivel || 0, puntos: t.pts, tipo: t.tipo };
  if (t.nombre) o.nombre = t.nombre;
  if (t.red === 'vial') { const V = D.VIAS[t.tipo]; o.calzada_m = V.calzada; o.anden_m = V.anden; o.carriles = V.carriles; }
  else o.carriles_carrera = Math.max(1, Math.min(4, Math.floor(ancho / 1.1)));
  if (t.puente) o.puente = t.puente;
  sectores.get(idSector(...t.na.p)).tramos.push(o);
}
for (const o of objetos) { const c = G.lerp2(o.huella[0], o.huella[2], 0.5); sectores.get(idSector(...c)).objetos.push(o); }
for (const h of D.HITOS) { const p = h.posicion || (h.huella ? G.lerp2(h.huella[0], h.huella[2], 0.5) : h.puntos[0]); const q = { id: h.id, nombre: h.nombre, tipo: h.tipo, posicion: rp(p), altura_m: r2(relieveBase(p)) }; if (h.huella) q.huella = h.huella; if (h.puntos) { q.puntos = h.puntos; q.ancho_m = h.ancho_m; } if (h.nota) q.nota = h.nota; sectores.get(idSector(...p)).hitos.push(q); }
for (const p of D.PISTAS) sectores.get(idSector(...p.posicion)).hitos.push({ id: p.id, nombre: 'Pista del Señor Lugares', tipo: 'pista_senor_lugares', posicion: p.posicion, altura_m: r2(relieveBase(p.posicion)), objeto: p.objeto });
for (const pq of D.PARQUES) { const c = G.lerp2(pq.poligono[0], pq.poligono[2], 0.5); sectores.get(idSector(...c)).hitos.push({ id: pq.id, nombre: pq.nombre, tipo: 'parque', posicion: rp(c), poligono: pq.poligono }); }
for (const g of D.GLORIETAS) sectores.get(idSector(...g.centro)).hitos.push({ id: g.id, nombre: g.nombre, tipo: 'glorieta', posicion: g.centro, radio_m: g.radio });
/* el agua de cada sector: el tramo del río (con su nivel y su ancho), los canales y las lagunas que lo tocan */
for (const s of sectores.values()) {
  const bb = [s.origen[0] - 60, s.origen[1] - 60, s.origen[0] + S + 60, s.origen[1] + S + 60];
  const enCaja = p => p[0] >= bb[0] && p[0] <= bb[2] && p[1] >= bb[1] && p[1] <= bb[3];
  const idx = D.RIO.map((p, i) => i).filter(i => enCaja(D.RIO[i]) || (i > 0 && enCaja(G.lerp2(D.RIO[i - 1], D.RIO[i], 0.5))) || (i < D.RIO.length - 1 && enCaja(G.lerp2(D.RIO[i], D.RIO[i + 1], 0.5))));
  if (idx.length) { const i0 = Math.max(0, idx[0] - 1), i1 = Math.min(D.RIO.length - 1, idx[idx.length - 1] + 1); s.agua.push({ id: 'rio_mundo', tipo: 'rio', puntos: D.RIO.slice(i0, i1 + 1).map(p => [p[0], p[1], p[2], p[3]]) }); }
  for (const c of AGUA.canales) if (c.puntos.some(enCaja)) s.agua.push({ id: c.id, tipo: 'canal', puntos: c.puntos, ancho_m: c.ancho, nivel_m: c.nivel });
  for (const l of AGUA.lagunas) if (enCaja(l.centro)) s.agua.push({ id: l.id, tipo: 'laguna', poligono: l.poligono.map(rp), nivel_m: l.nivel });
}
/* el relieve de cada sector (51 × 51, cada 10 m, bordes iguales entre vecinos): el diseñado, con el piso igualado bajo las vías */
const rejVias = new Rejilla(40);
for (const t of vivos) if (t.nivel === 0) { const ancho = t.red === 'vial' ? anchoVia(t.tipo) : t.ancho; for (let i = 1; i < t.pts.length; i++) rejVias.agregar({ t, a: t.pts[i - 1], b: t.pts[i], i, r: ancho / 2 }, G.caja([t.pts[i - 1], t.pts[i]], ancho / 2 + 12)); }
function alturaVia(t, i, f) { const L = longitud(t.pts); let acc = 0; for (let k = 1; k < i; k++) acc += dist(t.pts[k - 1], t.pts[k]); acc += f * dist(t.pts[i - 1], t.pts[i]); return t.na.altura + (t.nb.altura - t.na.altura) * (L ? acc / L : 0); }
export function alturaTerreno(p) {
  let h = relieveBase(p), peso = 0, suma = 0;
  for (const s of rejVias.buscar(G.caja([p], 0.1))) {
    const { t, punto } = G.proyectar(p, s.a, s.b), d = dist(p, punto); if (d > s.r + 12) continue;
    const w = d <= s.r + 1 ? 1 : 1 - (d - s.r - 1) / 11, hv = alturaVia(s.t, s.i, t) - 0.12;
    if (w * 1 > peso) { peso = w; suma = hv; }
  }
  return peso > 0 ? h + (suma - h) * peso : h;
}
for (const s of sectores.values()) {
  const alturas = [];
  for (let j = 0; j <= 50; j++) for (let i = 0; i <= 50; i++) alturas.push(r2(alturaTerreno([s.origen[0] + i * 10, s.origen[1] + j * 10])));
  s.relieve = { nx: 51, nz: 51, alturas_m: alturas, fuente: 'Relieve diseñado de Orbe (colinas, río, canales y llanos de orbe.mjs), con el piso igualado bajo las vías; no es geografía medida' };
}
/* el índice con sus dependencias (lo que hace falta para dibujar un sector completo) */
const deps = new Map([...sectores.keys()].map(k => [k, new Set()]));
const sectoresDeCaja = ([x0, z0, x1, z1]) => { const out = new Set(); for (let x = Math.floor(x0 / S); x <= Math.floor(x1 / S); x++) for (let z = Math.floor(z0 / S); z <= Math.floor(z1 / S); z++) if (x >= 0 && x < cols && z >= 0 && z < filas) out.add('ABCDEF'[x] + (filas - z)); return out; };
const nodoSector = new Map(nodosVivos.map(n => [n.id, idSector(...n.p)]));
for (const s of sectores.values()) {
  for (const t of s.tramos) { for (const d of [nodoSector.get(t.desde), nodoSector.get(t.hasta)]) if (d !== s.id) deps.get(s.id).add(d); for (const d of sectoresDeCaja(G.caja(t.puntos, t.ancho_m / 2))) if (d !== s.id) deps.get(d).add(s.id); }
  for (const o of s.objetos) for (const d of sectoresDeCaja(G.caja(o.huella))) if (d !== s.id) deps.get(d).add(s.id);
}
const indice = { version: 1, tamano_m: S, nombre: 'Orbe', descripcion: 'La isla de EMSAY, diseñada como una ciudad real (Run City, plan § 4.0).', limites: [0, 0, D.TAMANO.x, D.TAMANO.z], costa: D.COSTA, barrios: D.BARRIOS.map(b => ({ id: b.id, nombre: b.nombre, zona: b.zona, rural: !!(b.edificios && b.edificios.rural), poligono: b.poligono })), inicio: { posicion: [1350, 1099], rumbo_grados: 0, nota: 'al pie de la cruz del Kilómetro Cero, donde descansa la bicicleta de Don Gustavo y arranca la aventura (G‑0 § 3.1), mirando a la Sede de EMSAY' }, sectores: [...sectores.values()].map(s => ({ id: s.id, url: s.id + '.json', x: s.origen[0] + S / 2, z: s.origen[1] + S / 2, dependencias: [...deps.get(s.id)].sort() })) };

/* ============ 11. Resumen ============ */
const largoRed = red => Math.round(vivos.filter(t => t.red === red).reduce((s, t) => s + longitud(t.pts), 0));
const resumen = {
  version: 1, semilla: D.SEMILLA, sectores: sectores.size,
  nodos: nodosVivos.length, tramos_viales: vivos.filter(t => t.red === 'vial').length, tramos_ciclovia: vivos.filter(t => t.red === 'ciclovia').length,
  km_vias: largoRed('vial') / 1000, km_ciclovias: largoRed('ciclovia') / 1000,
  semaforos: nodosVivos.filter(n => n.cruce === 'semaforo').length, cebras: nodosVivos.filter(n => n.cruce === 'cebra').length, prioridad: nodosVivos.filter(n => n.cruce === 'prioridad').length,
  bifurcaciones_ciclovia: nodosVivos.filter(n => n.tramos.filter(t => t.red === 'ciclovia').length >= 3).length,
  tramos_angostos: vivos.filter(t => t.red === 'ciclovia' && t.ancho < 3).length,
  puentes: vivos.filter(t => t.puente === 'rio').length,
  edificios: objetos.filter(o => !o.hito).length, hitos_con_huella: objetos.filter(o => o.hito).length,
  descartados_por_continuidad: descartes,
  pendiente_max_vial: Math.max(...vivos.filter(t => t.red === 'vial').map(t => Math.abs((t.nb.altura - t.na.altura) / longitud(t.pts)))),
  pendiente_max_ciclovia: Math.max(...vivos.filter(t => t.red === 'ciclovia').map(t => Math.abs((t.nb.altura - t.na.altura) / longitud(t.pts))))
};

/* ============ 12. El plano en SVG (sin texto ni logos) ============ */
function plano() {
  const W = D.TAMANO.x, H = D.TAMANO.z, Y = z => H - z, pt = p => Math.round(p[0]) + ',' + Math.round(Y(p[1]));
  const zonas = JSON.parse(fs.readFileSync(path.join(AQUI, '..', '..', '..', 'contenido', 'run-city', 'zonas.json'), 'utf8')).zonas;
  const out = [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="1500" height="1000">`, `<rect width="${W}" height="${H}" fill="#2f9fd1"/>`, `<polygon points="${D.COSTA.map(pt).join(' ')}" fill="#e9dcb4"/>`];
  for (const b of D.BARRIOS) out.push(`<polygon points="${b.poligono.map(pt).join(' ')}" fill="${zonas[b.zona].escenario[0]}" fill-opacity="0.35" clip-path="url(#isla)"/>`);
  out.splice(2, 0, `<defs><clipPath id="isla"><polygon points="${D.COSTA.map(pt).join(' ')}"/></clipPath></defs>`);
  for (const pq of D.PARQUES) out.push(`<polygon points="${pq.poligono.map(pt).join(' ')}" fill="${pq.id === 'playa' ? '#f3e3b0' : '#6fae3e'}" fill-opacity="${pq.id === 'playa' ? 0.5 : 0.7}" clip-path="url(#isla)"/>`);
  for (const w of [AGUA.rio.poligono, ...AGUA.canales.map(c => c.poligono), ...AGUA.lagunas.map(l => l.poligono)]) out.push(`<polygon points="${w.map(pt).join(' ')}" fill="#2f9fd1"/>`);
  for (const o of objetos) out.push(`<polygon points="${o.huella.map(pt).join(' ')}" fill="${o.hito ? '#0e6378' : '#8a8f96'}"/>`);
  const linea = (t, color, extra = 0) => `<polyline points="${t.pts.map(pt).join(' ')}" fill="none" stroke="${color}" stroke-width="${(t.red === 'vial' ? D.VIAS[t.tipo].calzada : t.ancho) + extra}" stroke-linejoin="round" stroke-linecap="round"/>`;
  for (const t of vivos) if (t.red === 'vial') out.push(linea(t, '#f4f1e6', D.VIAS[t.tipo].anden * 2));
  for (const t of vivos) if (t.red === 'vial') out.push(linea(t, t.nivel ? '#3a3d44' : '#4f555c'));
  for (const t of vivos) if (t.red === 'ciclovia') out.push(linea(t, '#e76f51'));
  for (const n of nodosVivos) if (n.cruce === 'semaforo') out.push(`<circle cx="${n.p[0]}" cy="${Y(n.p[1])}" r="4" fill="#ffc23a"/>`);
  for (const p of D.PISTAS) out.push(`<circle cx="${p.posicion[0]}" cy="${Y(p.posicion[1])}" r="9" fill="none" stroke="#a42cff" stroke-width="4"/>`);
  out.push(`<rect x="${2717}" y="${Y(1380)}" width="45" height="760" fill="#3a3d44"/>`);
  for (let i = 1; i < 6; i++) out.push(`<line x1="${i * 500}" y1="0" x2="${i * 500}" y2="${H}" stroke="#ffffff" stroke-opacity="0.25" stroke-width="2"/>`);
  for (let j = 1; j < 4; j++) out.push(`<line x1="0" y1="${j * 500}" x2="${W}" y2="${j * 500}" stroke="#ffffff" stroke-opacity="0.25" stroke-width="2"/>`);
  out.push('</svg>');
  return out.join('\n');
}

/* ============ 13. Escribir ============ */
export function construir() { return { sectores: [...sectores.values()], indice, resumen }; }
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const salida = path.resolve(process.argv[2] || path.join(AQUI, '..', 'ciudad'));
  fs.mkdirSync(salida, { recursive: true });
  for (const f of fs.readdirSync(salida)) if (/^[A-F][1-4]\.json$/.test(f)) fs.rmSync(path.join(salida, f));
  let mayor = 0;
  for (const s of sectores.values()) { const txt = JSON.stringify(s) + '\n'; mayor = Math.max(mayor, Buffer.byteLength(txt)); fs.writeFileSync(path.join(salida, s.id + '.json'), txt); }
  /* la base del mapa (el radar y el mapa grande) la pinta la tubería, mundo/tuberia/mapa_base.py, y no este diseño: se
     conserva la de la ciudad guardada, con su imagen, para que la salida siga siendo la misma */
  const CANON = path.join(AQUI, '..', 'ciudad'), BASE = (() => { try { const m = JSON.parse(fs.readFileSync(path.join(CANON, 'indice.json'), 'utf8')).mapa_base; return m ? { m, img: fs.readFileSync(path.join(CANON, m.imagen)) } : null; } catch { return null; } })();
  if (BASE) { indice.mapa_base = BASE.m; fs.writeFileSync(path.join(salida, BASE.m.imagen), BASE.img); }
  fs.writeFileSync(path.join(salida, 'indice.json'), JSON.stringify(indice, null, 1) + '\n');
  fs.writeFileSync(path.join(salida, 'resumen.json'), JSON.stringify({ ...resumen, sector_mas_pesado_bytes: mayor }, null, 1) + '\n');
  fs.writeFileSync(path.join(salida, 'plano.svg'), plano() + '\n');
  console.log('✓ Orbe diseñada en ' + path.relative(process.cwd(), salida) + ': ' + JSON.stringify({ ...resumen, sector_mas_pesado_bytes: mayor }));
}
