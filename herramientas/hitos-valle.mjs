#!/usr/bin/env node
/* Run City · dónde van en el mundo de 250 m los modelos 3D que hizo Gemini (#49, comun/modelos/hitos.js).
   Lee la ubicación que Gemini dejó en contenido/run-city/arte-barrios-valle.json («hitos_centro») y los sectores del mundo
   (mundo/valle/ciudad/), y escribe contenido/run-city/hitos-valle.json, que el juego lee al armar cada sector:
   - «objetos»: cada edificio real (su id en el mundo) que se dibuja con un modelo propio. El modelo se ajusta al rectángulo
     más pequeño que encierra la huella real y mira hacia el parque o la plaza más cercana (la Catedral, al Parque Bolívar;
     la Basílica, al Parque Berrío), o, si no hay ninguno cerca, hacia la calle más cercana;
   - «piezas»: lo que no es una huella, cada una en el espacio libre más cercano a donde la puso Gemini, sin pisar edificios
     ni calzadas. Son las esculturas de la Plaza Botero: el punto de la plaza en los datos cae dentro del Palacio de la
     Cultura. También van las estaciones de Las Bicis y las del Metro, elevadas sobre la calle y a lo largo de su línea;
   - «mentores»: dónde esperan Señor Lugares, Gómez y Rosalba en el acto 1.
   - y, en «piezas», los lugares de la fidelidad (6‑dic, § 5 de docs/RONDA-6DIC-NOCHE.md): los miradores de los cerros y de los
     barrios, los skateparks, los campus y los estadios de mundo/valle/fidelidad/lugares.json, cada uno con su fuente.
   Uso: node herramientas/hitos-valle.mjs [--comprobar]   (con --comprobar no escribe: falla si el archivo no está al día) */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const MUNDO = join(RAIZ, 'mundo/valle/ciudad/'), SALIDA = join(RAIZ, 'contenido/run-city/hitos-valle.json');
const leer = f => JSON.parse(readFileSync(f, 'utf8'));
import { decodificar, normalizarIndice } from '../comun/sector-formato.js';   // el valle en formato 2 (2‑dic)
const indice = normalizarIndice(leer(MUNDO + 'indice.json')), arte = leer(join(RAIZ, 'contenido/run-city/arte-barrios-valle.json'));
const T = indice.tamano_m;
const sectores = new Map();
for (const s of indice.sectores) { const f = MUNDO + s.id + '.json'; if (existsSync(f)) sectores.set(s.id, decodificar(leer(f))); }
const idDe = (x, z) => 'V' + Math.floor(x / T) + '_' + Math.floor(z / T);
for (const [id, s] of sectores) if (idDe(s.origen[0] + 1, s.origen[1] + 1) !== id) throw Error('El sector ' + id + ' no está donde dice su nombre');

/* todo lo que se necesita de los sectores: edificios, calzadas (con su ancho) y parques o plazas */
const edificios = [], calzadas = [], vias = [], abiertos = [];
for (const s of sectores.values()) {
  for (const o of s.objetos) edificios.push({ ...o, sector: s.id });
  for (const t of s.tramos) if (t.red === 'vial') for (let i = 1; i < t.puntos.length; i++) calzadas.push({ a: t.puntos[i - 1], b: t.puntos[i], medio: t.calzada_m / 2, nombre: t.nombre || '' });
  /* todas las vías por donde se anda (calles, ciclorrutas y senderos): un sitio que se pueda alcanzar queda junto a una */
  for (const t of s.tramos) for (let i = 1; i < t.puntos.length; i++) vias.push({ a: t.puntos[i - 1], b: t.puntos[i], medio: (t.calzada_m || t.ancho_m || 3) / 2 });
  /* (9‑dic) el verde de verde.py (los retiros de las quebradas, los cerros, el talud de las canchas), las canchas, los juegos y las UVA no
     son el parque o la plaza a donde mira un edificio: con ellos, la Catedral y la Torre de la Aguja le daban la espalda a su parque */
  for (const h of s.hitos || []) if (h.tipo !== 'edificio' && !['verde', 'cancha', 'juegos', 'uva'].includes(h.tipo) && h.posicion) abiertos.push(h);
}

/* la rejilla de 100 m (6‑dic): cada comprobación mira solo lo cercano. El filtro de distancia es el mismo de antes, así que da
   lo mismo que recorrer todo el valle, pero sin tardar más de diez minutos con las 133 estaciones de bicis */
const CELDA = 100, rejilla = (lista, punto) => { const m = new Map(); for (const o of lista) { const [x, z] = punto(o), k = Math.floor(x / CELDA) + ',' + Math.floor(z / CELDA); if (!m.has(k)) m.set(k, []); m.get(k).push(o); } return m; };
const cercanos = (m, p, r) => { const out = []; for (let i = Math.floor((p[0] - r) / CELDA); i <= Math.floor((p[0] + r) / CELDA); i++) for (let j = Math.floor((p[1] - r) / CELDA); j <= Math.floor((p[1] + r) / CELDA); j++) { const l = m.get(i + ',' + j); if (l) for (const o of l) out.push(o); } return out; };
const rEdificios = rejilla(edificios, o => o.huella[0]), rCalzadas = rejilla(calzadas, k => k.a), rVias = rejilla(vias, k => k.a);

const r1 = v => Math.round(v * 10) / 10, r3 = v => Math.round(v * 1000) / 1000;
const dentro = (p, poli) => { let c = false; for (let i = 0, j = poli.length - 1; i < poli.length; j = i++) { const a = poli[i], b = poli[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
const aSegmento = (p, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = dx * dx + dz * dz || 1, k = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / L)); return Math.hypot(p[0] - a[0] - k * dx, p[1] - a[1] - k * dz); };
const centroide = h => [h.reduce((s, p) => s + p[0], 0) / h.length, h.reduce((s, p) => s + p[1], 0) / h.length];

/* el rectángulo más pequeño que encierra la huella (se prueba cada lado de la envolvente convexa) */
function envolvente(P) {
  P = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const c = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), L = [], U = [];
  for (const p of P) { while (L.length >= 2 && c(L[L.length - 2], L[L.length - 1], p) <= 0) L.pop(); L.push(p); }
  for (const p of P.reverse()) { while (U.length >= 2 && c(U[U.length - 2], U[U.length - 1], p) <= 0) U.pop(); U.push(p); }
  return L.slice(0, -1).concat(U.slice(0, -1));
}
function rectangulo(huella) {
  const H = envolvente(huella); let mejor = null;
  for (let i = 0; i < H.length; i++) {
    const a = H[i], b = H[(i + 1) % H.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1e-6) continue;
    const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], v = [-u[1], u[0]];
    const pu = H.map(p => p[0] * u[0] + p[1] * u[1]), pv = H.map(p => p[0] * v[0] + p[1] * v[1]);
    const w = Math.max(...pu) - Math.min(...pu), d = Math.max(...pv) - Math.min(...pv);
    if (!mejor || w * d < mejor.area) { const cu = (Math.max(...pu) + Math.min(...pu)) / 2, cv = (Math.max(...pv) + Math.min(...pv)) / 2; mejor = { area: w * d, u, v, w, d, centro: [cu * u[0] + cv * v[0], cu * u[1] + cv * v[1]] }; }
  }
  /* u siempre a lo largo del lado largo */
  return mejor.w >= mejor.d ? mejor : { ...mejor, u: mejor.v, v: [-mejor.u[0], -mejor.u[1]], w: mejor.d, d: mejor.w };
}

/* el frente: el lado (entre los dos opuestos posibles) que mira al parque o plaza más cercana a menos de 150 m; si no hay,
   el que mira a la calle más cercana */
function frenteHacia(centro, normal) {
  const parque = abiertos.map(h => ({ h, d: Math.hypot(h.posicion[0] - centro[0], h.posicion[1] - centro[1]) })).filter(x => x.d < 150).sort((a, b) => a.d - b.d)[0];
  let destino;
  if (parque) destino = parque.h.posicion;
  else {
    let m = Infinity;
    for (const c of calzadas) { const dd = aSegmento(centro, c.a, c.b); if (dd < m) { m = dd; destino = [(c.a[0] + c.b[0]) / 2, (c.a[1] + c.b[1]) / 2]; } }
  }
  const dot = (destino[0] - centro[0]) * normal[0] + (destino[1] - centro[1]) * normal[1];
  return { frente: dot >= 0 ? normal : [-normal[0], -normal[1]], hacia: parque ? parque.h.nombre : 'la calle' };
}

/* ¿cabe un rectángulo (centro, eje u a lo ancho, ancho × fondo) sin pisar edificios ni calzadas? */
const ocupados = [];   // las piezas ya puestas (su rectángulo): nada se pone encima de otra
const enPieza = p => ocupados.some(q => { const ex = [q.frente[1], -q.frente[0]], dx = p[0] - q.centro[0], dz = p[1] - q.centro[1]; return Math.abs(dx * ex[0] + dz * ex[1]) < q.ancho / 2 + 0.5 && Math.abs(dx * q.frente[0] + dz * q.frente[1]) < q.fondo / 2 + 0.5; });
function libre(c, u, ancho, fondo, holgura = 1) {
  const v = [-u[1], u[0]];
  for (let a = -ancho / 2; a <= ancho / 2 + 1e-6; a += Math.min(3, ancho / 2)) for (let b = -fondo / 2; b <= fondo / 2 + 1e-6; b += Math.min(3, fondo / 2)) {
    const p = [c[0] + a * u[0] + b * v[0], c[1] + a * u[1] + b * v[1]];
    if (enPieza(p)) return false;
    for (const o of cercanos(rEdificios, p, 160)) if (Math.abs(o.huella[0][0] - p[0]) < 160 && Math.abs(o.huella[0][1] - p[1]) < 160 && dentro(p, o.huella)) return false;
    for (const k of cercanos(rCalzadas, p, 120)) if (Math.abs(k.a[0] - p[0]) < 120 && Math.abs(k.a[1] - p[1]) < 120 && aSegmento(p, k.a, k.b) < k.medio + holgura) return false;
  }
  return true;
}
/* el punto libre más cercano (en una rejilla de 2 m, hasta «radio» metros) */
/* ¿el punto queda a menos de «max» metros del borde de una vía? (un patio cerrado entre edificios queda libre, pero no se
   llega a él: el piloto de las pruebas se quedaba atascado a 34 m de Rosalba) */
const junto = (p, max) => cercanos(rVias, p, 150).some(k => Math.abs(k.a[0] - p[0]) < 150 && Math.abs(k.a[1] - p[1]) < 150 && aSegmento(p, k.a, k.b) - k.medio <= max);
/* (7‑dic) «desnivel» (opcional): cuánto sube y baja el suelo bajo la huella en un sitio. Con él vale el sitio libre más cercano con
   «parejo» metros de desnivel o menos y, si no hay ninguno, el más parejo de todos */
function elegir(cand, alAndén, u, ancho, fondo, desnivel, parejo) {
  let mejor = null;
  for (const [d, c] of cand) if (junto(c, alAndén) && libre(c, u, ancho, fondo)) {
    if (!desnivel) return { centro: c, movido: d };
    const dn = desnivel(c); if (dn <= parejo) return { centro: c, movido: d };
    if (dn < (mejor ? mejor.dn : Infinity)) mejor = { centro: c, movido: d, dn };
  }
  return mejor && { centro: mejor.centro, movido: mejor.movido };
}
function cercaLibre(p, u, ancho, fondo, radio, alAndén = Infinity, desnivel = null, parejo = Infinity) {
  const cand = [];
  for (let dx = -radio; dx <= radio; dx += 2) for (let dz = -radio; dz <= radio; dz += 2) { const d = Math.hypot(dx, dz); if (d <= radio) cand.push([d, [p[0] + dx, p[1] + dz]]); }
  cand.sort((a, b) => a[0] - b[0]);
  return elegir(cand, alAndén, u, ancho, fondo, desnivel, parejo);
}
/* el eje de la calle más cercana (para alinear una estación de Las Bicis con el andén) */
function ejeCalle(p) {
  let m = Infinity, eje = [1, 0];
  for (const c of calzadas) { const d = aSegmento(p, c.a, c.b); if (d < m) { m = d; const L = Math.hypot(c.b[0] - c.a[0], c.b[1] - c.a[1]) || 1; eje = [(c.b[0] - c.a[0]) / L, (c.b[1] - c.a[1]) / L]; } }
  return eje;
}

const objetos = {}, piezas = [], informe = [];
/* 1. los edificios reales con modelo propio: se busca la huella que contiene el punto de Gemini (o la más cercana a 25 m) */
for (const h of arte.hitos_centro) {
  if (!h.valle_canonico_xz || !h.obb_overture_m) continue;                     // las piezas sueltas van en el paso 2
  const p = h.valle_canonico_xz;
  let o = edificios.find(e => e.hito && dentro(p, e.huella));
  if (!o) o = edificios.filter(e => e.hito).map(e => ({ e, d: Math.hypot(...centroide(e.huella).map((v, i) => v - p[i])) })).filter(x => x.d < 25).sort((a, b) => a.d - b.d)[0]?.e;
  if (!o) o = edificios.find(e => dentro(p, e.huella) && (e.altura_m || 0) >= 20);
  if (!o) { informe.push('sin huella: ' + h.id); continue; }
  const R = rectangulo(o.huella), [dA, dF] = h.dimensiones_m;
  /* si el modelo tiene la fachada en el lado largo (más ancho que hondo), su ancho va a lo largo del lado largo de la huella */
  const enLargo = dA >= dF, normal = enLargo ? R.v : R.u, ancho = enLargo ? R.w : R.d, fondo = enLargo ? R.d : R.w;
  const { frente, hacia } = frenteHacia(R.centro, normal);
  const nombreHito = o.nombre || h.nombre;
  objetos[o.id] = { modelo: h.modelo, nombre: nombreHito, sector: o.sector, centro: R.centro.map(r1), frente: frente.map(r3), ancho: r1(ancho), fondo: r1(fondo), alto: o.altura_m };
  informe.push(nombreHito + ' → ' + h.modelo + ', mira hacia ' + hacia);
}

/* 2. las piezas sueltas de Gemini: la Plaza Botero y las estaciones de Las Bicis */
for (const h of arte.hitos_centro) {
  if (!h.valle_canonico_xz || h.obb_overture_m || h.modelo === 'estacion_transporte') continue;
  const [ancho, fondo] = h.dimensiones_m;
  let u, radio;
  if (h.modelo === 'plaza_esculturas') {
    /* la plaza sigue la cuadrícula de los edificios que la rodean (el Palacio de la Cultura y el Museo de Antioquia) */
    const vecino = Object.values(objetos).map(x => ({ x, d: Math.hypot(x.centro[0] - h.valle_canonico_xz[0], x.centro[1] - h.valle_canonico_xz[1]) })).sort((a, b) => a.d - b.d)[0].x;
    u = [vecino.frente[1], -vecino.frente[0]]; radio = 90;
  } else { u = ejeCalle(h.valle_canonico_xz); radio = 70; }
  const sitio = cercaLibre(h.valle_canonico_xz, u, ancho, fondo, radio, h.modelo === 'plaza_esculturas' ? 30 : fondo / 2 + 4);
  if (!sitio) { informe.push('sin sitio libre: ' + h.id); continue; }
  const id = idDe(...sitio.centro), frente = [-u[1], u[0]];
  const nueva = { id: h.id, modelo: h.modelo, nombre: h.nombre, sector: id, centro: sitio.centro.map(r1), frente: frente.map(r3), ancho, fondo };
  piezas.push(nueva); ocupados.push(nueva);
  informe.push(h.nombre + ' → ' + h.modelo + (sitio.movido > 0 ? ', movida ' + Math.round(sitio.movido) + ' m al espacio libre' : ''));
}

/* 2b. las estaciones de bicis del EnCicla original (contenido/encicla/estaciones-originales.json, ronda del 6‑dic): las 133 del
   juego del autor, cada una en el andén libre más cercano a su punto, a lo largo de su calle. Si ya hay una a menos de 40 m (la
   de Gemini en el Parque Berrío), se queda esa y se le suman los datos del original. La automática es más larga que la manual */
const ORIG = leer(join(RAIZ, 'contenido/encicla/estaciones-originales.json')), MARCO = indice.marco;
const aMundo = (lat, lon) => [(lon - MARCO.origen[0]) * MARCO.escala_m_por_grado[0], (lat - MARCO.origen[1]) * MARCO.escala_m_por_grado[1]];
let nBicis = 0, movidas = 0, sinSitio = 0;
for (const e of ORIG.estaciones) {
  const p = aMundo(e.lat, e.lon), datos = { municipio: e.municipio, tipo: e.tipo, demanda: e.demanda, zona: e.zona, original: e.id };
  const ya = piezas.find(q => q.modelo === 'estacion_bicis' && Math.hypot(q.centro[0] - p[0], q.centro[1] - p[1]) < 40);
  if (ya) { Object.assign(ya, datos); continue; }
  const [ancho, fondo] = e.tipo === 'automatica' ? [12, 3.5] : [8, 3], u = ejeCalle(p);   // el fondo real: la bici en su anclaje y el andén
  const sitio = cercaLibre(p, u, ancho, fondo, 70, fondo / 2 + 4) || cercaLibre(p, u, ancho, fondo, 140, fondo / 2 + 6);
  if (!sitio) { sinSitio++; informe.push('sin sitio libre: estación de bicis ' + e.id); continue; }
  const nueva = { id: 'est_bicis_' + e.id, modelo: 'estacion_bicis', nombre: 'Estación Las Bicis · ' + e.nombre, sector: idDe(...sitio.centro), centro: sitio.centro.map(r1), frente: [-u[1], u[0]].map(r3), ancho, fondo, ...datos };
  piezas.push(nueva); ocupados.push(nueva); nBicis++; if (sitio.movido > 12) movidas++;
}
informe.push(nBicis + ' estaciones de bicis del EnCicla original (' + movidas + ' movidas más de 12 m al andén libre, ' + sinSitio + ' sin sitio)');

/* 3. las estaciones del Metro (líneas A y B), elevadas, a lo largo de su línea. San Antonio es una sola (A y B se cruzan
   ahí); manda la línea A, que es la que pasa por encima. El tranvía (T) va a ras de calle y no lleva esta estación elevada. */
const metro = indice.estaciones.filter(e => e.linea === 'A' || e.linea === 'B');
const puestas = [];
for (const e of metro.sort((a, b) => (a.linea === 'A' ? 0 : 1) - (b.linea === 'A' ? 0 : 1))) {
  if (puestas.some(p => Math.hypot(p.centro[0] - e.posicion[0], p.centro[1] - e.posicion[1]) < 40)) continue;
  const misma = indice.estaciones.filter(t => t.linea === e.linea).sort((a, b) => a.orden - b.orden), i = misma.indexOf(e);
  const a = misma[Math.max(0, i - 1)], b = misma[Math.min(misma.length - 1, i + 1)], L = Math.hypot(b.posicion[0] - a.posicion[0], b.posicion[1] - a.posicion[1]) || 1;
  const eje = [(b.posicion[0] - a.posicion[0]) / L, (b.posicion[1] - a.posicion[1]) / L];   // el fondo del modelo va a lo largo de la vía
  const p = { id: 'metro_' + e.id, modelo: 'estacion_transporte', nombre: 'Estación ' + e.nombre, sector: idDe(...e.posicion), centro: e.posicion.map(r1), frente: eje.map(r3), ancho: 22, fondo: 42 };
  puestas.push(p); piezas.push(p); ocupados.push(p);
}
informe.push(puestas.length + ' estaciones del Metro');

/* 4. los mentores del acto 1, en un sitio libre junto a su lugar */
/* 3. los aviones de las plataformas de los aeropuertos (F3, ruta 2), si el mundo las trae: en cada una, dos frente a la terminal, con
   la nariz hacia ella, y uno en su rodaje del sur, rumbo a la pista. Cada plataforma va con la terminal (hito) más cercana */
const todos = [...sectores.values()].flatMap(s => s.tramos), terminales = [...sectores.values()].flatMap(s => s.hitos || []).filter(h => /^terminal_/.test(h.id));
const porPlataforma = new Map(); for (const t of todos) if (t.tipo === 'plataforma') { if (!porPlataforma.has(t.nombre)) porPlataforma.set(t.nombre, []); porPlataforma.get(t.nombre).push(t); }
let nAvion = 0;
for (const [nombre, ts] of porPlataforma) {
  const pts = ts.flatMap(t => t.puntos).sort((p, q) => p[1] - q[1]), a = pts[0], b = pts[pts.length - 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], medio = ts[0].calzada_m / 2, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const ter = terminales.reduce((x, h) => (!x || Math.hypot(h.posicion[0] - m[0], h.posicion[1] - m[1]) < Math.hypot(x.posicion[0] - m[0], x.posicion[1] - m[1]) ? h : x), null);
  let nrm = [u[1], -u[0]]; if (ter && (ter.posicion[0] - m[0]) * nrm[0] + (ter.posicion[1] - m[1]) * nrm[1] < 0) nrm = [-nrm[0], -nrm[1]];   /* hacia la terminal */
  const aviones = [0.36, 0.62].map(f => [a[0] + u[0] * f * L + nrm[0] * (medio - 24), a[1] + u[1] * f * L + nrm[1] * (medio - 24), nrm]);
  const suyos = todos.filter(t => t.tipo === 'rodaje' && t.puntos.some(p => Math.hypot(p[0] - m[0], p[1] - m[1]) < L / 2 + 120));
  const sur = suyos.length ? suyos.reduce((x, t) => (Math.min(...t.puntos.map(p => p[1])) < Math.min(...x.puntos.map(p => p[1])) ? t : x)) : null;
  if (sur) { const p0 = sur.puntos[0], p1 = sur.puntos[sur.puntos.length - 1], l = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || 1; aviones.push([p0[0] + (p1[0] - p0[0]) * 0.55, p0[1] + (p1[1] - p0[1]) * 0.55, [Math.round((p1[0] - p0[0]) / l * 1000) / 1000, Math.round((p1[1] - p0[1]) / l * 1000) / 1000]]); }
  for (const [x, z, F] of aviones) { const p = { id: 'avion_' + ++nAvion, modelo: 'avion_comercial', sector: idDe(x, z), centro: [r1(x), r1(z)], frente: F.map(v => Math.round(v * 1000) / 1000), ancho: 34, fondo: 38 };
    piezas.push(p); ocupados.push(p); informe.push('Avión ' + nAvion + ' en ' + nombre.toLowerCase() + ', en ' + p.centro.join(', ')); }
}
const pieza = id => piezas.find(p => p.id === id), estacion = (n, l) => indice.estaciones.find(e => e.nombre === n && e.linea === l);
/* el Señor Lugares habla por radio en la bajada y espera en persona al pie de ella, en el Parque Berrío (palmas_06: «por fin
   nos vemos cara a cara»); Gómez, delante de la estación de Las Bicis (no adentro): se busca desde 3 m frente a ella */
const bicis = pieza('est_bicis_berrio'), berrio = abiertos.find(h => h.nombre === 'Parque Berrío');
if (!berrio) throw Error('Falta el Parque Berrío en los hitos del mundo');
const lugares = [
  { id: 'senor_lugares', junto: berrio.posicion, desde: berrio.posicion, donde: 'el Parque Berrío, al pie de la bajada' },
  bicis ? { id: 'gomez', junto: bicis.centro, desde: [bicis.centro[0] + bicis.frente[0] * (bicis.fondo / 2 + 3), bicis.centro[1] + bicis.frente[1] * (bicis.fondo / 2 + 3)], donde: 'la estación de Las Bicis del Parque Berrío' }
    : { id: 'gomez', junto: estacion('Parque Berrío', 'A').posicion, desde: estacion('Parque Berrío', 'A').posicion, donde: 'la estación Parque Berrío' },
  { id: 'rosalba', junto: estacion('San Antonio', 'A').posicion, desde: estacion('San Antonio', 'A').posicion, donde: 'la estación San Antonio' }
];
const mentores = [];
for (const l of lugares) {
  const sitio = cercaLibre(l.desde, [1, 0], 6, 6, 60, 8);   // 3 m libres alrededor y a 8 m o menos de una vía: se llega sin rozar una pared
  if (!sitio) { informe.push('sin sitio para ' + l.id); continue; }
  const mira = [l.junto[0] - sitio.centro[0], l.junto[1] - sitio.centro[1]], L = Math.hypot(...mira);
  mentores.push({ id: l.id, donde: l.donde, posicion: sitio.centro.map(r1), mira: L > 0.5 ? mira.map(v => r3(v / L)) : [0, -1] });
}

/* 5. la fidelidad (ronda del 6‑dic, § 5): los lugares de mundo/valle/fidelidad/lugares.json, que salen de los datos abiertos con su
   fuente (OpenStreetMap por Overture, ODbL; y Overture Places, CDLA Permissive 2.0). Cada uno en el espacio libre más cercano, sin
   pisar edificios, calzadas, otra pieza ni a los mentores, y cerca de una vía (se llega a él):
   - el mirador de cada cerro tutelar (mirador_cerro, de Gemini, #138), en lo más alto de su polígono (el relieve de los sectores),
     mirando hacia donde baja la ladera; si en la cima no hay una vía cerca, en el mismo cerro, lo más cerca de la cima que se pueda. El Nutibara ya tiene el Pueblito Paisa; Las Palmas, la Gran Ventana del Valle y el Segundo
     Mirador del acto 1;
   - los miradores de los barrios (mirador_valle), mirando hacia donde baja la ladera;
   - los skateparks, con la losa a ras del suelo (el modelo de la 4 Sur se hizo para una ladera y lleva su zócalo);
   - los campus de 1,5 ha o más (campus_universidad, de Gemini, #138), dentro de su polígono, con la entrada hacia la calle;
   - los estadios abiertos (estadio_abierto), del tamaño del rectángulo que encierra su polígono, si cabe libre; si no, un poco
     más pequeño. Si no cabe ni al 70 %, el informe dice cuántos edificios de los datos hay dentro de su polígono: casi siempre son
     sus tribunas, y el estadio ya está. El Atanasio Girardot ya tiene su modelo; el velódromo y las pistas de BMX y de patinaje no son estadios.
   Los nombres son descriptivos, sin marcas (la política de hitos-ampliacion-f3.json y la D‑6 de docs/PREGUNTAS-PENDIENTES.md): el
   tipo y el barrio del sector («Mirador · Villatina»), salvo los cerros tutelares, que se llaman por su nombre; el del dato (que a
   veces es el de un negocio o viene mal escrito) queda en «dato», como referencia.
   La base va en la pieza (base_m). El estadio, los campus y los skateparks se apoyan en lo más alto, con un zócalo de piedra por el
   lado bajo (zocalo_m), y antes buscan cerca un sitio parejo (7‑dic). Los miradores, desde el 8‑dic, también (V‑6 de la revisión
   visual del #152: en el punto más bajo de su huella, media terraza quedaba enterrada en la ladera): su terraza (0,7 m sobre la base
   en el del cerro) o su deck (1,83 m en el de barrio) queda a ras de lo más alto, y por el lado bajo los sostiene su zócalo. El juego
   los pisa (PISO_PIEZA en juego/src/mundo.js). */
const FIDELIDAD = join(RAIZ, 'mundo/valle/fidelidad/lugares.json');
if (existsSync(FIDELIDAD)) {
  const fid = leer(FIDELIDAD);
  for (const m of mentores) ocupados.push({ centro: m.posicion, frente: [0, 1], ancho: 6, fondo: 6 });
  /* la altura del terreno como la del juego (mundo.js, altura()): dos triángulos por celda, con la diagonal de (i+1, j) a (i, j+1) */
  const altura = (x, z) => {
    const s = sectores.get(idDe(x, z)); if (!s || !s.relieve?.alturas_m) return null;
    const r = s.relieve, paso = (s.tamano_m || T) / Math.max(1, r.nx - 1), u = (x - s.origen[0]) / paso, v = (z - s.origen[1]) / paso;
    const i = Math.max(0, Math.min(r.nx - 2, Math.floor(u))), j = Math.max(0, Math.min(r.nz - 2, Math.floor(v))), f = Math.min(1, Math.max(0, u - i)), g = Math.min(1, Math.max(0, v - j));
    const h = r.alturas_m, k = j * r.nx + i, ha = h[k], hb = h[k + 1], hc = h[k + r.nx], hd = h[k + r.nx + 1];
    return f + g <= 1 ? ha + (hb - ha) * f + (hc - ha) * g : hd + (hc - hd) * (1 - f) + (hb - hd) * (1 - g);
  };
  /* hacia dónde baja la ladera (en un radio de 30 m); en lo plano, hacia el sur */
  const bajada = p => { const h0 = altura(...p) ?? 0; let mejor = [0, -1], caida = 0.5;
    for (let a = 0; a < 16; a++) { const d = [Math.cos(a * Math.PI / 8), Math.sin(a * Math.PI / 8)], h = altura(p[0] + d[0] * 30, p[1] + d[1] * 30); if (h !== null && h0 - h > caida) { caida = h0 - h; mejor = d; } }
    return mejor.map(r3); };
  /* lo más alto dentro de un polígono, en una rejilla de 5 m */
  const cima = pol => { const xs = pol.map(q => q[0]), zs = pol.map(q => q[1]); let m = null;
    for (let x = Math.min(...xs); x <= Math.max(...xs); x += 5) for (let z = Math.min(...zs); z <= Math.max(...zs); z += 5) { if (!dentro([x, z], pol)) continue; const h = altura(x, z); if (h !== null && (!m || h > m.h)) m = { h, p: [x, z] }; }
    return m ? m.p : null; };
  /* la base: el punto más bajo de la huella (las cuatro esquinas y el centro) */
  const baseDe = (c, F, ancho, fondo) => { const e = [F[1], -F[0]], hs = [];
    for (const [a, b] of [[0, 0], [-1, -1], [1, -1], [1, 1], [-1, 1]]) { const h = altura(c[0] + e[0] * a * ancho / 2 + F[0] * b * fondo / 2, c[1] + e[1] * a * ancho / 2 + F[1] * b * fondo / 2); if (h !== null) hs.push(h); }
    return hs.length ? Math.min(...hs) : null; };
  /* (7‑dic) lo más bajo y lo más alto del suelo bajo toda la huella, en una rejilla de 8 m o menos con los bordes y las esquinas */
  const nivelDe = (c, F, ancho, fondo) => { const e = [F[1], -F[0]], na = Math.max(2, Math.ceil(ancho / 8)), nf = Math.max(2, Math.ceil(fondo / 8)); let min = Infinity, max = -Infinity;
    for (let i = 0; i <= na; i++) for (let j = 0; j <= nf; j++) { const a = i / na - 0.5, b = j / nf - 0.5, h = altura(c[0] + e[0] * a * ancho + F[0] * b * fondo, c[1] + e[1] * a * ancho + F[1] * b * fondo); if (h === null) return null; if (h < min) min = h; if (h > max) max = h; }
    return { min, max }; };
  /* el nombre descriptivo: el barrio del sector (o el de un vecino, si el del sector lleva el nombre de la institución) */
  const MARCA = /universi|polit[eé]cnic|tecnol[oó]gic|\bSENA\b|\bITM\b|\bEIA\b|\bCES\b|colegio mayor|pascual bravo|ceip|minuto|lasall|adventista|bolivariana|eafit|luis amig|estadio|\bu\.\s*d\.|unidad deportiva|facultad|nacional/i;
  const barrioDe = p => {
    const [i, j] = idDe(...p).slice(1).split('_').map(Number);
    for (const [di, dj] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { const b = sectores.get('V' + (i + di) + '_' + (j + dj))?.barrio; if (b && !MARCA.test(b)) return b.replace(/^B\.\s*/, ''); }
    return null;
  };
  /* cuántos edificios de los datos tienen su centro dentro de un polígono */
  const edificiosDentro = pol => { const xs = pol.map(q => q[0]), zs = pol.map(q => q[1]), c = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...zs) + Math.max(...zs)) / 2];
    return cercanos(rEdificios, c, Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...zs) - Math.min(...zs)) / 2 + 160).filter(o => dentro(centroide(o.huella), pol)).length; };
  /* el sitio libre más cercano dentro de un polígono (el campus queda en su lote, no en el del vecino) */
  const libreDentro = (pol, p, u, ancho, fondo, radio, alAndén, desnivel = null, parejo = Infinity) => { const cand = [];
    for (let dx = -radio; dx <= radio; dx += 2) for (let dz = -radio; dz <= radio; dz += 2) { const d = Math.hypot(dx, dz), c = [p[0] + dx, p[1] + dz]; if (d <= radio && dentro(c, pol)) cand.push([d, c]); }
    cand.sort((a, b) => a[0] - b[0]);
    return elegir(cand, alAndén, u, ancho, fondo, desnivel, parejo); };
  let nFid = 0;
  const cita = f => f ? f.dataset + ' ' + f.release + ' · ' + f.origen + ' · ' + f.licencia + ' · ' + f.atribucion : 'datos abiertos';
  /* «callado»: un intento que no es el último no escribe «sin sitio libre» en el informe. «reorientar»: el frente se vuelve a
     calcular en el sitio hallado (el mirador que bajó de la cima mira hacia donde baja la ladera allí), si el modelo cabe así.
     (7‑dic) «parejo»: vale el sitio más cercano donde el suelo bajo la huella no sube ni baja más de tantos metros; si no lo hay, el
     más parejo. «zocalo»: la pieza se apoya
     en lo más alto de su huella (no en lo más bajo, donde la ladera tapaba el estadio, que es bajo) y el juego le pone debajo un zócalo
     de piedra hasta 30 cm bajo lo más bajo (zocalo_m, desde la base de la pieza hacia abajo) */
  const poner = (l, modelo, nombre, desde, F, ancho, fondo, radio, hundir = 0, alAndén = 25, pol = null, { callado = false, reorientar = null, parejo = Infinity, zocalo = false } = {}) => {
    const desnivel = Number.isFinite(parejo) ? c => { const n = nivelDe(c, F, ancho, fondo); return n ? n.max - n.min : Infinity; } : null;
    const u = [-F[1], F[0]], sitio = pol ? libreDentro(pol, desde, u, ancho, fondo, radio, alAndén, desnivel, parejo) : cercaLibre(desde, u, ancho, fondo, radio, alAndén, desnivel, parejo);
    if (!sitio) { if (!callado) informe.push('sin sitio libre: ' + l.nombre); return false; }
    if (reorientar) { const F2 = reorientar(sitio.centro); if (libre(sitio.centro, [-F2[1], F2[0]], ancho, fondo)) F = F2; }
    let base, bajo = 0;
    if (zocalo) { const n = nivelDe(sitio.centro, F, ancho, fondo); if (n === null) { informe.push('sin relieve: ' + l.nombre); return false; } base = n.max + 0.05 - hundir; bajo = base - (n.min - 0.3); }
    else { base = baseDe(sitio.centro, F, ancho, fondo); if (base === null) { informe.push('sin relieve: ' + l.nombre); return false; } base -= hundir; }
    const p = { id: 'fidelidad_' + l.tipo + '_' + String(++nFid).padStart(2, '0'), modelo, nombre, sector: idDe(...sitio.centro), centro: sitio.centro.map(r1), frente: F, ancho: r1(ancho), fondo: r1(fondo), base_m: r1(base), ...(bajo >= 0.3 ? { zocalo_m: r1(bajo) } : {}), fuente: cita(fid.fuentes[l.fuente === 'landuse' ? 'landuse' : 'places']), dato: l.nombre_dato || l.nombre };
    piezas.push(p); ocupados.push(p);
    informe.push(nombre + ' → ' + modelo + (sitio.movido > 0 ? ', movido ' + Math.round(sitio.movido) + ' m al espacio libre' : '') + (p.zocalo_m ? ', zócalo de ' + p.zocalo_m + ' m' : ''));
    return true;
  };
  const cuenta = {};
  for (const l of fid.lugares) {
    if (!sectores.has(idDe(l.x, l.z))) continue;   // el sector no está en el mundo
    const antes = nFid;
    if (l.tipo === 'mirador') {
      if (/nutibara/i.test(l.nombre) || /las palmas/i.test(l.nombre)) continue;
      const desde = (l.cerro_tutelar && l.poligono && cima(l.poligono)) || [l.x, l.z];
      if (l.cerro_tutelar) {
        /* en la cima, junto a una vía. Si no se puede, en el mismo cerro (dentro de su polígono, si lo trae), hasta 250 m de la cima
           y a menos de 150 m de una vía o un sendero: El Volador, La Asomadera, El Picacho y Las Tres Cruces son parques o lomas
           sin calle cerca de la cima. Y si tampoco, en la cima, aunque a ella se llegue caminando por el monte */
        const nombre = 'Mirador del ' + l.nombre, F = bajada(desde);
        poner(l, 'mirador_cerro', nombre, desde, F, 18, 18, 60, 0.65, 25, null, { callado: true, zocalo: true })
          || poner(l, 'mirador_cerro', nombre, desde, F, 18, 18, 250, 0.65, 150, l.poligono || null, { callado: true, reorientar: bajada, zocalo: true })
          || poner(l, 'mirador_cerro', nombre, desde, F, 18, 18, 60, 0.65, Infinity, null, { zocalo: true });
      }
      else { const barrio = barrioDe(desde); poner(l, 'mirador_valle', 'Mirador' + (barrio ? ' · ' + barrio : ''), desde, bajada(desde), 16, 9, 60, 1.78, 25, null, { zocalo: true }); }
    } else if (l.tipo === 'skatepark') {
      /* el de la 4 Sur ya está (la pieza del acto 2, en principal.js; los datos lo ponen unos 480 m al sur, bajo el puente: se
         anotó en las preguntas pendientes), y un patinódromo es una pista de patinaje, no un skatepark */
      if (/cuatro sur|4 sur/i.test(l.nombre) || /patin[oó]dromo/i.test(l.nombre)) continue;
      const u = ejeCalle([l.x, l.z]);
      const barrio = barrioDe([l.x, l.z]);
      /* (7‑dic) en lo parejo, si lo hay cerca: el skatepark trae su propio zócalo, de 2 m bajo la losa */
      poner(l, 'skatepark_4sur', 'Skatepark' + (barrio ? ' · ' + barrio : ''), [l.x, l.z], [-u[1], u[0]].map(r3), 28, 20, 60, 1.8, 25, null, { parejo: 3, zocalo: true });
    } else if (l.tipo === 'universidad') {
      if (!l.poligono || (l.area_m2 || 0) < 15000) continue;
      const R = rectangulo(l.poligono), { frente } = frenteHacia(R.centro, R.v), barrio = barrioDe(R.centro);
      poner(l, 'campus_universidad', 'Campus universitario' + (barrio ? ' · ' + barrio : ''), R.centro, frente.map(r3), 48, 32, 160, 0, 40, l.poligono, { parejo: 6, zocalo: true });
    } else if (l.tipo === 'estadio') {
      if (!l.poligono || /atanasio/i.test(l.nombre) || /vel[oó]dromo|bmx|patinaje/i.test(l.nombre)) continue;
      const R = rectangulo(l.poligono), { frente } = frenteHacia(R.centro, R.v), barrio = barrioDe(R.centro), nombre = 'Estadio' + (barrio ? ' · ' + barrio : '');
      /* del tamaño real si cabe libre (las tribunas de algunos están en los datos como edificios); si no, un poco más pequeño */
      let puesto = false;
      for (const k of [1, 0.85, 0.7]) if ((puesto = poner(l, 'estadio_abierto', nombre, R.centro, frente.map(r3), Math.max(90, R.w * k), Math.max(64, R.d * k), 30, 0, 60, null, { callado: true, parejo: 6, zocalo: true }))) break;
      if (!puesto) informe.push('sin sitio libre: ' + l.nombre + ' (' + edificiosDentro(l.poligono) + ' edificios de los datos dentro de su polígono)');
    }
    if (nFid > antes) cuenta[l.tipo] = (cuenta[l.tipo] || 0) + 1;
  }
  informe.push(nFid + ' piezas de la fidelidad (de ' + fid.lugares.length + ' lugares): ' + Object.entries(cuenta).map(([k, v]) => v + ' ' + k).join(', '));
}

const salida = {
  version: 1,
  descripcion: 'Dónde van en el mundo de 250 m los modelos 3D del #49 (comun/modelos/hitos.js): los edificios reales que llevan modelo propio (por su id en el mundo), las piezas sueltas (la Plaza Botero, las estaciones de Las Bicis y las del Metro) y los mentores del acto 1. Lo genera herramientas/hitos-valle.mjs desde arte-barrios-valle.json y los sectores del mundo; no se edita a mano.',
  objetos, piezas, mentores
};
const texto = JSON.stringify(salida, null, 1) + '\n';
if (process.argv.includes('--comprobar')) {
  if (!existsSync(SALIDA) || readFileSync(SALIDA, 'utf8') !== texto) { console.error('✗ contenido/run-city/hitos-valle.json no está al día: corre node herramientas/hitos-valle.mjs'); process.exit(1); }
  console.log('✓ hitos-valle.json al día (' + Object.keys(objetos).length + ' edificios, ' + piezas.length + ' piezas, ' + mentores.length + ' mentores)');
} else {
  writeFileSync(SALIDA, texto);
  for (const l of informe) console.log('·', l);
  console.log('✓ escrito contenido/run-city/hitos-valle.json (' + Object.keys(objetos).length + ' edificios, ' + piezas.length + ' piezas, ' + mentores.length + ' mentores)');
}
