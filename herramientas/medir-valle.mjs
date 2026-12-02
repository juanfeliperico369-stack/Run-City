#!/usr/bin/env node
/* Run City · medir el juego en el valle (2‑dic), antes y después de tocar el rendimiento. NO es una prueba: pone al repartidor a
   mano en cada punto (?depurar) para medir siempre el mismo recorrido. Navegador de 412 × 860 con SwiftShader.
   - tirones: la ladera densa de Villa Hermosa, con la CPU 4× más lenta. Cuenta los cuadros dibujados y cuánto trabaja el mundo
     por cuadro (mundo.actualizar: p50, p95 y el peor). Con la 0.21.0: p95 de 33 ms y el peor de 100 ms; antes de armar los
     sectores en varios cuadros, de 390 a 436 y de 570 a 659 ms;
   - memoria: un viaje de Niquía a La Estrella (22 km) en 40 pasos. Cuenta los datos de sectores que guarda el juego, sus nodos
     y la memoria de JavaScript. Con la 0.21.1, entre 52 y 102 sectores y menos de 110 MB; antes crecía sin tope (542 sectores y
     194 MB al final).
   Uso: node herramientas/medir-valle.mjs tirones|memoria */
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const { servir } = await import(path.join(RAIZ, 'juego/herramientas/servidor.mjs'));
const { chromium } = createRequire(path.join(RAIZ, 'juego/pruebas/valle.mjs'))('playwright');
const modo = process.argv[2];
if (!['tirones', 'memoria'].includes(modo)) { console.error('Uso: node herramientas/medir-valle.mjs tirones|memoria'); process.exit(1); }

const srv = await servir(0), nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-precise-memory-info', '--js-flags=--expose-gc'] });
const ctx = await nav.newContext({ viewport: { width: 412, height: 860 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }), p = await ctx.newPage();
const inicio = modo === 'tirones' ? [17600, 25000] : [17276, 35746];
const g = { prologoVisto: true, mundo: 'valle', posValle: inicio, vehiculo: 'foot', comprados: ['foot'], ajustes: { hora: 'dia', clima: 'despejado', perspectiva: 'maqueta' } };
await p.addInitScript(g => { if (!sessionStorage.getItem('s')) { sessionStorage.setItem('s', '1'); localStorage.clear(); localStorage.setItem('runcity.v1', g); } }, JSON.stringify(g));
await p.goto(srv.url + '/juego/?mundo=valle&depurar&trafico=0');
await p.waitForFunction(() => window.RUN_CITY && window.RUN_CITY.listo, null, { timeout: 240000 });
await p.locator('#p-jugar').tap();
await p.waitForFunction(() => { const e = window.RUN_CITY.estado(); return !e.portada && e.sectores.length >= 6; }, null, { timeout: 240000 });
const poner = ([x, z]) => p.evaluate(([x, z]) => { const J = window.RUN_CITY._jugador; J.e.x = x; J.e.z = z; J.prev = { ...J.e }; }, [x, z]);
try {
  if (modo === 'tirones') {
    const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await p.evaluate(() => { const M = window.RUN_CITY._mundo, A = M.actualizar.bind(M); window.__a = []; M.actualizar = (x, z, b) => { const t = performance.now(); const r = A(x, z, b); window.__a.push(performance.now() - t); return r; }; });
    for (const punto of [[17600, 25000], [17900, 25300], [18200, 25200], [18500, 24800], [18200, 24400], [17800, 24200], [17400, 24500], [17200, 24900]]) { await poner(punto); await p.waitForTimeout(6000); }
    const a = (await p.evaluate(() => window.__a)).sort((x, y) => x - y), q = k => a[Math.min(a.length - 1, Math.floor(a.length * k))];
    const armados = await p.evaluate(() => window.RUN_CITY._mundo.stats.construidos);
    console.log(`tirones (CPU 4×, Villa Hermosa, 8 puntos × 6 s): ${a.length} cuadros; el mundo por cuadro: p50 ${q(0.5).toFixed(1)} ms, p95 ${q(0.95).toFixed(1)} ms, el peor ${a[a.length - 1].toFixed(0)} ms; ${armados} sectores armados`);
  } else {
    const A = [[17276, 35746], [8223, 15248]], pasos = 40;
    for (let k = 0; k <= pasos; k++) {
      const x = A[0][0] + (A[1][0] - A[0][0]) * k / pasos, z = A[0][1] + (A[1][1] - A[0][1]) * k / pasos; await poner([x, z]); await p.waitForTimeout(2500);
      if (k % 8 === 0 || k === pasos) {
        const m = await p.evaluate(() => { if (window.gc) window.gc(); const M = window.RUN_CITY._mundo; return { heap_MB: Math.round(performance.memory.usedJSHeapSize / 1048576), datos: M.datos.size, nodos: M.nodos.size, armados: M.sectores.size }; });
        console.log(JSON.stringify({ km: +(Math.hypot(x - A[0][0], z - A[0][1]) / 1000).toFixed(1), ...m }));
      }
    }
  }
} finally { await nav.close(); srv.cerrar(); }
