/* Run City · prueba honesta en el navegador (Chromium, 412 × 860, táctil): juega con teclas y toques reales.
   - Nada se teletransporta: el jugador camina, rueda y llega a la ciclovía manejando (un bot que solo oprime teclas).
   - Todo espera por el estado del juego (window.RUN_CITY.estado()), no por tiempo.
   - Revisa: arranque sin errores, botones de 44 px o más dentro de la pantalla, moverse con teclado y con la palanca táctil,
     la pausa que sí pausa (la física no avanza ni un paso), el garaje, la velocidad arcade de la bici (§ 12), la cámara
     panorámica sobre el jugador y la carrera en la ciclovía real (entrar, avanzar y salir en el mismo punto).
   Uso: node juego/pruebas/navegador.mjs [carpeta de capturas]   (MC_CHROMIUM=/ruta/chromium si no está el de Playwright) */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { servir } from '../herramientas/servidor.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const capturas = process.argv[2] ? path.resolve(process.argv[2]) : null;
if (capturas) fs.mkdirSync(capturas, { recursive: true });
const srv = await servir(0);
const nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], ...(process.env.MC_CHROMIUM ? { executablePath: process.env.MC_CHROMIUM } : {}) });
const errores = [];
try {
  const ctx = await nav.newContext({ viewport: { width: 412, height: 860 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  p.on('pageerror', e => errores.push(String(e))); p.on('console', m => { if (m.type() === 'error') errores.push(m.text()); });
  const estado = () => p.evaluate(() => window.RUN_CITY.estado());
  const esperar = (fn, arg, ms = 60000) => p.waitForFunction(fn, arg, { timeout: ms });
  const foto = async n => { if (capturas) await p.screenshot({ path: path.join(capturas, n + '.png') }); };
  const dentro = async sel => { const b = await p.locator(sel).boundingBox(); assert.ok(b, sel + ' no se ve'); assert.ok(b.width >= 44 && b.height >= 44, sel + ' mide ' + b.width + '×' + b.height + ' (mínimo 44 px)'); assert.ok(b.x >= 0 && b.y >= 0 && b.x + b.width <= 412 && b.y + b.height <= 860, sel + ' queda recortado'); return b; };

  await p.goto(srv.url + '/juego/');
  await esperar(() => window.RUN_CITY?.listo, undefined, 120000);
  for (const sel of ['#p-jugar', '#p-carrera', '#p-garaje', '#p-historia', '#p-ajustes']) await dentro(sel);
  await foto('01-portada');
  await p.locator('#p-jugar').tap();
  await esperar(() => { const e = window.RUN_CITY.estado(); return !e.portada && !e.pausa; });
  for (const sel of ['#b-pausa', '#b-camara', '#b-saltar', '#b-correr', '#b-freno', '#b-vehiculo']) await dentro(sel);
  const e0 = await estado();
  assert.equal(e0.vehiculo, 'foot', 'se empieza a pie, como en Run Scooter');
  assert.ok(e0.sectores.length >= 4, 'los sectores cercanos cargaron: ' + e0.sectores);
  /* la cámara: panorámica, arriba del jugador y a la distancia justa (§ 5) */
  const dCam = Math.hypot(e0.camara.x - e0.x, e0.camara.y - e0.y, -e0.camara.z - e0.z);
  assert.ok(e0.camara.y > e0.y + 10 && dCam > 15 && dCam < 90, 'la cámara está a ' + dCam.toFixed(1) + ' m y ' + (e0.camara.y - e0.y).toFixed(1) + ' m arriba');
  await foto('02-inicio');

  /* caminar con el teclado (de verdad: se oprime la tecla y se espera a que se mueva) */
  await p.keyboard.down('KeyW');
  await esperar(([x, z]) => { const e = window.RUN_CITY.estado(); return Math.hypot(e.x - x, e.z - z) > 3; }, [e0.x, e0.z]);
  await p.keyboard.up('KeyW');

  /* la pausa pausa: con la tecla oprimida, la física no avanza ni un paso */
  await p.locator('#b-pausa').tap();
  await esperar(() => window.RUN_CITY.estado().pausa);
  const enPausa = await estado();
  await p.keyboard.down('KeyW');
  await p.evaluate(() => new Promise(r => { let n = 0; const f = () => (++n > 20 ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }));
  await p.keyboard.up('KeyW');
  const congelado = await estado();
  assert.equal(congelado.pasos, enPausa.pasos, 'en pausa no corre la física');
  assert.equal(congelado.x, enPausa.x); assert.equal(congelado.z, enPausa.z);
  await foto('03-pausa');
  await p.locator('#z-seguir').tap();
  await esperar(() => !window.RUN_CITY.estado().pausa);

  /* la palanca táctil: un dedo real sobre la zona de la palanca (CDP) */
  const zona = await p.locator('#zona-palanca').boundingBox(), cdp = await ctx.newCDPSession(p);
  const x0 = zona.x + 80, y0 = zona.y + zona.height - 80, antes = await estado();
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y: y0, id: 1 }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 + 10, y: y0 - 50, id: 1 }] });
  await esperar(([x, z]) => { const e = window.RUN_CITY.estado(); return Math.hypot(e.x - x, e.z - z) > 2; }, [antes.x, antes.z]);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });

  /* el garaje: elegir la bicicleta y sentir la velocidad arcade (§ 12: la bici a 11 m/s en ~1,8 s) */
  await p.locator('#b-vehiculo').tap();
  await esperar(() => !!document.querySelector('#panel:not([hidden]) button[data-v="bike"]'));
  await p.locator('button[data-v="bike"]').tap();
  await esperar(() => window.RUN_CITY.estado().vehiculo === 'bike' && !window.RUN_CITY.estado().pausa);
  /* hacia el sur por la Avenida del Río, que está despejada (al norte está la cruz del Kilómetro Cero) */
  await p.keyboard.down('KeyS');
  await esperar(() => window.RUN_CITY.estado().velocidad > 7.5, undefined, 30000);
  const rapida = await estado();
  await p.keyboard.up('KeyS');
  await foto('04-bici');

  /* llegar manejando a la ciclovía más cercana (un bot que solo oprime teclas) y seguir la ciclorruta */
  const llegar = async (limite = 90000) => {
    const t0 = Date.now(), abajo = new Set();
    const apretar = async teclas => { for (const k of [...abajo]) if (!teclas.includes(k)) { await p.keyboard.up(k); abajo.delete(k); } for (const k of teclas) if (!abajo.has(k)) { await p.keyboard.down(k); abajo.add(k); } };
    while (Date.now() - t0 < limite) {
      const e = await estado(); if (e.cicloviaCerca) break;
      const c = await p.evaluate(() => window.RUN_CITY.cicloviaMasCercana(400)); if (!c) throw new Error('no hay ciclovía cerca');
      const ang = Math.atan2(c.punto[0] - e.x, c.punto[1] - e.z) + e.camara.yaw, adelante = Math.cos(ang), lado = Math.sin(ang);
      const teclas = []; if (adelante > 0.38) teclas.push('KeyW'); if (adelante < -0.38) teclas.push('KeyS'); if (lado > 0.38) teclas.push('KeyD'); if (lado < -0.38) teclas.push('KeyA');
      await apretar(teclas.length ? teclas : ['KeyW']);
      await p.waitForTimeout(120);
    }
    await apretar([]);
  };
  await llegar();
  await esperar(() => window.RUN_CITY.estado().cicloviaCerca, undefined, 5000);
  await dentro('#b-accion');
  await p.locator('#b-accion').tap();
  await esperar(() => window.RUN_CITY.estado().carrera?.fase === 'carrera', undefined, 10000);
  await esperar(() => window.RUN_CITY.estado().carrera?.distancia > 25, undefined, 60000);
  await foto('05-carrera');
  const enCarrera = await estado();
  assert.ok(enCarrera.carrera.carriles >= 1 && enCarrera.carrera.carriles <= 4, 'carriles según el ancho real: ' + enCarrera.carrera.carriles);
  await p.locator('#b-accion').tap();
  await esperar(() => window.RUN_CITY.estado().carrera === null, undefined, 10000);
  const fuera = await estado();
  assert.ok(Math.hypot(fuera.x - enCarrera.x, fuera.z - enCarrera.z) < 40, 'se sale en el mismo punto del mundo abierto');
  await foto('06-salida');
  assert.deepEqual(errores, [], 'errores en la página:\n' + errores.join('\n'));
  console.log(`✓ navegador (412 × 860): arranque, botones ≥ 44 px, teclado, palanca táctil, pausa real, garaje, bici a ${rapida.velocidad.toFixed(1)} m/s, cámara a ${dCam.toFixed(0)} m y la carrera en la ciclovía (${Math.round(enCarrera.carrera.distancia)} m, ${enCarrera.carrera.carriles} carriles)`);
} finally { await nav.close(); await srv.cerrar(); }
