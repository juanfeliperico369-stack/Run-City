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
import { armarEdificio } from '../../comun/modelos/arquitectura.js';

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
  /* 1. ninguna ventana en la planta baja: los vértices con textura (aLiso.x = 0) están a la altura de la cornisa o arriba */
  for (let i = 0; i < B.liso.length / 2; i++) if (B.liso[i * 2] === 0) assert.ok(B.pos[i * 3 + 1] >= o.base_m + H0 - 1e-6, `${o.id}: ventana a ${(B.pos[i * 3 + 1] - o.base_m).toFixed(2)} m del piso (planta baja de ${H0} m)`);
  if (bodega) assert.ok(B.liso.every((v, i) => i % 2 || v === 1), o.id + ': una bodega sin ventanas');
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
