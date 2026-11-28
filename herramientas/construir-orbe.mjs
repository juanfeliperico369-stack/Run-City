#!/usr/bin/env node
/* Run City · herramientas/construir-orbe.mjs — arma la isla de Orbe jugable, para probarla o publicarla (GitHub Pages).
   Un solo camino (lo pidió la tercera revisión central): todo sale de este repositorio, nada se copia a mano.
   - motor/: la copia exportada de Motor City, que antes se comprueba contra su huella (traer-motor.mjs --comprobar);
   - juego/orbe/: la escena;
   - datos/orbe/: los sectores de mundo/orbe con el relieve hidrográfico (mundo/tuberia/preparar-escena-orbe.py), empaquetados
     en RCS1 y JSON (empaquetar.py, que exige relieve y valida las costuras), más la red de ciclorrutas, el ambiente y las
     paletas de los barrios; cada sector debe pesar 200 KB o menos (plan § 13);
   - index.html (lleva a la isla), manifest.webmanifest y sw.js: se instala como app y se juega sin conexión.
   Uso: node herramientas/construir-orbe.mjs [salida]   (por defecto build/orbe; la carpeta se rehace solo si la armó esta herramienta) */
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import os from 'node:os';
import { spawnSync, execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SALIDA = path.resolve(process.argv[2] || path.join(RAIZ, 'build', 'orbe')), MARCA = '.armado-por-construir-orbe';
const PY = process.env.PYTHON || 'python3';
const fallar = m => { console.error('✗ ' + m); process.exit(1); };
const correr = (cmd, args) => { const r = spawnSync(cmd, args, { cwd: RAIZ, encoding: 'utf8' }); if (r.status !== 0) fallar(`${cmd} ${args.join(' ')}\n${r.stdout}${r.stderr}`); return r.stdout; };
const listar = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? listar(path.join(d, e.name)) : [path.join(d, e.name)]);
const copiar = (de, a, deja = () => true) => { if (!fs.existsSync(de)) return; for (const f of listar(de)) { const r = path.relative(de, f); if (!deja(r.split(path.sep).join('/'))) continue; const d = path.join(a, r); fs.mkdirSync(path.dirname(d), { recursive: true }); fs.copyFileSync(f, d); } };

/* 1. la copia del motor tiene que ser exacta */
correr(process.execPath, ['herramientas/traer-motor.mjs', '--comprobar']);
/* 2. la carpeta de salida: nueva, o una que armó esta misma herramienta */
if (fs.existsSync(SALIDA)) {
  if (!fs.existsSync(path.join(SALIDA, MARCA))) fallar(`${SALIDA} ya existe y no la armó esta herramienta: no la borro`);
  fs.rmSync(SALIDA, { recursive: true, force: true });
}
fs.mkdirSync(SALIDA, { recursive: true }); fs.writeFileSync(path.join(SALIDA, MARCA), 'herramientas/construir-orbe.mjs\n');
/* 3. los datos de la isla */
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'orbe-'));
try {
  correr(PY, ['-B', 'mundo/tuberia/preparar-escena-orbe.py', 'mundo/orbe', path.join(tmp, 'escena'), 'docs/orbe/ambiente-v1.json']);
  fs.mkdirSync(path.join(SALIDA, 'datos'), { recursive: true });
  correr(PY, ['-B', 'mundo/tuberia/empaquetar.py', path.join(tmp, 'escena'), path.join(SALIDA, 'datos', 'orbe'), '--exigir-relieve']);
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
const DATOS = path.join(SALIDA, 'datos', 'orbe');
fs.copyFileSync(path.join(RAIZ, 'docs/orbe/ambiente-v1.json'), path.join(DATOS, 'ambiente.json'));
fs.copyFileSync(path.join(RAIZ, 'docs/arte/paletas-run-city.json'), path.join(DATOS, 'paletas.json'));
const indice = JSON.parse(fs.readFileSync(path.join(DATOS, 'indice.json'), 'utf8'));
console.log(correr(PY, ['-B','mundo/tuberia/mobiliario_orbe.py',DATOS,'docs/arte/plaza-rotativa-y-reconciliacion-g3.json',path.join(DATOS,'mobiliario.json')]).trim());
const redCiclo = indice.sectores.map(c => { const s = JSON.parse(fs.readFileSync(path.join(DATOS, c.url), 'utf8')); return { nodos: s.nodos, tramos: s.tramos }; });
fs.writeFileSync(path.join(DATOS, 'red-ciclo.json'), JSON.stringify(redCiclo));
const pesados = indice.sectores.filter(c => fs.statSync(path.join(DATOS, c.url)).size > 200 * 1024).map(c => c.id);
if (pesados.length) fallar('sectores de más de 200 KB: ' + pesados.join(', '));
/* 4. el motor y el juego: la escena de Orbe (juego/orbe) y, si están, la escena de Claude B (juego/ con su src), lo que
   comparten (comun/), el contenido (contenido/) y la Orbe diseñada (mundo/orbe/ciudad). Las pruebas y herramientas no van. */
copiar(path.join(RAIZ, 'motor'), path.join(SALIDA, 'motor'));
copiar(path.join(RAIZ, 'juego'), path.join(SALIDA, 'juego'), r => !/^(pruebas|herramientas)\//.test(r) && !r.endsWith('.gitkeep'));
for (const d of ['comun', 'contenido', path.join('mundo', 'orbe', 'ciudad')]) copiar(path.join(RAIZ, d), path.join(SALIDA, d), r => !r.endsWith('.gitkeep') && !r.endsWith('.md'));
/* 5. la portada, el manifiesto y el trabajador de servicio (sin conexión) */
fs.writeFileSync(path.join(SALIDA, 'index.html'), `<!doctype html><html lang="es-CO"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Run City</title><link rel="icon" href="data:,"><link rel="manifest" href="manifest.webmanifest"><meta name="theme-color" content="#0E6378">
<meta http-equiv="refresh" content="0; url=juego/orbe/"><style>body{margin:0;display:grid;place-items:center;height:100vh;background:#0E6378;color:#FAF8F5;font:600 18px system-ui,sans-serif}a{color:#FFD166}</style></head>
<body><a href="juego/orbe/">Entrar a Orbe</a></body></html>\n`);
fs.writeFileSync(path.join(SALIDA, 'manifest.webmanifest'), JSON.stringify({ name: 'Run City', short_name: 'Run City', lang: 'es-CO', start_url: './juego/orbe/', scope: './', display: 'fullscreen', orientation: 'any', background_color: '#0E6378', theme_color: '#0E6378', icons: [] }, null, 1) + '\n');
/* Inyectar antes de calcular la huella: la versión incluye la página final.
   El algoritmo del empaquetador también participa, para actualizar el SW
   cuando cambie el propio protocolo de caché. */
const pagina = path.join(SALIDA, 'juego', 'orbe', 'index.html');
fs.writeFileSync(pagina, fs.readFileSync(pagina, 'utf8').replace('</body>', `<link rel="manifest" href="../../manifest.webmanifest">
<script>if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('../../sw.js', { scope: '../../' }).catch(() => {}));</script>
</body>`));
const archivos = listar(SALIDA).map(f => path.relative(SALIDA, f).split(path.sep).join('/')).filter(f => f !== MARCA).sort();
const huella = crypto.createHash('sha256');
huella.update(fs.readFileSync(fileURLToPath(import.meta.url)));
for (const f of archivos) huella.update(f).update(fs.readFileSync(path.join(SALIDA, f)));
const version = huella.digest('hex').slice(0, 12);
fs.writeFileSync(path.join(SALIDA, 'sw.js'), `/* Run City · caché completa por versión y alcance. */
const ALCANCE = new URL(self.registration.scope);
const PREFIJO = 'run-city-orbe:' + encodeURIComponent(ALCANCE.href) + ':';
const CACHE = PREFIJO + '${version}';
const ARCHIVOS = ${JSON.stringify(archivos)};
const URLS = new Set(ARCHIVOS.map(f => new URL(f, ALCANCE).href));
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    try { await c.addAll([...URLS].map(url => new Request(url, { cache: 'reload' }))); }
    catch (err) { await caches.delete(CACHE); throw err; }
  })());
});
// No skipWaiting: una versión nueva espera a que cierren las páginas
// controladas por la anterior. No mezclar módulos de dos versiones activas.
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const ks = await caches.keys();
    await Promise.all(ks.filter(k => k.startsWith(PREFIJO) && k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.origin !== ALCANCE.origin || !u.pathname.startsWith(ALCANCE.pathname)) return;
  if (u.pathname.endsWith('/')) u.pathname += 'index.html';
  u.search = ''; u.hash = '';
  if (!URLS.has(u.href)) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(u.href)).then(r => r || fetch(e.request)));
});
`);
let commit = 'desconocido'; try { commit = execFileSync('git', ['-C', RAIZ, 'rev-parse', '--short', 'HEAD']).toString().trim(); } catch { /* sin git */ }
const motor = JSON.parse(fs.readFileSync(path.join(RAIZ, 'motor', 'VERSION.json'), 'utf8')).commit;
fs.writeFileSync(path.join(SALIDA, 'VERSION.txt'), `Run-City=${commit}\nmotorcity=${motor}\narmado=${version}\n`);
const bytes = listar(SALIDA).reduce((s, f) => s + fs.statSync(f).size, 0);
console.log(`✓ Orbe armada en ${path.relative(RAIZ, SALIDA) || SALIDA}: ${archivos.length + 1} archivos, ${(bytes / 1048576).toFixed(2)} MB (motor ${motor}, ${indice.sectores.length} sectores, versión ${version})`);
