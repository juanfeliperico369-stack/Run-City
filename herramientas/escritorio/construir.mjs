#!/usr/bin/env node
/* Run City de escritorio (25‑dic): arma el juego y lo empaqueta para un sistema.
   Uso: npm ci --prefix herramientas/escritorio && node herramientas/escritorio/construir.mjs <win32|darwin|linux> [x64|arm64|universal] [descarga|completa]
   descarga: la gratis de la Página Oficial. completa: la de Steam, Epic Games y Microsoft Store (todo abierto, sin anuncios).
   Deja build/escritorio/RunCity-Windows.zip, RunCity-Mac.zip o RunCity-Linux.tar.gz (la completa, con «-Completa»). */
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath, pathToFileURL } from 'node:url'; import { createRequire } from 'node:module';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), RAIZ = path.resolve(AQUI, '../..'), [sistema = process.platform, arco = 'x64', edicion = 'descarga'] = process.argv.slice(2);
if (!['win32', 'darwin', 'linux'].includes(sistema) || !['descarga', 'completa'].includes(edicion)) { console.error('Uso: construir.mjs <win32|darwin|linux> [arquitectura] [descarga|completa]'); process.exit(1); }
const req = createRequire(path.join(AQUI, 'package.json')), { packager } = await import(pathToFileURL(req.resolve('@electron/packager')));
const V = JSON.parse(fs.readFileSync(path.join(RAIZ, 'VERSION.json'), 'utf8')).version, sal = path.join(RAIZ, 'build', 'escritorio'), app = path.join(sal, 'app-' + edicion);
fs.mkdirSync(sal, { recursive: true });
execFileSync(process.execPath, ['herramientas/construir-orbe.mjs', path.join(sal, 'web-' + edicion), '--publicar'], { cwd: RAIZ, stdio: 'inherit', env: { ...process.env, RUN_CITY_NEGOCIO: edicion } });
fs.rmSync(app, { recursive: true, force: true }); fs.mkdirSync(app, { recursive: true });
fs.renameSync(path.join(sal, 'web-' + edicion), path.join(app, 'juego-web'));
fs.copyFileSync(path.join(AQUI, 'principal.cjs'), path.join(app, 'principal.cjs'));
const paquete = JSON.parse(fs.readFileSync(path.join(AQUI, 'package.json'), 'utf8'));
fs.writeFileSync(path.join(app, 'package.json'), JSON.stringify({ name: 'run-city', productName: 'Run City', version: V, author: 'Run City', description: 'Run City', main: 'principal.cjs' }));
const iconos = { win32: '.ico', darwin: '.icns' }, icono = iconos[sistema] && path.join(AQUI, 'icono' + iconos[sistema]);
const [carpeta] = await packager({ dir: app, out: sal, overwrite: true, platform: sistema, arch: arco, electronVersion: paquete.devDependencies.electron, name: 'Run City', executableName: sistema === 'linux' ? 'run-city' : 'Run City', appBundleId: 'com.runcity.escritorio', appVersion: V, appCopyright: 'Run City © 2026, una obra de su autor', prune: false, asar: true, ...(icono && fs.existsSync(icono) ? { icon: icono } : {}) });
const extra = edicion === 'completa' ? '-Completa' : '', nombre = { win32: `RunCity-Windows${extra}.zip`, darwin: `RunCity-Mac${extra}.zip`, linux: `RunCity-Linux${extra}.tar.gz` }[sistema], destino = path.join(sal, nombre);
fs.rmSync(destino, { force: true });
if (sistema === 'darwin') {   /* sin la cuenta de Apple no hay firma de verdad: una firma local, para que abra en los Mac con chip de Apple */
  if (process.platform === 'darwin') { execFileSync('codesign', ['--force', '--deep', '--sign', '-', path.join(carpeta, 'Run City.app')], { stdio: 'inherit' }); execFileSync('ditto', ['-c', '-k', '--sequesterRsrc', '--keepParent', path.join(carpeta, 'Run City.app'), destino]); }
  else { console.error('✗ el de Mac se arma en un Mac (la firma local)'); process.exit(1); }
} else if (sistema === 'linux') execFileSync('tar', ['-czf', destino, '-C', sal, path.basename(carpeta)]);
else if (process.platform === 'win32') /* el tar de Windows: el de Git no arma ZIP y lee «D:» como otro computador */ execFileSync(path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'tar.exe'), ['-a', '-cf', destino, '-C', sal, path.basename(carpeta)]);
else execFileSync('zip', ['-qr', destino, path.basename(carpeta)], { cwd: sal });
console.log(`✓ ${path.relative(RAIZ, destino)} · ${(fs.statSync(destino).size / 1048576).toFixed(1)} MB · edición ${edicion} · Run City ${V}`);
