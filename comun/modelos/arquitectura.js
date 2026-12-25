/* Run City · la arquitectura de los edificios genéricos, armada por bandas como se construye de verdad (pedido del autor del
   28‑nov: «las bases de los edificios, una buena arquitectura de todo, nada de ventanas en el inicio de los edificios; el
   mundo creíble, bien construido y bien constituido»):
   - el cimiento y el zócalo: bajan hasta el punto más bajo del terreno bajo la huella (en las lomas ningún edificio flota) y
     suben 0,55 m sobre el piso de cada fachada, que en una loma es más alto arriba que abajo;
   - la planta baja (3 a 5,5 m), sin ventanas: locales con vitrina y toldo o con cortina metálica y su aviso, portones con su
     escalón y su aplique de luz, garajes, muros con jardinera o con un mural de colores (sin letras ni marcas);
   - la cornisa que separa la planta baja de los pisos;
   - los pisos con las ventanas de la textura de fachada, que empiezan encima de la cornisa;
   - el remate: pretil con su azotea (tanque de agua y cuarto de máquinas) o, en las casas, el tejado de barro a cuatro aguas
     con alero. Las bodegas tienen portones de carga y muros lisos.
   Todo va a una sola malla por sector (ninguna llamada de dibujo de más). Atributo aLiso: x = 1 si la cara es lisa, y 0, −1,
   −2… si lleva la capa 0, 1, 2… de las fachadas y las cubiertas (fachadas.js); y = cuánto brilla de noche (vitrinas y apliques). Coordenadas: [x, z] del sector (z al norte);
   la escena pone el norte en −z. */

import { CAPA, capaDe, ANCHO_M, ALTO_M, COL_M } from './fachadas.js';
const mezclar = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const hex = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
const TOLDOS = ['#c0392b', '#1f7a5a', '#2d5fa8', '#e0a526', '#7b3f8c', '#d35d2c'].map(hex);
const MURALES = ['#e94e77', '#f2b134', '#2fa88a', '#3d7cc9', '#9b59b6', '#f06d2f'].map(hex);
const AVISOS = ['#f4f1e6', '#ffd166', '#e9eef2', '#ffe1c4'].map(hex);
/* (8‑dic, § 3.2 del pedido del 7‑dic) qué tan seguido lleva balcones o rejas cada tipología de Medellín (procedural.js) */
const BALCON = { apartamentos_ladrillo: 0.7, torre_ladrillo: 0.55, torre_blanca: 0.75, edificio_antejardin: 0.6, casa_de_colores: 0.5, casa_con_tienda: 0.6, bloque_interes_social: 0.2 };
const REJA = { casa_de_colores: 0.8, casa_con_tienda: 0.7, casa_ladrillo_ladera: 0.6, comercial_centro: 0.35, casona_republicana: 0.6 };
/* (9‑dic, mundo/tuberia/valle/destinos.py) el color de identidad de lo que es el edificio, en la cornisa y el pretil: el colegio,
   la universidad, la clínica, el coliseo, la biblioteca, el salón comunal, la sede institucional y el centro comercial, como los
   pintan en Medellín (sin letras ni escudos). Se ve de lejos, en la banda de arriba */
const ACENTO = { colegio: hex('#2f8f5b'), universidad: hex('#a33b3b'), salud: hex('#2a9d8f'), deporte: hex('#d35d2c'), cultura: hex('#7b3f8c'), comunitario: hex('#e0a526'), institucional: hex('#4f6d7a'), centro_comercial: hex('#c94f3d'), uva: hex('#e0712c'), parqueadero: hex('#d9a521') };
/* (9‑dic, tercer pedido del autor: «que también las UVA, los colegios, los lugares de trabajo, las tiendas y los centros comerciales
   estén bien recreados») cómo es cada uno en Medellín, por lo que es (destinos.py):
   - la oficina (la Milla de Oro, el Centro): la fachada de vidrio, con el antepecho opaco de cada losa y los parales (cortina);
   - el centro comercial (Santafé, Oviedo, El Tesoro): la caja grande de paneles con sus juntas, el atrio de vidrio de la entrada con
     su marquesina, las claraboyas y las máquinas del aire en la cubierta, y las vitrinas sin toldo (paneles);
   - el colegio: los corredores de cada piso hacia el patio, con su antepecho y sus columnas, y el zócalo de su color (franjas);
   - la bodega y la fábrica (Guayabal, Itagüí, las textileras): el techo de lámina a dos aguas o, en las grandes, en diente de sierra;
   - el parqueadero de pisos: el antepecho y la banda abierta y oscura de cada piso (abierto);
   - la UVA: el concreto claro con la celosía de colores (celosia);
   - la tienda de barrio: el primer piso pintado, el mostrador con la reja encima, la cortina enrollada y el aviso sin letras, las
     canastas de envases y las mesas y las sillas plásticas en el andén;
   - la cubierta (la placa cubierta de los barrios y los colegios, la bomba de gasolina): el piso con sus líneas, las columnas y el
     techo en arco o plano; el tanque del acueducto: el cilindro de concreto con su baranda y su escalera; y el invernadero */
const ESTILO = { oficina: 'cortina', centro_comercial: 'paneles', colegio: 'franjas', parqueadero: 'abierto', uva: 'celosia', tanque: 'ciego' };
const TIENDAS = ['#f2c12e', '#d64535', '#2f7fc1', '#2e9e5b', '#ef8a2b', '#8e4fa8', '#e86a92'].map(hex);
const TANQUES = ['#24282c', '#2b2f33', '#2f6796', '#a7a9a4'].map(hex);   // los tanques de agua de las terrazas
const PLASTICO = ['#f2f1ec', '#f2f1ec', '#c63b2f', '#2c6fb0', '#f0c330'].map(hex);
const CANASTAS = ['#b8322a', '#d5a419', '#1f7a45', '#2c3e50'].map(hex);
const CELOSIA = ['#e2553b', '#f0a030', '#3fa34d', '#2f86c6', '#9a55b4', '#e3c33a'].map(hex);
const LAMINA = ['#a9b1b5', '#8e9aa0', '#b9b2a4', '#7f9a8c', '#b4623f'].map(hex);   // la lámina de las bodegas
const ARCO = ['#b7bfc4', '#8fa3ad', '#3f7f5f', '#b05a3c', '#2f5f8f', '#c9ccce'].map(hex);   // el techo en arco de las placas cubiertas
const GAS = ['#c8322b', '#1f6fb2', '#2e9a4e', '#e3a21a', '#6a2f8f'].map(hex);   // la franja de la bomba de gasolina (sin marca)
/* el rectángulo más pequeño que contiene la huella, con el lado de cada esquina: { c, u (el eje largo), L, W, area } */
export function rectangulo(hp) {
  let m = null;
  for (let i = 0; i < hp.length; i++) {
    const a = hp[i], q = hp[(i + 1) % hp.length], l = Math.hypot(q[0] - a[0], q[1] - a[1]); if (l < 0.3) continue;
    const ux = (q[0] - a[0]) / l, uz = (q[1] - a[1]) / l; let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
    for (const p of hp) { const s = p[0] * ux + p[1] * uz, t = -p[0] * uz + p[1] * ux; a0 = Math.min(a0, s); a1 = Math.max(a1, s); b0 = Math.min(b0, t); b1 = Math.max(b1, t); }
    const area = (a1 - a0) * (b1 - b0); if (!m || area < m.area) m = { area, ux, uz, a0, a1, b0, b1 };
  }
  if (!m) return null;
  const ca = (m.a0 + m.a1) / 2, cb = (m.b0 + m.b1) / 2, c = [ca * m.ux - cb * m.uz, ca * m.uz + cb * m.ux];
  return m.a1 - m.a0 >= m.b1 - m.b0 ? { c, u: [m.ux, m.uz], L: m.a1 - m.a0, W: m.b1 - m.b0, area: m.area } : { c, u: [-m.uz, m.ux], L: m.b1 - m.b0, W: m.a1 - m.a0, area: m.area };
}
/* qué tan redonda es una huella (1 el círculo) y si un punto cae en ella */
const redondez = hp => { let a = 0, p = 0; for (let i = 0; i < hp.length; i++) { const q = hp[i], r = hp[(i + 1) % hp.length]; a += q[0] * r[1] - r[0] * q[1]; p += Math.hypot(r[0] - q[0], r[1] - q[1]); } return 4 * Math.PI * Math.abs(a / 2) / Math.max(p * p, 1e-9); };
const enHuella = (hp, x, z) => { let d = false; for (let i = 0, j = hp.length - 1; i < hp.length; j = i++) { const a = hp[i], b = hp[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) d = !d; } return d; };
/* la bodega de lámina (techo a dos aguas o en diente de sierra): la que es casi un rectángulo */
export const techoLamina = (o, R = rectangulo(o.huella)) => {
  if (o.uso !== 'bodega' || !R) return null;
  const hp = o.huella; let a = 0; for (let i = 0; i < hp.length; i++) { const q = hp[i], r = hp[(i + 1) % hp.length]; a += q[0] * r[1] - r[0] * q[1]; }
  a = Math.abs(a) / 2; if (a < 120 || a / R.area < 0.8) return null;
  return a >= 900 && R.W >= 14 && R.L >= 24 ? { tipo: 'sierra', alto: 2.4 } : { tipo: 'aguas', alto: Math.min(3, R.W * 0.14) };
};
const C = {
  piedra: hex('#6d6a63'), marco: hex('#2b2f33'), vidrio: hex('#35576a'), cortina: hex('#9aa1a8'), cortinaRaya: hex('#7a8189'),
  caja: hex('#7d848b'), madera: hex('#5a3b28'), metalOscuro: hex('#30393f'), garaje: hex('#b9bcc0'), luz: hex('#ffd98a'),
  tanque: hex('#2f3a42'), teja: hex('#b4532a'), tejaSombra: hex('#963f1f'), matera: hex('#8a5a3c'), verde: hex('#4f8a3c'), porton: hex('#8f969c')
};

/* B y D: { pos, nor, col, uv, liso } (arreglos planos). B recibe el volumen (zócalo, planta baja, pisos, pretil, azotea y
   tejado: proyecta sombra y tiene su fantasma); D, los detalles (cornisas, vanos, toldos, avisos, tanques: el juego los
   dibuja solo en los sectores cercanos, sin sombra propia). o: el objeto del sector (huella, base_m, altura_m, uso, id);
   op: { tinte, techo (colores 0–1), Zs (z del sector → z de la escena), azar (0–1), suelo(x, z) (altura del terreno) }.
   Rendimiento (5‑dic, segunda pasada), dos opciones más:
   - op.ciegas[i]: el lado i (de la esquina i a la i + 1) va pegado a un vecino del mismo sector, y hasta esa altura no se ve (la
     medianera): ahí no se dibujan el muro, los vanos ni el andén. En el valle es el 21,5 % del área de los muros;
   - op.lejano: el volumen de lejos, en dos bandas por lado (la planta baja con el zócalo, y los pisos con el pretil) en vez de
     cuatro. Lo pide el juego para los sectores lejanos, y al acercarse los vuelve a armar completos */
/* los triángulos de un polígono simple por recorte de orejas (sin librerías): una oreja es una esquina convexa cuyo triángulo
   no encierra otra esquina. Si el polígono viene degenerado (esquinas repetidas o en línea), lo que quede va en abanico */
export function orejas(pts) {
  const n = pts.length, idx = [...Array(n).keys()], out = [];
  let area = 0; for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
  const s = area >= 0 ? 1 : -1, cruz = (a, b, c) => s * ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
  const mismo = (p, q) => Math.abs(p[0] - q[0]) < 1e-9 && Math.abs(p[1] - q[1]) < 1e-9;
  const adentro = (p, a, b, c) => cruz(a, b, p) >= -1e-9 && cruz(b, c, p) >= -1e-9 && cruz(c, a, p) >= -1e-9;   // también en el borde: así no se monta
  while (idx.length > 3) {
    let hecho = false;
    for (let k = 0; k < idx.length && !hecho; k++) {
      const i0 = idx[(k + idx.length - 1) % idx.length], i1 = idx[k], i2 = idx[(k + 1) % idx.length], a = pts[i0], b = pts[i1], c = pts[i2];
      if (cruz(a, b, c) > 1e-9 && !idx.some(j => j !== i0 && j !== i1 && j !== i2 && !mismo(pts[j], a) && !mismo(pts[j], b) && !mismo(pts[j], c) && adentro(pts[j], a, b, c))) { out.push([i0, i1, i2]); idx.splice(k, 1); hecho = true; }
    }
    if (!hecho) break;   // ninguna oreja: degenerado
  }
  for (let k = 1; k + 1 < idx.length; k++) out.push([idx[0], idx[k], idx[k + 1]]);
  return out;
}

export function armarEdificio(B, o, op, D = B) {
  const { tinte, techo, Zs, azar, suelo } = op, ciegas = op.ciegas || [], lejano = !!op.lejano;
  const hp = o.huella, n = hp.length, b = o.base_m, H = o.altura_m, y1 = b + H, uso = o.uso || 'edificio';
  const cx = hp.reduce((s, p) => s + p[0], 0) / n, cz = hp.reduce((s, p) => s + p[1], 0) / n;
  /* el piso más bajo bajo la huella (esquinas y mitades de los lados): ahí llega el cimiento */
  let yMin = b - 0.5;
  for (let i = 0; i < n; i++) { const a = hp[i], c2 = hp[(i + 1) % n]; yMin = Math.min(yMin, suelo(a[0], a[1]) - 0.4, suelo((a[0] + c2[0]) / 2, (a[1] + c2[1]) / 2) - 0.4); }
  /* el tejado de barro a cuatro aguas es de las casas de verdad (de hasta 350 m²): un edificio bajo y grande (un local, un
     mercado, un colegio) lleva azotea plana; con tejado salía como una pirámide gigante (1‑dic) */
  const areaPlanta = Math.abs(hp.reduce((s, p, i) => { const q = hp[(i + 1) % n]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
  /* (9‑dic) el estilo por lo que es (ESTILO): la oficina, el centro comercial, el parqueadero, la UVA y el tanque llevan azotea plana */
  const estilo = ESTILO[o.destino] || null, moderno = !!estilo && estilo !== 'franjas', lamina = techoLamina(o);
  const casa = !moderno && (uso === 'casa' || (uso !== 'bodega' && H < 6.5)) && areaPlanta <= 350, bodega = uso === 'bodega';
  /* el relleno de las manzanas del valle (mundo/tuberia/valle/rellenar.py, 30‑nov): bocetos simples, solo muros con la textura de
     ventanas y techo, sin vanos de planta baja ni andén (se les dará vida después). Las casas que crecen piso por piso dejan la
     plancha y las varillas al aire (remate: varillas) */
  const boceto = o.altura_fuente === 'relleno' && !o.locales && !o.destino && !o.tienda, varillas = o.remate === 'varillas';
  let H0 = bodega ? Math.min(H - 0.6, 5.5) : casa ? 3.1 : H >= 10 ? 4.2 : 3.4;
  if (!bodega && H - H0 < 2.4) H0 = H;                    // sin espacio para otro piso: la planta baja es todo el muro
  const yP = b + H0, plano = !casa && !lamina, pretil = plano ? (bodega ? 0.55 : estilo === 'cortina' ? 0.6 : 0.9) : 0, yT = y1 - pretil;
  const pared = mezclar(tinte, [1, 1, 1], 0.12), zocalo = mezclar(pared, C.piedra, 0.62);
  const bajo = estilo === 'cortina' ? mezclar(tinte, [0.16, 0.2, 0.23], 0.45) : mezclar(pared, [0.96, 0.93, 0.86], 0.3);   // la oficina: el vestíbulo de vidrio
  let cornisa = mezclar(pared, [0.97, 0.95, 0.9], 0.55), pretilC = mezclar(pared, [0, 0, 0], 0.08);
  const acento = ACENTO[o.destino];
  if (acento) { cornisa = mezclar(acento, cornisa, 0.2); pretilC = mezclar(acento, pretilC, 0.15); }
  const zocaloC = estilo === 'franjas' && acento ? mezclar(acento, zocalo, 0.45) : zocalo;   // el colegio: el zócalo de su color
  /* (9‑dic) los locales del primer piso (destinos.py: los lugares de comercio de los datos, cada uno en su edificio): la planta baja
     se abre en vitrinas y cortinas, también en el relleno y en los edificios pequeños. De esos (op.soloLocales: los de menos de
     400 m² del valle denso, que antes iban sin detalle) solo se arma la fachada de la puerta, sin cornisa, andén ni tanques */
  const soloLocales = !!op.soloLocales, conLocales = (o.locales || 0) > 0 || o.destino === 'centro_comercial';
  const pLocal = o.destino === 'centro_comercial' ? 0.9 : Math.min(0.88, 0.45 + 0.12 * (o.locales || 0)), sobrio = !!ACENTO[o.destino] && o.destino !== 'centro_comercial';
  const sinToldo = estilo === 'paneles' || estilo === 'cortina';   // las vitrinas del centro comercial y del vestíbulo, sin toldo
  /* --- primitivas --- */
  const LISO = [1, 0];
  let T = B;
  /* el orden de los vértices sigue a la normal declarada: el material es de dos caras y Three.js voltea la normal de la
     cara de atrás (una cara al revés se veía oscura, iluminada desde abajo con el color de rebote del suelo) */
  /* (2‑dic) los tres vértices de una vez, sin arreglos de paso: antes cada triángulo armaba cuatro arreglos pequeños, y un sector
     denso del valle tiene más de cien mil triángulos (la basura que deja hace tirones en el celular). Sale lo mismo, en el mismo orden */
  const tri = (p, q, r, nn, col, l = LISO, uvs = null) => {
    const ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2], vx = r[0] - p[0], vy = r[1] - p[1], vz = r[2] - p[2];
    if ((uy * vz - uz * vy) * nn[0] + (uz * vx - ux * vz) * nn[1] + (ux * vy - uy * vx) * nn[2] < 0) { const t = q; q = r; r = t; if (uvs) uvs = [uvs[0], uvs[2], uvs[1]]; }
    T.pos.push(p[0], p[1], p[2], q[0], q[1], q[2], r[0], r[1], r[2]);
    T.nor.push(nn[0], nn[1], nn[2], nn[0], nn[1], nn[2], nn[0], nn[1], nn[2]);
    T.col.push(col[0], col[1], col[2], col[0], col[1], col[2], col[0], col[1], col[2]);
    if (uvs) T.uv.push(uvs[0][0], uvs[0][1], uvs[1][0], uvs[1][1], uvs[2][0], uvs[2][1]); else T.uv.push(0.01, 0.99, 0.01, 0.99, 0.01, 0.99);
    T.liso.push(l[0], l[1], l[0], l[1], l[0], l[1]);
  };
  const quad = (p0, p1, p2, p3, nn, col, l = LISO, uvs = null) => { tri(p0, p1, p2, nn, col, l, uvs && [uvs[0], uvs[1], uvs[2]]); tri(p0, p2, p3, nn, col, l, uvs && [uvs[0], uvs[2], uvs[3]]); };
  const normalDe = (p, q, r) => { const ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2], vx = r[0] - p[0], vy = r[1] - p[1], vz = r[2] - p[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const L = Math.hypot(nx, ny, nz) || 1; if (ny < 0) { nx = -nx; ny = -ny; nz = -nz; } return [nx / L, ny / L, nz / L]; };
  /* una tapa horizontal (techos, azoteas) a una altura: el rectángulo, como siempre; las huellas reales del valle (de 3 a
     decenas de esquinas), triangulada por orejas, para que el techo cubra toda la huella */
  const tapa = (pts, y, col, capa = 0, eje = [1, 0]) => {
    const P = pts.map(p => [p[0], y, Zs(p[1])]), l = capa ? [-capa, 0] : LISO, U = capa ? pts.map(p => { const x = p[0] - cx, z = p[1] - cz; return [(x * eje[0] + z * eje[1]) / ANCHO_M, (z * eje[0] - x * eje[1]) / ALTO_M]; }) : null;
    if (P.length === 4) quad(P[0], P[1], P[2], P[3], [0, 1, 0], col, l, U);
    else for (const [i, j, k] of orejas(pts)) tri(P[i], P[j], P[k], [0, 1, 0], col, l, U && [U[i], U[j], U[k]]);
  };
  const tapaAbajo = (pts, y, col) => { const P = pts.map(p => [p[0], y, Zs(p[1])]); for (const [i, j, k] of orejas(pts)) tri(P[i], P[j], P[k], [0, -1, 0], col); };
  /* (9‑dic) lo que no es un edificio de pisos: la cubierta (la placa cubierta, la bomba de gasolina), el tanque y el invernadero */
  if (o.destino === 'cubierta') { cubierta(); return; }
  if (o.destino === 'tanque' && redondez(hp) >= 0.72) { tanque(); return; }
  if (o.destino === 'invernadero') { invernadero(); return; }
  /* --- las fachadas, una por lado --- */
  /* (25‑dic) la capa de su fachada (fachadas.js) y sus medidas: los pisos y las columnas se estiran un poco para que quepan enteros, así
     ninguna ventana sale cortada en la esquina ni en el techo. hh y cu (en qué columna de la textura empieza) salen de la posición */
  const hh = Math.floor(Math.abs(cx * 13.37 + cz * 7.77)) % 997, capa = estilo === 'cortina' ? CAPA.vidrio : capaDe(o, casa, hh), lF = [capa ? -capa : 0, 0];
  const hBase = estilo === 'cortina' ? 3.6 : 3.1, y0P = yP + (estilo === 'cortina' ? 0 : 0.32), hP = Math.max(2.2, yT - y0P) / Math.max(1, Math.round((yT - y0P) / hBase));
  let cu = hh % 64, puertaPuesta = false;
  const lados = [];
  for (let i = 0; i < n; i++) {
    const a = hp[i], c2 = hp[(i + 1) % n], l = Math.hypot(c2[0] - a[0], c2[1] - a[1]); if (l < 0.5) continue;
    const tx = (c2[0] - a[0]) / l, tz = (c2[1] - a[1]) / l; let nx = tz, nz = -tx;
    if ((a[0] + c2[0]) / 2 * nx + (a[1] + c2[1]) / 2 * nz - (cx * nx + cz * nz) < 0) { nx = -nx; nz = -nz; }
    lados.push({ a, l, tx, tz, nx, nz, ciega: ciegas[i] ?? -Infinity });
  }
  /* la puerta va en el lado más largo de los que dan a la calle (no en una medianera) */
  const calle = lados.filter(s => s.ciega < yP - 0.3), mayor = (calle.length ? calle : lados).reduce((m, s) => (s.l > m.l ? s : m), (calle.length ? calle : lados)[0]);
  /* (8‑dic, § 3.2 del pedido del 7‑dic: «las fachadas, con ventanas, balcones, rejas y avisos sin marcas; los techos, con tanques y
     antenas») por la tipología: los edificios de vivienda llevan balcones frente a la ventana de su columna (las de la textura: cada
     3,2 m, con la ventana en el centro de su piso de 3,1 m), con baranda de reja o de muro; las casas de barrio y el comercio del
     Centro, rejas en las ventanas de los dos primeros pisos; y algunos techos, la antena. Solo en la fachada de la puerta, con los
     detalles (de cerca, sin sombra propia) y con tope por edificio: de cerca, el Centro tenía 16 mil triángulos de detalle y 132 mil
     de volumen. Su azar sale de la posición: el del edificio no se toca, y los vanos de siempre siguen iguales */
  let sem = 1 + Math.floor(Math.abs(cx * 92.821 + cz * 47.113) * 97) % 2147483645;
  const azar2 = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
  const tip = o.tipologia || '', conDetalle = !boceto && !lejano && !bodega && !soloLocales;
  const conBalcon = conDetalle && azar2() < (BALCON[tip] || 0), conReja = conDetalle && !conBalcon && azar2() < (REJA[tip] || 0);
  const deReja = azar2() < 0.45, cada = azar2() < 0.5 ? 1 : 2, metal = mezclar(C.metalOscuro, tinte, 0.12);
  let nBal = 0, nRej = 0, nCel = 0;
  /* (9‑dic) el lado del patio del colegio, donde van los corredores: el más largo que no es el de la puerta ni una medianera */
  const patio = estilo === 'franjas' && !boceto && !lejano && !soloLocales ? (lados.filter(q => q !== mayor && q.ciega < yP - 0.3 && q.l >= 8).reduce((m, q) => (!m || q.l > m.l ? q : m), null) || (mayor && mayor.l >= 8 ? mayor : null)) : null;
  for (const s of lados) {
    const { a, l, tx, tz, nx, nz, ciega } = s, N = [nx, 0, -nz];
    const P = (u, y, d = 0) => [a[0] + tx * u + nx * d, y, Zs(a[1] + tz * u + nz * d)];
    const muro = (u0, u1, ya, yb, d, col, l2 = LISO) => quad(P(u0, ya, d), P(u1, ya, d), P(u1, yb, d), P(u0, yb, d), N, col, l2);
    /* una banda del volumen, sin lo que tapa el vecino pegado (de su techo para abajo) */
    const banda = (ya, yb, col) => { if (yb > ciega + 0.01) muro(0, l, Math.max(ya, ciega), yb, 0, col); };
    /* los pisos con su fachada (v = 0 encima de la cornisa), de ya a yb, sin lo tapado. En los lados de 2 m o más, columnas enteras */
    const entero = l >= 2, nc = entero ? Math.max(1, Math.round(l / COL_M)) : l / COL_M, wC = l / nc; if (entero) cu = Math.ceil(cu - 1e-6);
    const c0 = cu, v = y => (y - y0P) / hP / 4, u = x => (c0 + x / wC) / 4; cu += nc;
    const pisos = (ya, yb) => {
      ya = Math.max(ya, ciega); if (yb - ya < 0.05) return;
      if (bodega || estilo === 'ciego' || estilo === 'paneles') muro(0, l, ya, yb, 0, pared);
      else if (estilo === 'celosia') muro(0, l, ya, yb, 0, mezclar(pared, [0.92, 0.91, 0.88], 0.5));
      else if (estilo === 'abierto') {
        /* por pisos, el parqueadero: el antepecho de concreto (1,1 m) y la banda abierta y oscura */
        const h = 3.0, hA = 1.1, opaco = pared, hueco = mezclar(C.marco, pared, 0.18);
        for (let k = Math.floor((ya - yP) / h); yP + k * h < yb; k++) {
          const y0 = yP + k * h, yA = y0 + hA, y2 = y0 + h;
          if (Math.min(yA, yb) > Math.max(y0, ya)) muro(0, l, Math.max(y0, ya), Math.min(yA, yb), 0, opaco);
          if (Math.min(y2, yb) > Math.max(yA, ya)) muro(0, l, Math.max(yA, ya), Math.min(y2, yb), 0, hueco);
        }
      }
      else quad(P(0, ya), P(l, ya), P(l, yb), P(0, yb), N, pared, lF, [[u(0), v(ya)], [u(l), v(ya)], [u(l), v(yb)], [u(0), v(yb)]]);
    };
    /* el piso de esta fachada: en una loma, el terreno más alto a lo largo del muro */
    let piso = b; for (const k of [0.1, 0.5, 0.9]) piso = Math.max(piso, suelo(a[0] + tx * l * k + nx * 0.6, a[1] + tz * l * k + nz * 0.6));
    const yZ = Math.min(piso + 0.55, yP - 0.3);
    T = B;
    if (lejano) {
      /* de lejos, dos bandas: la planta baja (con el zócalo) y los pisos hasta arriba (con el pretil) */
      banda(yMin, yP, bajo);
      if (y1 - yP > 0.4) pisos(yP, y1);
    } else {
      banda(yMin, yZ, zocaloC);                                        // cimiento y zócalo
      banda(yZ, yP, bajo);                                             // la planta baja, lisa
      /* los pisos: la textura de ventanas empieza encima de la cornisa */
      if (yT - yP > 0.4) pisos(yP, yT);
      if (plano) banda(yT, y1, pretilC);                               // el pretil
    }
    /* (6‑dic) la cara de adentro del pretil, en el volumen: el material del volumen es de una cara y, sin ella, desde arriba se veía
       la calle por detrás del pretil del fondo (de cerca la tapa la de los detalles, 25 cm más adentro) */
    if (plano && y1 > ciega + 0.01) quad(P(0, Math.max(yT, ciega)), P(l, Math.max(yT, ciega)), P(l, y1), P(0, y1), [-N[0], 0, -N[2]], pretilC);
    /* la cornisa: sobresale 0,22 m, con su tapa y su vientre (se ve desde la calle) */
    if (H - H0 > 1.2 && yP + 0.32 > ciega && !soloLocales && estilo !== 'cortina' && estilo !== 'abierto') {
      const d = 0.22, h = 0.32, u0 = -d, u1 = l + d;
      T = D;
      muro(u0, u1, yP, yP + h, d, cornisa);
      quad(P(u0, yP + h, 0), P(u1, yP + h, 0), P(u1, yP + h, d), P(u0, yP + h, d), [0, 1, 0], cornisa);
      T = B;
    }
    /* el remate del pretil (las azoteas planas): su tapa y su cara de adentro, que se ven desde la azotea */
    if (plano && !soloLocales) {
      T = D;
      const d = 0.08;
      quad(P(-d, y1, -0.25), P(l + d, y1, -0.25), P(l + d, y1, d), P(-d, y1, d), [0, 1, 0], cornisa);
      quad(P(0, y1 - pretil + 0.1, -0.25), P(l, y1 - pretil + 0.1, -0.25), P(l, y1, -0.25), P(0, y1, -0.25), [-N[0], 0, -N[2]], pretilC);
      T = B;
    }
    /* (9‑dic) los detalles de cada estilo en este lado (de cerca): los parales de la oficina, las juntas de los paneles del centro
       comercial, la celosía de la UVA y los corredores del colegio */
    const pilar = (uu, dd, ya, yb, t, col) => { muro(uu - t / 2, uu + t / 2, ya, yb, dd + t / 2, col); for (const sg of [-1, 1]) quad(P(uu + sg * t / 2, ya, dd - t / 2), P(uu + sg * t / 2, ya, dd + t / 2), P(uu + sg * t / 2, yb, dd + t / 2), P(uu + sg * t / 2, yb, dd - t / 2), [sg * tx, 0, -sg * tz], col); };
    if (estilo && !soloLocales && !lejano && !boceto && ciega < yP - 0.3 && l >= 3) {
      T = D;
      if (estilo === 'paneles' && yT - yP > 2) {
        const junta = mezclar(pared, [0, 0, 0], 0.2), nm = Math.max(1, Math.round(l / 4.5));
        for (let k = 1; k < nm; k++) { const uu = l * k / nm; muro(uu - 0.05, uu + 0.05, yP + 0.2, yT, 0.02, junta); }
        for (let y = yP + 4.5; y < yT - 0.5; y += 4.5) muro(0, l, y - 0.04, y + 0.04, 0.02, junta);
      } else if (estilo === 'celosia' && yT - yP > 1.5 && l >= 6 && nCel < 2 && s.l >= mayor.l * 0.6) {
        nCel++; const nm = Math.min(48, Math.floor((l - 1) / 0.6)), k0 = Math.floor(azar2() * CELOSIA.length);
        for (let k = 0; k < nm; k++) pilar(0.5 + (l - 1) * (k + 0.5) / nm, 0.17, yP + 0.3, yT - 0.2, 0.16, CELOSIA[(k0 + Math.floor(k / 4)) % CELOSIA.length]);
      } else if (estilo === 'franjas' && s === patio && yT - yP > 2.8) {
        /* el corredor de cada piso, de 1,8 m: la losa (con su canto y su cara de abajo), el antepecho del color del colegio con su
           remate y, afuera, las columnas de piso a techo cada 3,6 m */
        const dd = 1.8, c0 = mezclar(pared, [0.95, 0.94, 0.9], 0.4), ant = acento ? mezclar(acento, pared, 0.35) : cornisa, sombra = mezclar(c0, [0, 0, 0], 0.3);
        const niveles = []; for (let y = yP; y < yT - 1.2; y += 3.1) niveles.push(y); niveles.push(yT);
        for (const y of niveles) {
          muro(0, l, y - 0.22, y, dd, c0);
          quad(P(0, y, 0), P(l, y, 0), P(l, y, dd), P(0, y, dd), [0, 1, 0], c0);
          quad(P(0, y - 0.22, 0), P(l, y - 0.22, 0), P(l, y - 0.22, dd), P(0, y - 0.22, dd), [0, -1, 0], sombra);
          if (y < yT) { muro(0, l, y, y + 0.95, dd, ant); quad(P(0, y + 0.95, dd - 0.12), P(l, y + 0.95, dd - 0.12), P(l, y + 0.95, dd + 0.02), P(0, y + 0.95, dd + 0.02), [0, 1, 0], c0); }
        }
        const nc = Math.max(1, Math.round(l / 3.6)); for (let k = 0; k <= nc; k++) pilar(Math.min(l - 0.2, Math.max(0.2, l * k / nc)), dd - 0.15, piso, yT, 0.3, c0);
      }
      T = B;
    }
    if ((conBalcon || conReja) && s === mayor && l >= 4 && ciega < yP - 0.3 && yT - yP > 2.8) {
      T = D;
      for (let k = 0; k < nc; k++) {
        const uc = (k + 0.5) * wC; if (uc < 1.35 || uc > l - 1.35 || k % cada) continue;   // el centro de cada columna de ventanas
        for (let j = 0; ; j++) {
          const y = y0P + hP * j; if (y + 2.2 > yT) break;
          if (conBalcon) { if (nBal >= 8) break; balcon(uc, y); nBal++; } else { if (j > 1 || nRej >= 4) break; rejaVentana(uc, y); nRej++; }
        }
      }
      T = B;
    }
    /* el balcón: la losa de 0,9 m (su canto, su cara de arriba y la de abajo, que se ve desde la calle) y la baranda de 0,95 m,
       de reja (pasamanos y barrotes) o de muro (el antepecho con su remate) */
    function balcon(uc, y) {
      const w = Math.min(2.4, wC - 0.3), d = 0.9, u0 = uc - w / 2, u1 = uc + w / 2, ya = y + 0.1, al = y + 1.05, L0 = [-tx, 0, tz], L1 = [tx, 0, -tz];
      muro(u0, u1, y - 0.06, ya, d, cornisa);
      quad(P(u0, ya, 0), P(u1, ya, 0), P(u1, ya, d), P(u0, ya, d), [0, 1, 0], cornisa);
      quad(P(u0, y - 0.06, 0), P(u1, y - 0.06, 0), P(u1, y - 0.06, d), P(u0, y - 0.06, d), [0, -1, 0], mezclar(cornisa, [0, 0, 0], 0.3));
      if (deReja) {
        muro(u0, u1, al - 0.05, al, d, metal);
        for (let u = u0 + 0.05; u <= u1 - 0.03; u += 0.39) muro(u - 0.02, u + 0.02, ya, al, d, metal);
        quad(P(u0, al - 0.05, 0), P(u0, al - 0.05, d), P(u0, al, d), P(u0, al, 0), L0, metal); quad(P(u1, al - 0.05, 0), P(u1, al - 0.05, d), P(u1, al, d), P(u1, al, 0), L1, metal);
      } else {
        muro(u0, u1, ya, al, d, pared);
        quad(P(u0, ya, 0), P(u0, ya, d), P(u0, al, d), P(u0, al, 0), L0, pared); quad(P(u1, ya, 0), P(u1, ya, d), P(u1, al, d), P(u1, al, 0), L1, pared);
        quad(P(u0, al, d - 0.12), P(u1, al, d - 0.12), P(u1, al, d + 0.02), P(u0, al, d + 0.02), [0, 1, 0], cornisa);
      }
    }
    /* la reja de una ventana: tres travesaños y los barrotes, 7 cm afuera del muro */
    function rejaVentana(uc, y) {
      const u0 = uc - 0.95, u1 = uc + 0.95, y0 = y + 0.56, y2 = y + 2.54, d = 0.07;
      muro(u0, u1, y0, y0 + 0.05, d, metal); muro(u0, u1, y2 - 0.05, y2, d, metal); muro(u0, u1, (y0 + y2) / 2 - 0.025, (y0 + y2) / 2 + 0.025, d, metal);
      for (let u = u0 + 0.03; u <= u1; u += 0.38) muro(u - 0.02, u + 0.02, y0, y2, d, metal);
    }
    /* la planta baja: vanos por crujías de unos 5 m (ninguna ventana): locales, portones, garajes y muros */
    const alto = yP - piso; if (boceto || alto < 2.6 || l < 2.4 || ciega >= yP - 0.3 || (soloLocales && s !== mayor)) continue;   // ni vanos en la medianera
    const nb = Math.max(1, Math.round(l / (bodega ? 7 : 5.2))), w = l / nb;
    T = D;
    for (let k = 0; k < nb; k++) {
      const uc = (k + 0.5) * w, r = azar();
      let tipo;
      if ((!puertaPuesta || o.tienda) && s === mayor && k === Math.floor(nb / 2)) {   // la tienda va siempre en la mitad del lado mayor
        tipo = bodega ? 'porton' : o.tienda && w >= 2.6 ? 'tienda' : 'puerta';   // (9‑dic) en la tienda de barrio, la tienda es la entrada
        /* (8‑dic) dónde quedó la puerta principal (su centro en el muro, hacia dónde da y el piso): por ella se entra a los interiores */
        o._puerta = { x: a[0] + tx * uc, z: a[1] + tz * uc, nx, nz, y: piso, ancho: bodega ? Math.min(w * 0.7, 4.2) : tipo === 'tienda' ? 2.2 : 1.3 };
      }
      else if (bodega) tipo = r < 0.35 ? 'porton' : 'muro';
      else if (estilo === 'cortina' && !conLocales) tipo = r < 0.7 ? 'vitrina' : 'muro';   // el vestíbulo de vidrio de la oficina
      else if (estilo === 'paneles') tipo = r < 0.5 ? 'vitrina' : 'muro';                  // el centro comercial: vitrinas y paneles
      else if (conLocales) tipo = r < pLocal * 0.55 ? 'vitrina' : r < pLocal ? 'cortina' : r < pLocal + 0.08 ? 'puerta' : casa ? 'garaje' : 'muro';
      else if (sobrio) tipo = r < 0.12 ? 'vitrina' : r < 0.62 ? 'muro' : r < 0.86 ? 'puerta' : 'garaje';   // el colegio, la clínica, el templo: casi sin locales
      else if (casa) tipo = r < 0.3 ? 'garaje' : r < 0.45 ? 'puerta' : 'muro';
      else tipo = r < 0.28 ? 'vitrina' : r < 0.56 ? 'cortina' : r < 0.68 ? 'puerta' : r < 0.76 ? 'garaje' : 'muro';
      if (tipo === 'puerta' || tipo === 'tienda' || (tipo === 'porton' && bodega)) puertaPuesta = true;
      vano(tipo, uc, w, piso);
    }
    T = B;
    function vano(tipo, uc, w2, y0) {
      if (tipo === 'vitrina' || tipo === 'cortina') {
        const an = Math.min(w2 * 0.8, 4.4), u0 = uc - an / 2, u1 = uc + an / 2, ytop = yP - 0.8;
        muro(u0 - 0.1, u1 + 0.1, y0 + 0.02, ytop + 0.1, 0.03, C.marco);                       // el marco
        if (tipo === 'vitrina') {
          muro(u0 + 0.06, u1 - 0.06, y0 + 0.4, ytop - 0.06, 0.05, C.vidrio, [1, 1]);        // la vitrina (de noche se enciende)
          muro(uc - 0.05, uc + 0.05, y0 + 0.4, ytop - 0.06, 0.07, C.marco);                 // el parteluz
          /* el toldo: inclinado hacia la calle, con su faldón (no en el centro comercial ni en el vestíbulo de la oficina) */
          if (!sinToldo) {
            const col = TOLDOS[Math.floor(azar() * TOLDOS.length)], yt = yP - 0.45, yb2 = yP - 1.05, sal = 1.1;
            quad(P(u0 - 0.15, yt, 0.06), P(u1 + 0.15, yt, 0.06), P(u1 + 0.15, yb2, sal), P(u0 - 0.15, yb2, sal), normalDe(P(u0, yt, 0.06), P(u1, yt, 0.06), P(u1, yb2, sal)), col);
            muro(u0 - 0.15, u1 + 0.15, yb2 - 0.25, yb2, sal, mezclar(col, [0, 0, 0], 0.15));
          }
        } else {
          muro(u0 + 0.06, u1 - 0.06, y0 + 0.05, ytop - 0.06, 0.05, C.cortina);              // la cortina metálica
          for (let j = 1; j <= 3; j++) { const y = y0 + 0.05 + (ytop - y0 - 0.1) * j / 4; muro(u0 + 0.06, u1 - 0.06, y - 0.025, y + 0.025, 0.06, C.cortinaRaya); }
          muro(u0, u1, ytop, ytop + 0.28, 0.16, C.caja);                                     // la caja del rollo
          quad(P(u0, ytop + 0.28, 0), P(u1, ytop + 0.28, 0), P(u1, ytop + 0.28, 0.16), P(u0, ytop + 0.28, 0.16), [0, 1, 0], C.caja);
          muro(u0, u1, ytop + 0.36, yP - 0.08, 0.04, AVISOS[Math.floor(azar() * AVISOS.length)]); // el aviso (sin letras)
        }
      } else if (tipo === 'tienda') {
        /* (9‑dic) la tienda de barrio: el primer piso pintado, la boca abierta (oscura, y de noche encendida), la caja de la cortina
           enrollada, el aviso blanco sin letras con su franja, el mostrador hasta la cintura con la reja encima (se vende por la reja),
           las canastas de envases apiladas y, en el andén, la mesa y las sillas plásticas */
        const col = TIENDAS[Math.floor(azar() * TIENDAS.length)], an = Math.min(w2 * 0.75, 3.2), u0 = uc - an / 2, u1 = uc + an / 2, ytop = Math.min(yP - 0.75, y0 + 2.6);
        muro(Math.max(0.05, uc - w2 / 2 + 0.05), Math.min(l - 0.05, uc + w2 / 2 - 0.05), y0 + 0.02, yP - 0.06, 0.02, col);
        muro(u0, u1, y0 + 0.02, ytop, 0.035, mezclar(C.marco, [0, 0, 0], 0.4), [1, 1.1]);
        muro(u0 - 0.08, u1 + 0.08, ytop, ytop + 0.28, 0.18, C.caja);
        quad(P(u0 - 0.08, ytop + 0.28, 0), P(u1 + 0.08, ytop + 0.28, 0), P(u1 + 0.08, ytop + 0.28, 0.18), P(u0 - 0.08, ytop + 0.28, 0.18), [0, 1, 0], C.caja);
        const ya = ytop + 0.36, yb3 = Math.min(yP - 0.1, ytop + 1.0);
        if (yb3 - ya > 0.25) { muro(u0 - 0.1, u1 + 0.1, ya, yb3, 0.05, [0.95, 0.95, 0.92]); muro(u0 - 0.1, u1 + 0.1, ya, ya + 0.12, 0.06, col); }
        const ym = y0 + 1.05;
        muro(u0 + 0.1, u1 - 0.1, y0 + 0.02, ym, 0.32, mezclar(col, [1, 1, 1], 0.45));
        quad(P(u0 + 0.1, ym, 0.04), P(u1 - 0.1, ym, 0.04), P(u1 - 0.1, ym, 0.4), P(u0 + 0.1, ym, 0.4), [0, 1, 0], C.madera);
        for (let uu = u0 + 0.16; uu <= u1 - 0.12; uu += 0.13) muro(uu - 0.015, uu + 0.015, ym, ytop - 0.02, 0.09, C.metalOscuro);
        muro(u0 + 0.1, u1 - 0.1, ytop - 0.1, ytop - 0.02, 0.09, C.metalOscuro);
        /* lo de afuera, sobre el andén (o el terreno) en su punto: un bloque de ua a ub a lo largo del muro y de da a db hacia afuera */
        const yAnd = (uu, dd) => suelo(a[0] + tx * uu + nx * dd, a[1] + tz * uu + nz * dd) + (op.anden ? 0.12 : 0);
        const bloque = (ua, ub, da, db, y, h, c) => {
          muro(ua, ub, y, y + h, db, c); quad(P(ua, y + h, da), P(ub, y + h, da), P(ub, y + h, db), P(ua, y + h, db), [0, 1, 0], mezclar(c, [1, 1, 1], 0.08));
          for (const [uu, sg] of [[ua, -1], [ub, 1]]) quad(P(uu, y, da), P(uu, y, db), P(uu, y + h, db), P(uu, y + h, da), [sg * tx, 0, -sg * tz], c);
        };
        const izq = u0 - 0.65 > 0.3, uCan = izq ? u0 - 0.45 : u1 + 0.45, nCan = 2 + Math.floor(azar() * 3), cCan = CANASTAS[Math.floor(azar() * CANASTAS.length)];
        if (uCan > 0.3 && uCan < l - 0.3) for (let k = 0; k < nCan; k++) bloque(uCan - 0.25, uCan + 0.25, 0.06, 0.4, yAnd(uCan, 0.2) + k * 0.28, 0.27, k % 2 ? mezclar(cCan, [0, 0, 0], 0.15) : cCan);
        const uT = izq ? (u1 + 1.05 <= l - 0.45 ? u1 + 1.05 : uc) : (u0 - 1.05 >= 0.45 ? u0 - 1.05 : uc), dT = 0.78, yT0 = yAnd(uT, dT), plas = PLASTICO[Math.floor(azar() * PLASTICO.length)];
        bloque(uT - 0.31, uT + 0.31, dT - 0.31, dT + 0.31, yT0 + 0.68, 0.04, plas); bloque(uT - 0.04, uT + 0.04, dT - 0.04, dT + 0.04, yT0, 0.68, plas);   // la mesa
        for (const sg of [-1, 1]) { const us = uT + sg * 0.62; bloque(us - 0.2, us + 0.2, dT - 0.2, dT + 0.2, yT0, 0.44, plas); bloque(sg < 0 ? us - 0.21 : us + 0.16, sg < 0 ? us - 0.16 : us + 0.21, dT - 0.2, dT + 0.2, yT0 + 0.44, 0.42, plas); }   // las sillas, con su espaldar
      } else if (tipo === 'puerta') {
        const an = 1.3, al = 2.4, u0 = uc - an / 2, u1 = uc + an / 2;
        muro(u0 - 0.22, u1 + 0.22, y0, y0 + al + 0.3, 0.03, cornisa);                        // la portada de piedra clara
        muro(u0, u1, y0 + 0.15, y0 + al, 0.05, azar() < 0.5 ? C.madera : C.metalOscuro);
        quad(P(u0 - 0.3, y0 + 0.15, 0), P(u1 + 0.3, y0 + 0.15, 0), P(u1 + 0.3, y0 + 0.15, 0.45), P(u0 - 0.3, y0 + 0.15, 0.45), [0, 1, 0], zocalo); // el escalón
        muro(u0 - 0.3, u1 + 0.3, y0 - 0.2, y0 + 0.15, 0.45, zocalo);
        muro(uc - 0.11, uc + 0.11, y0 + al + 0.42, y0 + al + 0.66, 0.08, C.luz, [1, 1.4]);  // el aplique de luz
      } else if (tipo === 'garaje' || tipo === 'porton') {
        const an = tipo === 'porton' ? Math.min(w2 * 0.7, 4.2) : Math.min(w2 * 0.75, 2.7), al = Math.min(tipo === 'porton' ? 4.2 : 2.4, yP - y0 - 0.5), u0 = uc - an / 2, u1 = uc + an / 2;
        muro(u0 - 0.12, u1 + 0.12, y0, y0 + al + 0.12, 0.03, C.marco);
        muro(u0, u1, y0 + 0.02, y0 + al, 0.05, tipo === 'porton' ? C.porton : C.garaje);
        for (let j = 1; j <= (tipo === 'porton' ? 6 : 4); j++) { const y = y0 + al * j / (tipo === 'porton' ? 7 : 5); muro(u0, u1, y - 0.02, y + 0.02, 0.06, C.cortinaRaya); }
      } else if (!bodega) {
        const r = azar();
        if (r < 0.4) {                                                                          // la jardinera
          const an = w2 * 0.6, u0 = uc - an / 2, u1 = uc + an / 2;
          muro(u0, u1, y0, y0 + 0.55, 0.5, C.matera);
          quad(P(u0, y0 + 0.55, 0), P(u1, y0 + 0.55, 0), P(u1, y0 + 0.55, 0.5), P(u0, y0 + 0.55, 0.5), [0, 1, 0], C.verde);
        } else if (r < 0.62 && !casa) {                                                         // el mural (colores, sin letras)
          const an = w2 * 0.74, u0 = uc - an / 2, yb3 = y0 + 0.75, ya = yP - 0.5, c1 = MURALES[Math.floor(azar() * MURALES.length)], c2 = MURALES[Math.floor(azar() * MURALES.length)];
          muro(u0, uc, yb3, ya, 0.02, c1); muro(uc, u0 + an, yb3, ya, 0.02, c2);
          muro(u0 + an * 0.2, u0 + an * 0.8, yb3 + (ya - yb3) * 0.35, yb3 + (ya - yb3) * 0.65, 0.03, MURALES[Math.floor(azar() * MURALES.length)]);
        }
      }
    }
  }
  /* --- el andén alrededor (1,3 m y 12 cm de alto, con su sardinel), sobre el terreno: el edificio se asienta en la acera
     y no clavado en el pasto (pedido del autor del 29‑nov: «los terrenos más creíbles en la conexión con las casas y los
     edificios»). Va con los detalles: se dibuja de cerca y no proyecta sombra --- */
  if (op.anden && !boceto && !soloLocales) {
    T = D;
    const A = 1.3, alto = 0.12, col = op.anden, cara = mezclar(op.anden, [0, 0, 0], 0.2);
    const sc = p => [p[0], p[1], Zs(p[2])];
    const Pd = (x, z, dy = alto) => [x, suelo(x, z) + dy, z];
    for (let i = 0; i < lados.length; i++) {
      const { a, l, tx, tz, nx, nz } = lados[i], N = [nx, 0, -nz], n2 = Math.max(1, Math.ceil(l / 3));
      if (lados[i].ciega > -Infinity) continue;   // el andén de una medianera quedaría dentro del vecino
      const Pt = (u, d, dy = alto) => Pd(a[0] + tx * u + nx * d, a[1] + tz * u + nz * d, dy);
      for (let k = 0; k < n2; k++) {
        const u0 = l * k / n2, u1 = l * (k + 1) / n2, i0 = Pt(u0, -0.05), i1 = Pt(u1, -0.05), o0 = Pt(u0, A), o1 = Pt(u1, A);
        quad(sc(i0), sc(i1), sc(o1), sc(o0), [0, 1, 0], col);
        quad(sc(o0), sc(o1), sc([o1[0], o1[1] - alto - 0.08, o1[2]]), sc([o0[0], o0[1] - alto - 0.08, o0[2]]), N, cara);   // el sardinel
      }
      /* la esquina de afuera, entre este lado y el siguiente */
      const sig = lados[(i + 1) % lados.length], c = [a[0] + tx * l, a[1] + tz * l];
      const e1 = Pd(c[0] + nx * A, c[1] + nz * A), e2 = Pd(c[0] + sig.nx * A, c[1] + sig.nz * A), ef = Pd(c[0] + (nx + sig.nx) * A, c[1] + (nz + sig.nz) * A), e0 = Pd(c[0], c[1]);
      quad(sc(e0), sc(e1), sc(ef), sc(e2), [0, 1, 0], col);
    }
    T = B;
  }
  /* (9‑dic) la entrada del centro comercial y de la oficina: la marquesina en voladizo sobre la puerta y, en el centro comercial
     grande, el atrio de vidrio que sube por la fachada y se asoma por encima de la caja (como Santafé u Oviedo), con su retícula */
  if ((estilo === 'paneles' || estilo === 'cortina') && mayor && mayor.l >= 10 && !soloLocales && !boceto && mayor.ciega < yP - 0.3) {
    const { a, l, tx, tz, nx, nz } = mayor, N = [nx, 0, -nz], Pm = (uu, y, d = 0) => [a[0] + tx * uu + nx * d, y, Zs(a[1] + tz * uu + nz * d)];
    const uc = o._puerta ? Math.min(l - 1, Math.max(1, (o._puerta.x - a[0]) * tx + (o._puerta.z - a[1]) * tz)) : l / 2;
    let pisoM = b; for (const k of [0.3, 0.5, 0.7]) pisoM = Math.max(pisoM, suelo(a[0] + tx * l * k + nx * 0.6, a[1] + tz * l * k + nz * 0.6));
    const grande = estilo === 'paneles' && areaPlanta >= 1200 && H >= 7;
    if (grande) {
      const wa = Math.min(18, l * 0.34), u0 = Math.max(0.5, uc - wa / 2), u1 = Math.min(l - 0.5, uc + wa / 2), fondo = 5, yA = Math.min(y1 + 3, b + H * 1.3);
      const vid = mezclar(C.vidrio, [0.72, 0.86, 0.92], 0.4), luzV = [1, 0.55];
      T = B;
      quad(Pm(u0, Math.max(pisoM, yMin), 0.12), Pm(u1, Math.max(pisoM, yMin), 0.12), Pm(u1, yA, 0.12), Pm(u0, yA, 0.12), N, vid, luzV);       // el frente de vidrio
      for (const [uu, sg] of [[u0, -1], [u1, 1]]) quad(Pm(uu, y1 - 0.2, -fondo), Pm(uu, y1 - 0.2, 0.12), Pm(uu, yA, 0.12), Pm(uu, yA, -fondo), [sg * tx, 0, -sg * tz], vid, luzV);
      quad(Pm(u0, y1 - 0.2, -fondo), Pm(u1, y1 - 0.2, -fondo), Pm(u1, yA, -fondo), Pm(u0, yA, -fondo), [-N[0], 0, -N[2]], vid, luzV);
      quad(Pm(u0, yA, -fondo), Pm(u1, yA, -fondo), Pm(u1, yA, 0.12), Pm(u0, yA, 0.12), [0, 1, 0], mezclar(vid, [1, 1, 1], 0.25), [1, 0.3]);   // su techo
      T = D;
      for (let uu = u0 + 1.8; uu < u1 - 0.4; uu += 1.8) quad(Pm(uu - 0.05, pisoM, 0.16), Pm(uu + 0.05, pisoM, 0.16), Pm(uu + 0.05, yA, 0.16), Pm(uu - 0.05, yA, 0.16), N, C.marco);
      for (let y = pisoM + 3.6; y < yA - 0.3; y += 3.6) quad(Pm(u0, y - 0.05, 0.16), Pm(u1, y - 0.05, 0.16), Pm(u1, y + 0.05, 0.16), Pm(u0, y + 0.05, 0.16), N, C.marco);
    }
    T = D;
    const wm = Math.min(12, l * 0.4), m0 = Math.max(0.2, uc - wm / 2), m1 = Math.min(l - 0.2, uc + wm / 2), ym = Math.min(yP - 0.3, pisoM + 4.2), dm = grande ? 4.2 : 2.8;
    quad(Pm(m0, ym, 0), Pm(m1, ym, 0), Pm(m1, ym, dm), Pm(m0, ym, dm), [0, 1, 0], cornisa);
    quad(Pm(m0, ym - 0.3, 0), Pm(m1, ym - 0.3, 0), Pm(m1, ym - 0.3, dm), Pm(m0, ym - 0.3, dm), [0, -1, 0], mezclar(cornisa, [0, 0, 0], 0.25));
    quad(Pm(m0, ym - 0.3, dm), Pm(m1, ym - 0.3, dm), Pm(m1, ym, dm), Pm(m0, ym, dm), N, acento ? mezclar(acento, cornisa, 0.3) : cornisa);
    T = B;
  }
  /* --- la cubierta --- (ejeT: la dirección del lado mayor, para que las juntas y las ondas sigan al edificio) */
  const ejeT = mayor ? [mayor.tx, mayor.tz] : [1, 0];
  if (plano) {
    /* la azotea dentro del pretil, con su tanque de agua y, en los altos, el cuarto de máquinas */
    const dentro = hp.map(p => { const dx = p[0] - cx, dz = p[1] - cz, L = Math.hypot(dx, dz) || 1, k = Math.max(0, L - 0.2) / L; return [cx + dx * k, cz + dz * k]; });
    const yR = y1 - pretil + 0.1;
    if (estilo) o._techoPisable = yR;   // (9‑dic) la azotea de lo que tiene destino, donde se dibuja (el pretil de la oficina es más bajo)
    T = B; const zinc = !bodega && areaPlanta < 260 && (capa === CAPA.hueco || capa === CAPA.pintada) && hh % 5 < 2;   // muchas casas de barrio cierran la terraza con lámina
    tapa(dentro, yR, zinc ? LAMINA[hh % 3] : techo, zinc ? CAPA.zinc : CAPA.terraza, ejeT);
    if (areaPlanta < 400 && !lejano && !bodega && !estilo && hh % 9 < 4) tanqueTecho(yR);
    T = D;
    if (!bodega && !soloLocales && azar() < 0.7) caja(cx + (azar() - 0.5) * 3, cz + (azar() - 0.5) * 3, 1.7, 1.7, yR, 1.4, C.tanque);
    if (!bodega && !soloLocales && H >= 15) caja(cx - 2, cz + 1.5, 3, 2.6, yR, 2.6, mezclar(pared, [0, 0, 0], 0.12));
    if (conDetalle && azar2() < 0.22) antena(cx + (azar2() - 0.5) * 4, cz + (azar2() - 0.5) * 4, yR, 2.4);
    T = B;
    if (estilo === 'paneles' && areaPlanta >= 1500) claraboyas(yR);   // (9‑dic) el centro comercial: sus claraboyas y las máquinas del aire
  } else if (lamina) { T = B; techoBodega(); }   // (9‑dic) la bodega de lámina
  else if (varillas) { T = B; tapa(hp, y1, mezclar(C.piedra, [0.6, 0.6, 0.58], 0.5), CAPA.terraza, ejeT); }   // la plancha, sin tejado
  else { T = B; tejado(); if (conDetalle && azar2() < 0.25) { T = D; antena(cx, cz, y1, 4.6); T = B; } }   // en la cumbrera
  /* las varillas al aire en las esquinas, esperando el siguiente piso (con los detalles: se dibujan de cerca) */
  if (varillas) {
    T = D; const yV = plano ? y1 - pretil + 0.1 : y1;
    for (const p of hp) { const dx = cx - p[0], dz = cz - p[1], L = Math.hypot(dx, dz) || 1, k = Math.min(0.35, L * 0.3) / L; caja(p[0] + dx * k, p[1] + dz * k, 0.07, 0.07, yV, 0.95, C.metalOscuro); }
    T = B;
  }

  /* (9‑dic, destinos.py) el templo: el campanario en la mitad del lado más corto que da a la calle (la fachada de la entrada de las
     iglesias de barrio), metido en la huella; con los vanos oscuros de las campanas, el chapitel de teja y la cruz. Va en el volumen:
     se ve de lejos y proyecta su sombra */
  if (o.destino === 'culto') {
    const cand = (calle.length ? calle : lados).filter(s => s.l >= 4), s = cand.length ? cand.reduce((m, q) => (q.l < m.l ? q : m), cand[0]) : null;
    if (s) {
      T = B;
      const w = Math.max(3, Math.min(6, s.l * 0.4)), m = [s.a[0] + s.tx * s.l / 2 - s.nx * w / 2, s.a[1] + s.tz * s.l / 2 - s.nz * w / 2];
      const yT = Math.max(y1 + 6, b + Math.max(14, H * 1.6)), esq = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [m[0] + (s.tx * i + s.nx * j) * w / 2, m[1] + (s.tz * i + s.nz * j) * w / 2]);
      const muroT = mezclar(pared, [1, 1, 1], 0.18), hueco = mezclar(C.marco, [0, 0, 0], 0.3);
      for (let i = 0; i < 4; i++) {
        const A = esq[i], Bq = esq[(i + 1) % 4], mx = (A[0] + Bq[0]) / 2 - m[0], mz = (A[1] + Bq[1]) / 2 - m[1], L = Math.hypot(mx, mz) || 1, nn = [mx / L, 0, -mz / L];
        quad([A[0], yMin, Zs(A[1])], [Bq[0], yMin, Zs(Bq[1])], [Bq[0], yT, Zs(Bq[1])], [A[0], yT, Zs(A[1])], nn, muroT);
        const k0 = 0.28, k1 = 0.72, ox = mx / L * 0.03, oz = mz / L * 0.03, P0 = [A[0] + (Bq[0] - A[0]) * k0 + ox, A[1] + (Bq[1] - A[1]) * k0 + oz], P1 = [A[0] + (Bq[0] - A[0]) * k1 + ox, A[1] + (Bq[1] - A[1]) * k1 + oz];
        quad([P0[0], yT - 3.4, Zs(P0[1])], [P1[0], yT - 3.4, Zs(P1[1])], [P1[0], yT - 1.1, Zs(P1[1])], [P0[0], yT - 1.1, Zs(P0[1])], nn, hueco);   // el vano de las campanas
        const cima = [m[0], yT + w * 1.25, Zs(m[1])], a3 = [A[0], yT, Zs(A[1])], b3 = [Bq[0], yT, Zs(Bq[1])];
        let nc = normalDe(a3, b3, cima); if (nc[0] * mx - nc[2] * mz < 0) nc = [-nc[0], -nc[1], -nc[2]];   // hacia afuera (el volumen es de una cara)
        tri(a3, b3, cima, nc, i % 2 ? C.teja : C.tejaSombra);   // el chapitel
      }
      const yc = yT + w * 1.25, cruz = hex('#ded8c9');
      caja(m[0], m[1], 0.14, 0.14, yc, 1.7, cruz); caja(m[0], m[1], s.tx ? Math.abs(s.tx) * 0.9 + 0.14 : 0.9, s.tz ? Math.abs(s.tz) * 0.9 + 0.14 : 0.14, yc + 1.05, 0.14, cruz);
    }
  }
  /* (25‑dic) el tanque de agua de las casas y los edificios pequeños, sobre su base: lo que más se ve en los techos de Medellín. Va en
     el volumen (proyecta sombra) y solo de cerca; se corre del centro hacia una esquina, si cabe en la huella */
  function tanqueTecho(yR) {
    const e = hp[hh % n], x = cx + (e[0] - cx) * 0.45, z = cz + (e[1] - cz) * 0.45, r = areaPlanta < 60 ? 0.45 : 0.62; if (!enHuella(hp, x, z)) return;
    const col = TANQUES[hh % TANQUES.length], y0 = yR + 0.35, y2 = y0 + r * 1.9, pt = (k, rr, y) => [x + rr * Math.cos(k * Math.PI / 4), y, Zs(z + rr * Math.sin(k * Math.PI / 4))];
    caja(x, z, r * 1.7, r * 1.7, yR, 0.35, C.piedra);
    for (let k = 0; k < 8; k++) { const g = (k + 0.5) * Math.PI / 4, a = pt(k, r, y2), b2 = pt(k + 1, r, y2), c2 = [x, y2 + r * 0.35, Zs(z)]; quad(pt(k, r, y0), pt(k + 1, r, y0), b2, a, [Math.cos(g), 0, -Math.sin(g)], col); tri(a, b2, c2, normalDe(a, b2, c2), mezclar(col, [1, 1, 1], 0.12)); }
  }
  /* la antena de televisión (8‑dic): el mástil en dos láminas cruzadas (los detalles son de dos caras) y dos travesaños planos, que
     desde arriba se ven como dos rayas */
  function antena(x, z, y0, h) {
    const m = C.metalOscuro, a = 0.035, g = azar2() * Math.PI, ux = Math.cos(g), uz = Math.sin(g);
    quad([x - a, y0, Zs(z)], [x + a, y0, Zs(z)], [x + a, y0 + h, Zs(z)], [x - a, y0 + h, Zs(z)], [0, 0, 1], m);
    quad([x, y0, Zs(z - a)], [x, y0, Zs(z + a)], [x, y0 + h, Zs(z + a)], [x, y0 + h, Zs(z - a)], [1, 0, 0], m);
    for (const [yy, L] of [[y0 + h - 0.12, 1.3], [y0 + h - 0.5, 0.85]]) {
      const px = -uz * 0.03, pz = ux * 0.03;
      quad([x - ux * L / 2 - px, yy, Zs(z - uz * L / 2 - pz)], [x + ux * L / 2 - px, yy, Zs(z + uz * L / 2 - pz)], [x + ux * L / 2 + px, yy, Zs(z + uz * L / 2 + pz)], [x - ux * L / 2 + px, yy, Zs(z - uz * L / 2 + pz)], [0, 1, 0], m);
    }
  }
  /* una caja alineada con el norte (tanques y cuartos de máquinas) */
  function caja(x, z, ax, az, y0, al, col) {
    const p = [[x - ax / 2, z - az / 2], [x + ax / 2, z - az / 2], [x + ax / 2, z + az / 2], [x - ax / 2, z + az / 2]];
    for (let i = 0; i < 4; i++) {
      const A = p[i], Bq = p[(i + 1) % 4], mx = (A[0] + Bq[0]) / 2 - x, mz = (A[1] + Bq[1]) / 2 - z, L = Math.hypot(mx, mz) || 1;
      quad([A[0], y0, Zs(A[1])], [Bq[0], y0, Zs(Bq[1])], [Bq[0], y0 + al, Zs(Bq[1])], [A[0], y0 + al, Zs(A[1])], [mx / L, 0, -mz / L], col);
    }
    tapa(p, y0 + al, mezclar(col, [1, 1, 1], 0.1));
  }
  /* (9‑dic) un prisma de cuatro esquinas (en x, z) de ya a yb: sus cuatro caras con la normal hacia afuera y su tapa */
  function prisma(esq, ya, yb, col) {
    const mx = (esq[0][0] + esq[1][0] + esq[2][0] + esq[3][0]) / 4, mz = (esq[0][1] + esq[1][1] + esq[2][1] + esq[3][1]) / 4;
    for (let i = 0; i < 4; i++) { const A = esq[i], Q = esq[(i + 1) % 4], ex = (A[0] + Q[0]) / 2 - mx, ez = (A[1] + Q[1]) / 2 - mz, Lm = Math.hypot(ex, ez) || 1; quad([A[0], ya, Zs(A[1])], [Q[0], ya, Zs(Q[1])], [Q[0], yb, Zs(Q[1])], [A[0], yb, Zs(A[1])], [ex / Lm, 0, -ez / Lm], col); }
    tapa(esq, yb, mezclar(col, [1, 1, 1], 0.08));
  }
  /* los costados de un rectángulo (sus esquinas en x, z, alrededor de c) de ya a yb, con la normal hacia afuera */
  function costados(R2, c, ya, yb, col, l2 = LISO) {
    for (let i = 0; i < 4; i++) { const A = R2[i], Q = R2[(i + 1) % 4], ex = (A[0] + Q[0]) / 2 - c[0], ez = (A[1] + Q[1]) / 2 - c[1], Lm = Math.hypot(ex, ez) || 1; quad([A[0], ya, Zs(A[1])], [Q[0], ya, Zs(Q[1])], [Q[0], yb, Zs(Q[1])], [A[0], yb, Zs(A[1])], [ex / Lm, 0, -ez / Lm], col, l2); }
  }
  /* (9‑dic) las claraboyas del centro comercial (una bóveda de vidrio a lo largo de la cubierta, con su brocal) y las máquinas del
     aire acondicionado: lo que se ve desde arriba */
  function claraboyas(yR) {
    const R = rectangulo(hp); if (!R) return;
    const { c, u, L, W } = R, v = [-u[1], u[0]], vid = mezclar(C.vidrio, [0.75, 0.88, 0.93], 0.45), luz = [1, 0.45], y0 = yR + 0.4, brocal = mezclar(pared, [0, 0, 0], 0.1);
    /* una bóveda de vidrio de largo Lc y ancho wc a lo largo de e (u o v), si cabe en la huella */
    const boveda = (e, Lc, wc) => {
      const n = [-e[1], e[0]], en = (aa, ww) => [c[0] + e[0] * aa + n[0] * ww, c[1] + e[1] * aa + n[1] * ww], E3 = (aa, ww, y) => { const p = en(aa, ww); return [p[0], y, Zs(p[1])]; }, f = wc * 0.4;
      if (![[-1, -1], [1, -1], [1, 1], [-1, 1]].every(([i, j]) => { const p = en(i * Lc / 2, j * wc / 2); return enHuella(hp, p[0], p[1]); })) return;
      costados([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => en(i * Lc / 2, j * wc / 2)), c, yR, y0, brocal);
      const nS = 6, Y = t => y0 + f * Math.sqrt(Math.max(0, 1 - t * t));
      for (let k = 0; k < nS; k++) {
        const t0 = -1 + 2 * k / nS, t1 = -1 + 2 * (k + 1) / nS, p0 = E3(-Lc / 2, t0 * wc / 2, Y(t0)), p1 = E3(Lc / 2, t0 * wc / 2, Y(t0)), p2 = E3(Lc / 2, t1 * wc / 2, Y(t1)), p3 = E3(-Lc / 2, t1 * wc / 2, Y(t1));
        quad(p0, p1, p2, p3, normalDe(p0, p1, p2), vid, luz);
        for (const sa of [-1, 1]) tri(E3(sa * Lc / 2, t0 * wc / 2, Y(t0)), E3(sa * Lc / 2, t1 * wc / 2, Y(t1)), E3(sa * Lc / 2, 0, y0), [sa * e[0], 0, -sa * e[1]], vid, luz);
      }
    };
    /* la del pasillo central, a lo largo; en los grandes (Santafé, Oviedo, El Tesoro), también la de través, en cruz sobre la plazoleta */
    boveda(u, L * 0.55, Math.min(7, W * 0.2));
    if (areaPlanta >= 6000) boveda(v, W * 0.5, Math.min(7, L * 0.12));
    /* las máquinas del aire acondicionado, en fila a los dos lados */
    const maq = mezclar(C.cortina, [1, 1, 1], 0.2), nM = Math.max(2, Math.min(6, Math.round(L / 25)));
    for (let k = 0; k < nM; k++) for (const sg of [-1, 1]) {
      const aa = (-0.4 + 0.8 * k / (nM - 1)) * L, ww = sg * 0.36 * W, p = [c[0] + u[0] * aa + v[0] * ww, c[1] + u[1] * aa + v[1] * ww];
      if (enHuella(hp, p[0], p[1])) caja(p[0], p[1], 2.6, 1.8, yR, 1.4, maq);
    }
  }
  /* (9‑dic) la bodega de lámina: a dos aguas, con su alero de 0,35 m y el muro en punta de cada extremo; o, la grande, en diente de
     sierra (las textileras), cada diente con su lámina inclinada y su vidrio vertical. Las ondas de la lámina, en su textura (25‑dic) */
  function techoBodega() {
    const R = rectangulo(hp), { c, u, L, W } = R, v = [-u[1], u[0]], lZ = [-CAPA.zinc, 0];
    const col = LAMINA[hh % LAMINA.length], colS = mezclar(col, [0, 0, 0], 0.12), abajo = mezclar(col, [0, 0, 0], 0.35);
    const E3 = (aa, ww, y) => [c[0] + u[0] * aa + v[0] * ww, y, Zs(c[1] + u[1] * aa + v[1] * ww)];
    o._techoPisable = y1 + lamina.alto * 0.5;
    if (lamina.tipo === 'aguas') {
      const e = 0.35, A2 = L / 2 + e, W2 = W / 2 + e, yR = y1 + lamina.alto, yE = y1 - e * lamina.alto / (W / 2);
      for (const sg of [-1, 1]) {
        const p0 = E3(-A2, sg * W2, yE), p1 = E3(A2, sg * W2, yE), p2 = E3(A2, 0, yR), p3 = E3(-A2, 0, yR), nn = normalDe(p0, p1, p2);
        quad(p0, p1, p2, p3, nn, sg > 0 ? col : colS, lZ, [[0, 0], [2 * A2 / ANCHO_M, 0], [2 * A2 / ANCHO_M, W2 / ALTO_M], [0, W2 / ALTO_M]]); quad(p0, p1, p2, p3, [-nn[0], -nn[1], -nn[2]], abajo);   // y por debajo: el alero se ve desde la calle
      }
      for (const sa of [-1, 1]) tri(E3(sa * L / 2, -W / 2, y1), E3(sa * L / 2, W / 2, y1), E3(sa * L / 2, 0, yR), [sa * u[0], 0, -sa * u[1]], pared);
    } else {
      const nD = Math.max(2, Math.round(L / 8)), paso = L / nD, hT = lamina.alto, vid = mezclar(C.vidrio, [0.72, 0.8, 0.84], 0.45), uW = W / ANCHO_M, vP = paso / ALTO_M;
      for (let k = 0; k < nD; k++) {
        const a0 = -L / 2 + k * paso, a1 = a0 + paso, p0 = E3(a0, -W / 2, y1), p1 = E3(a0, W / 2, y1), p2 = E3(a1, W / 2, y1 + hT), p3 = E3(a1, -W / 2, y1 + hT), nn = normalDe(p0, p1, p2);
        quad(p0, p1, p2, p3, nn, k % 2 ? col : mezclar(col, [1, 1, 1], 0.06), lZ, [[0, 0], [uW, 0], [uW, vP], [0, vP]]);
        quad(E3(a1, -W / 2, y1), E3(a1, W / 2, y1), E3(a1, W / 2, y1 + hT), E3(a1, -W / 2, y1 + hT), [u[0], 0, -u[1]], vid, [1, 0.25]);   // el vidrio del diente
        for (const sw of [-1, 1]) tri(E3(a0, sw * W / 2, y1), E3(a1, sw * W / 2, y1), E3(a1, sw * W / 2, y1 + hT), [sw * v[0], 0, -sw * v[1]], pared);
      }
    }
  }
  /* (9‑dic) la cubierta (destinos.py: building=roof o shelter): la placa a su nivel (en la ladera, con su muro hasta el terreno), las
     columnas y el techo. La placa cubierta de los barrios y los colegios (de 12 m de ancho o más): el piso azul de la cancha con sus
     líneas y sus arcos, y el techo en arco de lámina, como en las comunas. La bomba de gasolina: la losa plana con su franja de color,
     las columnas en la mitad y las islas con los surtidores. La pequeña: una losa plana. La placa se pisa (mundo.js: o._piso, o._rect) */
  function cubierta() {
    const R = rectangulo(hp); if (!R) { T = B; tapa(hp, y1, techo); return; }
    const { c, u, L, W } = R, v = [-u[1], u[0]], gas = !!o.gasolinera, hh = Math.floor(Math.abs(cx * 13.37 + cz * 7.77)) % 997;
    const en = (aa, ww) => [c[0] + u[0] * aa + v[0] * ww, c[1] + u[1] * aa + v[1] * ww], E3 = (aa, ww, y) => { const p = en(aa, ww); return [p[0], y, Zs(p[1])]; };
    const rect = e => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => en(i * (L / 2 + e), j * (W / 2 + e)));
    const esq = rect(0); let yS = -Infinity; for (const p of [...esq, c]) yS = Math.max(yS, suelo(p[0], p[1]));
    const yPiso = yS + 0.15, alto = Math.max(gas ? 5.4 : 6.5, Math.min(H, 11)), yC = yPiso + alto, cancha = !gas && W >= 12 && L >= 18, arco = !gas && W >= 9;
    const f = arco ? Math.min(4, W * 0.16) : 0, franja = GAS[hh % GAS.length], blanco = hex('#f1f0ea');
    o._piso = yPiso; o._rect = { c, u, L, W }; o._techoPisable = gas ? yC + 0.9 : arco ? yC + f * 0.6 : yC + 0.25;
    /* 1. la placa y su muro en la ladera: lo de abajo, que no se oculta cuando el jugador entra bajo el techo (mundo.js: _libreB) */
    T = B;
    tapa(esq, yPiso, cancha ? hex('#3d6fa6') : mezclar(C.piedra, [0.78, 0.77, 0.73], 0.55));
    const muroP = mezclar(C.piedra, [0.7, 0.7, 0.68], 0.4);
    for (let i = 0; i < 4; i++) {
      const A = esq[i], Q = esq[(i + 1) % 4], ex = (A[0] + Q[0]) / 2 - c[0], ez = (A[1] + Q[1]) / 2 - c[1], Lm = Math.hypot(ex, ez) || 1, yb = Math.min(suelo(A[0], A[1]), suelo(Q[0], Q[1])) - 0.3;
      if (yPiso - yb > 0.2) quad([A[0], yPiso, Zs(A[1])], [Q[0], yPiso, Zs(Q[1])], [Q[0], yb, Zs(Q[1])], [A[0], yb, Zs(A[1])], [ex / Lm, 0, -ez / Lm], muroP);
    }
    o._libreB = B.pos.length / 3;
    const pies = [];
    if (gas) { const nP = Math.max(1, Math.round(L / 9)); for (let k = 0; k < nP; k++) pies.push([-L / 2 + L * (k + 0.5) / nP, 0]); }
    else { const nP = Math.max(1, Math.round(L / 6)); for (let k = 0; k <= nP; k++) for (const sg of [-1, 1]) pies.push([-L / 2 + 0.3 + (L - 0.6) * k / nP, sg * (W / 2 - 0.3)]); }
    /* 2. lo que va en la placa, de cerca: las islas con sus surtidores, al pie de cada columna; o las líneas (un trazo de 10 cm) y
       los arcos de microfútbol (3 × 2 m) en cada punta (_libreD) */
    T = D;
    if (gas) for (const [aa] of pies) {
      prisma([[-1.9, -0.6], [1.9, -0.6], [1.9, 0.6], [-1.9, 0.6]].map(([i, j]) => en(aa + i, j)), yPiso - 0.1, yPiso + 0.2, hex('#c9c6bd'));
      for (const sa of [-1, 1]) prisma([[-0.3, -0.25], [0.3, -0.25], [0.3, 0.25], [-0.3, 0.25]].map(([i, j]) => en(aa + sa * 1.2 + i, j)), yPiso + 0.2, yPiso + 1.9, sa > 0 ? franja : blanco);
    }
    if (cancha) {
      const y = yPiso + 0.025, linea = [0.95, 0.95, 0.92], mL = L / 2 - 1.2, mW = W / 2 - 1.2;
      const trazo = (a0, w0, a1, w1, g = 0.1) => { const da = a1 - a0, dw = w1 - w0, Lf = Math.hypot(da, dw) || 1, na = -dw / Lf * g / 2, nw = da / Lf * g / 2; quad(E3(a0 + na, w0 + nw, y), E3(a1 + na, w1 + nw, y), E3(a1 - na, w1 - nw, y), E3(a0 - na, w0 - nw, y), [0, 1, 0], linea); };
      trazo(-mL, -mW, mL, -mW); trazo(mL, -mW, mL, mW); trazo(mL, mW, -mL, mW); trazo(-mL, mW, -mL, -mW); trazo(0, -mW, 0, mW);
      const rc = Math.min(3, mW * 0.45); for (let q = 0; q < 12; q++) { const g0 = q / 12 * 2 * Math.PI, g1 = (q + 1) / 12 * 2 * Math.PI; trazo(Math.cos(g0) * rc, Math.sin(g0) * rc, Math.cos(g1) * rc, Math.sin(g1) * rc); }
      for (const sa of [-1, 1]) {
        const aa = sa * (mL - 0.1);
        for (const ww of [-1.5, 1.5]) prisma([[-0.05, -0.05], [0.05, -0.05], [0.05, 0.05], [-0.05, 0.05]].map(([i, j]) => en(aa + i, ww + j)), yPiso, yPiso + 2, linea);
        prisma([[-0.05, -1.55], [0.05, -1.55], [0.05, 1.55], [-0.05, 1.55]].map(([i, j]) => en(aa + i, j)), yPiso + 1.92, yPiso + 2.02, linea);   // el travesaño
      }
    }
    o._libreD = D.pos.length / 3;
    /* 3. las columnas (giradas con la cubierta) y el techo: la losa de la bomba con su franja de color, que de noche se ve; la
       lámina en arco de la placa cubierta, por encima y por debajo, con la viga de cada orilla; o la losa pequeña */
    T = B;
    const colC = gas ? hex('#e9e9e4') : mezclar(ARCO[hh % ARCO.length], [0, 0, 0], 0.25), sC = gas ? 0.35 : 0.15;
    for (const [aa, ww] of pies) prisma([[-sC, -sC], [sC, -sC], [sC, sC], [-sC, sC]].map(([i, j]) => en(aa + i, ww + j)), yPiso, yC + 0.05, colC);
    if (gas) {
      const R2 = rect(0.6);
      tapa(R2, yC + 0.9, blanco); tapaAbajo(R2, yC, mezclar(blanco, [0, 0, 0], 0.1));
      costados(R2, c, yC, yC + 0.4, franja, [1, 0.3]); costados(R2, c, yC + 0.4, yC + 0.9, blanco);
    } else if (arco) {
      const col = ARCO[hh % ARCO.length], abajo = mezclar(col, [0, 0, 0], 0.3), nS = 10, e = 0.5, Y = t => yC + f * (1 - t * t);
      for (let k = 0; k < nS; k++) {
        const t0 = -1 + 2 * k / nS, t1 = -1 + 2 * (k + 1) / nS, w0 = t0 * (W / 2 + 0.3), w1 = t1 * (W / 2 + 0.3);
        const p0 = E3(-L / 2 - e, w0, Y(t0)), p1 = E3(L / 2 + e, w0, Y(t0)), p2 = E3(L / 2 + e, w1, Y(t1)), p3 = E3(-L / 2 - e, w1, Y(t1)), nn = normalDe(p0, p1, p2);
        quad(p0, p1, p2, p3, nn, k % 2 ? col : mezclar(col, [1, 1, 1], 0.05)); quad(p0, p1, p2, p3, [-nn[0], -nn[1], -nn[2]], abajo);
      }
      T = D;
      for (const sg of [-1, 1]) prisma([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => en(i * L / 2, sg * (W / 2 - 0.3) + j * 0.15)), yC - 0.35, yC + 0.02, colC);
      T = B;
    } else {
      const col = mezclar(techo, [1, 1, 1], 0.1), R2 = rect(0.3);
      tapa(R2, yC + 0.25, col); tapaAbajo(R2, yC, mezclar(col, [0, 0, 0], 0.2)); costados(R2, c, yC, yC + 0.25, mezclar(col, [0, 0, 0], 0.08));
    }
  }
  /* (9‑dic) el tanque del acueducto (destinos.py: storage_tank, y el redondo de las UVA de EPM): el cilindro de concreto con su
     cubierta apenas cónica y, de cerca, las juntas de sus anillos, la baranda de arriba y la escalera de gato */
  function tanque() {
    const r = Math.sqrt(areaPlanta / Math.PI), N = 20, yT = Math.max(b + 4, Math.min(y1, b + 14)), col = mezclar(pared, [0.87, 0.86, 0.83], 0.55), cop = mezclar(col, [0, 0, 0], 0.08);
    const ang = i => 2 * Math.PI * i / N, nor = g => [Math.cos(g), 0, -Math.sin(g)], pt = (g, rr, y) => [cx + rr * Math.cos(g), y, Zs(cz + rr * Math.sin(g))];
    o._techoPisable = yT;
    T = B;
    for (let i = 0; i < N; i++) {
      quad(pt(ang(i), r, yMin), pt(ang(i + 1), r, yMin), pt(ang(i + 1), r, yT), pt(ang(i), r, yT), nor(ang(i + 0.5)), col);
      const a3 = pt(ang(i), r, yT), b3 = pt(ang(i + 1), r, yT), cima = [cx, yT + r * 0.08, Zs(cz)]; tri(a3, b3, cima, normalDe(a3, b3, cima), cop);
    }
    T = D;
    const junta = mezclar(col, [0, 0, 0], 0.14), metal = C.metalOscuro, poste = (g, rr, ya, yb, w) => quad(pt(g - w / 2 / rr, rr, ya), pt(g + w / 2 / rr, rr, ya), pt(g + w / 2 / rr, rr, yb), pt(g - w / 2 / rr, rr, yb), nor(g), metal);
    for (let y = b + 2.4; y < yT - 0.6; y += 2.4) for (let i = 0; i < N; i++) quad(pt(ang(i), r + 0.03, y - 0.05), pt(ang(i + 1), r + 0.03, y - 0.05), pt(ang(i + 1), r + 0.03, y + 0.05), pt(ang(i), r + 0.03, y + 0.05), nor(ang(i + 0.5)), junta);
    for (let i = 0; i < N; i++) {
      quad(pt(ang(i), r - 0.15, yT + 0.95), pt(ang(i + 1), r - 0.15, yT + 0.95), pt(ang(i + 1), r - 0.15, yT + 1.02), pt(ang(i), r - 0.15, yT + 1.02), nor(ang(i + 0.5)), metal);
      if (i % 2 === 0) poste(ang(i), r - 0.15, yT, yT + 1.02, 0.05);
    }
    const gL = -Math.PI / 2, rL = r + 0.25, dg = 0.25 / rL, y0 = Math.max(yMin + 0.4, b - 0.5);
    for (const sg of [-1, 1]) poste(gL + sg * dg, rL, y0, yT + 1.02, 0.05);
    for (let y = y0 + 0.3; y < yT + 0.9; y += 0.3) quad(pt(gL - dg, rL, y - 0.02), pt(gL + dg, rL, y - 0.02), pt(gL + dg, rL, y + 0.02), pt(gL - dg, rL, y + 0.02), nor(gL), metal);
    T = B;
  }
  /* (9‑dic) el invernadero (las flores): los muros de plástico claro, que de noche apenas brillan, y la bóveda a lo largo */
  function invernadero() {
    const col = mezclar(tinte, [0.92, 0.96, 0.93], 0.7), yE = Math.min(y1, b + 3.2), luz = [1, 0.12];
    T = B;
    for (let i = 0; i < n; i++) {
      const a0 = hp[i], a1 = hp[(i + 1) % n], ex = (a0[0] + a1[0]) / 2 - cx, ez = (a0[1] + a1[1]) / 2 - cz; let nx = a1[1] - a0[1], nz = -(a1[0] - a0[0]); const Ln = Math.hypot(nx, nz) || 1; nx /= Ln; nz /= Ln;
      if (nx * ex + nz * ez < 0) { nx = -nx; nz = -nz; }
      quad([a0[0], yMin, Zs(a0[1])], [a1[0], yMin, Zs(a1[1])], [a1[0], yE, Zs(a1[1])], [a0[0], yE, Zs(a0[1])], [nx, 0, -nz], col, luz);
    }
    const R = rectangulo(hp); if (!R) { tapa(hp, yE, col); return; }
    const { c, u, L, W } = R, v = [-u[1], u[0]], E3 = (aa, ww, y) => [c[0] + u[0] * aa + v[0] * ww, y, Zs(c[1] + u[1] * aa + v[1] * ww)], f = Math.min(2.5, W * 0.2), nS = 8, Y = t => yE + f * (1 - t * t);
    for (let k = 0; k < nS; k++) {
      const t0 = -1 + 2 * k / nS, t1 = -1 + 2 * (k + 1) / nS, p0 = E3(-L / 2, t0 * W / 2, Y(t0)), p1 = E3(L / 2, t0 * W / 2, Y(t0)), p2 = E3(L / 2, t1 * W / 2, Y(t1)), p3 = E3(-L / 2, t1 * W / 2, Y(t1));
      quad(p0, p1, p2, p3, normalDe(p0, p1, p2), mezclar(col, [1, 1, 1], 0.15), luz);
      for (const sa of [-1, 1]) tri(E3(sa * L / 2, t0 * W / 2, Y(t0)), E3(sa * L / 2, t1 * W / 2, Y(t1)), E3(sa * L / 2, 0, yE), [sa * u[0], 0, -sa * u[1]], col, luz);
    }
  }
  /* el tejado de barro a cuatro aguas, con alero de 0,45 m (las casas) */
  function tejado() {
    if (n !== 4 || lados.length !== 4) { tapa(hp, y1, C.teja, CAPA.teja, ejeT); return; }
    const e = 0.45, ex = hp.map((p, i) => {
      const prev = lados[(i + lados.length - 1) % lados.length], next = lados[i % lados.length];
      return [p[0] + (prev.nx + next.nx) * e, p[1] + (prev.nz + next.nz) * e];
    });
    const l01 = Math.hypot(ex[1][0] - ex[0][0], ex[1][1] - ex[0][1]), l12 = Math.hypot(ex[2][0] - ex[1][0], ex[2][1] - ex[1][1]);
    const largo = Math.max(l01, l12), corto = Math.min(l01, l12);
    const ux = l01 >= l12 ? (ex[1][0] - ex[0][0]) / l01 : (ex[2][0] - ex[1][0]) / l12, uz = l01 >= l12 ? (ex[1][1] - ex[0][1]) / l01 : (ex[2][1] - ex[1][1]) / l12;
    const hr = Math.min(3, corto * 0.24), cumbre = Math.max(0, largo - corto) / 2;
    const R1 = [cx - ux * cumbre, y1 + hr, Zs(cz - uz * cumbre)], R2 = [cx + ux * cumbre, y1 + hr, Zs(cz + uz * cumbre)];
    const E = ex.map(p => [p[0], y1 - 0.15, Zs(p[1])]), lT = [-CAPA.teja, 0];
    for (let i = 0; i < 4; i++) {
      const A = E[i], Bq = E[(i + 1) % 4], dx = Bq[0] - A[0], dz = Bq[2] - A[2], L = Math.hypot(dx, dz) || 1;
      const paralelo = Math.abs((dx / L) * ux + (-dz / L) * uz) > 0.7;
      const col = i % 2 ? C.teja : C.tejaSombra, uvT = p => { const x = p[0] - A[0], z = p[2] - A[2], s2 = (x * dx + z * dz) / L, d2 = Math.max(0, Math.hypot(x, z) ** 2 - s2 * s2); return [s2 / ANCHO_M, Math.hypot(Math.sqrt(d2), p[1] - A[1]) / ALTO_M]; };   // a lo largo del alero y por la pendiente
      if (paralelo) {
        /* el faldón largo: un trapecio hasta la cumbrera (cada punta de la cumbrera, del lado de su esquina) */
        const dA = (r) => Math.hypot(r[0] - A[0], r[2] - A[2]), RA = dA(R1) < dA(R2) ? R1 : R2, RB = RA === R1 ? R2 : R1;
        const nn = normalDe(A, Bq, RB); quad(A, Bq, RB, RA, nn, col, lT, [A, Bq, RB, RA].map(uvT));
        quad(A, Bq, RB, RA, [-nn[0], -nn[1], -nn[2]], col);   // (6‑dic) por debajo: el alero se ve desde la calle y el volumen es de una cara
      } else {
        const dM = (r) => Math.hypot(r[0] - (A[0] + Bq[0]) / 2, r[2] - (A[2] + Bq[2]) / 2), R = dM(R1) < dM(R2) ? R1 : R2, nn = normalDe(A, Bq, R);
        tri(A, Bq, R, nn, col, lT, [A, Bq, R].map(uvT)); tri(A, Bq, R, [-nn[0], -nn[1], -nn[2]], col);
      }
    }
  }
}
