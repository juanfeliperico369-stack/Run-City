#!/usr/bin/env node
/* Run City · los rieles del Transporte Público en el valle: el eje de las líneas A y B (en viaducto) y del tranvía de Ayacucho (T),
   traídos de El Metro (MetroZero/src/data/rieles.js, generado por su tools/rieles_datos.mjs desde OpenStreetMap: el punto medio
   entre los dos rieles, suavizado; © colaboradores de OpenStreetMap, ODbL). Pedido del autor del 1‑dic: «nada de los lugares
   reconocibles son realmente reconocibles»; las estaciones elevadas ya estaban, pero sin el viaducto que las une.
   El mapa de El Metro y el valle de Run City usan la misma escala (110 660,99 m por grado de longitud y 110 574 m por grado de
   latitud) y el mismo origen de longitud (−75,7): x es igual; El Metro mide y hacia el sur desde la latitud 6,46 y el valle
   mide z hacia el norte desde 6,015, así que z = (6,46 − 6,015) · 110 574 − y = 49 205,43 − y.
   Se recorta a los límites del índice del valle (con 300 m de margen) y no se edita a mano: se regenera con este comando.
   Uso: node herramientas/rieles-valle.mjs [--desde ../MetroZero] */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = n => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const METRO = path.resolve(RAIZ, arg('--desde') || '../MetroZero');
const fuente = path.join(METRO, 'src', 'data', 'rieles.js'), valle = path.join(METRO, 'src', 'data', 'valle.js');
if (!fs.existsSync(fuente) || !fs.existsSync(valle)) { console.error('✗ no encuentro MetroZero en ' + METRO + ' (src/data/rieles.js y valle.js). Clónalo al lado de Run-City o pasa --desde <ruta>.'); process.exit(1); }
const RIELES = JSON.parse(fs.readFileSync(fuente, 'utf8').match(/const RIELES = (\{.*?\});/s)[1]);
const VM = JSON.parse(fs.readFileSync(valle, 'utf8').match(/const VALLE_META = (\{.*?\});\n/s)[1]);
const ind = JSON.parse(fs.readFileSync(path.join(RAIZ, 'mundo/valle/ciudad/indice.json'), 'utf8'));
/* la misma proyección: se comprueba en vez de suponerla */
const kxV = ind.marco.escala_m_por_grado[0], kzV = ind.marco.escala_m_por_grado[1], kxM = VM.kx * VM.tile, kyM = VM.ky * VM.tile;
if (Math.abs(kxV - kxM) > 0.05 || Math.abs(kzV - kyM) > 0.05 || Math.abs(ind.marco.origen[0] - VM.lon0) > 1e-9) { console.error('✗ las proyecciones de El Metro y del valle ya no coinciden; revisa la conversión'); process.exit(1); }
const Z0 = (VM.latN - ind.marco.origen[1]) * kzV;
const [x0, z0, x1, z1] = ind.limites, M = 300;
const dentro = (x, z) => x >= x0 - M && x <= x1 + M && z >= z0 - M && z <= z1 + M;
const lineas = {};
for (const [id, plano] of Object.entries(RIELES)) {
  const pts = []; for (let i = 0; i < plano.length; i += 2) pts.push([Math.round(plano[i] * 10) / 10, Math.round((Z0 - plano[i + 1]) * 10) / 10]);
  /* los tramos continuos que tocan el valle (un punto de afuera a cada lado, para que el viaducto no se corte en el borde) */
  const tramos = []; let actual = null;
  for (let i = 0; i < pts.length; i++) {
    const cerca = dentro(...pts[i]) || (i > 0 && dentro(...pts[i - 1])) || (i < pts.length - 1 && dentro(...pts[i + 1]));
    if (cerca) { if (!actual) tramos.push(actual = []); actual.push(pts[i]); } else actual = null;
  }
  const utiles = tramos.filter(t => t.length > 1);
  if (utiles.length) lineas[id] = utiles;
}
/* el color de cada línea (2‑dic: el mapa del GPS dibuja el Transporte Público), de la red de El Metro (src/data/red.js) */
const colores = {}; try { const RED = JSON.parse(fs.readFileSync(path.join(METRO, 'src', 'data', 'red.js'), 'utf8').match(/const RED = (\{[\s\S]*\});?\s*$/)[1]); for (const l of RED.lines) if (lineas[l.id] && /^#[0-9A-Fa-f]{6}$/.test(l.color)) colores[l.id] = l.color; } catch { /* sin red.js, el mapa usa un gris */ }
const salida = { version: 1, fuente: 'MetroZero/src/data/rieles.js (OpenStreetMap, ODbL; eje entre los dos rieles)', conversion: 'x = x_ElMetro; z = ' + Z0.toFixed(2) + ' − y_ElMetro', colores, elevadas: ['A', 'B'], a_nivel: ['T'], lineas };
const destino = path.join(RAIZ, 'mundo/valle/ciudad/rieles.json');
fs.writeFileSync(destino, JSON.stringify(salida) + '\n');
const metros = t => t.reduce((s, p, i) => i ? s + Math.hypot(p[0] - t[i - 1][0], p[1] - t[i - 1][1]) : 0, 0);
console.log('✓ rieles del valle: ' + Object.entries(lineas).map(([id, ts]) => id + ' ' + (ts.reduce((s, t) => s + metros(t), 0) / 1000).toFixed(2) + ' km').join(', ') + ' → ' + path.relative(RAIZ, destino));
