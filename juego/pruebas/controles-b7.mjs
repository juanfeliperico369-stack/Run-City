#!/usr/bin/env node
/* Run City · B7, los controles y la interfaz (§ 2.5 de docs/RELEVO-SABADO-12DIC.md), sin navegador:
   1. una sola familia de íconos (desde el 25‑dic, tallas macizas en vez de líneas finas): cada uno es un SVG de 24 × 24, de una sola
      pieza rellena con currentColor, sin líneas, hecha solo de cortes rectos y sin salirse de su cuadro;
   2. los botones del HUD (index.html) ya no traen emojis ni letras: cada uno pide un ícono que existe, y el principal es de 64 px;
   3. el botón principal cambia con lo que se hace: a pie salta, en bici levanta la rueda, con el jetpack vuela, en la avioneta despega;
   4. los Ajustes van en cuatro grupos (Controles, Imagen, Sonido y Accesibilidad) con todos sus controles, y la vibración es un
      ajuste nuevo con valor por defecto (no rompe el guardado). */
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { ICONOS, svgIcono, accionPrincipal } from '../src/iconos.js';

const J = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };

for (const k of ICONOS) {
  const s = svgIcono(k);
  ok(s.startsWith('<svg viewBox="0 0 24 24"') && s.includes('fill="currentColor"') && s.includes('fill-rule="evenodd"') && (s.match(/<path /g) || []).length === 1, 'la talla de ' + k);
  ok(!/stroke|fill="(?!currentColor)/.test(s), 'sin líneas ni otros colores en ' + k);
  const d = s.match(/ d="([^"]+)"/)?.[1] || '';
  ok(/^(M-?[\d.]+,-?[\d.]+( -?[\d.]+,-?[\d.]+)+Z)+$/.test(d) && d.match(/-?[\d.]+/g).every(v => +v >= -0.5 && +v <= 24.5), 'cortes rectos y dentro del cuadro en ' + k);
  ok(s.includes('aria-hidden="true"'), 'el dibujo de ' + k + ' no se lee (lo lee el aria-label del botón)');
}
ok(svgIcono('no-existe') === '', 'un nombre desconocido no dibuja nada');

const html = fs.readFileSync(path.join(J, 'index.html'), 'utf8');
const hud = html.slice(html.indexOf('<div id="hud"'), html.indexOf('<div id="dialogo"'));
const botones = [...hud.matchAll(/<button id="(b-[a-z]+)"[^>]*>([\s\S]*?)<\/button>/g)];
for (const [, id, dentro] of botones.filter(([, id]) => ['b-camara', 'b-pausa', 'b-bajarse', 'b-saltar', 'b-correr', 'b-freno', 'b-vehiculo', 'b-auto'].includes(id))) {
  const ini = hud.match(new RegExp(`id="${id}"[^>]*data-icono-ini="([a-z]+)"`))?.[1];
  ok(ini && ICONOS.includes(ini), id + ' pide un ícono de la familia');
  ok(dentro.trim() === '', id + ' no trae emojis ni letras');
  ok(new RegExp(`id="${id}"[^>]*aria-label="[^"]+"`).test(hud), id + ' tiene su aria-label');
}
ok(/id="b-saltar" class="b64"/.test(hud), 'el principal mide 64 px');
const css = fs.readFileSync(path.join(J, 'estilos.css'), 'utf8');
ok(/\.b64 \{ min-width: 64px; min-height: 64px;/.test(css) && /grid-template-columns: 56px 64px/.test(css), 'la grilla le da su espacio al principal');

const pie = { vehiculo: { id: 'foot' } };
assert.equal(accionPrincipal(pie).icono, 'saltar'); n++;
assert.equal(accionPrincipal({ vehiculo: { id: 'bike' }, biciActiva: true }).icono, 'caballito'); n++;
assert.equal(accionPrincipal({ vehiculo: { id: 'jetpack' } }).icono, 'volar'); n++;
assert.equal(accionPrincipal({ vehiculo: { id: 'foot' }, avioneta: {}, e: { enSuelo: true } }).etiqueta, 'Despegar con la avioneta'); n++;
assert.equal(accionPrincipal({ vehiculo: { id: 'foot' }, nadando: true }).etiqueta, 'Impulsarse en el agua'); n++;

const hjs = fs.readFileSync(path.join(J, 'src/hud.js'), 'utf8');
for (const g of ['Controles', 'Imagen', 'Sonido', 'Accesibilidad']) ok(hjs.includes(`grupo('${g}'`), 'el grupo ' + g);
for (const id of ['manejo', 'palanca', 'tamano', 'opacidad', 'zurdo', 'vuelo', 'vibrar', 'autosubir', 'sensibilidad', 'invertir', 'perspectiva', 'hora', 'clima', 'calidad', 'curvo', 'escala', 'sonido', 'voz', 'menos', 'prisa'])
  ok(hjs.includes(`id="a-${id}"`) && (id === 'voz' || hjs.includes(`'#a-${id}'`)), 'el ajuste ' + id + ' sigue y se lee');
const gjs = fs.readFileSync(path.join(J, 'src/guardado.js'), 'utf8');
ok(/ajustes: \{[^}]*\bvibrar: true\b/.test(gjs), 'la vibración tiene su valor de base en el guardado');
const pjs = fs.readFileSync(path.join(J, 'src/principal.js'), 'utf8');
ok(pjs.includes("navigator.vibrate?.(10)") && pjs.includes('guardado.ajustes.vibrar !== false'), 'vibra solo si el ajuste lo deja');
ok(!/bc\.textContent = '[↻»]'/.test(pjs), 'el pedal ya no cambia letras sino íconos');
console.log(`controles-b7: ${n} comprobaciones en verde`);
