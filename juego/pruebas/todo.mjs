#!/usr/bin/env node
/* Run City · todas las pruebas del juego (Claude B): contenido, modelos, sensación arcade, Orbe y, si hay Playwright,
   la prueba honesta en el navegador. Corta en el primer fallo y conserva su código de salida.
   Uso: node juego/pruebas/todo.mjs [--sin-navegador] */
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const raiz = fileURLToPath(new URL('../..', import.meta.url));
const pasos = ['contenido', 'modelos', 'arquitectura', 'arcade', 'orbe'].map(n => ['juego/pruebas/' + n + '.mjs']);
let hayNavegador = false;
try { createRequire(import.meta.url).resolve('playwright'); hayNavegador = true; } catch (e) { /* sin Playwright: se salta la prueba del navegador y se dice */ }
if (hayNavegador && !process.argv.includes('--sin-navegador')) pasos.push(['juego/pruebas/navegador.mjs']);
else console.log('· la prueba del navegador se salta (' + (hayNavegador ? '--sin-navegador' : 'no está Playwright') + ')');
pasos.unshift(['mundo/orbe/diseno/validar.mjs']);
for (const args of pasos) {
  const r = spawnSync(process.execPath, args, { cwd: raiz, stdio: 'inherit' });
  if (r.status !== 0) { console.error('✗ falló ' + args.join(' ')); process.exit(r.status || 1); }
}
console.log('✓ pruebas del juego en verde');
