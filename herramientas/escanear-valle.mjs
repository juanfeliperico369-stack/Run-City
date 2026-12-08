#!/usr/bin/env node
/* Run City · el escaneo del valle entero: los errores de la física y la topografía falsa (7‑dic‑2026, Claude B).
   El autor: «necesito bastante que escaneen todo el mapa para buscar esos errores de las físicas y falsas topografías».
   Lee los sectores del valle sin navegador y mide con las mismas cuentas del juego (juego/src/mundo.js):
   - el relieve: cada celda son dos triángulos, como altura();
   - las vías: rectas desde la altura de su nodo inicial, con su pendiente, como alturasTramo();
   - el suelo de la física: el relieve, o la vía cuando va por encima, como superficie().
   Busca ocho errores:
   1. costura: el borde de dos sectores vecinos no casa, y queda un escalón en la frontera;
   2. pico u hoyo: una celda que se sale de sus cuatro vecinas;
   3. acantilado: entre dos celdas vecinas (10 m), una pendiente de más del 150 %;
   4. escalón en el nodo: la vía llega a su nodo final a otra altura que la del nodo, porque alturasTramo usa la pendiente;
   5. vía flotando: la vía va más de 1 m por encima del relieve, y en su borde hay una caída;
   6. vía enterrada: el relieve tapa la vía más de 0,7 m. El jugador camina por el relieve, no por la vía;
   7. borde con caída: la vía va sobre el suelo, pero a 1 o 2 m de la calzada el suelo baja más de 1,5 m. Es el precipicio
      sin baranda, por donde se va el jugador con cualquier vehículo;
   8. pendiente imposible: una vía de más del 40 %. Las calles más empinadas del mundo rondan el 35 %.
   Los puentes y los túneles (nivel distinto de 0) no cuentan para 5, 6 y 7.
   Escribe mundo/valle/fidelidad/escaneo-fisica-topografia.json con los totales, los sectores con más errores y los peores
   casos de cada tipo, con sus coordenadas, y lo resume en la consola.
   Uso: node herramientas/escanear-valle.mjs [--salida ruta.json] */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { decodificar } from '../comun/sector-formato.js';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(raiz, 'mundo/valle/ciudad');
const iSal = process.argv.indexOf('--salida');
const salida = iSal > 0 ? path.resolve(process.argv[iSal + 1]) : path.join(raiz, 'mundo/valle/fidelidad/escaneo-fisica-topografia.json');
const U = { pico: 6, acantilado: 15, escalon: 0.25, flota: 1, enterrada: 0.7, caida: 1.5, pendiente: 0.4 };   // los umbrales, en metros
const PASO = 2;   // cada cuántos metros se mide a lo largo de una vía

/* 1. leer todo: el relieve de cada sector, los nodos y las vías */
const sectores = new Map(), nodos = new Map(), vias = [];
let T = 250;
for (const f of fs.readdirSync(dir).filter(f => /^V\d+_\d+\.json$/.test(f))) {
  const s = decodificar(JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')));
  T = s.tamano_m || T;
  const r = s.relieve;
  if (r && r.alturas_m) sectores.set(s.id, { id: s.id, o: s.origen, nx: r.nx, nz: r.nz, h: Float64Array.from(r.alturas_m), nombre: s.barrio || s.nombre || '' });
  for (const n of s.nodos) nodos.set(n.id, n);
  for (const t of s.tramos) if (t.red === 'vial' && t.puntos?.length > 1) vias.push({ s: s.id, t });
}
const idEn = (x, z) => 'V' + Math.floor(x / T) + '_' + Math.floor(z / T);
/* la altura del relieve, como MundoOrbe.altura(): null si el sector no existe */
function altura(x, z) {
  const s = sectores.get(idEn(x, z)); if (!s) return null;
  const paso = T / Math.max(1, s.nx - 1), u = (x - s.o[0]) / paso, v = (z - s.o[1]) / paso;
  const i = Math.max(0, Math.min(s.nx - 2, Math.floor(u))), j = Math.max(0, Math.min(s.nz - 2, Math.floor(v)));
  const f = Math.min(1, Math.max(0, u - i)), g = Math.min(1, Math.max(0, v - j));
  const h = s.h, k = j * s.nx + i, ha = h[k], hb = h[k + 1], hc = h[k + s.nx], hd = h[k + s.nx + 1];
  return f + g <= 1 ? ha + (hb - ha) * f + (hc - ha) * g : hd + (hc - hd) * (1 - f) + (hb - hd) * (1 - g);
}

/* lo hallado: los totales, por sector, y los peores casos de cada tipo */
const TIPOS = ['costura', 'pico_u_hoyo', 'acantilado', 'escalon_en_nodo', 'via_flotando', 'via_enterrada', 'borde_con_caida', 'pendiente_imposible'];
const total = Object.fromEntries(TIPOS.map(k => [k, 0])), porSector = new Map(), peores = Object.fromEntries(TIPOS.map(k => [k, []]));
let metrosBordeConCaida = 0;
const r2 = v => Math.round(v * 100) / 100;
function anotar(tipo, sector, x, z, magnitud, extra = {}) {
  total[tipo]++;
  const c = porSector.get(sector) || porSector.set(sector, Object.fromEntries(TIPOS.map(k => [k, 0]))).get(sector); c[tipo]++;
  const L = peores[tipo]; L.push({ magnitud_m: r2(magnitud), sector, x: r2(x), z: r2(z), ...extra });
  if (L.length > 4000) { L.sort((a, b) => b.magnitud_m - a.magnitud_m); L.length = 500; }
}

/* 2. el relieve: costuras, picos u hoyos y acantilados */
for (const s of sectores.values()) {
  const { nx, nz, h } = s, paso = T / Math.max(1, nx - 1), [ox, oz] = s.o;
  const [ci, cj] = s.id.slice(1).split('_').map(Number);
  /* la costura con el vecino de +x (su primera columna) y con el de +z (su primera fila): los dos bordes son la misma línea */
  const ex = sectores.get('V' + (ci + 1) + '_' + cj), ez = sectores.get('V' + ci + '_' + (cj + 1));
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
  const P = t.puntos, h0 = n0.altura_m, pend = t.pendiente || 0, ficha = { tramo: t.id, nombre: t.nombre || '', tipo: t.tipo };
  let L = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
  kmVia += L / 1000;
  if (n1 && L > 0) {
    const d = Math.abs(h0 + pend * L - n1.altura_m);
    if (d > U.escalon) anotar('escalon_en_nodo', sid, n1.posicion[0], n1.posicion[1], d, ficha);
    const real = Math.abs(n1.altura_m - h0) / L;
    if (L >= 20 && real > U.pendiente) anotar('pendiente_imposible', sid, (P[0][0] + P[P.length - 1][0]) / 2, (P[0][1] + P[P.length - 1][1]) / 2, Math.abs(n1.altura_m - h0), { ...ficha, pendiente_pct: Math.round(real * 100), largo_m: Math.round(L) });
  }
  if (t.nivel) continue;   // los puentes y los túneles van por encima o por debajo a propósito
  const media = (t.calzada_m || t.ancho_m || 6) / 2;
  let peorF = null, peorE = null, peorC = null, acc = 0;
  for (let i = 1; i < P.length; i++) {
    const [ax, az] = P[i - 1], [bx, bz] = P[i], l = Math.hypot(bx - ax, bz - az); if (!l) continue;
    const dx = (bx - ax) / l, dz = (bz - az) / l, nx = -dz, nz = dx;
    for (let d = 0; d < l; d += PASO) {
      const x = ax + dx * d, z = az + dz * d, hv = h0 + pend * (acc + d), hr = altura(x, z); if (hr === null) continue;
      medidas++;
      const sobre = hv - hr;
      if (sobre > U.flota && (!peorF || sobre > peorF.m)) peorF = { m: sobre, x, z };
      if (-sobre > U.enterrada && (!peorE || -sobre > peorE.m)) peorE = { m: -sobre, x, z };
      if (Math.abs(sobre) <= U.flota) {
        let caida = 0;
        for (const lado of [1, -1]) for (const extra of [1, 2]) { const hx = altura(x + nx * lado * (media + extra), z + nz * lado * (media + extra)); if (hx !== null) caida = Math.max(caida, hv - hx); }
        const hay = caida > U.caida;
        if (hay) { metrosBordeConCaida += PASO; if (!peorC || caida > peorC.m) peorC = { m: caida, x, z }; }

      }
    }
    acc += l;
  }
  if (peorF) anotar('via_flotando', sid, peorF.x, peorF.z, peorF.m, ficha);
  if (peorE) anotar('via_enterrada', sid, peorE.x, peorE.z, peorE.m, ficha);
  if (peorC) anotar('borde_con_caida', sid, peorC.x, peorC.z, peorC.m, ficha);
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
  total, metros_de_borde_con_caida: metrosBordeConCaida,
  sectores_peores: sectoresPeores, peores
};
fs.mkdirSync(path.dirname(salida), { recursive: true });
fs.writeFileSync(salida, JSON.stringify(informe) + '\n');
console.log(`Escaneo del valle: ${sectores.size} sectores, ${vias.length} vías (${Math.round(kmVia)} km), ${medidas} puntos de vía medidos.`);
for (const k of TIPOS) { const p = peores[k][0]; console.log(`- ${k}: ${total[k]}${p ? ` (el peor: ${p.magnitud_m} m en ${p.sector}, x ${p.x}, z ${p.z}${p.nombre ? ', ' + p.nombre : ''})` : ''}`); }
console.log(`- metros de borde con caída (el precipicio sin baranda): ${Math.round(metrosBordeConCaida / 1000)} km`);
console.log('Los sectores con más errores: ' + sectoresPeores.slice(0, 8).map(s => `${s.sector}${s.barrio ? ' (' + s.barrio + ')' : ''}`).join(', '));
console.log('→ ' + path.relative(raiz, salida));
