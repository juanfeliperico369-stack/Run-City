/* Run City · Orbe II · el relieve y la costa v2 (O2‑A2 del Claude A, sobre el contrato de Eón: territorio.json).
   Coordenadas [x, z] en metros: x al oriente y z al norte, como el formato de sectores v1 (el dibujo pone el norte en −z).

   Cómo se arma, sin mover la ciudad que ya existe:
   1. Dentro de la isla de hoy (la costa de mundo/orbe/diseno/orbe.mjs), el relieve es EXACTAMENTE el del generador de la
      ciudad: alturaTerreno, con su río, canales, lagunas y el piso igualado bajo las vías.
   2. La única excepción es la franja de 70 m junto a los antiguos acantilados del norte y del oriente, que con Orbe II
      quedan tierra adentro: ahí se quita la rampa que bajaba al mar y queda el relieve seco de antes de esa rampa.
   3. Afuera de la isla de hoy, el terreno nuevo nace de ese mismo relieve seco (continuo en la antigua orilla) y se funde,
      en 450 m, con el terreno de Orbe II: la ley de la llanura costera de siempre, con la costa nueva, más los rasgos de
      RASGOS (cordillera, sierra, colinas, mesetas y llanos), sacados de las zonas y los hitos de territorio.json.
   4. Junto a la costa nueva, la rampa de playa de siempre (70 m), y en los Farallones un acantilado (12 m).
   5. El agua nueva: los lagos de Lagos Altos, con su nivel 1,5 m bajo la meseta. El agua interior total no pasa de
      0,8 km² (validar-relieve.mjs la mide).
   Es diseño ficticio, no geografía medida. Uso: node mundo/orbe/expansion-v2/relieve.mjs [carpeta] escribe un plano
   (plano-relieve.png) y, si se pide, el relieve por sector. */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import * as G from '../diseno/geo.mjs';
import * as D from '../diseno/orbe.mjs';
import { alturaTerreno, relieveSeco, relieveBase, AGUA } from '../diseno/generar.mjs';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
export const T = JSON.parse(fs.readFileSync(path.join(AQUI, 'territorio.json'), 'utf8'));
const suave = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const r2 = v => Math.round(v * 100) / 100;

/* ---------- las dos costas y la orilla vieja que queda tierra adentro ---------- */
const COSTA_L = D.COSTA, COSTA_V2 = T.costa;
const clave = p => p[0] + ',' + p[1];
const enV2 = new Map(COSTA_V2.map((p, i) => [clave(p), i]));
/* un lado de la costa de hoy se conserva si sus dos puntas siguen seguidas en la costa nueva */
const sigue = (a, b) => { const i = enV2.get(clave(a)), j = enV2.get(clave(b)); return i !== undefined && j !== undefined && (j === (i + 1) % COSTA_V2.length || i === (j + 1) % COSTA_V2.length); };
export const ORILLA_VIEJA = [];
for (let i = 0; i < COSTA_L.length; i++) { const a = COSTA_L[i], b = COSTA_L[(i + 1) % COSTA_L.length]; if (!sigue(a, b)) ORILLA_VIEJA.push([a, b]); }
export const distOrillaVieja = p => { let m = Infinity; for (const [a, b] of ORILLA_VIEJA) m = Math.min(m, G.distPuntoSegmento(p, a, b)); return m; };
const distLadosConservados = p => { let m = Infinity; for (let i = 0; i < COSTA_L.length; i++) { const a = COSTA_L[i], b = COSTA_L[(i + 1) % COSTA_L.length]; if (sigue(a, b)) m = Math.min(m, G.distPuntoSegmento(p, a, b)); } return m; };
const distCostaL = p => (G.dentro(p, COSTA_L) ? 1 : -1) * G.distPoligono(p, COSTA_L);
const distCostaV2 = p => (G.dentro(p, COSTA_V2) ? 1 : -1) * G.distPoligono(p, COSTA_V2);

/* ---------- el relieve seco de hoy, antes de su rampa al mar (la misma cuenta de relieveSeco) ---------- */
export function secoSinRampa([x, z]) {
  const dc = distCostaL([x, z]);
  let h = 2 + 13 * suave(Math.max(0, dc) / 650);
  for (const [cx, cz, A, s] of D.COLINAS) h += A * Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / (2 * s * s));
  for (const l of D.LLANOS) {
    const [x0, z0, x1, z1] = l.caja, dx = Math.max(x0 - x, 0, x - x1), dz = Math.max(z0 - z, 0, z - z1), d = Math.hypot(dx, dz);
    h += (l.altura - h) * (1 - suave(d / l.borde));
  }
  return h;
}

/* ---------- los rasgos de Orbe II (de las zonas y los hitos de territorio.json) ---------- */
export const RASGOS = {
  /* crestas: puntos [x, z, altura sobre la llanura], σ en m. La de la Bruma da la cordillera de 180–260 m del plano */
  crestas: [
    { id: 'cordillera_bruma', zona: 'C', sigma: 320, puntos: [[1600, 3300, 140], [2100, 3500, 210], [2550, 3600, 238], [2950, 3350, 212], [3150, 3100, 178], [3450, 2900, 120]] },
    { id: 'sierra_faro', zona: 'S', sigma: 220, puntos: [[3700, 2850, 90], [3800, 3200, 150], [3920, 3650, 140], [3990, 4000, 115]] }
  ],
  /* colinas: [x, z, altura, σ] */
  colinas: [
    [700, 2700, 52, 300], [1200, 2450, 38, 280], [450, 3100, 34, 260],          // Reserva del Río Mundo
    [1900, 2350, 46, 300], [2350, 2600, 40, 280],                              // Jardines del Viento
    [2800, 2400, 28, 350], [3150, 2700, 20, 320],                              // Fincas del Horizonte
    [5100, 1500, 12, 250], [5050, 2900, 18, 260]                               // dunas de Punta Sal y loma de Brisamar
  ],
  /* llanos y mesetas: la caja se allana a su altura, con un borde suave */
  llanos: [
    { id: 'meseta_lagos_altos', zona: 'L', forma: 'elipse', caja: [80, 2980, 1560, 4200], altura: 96, borde: 260 },
    { id: 'aeropuerto_este', zona: 'A', caja: [2880, 580, 3380, 1850], altura: 12, borde: 260 },
    { id: 'nueva_rotativa', zona: 'N', caja: [3650, 650, 4850, 1380], altura: 9, borde: 340 },
    { id: 'marisma_coral', zona: 'M', forma: 'elipse', caja: [3600, 1560, 4500, 2440], altura: 1.4, borde: 460 },
    { id: 'brisamar', zona: 'B', forma: 'elipse', caja: [4220, 3330, 4930, 3970], altura: 8, borde: 300 }
  ],
  /* los lagos de Lagos Altos (agua interior nueva): centro y radio; su nivel sale de la meseta */
  lagos: [
    { id: 'lago_alto', centro: [1100, 3650], radio: 230 },   // la Reserva de Lagos Altos (hito [1100, 3400]) queda en su orilla sur
    { id: 'lago_bruma', centro: [700, 3820], radio: 150 },
    { id: 'lago_reserva', centro: [480, 3300], radio: 105 }
  ],
  /* los pasos de montaña: la cresta baja donde la cruzan los corredores de Eón (RC‑01 por la sierra del Faro y RC‑03 por
     el extremo occidental de la Bruma). La vía definitiva sube en curvas; el paso solo le quita altura a la cuesta */
  pasos: [
    { id: 'paso_del_faro', camino: 'RC-01', punto: [3930, 3480], radio: 260, profundidad: 0.7 },
    { id: 'paso_de_los_lagos', camino: 'RC-03', punto: [1640, 3320], radio: 280, profundidad: 0.6 }
  ],
  /* la costa de los Farallones: acantilado en vez de playa */
  farallones: { caja: [3450, 3900, 4600, 4600], rampa: 12 }
};

function terrenoNuevoSeco([x, z]) {
  const dc = distCostaV2([x, z]);
  let h = 2 + 13 * suave(Math.max(0, dc) / 650);
  for (const c of RASGOS.crestas) {
    let mejor = 0;
    for (let i = 1; i < c.puntos.length; i++) {
      const a = c.puntos[i - 1], b = c.puntos[i], { t, punto } = G.proyectar([x, z], a, b), d = G.dist([x, z], punto);
      let A = a[2] + (b[2] - a[2]) * t;
      for (const ps of RASGOS.pasos) A *= 1 - ps.profundidad * Math.exp(-(G.dist(punto, ps.punto) ** 2) / (2 * ps.radio * ps.radio));
      mejor = Math.max(mejor, A * Math.exp(-(d * d) / (2 * c.sigma * c.sigma)));
    }
    h += mejor;
  }
  for (const [cx, cz, A, s] of RASGOS.colinas) h += A * Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / (2 * s * s));
  for (const l of RASGOS.llanos) h += (l.altura - h) * (1 - suave(distLlano(l, x, z) / l.borde));
  return h;
}
/* la distancia a un llano: a su caja, o a la elipse inscrita en ella (los de la naturaleza no son rectángulos) */
function distLlano(l, x, z) {
  const [x0, z0, x1, z1] = l.caja;
  if (l.forma !== 'elipse') return Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1));
  const rx = (x1 - x0) / 2, rz = (z1 - z0) / 2, rho = Math.hypot((x - x0 - rx) / rx, (z - z0 - rz) / rz);
  return Math.max(0, rho - 1) * Math.min(rx, rz);
}
/* el nivel de cada lago: 1,5 m bajo el terreno seco de su centro */
for (const l of RASGOS.lagos) l.nivel = Math.round((terrenoNuevoSeco(l.centro) - 1.5) * 10) / 10;
export const LAGOS = RASGOS.lagos.map(l => ({ ...l, poligono: Array.from({ length: 32 }, (_, k) => [r2(l.centro[0] + l.radio * Math.cos(k / 32 * 2 * Math.PI)), r2(l.centro[1] + l.radio * Math.sin(k / 32 * 2 * Math.PI))]) }));

const enFarallones = ([x, z]) => { const [x0, z0, x1, z1] = RASGOS.farallones.caja; return x >= x0 && x <= x1 && z >= z0 && z <= z1; };
const FUNDIDO = 450, RAMPA_VIEJA = 70;

/** La zona de cada punto: 'legado' (la ciudad de hoy, intacta), 'orilla' (la franja de los antiguos acantilados),
 *  'nueva' (tierra de Orbe II) o 'mar'. */
export function zonaDe(p) {
  if (!G.dentro(p, COSTA_V2)) return 'mar';
  if (G.dentro(p, COSTA_L)) {
    const dc = G.distPoligono(p, COSTA_L);
    return dc < RAMPA_VIEJA && distOrillaVieja(p) <= distLadosConservados(p) + 1e-9 ? 'orilla' : 'legado';
  }
  return 'nueva';
}

/** La altura del terreno de Orbe II en [x, z]. */
export function alturaV2(p) {
  const zona = zonaDe(p);
  if (zona === 'mar') { const dc = distCostaV2(p); return Math.max(-8, -1 + dc * 0.08); }
  if (zona === 'legado') return alturaTerreno(p);
  if (zona === 'orilla') {
    /* sin la rampa al mar; el río, los canales y las lagunas siguen recortando lo suyo (solo bajan) */
    const base = relieveBase(p), seco = relieveSeco(p), recorte = base < seco - 1e-6 ? base : Infinity;
    return Math.min(secoSinRampa(p), recorte);
  }
  /* tierra nueva: nace del relieve seco de hoy en la antigua orilla y se funde con el de Orbe II */
  const s = suave(distOrillaVieja(p) / FUNDIDO);
  let h = secoSinRampa(p) * (1 - s) + terrenoNuevoSeco(p) * s;
  for (const l of LAGOS) { const d = G.dist(p, l.centro); if (d < l.radio + 60) h = d < l.radio ? Math.min(h, l.nivel - 1.2) : Math.min(h, l.nivel + 0.5 + (d - l.radio) * 0.2); }
  const dc = distCostaV2(p), rampa = enFarallones(p) ? RASGOS.farallones.rampa : 70;
  if (dc < rampa) h = 0.6 + (h - 0.6) * suave(dc / rampa);
  return h;
}

/** El relieve de un sector de 500 m (51 × 51 muestras cada 10 m, en coordenadas globales: los bordes coinciden). */
export function relieveSector(origen, tamano = T.tamano_m) {
  const n = 51, paso = tamano / (n - 1), alturas_m = [];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) alturas_m.push(r2(alturaV2([origen[0] + i * paso, origen[1] + j * paso])));
  return { nx: n, nz: n, alturas_m, fuente: 'Relieve de Orbe II (diseño ficticio): el de la ciudad de hoy intacto, y el nuevo de expansion-v2/relieve.mjs; no es geografía medida' };
}

/* ---------- el plano: sombreado con tintas por altura, norte arriba ---------- */
function png(w, h, rgb) {
  const crc = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return b => { let c = 0xffffffff; for (const x of b) c = t[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }; })();
  const trozo = (tipo, datos) => { const l = Buffer.alloc(4); l.writeUInt32BE(datos.length); const td = Buffer.concat([Buffer.from(tipo), datos]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 2;
  const filas = Buffer.alloc((w * 3 + 1) * h); for (let y = 0; y < h; y++) { filas[y * (w * 3 + 1)] = 0; rgb.copy(filas, y * (w * 3 + 1) + 1, y * w * 3, (y + 1) * w * 3); }
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), trozo('IHDR', ih), trozo('IDAT', zlib.deflateSync(filas)), trozo('IEND', Buffer.alloc(0))]);
}
export function plano(paso = 10) {
  const [X0, Z0, X1, Z1] = T.limites, w = Math.round((X1 - X0) / paso), h = Math.round((Z1 - Z0) / paso), H = new Float32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) H[j * w + i] = alturaV2([X0 + (i + 0.5) * paso, Z1 - (j + 0.5) * paso]);
  const rgb = Buffer.alloc(w * h * 3), tinta = a => a < 0 ? [58, 118, 150] : a < 1.2 ? [214, 202, 160] : a < 15 ? [122, 150, 92] : a < 60 ? [108, 134, 80] : a < 120 ? [128, 128, 86] : a < 190 ? [138, 116, 88] : [178, 168, 156];
  const agua = p => LAGOS.some(l => G.dist(p, l.centro) < l.radio) || AGUA.lagunas.some(l => G.dist(p, l.centro) < l.radio);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const a = H[j * w + i], izq = H[j * w + Math.max(0, i - 1)], arr = H[Math.max(0, j - 1) * w + i];
    const luz = Math.max(0.55, Math.min(1.25, 1 + ((izq - a) + (arr - a)) * 0.06));
    let c = tinta(a); const p = [X0 + (i + 0.5) * paso, Z1 - (j + 0.5) * paso];
    if (a >= 0 && agua(p)) c = [72, 132, 168];
    const k = (j * w + i) * 3; for (let m = 0; m < 3; m++) rgb[k + m] = Math.max(0, Math.min(255, Math.round(c[m] * (a < 0 ? 1 : luz))));
  }
  /* la isla de hoy, en línea clara, y los hitos de Orbe II en puntos */
  const pintar = (x, z, c) => { const i = Math.floor((x - X0) / paso), j = Math.floor((Z1 - z) / paso); if (i >= 0 && i < w && j >= 0 && j < h) { const k = (j * w + i) * 3; rgb[k] = c[0]; rgb[k + 1] = c[1]; rgb[k + 2] = c[2]; } };
  for (let i = 0; i < COSTA_L.length; i++) { const a = COSTA_L[i], b = COSTA_L[(i + 1) % COSTA_L.length], n = Math.ceil(G.dist(a, b) / (paso / 2)); for (let k = 0; k <= n; k++) pintar(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, [245, 240, 225]); }
  for (const hi of T.hitos) for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) pintar(hi.posicion[0] + dx * paso, hi.posicion[1] + dz * paso, [231, 111, 81]);
  for (const c of T.caminos) for (let i = 1; i < c.puntos.length; i++) { const a = c.puntos[i - 1], b = c.puntos[i], n = Math.ceil(G.dist(a, b) / (paso / 2)); for (let k = 0; k <= n; k++) pintar(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, [40, 40, 44]); }
  return png(w, h, rgb);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const salida = path.resolve(process.argv[2] || AQUI);
  fs.writeFileSync(path.join(salida, 'plano-relieve.png'), plano());
  console.log('✓ plano del relieve de Orbe II en ' + path.relative(process.cwd(), path.join(salida, 'plano-relieve.png')));
}
