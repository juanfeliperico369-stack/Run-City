#!/usr/bin/env node
/* Run City · el escaneo del valle entero: los errores de la física y la topografía falsa (7‑dic‑2026, Claude B).
   El autor: «necesito bastante que escaneen todo el mapa para buscar esos errores de las físicas y falsas topografías».
   Lee los sectores del valle sin navegador y mide con las mismas cuentas del juego (juego/src/mundo.js):
   - el relieve: cada celda son dos triángulos, como altura();
   - las vías: con alturasTramo() del juego (juego/src/calzadas.js): la cota de cada punto (tramos[].alturas, desde el 8‑dic) o,
     sin ella, rectas desde la altura de su nodo inicial con su pendiente;
   - el suelo de la física: el relieve, o la vía cuando va por encima, como superficie().
   Busca ocho errores:
   1. costura: el borde de dos sectores vecinos no casa, y queda un escalón en la frontera;
   2. pico u hoyo: una celda que se sale de sus cuatro vecinas;
   3. acantilado: entre dos celdas vecinas (10 m), una pendiente de más del 150 %;
   4. escalón en el nodo: la vía llega a su nodo final a otra altura que la del nodo, porque alturasTramo usa la pendiente;
   5. vía flotando: la vía va más de 1 m por encima del relieve, y en su borde hay una caída;
   6. vía enterrada: el relieve tapa la vía más de 0,7 m. El jugador camina por el relieve, no por la vía;
   7. borde con caída sin baranda: a 0,5 o 1,5 m del borde de lo que se pisa (la calzada con sus andenes) el suelo baja más de
      1,5 m, y no hay baranda. Desde el 8‑dic la regla es la del juego (juego/src/bordes.js): donde hay caída, el juego pone una
      baranda que choca y, donde el relieve se aparta de la vía, un muro de contención; una sonda que cae en otra vía (un cruce,
      una salida, la gemela) deja ese lado abierto. Se cuentan los metros de baranda y de muro;
   8. pendiente imposible: una vía de más del 40 % en 20 m o más. Las calles más empinadas del mundo rondan el 35 %.
   Los puentes y los túneles (nivel distinto de 0) no cuentan para 5, 6 y 7.
   Lo justificado (8‑dic): un acantilado o un pico a más de 20 m de toda vía es la montaña (el relieve SRTM de las laderas); ahí no
   se llega por la vía y la red de seguridad del suelo del motor (5.9.0) lo vuelve pared para todos los vehículos. Se cuentan aparte.
   Escribe mundo/valle/fidelidad/escaneo-fisica-topografia.json con los totales, los sectores con más errores y los peores
   casos de cada tipo, con sus coordenadas, y lo resume en la consola.
   Sirve igual para Orbe (8‑dic): los sectores se buscan por su posición, no por el nombre (en el valle V54_101, en Orbe A4 o A-N1).
   Uso: node herramientas/escanear-valle.mjs [--dir carpeta-de-sectores] [--salida ruta.json]
        node herramientas/escanear-valle.mjs --orbe   (la isla publicada: mundo/orbe/expansion-v2/ciudad) */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { decodificar } from '../comun/sector-formato.js';
import { alturasTramo, rejillaCalzadas } from '../juego/src/calzadas.js';
import { bordesDeVia, rejillaPisable, enOtraPisable, largoBorde, cercaDeVia } from '../juego/src/bordes.js';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const iDir = process.argv.indexOf('--dir'), orbe = process.argv.includes('--orbe');
const dir = iDir > 0 ? path.resolve(process.argv[iDir + 1]) : path.join(raiz, orbe ? 'mundo/orbe/expansion-v2/ciudad' : 'mundo/valle/ciudad');
const iSal = process.argv.indexOf('--salida');
const salida = iSal > 0 ? path.resolve(process.argv[iSal + 1]) : path.join(raiz, orbe ? 'mundo/orbe/expansion-v2/escaneo-fisica-topografia.json' : 'mundo/valle/fidelidad/escaneo-fisica-topografia.json');
const AEROPUERTO = new Set(['pista', 'rodaje', 'plataforma']);   // como AEROPUERTO de juego/src/mundo.js
const U = { pico: 6, acantilado: 15, escalon: 0.25, flota: 1, enterrada: 0.7, caida: 1.5, pendiente: 0.4 };   // los umbrales, en metros
const PASO = 2;   // cada cuántos metros se mide a lo largo de una vía

/* 1. leer todo: el relieve de cada sector, los nodos y las vías */
const sectores = new Map(), nodos = new Map(), vias = [], aNivel = [];
let T = 250;
const porCelda = new Map();   // la celda de cada sector (su origen / T) → su id
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.json') && !/^(indice|semaforos)/.test(f))) {
  const s = decodificar(JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')));
  if (!s.id || !s.origen || !Array.isArray(s.tramos)) continue;
  T = s.tamano_m || T;
  const r = s.relieve;
  porCelda.set(Math.round(s.origen[0] / T) + '_' + Math.round(s.origen[1] / T), s.id);
  if (r && r.alturas_m) sectores.set(s.id, { id: s.id, o: s.origen, nx: r.nx, nz: r.nz, h: Float64Array.from(r.alturas_m), nombre: s.barrio || s.nombre || '' });
  for (const n of s.nodos) nodos.set(n.id, n);
  for (const t of s.tramos) {
    if (t.red === 'vial' && t.puntos?.length > 1) vias.push({ s: s.id, t });
    if (t.puntos?.length > 1 && (t.red === 'vial' ? !AEROPUERTO.has(t.tipo) : t.red === 'ciclovia')) aNivel.push(t);
  }
}
const idEn = (x, z) => porCelda.get(Math.floor(x / T) + '_' + Math.floor(z / T));
/* la altura del relieve, como MundoOrbe.altura(): null si el sector no existe */
function altura(x, z) {
  const s = sectores.get(idEn(x, z)); if (!s) return null;
  const paso = T / Math.max(1, s.nx - 1), u = (x - s.o[0]) / paso, v = (z - s.o[1]) / paso;
  const i = Math.max(0, Math.min(s.nx - 2, Math.floor(u))), j = Math.max(0, Math.min(s.nz - 2, Math.floor(v)));
  const f = Math.min(1, Math.max(0, u - i)), g = Math.min(1, Math.max(0, v - j));
  const h = s.h, k = j * s.nx + i, ha = h[k], hb = h[k + 1], hc = h[k + s.nx], hd = h[k + s.nx + 1];
  return f + g <= 1 ? ha + (hb - ha) * f + (hc - ha) * g : hd + (hc - hd) * (1 - f) + (hb - hd) * (1 - g);
}

/* lo que se pisa como vía, como en el juego (mundo.js: _calzadasDe y _bordes): las calzadas, las ciclovías y los discos de los cruces */
const viasDeNodo = new Map();
for (const t of aNivel) if (t.red === 'vial') for (const id of [t.desde, t.hasta]) (viasDeNodo.get(id) || viasDeNodo.set(id, []).get(id)).push(t);
const discos = [];
for (const [id, l] of viasDeNodo) { const n = nodos.get(id); if (n && l.length >= 3) discos.push({ n, c: n.posicion, h: n.altura_m, r: Math.max(...l.map(t => t.calzada_m ?? t.ancho_m)) / 2 + 0.6 }); }
const PISABLE = rejillaPisable(rejillaCalzadas(aNivel, id => nodos.get(id)?.altura_m, discos));

/* lo hallado: los totales, por sector, y los peores casos de cada tipo */
const TIPOS = ['costura', 'pico_u_hoyo', 'acantilado', 'escalon_en_nodo', 'via_flotando', 'via_enterrada', 'borde_con_caida', 'pendiente_imposible'];
const total = Object.fromEntries(TIPOS.map(k => [k, 0])), porSector = new Map(), peores = Object.fromEntries(TIPOS.map(k => [k, []]));
const justificados = { acantilado: 0, pico_u_hoyo: 0 }, MONTANA = 20;   // a más de 20 m de toda vía: la montaña
let metrosBordeConCaida = 0, metrosBaranda = 0, metrosMuro = 0;
const r2 = v => Math.round(v * 100) / 100;
function anotar(tipo, sector, x, z, magnitud, extra = {}) {
  if (tipo in justificados && !cercaDeVia(PISABLE, x, z, MONTANA)) { justificados[tipo]++; return; }
  total[tipo]++;
  const c = porSector.get(sector) || porSector.set(sector, Object.fromEntries(TIPOS.map(k => [k, 0]))).get(sector); c[tipo]++;
  const L = peores[tipo]; L.push({ magnitud_m: r2(magnitud), sector, x: r2(x), z: r2(z), ...extra });
  if (L.length > 4000) { L.sort((a, b) => b.magnitud_m - a.magnitud_m); L.length = 500; }
}

/* 2. el relieve: costuras, picos u hoyos y acantilados */
for (const s of sectores.values()) {
  const { nx, nz, h } = s, paso = T / Math.max(1, nx - 1), [ox, oz] = s.o;
  const ci = Math.round(ox / T), cj = Math.round(oz / T);
  /* la costura con el vecino de +x (su primera columna) y con el de +z (su primera fila): los dos bordes son la misma línea */
  const ex = sectores.get(porCelda.get((ci + 1) + '_' + cj)), ez = sectores.get(porCelda.get(ci + '_' + (cj + 1)));
  if (ex && ex.nx === nx && ex.nz === nz) { let m = 0, jm = 0; for (let j = 0; j < nz; j++) { const d = Math.abs(h[j * nx + nx - 1] - ex.h[j * nx]); if (d > m) { m = d; jm = j; } } if (m > U.escalon) anotar('costura', s.id, ox + T, oz + jm * paso, m, { con: ex.id }); }
  if (ez && ez.nx === nx && ez.nz === nz) { let m = 0, im = 0; for (let i = 0; i < nx; i++) { const d = Math.abs(h[(nz - 1) * nx + i] - ez.h[i]); if (d > m) { m = d; im = i; } } if (m > U.escalon) anotar('costura', s.id, ox + im * paso, oz + T, m, { con: ez.id }); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const k = j * nx + i, v = h[k];
    if (i > 0 && i < nx - 1 && j > 0 && j < nz - 1) {
      const lap = v - (h[k - 1] + h[k + 1] + h[k - nx] + h[k + nx]) / 4;
      if (Math.abs(lap) > U.pico) anotar('pico_u_hoyo', s.id, ox + i * paso, oz + j * paso, Math.abs(lap), { forma: lap > 0 ? 'pico' : 'hoyo' });
    }
    if (i < nx - 1) { const d = Math.abs(h[k + 1] - v); if (d > U.acantilado) anotar('acantilado', s.id, ox + (i + 0.5) * paso, oz + j * paso, d, { pendiente_pct: Math.round(d / paso * 100) }); }
    if (j < nz - 1) { const d = Math.abs(h[k + nx] - v); if (d > U.acantilado) anotar('acantilado', s.id, ox + i * paso, oz + (j + 0.5) * paso, d, { pendiente_pct: Math.round(d / paso * 100) }); }
  }
}

/* 3. las vías: el escalón en el nodo, flotando, enterrada, el borde con caída y la pendiente */
let medidas = 0, kmVia = 0;
for (const { s: sid, t } of vias) {
  const n0 = nodos.get(t.desde), n1 = nodos.get(t.hasta); if (!n0) continue;
  const P = t.puntos, h0 = n0.altura_m, ficha = { tramo: t.id, nombre: t.nombre || '', tipo: t.tipo };
  const p3 = alturasTramo(t, h0), S = [0];   /* la vía como la dibuja el juego, y la distancia a lo largo de cada punto */
  for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const L = S[S.length - 1];
  kmVia += L / 1000;
  if (n1 && L > 0) {
    const d = Math.abs(p3[p3.length - 1][1] - n1.altura_m);
    if (d > U.escalon) anotar('escalon_en_nodo', sid, n1.posicion[0], n1.posicion[1], d, ficha);
    /* la pendiente: la mayor en 20 m o más a lo largo de la vía (con la cota de cada punto, una cuesta corta también cuenta) */
    let real = 0, dh = 0;
    if (L >= 20) for (let i = 0, j = 0; i < P.length; i++) { while (j < P.length - 1 && S[j] - S[i] < 20) j++; if (S[j] - S[i] < 20) break; const g = Math.abs(p3[j][1] - p3[i][1]) / (S[j] - S[i]); if (g > real) { real = g; dh = Math.abs(p3[j][1] - p3[i][1]); } }
    if (real > U.pendiente) anotar('pendiente_imposible', sid, (P[0][0] + P[P.length - 1][0]) / 2, (P[0][1] + P[P.length - 1][1]) / 2, dh, { ...ficha, pendiente_pct: Math.round(real * 100), largo_m: Math.round(L) });
  }
  if (t.nivel) continue;   // los puentes y los túneles van por encima o por debajo a propósito
  let peorF = null, peorE = null;
  for (let i = 1; i < P.length; i++) {
    const [ax, az] = P[i - 1], [bx, bz] = P[i], l = Math.hypot(bx - ax, bz - az); if (!l) continue;
    const dx = (bx - ax) / l, dz = (bz - az) / l, nx = -dz, nz = dx;
    for (let d = 0; d < l; d += PASO) {
      const x = ax + dx * d, z = az + dz * d, hv = p3[i - 1][1] + (p3[i][1] - p3[i - 1][1]) * d / l, hr = altura(x, z); if (hr === null) continue;
      medidas++;
      const sobre = hv - hr;
      if (sobre > U.flota && (!peorF || sobre > peorF.m)) peorF = { m: sobre, x, z };
      if (-sobre > U.enterrada && (!peorE || -sobre > peorE.m)) peorE = { m: -sobre, x, z };
    }
  }
  if (peorF) anotar('via_flotando', sid, peorF.x, peorF.z, peorF.m, ficha);
  if (peorE) anotar('via_enterrada', sid, peorE.x, peorE.z, peorE.m, ficha);
  /* el borde: la misma cuenta del juego (bordes.js). Lo que tiene caída lleva baranda; si quedara un metro con caída y sin
     baranda (no debería: la regla las pone todas), es un error */
  if (AEROPUERTO.has(t.tipo)) continue;
  const b = bordesDeVia(P, p3, (t.ancho_m || t.calzada_m || 6) / 2, altura, (x, z, y) => enOtraPisable(PISABLE, x, z, y, t));
  metrosBordeConCaida += b.metros;
  const conBaranda = b.barandas.reduce((s, q) => s + largoBorde(q.puntos), 0); metrosBaranda += conBaranda;
  for (const w of b.muros) metrosMuro += largoBorde(w.puntos);
  if (b.peor && !conBaranda) anotar('borde_con_caida', sid, b.peor.x, b.peor.z, b.peor.m, ficha);
}

/* 4. el informe */
for (const k of TIPOS) { peores[k].sort((a, b) => b.magnitud_m - a.magnitud_m); peores[k].length = Math.min(peores[k].length, 200); }
const peso = c => c.costura * 3 + c.pico_u_hoyo * 2 + c.acantilado + c.escalon_en_nodo * 3 + c.via_flotando * 3 + c.via_enterrada * 2 + c.borde_con_caida * 3 + c.pendiente_imposible * 3;
const sectoresPeores = [...porSector].map(([id, c]) => ({ sector: id, barrio: sectores.get(id)?.nombre || '', puntaje: peso(c), ...c })).sort((a, b) => b.puntaje - a.puntaje).slice(0, 60);
const informe = {
  version: 1, fecha: new Date().toISOString().slice(0, 10),
  que_es: 'El escaneo del valle entero con las cuentas del juego (juego/src/mundo.js): la física y la topografía falsa. herramientas/escanear-valle.mjs',
  umbrales_m: U, paso_m: PASO,
  medido: { sectores: sectores.size, nodos: nodos.size, vias: vias.length, km_de_via: Math.round(kmVia), puntos_de_via_medidos: medidas },
  total, justificados: { ...justificados, por_que: 'a más de ' + MONTANA + ' m de toda vía: la montaña, donde la red de seguridad del suelo es pared' }, metros_de_borde_con_caida: metrosBordeConCaida, metros_de_baranda: Math.round(metrosBaranda), metros_de_muro: Math.round(metrosMuro),
  sectores_peores: sectoresPeores, peores
};
fs.mkdirSync(path.dirname(salida), { recursive: true });
fs.writeFileSync(salida, JSON.stringify(informe) + '\n');
console.log(`Escaneo del valle: ${sectores.size} sectores, ${vias.length} vías (${Math.round(kmVia)} km), ${medidas} puntos de vía medidos.`);
for (const k of TIPOS) { const p = peores[k][0]; console.log(`- ${k}: ${total[k]}${k in justificados ? ` cerca de las vías, y ${justificados[k]} en la montaña (justificados)` : ''}${p ? ` (el peor: ${p.magnitud_m} m en ${p.sector}, x ${p.x}, z ${p.z}${p.nombre ? ', ' + p.nombre : ''})` : ''}`); }
console.log(`- borde con caída: ${Math.round(metrosBordeConCaida / 100) / 10} km, con ${Math.round(metrosBaranda / 100) / 10} km de baranda; muros de contención: ${Math.round(metrosMuro / 100) / 10} km`);
console.log('Los sectores con más errores: ' + sectoresPeores.slice(0, 8).map(s => `${s.sector}${s.barrio ? ' (' + s.barrio + ')' : ''}`).join(', '));
console.log('→ ' + path.relative(raiz, salida));
