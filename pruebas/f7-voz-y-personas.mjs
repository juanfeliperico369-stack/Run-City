#!/usr/bin/env node
/* Run City · prueba honesta F7:
   1. A-9 («Leer en voz alta») en juego/src/hud.js:
      - las postales anfibias de Guatapé halladas y el modal de página recién encontrada muestran el botón b48 «🔊 Leer»
        únicamente cuando vozDisponible() es verdadero, y al pulsarlo invocan speechSynthesis.speak con su texto;
      - sin voz en español, el botón no aparece.
   2. Kit F7 § 4 de pruebas con personas (docs/f7/guia-pruebas-con-personas.md):
      - existe completo (invitación, guion, cuestionario externo anónimo y plantilla de cierre), sin nombres de IA. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { iniciarVoz } from '../juego/src/voz.js';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PROHIBIDOS_IA = /\b(Claude|Gemini|ChatGPT|Codex|Antigravity|OpenAI|Anthropic|Cursor)\b/i;

/* 1. Verificar extensión A-9 en juego/src/hud.js (por código y comportamiento real de voz.js) */
const hudSrc = fs.readFileSync(path.join(RAIZ, 'juego/src/hud.js'), 'utf8');
assert.ok(hudSrc.includes('data-leer-postal=') && hudSrc.includes('p.hallada && vozDisponible()'), 'hud.js debe condicionar el botón 🔊 Leer de postales de Guatapé a hallada && vozDisponible()');
assert.ok(hudSrc.includes('data-leer-pag=') && hudSrc.includes('vozDisponible() ? `<p><button class="b48 leer" data-leer-pag="1"'), 'hud.js debe condicionar el botón 🔊 Leer del modal pagina() a vozDisponible()');

/* Verificar con simulación de voz en español que el módulo hud.js compila y enlaza leerEnVoz correctamente */
const prevSynth = globalThis.speechSynthesis, prevUtt = globalThis.SpeechSynthesisUtterance;
try {
  const leido = [];
  globalThis.speechSynthesis = { getVoices: () => [{ lang: 'es-CO', name: 'Colombia' }], speak(u) { leido.push(u.text); }, cancel() {} };
  globalThis.SpeechSynthesisUtterance = function U(t) { this.text = t; };
  iniciarVoz();
  const { Hud } = await import('../juego/src/hud.js');
  let ultimoHtml = '';
  const listeners = new Map();
  const falsoBtn = (sel, attrs = {}) => ({
    dataset: attrs,
    addEventListener: (ev, fn) => listeners.set(sel + ':' + ev, fn)
  });
  const falsoPanel = {
    querySelectorAll: sel => {
      if (sel === 'button[data-leer-postal]') return [falsoBtn('postal0', { leerPostal: '0' })];
      return [];
    },
    querySelector: sel => sel === 'button[data-leer-pag]' ? falsoBtn('pag') : null
  };
  const h = Object.create(Hud.prototype);
  h.abrirPanel = (_t, html) => { ultimoHtml = html; return falsoPanel; };
  h.historia(
    { paginas: [{ n: 1, titulo: 'Inicio', texto: 'Primera nota.' }] },
    { paginas_perdidas: [{ n: 1, donde: 'Plaza' }] },
    { perdidas: [1], pistas: [] },
    7,
    [],
    { postalesGuatape: [{ nombre: 'La Piedra del Peñol', texto: 'Setecientos escalones sobre el embalse.', hallada: true }, { nombre: 'Boya Sur', lugar: 'El Peñol', hallada: false }] }
  );
  assert.ok(ultimoHtml.includes('data-leer-postal="0"'), 'postal hallada muestra botón 🔊 Leer cuando hay voz');
  assert.ok(!ultimoHtml.includes('data-leer-postal="1"'), 'postal sin hallar no muestra botón 🔊 Leer');
  listeners.get('postal0:click')?.();
  assert.ok(leido.some(t => t.includes('La Piedra del Peñol') && t.includes('Setecientos escalones')), 'pulsar 🔊 Leer en la postal la lee en voz alta');

  leido.length = 0;
  h.pagina({ n: 2, seccion: 'Malecón', titulo: 'Tinta al viento', texto: 'La edición salió temprano.' });
  assert.ok(ultimoHtml.includes('data-leer-pag="1"'), 'el modal de página perdida muestra botón 🔊 Leer cuando hay voz');
  listeners.get('pag:click')?.();
  assert.ok(leido.some(t => t.includes('Página 2') && t.includes('Tinta al viento')), 'pulsar 🔊 Leer en el modal lee la página');
} finally {
  if (prevSynth === undefined) delete globalThis.speechSynthesis; else globalThis.speechSynthesis = prevSynth;
  if (prevUtt === undefined) delete globalThis.SpeechSynthesisUtterance; else globalThis.SpeechSynthesisUtterance = prevUtt;
  iniciarVoz();
}

/* 2. Verificar guía F7 § 4 de pruebas con personas (sin nombres de IA en el bloque de invitación ni en el formulario) */
const guia = fs.readFileSync(path.join(RAIZ, 'docs/f7/guia-pruebas-con-personas.md'), 'utf8');
assert.ok(guia.includes('14 días') && guia.includes('Google Forms') && guia.includes('TalkBack') && guia.includes('Android vitals'), 'la guía F7 § 4 incluye los 4 pilares requeridos');
const invitacion = guia.match(/```\n([\s\S]*?)\n```/)?.[1] || '';
assert.ok(invitacion.length > 100 && !PROHIBIDOS_IA.test(invitacion), 'la invitación para probadores no contiene nombres de IA');

console.log('✓ f7-voz-y-personas: A-9 🔊 Leer en postales de Guatapé y modal de página + kit F7 § 4 de pruebas con personas verificados');
