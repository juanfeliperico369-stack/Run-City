#!/usr/bin/env node
/* Run City · traer el motor (Motor City 6) desde su casa, el repositorio motorcity.
   El motor vive SOLO en motorcity/motor-v6 (decisión R1 del plan). Aquí llega una copia exportada que nadie edita a mano:
   - copia motorcity/motor-v6/src → motor/src y el Three.js fijo (motorcity/js/vendor/three-0.170.0.module.min.js) → motor/vendor/;
   - escribe motor/VERSION.json con el commit de origen y la huella SHA‑256 de cada archivo;
   - con --comprobar no copia nada: solo verifica que motor/ coincide con su VERSION.json (lo corre la CI; falla si alguien lo editó).
   Uso: node herramientas/traer-motor.mjs [--desde ../motorcity] [--comprobar] */
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), DEST = path.join(RAIZ, 'motor'), VER = path.join(DEST, 'VERSION.json');
const arg = n => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const huella = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const listar = d => fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? listar(path.join(d, e.name)) : [path.join(d, e.name)]) : [];
const rel = f => path.relative(DEST, f).split(path.sep).join('/');

if (process.argv.includes('--comprobar')) {
  if (!fs.existsSync(VER)) { console.log('· motor/ todavía no se ha traído (sin VERSION.json): nada que comprobar'); process.exit(0); }
  const V = JSON.parse(fs.readFileSync(VER, 'utf8')), mal = [];
  const hay = new Set(listar(DEST).map(rel).filter(f => f !== 'VERSION.json'));
  for (const [f, h] of Object.entries(V.archivos)) { if (!hay.has(f)) mal.push('falta ' + f); else if (huella(path.join(DEST, f)) !== h) mal.push('editado a mano: ' + f); hay.delete(f); }
  for (const f of hay) mal.push('sobra (no viene del motor): ' + f);
  console.log(mal.length ? '✗ motor/ no coincide con Motor City ' + V.commit + ':\n  ' + mal.join('\n  ') + '\n  Los cambios del motor se hacen en motorcity/motor-v6 y se traen con: node herramientas/traer-motor.mjs' : '✓ motor/ es la copia exacta de Motor City (' + V.commit + ', ' + Object.keys(V.archivos).length + ' archivos)');
  process.exit(mal.length ? 1 : 0);
}

const MC = path.resolve(RAIZ, arg('--desde') || '../motorcity'), SRC = path.join(MC, 'motor-v6', 'src'), THREE = path.join(MC, 'js', 'vendor', 'three-0.170.0.module.min.js');
if (!fs.existsSync(SRC) || !fs.existsSync(THREE)) { console.error('✗ no encuentro el motor en ' + MC + ' (motor-v6/src y js/vendor/three-0.170.0.module.min.js). Clona motorcity al lado de Run-City o pasa --desde <ruta>.'); process.exit(1); }
let commit = 'desconocido', limpio = true;
try { commit = execFileSync('git', ['-C', MC, 'rev-parse', '--short', 'HEAD']).toString().trim(); limpio = !execFileSync('git', ['-C', MC, 'status', '--porcelain', '--', 'motor-v6/src', 'js/vendor']).toString().trim(); } catch (e) { /* sin git: se anota como desconocido */ }
if (!limpio) console.warn('⚠ motorcity tiene cambios sin guardar en motor-v6/src: súbelos allá antes de traerlos (se anota «+cambios»)');
fs.rmSync(DEST, { recursive: true, force: true }); fs.mkdirSync(path.join(DEST, 'src'), { recursive: true }); fs.mkdirSync(path.join(DEST, 'vendor'), { recursive: true });
for (const f of listar(SRC)) { const d = path.join(DEST, 'src', path.relative(SRC, f)); fs.mkdirSync(path.dirname(d), { recursive: true }); fs.copyFileSync(f, d); }
fs.copyFileSync(THREE, path.join(DEST, 'vendor', 'three.module.min.js'));
/* los módulos del motor importan Three.js con la ruta de motorcity (a cualquier profundidad: src/, src/render/…);
   en la copia apunta a motor/vendor, con la ruta relativa de cada archivo. Si queda alguna sin reubicar, falla. */
const RUTA_THREE = /(['"])(?:\.\.\/)+js\/vendor\/three-0\.170\.0\.module\.min\.js\1/g, sinReubicar = [];
for (const f of listar(path.join(DEST, 'src')).filter(f => f.endsWith('.js'))) {
  let ruta = path.relative(path.dirname(f), path.join(DEST, 'vendor', 'three.module.min.js')).split(path.sep).join('/');
  if (!ruta.startsWith('.')) ruta = './' + ruta;
  const s = fs.readFileSync(f, 'utf8'), t = s.replace(RUTA_THREE, (m, q) => q + ruta + q);
  if (t !== s) fs.writeFileSync(f, t);
  if (t.includes('js/vendor/three-')) sinReubicar.push(rel(f));
}
if (sinReubicar.length) { console.error('✗ quedaron importaciones de Three.js sin reubicar: ' + sinReubicar.join(', ')); process.exit(1); }
const archivos = Object.fromEntries(listar(DEST).filter(f => !f.endsWith('VERSION.json')).map(f => [rel(f), huella(f)]).sort());
fs.writeFileSync(VER, JSON.stringify({ motor: 'Motor City 6 (motor-v6)', commit: commit + (limpio ? '' : '+cambios'), traido: new Date().toISOString(), three: '0.170.0', archivos }, null, 1) + '\n');
console.log('✓ motor traído de motorcity ' + commit + ': ' + Object.keys(archivos).length + ' archivos en motor/ (no se editan aquí)');
