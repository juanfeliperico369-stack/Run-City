/* Una partida por modo desde la llegada de Guatapé: controles reales, sin
 * capturas. Las cifras de Chromium con CPU simulada no certifican un celular. */
import assert from 'node:assert/strict';
import path from 'node:path';
import { createRequire } from 'node:module';
import { servir } from '../herramientas/servidor.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const srv = await servir(0);
const anterior = process.env.EON_BASE_ANTES ? await servir(0, path.resolve(process.env.EON_BASE_ANTES)) : null;
let nav;
const resumen = [];
try {
  nav = await chromium.launch({ ...(process.env.MC_CHROMIUM ? { executablePath: process.env.MC_CHROMIUM } : {}), args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const casos = [{ nombre: 'sin-gente', habilitada: false, srv }, ...(anterior ? [{ nombre: 'antes', habilitada: true, srv: anterior }] : []), { nombre: 'ahora', habilitada: true, srv }];
  for (const { nombre, habilitada, srv: fuente } of casos) {
    const ctx = await nav.newContext({ viewport: { width: 412, height: 860 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
    const p = await ctx.newPage(), errores = [];
    p.on('pageerror', e => errores.push(String(e)));
    const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await p.goto(fuente.url + '/juego/?mundo=guatape' + (habilitada ? '' : '&cine=0'));
    await p.waitForFunction(() => window.RUN_CITY?.listo, null, { timeout: 180000 });
    await p.locator('#p-jugar').tap();
    for (let i = 0; i < 4; i++) {
      if (!await p.evaluate(() => window.RUN_CITY.estado().pausa && !document.querySelector('#panel').hidden)) break;
      await p.locator('#panel-cerrar').tap();
    }
    await p.waitForFunction(() => { const e = window.RUN_CITY.estado(); return !e.portada && !e.pausa && e.pasos > 30; }, null, { timeout: 180000 });
    if (habilitada) await p.waitForFunction(() => window.RUN_CITY.estado().cine.peatones > 0, null, { timeout: 120000 });
    const inicial = await p.evaluate(() => window.RUN_CITY.estado());
    assert.equal(inicial.mundo, 'guatape');
    assert.equal(inicial.cine.gente, habilitada);
    assert.equal(inicial.cine.activo, false, 'la luz y el cielo cinematográficos siguen apagados');
    if (!habilitada) assert.equal(inicial.cine.peatones, 0);
    const muestra = await p.evaluate(() => new Promise(resolve => {
      const cuadros = []; let anterior = null;
      function cuadro(t) { if (anterior !== null) { const e = window.RUN_CITY.estado(); cuadros.push({ ms: t - anterior, dibujos: e.dibujos }); } anterior = t; if (cuadros.length < 60) requestAnimationFrame(cuadro); else resolve(cuadros); }
      requestAnimationFrame(cuadro);
    }));
    const antesDeRodar = await p.evaluate(() => window.RUN_CITY.estado());
    await p.keyboard.down('KeyW');
    try { await p.waitForFunction(n => window.RUN_CITY.estado().pasos >= n + 90, antesDeRodar.pasos, { timeout: 120000 }); }
    finally { await p.keyboard.up('KeyW'); }
    const fin = await p.evaluate(() => window.RUN_CITY.estado());
    assert.equal(fin.fallos, 0, fin.ultimoFallo); assert.deepEqual(errores, []);
    assert.ok(Math.hypot(fin.x - antesDeRodar.x, fin.z - antesDeRodar.z) > .5, 'la tecla debe mover al jugador');
    const percentil = (a, q) => [...a].sort((x, y) => x - y)[Math.ceil(a.length * q) - 1];
    resumen.push({ nombre, habilitada, personas: fin.cine.peatones, perros: fin.cine.perros, dibujosP95: percentil(muestra.map(x => x.dibujos), .95), cuadroMsP50: +percentil(muestra.map(x => x.ms), .5).toFixed(1), cuadroMsP95: +percentil(muestra.map(x => x.ms), .95).toFixed(1), pasos: fin.pasos - antesDeRodar.pasos, distancia: +Math.hypot(fin.x - antesDeRodar.x, fin.z - antesDeRodar.z).toFixed(2) });
    await ctx.close();
  }
  console.log('GUATAPE-VIDA ' + JSON.stringify(resumen));
} finally { if (nav) await nav.close(); if (anterior) await anterior.cerrar(); await srv.cerrar(); }
