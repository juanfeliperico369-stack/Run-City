#!/usr/bin/env node
/* Run City · lo que se publica (la web y el APK) es un solo juego (pedido del autor, 29‑nov: «solo un juego, Run City, nada de
   borradores, sujetos de prueba ni varias opciones de lo mismo»). Juega el paquete de `construir-orbe.mjs --publicar` en
   Chromium móvil (412 × 860, táctil), con toques reales y esperando por estado:
   1. la portada abre Run City y «Jugar» abre la bajada por Las Palmas en una partida nueva, sin errores;
   2. no va la escena de pruebas del motor (juego/orbe/), ni la isla de antes, ni vitrinas, ni botones de diagnóstico en la
      portada; «?mundo=orbe» es la misma isla del paquete;
   3. el Valle de Aburrá carga desde el mismo paquete (la llegada, en el Alto de Las Palmas), con su barrio y sin errores;
   4. la versión de Run City va en la página;
   5. (15‑dic) la segunda versión, Run City Directo, va aparte (directo/): empieza en el valle, en bici, y guarda aparte.
   Uso: node herramientas/construir-orbe.mjs build/publicar --publicar && node pruebas/publicado.mjs build/publicar */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const carpeta = path.resolve(process.argv[2] || path.join(RAIZ, 'build', 'publicar'));
assert.ok(fs.existsSync(path.join(carpeta, 'juego', 'index.html')), 'no hay paquete en ' + carpeta);
/* (16‑dic) lo publicado va limpio: sin comentarios (limpiar-codigo.mjs deja cada archivo en su punto fijo) y sin nombres de
   herramientas en ningún texto, dato ni código que reciba el jugador */
{
  const { limpiarJs, limpiarCss } = await import('../herramientas/limpiar-codigo.mjs');
  const todos = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? todos(path.join(d, e.name)) : [path.join(d, e.name)]);
  const textos = todos(carpeta).filter(f => /\.(m?js|css|html|svg|json|webmanifest|txt)$/.test(f) && !f.includes(path.sep + 'mundo' + path.sep));
  const nombres = /Claude|Gemini|Antigravity|Codex|ChatGPT|OpenAI|Anthropic|\bEón\b|\bGPT-?\d/;
  const conNombres = textos.filter(f => nombres.test(fs.readFileSync(f, 'utf8'))).map(f => path.relative(carpeta, f));
  assert.deepEqual(conNombres, [], 'lo publicado no nombra herramientas: ' + conNombres.join(', '));
  const conComentarios = textos.filter(f => !f.endsWith('.min.js') && ((/\.m?js$/.test(f) && limpiarJs(fs.readFileSync(f, 'utf8')) !== fs.readFileSync(f, 'utf8')) || (f.endsWith('.css') && limpiarCss(fs.readFileSync(f, 'utf8')) !== fs.readFileSync(f, 'utf8')))).map(f => path.relative(carpeta, f));
  assert.deepEqual(conComentarios, [], 'lo publicado va sin comentarios: ' + conComentarios.slice(0, 8).join(', '));
}
const { servir } = await import(path.join(RAIZ, 'juego', 'herramientas', 'servidor.mjs'));
const { chromium } = createRequire(import.meta.url)('playwright');
const VERSION = JSON.parse(fs.readFileSync(path.join(RAIZ, 'VERSION.json'), 'utf8')).version;

/* 2. lo que no va en lo publicado */
assert.match(fs.readFileSync(path.join(carpeta, "juego", "index.html"), "utf8"), /run-city-negocio" content="web"/, "la web lleva su edición");
for (const r of ["index.html", "sitio.css", "sitio.js", "noche.webp"]) assert.ok(fs.existsSync(path.join(carpeta, "oficial", r)), "la Página Oficial va completa: " + r);
for (const r of ['juego/orbe', 'datos/orbe', 'mundo/orbe/ciudad', 'juego/vitrina.html', 'juego/pruebas', 'juego/herramientas'])
  assert.ok(!fs.existsSync(path.join(carpeta, r)), 'lo publicado no debe llevar ' + r);
const portada = fs.readFileSync(path.join(carpeta, 'juego', 'index.html'), 'utf8');
assert.doesNotMatch(portada, /href="orbe\/"|p-motor|p-diagnostico|Banco técnico|Informe de prueba/, 'la portada no lleva escenas ni botones de prueba');
assert.match(portada, new RegExp(`run-city-version" content="${VERSION.replace(/\./g, '\\.')}"`), 'la versión de Run City va en la página');
/* la política de privacidad (F7 § 2.4) va en la raíz, sin scripts ni recursos de afuera */
const privacidad = fs.readFileSync(path.join(carpeta, 'privacidad.html'), 'utf8');
assert.match(privacidad, /Política de privacidad de Run City/, 'la política de privacidad va en lo publicado');
assert.doesNotMatch(privacidad, /<script\b|<(link|img|iframe|source)\b[^>]*\b(src|href)="(https?:)?\/\//i, 'la política de privacidad no carga nada de afuera');

const srv = await servir(0, carpeta);
const nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], ...(process.env.MC_CHROMIUM ? { executablePath: process.env.MC_CHROMIUM } : {}) });
const errores = [];
async function jugar(url, guardado) {
  const ctx = await nav.newContext({ viewport: { width: 412, height: 860 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }), p = await ctx.newPage();
  p.on('pageerror', e => errores.push(url + ' · ' + String(e)));
  p.on('console', m => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) errores.push(url + ' · ' + m.text()); });
  p.on('response', r => { if (r.status() >= 400) errores.push(url + ' · ' + r.status() + ' ' + new URL(r.url()).pathname); });
  if (guardado) await p.addInitScript(g => { if (!sessionStorage.getItem('s')) { sessionStorage.setItem('s', '1'); localStorage.clear(); for (const [k, v] of Object.entries(g)) localStorage.setItem(k, v); } }, guardado);
  await p.goto(srv.url + url);
  await p.waitForFunction(() => window.RUN_CITY && window.RUN_CITY.listo, null, { timeout: 180000 });
  await p.locator('#p-jugar').tap();
  await p.waitForFunction(() => { const e = window.RUN_CITY.estado(); return !e.portada && e.sectores.length > 0; }, null, { timeout: 180000 });
  const e = await p.evaluate(() => { const e = window.RUN_CITY.estado(); return { mundo: e.mundo, x: e.x, z: e.z, barrio: e.barrioNombre, sectores: e.sectores.length, variante: e.variante, vehiculo: e.vehiculo, claves: Object.keys(localStorage), original: localStorage.getItem('runcity.v1.orbe-ii') }; });
  await ctx.close();
  return e;
}
try {
  /* 1. una partida nueva abre con la bajada por Las Palmas (25‑dic) */
  const abre = await jugar('/juego/');
  assert.equal(abre.mundo, 'valle', 'una partida nueva abre en el valle, con la bajada'); assert.equal(abre.vehiculo, 'moto');
  /* 2. «?mundo=orbe» es la isla del paquete, y la escena del motor no está */
  const otra = await jugar('/juego/?mundo=orbe');
  assert.equal(otra.mundo, 'orbe-ii', '«Orbe» es la isla del paquete, no otra');
  const motor = await fetch(srv.url + '/juego/orbe/index.html');
  assert.equal(motor.status, 404, 'la escena de pruebas del motor no se publica');
  /* 3. el valle, desde el mismo paquete y con el mismo guardado de la isla */
  const clave = 'runcity.v1.orbe-ii', g = JSON.stringify({ prologoVisto: true, mundo: 'valle', vehiculo: 'bike', comprados: ['foot', 'bike'] });
  const valle = await jugar('/juego/', { [clave]: g });
  assert.equal(valle.mundo, 'valle', 'sigue en el valle, donde quedó el repartidor');
  assert.ok(valle.barrio, 'el valle tiene sus barrios');
  /* 5. (15‑dic) la segunda versión, Run City Directo (juego/src/variante.js): el autor pidió el 15‑dic «inclusive dos versiones».
     El juego de juego/ sigue siendo uno solo; Directo va aparte, en directo/, con su meta, su guardado y su propia partida: la
     primera empieza en el valle (el Alto de Las Palmas), en bici, y nunca toca la partida de la original */
  assert.ok(fs.existsSync(path.join(carpeta, 'directo', 'index.html')) && fs.existsSync(path.join(carpeta, 'manifest-directo.webmanifest')), 'Directo tiene su entrada y su manifiesto');
  assert.match(fs.readFileSync(path.join(carpeta, 'juego', 'directo.html'), 'utf8'), /<meta name="run-city-variante" content="directo">/, 'la página de Directo lleva su variante');
  const directo = await jugar('/directo/', { [clave]: g });
  assert.equal(directo.variante, 'directo', 'directo/ abre Run City Directo');
  assert.equal(directo.mundo, 'valle', 'la primera partida de Directo empieza en el valle');
  assert.equal(directo.vehiculo, 'bike', 'y en bici');
  assert.equal(directo.barrio, 'Alto de Las Palmas', 'en la llegada del acto 1 (el Alto de Las Palmas)');
  assert.ok(directo.claves.includes('runcity-directo.v1.orbe-ii') && directo.original === g, 'guarda aparte y no toca la partida de la original');
  assert.equal(otra.variante, 'original', 'juego/ es la original');
  assert.deepEqual(errores.filter(e => !/favicon/.test(e)), [], 'sin errores');
  console.log(`✓ lo publicado es un solo juego: Run City ${VERSION}, la isla del paquete (Orbe II, ${otra.sectores} sectores cerca) también con ?mundo=orbe, sin la escena del motor ni vitrinas, y el valle (${valle.barrio}, ${valle.sectores} sectores cerca) con el mismo guardado; y aparte, Run City Directo (directo/), que empieza en el valle (${directo.barrio}) en bici y guarda aparte`);
} finally { await nav.close(); await srv.cerrar(); }
