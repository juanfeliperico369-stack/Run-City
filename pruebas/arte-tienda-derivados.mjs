#!/usr/bin/env node
/* Run City · prueba honesta del paquete gráfico de tienda F7 para las ediciones derivadas EnCicla y El Metro:
   - íconos 512 × 512, PNG 32 bits (RGBA), ≤ 1 MB;
   - gráficos destacados 1024 × 500, PNG 24 bits (RGB, sin transparencia), ≤ 1 MB;
   - fichas de texto en docs/arte/fichas-tienda-derivados.md sin nombres de IA y con descripciones cortas ≤ 80 caracteres. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FIRMA_PNG = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const PROHIBIDOS_IA = /\b(Claude|Gemini|ChatGPT|Codex|Antigravity|OpenAI|Anthropic|Cursor)\b/i;

function leerIHDR(rel) {
  const ruta = path.join(RAIZ, rel);
  assert.ok(fs.existsSync(ruta), `Falta archivo de tienda derivada: ${rel}`);
  const buf = fs.readFileSync(ruta);
  assert.ok(buf.length > 32, `PNG truncado: ${rel}`);
  assert.ok(buf.subarray(0, 8).equals(FIRMA_PNG), `Firma PNG inválida en ${rel}`);
  assert.equal(buf.subarray(12, 16).toString('ascii'), 'IHDR', `Falta IHDR en ${rel}`);
  return {
    bytes: buf.length,
    ancho: buf.readUInt32BE(16),
    alto: buf.readUInt32BE(20),
    bits: buf[24],
    tipoColor: buf[25]
  };
}

const resumen = [];
for (const ed of ['encicla', 'metro']) {
  const ico = leerIHDR(`arte/tienda/${ed}/icono-512.png`);
  assert.equal(ico.ancho, 512, `${ed}/icono-512.png ancho ${ico.ancho} !== 512`);
  assert.equal(ico.alto, 512, `${ed}/icono-512.png alto ${ico.alto} !== 512`);
  assert.equal(ico.bits, 8, `${ed}/icono-512.png debe ser 8 bits/canal`);
  assert.equal(ico.tipoColor, 6, `${ed}/icono-512.png debe ser RGBA (tipoColor=6)`);
  assert.ok(ico.bytes <= 1024 * 1024, `${ed}/icono-512.png supera 1 MB (${ico.bytes} B)`);

  const dest = leerIHDR(`arte/tienda/${ed}/grafico-destacado-1024x500.png`);
  assert.equal(dest.ancho, 1024, `${ed}/grafico-destacado ancho ${dest.ancho} !== 1024`);
  assert.equal(dest.alto, 500, `${ed}/grafico-destacado alto ${dest.alto} !== 500`);
  assert.equal(dest.bits, 8, `${ed}/grafico-destacado debe ser 8 bits/canal`);
  assert.equal(dest.tipoColor, 2, `${ed}/grafico-destacado debe ser RGB sin alfa (tipoColor=2)`);
  assert.ok(dest.bytes <= 1024 * 1024, `${ed}/grafico-destacado supera 1 MB (${dest.bytes} B)`);

  resumen.push(`${ed}: ícono ${Math.round(ico.bytes / 1024)} KB RGBA + destacado ${Math.round(dest.bytes / 1024)} KB RGB`);
}

/* Verificar textos de ficha (bloques de código: nombre ≤ 30, descripción corta ≤ 80, cero nombres de IA en los textos de ficha) */
const fichaMd = fs.readFileSync(path.join(RAIZ, 'docs/arte/fichas-tienda-derivados.md'), 'utf8');
const bloques = [...fichaMd.matchAll(/```\n([\s\S]*?)\n[ \t]*```/g)].map(m => m[1].trim());
assert.equal(bloques.length, 6, `Se esperaban 6 bloques de ficha (2 × nombre/corta/completa), hay ${bloques.length}`);
for (let i = 0; i < 6; i += 3) {
  const [nombre, corta, completa] = [bloques[i], bloques[i + 1], bloques[i + 2]];
  assert.ok(nombre.length <= 30, `Nombre demasiado largo (${nombre.length} > 30): ${nombre}`);
  assert.ok(corta.length <= 80, `Descripción corta demasiado larga (${corta.length} > 80): ${corta}`);
  assert.ok(completa.length <= 4000, `Descripción completa demasiado larga (${completa.length} > 4000)`);
  for (const txt of [nombre, corta, completa]) {
    assert.ok(!PROHIBIDOS_IA.test(txt), `Nombre de IA prohibido en texto de ficha: ${txt.slice(0, 60)}`);
  }
}

console.log(`✓ arte-tienda-derivados (F7): ${resumen.join(' | ')} · 6 bloques de ficha válidos (es-419)`);
