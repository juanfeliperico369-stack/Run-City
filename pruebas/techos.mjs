#!/usr/bin/env node
/* Run City · los techos de huella real (F3). comun/modelos/arquitectura.js arma la azotea y el tejado de cada edificio con
   orejas(): el rectángulo de Orbe como siempre y las huellas reales del valle (de 3 a decenas de esquinas) trianguladas por
   recorte de orejas. Revisa que cada techo tenga n − 2 triángulos y cubra su huella entera, sin huecos ni encimas:
   - en figuras difíciles: triángulo, L en los dos sentidos, U, estrella y lados en línea;
   - en todas las huellas no rectangulares del valle craqueado (mundo/valle/ciudad), si está.
   Uso: node pruebas/techos.mjs */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { orejas } from '../comun/modelos/arquitectura.js';
import { decodificar } from '../comun/sector-formato.js';   // el valle en formato 2 (2‑dic)

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const areaTris = (pts, tris) => tris.reduce((s, [a, b, c]) => s + Math.abs((pts[b][0] - pts[a][0]) * (pts[c][1] - pts[a][1]) - (pts[b][1] - pts[a][1]) * (pts[c][0] - pts[a][0])) / 2, 0);
const area = pts => { let a = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; } return Math.abs(a / 2); };
const cubre = pts => { const t = orejas(pts); return t.length === pts.length - 2 && Math.abs(areaTris(pts, t) - area(pts)) <= 0.01 * area(pts) + 0.05; };
const FIGURAS = {
  triangulo: [[0, 0], [4, 0], [0, 3]],
  L: [[0, 0], [10, 0], [10, 4], [4, 4], [4, 10], [0, 10]],
  L_al_reves: [[0, 0], [0, 10], [4, 10], [4, 4], [10, 4], [10, 0]],
  U: [[0, 0], [9, 0], [9, 9], [6, 9], [6, 3], [3, 3], [3, 9], [0, 9]],
  estrella: [...Array(10)].map((_, i) => [Math.cos(i * Math.PI / 5) * (i % 2 ? 2 : 5), Math.sin(i * Math.PI / 5) * (i % 2 ? 2 : 5)]),
  lados_en_linea: [[0, 0], [5, 0], [10, 0], [10, 10], [0, 10]],
  esquinas_casi_en_linea: [[15946.23, 25489.56], [15951, 25489.56], [15950.99, 25504.73], [15948, 25506.96], [15943.39, 25503.33], [15943.41, 25500.2], [15941.24, 25500.19], [15941.24, 25497.1], [15943.41, 25497.11], [15943.41, 25493.1]]
};
for (const [nombre, pts] of Object.entries(FIGURAS)) assert.ok(cubre(pts), 'el techo no cubre la figura: ' + nombre);
const carpeta = path.join(RAIZ, 'mundo', 'valle', 'ciudad');
let reales = 0;
if (fs.existsSync(carpeta)) for (const f of fs.readdirSync(carpeta).filter(f => /^V\d+_\d+\.json$/.test(f)))
  for (const o of decodificar(JSON.parse(fs.readFileSync(path.join(carpeta, f), 'utf8'))).objetos) {
    if (o.huella.length === 4) continue;
    reales++; assert.ok(cubre(o.huella), `el techo de ${o.id} (${f}) no cubre su huella`);
  }
console.log(`✓ los techos: ${Object.keys(FIGURAS).length} figuras difíciles y ${reales} huellas reales del valle, cada una cubierta entera sin huecos ni encimas`);
