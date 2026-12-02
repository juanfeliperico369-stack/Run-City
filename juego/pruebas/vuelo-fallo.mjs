/* Run City · el viaje que no deja la partida a medias, en el navegador (§ 2c: la prueba es de Eón, #53; el Claude central la adaptó
   el 2‑dic al juego de hoy). Con toques reales y esperando por estado:
   1. el destino no carga después de salir (HTTP 503 real en su índice): la partida sigue en el origen y «Regresar al origen» la
      deja intacta, con el viaje cancelado;
   2. el destino no responde antes de salir: no se sale, se avisa y no queda ningún viaje pendiente. */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { servir } from '../herramientas/servidor.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const srv = await servir(0); let nav;
try {
  nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], ...(process.env.MC_CHROMIUM ? { executablePath: process.env.MC_CHROMIUM } : {}) });
  const pagina = async guardado => {
    const ctx = await nav.newContext({ viewport: { width: 412, height: 860 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }), p = await ctx.newPage();
    await p.addInitScript(g => { if (!sessionStorage.getItem('s')) { sessionStorage.setItem('s', '1'); localStorage.clear(); localStorage.setItem('runcity.v1', g); } }, JSON.stringify(guardado));
    await p.route('**/mundo/valle/ciudad/indice.json', r => r.request().method() === 'GET' ? r.fulfill({ status: 503, body: 'no disponible' }) : r.continue());
    return { ctx, p, leer: () => p.evaluate(() => JSON.parse(localStorage.getItem('runcity.v1'))) };
  };
  const jugar = async p => { await p.waitForFunction(() => window.RUN_CITY && window.RUN_CITY.listo, null, { timeout: 120000 }); await p.locator('#p-jugar').tap(); await p.waitForFunction(() => { const e = window.RUN_CITY.estado(); return !e.portada && e.sectores.length > 0; }, null, { timeout: 120000 }); };
  const base = { prologoVisto: true, paginas: 21, estrellas: 4, pos: [2575, 868], vehiculo: 'foot', ajustes: { sonido: false, hora: 'manana', clima: 'despejado' } };
  /* 1. el viaje salió y el destino no carga */
  {
    const { ctx, p, leer } = await pagina({ ...base, mundo: 'orbe', vueloSecuencia: 1, vuelo: { id: 1, origen: 'orbe', destino: 'valle' } });
    await p.goto(srv.url + '/juego/?mundo=valle');
    await p.locator('#vuelo-regresar').waitFor({ state: 'visible', timeout: 120000 });
    const g = await leer(); assert.equal(g.mundo, 'orbe'); assert.equal(g.vuelo.destino, 'valle'); assert.equal(g.paginas, 21); assert.equal(g.estrellas, 4);
    await p.locator('#vuelo-regresar').tap(); await p.waitForURL(/mundo=orbe/, { timeout: 30000 }); await jugar(p);
    const f = await leer(); assert.equal(f.mundo, 'orbe'); assert.equal(f.vuelo.id, 0); assert.equal(f.paginas, 21); assert.equal(f.estrellas, 4);
    console.log('✓ el destino no carga (HTTP 503): «Regresar al origen» deja la partida intacta y el viaje cancelado');
    await ctx.close();
  }
  /* 2. el destino no responde antes de salir: no se sale */
  {
    const { ctx, p, leer } = await pagina({ ...base, mundo: 'orbe' });
    await p.goto(srv.url + '/juego/'); await jugar(p);
    await p.waitForFunction(() => !document.getElementById('b-accion').hidden, null, { timeout: 30000 });
    await p.locator('#b-accion').tap();
    await p.waitForFunction(() => (document.getElementById('aviso')?.textContent || '').includes('Tu partida sigue aquí'), null, { timeout: 30000 });
    assert.ok(!p.url().includes('mundo=valle'), 'no salió: ' + p.url());
    const g = await leer(); assert.equal(g.mundo || 'orbe', 'orbe'); assert.ok(!g.vuelo || g.vuelo.id === 0, 'sin viaje pendiente: ' + JSON.stringify(g.vuelo));
    assert.ok(await p.evaluate(() => !window.RUN_CITY.estado().pausa), 'el juego no quedó en pausa');
    console.log('✓ el destino no responde antes de salir: no se sale, se avisa y no queda ningún viaje pendiente');
    await ctx.close();
  }
} finally { if (nav) await nav.close(); await srv.cerrar(); }
