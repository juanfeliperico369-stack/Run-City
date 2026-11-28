#!/usr/bin/env node
/* Run City · Orbe · validador rápido de los sectores de la ciudad.
   Aplica las mismas reglas del validador de Codex (mundo/tuberia/orbe.py, contrato versión 1) con un índice espacial, para
   que corra en segundos sobre miles de tramos y edificios, y le suma las reglas de Run City (plan § 13):
   nada sobre el agua ni fuera de la isla, puentes marcados y pendientes de vía razonables.
   Uso: node mundo/orbe/diseno/validar.mjs [carpeta]   → 0 si todo está bien; 1 y la lista de errores si no. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as G from './geo.mjs';

const EPS = 1e-8, LIMITE = 200000;
const orient = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
function cortan(a, b, c, d) {
  const o1 = orient(a, b, c), o2 = orient(a, b, d), o3 = orient(c, d, a), o4 = orient(c, d, b);
  if (((o1 > EPS && o2 < -EPS) || (o1 < -EPS && o2 > EPS)) && ((o3 > EPS && o4 < -EPS) || (o3 < -EPS && o4 > EPS))) return true;
  return [[o1, c, a, b], [o2, d, a, b], [o3, a, c, d], [o4, b, c, d]].some(([o, p, x, y]) => Math.abs(o) <= EPS && G.distPuntoSegmento(p, x, y) <= EPS);
}
function poligonoSimple(pol) {
  const L = pol.map((a, i) => [a, pol[(i + 1) % pol.length]]);
  for (let i = 0; i < L.length; i++) {
    if (G.dist(L[i][0], L[i][1]) <= EPS) return false;
    for (let j = i + 1; j < L.length; j++) { if (j === i + 1 || (i === 0 && j === L.length - 1)) continue; if (cortan(L[i][0], L[i][1], L[j][0], L[j][1])) return false; }
  }
  return true;
}

export function validar(dir, { extras = true } = {}) {
  const errores = [], avisos = [];
  const indice = JSON.parse(fs.readFileSync(path.join(dir, 'indice.json'), 'utf8'));
  const nodos = new Map(), tramos = [], objetos = [], sectores = [];
  for (const ent of indice.sectores) {
    const f = path.join(dir, ent.url), bytes = fs.statSync(f).size;
    if (bytes > LIMITE) errores.push(ent.url + ': pesa ' + bytes + ' bytes (máximo ' + LIMITE + ')');
    const s = JSON.parse(fs.readFileSync(f, 'utf8'));
    sectores.push(s);
    if (s.version !== 1 || s.unidad !== 'm') errores.push(s.id + ': se requiere versión 1 y unidad m');
    if (!(s.tamano_m >= 250 && s.tamano_m <= 500)) errores.push(s.id + ': tamano_m fuera de 250–500');
    for (const n of s.nodos) {
      if (nodos.has(n.id)) errores.push('nodo duplicado ' + n.id);
      const [x, z] = n.posicion;
      if (!(s.origen[0] <= x && x < s.origen[0] + s.tamano_m && s.origen[1] <= z && z < s.origen[1] + s.tamano_m)) errores.push('nodo ' + n.id + ' fuera de su sector ' + s.id);
      if (!['ninguno', 'semaforo', 'cebra', 'prioridad'].includes(n.cruce)) errores.push('cruce inválido en ' + n.id);
      if (!Number.isFinite(n.altura_m)) errores.push('altura inválida en ' + n.id);
      nodos.set(n.id, n);
    }
    for (const t of s.tramos) {
      if (!['vial', 'ciclovia'].includes(t.red)) errores.push(t.id + ': red inválida');
      if (!(t.ancho_m > 0) || !Number.isFinite(t.pendiente) || !Number.isInteger(t.nivel) || !Array.isArray(t.puntos) || t.puntos.length < 2) errores.push(t.id + ': campos inválidos');
      for (let i = 1; i < t.puntos.length; i++) if (G.dist(t.puntos[i - 1], t.puntos[i]) <= EPS) errores.push(t.id + ': segmento de largo cero');
      const L = t.puntos.map((p, i) => [p, t.puntos[i + 1]]).slice(0, -1);
      for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
        const [a, b] = L[i], [c, d] = L[j];
        if (j === i + 1) { if (Math.abs(orient(a, b, d)) <= EPS && (G.distPuntoSegmento(a, c, d) <= EPS || G.distPuntoSegmento(d, a, b) <= EPS)) errores.push(t.id + ': se devuelve sobre sí mismo'); }
        else if (cortan(a, b, c, d)) errores.push(t.id + ': autointersectado');
      }
      tramos.push(t);
    }
    for (const o of s.objetos) {
      const pol = o.huella;
      if (!Array.isArray(pol) || pol.length < 3 || Math.abs(G.area(pol)) <= EPS || !poligonoSimple(pol)) errores.push(o.id + ': huella inválida');
      objetos.push(o);
    }
  }
  for (const [nombre, lista] of [['tramo', tramos], ['objeto', objetos]]) { const vistos = new Set(); for (const e of lista) { if (vistos.has(e.id)) errores.push(nombre + ' duplicado: ' + e.id); vistos.add(e.id); } }
  /* extremos, pendientes y continuidad de cada red */
  const largo = t => G.longitud(t.puntos);
  for (const t of tramos) {
    const a = nodos.get(t.desde), b = nodos.get(t.hasta);
    if (!a || !b) { errores.push(t.id + ': nodo de extremo inexistente'); continue; }
    if (t.desde === t.hasta || G.dist(t.puntos[0], a.posicion) > EPS || G.dist(t.puntos[t.puntos.length - 1], b.posicion) > EPS) errores.push(t.id + ': extremos no coinciden con sus nodos');
    if (Math.abs((b.altura_m - a.altura_m) / largo(t) - t.pendiente) > 0.001) errores.push(t.id + ': pendiente no coincide');
  }
  for (const red of ['vial', 'ciclovia']) {
    const ts = tramos.filter(t => t.red === red); if (!ts.length) { errores.push('red ' + red + ' vacía'); continue; }
    const ady = new Map(); for (const t of ts) for (const [x, y] of [[t.desde, t.hasta], [t.hasta, t.desde]]) { if (!ady.has(x)) ady.set(x, []); ady.get(x).push(y); }
    const vis = new Set(), pila = [ady.keys().next().value];
    while (pila.length) { const n = pila.pop(); if (vis.has(n)) continue; vis.add(n); for (const m of ady.get(n) || []) pila.push(m); }
    if (vis.size !== ady.size) errores.push('red ' + red + ' discontinua: ' + (ady.size - vis.size) + ' nodos aislados');
  }
  /* cruces al mismo nivel: comparten nodo; entre redes, con señal; en la misma red, sin superponerse */
  const segs = []; tramos.forEach(t => t.puntos.forEach((p, i) => { if (i) segs.push({ t, a: t.puntos[i - 1], b: p }); }));
  const rej = new G.Rejilla(40); segs.forEach(s => rej.agregar(s, G.caja([s.a, s.b], 0.01)));
  const vistosPar = new Set();
  for (const s of segs) for (const o of rej.buscar(G.caja([s.a, s.b], 0.01))) {
    if (o.t === s.t || o.t.nivel !== s.t.nivel) continue;
    const k = s.t.id < o.t.id ? s.t.id + '|' + o.t.id + '|' + s.a + s.b + o.a + o.b : o.t.id + '|' + s.t.id + '|' + o.a + o.b + s.a + s.b;
    if (vistosPar.has(k)) continue; vistosPar.add(k);
    if (!cortan(s.a, s.b, o.a, o.b)) continue;
    const paralelo = Math.abs(orient([0, 0], G.sub(s.b, s.a), G.sub(o.b, o.a))) <= EPS;
    if (paralelo) {
      const eje = Math.abs(s.b[0] - s.a[0]) >= Math.abs(s.b[1] - s.a[1]) ? 0 : 1;
      const solape = Math.min(Math.max(s.a[eje], s.b[eje]), Math.max(o.a[eje], o.b[eje])) - Math.max(Math.min(s.a[eje], s.b[eje]), Math.min(o.a[eje], o.b[eje]));
      if (solape > EPS) { if (s.t.red === o.t.red) errores.push(s.t.id + ' y ' + o.t.id + ': superpuestos en la misma red'); continue; }
    }
    const comunes = [s.t.desde, s.t.hasta].filter(n => n === o.t.desde || n === o.t.hasta).filter(n => nodos.has(n) && G.distPuntoSegmento(nodos.get(n).posicion, s.a, s.b) <= EPS && G.distPuntoSegmento(nodos.get(n).posicion, o.a, o.b) <= EPS);
    if (!comunes.length) errores.push(s.t.id + ' y ' + o.t.id + ': cruce sin nodo compartido');
    else if (s.t.red !== o.t.red && comunes.every(n => nodos.get(n).cruce === 'ninguno')) errores.push(s.t.id + ' y ' + o.t.id + ': cruce sin señalización');
  }
  /* nada encima de las vías: ningún objeto a menos de medio ancho de un tramo (de las dos redes) */
  const rejO = new G.Rejilla(40); objetos.forEach(o => rejO.agregar(o, G.caja(o.huella)));
  for (const s of segs) for (const o of rejO.buscar(G.caja([s.a, s.b], s.t.ancho_m / 2 + 0.01))) {
    if (G.distSegmentoPoligono(s.a, s.b, o.huella) <= s.t.ancho_m / 2 + EPS) errores.push(o.id + ' invade ' + s.t.id);
  }
  if (extras) {
    /* Run City: nada en el agua ni fuera de la costa; los tramos a nivel 1 son puentes marcados; pendientes razonables */
    const costa = indice.costa, aguas = [];
    for (const s of sectores) for (const w of s.agua || []) if (w.poligono) aguas.push(w.poligono);
    for (const o of objetos) {
      if (costa && !o.huella.every(p => G.dentro(p, costa))) errores.push(o.id + ': fuera de la isla');
      if (aguas.some(w => o.huella.some(p => G.dentro(p, w)))) errores.push(o.id + ': sobre el agua');
    }
    for (const t of tramos) {
      if (t.nivel === 1 && !t.puente) avisos.push(t.id + ': a nivel 1 sin marca de puente');
      if (t.red === 'vial' && Math.abs(t.pendiente) > 0.2) errores.push(t.id + ': pendiente de ' + Math.round(t.pendiente * 100) + ' % (máximo 20 %)');
    }
  }
  return { errores: [...new Set(errores)], avisos, cuenta: { sectores: sectores.length, nodos: nodos.size, tramos: tramos.length, objetos: objetos.length } };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const dir = path.resolve(process.argv[2] || path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'ciudad'));
  const r = validar(dir);
  for (const a of r.avisos.slice(0, 20)) console.log('aviso:', a);
  if (r.errores.length) { for (const e of r.errores.slice(0, 60)) console.log('ERROR:', e); console.log('✗ ' + r.errores.length + ' errores en ' + JSON.stringify(r.cuenta)); process.exit(1); }
  console.log('✓ Orbe válida: ' + JSON.stringify(r.cuenta));
}
