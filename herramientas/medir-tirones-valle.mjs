#!/usr/bin/env node
/* Run City · los tirones al andar por el valle (14‑dic‑2026, A8). NO es una prueba: pone al repartidor en un punto con el guardado (sin
   teletransportes en el juego), lo hace andar con la W y mide, cuadro por cuadro, el JavaScript del cuadro (el callback de
   requestAnimationFrame) y cuánto se fue en cada parte: la red del tráfico vivo (_red, y dentro _cerrarEncontrados), su paso, la
   obra de los sectores (mundo.actualizar y _avanzarObra), el dibujo (render.render), el GPS, el jugador, el tráfico y la gente.
   Navegador de 412 × 860 con SwiftShader y la CPU 4× más lenta, como un celular modesto. Dice los totales y cada cuadro de más de
   60 ms con lo que tuvo adentro, y los programas de sombreado nuevos de ese cuadro (un salto de programas es una compilación).
   Los números sirven para comparar antes y después en la misma máquina, no son los de un celular.
   Así salió en el 14‑dic que el salto al cruzar de sector era la obra del detalle (sus bordes, de un tirón) y la red del tráfico.
   Desde el 21‑dic (Fase 3) compara al final la red del tráfico rehecha por partes con la rehecha entera: deben dar lo mismo.
   Uso: node herramientas/medir-tirones-valle.mjs [punto=poblado|centro|bello|palmas] [cuadros=150] [salida.json] */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const [punto = 'poblado', nCuadros = '150', salida = null] = process.argv.slice(2);
const { servir } = await import(path.join(RAIZ, 'juego/herramientas/servidor.mjs'));
const { chromium } = createRequire(path.join(RAIZ, 'juego/pruebas/valle.mjs'))('playwright');
/* los mismos puntos de medir-cuadro-valle.mjs: el Centro, El Poblado, Bello y la bajada de Las Palmas */
const PUNTOS = { centro: [14540.2, 25957.7], poblado: [13513.6, 21840.7], bello: [16158.1, 34954.5], palmas: [17882.97, 15360.33] };
const pos = PUNTOS[punto]; if (!pos) { console.error('Punto desconocido: ' + punto); process.exit(1); }
const N = Math.max(10, Number(nCuadros) || 150), LARGO = 60;
/* lo que se envuelve: [objeto de RUN_CITY, método, nombre] */
const PARTES = [['_vivo', '_red', 'red'], ['_vivo', '_cerrarEncontrados', 'cerrar'], ['_vivo', 'paso', 'vivo'], ['_mundo', 'actualizar', 'mundo'], ['_mundo', '_avanzarObra', 'obra'],
  ['_render', 'render', 'dibujo'], ['_gps', 'dibujar', 'gps'], ['_jugador', 'paso', 'jugador'], ['_trafico', 'paso', 'trafico'], ['_personas', 'paso', 'gente']];
const srv = await servir(0), nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let res = null;
try {
  const ctx = await nav.newContext({ viewport: { width: 412, height: 860 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const p = await ctx.newPage(), cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const errores = []; p.on('pageerror', e => errores.push(String(e)));
  await p.addInitScript(pos => {
    if (!sessionStorage.getItem('qa')) { sessionStorage.setItem('qa', '1'); localStorage.setItem('runcity.v1', JSON.stringify({ mundo: 'valle', posValle: pos, prologoVisto: true })); }
    /* cada cuadro: su JavaScript y lo que sumó cada parte envuelta */
    const raf = window.requestAnimationFrame.bind(window); window.__cuadros = []; window.__partes = {};
    window.requestAnimationFrame = cb => raf(t => {
      window.__partes = {}; const a = performance.now();
      try { cb(t); } finally {
        if (window.__medir) { const I = window.RUN_CITY?._render?.info; window.__cuadros.push({ js: performance.now() - a, ...window.__partes, programas: I?.programs?.length ?? 0 }); }
      }
    });
  }, pos);
  await p.goto(srv.url + '/juego/?mundo=valle&depurar');
  await p.waitForFunction(() => window.RUN_CITY?.listo, null, { timeout: 240000 }); await p.locator('#p-jugar').tap();
  await p.waitForFunction(() => { const e = window.RUN_CITY.estado(); return !e.portada && !e.pausa && e.sectores.length >= 4 && e.dibujos > 1 && e.pasos > 30; }, null, { timeout: 240000 });
  await p.evaluate(PARTES => {
    for (const [o, k, nombre] of PARTES) {
      const obj = window.RUN_CITY[o]; if (!obj || typeof obj[k] !== 'function') continue;
      const f = obj[k].bind(obj);
      obj[k] = (...a) => { const t = performance.now(); try { return f(...a); } finally { window.__partes[nombre] = (window.__partes[nombre] || 0) + performance.now() - t; } };
    }
  }, PARTES);
  await p.keyboard.down('KeyW');
  let C; try { C = await p.evaluate(N => new Promise(ok => { window.__cuadros = []; window.__medir = true; const g = () => window.__cuadros.length >= N ? (window.__medir = false, ok(window.__cuadros)) : setTimeout(g, 200); g(); }), N); }
  finally { await p.keyboard.up('KeyW'); }
  const r = x => Math.round((x || 0) * 10) / 10, nombres = PARTES.map(q => q[2]);
  const pct = (a, q) => { const s = [...a].sort((x, y) => x - y); return s.length ? r(s[Math.min(s.length - 1, Math.ceil(s.length * q) - 1)]) : NaN; };
  const js = C.map(c => c.js);
  res = { fecha: new Date().toISOString(), punto, cuadros: C.length, js_ms: { p50: pct(js, 0.5), p95: pct(js, 0.95), max: r(Math.max(...js)) },
    totales_ms: Object.fromEntries(['js', ...nombres].map(k => [k, r(C.reduce((s, c) => s + (c[k] || 0), 0))])),
    peores_ms: Object.fromEntries(['js', ...nombres].map(k => [k, r(Math.max(0, ...C.map(c => c[k] || 0)))])),
    largos: C.map((c, i) => ({ i, ...c, programasNuevos: i ? c.programas - C[i - 1].programas : 0 })).filter(c => c.js > LARGO)
      .map(c => ({ cuadro: c.i, js: r(c.js), ...Object.fromEntries(nombres.filter(k => c[k] > 3).map(k => [k, r(c[k])])), ...(c.programasNuevos ? { programasNuevos: c.programasNuevos } : {}) })),
    errores };
  /* (21‑dic, Fase 3) la red del tráfico se rehace por partes: aquí se comprueba que da lo mismo que rehacerla entera, carril por carril */
  res.redIgual = await p.evaluate(() => {
    const V = window.RUN_CITY._vivo; if (!V?.carriles) return null;
    const foto = () => [...V.carriles.values()].map(L => [L.id, L.cd, L.ch, L.s0, L.s1, L.interior, L.cdNodo, L.chNodo, L.cerrado].join()).sort().join(';') + '|' + V.cerradosBus;
    const antes = foto(); V.cortes.clear(); V.radios.clear(); V._gc = null; V._gcEn = null; V._gcMu = null; V.cargados = -1; V.tRed = 0;
    const t = performance.now(); V._red(); return { igual: foto() === antes, carriles: V.carriles.size, cerrados: V.cerrados, entera_ms: Math.round(performance.now() - t) };
  });
  console.log(punto, '·', C.length, 'cuadros · JS por cuadro p50', res.js_ms.p50, 'ms, p95', res.js_ms.p95, 'ms, el peor', res.js_ms.max, 'ms');
  console.log('  totales (ms):', Object.entries(res.totales_ms).map(([k, v]) => k + ' ' + v).join(' · '));
  console.log('  el peor cuadro de cada parte (ms):', Object.entries(res.peores_ms).map(([k, v]) => k + ' ' + v).join(' · '));
  for (const c of res.largos) console.log('  cuadro', c.cuadro, JSON.stringify(c));
  if (res.redIgual) console.log('  la red por partes', res.redIgual.igual ? 'da lo mismo que rehacerla entera' : '¡NO da lo mismo que rehacerla entera!', '(' + res.redIgual.carriles + ' carriles, ' + res.redIgual.cerrados + ' cerrados; rehacerla entera:', res.redIgual.entera_ms, 'ms)');
  if (errores.length) console.log('  errores de la página:', errores.slice(0, 3).join(' | '));
} finally { await nav.close(); await srv.cerrar?.(); }
if (salida && res) fs.writeFileSync(salida, JSON.stringify(res, null, 1));
process.exit(0);
