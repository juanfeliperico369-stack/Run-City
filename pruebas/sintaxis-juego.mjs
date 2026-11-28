#!/usr/bin/env node
/* Revisa que todos los módulos del juego (juego/, comun/) y de la copia del motor (motor/src) compilen, y que cada
   importación relativa apunte a un archivo que existe (así una ruta rota no espera a la prueba de navegador). */
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const listar = d => fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? listar(path.join(d, e.name)) : e.name.endsWith('.js') ? [path.join(d, e.name)] : []) : [];
const archivos = ['juego', 'comun', path.join('motor', 'src')].flatMap(d => listar(path.join(RAIZ, d)));
const rotas = [];
for (const f of archivos) {
  execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' });
  const s = fs.readFileSync(f, 'utf8');
  for (const m of s.matchAll(/(?:import|export)\s[^'"]*?from\s*['"](\.{1,2}\/[^'"]+)['"]/g)) if (!fs.existsSync(path.resolve(path.dirname(f), m[1]))) rotas.push(`${path.relative(RAIZ, f)} → ${m[1]}`);
}
if (rotas.length) { console.error('✗ importaciones que no existen:\n  ' + rotas.join('\n  ')); process.exit(1); }
console.log(`✓ ${archivos.length} módulos del juego y del motor compilan y sus importaciones existen`);
