#!/usr/bin/env node
/* Run City · prueba honesta del paquete de arte F7 para la ficha de Google Play (§ 2.7 de docs/F7-PULIR-Y-PUBLICAR.md):
   - ícono definitivo 512 × 512, PNG de 32 bits (RGBA), ≤ 1 MB;
   - gráfico destacado 1024 × 500, PNG de 24 bits (RGB, sin transparencia), ≤ 1 MB;
   - mínimo 4 capturas limpias de teléfono a 1080 × 1920 (≥ 1080 px por lado menor), PNG válidas;
   - verificación CSS de que #gps-mini queda debajo de #lugar en móvil (sin solapar el nombre del barrio). */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FIRMA_PNG = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

function leerIHDR(rel) {
  const ruta = path.join(RAIZ, rel);
  assert.ok(fs.existsSync(ruta), `Falta archivo de tienda: ${rel}`);
  const buf = fs.readFileSync(ruta);
  assert.ok(buf.length > 32, `Archivo PNG truncado: ${rel}`);
  assert.ok(buf.subarray(0, 8).equals(FIRMA_PNG), `Firma PNG inválida en ${rel}`);
  assert.equal(buf.subarray(12, 16).toString('ascii'), 'IHDR', `Chunk IHDR faltante en ${rel}`);
  return {
    bytes: buf.length,
    ancho: buf.readUInt32BE(16),
    alto: buf.readUInt32BE(20),
    bits: buf[24],
    tipoColor: buf[25] /* 2 = RGB 24-bit sin alfa, 6 = RGBA 32-bit */
  };
}

/* 1. Ícono definitivo 512 × 512 (PNG 32-bit RGBA, ≤ 1 MB) */
const ico = leerIHDR('arte/tienda/icono-512.png');
assert.equal(ico.ancho, 512, `icono-512.png ancho ${ico.ancho} !== 512`);
assert.equal(ico.alto, 512, `icono-512.png alto ${ico.alto} !== 512`);
assert.equal(ico.bits, 8, 'icono-512.png debe ser de 8 bits por canal (32 bits RGBA)');
assert.equal(ico.tipoColor, 6, 'icono-512.png debe ser RGBA (tipoColor=6)');
assert.ok(ico.bytes <= 1024 * 1024, `icono-512.png supera 1 MB (${ico.bytes} B)`);

/* 2. Gráfico destacado 1024 × 500 (PNG 24-bit RGB, sin transparencia) */
const dest = leerIHDR('arte/tienda/grafico-destacado-1024x500.png');
assert.equal(dest.ancho, 1024, `grafico-destacado ancho ${dest.ancho} !== 1024`);
assert.equal(dest.alto, 500, `grafico-destacado alto ${dest.alto} !== 500`);
assert.equal(dest.bits, 8, 'grafico-destacado debe ser de 8 bits por canal (24 bits RGB)');
assert.equal(dest.tipoColor, 2, 'grafico-destacado debe ser RGB sin transparencia (tipoColor=2)');
assert.ok(dest.bytes <= 1024 * 1024, `grafico-destacado supera 1 MB (${dest.bytes} B)`);

/* 3. Capturas limpias de teléfono (≥ 4 PNG de 1080 × 1920) */
const dirCap = path.join(RAIZ, 'arte/tienda/capturas');
assert.ok(fs.existsSync(dirCap), 'Falta carpeta arte/tienda/capturas');
const capturas = fs.readdirSync(dirCap).filter(n => n.endsWith('.png')).sort();
assert.ok(capturas.length >= 4, `Se requieren al menos 4 capturas de teléfono (hay ${capturas.length})`);
for (const nombre of capturas) {
  const c = leerIHDR(`arte/tienda/capturas/${nombre}`);
  assert.equal(c.ancho, 1080, `${nombre}: ancho ${c.ancho} !== 1080`);
  assert.equal(c.alto, 1920, `${nombre}: alto ${c.alto} !== 1920`);
  assert.ok(c.bytes > 20000 && c.bytes <= 2 * 1024 * 1024, `${nombre}: peso fuera de rango (${c.bytes} B)`);
}

/* 4. Verificación de separación de HUD (#lugar/#gps-mini en retrato, #b-gps/#botones en apaisado y #billetera a escala 1.3) */
const css = fs.readFileSync(path.join(RAIZ, 'juego/estilos.css'), 'utf8');
const mLugar = css.match(/#lugar\s*\{[^}]*top:\s*calc\(var\(--seguro-arriba\)\s*\+\s*(\d+)px\)/);
const mRadar = css.match(/#gps-mini\s*\{\s*right:[^}]*top:\s*calc\(var\(--seguro-arriba\)\s*\+\s*(\d+)px\)/);
assert.ok(mLugar && mRadar, 'Deben existir las reglas top de #lugar y #gps-mini en estilos.css');
assert.ok(Number(mRadar[1]) - Number(mLugar[1]) >= 28, `#gps-mini (+${mRadar[1]}px) debe ir al menos 28 px debajo de #lugar (+${mLugar[1]}px) para evitar solape con la brújula N`);
assert.ok(/@media \(orientation: landscape\) and \(max-height: 500px\)\s*\{\s*#gps-mini\s*\{[^}]*\}\s*#gps-mini canvas\s*\{[^}]*\}\s*#b-gps\s*\{\s*right:\s*114px;/.test(css), 'En apaisado (<= 500 px de alto) #b-gps debe ir a la izquierda del radar para no solapar #botones');
assert.ok(/#billetera\s*\{\s*zoom:\s*min\(var\(--escala-ui,\s*1\),\s*1\.15\);/.test(css), '#billetera debe topar su zoom en 1.15 para no solapar #arriba-der en escala Muy grande (1.3)');

console.log(`✓ arte-tienda (F7): ícono 512×512 RGBA (${Math.round(ico.bytes / 1024)} KB), destacado 1024×500 RGB sin alfa (${Math.round(dest.bytes / 1024)} KB), ${capturas.length} capturas 1080×1920 y HUD sin solapes (retrato, apaisado y escala 1.3)`);

/* 4. Los textos de la ficha (arte/tienda/ficha-es-419.json, 0.58): los topes de Google Play, sin marcas ajenas ni nombres de IA,
   sin «el mejor» ni «n.º 1», y las novedades de la versión que se publica (VERSION.json). */
const ficha = JSON.parse(fs.readFileSync(path.join(RAIZ, 'arte/tienda/ficha-es-419.json'), 'utf8'));
const version = JSON.parse(fs.readFileSync(path.join(RAIZ, 'VERSION.json'), 'utf8')).version;
assert.ok(ficha.nombre.length <= 30, 'el nombre pasa de 30 caracteres');
assert.ok(ficha.corta.length <= 80, `la descripción corta pasa de 80 caracteres (${ficha.corta.length})`);
assert.ok(ficha.completa.length <= 4000, `la descripción completa pasa de 4000 caracteres (${ficha.completa.length})`);
assert.ok(ficha.novedades.texto.length <= 500, `las novedades pasan de 500 caracteres (${ficha.novedades.texto.length})`);
assert.equal(ficha.novedades.version, version, 'las novedades de la ficha no son de la versión de VERSION.json');
const todo = [ficha.nombre, ficha.corta, ficha.completa, ficha.novedades.texto].join('\n');
assert.ok(!/EnCicla|Metro de Medell|Metrocable|Claude|ChatGPT|Gemini|Codex|el mejor|n\.º 1|número uno/i.test(todo), 'la ficha nombra una marca ajena, una IA o una promesa que Google no deja');
console.log(`✓ ficha es-419: nombre ${ficha.nombre.length}/30, corta ${ficha.corta.length}/80, completa ${ficha.completa.length}/4000, novedades ${version} ${ficha.novedades.texto.length}/500`);
