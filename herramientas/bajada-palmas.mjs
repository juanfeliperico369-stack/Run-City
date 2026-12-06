#!/usr/bin/env node
/* Run City · la Bajada de Las Palmas de EnCicla 3D (6‑dic, noche): el camino de la contrarreloj, calculado una sola vez.
   - El camino lo da el GPS del juego (juego/src/gps-red.js) sobre la red de calles del valle (mundo/valle/ciudad/red-gps.json):
     del Alto de Las Palmas (la puerta alto_palmas del índice) al Mirador de Las Palmas, y de ahí al Parque El Poblado.
     Así no hay que calcularlo en el celular, y la prueba siempre ve la misma bajada.
   - La altura de cada punto sale del relieve de los sectores (la misma superficie que pisa el jugador, mundo.js), para que los
     aros de los puntos de control queden en el suelo antes de que su sector cargue.
   - Se parte en cuatro tramos de unos 3 km, que son las contrarrelojes (de 2 a 4 minutos cada una).
   Escribe contenido/encicla/bajada-palmas.json.
   Uso: node herramientas/bajada-palmas.mjs [--comprobar]   (con --comprobar no escribe: falla si el archivo no está al día) */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { RedGPS } from '../juego/src/gps-red.js';
import { decodificar, normalizarIndice } from '../comun/sector-formato.js';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const MUNDO = join(RAIZ, 'mundo/valle/ciudad/'), SALIDA = join(RAIZ, 'contenido/encicla/bajada-palmas.json');
const leer = f => JSON.parse(readFileSync(f, 'utf8'));
const indice = normalizarIndice(leer(MUNDO + 'indice.json'));
const ALTO = (indice.puertas || []).find(p => p.id === 'alto_palmas')?.posicion || [17882.97, 15360.33];
const MIRADOR = [16865, 19365.4];     // el Mirador de Las Palmas de los Miradores (juego/src/modos/perspectivas.js)
const POBLADO = [14264, 21528];       // el Parque El Poblado
/* los cortes de los tramos, en metros desde el Alto (el segundo es el Mirador; los otros, a la mitad de cada parte) */
const TRAMOS = [
  { id: 'alto', nombre: 'La niebla del Alto', llegada: 'la mitad de la bajada alta' },
  { id: 'mirador', nombre: 'Al Mirador', llegada: 'el Mirador de Las Palmas' },
  { id: 'curvas', nombre: 'Las últimas curvas', llegada: 'la mitad de la bajada baja' },
  { id: 'poblado', nombre: 'La llegada a El Poblado', llegada: 'el Parque El Poblado' }
];

/* 1) la red del GPS, igual que la arma gps.js con red-gps.json */
const d = leer(MUNDO + 'red-gps.json');
const pts = (v, i) => { const o = [[v[i], v[i + 1]]]; for (let k = i + 2; k < v.length; k += 2) o.push([o[o.length - 1][0] + v[k], o[o.length - 1][1] + v[k + 1]]); return o; };
const red = new RedGPS([{ hitos: [], tramos: (d.vias || []).map((v, i) => ({ id: 'g' + i, desde: 'n' + v[0], hasta: 'n' + v[1], nivel: v[2], ancho_m: v[3], tipo: d.tipos[v[4]], red: 'vial', puntos: pts(v, 5) })) }]);
const a = red.ruta(ALTO, MIRADOR), b = a && red.ruta(a.puntos[a.puntos.length - 1], POBLADO);
if (!a || !b) throw Error('El GPS no encontró la bajada (¿cambió red-gps.json?)');
const camino = [...a.puntos];
for (const p of b.puntos) { const u = camino[camino.length - 1]; if (Math.hypot(p[0] - u[0], p[1] - u[1]) > 0.5) camino.push(p); }

/* 2) puntos cada 10 m como mucho (los aros se ponen sobre el camino), con su distancia acumulada */
const fino = [camino[0]];
for (let i = 1; i < camino.length; i++) {
  const p = camino[i - 1], q = camino[i], L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.ceil(L / 10);
  for (let k = 1; k <= n; k++) fino.push([p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n]);
}

/* 3) la altura del relieve en cada punto (mundo.js: dos triángulos por celda) */
const T = indice.tamano_m, cache = new Map();
const sector = (x, z) => {
  const id = 'V' + Math.floor(x / T) + '_' + Math.floor(z / T);
  if (!cache.has(id)) { const f = MUNDO + id + '.json'; cache.set(id, existsSync(f) ? decodificar(leer(f)) : null); }
  return cache.get(id);
};
const altura = (x, z) => {
  const s = sector(x, z); if (!s?.relieve) return null;
  const r = s.relieve, paso = (s.tamano_m || T) / Math.max(1, r.nx - 1), u = (x - s.origen[0]) / paso, v = (z - s.origen[1]) / paso;
  const i = Math.max(0, Math.min(r.nx - 2, Math.floor(u))), j = Math.max(0, Math.min(r.nz - 2, Math.floor(v))), f = Math.min(1, Math.max(0, u - i)), g = Math.min(1, Math.max(0, v - j));
  const h = r.alturas_m, k = j * r.nx + i, ha = h[k], hb = h[k + 1], hc = h[k + r.nx], hd = h[k + r.nx + 1];
  return f + g <= 1 ? ha + (hb - ha) * f + (hc - ha) * g : hd + (hc - hd) * (1 - f) + (hb - hd) * (1 - g);
};

/* 4) el resultado: [x, z, y, metros] por punto, y los tramos en metros */
let acum = 0;
const puntos = fino.map((p, i) => {
  if (i) acum += Math.hypot(p[0] - fino[i - 1][0], p[1] - fino[i - 1][1]);
  const y = altura(p[0], p[1]);
  return [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10, y == null ? null : Math.round(y * 10) / 10, Math.round(acum)];
});
const total = acum, mirador_m = Math.round(a.metros);
const cortes = [0, Math.round(mirador_m / 2), mirador_m, Math.round((mirador_m + total) / 2), Math.round(total)];
const tramos = TRAMOS.map((t, i) => {
  const desde = cortes[i], hasta = cortes[i + 1];
  const y0 = puntos.find(p => p[3] >= desde)?.[2], y1 = [...puntos].reverse().find(p => p[3] <= hasta)?.[2];
  return { ...t, desde_m: desde, hasta_m: hasta, metros: hasta - desde, baja_m: y0 != null && y1 != null ? Math.round(y0 - y1) : null };
});
const sinAltura = puntos.filter(p => p[2] == null).length;
const salida = {
  version: 1,
  fuente: 'herramientas/bajada-palmas.mjs: el GPS del juego (juego/src/gps-red.js) sobre mundo/valle/ciudad/red-gps.json, y la altura del relieve de los sectores',
  nota: 'La Bajada de Las Palmas de EnCicla 3D (juego/src/modos/encicla-arcade.js). Cada punto es [x, z, altura_m, metros desde el Alto]; z al norte.',
  metros: Math.round(total),
  tramos,
  puntos
};
const texto = JSON.stringify(salida).replace(/\],\[/g, '],\n[') + '\n';
if (process.argv.includes('--comprobar')) {
  const viejo = existsSync(SALIDA) ? readFileSync(SALIDA, 'utf8') : '';
  if (viejo !== texto) { console.error('contenido/encicla/bajada-palmas.json no está al día: corre node herramientas/bajada-palmas.mjs'); process.exit(1); }
  console.log('bajada-palmas.json al día');
} else {
  writeFileSync(SALIDA, texto);
  console.log(`bajada-palmas.json: ${Math.round(total)} m, ${puntos.length} puntos (${sinAltura} sin altura)`);
  for (const t of tramos) console.log(`  ${t.id}: ${t.nombre} · ${t.metros} m · baja ${t.baja_m} m → ${t.llegada}`);
}
