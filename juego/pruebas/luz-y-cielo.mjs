/* Run City · la luz, el cielo, el espejo y el aire (29‑dic‑2026, 0.72), en el navegador, esperando por estado. La pantalla es pequeña (240 × 500) para que,
   sin tarjeta gráfica, los cuadros salgan seguidos: el desenfoque compara un cuadro con el anterior:
   1 · calidad media junto al agua de Guatapé: el mapa de entorno del cielo está puesto, el agua refleja (el espejo dibuja) y, rodando, el
       desenfoque de movimiento se enciende;
   2 · con «menos movimiento», ni desenfoque ni motas que se muevan;
   3 · con calidad baja, el cielo va con lo mínimo (3 pasos, sin mapa de entorno) y no hay espejo, aire ni desenfoque.
   0 · al arrancar no hay nada del cielo abierto: sube solo si el equipo va a 30 ms o menos, y si con él pasa de 45, se suelta y no vuelve.
   Sin errores del sombreador en ninguna. Uso: node juego/pruebas/luz-y-cielo.mjs [arranque|media|quieto|baja] */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { servir } from '../herramientas/servidor.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const srv = await servir(0, path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..')), nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], ...(process.env.MC_CHROMIUM ? { executablePath: process.env.MC_CHROMIUM } : {}) });
const caso = async (nombre, ajustes, revisar) => {
  const p = await (await nav.newContext({ viewport: { width: 240, height: 500 }, deviceScaleFactor: 1, locale: 'es-CO' })).newPage(), errores = [];
  p.on('pageerror', e => errores.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) errores.push(m.text().slice(0, 300)); });
  await p.addInitScript(a => localStorage.setItem('runcity.v1', JSON.stringify({ prologoVisto: true, mundo: 'guatape', vehiculo: 'moto', comprados: ['foot', 'moto'], hora: 10, progreso: { v: 1, nivel: 1, xp: 0 }, ajustes: { clima: 'despejado', perspectiva: 'cercano', ...a } })), ajustes);
  await p.goto(srv.url + '/juego/?mundo=guatape&idioma=es&depurar'); await p.waitForFunction(() => window.RUN_CITY?.listo, null, { timeout: 120000 }); await p.locator('#p-jugar').click();
  await p.waitForFunction(() => { const e = window.RUN_CITY.estado(); return !e.portada && !e.pausa && e.pasos > 20; }, null, { timeout: 60000 });
  await revisar(p); assert.deepEqual(errores, [], 'sin errores del sombreador'); await p.context().close(); console.log('✓ ' + nombre);
};
const est = p => p.evaluate(() => { const R = window.RUN_CITY, e = R.estado(); return { cielo: e.cielo3, espejo: e.espejo, aire: e.aire, acabado: e.acabado, mov: R._acabado.mat?.uniforms.uMov.value.w || 0, v: R._jugador.e.velocidad }; });
const completo = p => p.evaluate(() => { const A = window.RUN_CITY._acabado; A._sube = true; A._medir = () => { A.paso = 'completo'; }; });
const rodar = async p => { await p.keyboard.down('KeyW'); await p.waitForFunction(() => window.RUN_CITY._jugador.e.velocidad > 4, null, { timeout: 40000 }); };
const casos = {
  arranque: () => caso('al arrancar, liviano: nada del cielo abierto hasta medir el equipo, y si no da, no sube', { calidad: 'media' }, async p => {
    const v = await p.evaluate(() => { const A = window.RUN_CITY._acabado, U = A.mat.uniforms, uno = A.extra; const medir = (ms, n) => { A._t0 = performance.now() - 9000; A._v = []; A._largos = 0; for (let i = 0; i < n; i++) { A._t = performance.now() - ms; A._medir(); } return !!A._sube; };
      A._noSube = false; A._sube = false; A.paso = 'completo'; const lento = medir(38, 60), rapido = medir(16, 140), otra = medir(50, 45), fin = [A.extra, A.paso, medir(16, 140)]; return { uno, vol: U.uHayVol.value, lento, rapido, otra, fin }; });
    assert.deepEqual(v, { uno: 0, vol: 0, lento: false, rapido: true, otra: false, fin: [0, 'completo', false] }); }),
  media: () => caso('media: el cielo alumbra, el agua refleja y la velocidad se siente', { calidad: 'media' }, async p => {
    /* el equipo de la prueba no tiene tarjeta gráfica: se fija el acabado completo, que un teléfono sostiene, para revisar lo que dibuja */
    await completo(p);
    await p.waitForFunction(() => { const e = window.RUN_CITY.estado(); return e.cielo3.entorno && e.espejo.cerca && e.espejo.k > 0.5 && e.espejo.dibujos > 0; }, null, { timeout: 60000 });
    await rodar(p); await p.keyboard.up('KeyW');   /* al soltar: en un equipo muy lento, a toda marcha la cámara salta más de 6 m por cuadro y el desenfoque se calla a propósito */
    await p.waitForFunction(() => window.RUN_CITY._acabado.mat.uniforms.uMov.value.w > 0, null, { timeout: 30000 }); }),
  quieto: () => caso('menos movimiento: sin desenfoque ni motas', { calidad: 'media', menosMovimiento: true }, async p => {
    await completo(p); await rodar(p);
    const e = await est(p); assert.equal(e.mov, 0); assert.equal(e.aire.k, 0); assert.ok(!e.aire.visible); await p.keyboard.up('KeyW'); }),
  baja: () => caso('baja: el cielo mínimo y nada más', { calidad: 'baja' }, async p => { await rodar(p); const e = await est(p); await p.keyboard.up('KeyW'); assert.equal(e.acabado, 'directo'); assert.ok(e.cielo.pasos === 3 && !e.cielo.entorno && !e.mov && !e.espejo.dibujos && !e.aire.visible, JSON.stringify(e)); })
};
try { for (const k of Object.keys(casos)) if (!process.argv[2] || process.argv[2] === k) await casos[k](); } finally { await nav.close(); await srv.cerrar?.(); }
process.exit(0);
