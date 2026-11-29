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
let browser, puerto, red, fallo;
try {
  assert.equal(adb(['get-state']), 'device', 'El emulador no está conectado');
  assert.equal(shell('getprop', 'ro.kernel.qemu'), '1', 'El destino no es un emulador Android');
  const leer = clave => shell('settings', 'get', 'global', clave);
  red = { wifi: leer('wifi_on'), datos: leer('mobile_data'), avion: leer('airplane_mode_on') };
  if (Object.values(red).some(v => v !== '0' && v !== '1')) throw new Error('No se puede conservar el estado original de conectividad');
  shell('svc', 'wifi', 'disable');
  shell('svc', 'data', 'disable');
  shell('settings', 'put', 'global', 'airplane_mode_on', '0');
  shell('am', 'broadcast', '-a', 'android.intent.action.AIRPLANE_MODE', '--ez', 'state', 'false');
  const limiteRed = Date.now() + 15000;
  while (leer('wifi_on') !== '0' || leer('mobile_data') !== '0' || leer('airplane_mode_on') !== '0') {
    if (Date.now() > limiteRed) throw new Error('No se pudo desactivar Wi-Fi, datos y modo avión');
    await pausa(500);
  }
  adb(['install', '-r', resolve(apk)], { timeout: 120000 });
  shell('input', 'keyevent', 'KEYCODE_WAKEUP');
  shell('wm', 'dismiss-keyguard');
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
  browser = await chromium.connectOverCDP(`http://127.0.0.1:${puerto}`, { timeout: 15000 });
  let page;
  const limitePagina = Date.now() + 30000;
  while (Date.now() < limitePagina && !page) {
    for (const contexto of browser.contexts()) for (const candidata of contexto.pages()) {
      if (await candidata.evaluate(() => !!window.RUN_CITY_MOTOR || !!window.RUN_CITY).catch(() => false)) { page = candidata; break; }
    }
    if (!page) await pausa(500);
  }
  if (!page) throw new Error('WebView conectado, pero ni el juego (RUN_CITY) ni la escena del motor (RUN_CITY_MOTOR) están disponibles');
  /* la APK abre el juego (juego/): se comprueba que carga y luego se va a la escena del motor, que es lo que sigue probando */
  if (await page.evaluate(() => !window.RUN_CITY_MOTOR)) {
    await page.waitForFunction(() => window.RUN_CITY?.listo, undefined, { timeout: 60000 });
    await page.goto(new URL('orbe/', page.url()).href);
    await page.waitForFunction(() => !!window.RUN_CITY_MOTOR, undefined, { timeout: 30000 });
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
  console.log('OK: APK sin red, WebView listo, pausa y reanudación', JSON.stringify({ x: inicial.x, z: inicial.z }));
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
      shell('settings', 'put', 'global', 'airplane_mode_on', red.avion);
      shell('am', 'broadcast', '-a', 'android.intent.action.AIRPLANE_MODE', '--ez', 'state', red.avion === '1' ? 'true' : 'false');
    } catch (e) { fallo ||= e; }
    for (const [servicio, valor] of [['wifi', red.wifi], ['data', red.datos]]) {
      try { shell('svc', servicio, valor === '1' ? 'enable' : 'disable'); } catch (e) { fallo ||= e; }
    }
  }
  console.log(`Artefactos: ${directorio}`);
}
if (fallo) { console.error(fallo.stack || fallo); process.exitCode = 1; }
