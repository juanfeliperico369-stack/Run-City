#!/usr/bin/env node
/* Run City · el monte con vegetación (0.49), en el navegador a 412 × 860. Prueba honesta: la partida empieza donde la deja el
   guardado, en el corredor de Las Palmas, a 60 m del monte (fuera de lo craqueado, sin casas), y se espera por estado. Revisa:
   1. fuera de los sectores, sobre el relieve de las teselas, crecen árboles, arbustos y piedras alrededor del jugador;
   2. nada crece dentro de un sector (allá manda el verde del valle) y todo queda sobre el suelo de su tesela (a menos de 1 m);
   3. lo sembrado es siempre igual (la misma celda da lo mismo dos veces) y no pasa del tope de cada modelo;
   4. son 6 mallas instanciadas con el material del decorado (el corte de la cámara incluido);
   5. en Orbe no hay monte (no hay teselas de relieve).
   Sin errores de la página.
   Uso: node juego/pruebas/monte.mjs [carpeta-de-capturas] */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { servir } from '../herramientas/servidor.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const PALMAS = [19733, 14990];   /* dentro de un sector del corredor; a 60 m, en 11 de 16 rumbos, el monte sin edificios */
const capturas = process.argv[2] ? path.resolve(process.argv[2]) : null; if (capturas) fs.mkdirSync(capturas, { recursive: true });
const srv = await servir(0), nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], ...(process.env.MC_CHROMIUM ? { executablePath: process.env.MC_CHROMIUM } : {}) });
const errores = [];
async function partida(guardado, url) {
  const p = await (await nav.newContext({ viewport: { width: 412, height: 860 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true })).newPage();
  p.on('pageerror', e => errores.push(String(e)));
  p.on('console', m => { if (m.type() === 'error') errores.push(m.type() + ': ' + m.text().slice(0, 300)); });
  await p.addInitScript(g => { if (!sessionStorage.getItem('t')) { sessionStorage.setItem('t', '1'); localStorage.clear(); localStorage.setItem('runcity.v1', JSON.stringify(g)); } }, guardado);
  await p.goto(srv.url + url); await p.waitForFunction(() => window.RUN_CITY?.listo, null, { timeout: 180000 });
  await p.locator('#p-jugar').tap();
  await p.waitForFunction(() => { const e = window.RUN_CITY.estado(); return !e.portada && e.sectores.length > 3; }, null, { timeout: 180000 });
  for (let k = 0; k < 4 && await p.evaluate(() => window.RUN_CITY.estado().pausa); k++) await p.locator('#panel-cerrar').tap().catch(() => {});
  return p;
}
const BASE = { prologoVisto: true, prologo: { terminado: true }, viajeLlegada: true, vehiculo: 'foot', comprados: ['foot'], valleVistos: ['llegada_rionegro_eleccion', 'mirador_valle_despeje', 'bienvenida_gomez_hojas'], acto1: { v: 2, paso: 99 }, ajustes: { calidad: 'baja', hora: 'dia', clima: 'despejado', sonido: false } };
try {
  /* 1 a 4. en Las Palmas */
  const p = await partida({ ...BASE, mundo: 'valle', posValle: PALMAS }, '/juego/?mundo=valle&depurar');
  await p.waitForFunction(() => { const m = window.RUN_CITY.estado().monte; return m && m.activo && m.arboles + m.arbustos + m.piedras > 20 && m.pendientes === 0; }, null, { timeout: 180000 });
  const R = await p.evaluate(() => {
    const RC = window.RUN_CITY, Mo = RC._monte, M = RC._mundo, malos = [], porModelo = {};
    let n = 0, lejosSuelo = 0;
    for (const [k, c] of Mo.celdas) for (const [nombre, x, y, z, , esc] of c) {
      n++; porModelo[nombre] = (porModelo[nombre] || 0) + 1;
      if (M.idSector(x, z)) malos.push(nombre + ' dentro del sector ' + M.idSector(x, z) + ' (celda ' + k + ')');
      const s = M.sueloFuera(x, z); if (s == null) continue;
      const hundido = nombre === 'piedra' ? 0.25 * esc : 0.3; lejosSuelo = Math.max(lejosSuelo, Math.abs(y + hundido - s));
    }
    /* la misma celda, sembrada otra vez, da lo mismo */
    const [k0] = [...Mo.celdas.keys()].filter(k => Mo.celdas.get(k).length), [i, j] = k0.split(',').map(Number);
    const igual = JSON.stringify(Mo._celda(i, j)) === JSON.stringify(Mo.celdas.get(k0));
    const mallas = RC._escena.children.filter(o => o.isInstancedMesh && /^monte-/.test(o.name));
    return { estado: RC.estado().monte, n, porModelo, malos, lejosSuelo, igual, mallas: mallas.map(m => ({ nombre: m.name, count: m.count, max: m.instanceMatrix.count, mat: m.material === M.mat.plano })) };
  });
  assert.deepEqual(R.malos, [], 'nada del monte crece dentro de un sector');
  assert.ok(R.lejosSuelo < 1, 'todo queda sobre el suelo de su tesela: ' + R.lejosSuelo.toFixed(2) + ' m');
  assert.ok(R.igual, 'la misma celda da lo mismo dos veces');
  assert.equal(R.mallas.length, 6, 'seis mallas instanciadas: ' + R.mallas.map(m => m.nombre).join(', '));
  for (const m of R.mallas) { assert.ok(m.count <= m.max, m.nombre + ' no pasa de su tope'); assert.ok(m.mat, m.nombre + ' usa el material del decorado (con el corte)'); }
  assert.ok(R.estado.arboles > 0, 'hay árboles en el monte: ' + JSON.stringify(R.porModelo));
  if (capturas) await p.screenshot({ path: path.join(capturas, 'monte-las-palmas.png') });
  await p.context().close();

  /* 5. en Orbe no hay monte */
  const o = await partida({ ...BASE }, '/juego/?depurar');
  const O = await o.evaluate(() => window.RUN_CITY.estado().monte);
  assert.ok(!O || !O.activo, 'en Orbe no hay monte: ' + JSON.stringify(O));
  await o.context().close();
  assert.deepEqual(errores, [], 'sin errores de la página');
  console.log(`✓ el monte: en Las Palmas, ${R.estado.arboles} árboles, ${R.estado.arbustos} arbustos y ${R.estado.piedras} piedras a la vista (${R.n} sembrados en ${R.estado.celdas} celdas: ${Object.entries(R.porModelo).map(([k, v]) => k + ' ' + v).join(', ')}), ninguno dentro de un sector y todos sobre el suelo (a ${R.lejosSuelo.toFixed(2)} m como mucho); siempre igual, en 6 mallas con el corte de la cámara; en Orbe, nada`);
} finally { await nav.close(); await srv.cerrar(); }
