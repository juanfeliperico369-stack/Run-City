#!/usr/bin/env node
/* Run City · las fachadas al llegar (5‑dic, segunda pasada de rendimiento). Un sector que se armó de lejos lleva el volumen en
   dos bandas por lado, sin las fachadas de detalle ni el decorado, y al acercarse tiene que recibirlo todo: sus fachadas, su
   decorado y sus edificios completos. Hasta la 0.24 un sector armado lejos se quedaba sin sus fachadas de detalle aunque el
   repartidor llegara a él.
   Prueba honesta, en el valle a 412 × 860 y con teclas reales. El repartidor arranca con el jetpack en una calle de casas bajas,
   a unos 12 m del centro de su sector. Los cuatro vecinos de lado quedan a unos 250 m, más allá del alcance del detalle (240 m
   en calidad baja), y se arman de lejos. Sube sosteniendo «saltar» y vuela hacia el vecino que tiene más de frente, con las
   teclas que tocan según hacia dónde mira la cámara, hasta entrar en el alcance; después espera, por estado, a que ese sector
   tenga todo. Ninguna posición se escribe a mano.
   Uso: node juego/pruebas/fachadas-al-llegar.mjs */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { servir } from '../herramientas/servidor.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const INICIO = [17378.25, 27877.56];   // una calle de Versalles No. 1 (Manrique), a 4 m del centro de V69_111 (casas de 13 m como mucho alrededor)
const srv = await servir(0), nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], ...(process.env.MC_CHROMIUM ? { executablePath: process.env.MC_CHROMIUM } : {}) });
const p = await (await nav.newContext({ viewport: { width: 412, height: 860 }, deviceScaleFactor: 1 })).newPage();
const errores = []; p.on('pageerror', e => errores.push(String(e)));
await p.addInitScript(pos => { if (!sessionStorage.getItem('t')) { sessionStorage.setItem('t', '1'); localStorage.clear(); localStorage.setItem('runcity.v1', JSON.stringify({ mundo: 'valle', posValle: pos, prologoVisto: true, prologo: { terminado: true }, vehiculo: 'jetpack', comprados: ['foot', 'jetpack'], ajustes: { calidad: 'baja', hora: 'dia', clima: 'despejado', sonido: false, manejo: 'libre', autoAlSubir: false } })); } }, INICIO);
/* el estado de un sector armado: de lejos o completo, con su decorado y sus fachadas, y los vértices de su malla de edificios */
const estadoSector = id => p.evaluate(id => {
  const g = window.RUN_CITY._mundo.sectores.get(id); if (!g) return null;
  const m = g.children.find(c => c.name === 'edificios');
  return { lejano: !!g.userData.lejano, decorado: !!g.decorado, fachadas: (g.userData.fachadas || []).length, vertices: m ? m.geometry.attributes.position.count : 0 };
}, id);
try {
  await p.goto(srv.url + '/juego/?mundo=valle&depurar'); await p.waitForFunction(() => window.RUN_CITY?.listo, null, { timeout: 180000 }); await p.locator('#p-jugar').click();
  await p.waitForFunction(() => { const e = window.RUN_CITY.estado(); return !e.portada && !e.pausa && e.sectores.length > 3; }, null, { timeout: 180000 });
  const R0 = await p.evaluate(() => { const R = window.RUN_CITY, M = R._mundo, J = R._jugador; return { veh: J.id, sector: M.idSector(J.e.x, J.e.z), alcance: M.idx.tamano * 0.72 + M.detalleExtra }; });
  assert.equal(R0.veh, 'jetpack');
  /* 1. los cuatro vecinos de lado, ya armados: de lejos (fuera del alcance del detalle) */
  const [i, j] = R0.sector.slice(1).split('_').map(Number), vecinos = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => 'V' + (i + a) + '_' + (j + b));
  await p.waitForFunction(ids => ids.every(id => window.RUN_CITY._mundo.sectores.has(id)), vecinos, { timeout: 180000 });
  const lejos = await p.evaluate(ids => { const R = window.RUN_CITY, M = R._mundo, J = R._jugador.e, yaw = R.estado().camara.yaw;
    return ids.map(id => { const e = M.idx.porId.get(id), g = M.sectores.get(id), dx = e.x - J.x, dz = e.z - J.z, L = Math.hypot(dx, dz);
      return { id, x: e.x, z: e.z, d: L, frente: (-Math.sin(yaw) * dx + Math.cos(yaw) * dz) / L, lejano: !!g.userData.lejano, decorado: !!g.decorado }; }); }, vecinos);
  const candidatos = lejos.filter(v => v.lejano && !v.decorado && v.d > R0.alcance);
  assert.ok(candidatos.length, 'algún vecino de lado se armó de lejos: ' + JSON.stringify(lejos));
  const meta = candidatos.reduce((m, v) => (v.frente > m.frente ? v : m), candidatos[0]);
  const antes = await estadoSector(meta.id);
  assert.ok(antes.lejano && !antes.decorado && antes.fachadas === 0 && antes.vertices > 0, 'el sector de lejos: volumen en dos bandas, sin fachadas ni decorado: ' + JSON.stringify(antes));
  /* 2. subir sosteniendo «saltar» y volar hacia él con las teclas que tocan según la cámara (adelante = (−sen yaw, cos yaw);
     derecha = (cos yaw, sen yaw)) */
  await p.keyboard.down('Space');
  await p.waitForFunction(() => { const J = window.RUN_CITY._jugador.e, M = window.RUN_CITY._mundo; return J.y - M.superficie(J.x, J.z, J.y, false).h > 16; }, null, { timeout: 30000 });
  const teclas = await p.evaluate(([cx, cz]) => { const R = window.RUN_CITY, J = R._jugador.e, yaw = R.estado().camara.yaw, dx = cx - J.x, dz = cz - J.z, L = Math.hypot(dx, dz);
    const f = (-Math.sin(yaw) * dx + Math.cos(yaw) * dz) / L, r = (Math.cos(yaw) * dx + Math.sin(yaw) * dz) / L, k = [];
    if (f > 0.38) k.push('KeyW'); if (f < -0.38) k.push('KeyS'); if (r > 0.38) k.push('KeyD'); if (r < -0.38) k.push('KeyA'); return k; }, [meta.x, meta.z]);
  for (const k of teclas) await p.keyboard.down(k);
  await p.waitForFunction(([cx, cz, lim]) => { const J = window.RUN_CITY._jugador.e; return Math.hypot(J.x - cx, J.z - cz) < lim; }, [meta.x, meta.z, R0.alcance - 8], { timeout: 30000 });
  for (const k of teclas) await p.keyboard.up(k);
  await p.keyboard.up('Space');
  /* 3. el sector recibe sus fachadas, su decorado y sus edificios completos (por partes, sin tirones) */
  await p.waitForFunction(id => { const g = window.RUN_CITY._mundo.sectores.get(id); return !!g && g.decorado && !g.userData.lejano && (g.userData.fachadas || []).length > 0; }, meta.id, { timeout: 90000 });
  const despues = await estadoSector(meta.id);
  assert.ok(despues.vertices > antes.vertices, `los edificios completos tienen más que las dos bandas de lejos (${antes.vertices} → ${despues.vertices} vértices)`);
  assert.deepEqual(errores, []);
  console.log(`✓ las fachadas al llegar: ${meta.id} se armó de lejos a ${meta.d.toFixed(0)} m (dos bandas, ${antes.vertices} vértices, sin fachadas ni decorado); con el jetpack (${teclas.join('+')}) entra al alcance del detalle (${R0.alcance.toFixed(0)} m) y recibe ${despues.fachadas} malla(s) de fachadas, su decorado y sus edificios completos (${despues.vertices} vértices)`);
} finally { await nav.close(); await srv.cerrar(); }
