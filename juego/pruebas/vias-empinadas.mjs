#!/usr/bin/env node
/* Run City · § 3.1 del pedido del autor del 7‑dic: el piloto en las vías más empinadas del valle (prueba honesta, 412 × 860 táctil:
   el piloto solo oprime teclas en «Avanza solo», juego/pruebas/piloto.mjs). Cada vehículo baja, desde un guardado puesto arriba
   (a nadie se le cambia la posición durante la prueba), unos 300 m por:
   - la Avenida de Las Palmas (bajo el Mirador del Poblado);
   - la Vía Santa Elena (Ocho de Marzo);
   - el Veinte de Julio, en la Comuna 13;
   - las calles de Trece de Noviembre y El Pinal, bajo el cable: la bajada más empinada del valle.
   En cada bajada revisa:
   1. que llega (el piloto, por la ruta del juego);
   2. sin caídas: nunca queda más de 2,5 m bajo el suelo de la física, ni a más de 9 m de la ruta (no se salió por un borde), y no
      se cayó del vehículo (caida en 0 todo el tiempo);
   3. sin teletransportes: entre dos lecturas no avanza más de lo que deja su velocidad, y la red de seguridad del suelo (motor
      5.9.0) nunca tuvo que devolverlo a la vía (vueltasVia en 0).
   Uso: node juego/pruebas/vias-empinadas.mjs [vehículos,separados,por,comas] [bajadas,separadas,por,comas] */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { servir } from '../herramientas/servidor.mjs';
import { conducir } from './piloto.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const BAJADAS = {
  palmas: { nombre: 'Avenida de Las Palmas', de: [15595, 22750], a: [15311, 22750] },
  santa_elena: { nombre: 'Vía Santa Elena', de: [18909, 23500], a: [18714, 23510] },
  comuna13: { nombre: 'Veinte de Julio (Comuna 13)', de: [8750, 25802], a: [8917, 26000] },
  cable: { nombre: 'Trece de Noviembre y El Pinal, bajo el cable', de: [17515, 25617], a: [17246, 25475] }
};
const vehiculos = (process.argv[2] || 'foot,scooter,bike,moto,auto').split(',');
const bajadas = (process.argv[3] || Object.keys(BAJADAS).join(',')).split(',');
const srv = await servir(0), nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], ...(process.env.MC_CHROMIUM ? { executablePath: process.env.MC_CHROMIUM } : {}) });
const fallas = [], filas = [];
try {
  for (const b of bajadas) for (const v of vehiculos) {
    const B = BAJADAS[b]; assert.ok(B, 'bajada desconocida: ' + b);
    const ctx = await nav.newContext({ viewport: { width: 412, height: 860 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }), p = await ctx.newPage();
    const errores = []; p.on('pageerror', e => errores.push(String(e)));
    const guardado = { prologoVisto: true, mundo: 'valle', posValle: B.de, vehiculo: v, comprados: [...new Set(['foot', v])], valleVistos: ['llegada_rionegro_eleccion', 'mirador_valle_despeje'], ajustes: { manejo: 'avanza', hora: 'dia', clima: 'despejado' } };
    await p.addInitScript(g => { if (!sessionStorage.getItem('s')) { sessionStorage.setItem('s', '1'); localStorage.clear(); localStorage.setItem('runcity.v1', g); } }, JSON.stringify(guardado));
    await p.goto(srv.url + '/juego/?mundo=valle&depurar&trafico=0');
    await p.waitForFunction(() => window.RUN_CITY && window.RUN_CITY.listo, null, { timeout: 180000 });
    await p.locator('#p-jugar').tap();
    await p.waitForFunction(() => { const e = window.RUN_CITY.estado(); return !e.portada && e.sectores.length > 3; }, null, { timeout: 180000 });
    const cerrarPaneles = async () => { for (let k = 0; k < 4 && await p.evaluate(() => window.RUN_CITY.estado().pausa && !document.getElementById('panel').hidden); k++) { await p.locator('#panel-cerrar').tap(); await p.waitForTimeout(150); } };
    await cerrarPaneles();
    /* la ruta del juego, una sola vez desde arriba: la misma que sigue el piloto y contra la que se mide si se salió */
    await p.waitForFunction(a => !!window.RUN_CITY.ruta(a[0], a[1]), B.a, { timeout: 60000 });
    const ruta = await p.evaluate(a => window.RUN_CITY.ruta(a[0], a[1]), B.a), e0 = await p.evaluate(() => window.RUN_CITY.estado());
    const lejosDeRuta = (x, z) => { let m = Infinity; for (let i = 1; i < ruta.length; i++) { const [ax, az] = ruta[i - 1], [bx, bz] = ruta[i], dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz, u = L2 ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L2)) : 0; m = Math.min(m, Math.hypot(x - ax - dx * u, z - az - dz * u)); } return m; };
    const muestras = [], mal = [];
    let saltoMax = 0, lejosMax = 0, cayo = 0;
    const alPaso = (e, antes) => {
      muestras.push([e.x, e.z, e.y]);
      if (e.caida > 0) cayo++;
      lejosMax = Math.max(lejosMax, lejosDeRuta(e.x, e.z));
      if (antes && e.pasos > antes.pasos) {
        const d = Math.hypot(e.x - antes.x, e.z - antes.z), deja = Math.max(e.velocidad, antes.velocidad) * (e.pasos - antes.pasos) / 60 * 1.5 + 1.5;
        saltoMax = Math.max(saltoMax, d - deja); if (d > deja) mal.push(`un salto de ${d.toFixed(1)} m en ${e.pasos - antes.pasos} pasos`);
      }
    };
    let t = null;
    try { t = await conducir(p, cerrarPaneles, B.a, 12, ruta, 150000, { alPaso }); } catch (err) { mal.push(String(err.message).slice(0, 300)); }
    /* el suelo de la física bajo cada muestra, como lo ve el juego desde la altura del jugador (un puente peatonal de arriba no
       cuenta): nunca 2,5 m por debajo */
    const hondo = await p.evaluate(M => { const W = window.RUN_CITY._mundo; let peor = 0; for (const [x, z, y] of M) peor = Math.max(peor, W.superficie(x, z, y).h - y); return peor; }, muestras);
    const fin = await p.evaluate(() => window.RUN_CITY.estado());
    if (hondo > 2.5) mal.push(`quedó ${hondo.toFixed(1)} m bajo el suelo`);
    if (lejosMax > 9) mal.push(`se salió ${lejosMax.toFixed(1)} m de la ruta`);
    if (cayo) mal.push(`se cayó del vehículo (${cayo} lecturas)`);
    if (fin.vueltasVia) mal.push(`la red de seguridad lo devolvió ${fin.vueltasVia} veces a la vía`);
    if (errores.length) mal.push('errores: ' + errores.slice(0, 2).join(' | '));
    filas.push({ bajada: b, vehiculo: v, desnivel_m: Math.round(e0.y - fin.y), recorrido_m: t?.recorrido ?? null, juego_s: t?.juego_s ?? null, tope_ms: t?.vmax ?? null, fuera_de_ruta_m: +lejosMax.toFixed(1), bajo_suelo_m: +Math.max(0, hondo).toFixed(2), muro: fin.muroSuelo, bien: !mal.length });
    console.log(`${mal.length ? '✗' : '✓'} ${B.nombre}, ${v}: ${t ? `${t.recorrido} m en ${t.juego_s} s de juego, tope ${t.vmax} m/s, ` : ''}${Math.round(e0.y - fin.y)} m de bajada, a ${lejosMax.toFixed(1)} m de la ruta como mucho${mal.length ? ' · ' + mal.join('; ') : ''}`);
    if (mal.length) fallas.push(`${b}/${v}: ${mal.join('; ')}`);
    await ctx.close();
  }
} finally { await nav.close(); srv.cerrar(); }
console.log(JSON.stringify(filas));
if (fallas.length) { console.error(`\n${fallas.length} bajadas con problemas:\n- ` + fallas.join('\n- ')); process.exit(1); }
console.log(`\n✓ ${filas.length} bajadas por las vías más empinadas del valle, sin caídas ni teletransportes`);
