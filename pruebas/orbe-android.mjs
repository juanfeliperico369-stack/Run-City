// Smoke de APK debug en un emulador Android explícito. Requiere adb y Playwright.
// Uso: node pruebas/orbe-android.mjs emulator-5554 ruta/app-debug.apk [directorio-artefactos]
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const [serial, apk, destino, ...extra] = process.argv.slice(2);
if (!/^emulator-\d+$/.test(serial || '') || !apk || extra.length || !existsSync(apk)) {
  console.error('Uso: node pruebas/orbe-android.mjs emulator-PUERTO ruta/app-debug.apk [directorio-artefactos]');
  process.exit(2);
}
const { chromium } = createRequire(import.meta.url)('playwright');
const directorio = destino ? resolve(destino) : mkdtempSync(join(tmpdir(), 'orbe-android-'));
mkdirSync(directorio, { recursive: true });
const adbBin = process.env.ADB || 'adb';
function adb(args, { binario = false, timeout = 30000 } = {}) {
  const r = spawnSync(adbBin, ['-s', serial, ...args], { encoding: binario ? null : 'utf8', timeout, maxBuffer: 32 * 1024 * 1024 });
  if (r.error || r.status !== 0) throw new Error(`adb ${args[0]} falló: ${r.error?.message || String(r.stderr).trim() || r.status}`);
  return binario ? r.stdout : r.stdout.trim();
}
const shell = (...args) => adb(['shell', ...args]);
const pausa = ms => new Promise(r => setTimeout(r, ms));
// Antes de Android 11 el servicio de conectividad no ofrece «airplane-mode» por shell.
async function cambiarAvion(activar, api) {
  const estado = () => shell('settings', 'get', 'global', 'airplane_mode_on');
  if (estado() === (activar ? '1' : '0')) return;
  if (api >= 30) {
    shell('cmd', 'connectivity', 'airplane-mode', activar ? 'enable' : 'disable');
  } else {
    shell('am', 'start', '-W', '-a', 'android.settings.AIRPLANE_MODE_SETTINGS');
    const xml = shell('uiautomator', 'dump', '/dev/tty');
    const fila = xml.match(/<node [^>]*text="Airplane mode"[^>]*>/i)?.[0];
    const limites = fila?.match(/bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/);
    assert.ok(limites, 'No se encontró el control Airplane mode en Ajustes del emulador en inglés');
    shell('input', 'tap', String(Math.floor((+limites[1] + +limites[3]) / 2)), String(Math.floor((+limites[2] + +limites[4]) / 2)));
  }
  const limite = Date.now() + 10000;
  while (estado() !== (activar ? '1' : '0')) {
    if (Date.now() >= limite) throw new Error('Android no confirmó el cambio de modo avión');
    await pausa(200);
  }
}
let browser, puerto, red, fallo;
try {
  assert.equal(adb(['get-state']), 'device', 'El emulador no está conectado');
  assert.ok(['ro.boot.qemu', 'ro.kernel.qemu'].some(p => shell('getprop', p) === '1'), 'El destino no es un emulador Android');
  const leer = clave => shell('settings', 'get', 'global', clave);
  const api = Number(shell('getprop', 'ro.build.version.sdk'));
  const wifi = leer('wifi_on'), avion = leer('airplane_mode_on');
  assert.match(wifi, /^[0-3]$/, 'Ajuste wifi_on desconocido');
  assert.match(avion, /^[01]$/, 'Ajuste airplane_mode_on desconocido');
  red = { wifi, avion, api };
  shell('input', 'keyevent', 'KEYCODE_WAKEUP');
  shell('input', 'keyevent', '82');
  await cambiarAvion(true, api);
  shell('svc', 'wifi', 'disable');
  const limiteRed = Date.now() + 15000;
  while (!/active default network:\s*(none|null)/i.test(shell('dumpsys', 'connectivity'))) {
    if (Date.now() > limiteRed) throw new Error('Android todavía informa una red predeterminada');
    await pausa(250);
  }
  adb(['install', '-r', resolve(apk)], { timeout: 120000 });
  shell('am', 'force-stop', 'com.runcity.orbe');
  shell('am', 'start', '-W', '-n', 'com.runcity.orbe/.MainActivity');
  const limite = Date.now() + 45000;
  let pid;
  while (Date.now() < limite) {
    const p = spawnSync(adbBin, ['-s', serial, 'shell', 'pidof', 'com.runcity.orbe'], { encoding: 'utf8', timeout: 5000 });
    pid = p.status === 0 ? p.stdout.trim().split(/\s+/)[0] : '';
    if (/^\d+$/.test(pid) && shell('cat', '/proc/net/unix').includes(`@webview_devtools_remote_${pid}`)) break;
    pid = undefined;
    await pausa(500);
  }
  if (!pid) throw new Error('WebView DevTools no disponible para la aplicación debug');
  puerto = adb(['forward', 'tcp:0', `localabstract:webview_devtools_remote_${pid}`]);
  if (!/^\d+$/.test(puerto)) throw new Error('Puerto adb forward inválido');
  browser = await chromium.connectOverCDP(`ws://127.0.0.1:${puerto}/devtools/browser`, { timeout: 15000 });
  let page;
  const limitePagina = Date.now() + 30000;
  while (Date.now() < limitePagina && !page) {
    for (const contexto of browser.contexts()) for (const candidata of contexto.pages()) {
      if (await candidata.evaluate(() => !!window.RUN_CITY_MOTOR || !!window.RUN_CITY).catch(() => false)) { page = candidata; break; }
    }
    if (!page) await pausa(500);
  }
  if (!page) {
    const paginas = browser.contexts().flatMap(c => c.pages()).map(p => p.url());
    const webview = shell('dumpsys', 'webviewupdate').match(/Current WebView package[^\n]+/i)?.[0];
    throw new Error(`WebView conectado sin juego en ${paginas.join(', ')} (${webview || 'proveedor desconocido'})`);
  }
  if (await page.evaluate(() => !window.RUN_CITY_MOTOR)) {
    await page.waitForFunction(() => window.RUN_CITY?.listo, undefined, { timeout: 60000 });
    await page.goto(new URL('orbe/', page.url()).href);
  }
  const errores = [];
  page.on('pageerror', e => errores.push(String(e)));
  await page.waitForFunction(() => window.RUN_CITY_MOTOR?.estado().listo, undefined, { timeout: 45000 });
  const inicial = await page.evaluate(() => window.RUN_CITY_MOTOR.estado());
  await page.locator('#pausa').click({ timeout: 10000 });
  await page.waitForFunction(() => window.RUN_CITY_MOTOR.estado().pausa === true, undefined, { timeout: 10000 });
  const pausado = await page.evaluate(() => window.RUN_CITY_MOTOR.estado());
  await pausa(500);
  const quieto = await page.evaluate(() => window.RUN_CITY_MOTOR.estado());
  assert.equal(quieto.pasos, pausado.pasos, 'La simulación avanzó durante la pausa');
  await page.locator('#pausa').click({ timeout: 10000 });
  await page.waitForFunction(() => window.RUN_CITY_MOTOR.estado().pausa === false, undefined, { timeout: 10000 });
  await page.waitForFunction(n => window.RUN_CITY_MOTOR.estado().pasos > n, quieto.pasos, { timeout: 15000 });
  assert.deepEqual(errores, [], 'Errores de JavaScript en la aplicación');
  assert.deepEqual((await page.evaluate(() => window.RUN_CITY_MOTOR.estado())).carga.errores, []);
  console.log('OK: APK en modo avión, sin red predeterminada, WebView listo, pausa y reanudación', JSON.stringify({ x: inicial.x, z: inicial.z }));
} catch (e) {
  fallo = e;
} finally {
  // Guardar diagnóstico incluso si falló el arranque o la conexión DevTools.
  for (const [archivo, args, binario] of [
    ['pantalla.png', ['exec-out', 'screencap', '-p'], true],
    ['logcat.txt', ['logcat', '-d', '-v', 'threadtime'], false],
  ]) {
    try { writeFileSync(join(directorio, archivo), adb(args, { binario })); }
    catch (e) { console.error(`No se pudo guardar ${archivo}: ${e.message}`); fallo ||= e; }
  }
  try { if (browser) await browser.close(); } catch (e) { fallo ||= e; }
  try { if (puerto) adb(['forward', '--remove', `tcp:${puerto}`]); } catch (e) { fallo ||= e; }
  if (red) {
    try {
      await cambiarAvion(red.avion === '1', red.api);
      if (red.wifi === '1' || red.wifi === '2') shell('svc', 'wifi', 'enable');
    } catch (e) { fallo ||= e; }
  }
  console.log(`Artefactos: ${directorio}`);
}
if (fallo) {
  console.error(fallo.stack || fallo);
  if (process.env.GITHUB_ACTIONS) {
    const texto = String(fallo.message || fallo).replaceAll('%', '%25').replaceAll('\n', '%0A').replaceAll('\r', '%0D');
    console.error(`::error file=pruebas/orbe-android.mjs::${texto}`);
  }
  process.exitCode = 1;
}
