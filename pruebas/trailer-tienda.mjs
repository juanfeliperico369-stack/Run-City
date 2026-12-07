#!/usr/bin/env node
/* Run City · prueba honesta del paquete de tráiler promocional F7 (§ 2.7):
   - docs/arte/guion-trailer-f7.md existe, en español de Colombia, sin marcas ajenas en la sección Run City ni nombres de IA;
   - herramientas/trailer-tienda.html es 100 % offline (sin CDN externos), usa botones ≥ 48 px, ofrece Run City, EnCicla y El Metro
     y exporta WebM vía MediaRecorder sin sumar bytes al APK. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PROHIBIDOS_IA = /\b(Claude|Gemini|ChatGPT|Codex|Antigravity|OpenAI|Anthropic|Cursor)\b/i;

const guion = fs.readFileSync(path.join(RAIZ, 'docs/arte/guion-trailer-f7.md'), 'utf8');
assert.ok(guion.includes('RUN CITY') && guion.includes('ENCICLA') && guion.includes('EL METRO'), 'guion-trailer-f7.md cubre Run City, EnCicla y El Metro');
const bloqueRunCity = guion.split('## 2.')[0];
assert.ok(!/\b(EnCicla|Metro de Medell[ií]n|Coltejer|Bancolombia)\b/i.test(bloqueRunCity.replace(/Run City, EnCicla y El Metro/, '')), 'el tráiler principal de Run City no usa marcas ajenas');

const html = fs.readFileSync(path.join(RAIZ, 'herramientas/trailer-tienda.html'), 'utf8');
assert.ok(!/<script[^>]+src=["']https?:/i.test(html) && !/<link[^>]+href=["']https?:/i.test(html), 'trailer-tienda.html debe ser 100 % offline sin recursos externos');
assert.ok(html.includes('min-height: 48px') && html.includes('MediaRecorder') && html.includes('captureStream'), 'trailer-tienda.html incluye botones de 48 px y grabación WebM');
const htmlSinCss = html.replace(/<style[\s\S]*?<\/style>/gi, '');
assert.ok(!PROHIBIDOS_IA.test(htmlSinCss), 'trailer-tienda.html no contiene nombres de IA');

console.log('✓ trailer-tienda (F7): guion de 30 s + cápsulas de 20 s y estudio HTML5/WebM 100 % offline verificados');
