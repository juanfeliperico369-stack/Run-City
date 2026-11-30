#!/usr/bin/env node
/* Run City · el logo a PNG (30‑nov‑2026): convierte arte/logo/emblema.svg en los íconos de la web (arte/logo/icono-192.png e
   icono-512.png, que copia herramientas/pwa/preparar.py) y en los de Android (ic_launcher, ic_launcher_round e
   ic_launcher_foreground en sus cinco densidades). Con Chromium (Playwright). Uso: node herramientas/logo/generar.mjs */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const { chromium } = createRequire(import.meta.url)('playwright');
const svg = fs.readFileSync(path.join(RAIZ, 'arte/logo/emblema.svg'), 'utf8');
const RES = path.join(RAIZ, 'herramientas/android/android/app/src/main/res');
const nav = await chromium.launch(), p = await nav.newPage();
/* forma: 'cuadro' (lleno, para la web y el primer plano adaptable), 'redondeado' (el ícono de siempre) o 'circulo' */
async function png(tam, forma, salida) {
  const radio = forma === 'circulo' ? '50%' : forma === 'redondeado' ? '22%' : '0';
  await p.setViewportSize({ width: tam, height: tam });
  await p.setContent(`<html><body style="margin:0;background:transparent"><div style="width:${tam}px;height:${tam}px;border-radius:${radio};overflow:hidden">${svg.replace('<svg ', `<svg width="${tam}" height="${tam}" `)}</div></body></html>`);
  await p.screenshot({ path: salida, omitBackground: true, clip: { x: 0, y: 0, width: tam, height: tam } });
}
await png(192, 'cuadro', path.join(RAIZ, 'arte/logo/icono-192.png'));
await png(512, 'cuadro', path.join(RAIZ, 'arte/logo/icono-512.png'));
for (const [d, n] of [['mdpi', 48], ['hdpi', 72], ['xhdpi', 96], ['xxhdpi', 144], ['xxxhdpi', 192]]) {
  await png(n, 'redondeado', path.join(RES, `mipmap-${d}/ic_launcher.png`));
  await png(n, 'circulo', path.join(RES, `mipmap-${d}/ic_launcher_round.png`));
  await png(Math.round(n * 2.25), 'cuadro', path.join(RES, `mipmap-${d}/ic_launcher_foreground.png`));
}
fs.copyFileSync(path.join(RAIZ, 'arte/logo/emblema.svg'), path.join(RAIZ, 'juego/emblema.svg'));   /* la portada y la pestaña */
await nav.close();
console.log('✓ el logo: 2 íconos de la web, 15 de Android y el emblema de la portada');
