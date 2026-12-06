#!/usr/bin/env node
/* Run City · la utilería que sale volando (0.28), honesta en el navegador a 412 × 860, en la Orbe de siempre. Con teclas y
   toques reales y esperas por estado (el del juego o los cuadros de la página; nunca segundos de reloj en la prueba):
   - los conos, cajas y materas llegan con el decorado de los sectores cercanos, con la física y el dibujo del motor;
   - ninguna pieza queda en una calzada, dentro de un edificio, en el agua o pegada a un farol, y los ids no se repiten;
   - la fila de siete conos de la Plaza de la Rotativa: dentro de la plaza, en línea y cada 3,5 m;
   - el scooter arranca en la línea de la fila, 22 m antes, mirando al norte y con «Avanza solo»: apenas empieza el juego se
     abre la pausa (para revisar todo con el scooter casi quieto) y, al cerrarla, sigue derecho sin tocar nada y pasa por
     encima. Los conos salen volando hacia adelante, suena su golpe con el sonido de verdad (el audio corriendo y la receta de
     sonidos-run-city.json) y el jugador no se frena. (Ni el piloto de piloto.mjs ni la W de «Libre» sirven aquí: el piloto
     tiene una zona muerta de ±0,12 rad que lo deja hasta 1,7 m de lado, y la W va por el rumbo de la cámara, que no es
     exacto al norte; un cono se golpea a menos de 0,7 m.)
   - con la pausa abierta (el botón ❚❚), lo que vuela se queda quieto en el aire; al cerrarla con el ✕, sigue;
   - frenando con las dos teclas más allá de la fila, los conos vuelven a su lugar, de pie;
   - sin errores en la consola. Capturas: la fila antes, los conos en el aire y la fila de nuevo en su lugar.
   Uso: node juego/pruebas/utileria-navegador.mjs [carpeta-de-capturas] */
import assert from 'node:assert/strict';
import path from 'node:path';
import { createRequire } from 'node:module';
import { servir } from '../herramientas/servidor.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const capturas = process.argv[2] || null;
const srv = await servir(0), nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], ...(process.env.MC_CHROMIUM ? { executablePath: process.env.MC_CHROMIUM } : {}) });
const errores = [];
const ctx = await nav.newContext({ viewport: { width: 412, height: 860 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }), p = await ctx.newPage();
p.on('pageerror', e => errores.push(String(e)));
p.on('console', m => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) errores.push(m.text().slice(0, 300)); });
/* la Orbe de siempre, al sur de la Plaza de la Rotativa, en la línea de su fila de conos (22 m antes del primero), en el scooter y
   con «Avanza solo» */
const guardado = { prologoVisto: true, prologo: { mision: 0, paso: 0, contador: 0, terminado: true }, pos: [1293, 1046], vehiculo: 'scooter', comprados: ['foot', 'scooter'], hora: 10, ajustes: { manejo: 'avanza', hora: 'dia', clima: 'despejado', calidad: 'media', sonido: true, perspectiva: 'cercano' } };   // «Rumbo cercano», la cámara más cerca: los conos se ven en las capturas
await p.addInitScript(g => { if (!sessionStorage.getItem('sembrado')) { sessionStorage.setItem('sembrado', '1'); localStorage.clear(); localStorage.setItem('runcity.v1', g); } }, JSON.stringify(guardado));
await p.goto(srv.url + '/juego/?depurar');
await p.waitForFunction(() => window.RUN_CITY?.listo, null, { timeout: 180000 });
/* el sonido de verdad: el contexto de audio y la receta; se anota cada golpe que se pide tocar (desde antes de jugar) */
await p.evaluate(() => { const s = window.RUN_CITY._utileria.sonido; window.__tocados = []; const tocar = s.tocar.bind(s); s.tocar = n => { window.__tocados.push([n, s.estado, !!s.recetas[n]]); return tocar(n); }; });
await p.locator('#p-jugar').tap();
const estado = () => p.evaluate(() => window.RUN_CITY.estado());
const cerrarPaneles = async () => { for (let k = 0; k < 4 && await p.evaluate(() => window.RUN_CITY.estado().pausa && !document.getElementById('panel').hidden); k++) { await p.locator('#panel-cerrar').tap(); await p.waitForTimeout(150); } };
const cuadros = n => p.evaluate(n => new Promise(ok => { let i = 0; const f = () => (++i >= n ? ok() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
await p.waitForFunction(() => { const e = window.RUN_CITY.estado(); return !e.portada; }, null, { timeout: 60000 });
await cerrarPaneles();
/* con la primera pieza, la pausa: el scooter apenas empezó a andar */
await p.waitForFunction(() => { const e = window.RUN_CITY.estado(); return !e.pausa && e.utileria?.piezas > 0 && e.sectores.includes('C2'); }, null, { timeout: 120000 });
await p.locator('#b-pausa').tap();
await p.waitForFunction(() => window.RUN_CITY.estado().pausa, null, { timeout: 30000 });
const e0 = await estado();
assert.equal(e0.motor.utileria, 'motor', 'la utilería es la del motor');

/* ---- 1. dónde quedó: nada en la calzada, en un edificio, en el agua ni pegado a un farol ---- */
const revision = await p.evaluate(() => {
  const R = window.RUN_CITY, M = R._mundo, u = R._utileria;
  const dentro = ([x, z], pol) => { let d = false; for (let i = 0, j = pol.length - 1; i < pol.length; j = i++) { const [xi, zi] = pol[i], [xj, zj] = pol[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) d = !d; } return d; };
  const distSeg = ([x, z], a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz, t = l2 ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / l2)) : 0; return Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz); };
  const datos = [...M.datos.values()], piezas = [...M.utileria.values()].flat(), mal = [];
  for (const q of piezas) {
    const pt = [q.x, q.z];
    for (const s of datos) for (const t of s.tramos) { const mitad = t.red === 'vial' && Number.isFinite(t.calzada_m) ? t.calzada_m / 2 : t.ancho_m / 2; for (let i = 1; i < t.puntos.length; i++) if (distSeg(pt, t.puntos[i - 1], t.puntos[i]) < mitad + 0.6 - 1e-6) { mal.push(q.id + ' en la vía ' + t.id); break; } }
    for (const s of datos) for (const o of s.objetos) if (dentro(pt, o.huella)) mal.push(q.id + ' dentro de ' + o.id);
    if (M.agua(q.x, q.z)) mal.push(q.id + ' en el agua');
    for (const f of M.faroles.values()) if (Math.hypot(f[0] - q.x, f[2] - q.z) < 1.4 - 1e-6) mal.push(q.id + ' pegado a un farol');
  }
  const ids = piezas.map(q => q.id), tipos = {}; for (const q of piezas) tipos[q.tipo] = (tipos[q.tipo] || 0) + 1;
  const plaza = M.datos.get('C2').hitos.find(h => h.id === 'plaza_rotativa');
  const fila = u.piezas(q => /^C2:u[0-6]$/.test(q.id)).map(q => ({ id: q.id, tipo: q.tipo, casa: q.casa, enPlaza: dentro(q.casa, plaza.poligono) }));
  return { n: piezas.length, mal: mal.slice(0, 12), repetidos: ids.length - new Set(ids).size, tipos, sectores: [...M.utileria.keys()], fila };
});
assert.ok(revision.n >= 30, 'hay utilería en los sectores cercanos: ' + revision.n);
assert.deepEqual(revision.mal, [], 'ninguna pieza mal puesta');
assert.equal(revision.repetidos, 0, 'ningún id repetido');
for (const t of ['cono', 'caja', 'matera']) assert.ok(revision.tipos[t] > 0, 'hay ' + t + 's: ' + JSON.stringify(revision.tipos));
const fila = revision.fila;
assert.equal(fila.length, 7, 'la fila de la plaza tiene siete conos');
assert.ok(fila.every(q => q.tipo === 'cono' && q.enPlaza), 'conos, dentro de la plaza');
const lx = fila[0].casa[0];
assert.equal(lx, guardado.pos[0], 'la fila quedó en otra x (' + lx + '): la prueba arranca en su línea, ajusta guardado.pos');
fila.forEach((q, i) => { assert.ok(Math.abs(q.casa[0] - lx) < 1e-9, 'en línea'); if (i) assert.ok(Math.abs(q.casa[1] - fila[i - 1].casa[1] - 3.5) < 1e-9, 'cada 3,5 m'); });
const z0 = fila[0].casa[1], z6 = fila[6].casa[1], ids = fila.map(q => q.id);
console.log('✓ ' + revision.n + ' piezas en ' + revision.sectores.join(', ') + ' (' + Object.entries(revision.tipos).map(([t, n]) => n + ' ' + t).join(', ') + '), bien puestas; la fila de la plaza en x = ' + lx + ', de z = ' + z0 + ' a ' + z6);

/* ---- 2. «Avanza solo» sigue derecho por la línea, sin tocar nada, hasta la fila ---- */
assert.ok(Math.abs(e0.x - lx) < 1e-6 && e0.z < z0 - 15 && e0.rumbo === 0, 'en la línea de la fila, mirando al norte, antes de llegar: ' + JSON.stringify([e0.x, e0.z, e0.rumbo]));
await cerrarPaneles();
await p.waitForFunction(() => !window.RUN_CITY.estado().pausa, null, { timeout: 30000 });
if (capturas) await p.screenshot({ path: path.join(capturas, 'utileria-fila-412x860.png') });
await p.waitForFunction(z0 => window.RUN_CITY.estado().z > z0 - 4, z0, { timeout: 60000 });
const antes = await estado();
assert.ok(Math.abs(antes.x - lx) < 0.05 && Math.abs(Math.sin(antes.rumbo)) < 0.01, 'derecho por la línea: x = ' + antes.x.toFixed(3) + ', rumbo ' + antes.rumbo.toFixed(4));
assert.ok(antes.velocidad >= 2.5, 'con velocidad para tumbarlos: ' + antes.velocidad);
/* ---- 3. vuelan los primeros: se abre la pausa con el botón, como una persona, y se quedan quietos en el aire ---- */
await p.waitForFunction(() => window.RUN_CITY.estado().utileria.vuelan >= 2, null, { timeout: 60000 });
if (capturas) await p.screenshot({ path: path.join(capturas, 'utileria-vuelan-412x860.png') });
await p.locator('#b-pausa').tap();
await p.waitForFunction(() => window.RUN_CITY.estado().pausa, null, { timeout: 30000 });
const enAire = () => p.evaluate(ids => window.RUN_CITY._utileria.piezas(q => ids.includes(q.id) && q.estado === 1).map(q => [q.id, q.x, q.y, q.z]), ids);
const congelados = await enAire(), pasos0 = (await estado()).pasos;
assert.ok(congelados.length >= 1, 'hay conos en el aire al abrir la pausa');
await cuadros(45);
assert.deepEqual(await enAire(), congelados, 'en la pausa, lo que vuela se queda quieto en el aire');
assert.equal((await estado()).pasos, pasos0, 'y la física no da pasos');
await cerrarPaneles();
await p.waitForFunction(() => !window.RUN_CITY.estado().pausa, null, { timeout: 30000 });
await p.waitForFunction(([ids, antes]) => { const ahora = window.RUN_CITY._utileria.piezas(q => ids.includes(q.id)); return antes.some(([id, x, y, z]) => { const q = ahora.find(w => w.id === id); return q && (q.x !== x || q.y !== y || q.z !== z); }); }, [ids, congelados], { timeout: 30000 });

/* ---- 4. pasa la fila: los conos cayeron hacia adelante, sonaron y el jugador no se frenó ---- */
await p.waitForFunction(z6 => window.RUN_CITY.estado().z > z6 + 6, z6, { timeout: 60000 });
const despues = await estado();
const golpeados = await p.evaluate(ids => window.RUN_CITY._utileria.piezas(q => ids.includes(q.id) && q.estado !== 0), ids);
assert.ok(golpeados.length >= 5, 'salieron volando al menos 5 de los 7 conos: ' + golpeados.length);
assert.ok(golpeados.filter(q => q.z - q.casa[1] > 1).length >= 3, 'hacia adelante (al norte, como iba el scooter): ' + JSON.stringify(golpeados.map(q => +(q.z - q.casa[1]).toFixed(2))));
assert.ok(despues.velocidad >= antes.velocidad * 0.9, 'el golpe no frena: ' + antes.velocidad.toFixed(2) + ' → ' + despues.velocidad.toFixed(2) + ' m/s');
const tocados = await p.evaluate(() => window.__tocados);
assert.ok(tocados.some(([n, estadoAudio, receta]) => n === 'golpe_cono' && estadoAudio === 'running' && receta), 'suena el golpe del cono, con el audio corriendo y su receta: ' + JSON.stringify(tocados.slice(0, 4)));
assert.ok(tocados.length <= golpeados.length, 'no más sonidos que golpes');
assert.ok(despues.utileria.porTipo.cono >= 5 && despues.utileria.golpes >= 5, 'el estado cuenta los golpes: ' + JSON.stringify(despues.utileria));

/* ---- 5. frena con las dos teclas más allá de la fila, y los conos vuelven a su lugar, de pie ---- */
await p.keyboard.down('KeyA'); await p.keyboard.down('KeyD');
await p.waitForFunction(() => window.RUN_CITY.estado().velocidad < 0.3, null, { timeout: 30000 });
const parado = await estado();
assert.ok(parado.z > z6 + 4.5, 'paró a más de 4 m de la última casa: z = ' + parado.z.toFixed(1));
await p.waitForFunction(ids => window.RUN_CITY._utileria.piezas(q => ids.includes(q.id)).every(q => q.estado === 0 && q.escala === 1 && q.x === q.casa[0] && q.z === q.casa[1]), ids, { timeout: 180000 });
await p.keyboard.up('KeyA'); await p.keyboard.up('KeyD');
const fin = await estado();
assert.equal(fin.utileria.vuelan, 0, 'nada queda volando'); assert.equal(fin.utileria.fallos, 0, 'sin fallos');
if (capturas) { await cuadros(3); await p.screenshot({ path: path.join(capturas, 'utileria-de-vuelta-412x860.png') }); }
assert.deepEqual(errores, [], 'sin errores en la consola');
console.log('✓ la utilería sale volando (0.28): el scooter pasó la fila a ' + antes.velocidad.toFixed(1) + ' m/s, ' + golpeados.length + ' conos al aire y sonaron ' + tocados.length + ' golpes; la pausa los congeló en el aire y volvieron de pie a su lugar');
await nav.close(); await srv.cerrar();
