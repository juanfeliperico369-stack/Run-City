#!/usr/bin/env node
/* Run City · los techos se pisan y el radar está siempre (pedido del autor del 1‑dic: con el jetpack «quise aterrizar en un
   edificio para ver la ciudad ... caí dentro de ellos»; «tener el mapa presente en pantalla, como en GTA»).
   Prueba honesta, en el Centro del valle y con teclas reales: el repartidor arranca en una calle (su guardado), con el jetpack,
   a unos 8 m de un edificio de 13 m. Sostiene «saltar» (Espacio) hasta pasar el techo, va hacia el edificio con las teclas
   que tocan según hacia dónde mira la cámara, suelta todo y espera a quedar en el suelo: tiene que quedar parado en la azotea,
   no adentro. Todo espera por estado, ninguna posición se escribe a mano. */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { servir } from '../herramientas/servidor.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const INICIO = [14413.8, 25773.0], EDIFICIO = 'eef727467d0c84c';   // una calle de La Candelaria y el edificio de 13 m de al lado
const srv = await servir(0), nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], ...(process.env.MC_CHROMIUM ? { executablePath: process.env.MC_CHROMIUM } : {}) });
const p = await (await nav.newContext({ viewport: { width: 412, height: 860 }, deviceScaleFactor: 1 })).newPage();
const errores = []; p.on('pageerror', e => errores.push(String(e)));
await p.addInitScript(pos => { if (!sessionStorage.getItem('t')) { sessionStorage.setItem('t', '1'); localStorage.clear(); localStorage.setItem('runcity.v1', JSON.stringify({ mundo: 'valle', posValle: pos, prologoVisto: true, prologo: { terminado: true }, vehiculo: 'jetpack', comprados: ['foot', 'jetpack'], ajustes: { calidad: 'baja', hora: 'dia', clima: 'despejado', sonido: false, manejo: 'libre', autoAlSubir: false } })); } }, INICIO);
try {
  await p.goto(srv.url + '/juego/?mundo=valle&depurar'); await p.waitForFunction(() => window.RUN_CITY?.listo, null, { timeout: 180000 }); await p.locator('#p-jugar').click();
  await p.waitForFunction(id => { const e = window.RUN_CITY.estado(); return !e.portada && !e.pausa && e.sectores.length > 3 && window.RUN_CITY._mundo.edificios().some(o => o.id === id); }, EDIFICIO, { timeout: 180000 });
  /* el radar, siempre en pantalla y dibujado */
  await p.waitForFunction(() => { const r = document.getElementById('gps-mini'); if (!r || r.hidden) return false; const c = r.querySelector('canvas'), d = c.getContext('2d').getImageData(c.width / 2, c.height / 2, 1, 1).data; return d[3] > 0; }, null, { timeout: 30000 });
  /* el viaducto del Transporte Público (A y B, de OpenStreetMap): sus pilas y el tablero que se pisa a ~8,3 m sobre el suelo, cerca de Parque Berrío */
  const via = await p.evaluate(() => { const M = window.RUN_CITY._mundo, L = (M.rieles || []).filter(l => l.elevada); let best = null, d = Infinity; for (const l of L) for (const q of l.pts) { const k = Math.hypot(q[0] - 14540, q[1] - 25957); if (k < d && M.datos.has(M.idSector(q[0], q[1]))) { d = k; best = q; } }
    if (!best) return null; const h = M.altura(best[0], best[1]), s = M.superficie(best[0], best[1], h + 12); return { lineas: L.map(l => l.id), pilas: L.reduce((n, l) => n + l.pilas.length, 0), alto: s.h - h, puente: s.puente }; });
  assert.ok(via && via.lineas.includes('A') && via.lineas.includes('B') && via.pilas > 100, 'el viaducto de las líneas A y B: ' + JSON.stringify(via));
  assert.ok(via.puente && via.alto > 7.5 && via.alto < 9.5, 'el tablero del viaducto se pisa a unos 8,3 m: ' + JSON.stringify(via));
  const datos = await p.evaluate(id => { const R = window.RUN_CITY, o = R._mundo.edificios().find(b => b.id === id), J = R._jugador; return { veh: J.id, techo: o.techo, huella: o.huella, y: J.e.y }; }, EDIFICIO);
  assert.equal(datos.veh, 'jetpack'); assert.ok(datos.techo > datos.y + 8, 'el edificio es más alto que el repartidor');
  /* 1. subir por encima del techo, sosteniendo saltar */
  await p.keyboard.down('Space');
  await p.waitForFunction(t => window.RUN_CITY._jugador.e.y > t + 1.5, datos.techo, { timeout: 30000 });
  /* 2. ir hacia el edificio con las teclas que tocan según la cámara (adelante = (−sen yaw, cos yaw); derecha = (cos yaw, sen yaw)) */
  const teclas = await p.evaluate(h => { const R = window.RUN_CITY, J = R._jugador.e, yaw = R.estado().camara.yaw; let cx = 0, cz = 0; for (const q of h) { cx += q[0]; cz += q[1]; } cx /= h.length; cz /= h.length;
    const dx = cx - J.x, dz = cz - J.z, L = Math.hypot(dx, dz), f = (-Math.sin(yaw) * dx + Math.cos(yaw) * dz) / L, r = (Math.cos(yaw) * dx + Math.sin(yaw) * dz) / L, k = [];
    if (f > 0.38) k.push('KeyW'); if (f < -0.38) k.push('KeyS'); if (r > 0.38) k.push('KeyD'); if (r < -0.38) k.push('KeyA'); return k; }, datos.huella);
  for (const k of teclas) await p.keyboard.down(k);
  const adentro = `(() => { const J = window.RUN_CITY._jugador.e, h = HUELLA; let r = false; for (let i = 0, j = h.length - 1; i < h.length; j = i++) { const a = h[i], b = h[j]; if ((a[1] > J.z) !== (b[1] > J.z) && J.x < (b[0] - a[0]) * (J.z - a[1]) / (b[1] - a[1]) + a[0]) r = !r; } if (!r) return -1;
    let d = Infinity; for (let i = 0; i < h.length; i++) { const a = h[i], b = h[(i + 1) % h.length], dx = b[0] - a[0], dz = b[1] - a[1], L = dx * dx + dz * dz, t = Math.max(0, Math.min(1, ((J.x - a[0]) * dx + (J.z - a[1]) * dz) / L)); d = Math.min(d, Math.hypot(J.x - a[0] - t * dx, J.z - a[1] - t * dz)); } return d; })()`.replace('HUELLA', JSON.stringify(datos.huella));
  await p.waitForFunction(adentro + ' > 1', null, { timeout: 30000 });
  /* encima del techo: suelta las teclas y frena (B), como lo haría quien juega, y después suelta saltar */
  for (const k of teclas) await p.keyboard.up(k);
  await p.keyboard.down('KeyB');
  await p.waitForFunction(() => Math.abs(window.RUN_CITY._jugador.e.velocidad) < 0.6, null, { timeout: 30000 });
  await p.keyboard.up('KeyB');
  await p.keyboard.up('Space');
  /* 3. bajar y quedar parado en la azotea */
  await p.waitForFunction(() => window.RUN_CITY._jugador.e.enSuelo && Math.abs(window.RUN_CITY._jugador.e.velocidad) < 0.5, null, { timeout: 30000 });
  /* quedó parado en una azotea (la del edificio o la del vecino pegado, según cuánto alcanzó a frenar), no adentro de un edificio */
  const fin = await p.evaluate(() => { const R = window.RUN_CITY, J = R._jugador.e; const o = R._mundo.edificios().find(b => { const h = b.huella; let r = false; for (let i = 0, j = h.length - 1; i < h.length; j = i++) { const a = h[i], c = h[j]; if ((a[1] > J.z) !== (c[1] > J.z) && J.x < (c[0] - a[0]) * (J.z - a[1]) / (c[1] - a[1]) + a[0]) r = !r; } return r; });
    return { y: J.y, id: o?.id || null, techo: o?.techo ?? null, base: o?.base ?? null }; });
  assert.ok(fin.id, 'quedó sobre la huella de un edificio: ' + JSON.stringify(fin));
  assert.ok(Math.abs(fin.y - fin.techo) < 0.6 && fin.y > fin.base + 5, `quedó parado en la azotea (y ${fin.y.toFixed(2)} y techo ${fin.techo.toFixed(2)}), no adentro`);
  assert.deepEqual(errores, []);
  console.log(`✓ los techos: con el jetpack sube, va hacia el edificio (${teclas.join('+')}), frena y aterriza en la azotea${fin.id === EDIFICIO ? '' : ' del vecino'} a ${(fin.y - datos.y).toFixed(1)} m sobre la calle; el radar está en pantalla; el viaducto (${via.lineas.join(' y ')}, ${via.pilas} pilas) se pisa a ${via.alto.toFixed(1)} m`);
} finally { await nav.close(); await srv.cerrar(); }
