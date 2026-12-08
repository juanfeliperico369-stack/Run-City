#!/usr/bin/env node
/* Run City · lo que se publica (la web y el APK) es un solo juego (pedido del autor, 29‑nov: «solo un juego, Run City, nada de
   borradores, sujetos de prueba ni varias opciones de lo mismo»). Juega el paquete de `construir-orbe.mjs --publicar` en
   Chromium móvil (412 × 860, táctil), con toques reales y esperando por estado:
   1. la portada abre Run City y «Jugar» entra a la isla del paquete, Orbe II, sin errores;
   2. no va la escena de pruebas del motor (juego/orbe/), ni la isla de antes, ni vitrinas, ni botones de diagnóstico en la
      portada; «?mundo=orbe» es la misma isla del paquete;
   3. el Valle de Aburrá carga desde el mismo paquete (la llegada, en el Alto de Las Palmas), con su barrio y sin errores;
   4. la versión de Run City va en la página.
   Uso: node herramientas/construir-orbe.mjs build/publicar --publicar && node pruebas/publicado.mjs build/publicar */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const carpeta = path.resolve(process.argv[2] || path.join(RAIZ, 'build', 'publicar'));
assert.ok(fs.existsSync(path.join(carpeta, 'juego', 'index.html')), 'no hay paquete en ' + carpeta);
const { servir } = await import(path.join(RAIZ, 'juego', 'herramientas', 'servidor.mjs'));
const { chromium } = createRequire(import.meta.url)('playwright');
const VERSION = JSON.parse(fs.readFileSync(path.join(RAIZ, 'VERSION.json'), 'utf8')).version;

/* 2. lo que no va en lo publicado */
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
  const e = await p.evaluate(() => { const e = window.RUN_CITY.estado(); return { mundo: e.mundo, x: e.x, z: e.z, barrio: e.barrioNombre, sectores: e.sectores.length }; });
  await ctx.close();
  return e;
}
try {
  /* 1. la isla del paquete */
  const isla = await jugar('/juego/');
  assert.equal(isla.mundo, 'orbe-ii', 'la isla del paquete es Orbe II');
  /* 2. «?mundo=orbe» es la misma isla, y la escena del motor no está */
  const otra = await jugar('/juego/?mundo=orbe');
  assert.equal(otra.mundo, 'orbe-ii', '«Orbe» es la isla del paquete, no otra');
  const motor = await fetch(srv.url + '/juego/orbe/index.html');
  assert.equal(motor.status, 404, 'la escena de pruebas del motor no se publica');
  /* 3. el valle, desde el mismo paquete y con el mismo guardado de la isla */
  const clave = 'runcity.v1.orbe-ii', g = JSON.stringify({ prologoVisto: true, mundo: 'valle', vehiculo: 'bike', comprados: ['foot', 'bike'] });
  const valle = await jugar('/juego/', { [clave]: g });
  assert.equal(valle.mundo, 'valle', 'sigue en el valle, donde quedó el repartidor');
  assert.ok(valle.barrio, 'el valle tiene sus barrios');
  assert.deepEqual(errores.filter(e => !/favicon/.test(e)), [], 'sin errores');
  console.log(`✓ lo publicado es un solo juego: Run City ${VERSION}, la isla del paquete (Orbe II, ${isla.sectores} sectores cerca) también con ?mundo=orbe, sin la escena del motor ni vitrinas, y el valle (${valle.barrio}, ${valle.sectores} sectores cerca) con el mismo guardado`);
} finally { await nav.close(); await srv.cerrar(); }
