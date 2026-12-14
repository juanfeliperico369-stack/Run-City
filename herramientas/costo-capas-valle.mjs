#!/usr/bin/env node
/* Run City · cuánto cuesta cada parte del dibujo en un punto del valle (6‑dic, la pasada de rendimiento). NO es una prueba: con el juego
   quieto, mide 40 cuadros con todo y 40 sin cada parte (la esconde en vivo y la vuelve a mostrar), más dos casos: la sombra quieta
   (el mapa de sombras sin rehacer) y la mitad de los píxeles. Navegador de 412 × 860 con SwiftShader y la CPU 4× más lenta.
   Así salió que el valle lo frena el llenado de píxeles y que los edificios eran casi la mitad del cuadro (informe del 6‑dic en
   docs/informes/). La diferencia de menos de ~50 ms entre dos casos es ruido: repite «todo» al final para verlo.
   Uso: node herramientas/costo-capas-valle.mjs [punto=centro|poblado|bello|palmas] [calidad=media] [perspectiva=maqueta|cercano] [salida.json] */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const [punto = 'bello', calidad = 'media', perspectiva = 'cercano', salida = null] = process.argv.slice(2);
const { servir } = await import(path.join(RAIZ, 'juego/herramientas/servidor.mjs'));
const { chromium } = createRequire(path.join(RAIZ, 'juego/pruebas/valle.mjs'))('playwright');
const PUNTOS = { centro: [14540.2, 25957.7], poblado: [13513.6, 21840.7], bello: [16158.1, 34954.5], palmas: [17882.97, 15360.33] };
const pos = PUNTOS[punto]; if (!pos) { console.error('Punto desconocido: ' + punto); process.exit(1); }
const CASOS = [
  ['todo', null], ['sin edificios', 'edificios'], ['sin fachadas de detalle', 'fachadas'], ['sin fantasmas', 'edificios-fantasma|oclusion-fantasma'], ['sin relieve', 'relieve'],
  ['sin vías', 'vias'], ['sin agua', 'agua'], ['sin decorado', 'decorado'], ['sin hitos', 'hitos|puentes'], ['sin silueta', 'silueta'],
  ['sin gente', 'peatones-ambiente|perros-ambiente|palomas|gaviotas|particulas'], ['sin pasto', 'pasto|flores'], ['sin carros', 'Carros|Trafico'],
  /* (14‑dic, A8) lo que llegó después de la pasada del 6‑dic: lo lejano (A4), los muros y las barandas, el tráfico vivo (B6) y los trenes */
  ['sin lo lejano', 'valle-lejano|lejos'], ['sin muros ni barandas', 'bordes'], ['sin tráfico vivo', 'trafico-vivo|semaforos-'], ['sin trenes', 'trenes|cabinas'],
  ['sombra quieta', 'SOMBRA'], ['mitad de píxeles', 'PIXELES'], ['todo (otra vez)', null]];
const srv = await servir(0), nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-precise-memory-info'] });
const res = [];
try {
  const ctx = await nav.newContext({ viewport: { width: 412, height: 860 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const p = await ctx.newPage(), cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await p.addInitScript(({ pos, calidad, perspectiva }) => { if (!sessionStorage.getItem('qa')) { sessionStorage.setItem('qa', '1'); localStorage.setItem('runcity.v1', JSON.stringify({ mundo: 'valle', posValle: pos, prologoVisto: true, prologo: { terminado: true }, ajustes: { calidad, perspectiva, hora: 'dia', clima: 'despejado', sonido: false, manejo: 'libre' } })); } }, { pos, calidad, perspectiva });
  await p.goto(srv.url + '/juego/?mundo=valle&depurar&resolucion=fija'); await p.waitForFunction(() => window.RUN_CITY?.listo, null, { timeout: 240000 }); await p.locator('#p-jugar').tap();
  await p.waitForFunction(() => { const e = window.RUN_CITY.estado(); return !e.portada && !e.pausa && e.sectores.length >= 4 && e.dibujos > 1 && e.pasos > 30; }, null, { timeout: 240000 });
  /* que termine de armar lo cercano antes de medir */
  await p.waitForFunction(() => { const e = window.RUN_CITY.estado(); return e.fachadas >= 1; }, null, { timeout: 60000 }).catch(() => {});
  for (const [nombre, patron] of CASOS) {
    const r = await p.evaluate(async (patron) => {
      const R = window.RUN_CITY, esc = R._escena, rnd = R._render, cambiados = [];
      const re = patron && !['SOMBRA', 'PIXELES'].includes(patron) ? new RegExp('^(' + patron + ')$') : null;
      if (re) esc.traverse(o => { if (re.test(o.name) && o.visible) { o.visible = false; cambiados.push(o); } });
      const pr = rnd.getPixelRatio();
      if (patron === 'SOMBRA') rnd.shadowMap.autoUpdate = false;
      if (patron === 'PIXELES') rnd.setPixelRatio(pr * Math.SQRT1_2);
      const a = await new Promise(ok => { const x = []; let ant = null; const f = t => { if (ant !== null) x.push(t - ant); ant = t; if (x.length < 40) requestAnimationFrame(f); else ok(x); }; requestAnimationFrame(f); });
      const tri = rnd.info.render.triangles, llamadas = rnd.info.render.calls;
      for (const o of cambiados) o.visible = true;
      if (patron === 'SOMBRA') rnd.shadowMap.autoUpdate = true;
      if (patron === 'PIXELES') rnd.setPixelRatio(pr);
      const s = a.slice(5).sort((x, y) => x - y);
      return { escondidos: cambiados.length, p50: s[Math.floor(s.length / 2)], p90: s[Math.floor(s.length * 0.9)], llamadas, triangulos: tri };
    }, patron);
    res.push({ caso: nombre, ...r });
    console.log(nombre.padEnd(24), 'escondidos', String(r.escondidos).padStart(4), '· p50', r.p50.toFixed(0).padStart(5), 'ms · p90', r.p90.toFixed(0).padStart(5), 'ms · llamadas', r.llamadas, '· triángulos', r.triangulos);
  }
} finally { await nav.close(); await srv.cerrar?.(); }
if (salida) fs.writeFileSync(salida, JSON.stringify({ fecha: new Date().toISOString(), punto, calidad, perspectiva, res }, null, 1));
process.exit(0);
