#!/usr/bin/env node
/* Run City · herramientas/traer-guatape.mjs — convierte ../motorcity/datos/guatape/mundo.mc4 (Turno Cero, Overture + SRTM)
   en sectores compactos formato 2 bajo mundo/guatape/ciudad/ (500 m, relieve relativo al embalse 1 886 m, vías, edificios
   con zócalos y los hitos La Piedra del Peñol y Malecón de Guatapé).
   Uso: node herramientas/traer-guatape.mjs [ruta-mc4] */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FUENTE = path.resolve(process.argv[2] || path.join(RAIZ, '../motorcity/datos/guatape/mundo.mc4'));
const SALIDA = path.join(RAIZ, 'mundo/guatape/ciudad');

if (!fs.existsSync(FUENTE)) {
  console.error('✗ No existe la fuente de Guatapé:', FUENTE);
  process.exit(1);
}

const u8 = fs.readFileSync(FUENTE);
const metaLen = u8.readUInt32LE(4);
const meta = JSON.parse(u8.subarray(8, 8 + metaLen).toString('utf8'));
const base = 8 + metaLen;
const leerCapa = nombre => {
  const c = meta.capas[nombre], b = u8.subarray(base + c.o, base + c.o + c.n);
  const raw = c.z === 0 ? b : zlib.inflateRawSync(b);
  if (c.tipo === 'json') return JSON.parse(raw.toString('utf8'));
  const ab = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength);
  if (c.tipo === 'i16') return new Int16Array(ab);
  if (c.tipo === 'u16') return new Uint16Array(ab);
  return raw;
};

const T = 500;
const W_M = meta.W * meta.tile, H_M = meta.H * meta.tile;   // 4760 × 3650 m
const COLS = Math.ceil(W_M / T), ROWS = Math.ceil(H_M / T); // 10 × 8 = 80 sectores
const NIVEL_EMBALSE = 1886;
const suelo = leerCapa('suelo');
const relieve = leerCapa('relieve');
const rm = meta.capas.relieve;
const vias = leerCapa('vias');
const eds = leerCapa('edificios');

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const r1 = v => Math.round(v * 10) / 10;
const r2 = v => Math.round(v * 100) / 100;

/* convierte (x, z_norte) a coordenadas de mundo.mc4 (x, y_sur) */
function esAgua(x, z) {
  if (x < 0 || x >= W_M || z < 0 || z >= H_M) return true;
  const tx = clamp(Math.floor(x / meta.tile), 0, meta.W - 1);
  const ty = clamp(Math.floor((H_M - z) / meta.tile), 0, meta.H - 1);
  return suelo[ty * meta.W + tx] === 8;
}

function srtmEn(x, z) {
  const fx = clamp(x / (rm.paso * meta.tile), 0, rm.w - 1.001);
  const fy = clamp((H_M - z) / (rm.paso * meta.tile), 0, rm.h - 1.001);
  const i0 = Math.floor(fx), j0 = Math.floor(fy), tx = fx - i0, ty = fy - j0;
  const i1 = Math.min(rm.w - 1, i0 + 1), j1 = Math.min(rm.h - 1, j0 + 1);
  const a = relieve[j0 * rm.w + i0], b = relieve[j0 * rm.w + i1];
  const c = relieve[j1 * rm.w + i0], d = relieve[j1 * rm.w + i1];
  return (a * (1 - tx) + b * tx) * (1 - ty) + (c * (1 - tx) + d * tx) * ty;
}

/* altura determinista y continua en costuras: embalse en -2,5 m, tierra seca ≥ 0,8 m */
function alturaEn(x, z) {
  if (esAgua(x, z)) return -2.5;
  /* chequeo suave de orilla (10 m): si casi todo alrededor es agua, bajar suavemente */
  let nAgua = 0;
  for (const [dx, dz] of [[8, 0], [-8, 0], [0, 8], [0, -8]]) if (esAgua(x + dx, z + dz)) nAgua++;
  const h = Math.max(0.85, srtmEn(x, z) - NIVEL_EMBALSE);
  return nAgua >= 3 ? Math.max(0.45, Math.min(h, 2.2)) : h;
}

const encPlano = (pts, ox, oz, k) => {
  const out = [];
  let px = Math.round((pts[0][0] - ox) * k), pz = Math.round((pts[0][1] - oz) * k);
  out.push(px, pz);
  for (let i = 1; i < pts.length; i++) {
    const x = Math.round((pts[i][0] - ox) * k), z = Math.round((pts[i][1] - oz) * k);
    out.push(x - px, z - pz); px = x; pz = z;
  }
  return out;
};

/* inicializar los 80 sectores */
const sectores = new Map();
for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) {
  const id = `V${i}_${j}`;
  sectores.set(id, { id, i, j, origen: [i * T, j * T], nodos: new Map(), tramos: [], objetos: [], agua: [], hitos: [] });
}
const secDe = (x, z) => sectores.get(`V${clamp(Math.floor(x / T), 0, COLS - 1)}_${clamp(Math.floor(z / T), 0, ROWS - 1)}`);

/* 1. vías reales (362 polilíneas) con nodos estables compartidos */
const VIA_TIPO = { 1: 'local', 2: 'avenida', 3: 'carretera', 4: 'carretera', 5: 'peatonal', 6: 'peatonal', 7: 'peatonal', 8: 'peatonal' };
const nodoId = (x, z) => `ng_${Math.round(x * 10)}_${Math.round(z * 10)}`;
const asegurarNodo = (sec, x, z) => {
  const id = nodoId(x, z);
  if (!sec.nodos.has(id)) sec.nodos.set(id, { id, posicion: [r2(x), r2(z)], altura_m: r2(Math.max(0.6, alturaEn(x, z))), cruce: 'ninguno' });
  return id;
};

const gpsTipos = ['local', 'avenida', 'carretera', 'peatonal'];
const gpsNodoIdx = new Map();
const idNodoGps = id => { if (!gpsNodoIdx.has(id)) gpsNodoIdx.set(id, gpsNodoIdx.size); return gpsNodoIdx.get(id); };
const gpsVias = [];
let nTramos = 0;
for (let vi = 0; vi < vias.length; vi++) {
  const [vTipo, nombre, anchoOrig, flat] = vias[vi];
  if (!Array.isArray(flat) || flat.length < 4) continue;
  const pts = [];
  for (let k = 0; k < flat.length; k += 2) {
    const x = flat[k], z = H_M - flat[k + 1];
    if (x < 0 || x > W_M || z < 0 || z > H_M) continue;
    if (!pts.length || Math.hypot(x - pts[pts.length - 1][0], z - pts[pts.length - 1][1]) >= 1.2) pts.push([r2(x), r2(z)]);
  }
  if (pts.length < 2) continue;
  const tipo = VIA_TIPO[vTipo] || 'local';
  const calzada = clamp(Number(anchoOrig) || (tipo === 'carretera' ? 9 : tipo === 'avenida' ? 10 : tipo === 'peatonal' ? 4 : 6.5), 3.6, 12);
  /* dividir la vía en tramos por sector donde cae el punto medio de cada segmento consecutivo */
  let grupo = [pts[0]], secAct = secDe(pts[0][0], pts[0][1]);
  const cerrarTramo = (sec, arr) => {
    if (arr.length < 2) return;
    const desde = asegurarNodo(sec, arr[0][0], arr[0][1]);
    const hasta = asegurarNodo(sec, arr[arr.length - 1][0], arr[arr.length - 1][1]);
    if (desde === hasta) return;
    let long = 0;
    for (let m = 1; m < arr.length; m++) long += Math.hypot(arr[m][0] - arr[m - 1][0], arr[m][1] - arr[m - 1][1]);
    const h0 = sec.nodos.get(desde).altura_m, h1 = sec.nodos.get(hasta).altura_m;
    const pendiente = long > 0.1 ? +(clamp((h1 - h0) / long, -0.35, 0.35).toFixed(4)) : 0;
    sec.tramos.push({
      id: `vg_${++nTramos}`, red: 'vial', tipo, nombre: nombre || 'Vía de Guatapé',
      desde, hasta, calzada_m: r1(calzada), ancho_m: r1(calzada + 2.4), nivel: 0, pendiente,
      p_cm: encPlano(arr, sec.origen[0], sec.origen[1], 100)
    });
    const pDelta = [];
    let px = Math.round(arr[0][0]), pz = Math.round(arr[0][1]);
    pDelta.push(px, pz);
    for (let m = 1; m < arr.length; m++) { const x = Math.round(arr[m][0]), z = Math.round(arr[m][1]); pDelta.push(x - px, z - pz); px = x; pz = z; }
    gpsVias.push([idNodoGps(desde), idNodoGps(hasta), 0, Math.round(calzada + 2.4), gpsTipos.indexOf(tipo), ...pDelta]);
  };
  for (let k = 1; k < pts.length; k++) {
    const p = pts[k], sP = secDe(p[0], p[1]);
    if (sP.id === secAct.id) grupo.push(p);
    else {
      grupo.push(p);
      cerrarTramo(secAct, grupo);
      grupo = [p]; secAct = sP;
    }
  }
  cerrarTramo(secAct, grupo);
}

/* 2. hitos emblemáticos: La Piedra del Peñol y el Malecón / Muelle de Guatapé */
const PIEDRA = { x: 655.1, z: 835.9, w: 128, d: 104, h: 142 };
const MUELLE = { x: 2912.0, z: 2306.0, w: 28, d: 18, h: 6.5 };
const rectHuella = (cx, cz, w, d) => [
  [r1(cx - w / 2), r1(cz - d / 2)], [r1(cx + w / 2), r1(cz - d / 2)],
  [r1(cx + w / 2), r1(cz + d / 2)], [r1(cx - w / 2), r1(cz + d / 2)]
];
{
  const sP = secDe(PIEDRA.x, PIEDRA.z);
  const baseP = r2(Math.max(12, alturaEn(PIEDRA.x, PIEDRA.z) - 16));
  sP.objetos.push({
    id: 'piedra_penol', nombre: 'La Piedra del Peñol', hito: true, uso: 'hito', frente: 'este',
    base_m: baseP, altura_m: PIEDRA.h,
    huella_dm: encPlano(rectHuella(PIEDRA.x, PIEDRA.z, PIEDRA.w, PIEDRA.d), sP.origen[0], sP.origen[1], 10)
  });
  sP.hitos.push({ id: 'piedra_penol', nombre: 'La Piedra del Peñol', posicion: [PIEDRA.x, PIEDRA.z], altura_m: baseP });

  const sM = secDe(MUELLE.x, MUELLE.z);
  const baseM = r2(Math.max(0.55, alturaEn(2915.4, 2284.0) - 0.1));
  sM.objetos.push({
    id: 'muelle_guatape', nombre: 'Malecón y Muelle de Guatapé', hito: true, uso: 'hito', frente: 'sur',
    base_m: baseM, altura_m: MUELLE.h,
    huella_dm: encPlano(rectHuella(MUELLE.x, MUELLE.z, MUELLE.w, MUELLE.d), sM.origen[0], sM.origen[1], 10)
  });
  sM.hitos.push({ id: 'muelle_guatape', nombre: 'Malecón y Muelle de Guatapé', posicion: [2915.4, 2284.0], altura_m: baseM });
}

/* 3. edificios reales (2 571 huellas Overture del pueblo de los zócalos y riberas) */
let nEd = 0;
for (let ei = 0; ei < eds.lista.length; ei++) {
  const e = eds.lista[ei];
  const cx = e[0], cz = H_M - e[1], pisos = clamp(Math.round(e[5] || 1), 1, 5), flat = e[7];
  if (!Array.isArray(flat) || flat.length < 6) continue;
  if (esAgua(cx, cz)) continue;
  if (Math.hypot(cx - PIEDRA.x, cz - PIEDRA.z) < 88) continue;
  if (Math.hypot(cx - MUELLE.x, cz - MUELLE.z) < 24) continue;
  const huella = [];
  for (let k = 0; k < flat.length; k += 2) huella.push([r1(flat[k]), r1(H_M - flat[k + 1])]);
  /* área mínima y evitar polígonos degenerados */
  let area = 0;
  for (let k = 0; k < huella.length; k++) { const a = huella[k], b = huella[(k + 1) % huella.length]; area += a[0] * b[1] - b[0] * a[1]; }
  area = Math.abs(area) / 2;
  if (area < 12 || area > 12000) continue;
  const sec = secDe(cx, cz);
  const hBase = Math.min(...huella.map(p => alturaEn(p[0], p[1])));
  if (hBase < 0.2) continue;
  sec.objetos.push({
    id: `eg_${++nEd}`, uso: pisos <= 2 ? 'casa' : 'edificio',
    base_m: r2(hBase), altura_m: r1(pisos * 3.1),
    huella_dm: encPlano(huella, sec.origen[0], sec.origen[1], 10)
  });
}

/* 4. escribir los 80 sectores en formato 2 + índice + red GPS */
fs.rmSync(SALIDA, { recursive: true, force: true });
fs.mkdirSync(SALIDA, { recursive: true });

const NX = 26, NZ = 26;
const listaIndice = [];
let bytesTot = 0, maxBytes = 0;

for (const sec of sectores.values()) {
  const [ox, oz] = sec.origen;
  const alturas_cm = [];
  let prev = 0;
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const x = ox + (i / (NX - 1)) * T, z = oz + (j / (NZ - 1)) * T;
    const cm = Math.round(alturaEn(x, z) * 100);
    alturas_cm.push(cm - prev); prev = cm;
  }
  const deps = [];
  for (const [di, dj] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
    const ni = sec.i + di, nj = sec.j + dj;
    if (ni >= 0 && ni < COLS && nj >= 0 && nj < ROWS) deps.push(`V${ni}_${nj}`);
  }
  const obj = {
    version: 1, formato: 2, id: sec.id, origen: sec.origen, tamano_m: T,
    relieve: { nx: NX, nz: NZ, alturas_cm },
    nodos: [...sec.nodos.values()],
    tramos: sec.tramos,
    objetos: sec.objetos,
    agua: sec.agua,
    hitos: sec.hitos
  };
  const txt = JSON.stringify(obj);
  fs.writeFileSync(path.join(SALIDA, sec.id + '.json'), txt);
  bytesTot += txt.length;
  if (txt.length > maxBytes) maxBytes = txt.length;
  listaIndice.push({ id: sec.id, dependencias: deps });
}

const barrios = [
  { id: 'malecon_zocalos', nombre: 'Malecón y Zócalos de Guatapé', zona: 0, poligono: [[2400, 1750], [3450, 1750], [3450, 2450], [2400, 2450]] },
  { id: 'piedra_penol', nombre: 'La Piedra del Peñol', zona: 9, poligono: [[250, 450], [1150, 450], [1150, 1300], [250, 1300]] },
  { id: 'embalse_norte', nombre: 'Embalse de Guatapé · Norte', zona: 7, poligono: [[0, 2000], [5000, 2000], [5000, 4000], [0, 4000]] },
  { id: 'embalse_sur', nombre: 'Embalse de Guatapé · Sur', zona: 7, poligono: [[0, 0], [5000, 0], [5000, 2000], [0, 2000]] }
];

const indice = {
  version: 1, formato: 2, tipo: 'embalse', tamano_m: T,
  nombre: 'Guatapé y la Piedra del Peñol',
  descripcion: 'Fase 4 (R13 de docs/PLAN-RUN-CITY.md): embalse navegable con la flota acuática, La Piedra del Peñol y el pueblo de los zócalos convertidos desde motorcity/datos/guatape/mundo.mc4.',
  atribucion: meta.atribucion || ['© colaboradores de OpenStreetMap (ODbL), vía Overture Maps Foundation', 'Relieve: SRTM/NASA'],
  marco: { origen: [meta.lon0, +(meta.latN - H_M / (meta.ky * meta.tile)).toFixed(6)], escala_m_por_grado: [r2(meta.kx * meta.tile), r2(meta.ky * meta.tile)] },
  limites: [0, 0, COLS * T, ROWS * T],
  inicio: { posicion: [2915.4, 2284.0], rumbo_grados: 0 },
  puertas: [
    { id: 'muelle_valle', nombre: 'Muelle de Guatapé · regreso al Valle de Aburrá', posicion: [2915.4, 2284.0], destino: 'valle', texto: '✈ Volver al Valle de Aburrá', aviso: '✈ Guatapé → Valle de Aburrá · el vuelo de EMSAY' },
    { id: 'muelle_orbe', nombre: 'Muelle de Guatapé · vuelo a Orbe', posicion: [2865.0, 2292.0], destino: 'orbe-ii', texto: '✈ Volver a Orbe', aviso: '✈ Guatapé → Orbe · regreso a la Plaza de la Rotativa' }
  ],
  estaciones: [], lineas: {}, escenas: [],
  barrios,
  red_gps: 'red-gps.json',
  sectores: listaIndice
};
const indTxt = JSON.stringify(indice);
fs.writeFileSync(path.join(SALIDA, 'indice.json'), indTxt);
const gpsHitos = [
  ['piedra_penol', 'La Piedra del Peñol', Math.round(PIEDRA.x), Math.round(PIEDRA.z)],
  ['muelle_guatape', 'Malecón y Muelle de Guatapé', 2915, 2284],
  ['parque_guatape', 'Parque Principal de Guatapé', 3065, 2025]
];
// Máscara compacta de tierra a 20 m, orientada de norte a sur como el mapa.
// Usa la misma fuente que determina el suelo del mundo jugable.
const pasoMapa = 20, mapaAncho = Math.ceil(W_M / pasoMapa), mapaAlto = Math.ceil(H_M / pasoMapa);
const mascara = Buffer.alloc(Math.ceil(mapaAncho * mapaAlto / 8));
for (let fila = 0; fila < mapaAlto; fila++) for (let columna = 0; columna < mapaAncho; columna++) {
  const x = (columna + 0.5) * pasoMapa, z = H_M - (fila + 0.5) * pasoMapa;
  if (!esAgua(x, z)) { const i = fila * mapaAncho + columna; mascara[i >> 3] |= 1 << (i & 7); }
}
const terreno = { ancho: mapaAncho, alto: mapaAlto, paso_m: pasoMapa, norte_m: H_M, tierra: mascara.toString('base64') };
const gpsTxt = JSON.stringify({ version: 1, tipos: gpsTipos, hitos: gpsHitos, vias: gpsVias, agua: [], parques: [], terreno });
fs.writeFileSync(path.join(SALIDA, 'red-gps.json'), gpsTxt);

console.log(`✓ Guatapé generado en mundo/guatape/ciudad/: ${listaIndice.length} sectores (${Math.round(bytesTot / 1024)} KB total, máx ${Math.round(maxBytes / 1024)} KB/sector), ${nTramos} tramos viales, ${nEd} edificios, 2 hitos (La Piedra del Peñol y Malecón), GPS ${Math.round(gpsTxt.length / 1024)} KB`);
