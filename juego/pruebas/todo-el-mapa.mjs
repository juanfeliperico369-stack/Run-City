#!/usr/bin/env node
/* Run City · todo el mapa se juega (el autor, 14‑dic): «que no sea requisito volver a la vía», «debería poder tirarme por un
   barranco» y «que para buscar los lugares también haya un buscador». En el navegador, a 412 × 860 táctil, con esperas por estado:
   1. El buscador del mapa: se escribe parte de un nombre sin tildes, sale la lista de lugares que coinciden y un toque marca el destino.
      La red de calles del GPS llega con el nombre ya escrito (como con una conexión lenta): la lista suma los lugares nuevos sin
      rehacerse, y el resultado que se iba a tocar sigue siendo el mismo botón.
   2. «🚀 Ir aquí» a un punto del monte sin sectores: llega a ese punto (no a la calle más cercana) y pisa el relieve de su tesela.
   3. Ahí se queda: caminando por el monte durante 6 s de juego, el juego no lo devuelve a la vía (vueltasVia en 0) y sigue sobre
      el suelo.
   Uso: node juego/pruebas/todo-el-mapa.mjs */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { servir } from '../herramientas/servidor.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const srv = await servir(0), nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], ...(process.env.MC_CHROMIUM ? { executablePath: process.env.MC_CHROMIUM } : {}) });
const ctx = await nav.newContext({ viewport: { width: 412, height: 860 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }), p = await ctx.newPage();
const errores = []; p.on('pageerror', e => errores.push(String(e)));
const paso = t => console.error('· ' + t);
/* la red de calles del GPS del valle se retiene hasta que el nombre está escrito (paso 1) */
const RED = '**/valle/ciudad/red-gps.json'; let soltarRed; const redRetenida = new Promise(r => { soltarRed = r; });
await p.route(RED, async ruta => { await redRetenida; await ruta.continue().catch(() => {}); });
try {
  await p.goto(srv.url + '/juego/?mundo=valle&depurar&trafico=0');
  await p.waitForFunction(() => window.RUN_CITY && window.RUN_CITY.listo, null, { timeout: 180000 }); await p.locator('#p-jugar').tap();
  await p.waitForFunction(() => { const e = window.RUN_CITY.estado(); return !e.portada && !e.pausa && e.sectores.length > 0; }, null, { timeout: 180000 });

  paso('el juego abrió'); /* 1. el buscador */
  await p.locator('#b-gps').tap();
  await p.waitForFunction(() => document.querySelectorAll('#gps-lugar option').length > 3, null, { timeout: 60000 });
  const nombre = await p.evaluate(() => [...document.querySelectorAll('#gps-lugar option')].map(o => o.textContent).find(t => /[áéíóú]/i.test(t) && t.length > 6) || document.querySelectorAll('#gps-lugar option')[2].textContent);
  const parte = nombre.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().split(/\s+/).filter(w => w.length > 3).slice(-1)[0];
  await p.locator('#gps-buscar').fill(parte);
  await p.waitForFunction(() => !document.getElementById('gps-resultados').hidden && document.querySelectorAll('#gps-resultados button').length > 0, null, { timeout: 5000 });
  /* la red del GPS llega con el nombre ya escrito (se retuvo hasta aquí, como con una conexión lenta): la lista se pone al día sin
     rehacerse, y el resultado que el dedo iba a tocar sigue siendo el mismo botón, en su sitio */
  const primero = await p.locator('#gps-resultados button').first().elementHandle(), antes = await primero.textContent();
  assert.equal(await p.evaluate(() => !!window.RUN_CITY._gps.red), false, 'la red del GPS todavía no ha llegado');
  soltarRed(); await p.waitForFunction(() => !!window.RUN_CITY._gps.red, null, { timeout: 120000 }); await p.unroute(RED);
  assert.ok(await primero.evaluate(b => b.isConnected && b === document.querySelector('#gps-resultados button')), 'al llegar la red, el primer resultado es el mismo botón: ' + antes);
  const alto = await primero.evaluate(b => b.getBoundingClientRect().height);
  assert.ok(alto >= 44, 'cada resultado mide 44 px o más: ' + alto);
  const elegido = await p.locator('#gps-resultados button').first().textContent();
  await p.locator('#gps-resultados button').first().tap();
  await p.waitForFunction(n => { const g = window.RUN_CITY.estado().gps; return g.destino && (n.includes(g.destino) || g.destino.includes(n.split(' · ')[0].replace(/^(Barrio|Estación) · /, ''))); }, elegido, { timeout: 5000 });
  await p.locator('#panel-cerrar, [data-cerrar], #panel .cerrar').first().tap().catch(() => p.keyboard.press('Escape'));
  await p.waitForFunction(() => !window.RUN_CITY.estado().pausa, null, { timeout: 10000 }).catch(() => {});

  paso('buscador listo'); /* 2. «Ir aquí» al monte: el punto más cercano sin sector que tenga su tesela */
  const punto = await p.evaluate(async () => {
    const M = window.RUN_CITY._mundo, L = window.RUN_CITY._lejos, e = window.RUN_CITY.estado(); await L.preparar(); const T = L.indice.tamano_m;
    for (let r = 2; r < 60; r++) for (let a = 0; a < 24; a++) {
      const x = e.x + Math.cos(a / 24 * 6.2832) * r * 250, z = e.z + Math.sin(a / 24 * 6.2832) * r * 250;
      if (!M.idSector(x, z) && L.indice._set.has(Math.floor(x / T) + '_' + Math.floor(z / T))) return [Math.round(x), Math.round(z)];
    }
    return null;
  });
  assert.ok(punto, 'hay monte sin sectores, con su tesela'); paso('punto ' + punto);
  await p.evaluate(pt => window.RUN_CITY._gps.irAqui(pt, 'El monte'), punto);   // lo mismo que hace el botón «🚀 Ir aquí»
  await p.waitForFunction(d => { const e = window.RUN_CITY.estado(); return !e.pausa && Math.hypot(e.x - d[0], e.z - d[1]) < 30; }, punto, { timeout: 120000 });
  const llegada = await p.evaluate(() => { const j = window.RUN_CITY._jugador.e, L = window.RUN_CITY._lejos; return { x: j.x, z: j.z, y: j.y, suelo: L.alturaEn(j.x, j.z), t: j.tiempo }; });
  assert.ok(Number.isFinite(llegada.suelo) && Math.abs(llegada.y - llegada.suelo) < 1.5, 'pisa el relieve de la tesela: ' + JSON.stringify(llegada));

  paso('llegó: ' + JSON.stringify(llegada)); /* 3. se queda en el monte: camina 6 s de juego sin que lo devuelvan a la vía */
  await p.evaluate(() => document.activeElement?.blur?.());
  await p.keyboard.down('ArrowUp');
  await p.waitForFunction(t0 => window.RUN_CITY._jugador.e.tiempo > t0 + 6, llegada.t, { timeout: 120000 });
  await p.keyboard.up('ArrowUp');
  const fin = await p.evaluate(() => { const j = window.RUN_CITY._jugador.e, L = window.RUN_CITY._lejos, M = window.RUN_CITY._mundo; return { x: j.x, z: j.z, y: j.y, suelo: L.alturaEn(j.x, j.z), sector: M.idSector(j.x, j.z), vueltasVia: window.RUN_CITY.estado().vueltasVia }; });
  assert.equal(fin.vueltasVia, 0, 'el juego no lo devolvió a la vía');
  assert.ok(Math.hypot(fin.x - llegada.x, fin.z - llegada.z) > 3, 'caminó por el monte: ' + JSON.stringify([llegada, fin, await p.evaluate(() => { const j = window.RUN_CITY._jugador, e = window.RUN_CITY.estado(); return { pausa: e.pausa, vel: j.e.velocidad, muro: j.e.muroSuelo, veh: j.vehiculo?.id, foco: document.activeElement?.id || document.activeElement?.tagName }; })]));
  assert.ok(Math.hypot(fin.x - llegada.x, fin.z - llegada.z) < 120, 'sigue por donde caminaba: ' + JSON.stringify([llegada, fin]));
  if (!fin.sector) assert.ok(Number.isFinite(fin.suelo) && fin.y > fin.suelo - 1.5, 'sigue sobre el suelo del monte: ' + JSON.stringify(fin));
  assert.deepEqual(errores, []);
  console.log(`✓ todo el mapa: el buscador encuentra «${elegido}» con «${parte}»; «Ir aquí» deja al jugador en el monte (${punto}) sobre su tesela, y camina ${Math.round(Math.hypot(fin.x - llegada.x, fin.z - llegada.z))} m sin volver a la vía`);
} finally { soltarRed(); await nav.close(); await srv.cerrar(); }
