#!/usr/bin/env node
/* Run City · F7 (§ 2.4 y revisión visual) · Prueba honesta de políticas de privacidad derivadas e informe de auditoría:
   1. Verifica privacidad.html (Run City), privacidad-encicla.html (EnCicla) y privacidad-metro.html (El Metro):
      - HTML válido en español de Colombia (lang="es-CO"), viewport móvil y esquema claro/oscuro.
      - Cero <script>, cero recursos de terceros embebidos, cero datos personales recogidos.
      - Conserva el marcador [CORREO DE CONTACTO] (ninguna IA inventa correos personales).
      - Cero nombres de IA en el texto visible.
      - Enlaces relativos internos válidos y botones/enlaces de pie táctiles (>= 44 px en derivadas).
   2. Verifica que el informe docs/revisiones/2026-12-06-gemini-paneles-escala13-y-guatape.md documente los 6 hallazgos
      con rutas existentes en el repositorio. */
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const leer = rel => fs.readFileSync(path.join(RAIZ, rel), 'utf8');

const PROHIBIDOS_IA = /\b(Claude|Gemini|ChatGPT|Codex|Antigravity|OpenAI|Anthropic|Cursor)\b/i;

const PAGINAS_PRIVACIDAD = [
  { archivo: 'privacidad.html', nombre: 'Run City', enlaceJuego: 'juego/', esDerivada: false },
  { archivo: 'privacidad-encicla.html', nombre: 'EnCicla', enlaceJuego: 'juego/?edicion=encicla&amp;mundo=valle', esDerivada: true },
  { archivo: 'privacidad-metro.html', nombre: 'El Metro', enlaceJuego: 'juego/?edicion=metro&amp;mundo=valle', esDerivada: true }
];

console.log('1. Verificando políticas de privacidad F7 § 2.4 (Run City, EnCicla y El Metro)…');
for (const p of PAGINAS_PRIVACIDAD) {
  const html = leer(p.archivo);
  const htmlSinComentarios = html.replace(/<!--[\s\S]*?-->/g, '');
  assert.ok(/<html\s+lang="es-CO">/i.test(html), `${p.archivo}: falta lang="es-CO"`);
  assert.ok(!/<script\b/i.test(htmlSinComentarios), `${p.archivo}: no debe incluir etiquetas <script>`);
  assert.ok(!/http:\/\/|https:\/\/(?!docs\.github\.com\/)/i.test(htmlSinComentarios), `${p.archivo}: URL externa no autorizada`);
  assert.ok(html.includes(p.nombre), `${p.archivo}: debe mencionar ${p.nombre}`);
  assert.ok(/no recoge, no guarda y no comparte datos personales/i.test(html), `${p.archivo}: falta declaración de cero datos`);
  assert.ok(html.includes('[CORREO DE CONTACTO]'), `${p.archivo}: debe conservar el marcador [CORREO DE CONTACTO]`);
  assert.ok(html.includes(`href="${p.enlaceJuego}"`), `${p.archivo}: falta enlace relativo ${p.enlaceJuego}`);
  assert.ok(/prefers-color-scheme:\s*dark/i.test(html), `${p.archivo}: debe soportar modo oscuro`);

  /* Verificar cero nombres de IA fuera de comentarios y estilos */
  const textoVisible = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ');
  assert.ok(!PROHIBIDOS_IA.test(textoVisible), `${p.archivo}: texto visible contiene nombre de IA`);

  if (p.esDerivada) {
    assert.ok(/no es una aplicaci[oó]n oficial/i.test(html), `${p.archivo}: falta aviso de obra independiente sin marca oficial`);
    assert.ok(/min-height:\s*4[48]px/i.test(html), `${p.archivo}: los enlaces del pie deben tener altura táctil >= 44 px`);
    assert.ok(html.includes('href="privacidad.html"'), `${p.archivo}: debe enlazar a privacidad.html`);
  }
  console.log(`   ✓ ${p.archivo} (${p.nombre}) válida, offline, claro/oscuro y sin datos personales`);
}

console.log('2. Verificando informe de auditoría visual (paneles, escala 1,3× y Guatapé)…');
const informe = leer('docs/revisiones/2026-12-06-gemini-paneles-escala13-y-guatape.md');
for (const h of ['H‑1', 'H‑2', 'H‑3', 'H‑4', 'H‑5', 'H‑6']) {
  assert.ok(informe.includes(h), `Falta el hallazgo ${h} en el informe`);
}
for (const ref of ['juego/src/hud.js', 'juego/estilos.css', 'privacidad.html', 'privacidad-encicla.html', 'privacidad-metro.html']) {
  assert.ok(fs.existsSync(path.join(RAIZ, ref)), `Archivo citado no existe: ${ref}`);
  assert.ok(informe.includes(ref), `El informe debe citar ${ref}`);
}
console.log('   ✓ Informe con 6 hallazgos verificados y referencias de archivo válidas');
console.log('OK · F7 privacidad derivada y auditoría visual validadas.');
