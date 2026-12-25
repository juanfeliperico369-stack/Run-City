#!/usr/bin/env node
/* Run City · graba la banda sonora en archivos, para oírla y medirla sin abrir el juego. Uso: node herramientas/oir-musica.mjs <carpeta> [tema…]
   Deja <tema>.wav y dice el pico, el volumen medio y cuánto tarda en armar los instrumentos. Pide Playwright. */
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { servir } from '../juego/herramientas/servidor.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'), [sal, ...ids] = process.argv.slice(2); if (!sal) { console.error('Uso: oir-musica.mjs <carpeta> [tema…]'); process.exit(1); }
const P = JSON.parse(fs.readFileSync(new URL('../contenido/run-city/musica.json', import.meta.url))), srv = await servir(0), nav = await chromium.launch(); fs.mkdirSync(sal, { recursive: true });
const uno = async T => {
  const p = await nav.newPage(); await p.goto(srv.url + '/privacidad.html');
  const r = await p.evaluate(async T => {
    const { Banda } = await import('/juego/src/musica.js'), D = 240 / T.bpm, c = new OfflineAudioContext(2, Math.ceil(44100 * (D * 32 + 1.5)), 44100), b = new Banda(c, c.destination), a = performance.now(); let n = 0; const nota = b.nota.bind(b); b.nota = (...x) => { n++; nota(...x); };
    b.intensidad(1, 0, .01); for (let i = 0; i < 32; i++) b.compas(T, i, .05 + i * D); b.intensidad(2, D * 12); b.intensidad(0, D * 20); b.intensidad(2, D * 24);
    const ms = performance.now() - a, o = await c.startRendering(), L = o.getChannelData(0), R = o.getChannelData(1); let pico = 0, s = 0; const d = new Int16Array(L.length * 2);
    for (let i = 0; i < L.length; i++) { pico = Math.max(pico, Math.abs(L[i]), Math.abs(R[i])); s += L[i] ** 2; d[i * 2] = Math.max(-1, Math.min(1, L[i] * .58)) * 32767; d[i * 2 + 1] = Math.max(-1, Math.min(1, R[i] * .58)) * 32767; }
    let bin = ''; const u = new Uint8Array(d.buffer); for (let i = 0; i < u.length; i += 32768) bin += String.fromCharCode(...u.subarray(i, i + 32768)); return { pico, rms: Math.sqrt(s / L.length), ms, seg: L.length / 44100, notas: n, b64: btoa(bin) };
  }, T); await p.close();
  const d = Buffer.from(r.b64, 'base64'), h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + d.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(44100, 24); h.writeUInt32LE(176400, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(d.length, 40);
  fs.writeFileSync(path.join(sal, T.id + '.wav'), Buffer.concat([h, d])); console.log(T.id.padEnd(10), `pico ${r.pico.toFixed(2)} · medio ${(20 * Math.log10(r.rms)).toFixed(1)} dB · ${r.seg.toFixed(0)} s · ${(r.notas / r.seg).toFixed(0)} notas/s · instrumentos ${r.ms.toFixed(0)} ms`);
};
const L = P.temas.filter(t => !ids.length || ids.includes(t.id)); for (let i = 0; i < L.length; i += 3) await Promise.all(L.slice(i, i + 3).map(uno)); await nav.close(); await srv.cerrar();
