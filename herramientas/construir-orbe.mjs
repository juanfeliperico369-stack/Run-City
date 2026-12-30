#!/usr/bin/env node
/* Run City · herramientas/construir-orbe.mjs — arma la isla de Orbe jugable, para probarla o publicarla (GitHub Pages).
   Un solo camino (lo pidió la tercera revisión central): todo sale de este repositorio, nada se copia a mano.
   - motor/: la copia exportada de Motor City, que antes se comprueba contra su huella (traer-motor.mjs --comprobar);
   - juego/orbe/: la escena;
   - datos/orbe/: los sectores de mundo/orbe con el relieve hidrográfico (mundo/tuberia/preparar-escena-orbe.py), empaquetados
     en RCS1 y JSON (empaquetar.py, que exige relieve y valida las costuras), más la red de ciclorrutas, el ambiente y las
     paletas de los barrios; cada sector debe pesar 200 KB o menos (plan § 13);
   - index.html (lleva a la isla), manifest.webmanifest y sw.js: se instala como app y se juega sin conexión.
   - mundo/valle/ciudad/: el Valle de Aburrá (la llegada de la F3, 250 m); se guarda en la caché al usarse, no al instalar.
   Con --publicar arma lo que se publica (la web y el APK): un solo juego, Run City, sin la escena de pruebas del motor
   (juego/orbe/ y datos/orbe/), sin la isla de antes (mundo/orbe/ciudad) y sin vitrinas. Sin la opción arma además la escena
   del motor, para las pruebas de la CI que la usan.
   Uso: node herramientas/construir-orbe.mjs [salida] [--publicar]   (por defecto build/orbe; la carpeta se rehace solo si la armó esta herramienta) */
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
import { spawnSync, execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { normalizarIndice } from '../comun/sector-formato.js';   // el índice compacto del valle (2‑dic)

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const ARGS = process.argv.slice(2), PUBLICAR = ARGS.includes('--publicar'), RUTA = ARGS.find(a => !a.startsWith('--'));
const SALIDA = path.resolve(RUTA || path.join(RAIZ, 'build', 'orbe')), MARCA = '.armado-por-construir-orbe';
const PY = process.env.PYTHON || 'python3';
const fallar = m => { console.error('✗ ' + m); process.exit(1); };
const correr = (cmd, args) => { const r = spawnSync(cmd, args, { cwd: RAIZ, encoding: 'utf8' }); if (r.status !== 0) fallar(`${cmd} ${args.join(' ')}\n${r.stdout}${r.stderr}`); return r.stdout; };
const listar = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? listar(path.join(d, e.name)) : [path.join(d, e.name)]);
/* (13‑dic) la base del mapa grande de un mundo (mundo/tuberia/mapa_base.py: mapa-base.webp y sus teselas de detalle en
   mapa-detalle/), si su índice la nombra: los nombres que se copian, cada imagen con su tope y el total con el suyo */
const baseMapa = (carpeta, ind, topeBase, topeTotal) => {
  const mb = ind.mapa_base, deja = new Set();
  if (!mb) return deja;
  if (mb.imagen !== 'mapa-base.webp') fallar('Base del mapa inesperada en ' + carpeta + ': ' + mb.imagen);
  const pesa = r => { const f = path.join(RAIZ, carpeta, r); if (!fs.existsSync(f)) fallar('Falta ' + path.join(carpeta, r)); return fs.statSync(f).size; };
  let total = pesa(mb.imagen); if (total > topeBase) fallar('La base del mapa de ' + carpeta + ' pesa ' + total + ' bytes (tope ' + topeBase + ')'); deja.add(mb.imagen);
  if (mb.detalle) {
    if (mb.detalle.carpeta !== 'mapa-detalle/') fallar('Carpeta de detalle inesperada en ' + carpeta);
    for (const [i, j] of mb.detalle.teselas) {
      if (!Number.isInteger(i) || !Number.isInteger(j)) fallar('Tesela de detalle inválida en ' + carpeta);
      const r = 'mapa-detalle/' + i + '_' + j + '.webp', b = pesa(r); if (b > 200 * 1024) fallar('Tesela de detalle pesada: ' + r); total += b; deja.add(r);
    }
  }
  if (total > topeTotal) fallar('La base del mapa de ' + carpeta + ' pesa ' + (total / 1048576).toFixed(1) + ' MB en total');
  return deja;
};
const copiar = (de, a, deja = () => true) => { if (!fs.existsSync(de)) return; for (const f of listar(de)) { const r = path.relative(de, f); if (!deja(r.split(path.sep).join('/'))) continue; const d = path.join(a, r); fs.mkdirSync(path.dirname(d), { recursive: true }); fs.copyFileSync(f, d); } };

/* 1. la copia del motor tiene que ser exacta */
correr(process.execPath, ['herramientas/traer-motor.mjs', '--comprobar']);
/* 2. la carpeta de salida: nueva, o una que armó esta misma herramienta */
if (fs.existsSync(SALIDA)) {
  if (!fs.existsSync(path.join(SALIDA, MARCA))) fallar(`${SALIDA} ya existe y no la armó esta herramienta: no la borro`);
  fs.rmSync(SALIDA, { recursive: true, force: true });
}
fs.mkdirSync(SALIDA, { recursive: true }); fs.writeFileSync(path.join(SALIDA, MARCA), 'herramientas/construir-orbe.mjs\n');
/* 3. los datos de la escena del motor (juego/orbe): solo en el armado de pruebas; lo publicado no la lleva */
let indice = { sectores: [] };
if (!PUBLICAR) {
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'orbe-'));
try {
  correr(PY, ['-B', 'mundo/tuberia/preparar-escena-orbe.py', 'mundo/orbe', path.join(tmp, 'escena'), 'docs/orbe/ambiente-v1.json']);
  fs.mkdirSync(path.join(SALIDA, 'datos'), { recursive: true });
  correr(PY, ['-B', 'mundo/tuberia/empaquetar.py', path.join(tmp, 'escena'), path.join(SALIDA, 'datos', 'orbe'), '--exigir-relieve']);
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
const DATOS = path.join(SALIDA, 'datos', 'orbe');
fs.copyFileSync(path.join(RAIZ, 'docs/orbe/ambiente-v1.json'), path.join(DATOS, 'ambiente.json'));
fs.copyFileSync(path.join(RAIZ, 'docs/arte/paletas-run-city.json'), path.join(DATOS, 'paletas.json'));
indice = JSON.parse(fs.readFileSync(path.join(DATOS, 'indice.json'), 'utf8'));
console.log(correr(PY, ['-B','mundo/tuberia/mobiliario_orbe.py',DATOS,'docs/arte/plaza-rotativa-y-reconciliacion-g3.json',path.join(DATOS,'mobiliario.json')]).trim());
const redCiclo = indice.sectores.map(c => { const s = JSON.parse(fs.readFileSync(path.join(DATOS, c.url), 'utf8')); return { nodos: s.nodos, tramos: s.tramos }; });
fs.writeFileSync(path.join(DATOS, 'red-ciclo.json'), JSON.stringify(redCiclo));
/* la silueta lejana (O2‑A3, render/silueta.js del motor): el relieve de todos los sectores cada 40 m, en el índice, para
   ver la isla entera más allá de lo cargado. Las muestras salen tal cual de las rejillas de los sectores (empaquetar.py ya
   validó que sus bordes coinciden); donde no hay sector, mar. Un motor sin silueta ignora el campo. */
{
  const PASO = 40, T = indice.tamano_m, celdas = new Map();
  for (const c of indice.sectores) { const s = JSON.parse(fs.readFileSync(path.join(DATOS, c.url), 'utf8')); celdas.set(s.origen.join(','), s); }
  const xs = [...celdas.values()].map(s => s.origen[0]), zs = [...celdas.values()].map(s => s.origen[1]);
  const x0 = Math.min(...xs), z0 = Math.min(...zs), nx = Math.round((Math.max(...xs) + T - x0) / PASO) + 1, nz = Math.round((Math.max(...zs) + T - z0) / PASO) + 1, alturas_m = [];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = x0 + i * PASO, z = z0 + j * PASO, cx = Math.min(Math.floor((x - x0) / T), Math.round((Math.max(...xs) - x0) / T)), cz = Math.min(Math.floor((z - z0) / T), Math.round((Math.max(...zs) - z0) / T));
    const s = celdas.get([x0 + cx * T, z0 + cz * T].join(','));
    if (!s?.relieve) { alturas_m.push(-5); continue; }
    const r = s.relieve, u = Math.round((x - s.origen[0]) / T * (r.nx - 1)), v = Math.round((z - s.origen[1]) / T * (r.nz - 1));
    alturas_m.push(r.alturas_m[Math.min(r.nz - 1, v) * r.nx + Math.min(r.nx - 1, u)]);
  }
  indice.silueta = { x0, z0, paso: PASO, nx, nz, alturas_m, fuente: 'el relieve de los sectores, cada 40 m (herramientas/construir-orbe.mjs)' };
  fs.writeFileSync(path.join(DATOS, 'indice.json'), JSON.stringify(indice));
}
const pesados = indice.sectores.filter(c => fs.statSync(path.join(DATOS, c.url)).size > 200 * 1024).map(c => c.id);
if (pesados.length) fallar('sectores de más de 200 KB: ' + pesados.join(', '));
}
/* 4. el motor y el juego: la escena de Orbe (juego/orbe) y, si están, la escena de Claude B (juego/ con su src), lo que
   comparten (comun/), el contenido (contenido/) y la Orbe diseñada (mundo/orbe/ciudad). Las pruebas y herramientas no van. */
copiar(path.join(RAIZ, 'motor'), path.join(SALIDA, 'motor'));
copiar(path.join(RAIZ, 'juego'), path.join(SALIDA, 'juego'), r => !/^(pruebas|herramientas)\//.test(r) && !r.endsWith('.gitkeep') && !(PUBLICAR && (/^orbe\//.test(r) || /^vitrina/.test(r) || r.endsWith('.md'))));
for (const d of ['comun', 'contenido', ...(PUBLICAR ? [] : [path.join('mundo', 'orbe', 'ciudad')])]) copiar(path.join(RAIZ, d), path.join(SALIDA, d), r => !r.endsWith('.gitkeep') && !r.endsWith('.md') && !r.endsWith('/original.html'));   /* original.html: el original sin puente, solo para comparar */
/* 4b. Orbe II es el mundo principal del paquete. Sólo los datos reproducibles, sin fuentes ni pruebas.
   El índice histórico se conserva para abrir ?mundo=orbe y recuperar la versión anterior. */
const EXP = path.join('mundo','orbe','expansion-v2','ciudad');
const expandido = JSON.parse(fs.readFileSync(path.join(RAIZ,EXP,'indice.json'),'utf8'));
if (expandido.sectores.length !== 94 || expandido.limites.join(',') !== '0,0,5500,4500') fallar('Índice de Orbe II inesperado');
const esperados = new Set(['indice.json', ...expandido.sectores.map(s => s.url)]);
if (esperados.size !== expandido.sectores.length + 1) fallar('Índice de Orbe II duplicado');
for (const url of esperados) {
  if (!/^[A-Za-z0-9-]+[.]json$/.test(url)) fallar('Ruta de sector inválida: ' + url);
  const f = path.join(RAIZ, EXP, url);
  if (!fs.existsSync(f) || fs.statSync(f).size > 200000) fallar('Sector de Orbe II ausente o pesado: ' + url);
}
const baseOrbe = baseMapa(EXP, expandido, 3 * 1048576, 3 * 1048576);
copiar(path.join(RAIZ, EXP), path.join(SALIDA, EXP), r => esperados.has(r) || baseOrbe.has(r));
/* 4c. el Valle de Aburrá (la llegada de la F3, 250 m): el índice y sus sectores, cada uno de 200 KB o menos */
const VAL = path.join('mundo', 'valle', 'ciudad');
const valle = normalizarIndice(JSON.parse(fs.readFileSync(path.join(RAIZ, VAL, 'indice.json'), 'utf8')));
if (valle.tipo !== 'valle' || !valle.sectores.length || !valle.puertas?.length) fallar('Índice del valle inesperado');
const delValle = new Set(['indice.json', ...valle.sectores.map(s => s.url), ...['rieles.json', 'cables.json', 'buses.json', 'silueta.json', 'semaforos.json'].filter(f => fs.existsSync(path.join(RAIZ, VAL, f))), ...(valle.red_gps ? [valle.red_gps] : [])]);   /* red-gps.json: la red del GPS (2‑dic) */   /* rieles.json: el viaducto y el tranvía (herramientas/rieles-valle.mjs); silueta.json: el valle de lejos de las perspectivas (6‑dic, mundo/tuberia/valle/silueta.py); semaforos.json: los cruces con semáforo del valle (7‑dic, herramientas/semaforos-valle.mjs) */
for (const url of delValle) {
  if (!/^[A-Za-z0-9_-]+[.]json$/.test(url)) fallar('Ruta de sector del valle inválida: ' + url);
  const f = path.join(RAIZ, VAL, url);
  /* 200 KB por sector; el índice (la lista de sectores y los barrios) crece con cada tanda del valle (ruta 2b): hasta 1 MB.
     La silueta (el valle de lejos de las perspectivas, con los colores de su ciudad) es un archivo de todo el valle y se baja una
     sola vez, cuando hace falta (juego/src/valle-lejano.js): pesa 0,4 MB (unos 120 KB comprimida), con tope de 512 KB */
  const tope = url === 'indice.json' ? 1000000 : url === valle.red_gps ? 16000000 : url === 'silueta.json' ? 512 * 1024 : 200000;
  if (!fs.existsSync(f) || fs.statSync(f).size > tope) fallar('Sector del valle ausente o pesado: ' + url);
}
const baseValle = baseMapa(VAL, valle, 2 * 1048576, 8 * 1048576);   /* el mapa grande: la base de 20 m y las teselas de 5 m de la ciudad */
copiar(path.join(RAIZ, VAL), path.join(SALIDA, VAL), r => delValle.has(r) || baseValle.has(r));
console.log('El valle incluido: ' + valle.sectores.length + ' sectores de ' + valle.tamano_m + ' m.');
/* 4c'. lo lejano del valle (A4, 13‑dic: la ciudad desde los cerros, juego/src/lejos.js): una tesela por km² con su .bin y sus dos
   fotos, el mosaico y el índice (herramientas/lejos-valle.mjs). Se baja al subir a un cerro y va a la caché al usarse (BAJO_DEMANDA
   de la PWA). Cada archivo con su tope; el total, dentro del presupuesto del pedido (§ 3.2: unos 20 a 30 MB) */
const LEJ = path.join('mundo', 'valle', 'lejos');
if (fs.existsSync(path.join(RAIZ, LEJ, 'indice.json'))) {
  const lej = JSON.parse(fs.readFileSync(path.join(RAIZ, LEJ, 'indice.json'), 'utf8'));
  if (lej.version !== 1 || !Array.isArray(lej.teselas) || !lej.teselas.length || !/^(webp|jpg)$/.test(lej.formato) || lej.mosaico?.archivo !== 'mosaico.webp') fallar('Índice de lo lejano inesperado');
  const topes = new Map([['indice.json', 200000], ['mosaico.webp', 5000000]]);
  for (const id of lej.teselas) {
    if (!/^[0-9]+_[0-9]+$/.test(id)) fallar('Tesela de lo lejano inválida: ' + id);
    topes.set(`L${id}.bin`, 200 * 1024); topes.set(`L${id}.${lej.formato}`, 160 * 1024); topes.set(`L${id}-p.${lej.formato}`, 60 * 1024);
  }
  let pesoLejos = 0;
  for (const [f, tope] of topes) { const r = path.join(RAIZ, LEJ, f); if (!fs.existsSync(r) || fs.statSync(r).size > tope) fallar('Archivo de lo lejano ausente o pesado: ' + f); pesoLejos += fs.statSync(r).size; }
  if (pesoLejos > 32 * 1048576) fallar('Lo lejano pesa ' + (pesoLejos / 1048576).toFixed(1) + ' MB (el tope es 32)');
  copiar(path.join(RAIZ, LEJ), path.join(SALIDA, LEJ), r => topes.has(r));
  console.log('Lo lejano incluido: ' + lej.teselas.length + ' teselas de 1 km y el mosaico, ' + (pesoLejos / 1048576).toFixed(1) + ' MB.');
}
/* 4d. Guatapé y la Piedra del Peñol (F4 · R13): el embalse navegable, los zócalos y el monolito, cada sector de 200 KB o menos */
const GUA = path.join('mundo', 'guatape', 'ciudad');
const guatape = normalizarIndice(JSON.parse(fs.readFileSync(path.join(RAIZ, GUA, 'indice.json'), 'utf8')));
if (guatape.tipo !== 'embalse' || !guatape.sectores.length || !guatape.puertas?.length) fallar('Índice de Guatapé inesperado');
const deGuatape = new Set(['indice.json', ...guatape.sectores.map(s => s.url), ...(guatape.red_gps ? [guatape.red_gps] : [])]);
for (const url of deGuatape) {
  if (!/^[A-Za-z0-9_-]+[.]json$/.test(url)) fallar('Ruta de sector de Guatapé inválida: ' + url);
  const f = path.join(RAIZ, GUA, url);
  if (!fs.existsSync(f) || fs.statSync(f).size > (url === 'indice.json' ? 500000 : url === guatape.red_gps ? 2000000 : 200000)) fallar('Sector de Guatapé ausente o pesado: ' + url);
}
const baseGuatape = baseMapa(GUA, guatape, 2 * 1048576, 2 * 1048576);
copiar(path.join(RAIZ, GUA), path.join(SALIDA, GUA), r => deGuatape.has(r) || baseGuatape.has(r));
console.log('Guatapé incluido: ' + guatape.sectores.length + ' sectores de ' + guatape.tamano_m + ' m.');
const principalHtml = path.join(SALIDA,'juego','index.html');
fs.writeFileSync(principalHtml,fs.readFileSync(principalHtml,'utf8').replace('</head>','<meta name="run-city-mundo" content="orbe-ii">\n</head>'));
console.log('Orbe II incluida: '+expandido.sectores.length+' sectores en el mundo principal.');
/* 5. la portada: entra directo al juego (juego/, la escena de Claude B con la portada de EMSAY, el prólogo, la racha y la
   carrera; pedido del autor del 28-nov: «ver cómo va realmente el juego»). La escena del motor (juego/orbe/) se abre desde
   la portada del juego y sus pruebas van a su dirección. Abajo, la versión armada, por si la redirección tarda. */
let commit = 'desconocido'; try { commit = execFileSync('git', ['-C', RAIZ, 'rev-parse', '--short', 'HEAD']).toString().trim(); } catch { /* sin git */ }
const motor = JSON.parse(fs.readFileSync(path.join(RAIZ, 'motor', 'VERSION.json'), 'utf8')).commit;
/* la versión de Run City (VERSION.json); el APK la lleva en su versionName, que debe coincidir */
const RC = JSON.parse(fs.readFileSync(path.join(RAIZ, 'VERSION.json'), 'utf8'));
const gradle = fs.readFileSync(path.join(RAIZ, 'herramientas', 'android', 'android', 'app', 'build.gradle'), 'utf8');
if (!gradle.includes(`versionName "${RC.version}"`)) fallar(`la versión del APK (build.gradle) no es la de VERSION.json (${RC.version})`);
fs.writeFileSync(principalHtml,fs.readFileSync(principalHtml,'utf8').replace('</head>', '<meta name="run-city-build" content="'+commit+'">\n<meta name="run-city-version" content="'+RC.version+'">\n</head>'));
fs.writeFileSync(path.join(SALIDA, 'index.html'), `<!doctype html><html lang="es-CO"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Run City</title><link rel="icon" href="data:,"><link rel="manifest" href="manifest.webmanifest"><meta name="theme-color" content="#0E6378">
<script>location.replace('juego/'+location.search+location.hash)</script><noscript><meta http-equiv="refresh" content="0; url=juego/"></noscript><style>body{margin:0;display:grid;place-items:center;align-content:center;gap:12px;height:100vh;background:#0E6378;color:#FAF8F5;font:600 18px system-ui,sans-serif}a{color:#FFD166}small{color:#a9d3dc;font-weight:500;font-size:13px}</style></head>
<body><a href="juego/">Entrar a Run City</a><small>Run City ${RC.version} · ${RC.nombre} · ${commit}</small></body></html>\n`);
/* (25‑dic) cómo se paga cada armado (juego/src/negocio/plan.js): web por defecto; RUN_CITY_NEGOCIO=movil (el APK), descarga (el
   escritorio gratis) o completa (Steam, Epic, Microsoft Store). Sin --publicar no lleva la meta: es el taller, todo abierto. */
const NEGOCIO = process.env.RUN_CITY_NEGOCIO || 'web';
if (!['web', 'movil', 'descarga', 'completa'].includes(NEGOCIO)) fallar('RUN_CITY_NEGOCIO desconocido: ' + NEGOCIO);
if (PUBLICAR) {
  let h = fs.readFileSync(principalHtml, 'utf8').replace('</head>', '<meta name="run-city-negocio" content="' + NEGOCIO + '">\n</head>');
  /* los anuncios H5 de Google, solo en la web y solo cuando negocio.json traiga el identificador del autor (ca-pub-…) */
  const pub = JSON.parse(fs.readFileSync(path.join(RAIZ, 'contenido/run-city/negocio.json'), 'utf8')).anuncios?.adsense_cliente;
  if (NEGOCIO === 'web' && pub) {
    if (!/^ca-pub-\d{10,20}$/.test(pub)) fallar('adsense_cliente no es un ca-pub: ' + pub);
    const G = 'https://*.googlesyndication.com https://*.doubleclick.net https://*.google.com https://*.gstatic.com https://*.adtrafficquality.google';
    h = h.replace(/(<meta http-equiv="Content-Security-Policy" content=")([^"]+)"/, (_, a, c) => a + c.replace(/(script-src|connect-src|img-src|frame-src|style-src)([^;]*)/g, (m, d, v) => d + v + ' ' + G + (d === 'style-src' ? " 'unsafe-inline'" : '')) + (/frame-src/.test(c) ? '' : '; frame-src ' + G) + '"')
      .replace('</head>', `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${pub}" data-ad-frequency-hint="45s"></script><script src="anuncios-h5.js"></script>\n</head>`);
    fs.writeFileSync(path.join(SALIDA, 'juego', 'anuncios-h5.js'), "window.adsbygoogle=window.adsbygoogle||[];window.adBreak=window.adConfig=function(o){window.adsbygoogle.push(o)};adConfig({preloadAdBreaks:'on',sound:'on'});\n");
  }
  fs.writeFileSync(principalHtml, h);
  /* la Página Oficial (sitio/), solo en la web: ./oficial/ */
  if (NEGOCIO === 'web') copiar(path.join(RAIZ, 'sitio'), path.join(SALIDA, 'oficial'));
}
/* la política de privacidad (F7 § 2.4), en la raíz: es el enlace que va en la ficha de Google Play */
fs.copyFileSync(path.join(RAIZ, 'privacidad.html'), path.join(SALIDA, 'privacidad.html'));
/* 6. la instalación y el juego sin conexión (herramientas/pwa, de Codex): la página registra el trabajador de servicio
   (pwa-iniciar.js) antes de calcular la versión, porque la escena también va en la caché; preparar.py escribe el
   manifiesto con sus íconos, la lista exacta de archivos y sw.js, con su versión. */
for (const [pagina, raiz] of [[path.join(SALIDA, 'juego', 'orbe', 'index.html'), '../../'], [path.join(SALIDA, 'juego', 'index.html'), '../']]) {
  if (!fs.existsSync(pagina)) continue;   // la escena del prólogo (juego/index.html), solo si está
  fs.writeFileSync(pagina, fs.readFileSync(pagina, 'utf8').replace('</body>', `<link rel="manifest" href="${raiz}manifest.webmanifest"><script src="${raiz}pwa-iniciar.js"></script></body>`));
}
/* (15‑dic) la segunda versión, Run City Directo (juego/src/variante.js y docs/SEGUNDA-VERSION.md): la misma página con su meta, su
   título y su manifiesto. Comparte el juego, los mundos y la caché sin conexión, y guarda aparte. Su enlace: directo/ */
{
  let h = fs.readFileSync(principalHtml, 'utf8');
  if (!h.includes('<title>Run City · Orbe</title>') || !h.includes('href="../manifest.webmanifest"')) fallar('juego/index.html cambió: no se puede armar juego/directo.html');
  h = h.replace('<title>Run City · Orbe</title>', '<title>Run City Directo</title>').replace('</head>', '<meta name="run-city-variante" content="directo">\n</head>')
    .replace('href="../manifest.webmanifest"', 'href="../manifest-directo.webmanifest"');
  fs.writeFileSync(path.join(SALIDA, 'juego', 'directo.html'), h);
  fs.mkdirSync(path.join(SALIDA, 'directo'), { recursive: true });
  fs.writeFileSync(path.join(SALIDA, 'directo', 'index.html'), `<!doctype html><html lang="es-CO"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Run City Directo</title><link rel="icon" href="data:,"><meta name="theme-color" content="#0E6378">
<script>location.replace('../juego/directo.html'+location.search+location.hash)</script><noscript><meta http-equiv="refresh" content="0; url=../juego/directo.html"></noscript><style>body{margin:0;display:grid;place-items:center;align-content:center;gap:12px;height:100vh;background:#0E6378;color:#FAF8F5;font:600 18px system-ui,sans-serif}a{color:#FFD166}small{color:#a9d3dc;font-weight:500}</style></head>
<body><a href="../juego/directo.html">Entrar a Run City Directo</a><small>La segunda versión de Run City ${RC.version}: el valle de una</small></body></html>\n`);
}
/* (16‑dic) lo publicado va limpio: sin comentarios ni notas de trabajo en el JavaScript, el CSS, el HTML y el SVG
   (herramientas/limpiar-codigo.mjs comprueba que cada archivo limpio se siga analizando igual). La fuente las conserva. */
const LIMPIAR = [process.execPath, ['--no-warnings', '--experimental-vm-modules', 'herramientas/limpiar-codigo.mjs', SALIDA]];
if (PUBLICAR) process.stdout.write(correr(...LIMPIAR));
const salidaPwa = correr(PY, ['-B', 'herramientas/pwa/preparar.py', SALIDA]);
if (PUBLICAR) process.stdout.write(correr(LIMPIAR[0], [...LIMPIAR[1], 'sw.js', 'pwa-iniciar.js']));
{
  const man = JSON.parse(fs.readFileSync(path.join(SALIDA, 'manifest.webmanifest'), 'utf8'));
  fs.writeFileSync(path.join(SALIDA, 'manifest-directo.webmanifest'), JSON.stringify({ ...man, name: 'Run City Directo', short_name: 'RC Directo', id: './juego/directo.html', start_url: './juego/directo.html' }) + '\n');
}
const version = salidaPwa.match(/versión ([a-f0-9]+)/)?.[1] || 'desconocida';
fs.writeFileSync(path.join(SALIDA, 'VERSION.txt'), `Run City ${RC.version} (${RC.nombre})\nRun-City=${commit}\nmotorcity=${motor}\narmado=${version}\n`);
const archivos = listar(SALIDA).filter(f => path.basename(f) !== MARCA), bytes = archivos.reduce((s, f) => s + fs.statSync(f).size, 0);
console.log(`✓ Run City armado${PUBLICAR ? ' para publicar' : ''} en ${path.relative(RAIZ, SALIDA) || SALIDA}: ${archivos.length} archivos, ${(bytes / 1048576).toFixed(2)} MB (motor ${motor}, Orbe II ${expandido.sectores.length} sectores, el valle ${valle.sectores.length}${PUBLICAR ? '' : ', escena del motor ' + indice.sectores.length}, versión ${version})`);
