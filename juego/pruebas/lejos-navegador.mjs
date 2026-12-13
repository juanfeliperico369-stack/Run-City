#!/usr/bin/env node
/* Run City · la ciudad desde los cerros (A4 del pedido del autor del 12‑dic), en el navegador a 412 × 860.
   Prueba honesta: cada partida empieza donde la dejó el guardado y nada se mueve a mano; se espera por estado.
   1. Abajo, en el Parque Berrío: lo lejano no se baja (ninguna tesela y sin mosaico), la ciudad sigue curva y la cámara ve lo de
      siempre (2.200 m).
   2. Arriba, en la cima del Picacho (unos 550 m sobre el fondo del valle):
      - lo lejano sube solo hasta f = 1: el mundo se aplana, la niebla se abre y la cámara ve más lejos;
      - se bajan las teselas del radio y el mosaico, y el valle de lejos lo usa;
      - nada se dibuja dos veces: en cada tesela, los sectores armados no tienen triángulos del relieve ni cajas (su atributo de
        ver en 0), y la máscara del valle de lejos marca cada sector armado (R) y cada tesela lista (G).
   3. Desde el cerro, los Miradores (pausa → «Contemplar el valle»): lo lejano sigue activo con la cámara del modo, y al salir
      vuelve a manejar la cámara del juego.
   Sin errores de la página ni avisos de lo lejano.
   Uso: node juego/pruebas/lejos-navegador.mjs [carpeta-de-capturas] */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { servir } from '../herramientas/servidor.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const BERRIO = [14627.8, 26012], PICACHO = [12352.5, 31967.9];   // los de modos/perspectivas.js
const capturas = process.argv[2] ? path.resolve(process.argv[2]) : null; if (capturas) fs.mkdirSync(capturas, { recursive: true });
const srv = await servir(0), nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], ...(process.env.MC_CHROMIUM ? { executablePath: process.env.MC_CHROMIUM } : {}) });
const errores = [];
async function partida(pos) {
  const p = await (await nav.newContext({ viewport: { width: 412, height: 860 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true })).newPage();
  p.on('pageerror', e => errores.push(String(e)));
  p.on('console', m => { if (m.type() === 'error' || /lo lejano|valle lejano/.test(m.text())) errores.push(m.type() + ': ' + m.text().slice(0, 300)); });
  await p.addInitScript(pos => { if (!sessionStorage.getItem('t')) { sessionStorage.setItem('t', '1'); localStorage.clear(); localStorage.setItem('runcity.v1', JSON.stringify({ mundo: 'valle', posValle: pos, prologoVisto: true, prologo: { terminado: true }, viajeLlegada: true, vehiculo: 'foot', comprados: ['foot'], valleVistos: ['llegada_rionegro_eleccion', 'mirador_valle_despeje', 'bienvenida_gomez_hojas'], acto1: { v: 2, paso: 99 }, ajustes: { calidad: 'baja', hora: 'dia', clima: 'despejado', sonido: false } })); } }, pos);
  await p.goto(srv.url + '/juego/?mundo=valle&depurar'); await p.waitForFunction(() => window.RUN_CITY?.listo, null, { timeout: 180000 });
  await p.locator('#p-jugar').tap();
  /* más de 3 sectores, como las demás pruebas: la cima del Picacho queda al borde de lo craqueado y solo tiene 8 alrededor */
  await p.waitForFunction(() => { const e = window.RUN_CITY.estado(); return !e.portada && e.sectores.length > 3; }, null, { timeout: 180000 });
  for (let k = 0; k < 4 && await p.evaluate(() => window.RUN_CITY.estado().pausa); k++) await p.locator('#panel-cerrar').tap().catch(() => {});   /* un aviso de bienvenida, si sale */
  return p;
}
const foto = async (p, n) => { if (capturas) await p.screenshot({ path: path.join(capturas, n + '.png') }); };
try {
  /* 1. abajo */
  const abajo = await partida(BERRIO);
  await abajo.waitForFunction(() => !!window.RUN_CITY._lejos?.indice, null, { timeout: 60000 });   /* ya leyó su índice: pudo haber bajado algo */
  await abajo.waitForFunction(() => window.RUN_CITY.estado().sectores.length >= 12, null, { timeout: 120000 });
  const A = await abajo.evaluate(() => ({ l: window.RUN_CITY.estado().lejos, far: window.RUN_CITY._camara3.far }));
  assert.equal(A.l.f, 0, 'abajo no se ve lo lejano'); assert.equal(A.l.teselas, 0, 'abajo no se baja ninguna tesela'); assert.equal(A.l.mosaico, false, 'ni el mosaico');
  assert.equal(A.l.curva, 0, 'abajo el mundo sigue curvo'); assert.ok(A.far <= 2200, 'la cámara ve lo de siempre: ' + A.far);
  await foto(abajo, 'lejos-1-berrio'); await abajo.context().close();

  /* 2. arriba */
  const arriba = await partida(PICACHO);
  await arriba.waitForFunction(() => { const l = window.RUN_CITY.estado().lejos; return l && l.f === 1 && l.teselas > 0 && l.listas === l.teselas && l.mosaico; }, null, { timeout: 180000 });
  /* lo armado cambia mientras llegan sectores: se espera (por estado) a que la cuenta cuadre, y si nunca cuadra, falla con la lista */
  const revisar = () => arriba.evaluate(() => {
    const R = window.RUN_CITY, L = R._lejos, M = R._mundo, px = L.mascara.image.data, malos = [];
    for (const t of L.teselas.values()) {
      if (!t.listo) continue;
      const i0 = t.x0 / 250, j0 = t.z0 / 250; let armados = 0;
      for (let k = 0; k < 16; k++) {
        const id = 'V' + (i0 + (k & 3)) + '_' + (j0 + (k >> 2)), armado = M.sectores.has(id);
        if (armado) armados++;
        if (!!(t.sectores & (1 << k)) !== armado) malos.push(t.id + ': el sector ' + id + (armado ? ' está armado y la tesela no lo sabe' : ' no está armado y la tesela lo tapa'));
        const c = ((j0 + (k >> 2)) * 256 + i0 + (k & 3)) * 4;
        if ((px[c] === 255) !== armado) malos.push(t.id + ': la máscara (R) de ' + id);
        if (px[c + 1] !== 255) malos.push(t.id + ': la máscara (G) de ' + id);
      }
      const s = t.fino || 1, celdas = (t.porSector / s) ** 2;
      if (t.geoRelieve.drawRange.count !== (16 - armados) * celdas * 6) malos.push(t.id + ': el relieve dibuja ' + t.geoRelieve.drawRange.count + ' índices con ' + armados + ' sectores armados');
      if (t.cajas) { const ver = t.cajas.geometry.attributes.aVer.array, C = t.datos.cajas; for (let k = 0; k < C.n; k++) if ((ver[k] === 0) !== !!(t.sectores & (1 << C.sector[k]))) { malos.push(t.id + ': la caja ' + k); break; } }
    }
    const sil = R._escena.getObjectByName('valle-lejano');
    return { l: R.estado().lejos, far: R._camara3.far, near: R._camara3.near, malos, silueta: !!sil?.visible, mosaico: !!L.lejano?.u.uMosaico.value, armados: M.sectores.size };
  });
  await arriba.waitForFunction(() => new Promise(r => requestAnimationFrame(() => r(true))), null, { timeout: 10000 });
  let B = await revisar();
  for (let k = 0; k < 60 && B.malos.length; k++) { await arriba.waitForFunction(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))), null, { timeout: 10000 }); B = await revisar(); }
  assert.deepEqual(B.malos, [], 'nada se dibuja dos veces');
  assert.equal(B.l.curva, 1, 'desde el cerro el mundo se aplana'); assert.ok(B.far > 5000 && B.near > 0.9, `la cámara ve lejos (near ${B.near}, far ${B.far})`);
  assert.ok(B.silueta && B.mosaico, 'el valle de lejos se ve, con el mosaico');
  assert.ok(B.l.cajas > 1000, 'las cajas de los edificios de lejos: ' + B.l.cajas);
  await foto(arriba, 'lejos-2-picacho');

  /* 3. los Miradores desde el cerro */
  await arriba.locator('#b-pausa').tap(); await arriba.locator('#z-contemplar').tap();
  await arriba.waitForFunction(() => { const e = window.RUN_CITY.estado(); return e.paseo?.activo && e.paseo.t > 2 && e.lejos.f === 1 && e.lejos.listas === e.lejos.teselas && e.lejos.teselas > 0; }, null, { timeout: 120000 });
  const C = await arriba.evaluate(() => ({ far: window.RUN_CITY._camara3.far, l: window.RUN_CITY.estado().lejos }));
  assert.ok(C.far >= 90000, 'en los Miradores la cámara es la del modo: ' + C.far);
  await foto(arriba, 'lejos-3-mirador');
  await arriba.locator('#ct-salir').tap({ force: true });
  await arriba.waitForFunction(() => { const e = window.RUN_CITY.estado(); return !e.paseo?.activo && !e.pausa && window.RUN_CITY._camara3.far < 20000 && e.lejos.f === 1; }, null, { timeout: 60000 });
  assert.deepEqual(errores, [], 'sin errores ni avisos');
  console.log(`✓ la ciudad desde los cerros: abajo nada (f 0, curvo, far ${A.far}); en el Picacho f 1, ${B.l.teselas} teselas y ${B.l.cajas} cajas sin dibujar dos veces (${B.armados} sectores armados), el mosaico en el valle de lejos y far ${Math.round(B.far)}; en los Miradores sigue (${C.l.teselas} teselas) y al salir vuelve la cámara del juego`);
} finally { await nav.close(); await srv.cerrar(); }
