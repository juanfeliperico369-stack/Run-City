#!/usr/bin/env node
/* Run City · medir el cuadro en el valle (6‑dic, la pasada de rendimiento del § 6 de docs/RONDA-6DIC-NOCHE.md). NO es una prueba:
   pone al repartidor en cada punto con el guardado (sin teletransportes en el juego) y mide 60 cuadros quieto y 60 andando con la W.
   Navegador de 412 × 860 con SwiftShader y la CPU 4× más lenta, como un celular modesto. Toma, por punto: el tiempo hasta poder jugar,
   las llamadas de dibujo y los triángulos (p95 y el peor), la memoria de JavaScript y el cuadro (p50, p95 y el peor, en ms).
   Los números sirven para comparar antes y después en la misma máquina, no son los de un celular.
   Uso: node herramientas/medir-cuadro-valle.mjs [calidad=media|auto|alta|baja] [perspectiva=maqueta|cercano] [salida.json] [--resolucion=fija|auto] [--puntos=centro,bello] */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2).filter(a => !a.startsWith('--')), [calidad = 'media', perspectiva = 'maqueta', salida = null] = args;
const resolucion = (process.argv.find(a => a.startsWith('--resolucion=')) || '').split('=')[1] || '';
const { servir } = await import(path.join(RAIZ, 'juego/herramientas/servidor.mjs'));
const { chromium } = createRequire(path.join(RAIZ, 'juego/pruebas/valle.mjs'))('playwright');
/* el Centro (la estación Parque Berrío), El Poblado, Bello y la bajada de Las Palmas */
const PUNTOS = { centro: [14540.2, 25957.7], poblado: [13513.6, 21840.7], bello: [16158.1, 34954.5], palmas: [17882.97, 15360.33] };
const pct = (a, q) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.ceil(s.length * q) - 1)] : NaN; };
const srv = await servir(0), nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-precise-memory-info'] });
const res = { fecha: new Date().toISOString(), calidad, perspectiva, resolucion: resolucion || 'la del juego', puntos: {} };
try {
  const solo = (process.argv.find(a => a.startsWith('--puntos=')) || '').split('=')[1];
  for (const [id, pos] of Object.entries(PUNTOS).filter(([k]) => !solo || solo.split(',').includes(k))) {
    const ctx = await nav.newContext({ viewport: { width: 412, height: 860 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    const p = await ctx.newPage(), cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const errores = []; p.on('pageerror', e => errores.push(String(e)));
    await p.addInitScript(({ pos, calidad, perspectiva }) => { if (!sessionStorage.getItem('qa')) { sessionStorage.setItem('qa', '1'); localStorage.setItem('runcity.v1', JSON.stringify({ mundo: 'valle', posValle: pos, prologoVisto: true, prologo: { terminado: true }, ajustes: { calidad, perspectiva, hora: 'dia', clima: 'despejado', sonido: false, manejo: 'libre' } })); } }, { pos, calidad, perspectiva });
    const t0 = Date.now();
    await p.goto(srv.url + '/juego/?mundo=valle' + (resolucion ? '&resolucion=' + resolucion : ''));
    await p.waitForFunction(() => window.RUN_CITY?.listo, null, { timeout: 240000 }); await p.locator('#p-jugar').tap();
    await p.waitForFunction(() => { const e = window.RUN_CITY.estado(); return !e.portada && !e.pausa && e.sectores.length >= 4 && e.dibujos > 1 && e.pasos > 30; }, null, { timeout: 240000 });
    const listo_s = (Date.now() - t0) / 1000;
    /* con la resolución dinámica, se mide cuando ya escogió su nivel (tres ventanas de 2 s, o el piso) */
    await p.waitForFunction(() => { const r = window.RUN_CITY.estado().resolucion; return !r.activo || r.ventanas >= 3 || r.nivel === 3; }, null, { timeout: 120000 }).catch(() => {});
    const muestrear = () => p.evaluate(() => new Promise(ok => { const a = []; let ant = performance.now(); const f = t => { const e = window.RUN_CITY.estado(); a.push({ dt: t - ant, d: e.dibujos, tri: e.triangulos, mem: e.memoria, sec: e.sectores.length, px: e.pixeles }); ant = t; if (a.length < 60) requestAnimationFrame(f); else ok(a); }; requestAnimationFrame(f); }));
    const quieto = await muestrear(); await p.keyboard.down('KeyW'); let mov; try { mov = await muestrear(); } finally { await p.keyboard.up('KeyW'); }
    const m = [...quieto, ...mov], dt = m.map(x => x.dt).filter(x => x > 0);
    res.puntos[id] = { listo_s, cuadros: m.length, sectores: Math.max(...m.map(x => x.sec)), pixeles: { min: Math.min(...m.map(x => x.px)), max: Math.max(...m.map(x => x.px)) },
      dibujos: { p95: pct(m.map(x => x.d), .95), max: Math.max(...m.map(x => x.d)) },
      triangulos: { p95: pct(m.map(x => x.tri), .95), max: Math.max(...m.map(x => x.tri)) },
      heap_MB: Math.max(...m.map(x => x.mem).filter(Number.isFinite)),
      dt_ms: { p50: pct(dt, .5), p95: pct(dt, .95), max: Math.max(...dt) }, errores };
    console.log(id, JSON.stringify(res.puntos[id]));
    await ctx.close();
  }
} finally { await nav.close(); await srv.cerrar?.(); }
if (salida) fs.writeFileSync(salida, JSON.stringify(res, null, 1));
process.exit(0);
