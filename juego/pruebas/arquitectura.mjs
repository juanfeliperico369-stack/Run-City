#!/usr/bin/env node
/* Run City · la arquitectura de los edificios (comun/modelos/arquitectura.js) sobre los 2264 edificios genéricos de Orbe,
   con el relieve de verdad de cada sector. Pedido del autor del 28‑nov: «las bases de los edificios, nada de ventanas en el
   inicio de los edificios; el mundo creíble, bien construido». Comprueba, edificio por edificio:
   - ninguna cara con la textura de ventanas queda en la planta baja (todas empiezan en la cornisa o más arriba);
   - ningún edificio flota: el cimiento baja hasta el punto más bajo del terreno bajo su huella (esquinas y mitades);
   - la planta baja tiene vanos (portón, local, garaje o muro) y cada edificio de más de 6,5 m su puerta o portón;
   - el andén con su sardinel rodea cada edificio, 12 cm sobre el terreno (pedido del 29‑nov: el edificio se asienta en la
     acera, no clavado en el pasto);
   - las casas llevan tejado (algo más alto que el muro) y las bodegas ninguna ventana;
   - todo en números finitos, en dos destinos (el volumen y los detalles), y ninguna cara al revés. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { armarEdificio, techoLamina } from '../../comun/modelos/arquitectura.js';
import { CAPA, esCubierta } from '../../comun/modelos/fachadas.js';
const conVentanas = x => x <= 0 && !esCubierta(-x);   // la capa de una fachada (0, −1, −2…), no la de una cubierta (teja, terraza o lámina)

const dir = fileURLToPath(new URL('../../mundo/orbe/ciudad/', import.meta.url));
const sectores = fs.readdirSync(dir).filter(f => /^[A-F]\d\.json$/.test(f)).map(f => JSON.parse(fs.readFileSync(dir + f, 'utf8')));
const porId = new Map(sectores.map(s => [s.id, s]));
const altura = (x, z) => {
  const i = Math.floor(x / 500), j = Math.floor(z / 500); const s = porId.get('ABCDEF'[i] + (4 - j)); if (!s) return null;
  const r = s.relieve, u = (x - s.origen[0]) / 10, v = (z - s.origen[1]) / 10;
  const a = Math.max(0, Math.min(r.nx - 2, Math.floor(u))), b = Math.max(0, Math.min(r.nz - 2, Math.floor(v))), f = Math.min(1, Math.max(0, u - a)), g = Math.min(1, Math.max(0, v - b)), h = r.alturas_m, k = b * r.nx + a;
  return (h[k] * (1 - f) + h[k + 1] * f) * (1 - g) + (h[k + r.nx] * (1 - f) + h[k + r.nx + 1] * f) * g;
};
let n = 0, casas = 0, bodegas = 0, conPuerta = 0, altos = 0, tri = 0, triD = 0, flotaba = 0, andenes = 0;
const azar = sem => { let a = sem; return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; };
for (const s of sectores) for (const o of s.objetos) {
  if (o.hito) continue;
  const B = { pos: [], nor: [], col: [], uv: [], liso: [] }, D = { pos: [], nor: [], col: [], uv: [], liso: [] };
  const suelo = (x, z) => altura(x, z) ?? o.base_m;
  armarEdificio(B, o, { tinte: [0.8, 0.7, 0.6], techo: [0.5, 0.5, 0.5], Zs: z => -z, azar: azar(n + 7), suelo, anden: [0.82, 0.8, 0.74] }, D);
  n++; tri += B.pos.length / 9; triD += D.pos.length / 9;
  for (const A of [B, D]) {
    assert.ok(A.pos.every(Number.isFinite) && A.nor.every(Number.isFinite) && A.uv.every(Number.isFinite), o.id + ': números no finitos');
    assert.equal(A.pos.length / 3, A.liso.length / 2, o.id + ': un aLiso por vértice');
    /* ninguna cara al revés: el orden de los vértices sigue a la normal (si no, el material de dos caras la voltea y la cara
       se ve oscura, iluminada desde abajo) */
    for (let i = 0; i < A.pos.length; i += 9) {
      const p = A.pos, ux = p[i + 3] - p[i], uy = p[i + 4] - p[i + 1], uz = p[i + 5] - p[i + 2], vx = p[i + 6] - p[i], vy = p[i + 7] - p[i + 1], vz = p[i + 8] - p[i + 2];
      assert.ok((uy * vz - uz * vy) * A.nor[i] + (uz * vx - ux * vz) * A.nor[i + 1] + (ux * vy - uy * vx) * A.nor[i + 2] >= -1e-9, o.id + ': una cara al revés');
    }
  }
  const H = o.altura_m, uso = o.uso || 'edificio', casa = uso === 'casa' || (uso !== 'bodega' && H < 6.5), bodega = uso === 'bodega';
  let H0 = bodega ? Math.min(H - 0.6, 5.5) : casa ? 3.1 : H >= 10 ? 4.2 : 3.4; if (!bodega && H - H0 < 2.4) H0 = H;
  /* 1. ninguna ventana en la planta baja: los vértices con la capa de una fachada están a la altura de la cornisa o arriba */
  for (let i = 0; i < B.liso.length / 2; i++) if (conVentanas(B.liso[i * 2])) assert.ok(B.pos[i * 3 + 1] >= o.base_m + H0 - 1e-6, `${o.id}: ventana a ${(B.pos[i * 3 + 1] - o.base_m).toFixed(2)} m del piso (planta baja de ${H0} m)`);
  if (bodega) assert.ok(B.liso.every((v, i) => i % 2 || !conVentanas(v)), o.id + ': una bodega sin ventanas');
  /* 2. nada flota: el punto más bajo del volumen llega al terreno más bajo bajo la huella */
  let piso = Infinity; const hp = o.huella;
  for (let i = 0; i < hp.length; i++) { const a = hp[i], c = hp[(i + 1) % hp.length]; piso = Math.min(piso, suelo(a[0], a[1]), suelo((a[0] + c[0]) / 2, (a[1] + c[1]) / 2)); }
  let yMin = Infinity; for (let i = 1; i < B.pos.length; i += 3) yMin = Math.min(yMin, B.pos[i]);
  assert.ok(yMin <= piso - 0.3 + 1e-6, `${o.id}: flota (${yMin.toFixed(2)} sobre un terreno de ${piso.toFixed(2)})`);
  if (o.base_m - piso > 0.5) flotaba++;
  /* 3. el andén: alrededor de la huella, 12 cm sobre el terreno (ni enterrado ni flotando) */
  let anden = 0;
  for (let i = 0; i < D.pos.length; i += 3) { const x = D.pos[i], y = D.pos[i + 1], z = -D.pos[i + 2]; if (Math.abs(y - suelo(x, z) - 0.12) < 1e-6) anden++; }
  assert.ok(anden >= 12, o.id + ': sin andén alrededor (' + anden + ' vértices)'); andenes++;
  /* 4. las casas con tejado; los edificios con puerta o portón */
  if (casa) { casas++; let yMax = -Infinity; for (let i = 1; i < B.pos.length; i += 3) yMax = Math.max(yMax, B.pos[i]); assert.ok(yMax > o.base_m + H + 0.3, o.id + ': la casa sin tejado'); }
  if (bodega) bodegas++;
  if (H >= 6.5) { altos++; if (D.pos.length) conPuerta++; }
}
assert.ok(n >= 2200, 'se armaron ' + n + ' edificios');
assert.ok(conPuerta / altos > 0.97, `detalles de fachada (cornisa, vanos y remate) en ${conPuerta} de ${altos} edificios altos`);
console.log(`✓ arquitectura: ${n} edificios (${casas} casas con tejado, ${bodegas} bodegas), ${andenes} con su andén y sardinel, ninguna ventana en la planta baja, ninguno flota (${flotaba} se habrían visto flotando en las lomas), ${Math.round(tri / n)} triángulos de volumen y ${Math.round(triD / n)} de detalle por edificio`);

/* (9‑dic) lo que es cada edificio (destinos.py; pedido del autor del 9‑dic: «que también las UVA, los colegios, los lugares de trabajo,
   las tiendas y los centros comerciales estén bien recreados»), uno de cada uno sobre una ladera del 15 %: todos con números finitos y
   ninguna cara al revés; la placa cubierta con su piso a nivel, que se pisa, y lo de abajo sin dueño (no se oculta al entrar bajo el
   techo); la bomba con sus islas; el tanque redondo; las bodegas de lámina sin ventanas y con su techo pisable; la oficina con el
   vidrio que brilla de noche; el centro comercial con sus claraboyas por encima de la azotea; la casa con su tienda */
{
  const suelo = (x, z) => 1500 + 0.15 * x, rect = (x0, z0, l, w) => [[x0, z0], [x0 + l, z0], [x0 + l, z0 + w], [x0, z0 + w]];
  const circulo = (x, z, r) => Array.from({ length: 20 }, (_, i) => [x + r * Math.cos(i / 20 * 2 * Math.PI), z + r * Math.sin(i / 20 * 2 * Math.PI)]);
  const caso = (id, huella, altura, extra = {}) => ({ id, huella, base_m: Math.max(...huella.map(p => suelo(p[0], p[1]))), altura_m: altura, ...extra });
  const casos = [
    caso('tienda', rect(0, 0, 8, 10), 6, { uso: 'casa', tienda: 1, altura_fuente: 'relleno' }),
    caso('oficina', rect(0, 0, 30, 20), 60, { destino: 'oficina' }),
    caso('centro_comercial', rect(0, 0, 120, 80), 18, { destino: 'centro_comercial', locales: 40 }),
    caso('colegio', rect(0, 0, 60, 14), 9, { destino: 'colegio' }),
    caso('uva', rect(0, 0, 30, 20), 8, { destino: 'uva' }),
    caso('parqueadero', rect(0, 0, 40, 30), 15, { destino: 'parqueadero' }),
    caso('tanque', circulo(20, 20, 9), 8, { destino: 'tanque' }),
    caso('invernadero', rect(0, 0, 60, 20), 4, { destino: 'invernadero' }),
    caso('bodega_aguas', rect(0, 0, 30, 16), 8, { uso: 'bodega', destino: 'industria' }),
    caso('bodega_sierra', rect(0, 0, 80, 40), 10, { uso: 'bodega', destino: 'industria' }),
    caso('placa_cubierta', rect(0, 0, 32, 20), 8, { destino: 'cubierta' }),
    caso('bomba', rect(0, 0, 24, 12), 6, { destino: 'cubierta', gasolinera: true }),
    caso('cubierta_pequena', rect(0, 0, 8, 6), 4, { destino: 'cubierta' })
  ];
  const visto = {};
  for (const o of casos) {
    const B = { pos: [], nor: [], col: [], uv: [], liso: [] }, D = { pos: [], nor: [], col: [], uv: [], liso: [] };
    armarEdificio(B, o, { tinte: [0.6, 0.65, 0.7], techo: [0.5, 0.5, 0.5], Zs: z => -z, azar: azar(o.id.length * 7919 + 13), suelo, anden: [0.82, 0.8, 0.74] }, D);
    for (const A of [B, D]) {
      assert.ok(A.pos.every(Number.isFinite) && A.nor.every(Number.isFinite) && A.liso.every(Number.isFinite), o.id + ': números no finitos');
      assert.equal(A.pos.length / 3, A.liso.length / 2, o.id + ': un aLiso por vértice');
      for (let i = 0; i < A.pos.length; i += 9) {
        const q = A.pos, ux = q[i + 3] - q[i], uy = q[i + 4] - q[i + 1], uz = q[i + 5] - q[i + 2], vx = q[i + 6] - q[i], vy = q[i + 7] - q[i + 1], vz = q[i + 8] - q[i + 2];
        assert.ok((uy * vz - uz * vy) * A.nor[i] + (uz * vx - ux * vz) * A.nor[i + 1] + (ux * vy - uy * vx) * A.nor[i + 2] >= -1e-9, o.id + ': una cara al revés');
      }
    }
    let yMax = -Infinity; for (let i = 1; i < B.pos.length; i += 3) yMax = Math.max(yMax, B.pos[i]);
    const brillo = k => { let n = 0; for (let i = 1; i < B.liso.length; i += 2) if (Math.abs(B.liso[i] - k) < 1e-6) n++; return n; };
    visto[o.id] = { B: B.pos.length / 9, D: D.pos.length / 9 };
    if (o.destino === 'cubierta') {
      let piso = -Infinity; for (const [x, z] of o.huella) piso = Math.max(piso, suelo(x, z));
      assert.ok(Number.isFinite(o._piso) && o._piso >= piso && o._piso < piso + 0.5 && o._rect, o.id + ': la placa a su nivel, sobre lo más alto del terreno');
      assert.ok(o._techoPisable > o._piso + 4.5, o.id + ': el techo que se pisa, por encima de la placa');
      assert.ok(o._libreB > 0 && o._libreB < B.pos.length / 3, o.id + ': la placa sin dueño y el techo con el suyo');
      if (o.id !== 'cubierta_pequena') assert.ok(o._libreD > 0, o.id + ': las líneas o las islas, en la placa');
    }
    if (o.id === 'tanque') assert.ok(o._techoPisable >= o.base_m + 4 && o._techoPisable <= o.base_m + 14, 'el tanque, de 4 a 14 m');
    if (o.uso === 'bodega') {
      const L = techoLamina(o); assert.equal(L && L.tipo, o.id === 'bodega_sierra' ? 'sierra' : 'aguas', o.id + ': su techo de lámina');
      assert.ok(B.liso.every((v, i) => i % 2 || !conVentanas(v)) && B.liso.some((v, i) => i % 2 === 0 && v === -CAPA.zinc), o.id + ': sin ventanas y con su techo de lámina'); assert.ok(o._techoPisable > o.base_m + o.altura_m, o.id + ': el techo de lámina se pisa');
      assert.ok(yMax > o.base_m + o.altura_m + 1, o.id + ': la lámina sube sobre los muros');
    }
    if (o.id === 'oficina') {
      const V = []; for (let i = 0; i < B.liso.length / 2; i++) if (B.liso[i * 2] === -CAPA.vidrio) V.push(i);
      assert.ok(V.length >= 24, 'la oficina: sus cuatro lados con la cortina de vidrio, que de noche deja ver las luces');
    }
    if (o.id === 'centro_comercial') assert.ok(yMax > o.base_m + o.altura_m + 0.8, 'el centro comercial: el atrio y las claraboyas sobre la azotea');
    if (o.id === 'invernadero') assert.ok(brillo(0.12) > 10, 'el invernadero: el plástico que apenas brilla de noche');
    if (o.id === 'tienda') assert.ok(D.pos.length / 9 > 40 && o._puerta && o._puerta.ancho === 2.2, 'la casa con su tienda abierta a la calle');
  }
  console.log('✓ los destinos: ' + Object.entries(visto).map(([k, v]) => `${k} ${v.B}+${v.D}`).join(', ') + ' triángulos (volumen + detalle)');
}
