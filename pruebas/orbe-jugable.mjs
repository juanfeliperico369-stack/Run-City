/* Orbe jugada en Chromium móvil (412 × 860, táctil, CPU 4× más lenta), armada con herramientas/construir-orbe.mjs.
   Uso: node herramientas/construir-orbe.mjs && node pruebas/orbe-jugable.mjs [build/orbe]
   (MC_CHROMIUM=<ruta> para otro Chromium; MC_CAPTURAS=<carpeta> guarda las capturas para la revisión visual G-7)
   Pruebas honestas (plan § 11): teclas y toques de verdad (por el protocolo del navegador), sin teletransportes ni llamar al
   juego por dentro (solo se LEE window.RUN_CITY_MOTOR.estado()), esperando por el estado y no por tiempo; fluidez y memoria
   medidas mientras se mueve; pausa, sonido y controles reales; botones de 44 px o más; y se juega sin conexión.
   Recoge lo que probaba la versión de Codex (la carrera, el garaje de 18, el jetpack, el guardado y el puente). */
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises'; import { existsSync } from 'node:fs';
import { resolve, sep, extname, join } from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const raiz = resolve(process.argv[2] || 'build/orbe');
/* cuántos sectores trae el mundo armado (24 en la isla de hoy): se lee del índice, no se fija (O2‑A1) */
const SECTORES = JSON.parse(await readFile(join(raiz, 'datos', 'orbe', 'indice.json'), 'utf8')).sectores.length;
const tipos = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.rcs': 'application/octet-stream', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain' };
const servidor = createServer(async (q, r) => {
  try {
    let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
    const f = resolve(raiz, '.' + p); if (!f.startsWith(raiz + sep)) { r.writeHead(403); return r.end(); }
    r.writeHead(200, { 'Content-Type': tipos[extname(f)] || 'application/octet-stream' }); r.end(await readFile(f));
  } catch { r.writeHead(404); r.end(); }
});
await new Promise(ok => servidor.listen(0, '127.0.0.1', ok));
const base = `http://127.0.0.1:${servidor.address().port}`, capturas = process.env.MC_CAPTURAS || null;
if (capturas) await mkdir(capturas, { recursive: true });
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('  ✓ ' + m); };
const G = 180 / Math.PI, NORTE = process.env.MC_NORTE === 'correcto', SIGNO = NORTE ? 1 : -1;
const rutaEscena = '/juego/orbe/' + (NORTE ? '?norte=correcto' : '');

const navegador = await chromium.launch({ headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'], ...(process.env.MC_CHROMIUM ? { executablePath: process.env.MC_CHROMIUM } : {}) });
try {
  const ctx = await navegador.newContext({ viewport: { width: 412, height: 860 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  const page = await ctx.newPage(), errores = [], externos = [];
  page.on('pageerror', e => errores.push(String(e))); page.on('console', m => { if (m.type() === 'error') errores.push(m.text()); });
  page.on('request', q => { if (!q.url().startsWith(base) && !q.url().startsWith('data:')) externos.push(q.url()); });
  const cdp = await ctx.newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const toque = (type, puntos) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: puntos.map(([x, y], i) => ({ x, y, id: i + 1, radiusX: 4, radiusY: 4, force: 1 })) });
  const E = () => page.evaluate(() => window.RUN_CITY_MOTOR.estado());
  const esperar = (f, arg, ms = 60000) => page.waitForFunction(f, arg, { timeout: ms, polling: 'raf' });
  const foto = async nombre => { if (capturas) await page.screenshot({ path: join(capturas, nombre) }); };
  try {
    await page.goto(base + rutaEscena);   // la raíz abre el juego (juego/); esta prueba es de la escena del motor
    await esperar(() => window.RUN_CITY_MOTOR?.estado().listo, undefined, 90000);
    const ini = await E();
    if (NORTE) ok(ini.orientacion.norteCorrecto && ini.orientacion.raizZ === -1 && Math.abs(ini.orientacion.avatarZ+ini.z)<0.01 && ini.orientacion.modeloDet>0 && ini.orientacion.traficoDet>0,'mundo reflejado una vez, jugador y tráfico no reflejados');
    ok(ini.x === 1350 && ini.z === 1110 && ini.rumbo === 0, 'arranca en el Kilómetro Cero, de frente a la sede de EMSAY');
    ok(ini.drawCalls > 1 && ini.carga.lotes > 0 && ini.obstaculos > 0 && Object.values(ini.carga.carga.formatos).includes('RCS1'), `la isla cargó por sectores en RCS1 (${ini.carga.visibles.length} visibles, ${ini.obstaculos} edificios para la cámara)`);
    /* ---- la vida urbana del motor: carros por los carriles, muebles, señales y adoquín de la plaza ---- */
    if ((await E()).vida) {
      await esperar(() => window.RUN_CITY_MOTOR.estado().vida.carros >= 2 && window.RUN_CITY_MOTOR.estado().vida.adoquin > 0, undefined, 60000);
      const v0 = (await E()).vida, uno = v0.posiciones[0];
      await esperar(([id, x, z]) => { const a = window.RUN_CITY_MOTOR.estado().vida.posiciones.find(p => p[0] === id); return !a || Math.hypot(a[1] - x, a[2] - z) > 3; }, uno, 60000);
      ok(v0.muebles === 27 && v0.senales === 11 && v0.adoquin > 0, `la plaza tiene sus ${v0.muebles} muebles, ${v0.senales} señales y su adoquín, y ${v0.carros} carros andan por los carriles`);
      /* A‑R8 (motorcity #56): cuadro a cuadro, ningún carro queda bajo la vía que se ve (se apoya en ella y se inclina) */
      await esperar(() => { const s = window.RUN_CITY_MOTOR.estado().vida.suelo; return s.cuadros >= 120 && s.lecturas >= 120; }, undefined, 60000);
      const sv = (await E()).vida.suelo;
      ok(sv.peor < 0.25, `cuadro a cuadro ningún carro queda bajo la vía que se ve: ${sv.cuadros} cuadros y ${sv.lecturas} lecturas; lo más hundido, ${Math.max(0, sv.peor).toFixed(2)} m`);
    }
    ok(ini.camara.distancia > 20 && ini.camara.distancia <= 37 && Math.abs(ini.camara.inclinacion * G - 50) < 23, `la cámara panorámica a lo justo: ${ini.camara.distancia.toFixed(1)} m a ${(ini.camara.inclinacion * G).toFixed(0)}°`);
    await foto('orbe-1-inicio-412x860.png');

    /* ---- la carrera por la ciclovía de la plaza, el carril y la salida continua ---- */
    ok(ini.vehiculo === 'bike', 'empieza en la bici');
    await esperar(() => !document.getElementById('carrera').hidden);
    ok(true, 'sobre la ciclovía aparece «➜ Seguir la ciclorruta»');
    const antes = await E(); await page.locator('#carrera').tap();
    await esperar(() => window.RUN_CITY_MOTOR.estado().carrera?.fase === 'carrera');
    await esperar(() => window.RUN_CITY_MOTOR.estado().camara.carrera === 1);
    ok(true, 'entra a la carrera y la cámara pasa a la persecución');
    await esperar(() => window.RUN_CITY_MOTOR.estado().carrera?.distancia > 4);
    await toque('touchStart', [[110, 700]]); await toque('touchMove', [[170, 700]]);
    await esperar(signo => signo * (window.RUN_CITY_MOTOR.estado().carrera?.carril ?? 0) > 0.3 || window.RUN_CITY_MOTOR.estado().carrera?.fase !== 'carrera', SIGNO, 20000);
    await toque('touchEnd', []);
    const enCarrera = await E();
    ok(SIGNO * enCarrera.carrera.carril > 0.3 || enCarrera.carrera.fase !== 'carrera', 'la palanca a la derecha cambia al carril de la derecha');
    await foto('orbe-2-carrera-412x860.png');
    const previo = await E(); await page.locator('#carrera').tap();
    await esperar(() => window.RUN_CITY_MOTOR.estado().carrera === null);
    await esperar(() => window.RUN_CITY_MOTOR.estado().camara.carrera === 0);
    const libre = await E();
    /* sin saltos, por estado (no por tiempo): queda justo donde la dejó la carrera, más adelante que cuando se pidió salir */
    ok(libre.distanciaUltima > 4 && libre.velocidad === 0 && libre.salidaCarrera && Math.hypot(libre.x - libre.salidaCarrera.x, libre.z - libre.salidaCarrera.z) < 0.5 && libre.distanciaUltima >= previo.carrera.distancia - 1e-6 && Math.hypot(libre.x - antes.x, libre.z - antes.z) > 3, `sale de la carrera donde iba, sin saltos (${libre.distanciaUltima.toFixed(0)} m recorridos), y vuelve la panorámica`);

    /* ---- el teclado: W va hacia donde mira la cámara; la pausa congela la física ---- */
    const w0 = await E(); await page.keyboard.down('KeyW');
    await esperar(p => { const s = window.RUN_CITY_MOTOR.estado(); return Math.hypot(s.x - p.x, s.z - p.z) > 3; }, { x: w0.x, z: w0.z });
    await page.keyboard.up('KeyW');
    const w = await E(), dir = Math.atan2(w.x - w0.x, w.z - w0.z), cam = w0.camara.guinada;
    ok(Math.abs(Math.atan2(Math.sin(dir - cam), Math.cos(dir - cam))) < 0.35, 'con W avanza hacia donde mira la cámara');
    await page.locator('#pausa').tap(); await esperar(() => window.RUN_CITY_MOTOR.estado().pausa);
    const pausado = await E(); await page.keyboard.down('KeyW');
    await page.evaluate(() => new Promise(ok => { let k = 0; const f = () => (++k > 30 ? ok() : requestAnimationFrame(f)); requestAnimationFrame(f); }));
    await page.keyboard.up('KeyW');
    const congelado = await E(); ok(congelado.pasos === pausado.pasos && congelado.z === pausado.z, 'en pausa la física no da ni un paso');
    await page.locator('#pausa').tap(); await esperar(() => !window.RUN_CITY_MOTOR.estado().pausa);

    /* ---- la palanca flotante, con el pulgar, a pie ---- */
    await page.locator('#garaje').tap(); await page.locator('#listaGaraje button[data-vehiculo="foot"]').tap();
    await esperar(() => window.RUN_CITY_MOTOR.estado().vehiculo === 'foot');
    const pie = await E();
    await toque('touchStart', [[110, 700]]); await toque('touchMove', [[110, 640]]);
    await esperar(p => { const s = window.RUN_CITY_MOTOR.estado(); return Math.hypot(s.x - p.x, s.z - p.z) > 1.5; }, { x: pie.x, z: pie.z });
    await toque('touchEnd', []); await esperar(() => window.RUN_CITY_MOTOR.estado().velocidad === 0);
    ok(true, 'la palanca flotante camina, y al soltarla se para');
    const cajas = await page.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return { id: b.id || b.textContent, x: r.x, y: r.y, w: r.width, h: r.height }; }));
    for (const b of cajas) ok(b.w >= 44 && b.h >= 44 && b.x >= 0 && b.y >= 0 && b.x + b.w <= 412 && b.y + b.h <= 860, `«${b.id}» mide ${Math.round(b.w)}×${Math.round(b.h)} y está entero`);

    /* ---- el garaje de Run Scooter: los 18, por la interfaz ---- */
    const ids = ['bike', 'foot', 'correr', 'quad', 'inline', 'skate', 'long', 'scooter', 'uni', 'trike', 'ebike', 'escooter', 'euc', 'moped', 'moto', 'auto', 'camion', 'jetpack'];
    for (const id of ids) {
      await page.locator('#garaje').tap(); await page.locator(`#listaGaraje button[data-vehiculo="${id}"]`).tap();
      await esperar(i => window.RUN_CITY_MOTOR.estado().vehiculo === i, id, 10000);
    }
    ok(true, 'los 17 vehículos y correr, elegidos en el garaje');
    await page.locator('#impulso').waitFor({ state: 'visible' });   /* el botón aparece en el cuadro siguiente al cambio */
    const imp = await page.locator('#impulso').boundingBox(); await toque('touchStart', [[imp.x + imp.width / 2, imp.y + imp.height / 2]]);
    await esperar(() => window.RUN_CITY_MOTOR.estado().vuelo > 0.3, undefined, 10000); await toque('touchEnd', []);
    await esperar(() => window.RUN_CITY_MOTOR.estado().vuelo === 0, undefined, 20000);
    ok(true, 'el jetpack sube con ⬆ y vuelve a tocar el suelo');
    await page.locator('#garaje').tap(); await page.locator('#listaGaraje button[data-vehiculo="bike"]').tap();

    /* ---- la cámara a gusto: dos dedos y centrar ---- */
    const z0 = (await E()).camara.zoom;
    await toque('touchStart', [[300, 420], [330, 470]]);
    for (let k = 1; k <= 10; k++) await toque('touchMove', [[300 - k * 8, 420 - k * 10], [330 + k * 8, 470 + k * 10]]);
    await toque('touchEnd', []);
    await esperar(z => window.RUN_CITY_MOTOR.estado().camara.zoom > z + 0.2, z0);
    ok(true, 'el pellizco acerca la cámara');
    await page.locator('#centrar').tap(); await esperar(() => Math.abs(window.RUN_CITY_MOTOR.estado().camara.zoom - 0.36) < 1e-3);
    ok(true, '◎ la centra y la devuelve a lo justo');

    /* ---- el sonido y el guardado ---- */
    await page.locator('#ajustes').tap(); await page.locator('#sonido').tap();
    await esperar(() => window.RUN_CITY_MOTOR.estado().sonido, undefined, 10000); await page.locator('#sonido').tap();
    ok(true, 'el sonido se prende y se apaga desde Opciones');
    /* los tres esquemas del motor en Opciones: directo → manubrio → «avanza solo» (motorcity #50) → directo */
    for (const esq of ['manubrio', 'avanza', 'directo']) { await page.locator('#oEsquema').tap(); await esperar(e => window.RUN_CITY_MOTOR.estado().ajustes.esquemaVehiculo === e, esq, 5000); }
    await page.locator('#oEsquema').tap(); await page.locator('#oEsquema').tap();
    await esperar(() => window.RUN_CITY_MOTOR.estado().ajustes.esquemaVehiculo === 'avanza' && /avanza solo/.test(document.getElementById('oEsquema').textContent), undefined, 5000);
    await page.locator('#oEsquema').tap(); await esperar(() => window.RUN_CITY_MOTOR.estado().ajustes.esquemaVehiculo === 'directo', undefined, 5000);
    ok(true, 'Opciones recorre los tres esquemas del vehículo: directo, manubrio y «avanza solo»');
    /* con «avanza solo» la bici arrancó sola: antes de guardar se espera a que vuelva a quedar quieta */
    await esperar(() => window.RUN_CITY_MOTOR.estado().velocidad < 0.01, undefined, 20000);
    const punto = await E(); await page.locator('#guardar').tap();
    await page.waitForFunction(() => /Guardado/.test(document.getElementById('guardar').textContent));
    await page.reload(); await esperar(() => window.RUN_CITY_MOTOR?.estado().listo, undefined, 90000);
    const vuelta = await E();
    ok(Math.hypot(vuelta.x - punto.x, vuelta.z - punto.z) < 1e-6 && vuelta.vehiculo === 'bike' && vuelta.distanciaUltima === punto.distanciaUltima, 'al volver a abrir sigue donde guardó, en la bici');

    /* ---- fluidez y memoria con CPU 4×, rodando ---- */
    await page.evaluate(() => window.RUN_CITY_MOTOR.reiniciarMedidas());
    await toque('touchStart', [[110, 700]]); await toque('touchMove', [[110, 630]]);
    const p0 = (await E()).pasos; await esperar(p => window.RUN_CITY_MOTOR.estado().pasos > p + 300, p0, 90000);
    await toque('touchMove', [[60, 660]]); const p1 = (await E()).pasos; await esperar(p => window.RUN_CITY_MOTOR.estado().pasos > p + 240, p1, 90000);
    await toque('touchEnd', []);
    const t = (await page.evaluate(() => window.RUN_CITY_MOTOR.tiempos())).slice(10).sort((a, b) => a - b), med = t[Math.floor(t.length / 2)], p95 = t[Math.floor(t.length * 0.95)];
    const mem = await page.evaluate(() => performance.memory ? performance.memory.usedJSHeapSize / 1048576 : 0), m = (await E()).medidas;
    const fin = await E();
    console.log(`  · CPU 4× con WebGL por software: cuadro mediano ${med.toFixed(1)} ms (${(1000 / med).toFixed(0)} fps), p95 ${p95.toFixed(1)} ms; resolución ${fin.calidad}; memoria JS ${mem.toFixed(1)} MB; ${m.cuadros} cuadros, ${m.tapado} con algo tapando; ${fin.genericos} edificios genéricos y ${fin.arboles} árboles cargados`);
    ok(fin.fallos === 0, 'ningún cuadro falló');
    ok(mem < 150, `memoria JS bajo 150 MB (${mem.toFixed(1)} MB)`);
    ok(m.dentro === 0 && m.fuera === 0, `en ${m.cuadros} cuadros la cámara nunca quedó dentro de un edificio y el jugador siempre se vio`);
    await foto('orbe-3-rodando-412x860.png');

    /* ---- «avanza solo»: iniciar en Km Cero mediante UI normal; la sesión anterior puede terminar frente a un muro. ---- */
    await page.locator('#ajustes').tap();
    await page.locator('#oReiniciar').tap();
    await esperar(() => {const s=window.RUN_CITY_MOTOR.estado();return s.listo&&Math.hypot(s.x-1350,s.z-1110)<.2;}, undefined,90000);
    await page.locator('#ajustes').tap();
    for (let i = 0; i < 3 && (await E()).ajustes.esquemaVehiculo !== 'avanza'; i++) await page.locator('#oEsquema').tap();
    ok((await E()).ajustes.esquemaVehiculo === 'avanza' && /avanza solo/.test(await page.locator('#oEsquema').textContent()), 'en Opciones, el vehículo pasa a «avanza solo»');
    await page.locator('#cerrarOpciones').tap();
    const recta = await E();
    await esperar(([x,z])=>{const s=window.RUN_CITY_MOTOR.estado();return Math.hypot(s.x-x,s.z-z)>3&&s.velocidad>2;},[recta.x,recta.z],90000);
    ok(true,'sin tocar nada, la bici avanza sola');
    const a0 = await E();
    await toque('touchStart', [[330, 560]]);   /* la mitad derecha gira (contra una pared, gira hasta salir) sin dejar de avanzar */
    await esperar(([r, x, z]) => { const s = window.RUN_CITY_MOTOR.estado(); return s.velocidad > 2 && Math.abs(Math.atan2(Math.sin(s.rumbo - r), Math.cos(s.rumbo - r))) > 0.5 && Math.hypot(s.x - x, s.z - z) > 2; }, [a0.rumbo, a0.x, a0.z], 90000);
    await toque('touchEnd', []);
    ok(true, 'la mitad derecha de la pantalla hace girar la bici, que sigue avanzando');
    await toque('touchStart', [[330, 560], [70, 560]]);
    await esperar(() => window.RUN_CITY_MOTOR.estado().velocidad < 0.1, undefined, 60000);
    await toque('touchEnd', []);
    ok(await page.evaluate(() => [...document.querySelectorAll('[data-palanca]')].every(e => e.hidden)), 'con un dedo en cada mitad frena hasta parar, y no se dibuja la palanca');
    await page.locator('#ajustes').tap(); await page.locator('#oEsquema').tap(); await page.locator('#cerrarOpciones').tap();
    await esperar(() => window.RUN_CITY_MOTOR.estado().ajustes.esquemaVehiculo === 'directo');

    /* ---- la calidad a gusto (flexibilidad): automática, alta, media o baja; la baja apaga las sombras ---- */
    await page.locator('#ajustes').tap();
    const cajaCalidad = await page.locator('#oCalidad').boundingBox();
    for (let i = 0; i < 4 && (await E()).calidadFija !== 'baja'; i++) await page.locator('#oCalidad').tap();
    const baja = await E();
    ok(cajaCalidad.height >= 44 && baja.calidadFija === 'baja' && baja.luz === 'baja' && /baja/.test(await page.locator('#oCalidad').textContent()), 'en Opciones, la calidad se fija en baja (sin sombras)');
    await page.locator('#oCalidad').tap(); await esperar(() => window.RUN_CITY_MOTOR.estado().calidadFija === null);
    ok(/automática/.test(await page.locator('#oCalidad').textContent()), 'y vuelve a automática');
    await page.locator('#cerrarOpciones').tap();

    /* ---- al girar el celular ---- */
    await page.setViewportSize({ width: 860, height: 412 });
    await page.waitForSelector('#aviso:not([hidden])');
    await page.locator('#avisoSi').tap(); await esperar(() => window.RUN_CITY_MOTOR.estado().ajustes.palanca.modo === 'fija');
    ok(true, 'en horizontal recomienda la palanca fija, y «Usar» la deja');
    await foto('orbe-4-horizontal-860x412.png');
    await page.setViewportSize({ width: 412, height: 860 });

    /* ---- sin conexión: el trabajador de servicio guarda la isla ---- */
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.reload(); await esperar(() => window.RUN_CITY_MOTOR?.estado().listo, undefined, 90000);
    await ctx.setOffline(true);
    await page.reload(); await esperar(() => window.RUN_CITY_MOTOR?.estado().listo, undefined, 90000);
    ok(true, 'sin conexión la isla abre y carga (trabajador de servicio)');
    const offline = await page.evaluate(async () => {
      const base = new URL('../../datos/orbe/', location.href);
      const index = await fetch(new URL('indice.json', base)).then(r => { if (!r.ok) throw Error('Índice sin conexión'); return r.json(); });
      const datos = await Promise.all(index.sectores.map(async s => {
        const [json,bin] = await Promise.all([fetch(new URL(s.url,base)),fetch(new URL(s.url_binaria,base))]);
        if(!json.ok||!bin.ok)throw Error('Sector sin conexión: '+s.id);
        const b=new Uint8Array(await bin.arrayBuffer()),j=await json.json();
        return j.id===s.id && b.length===s.bytes_binarios && b[0]===82 && b[1]===67 && b[2]===83 && b[3]===49;
      }));
      return {total:index.sectores.length,ok:datos.every(Boolean),controlado:!!navigator.serviceWorker.controller};
    });
    ok(offline.total===SECTORES && SECTORES > 0 && offline.ok && offline.controlado, `sin conexión: los ${SECTORES} sectores JSON y RCS1 completos, no solo los residentes`);
    // La caché tiene alcance propio, y no captura rutas externas al paquete.
    const nombres=await page.evaluate(()=>caches.keys());
    ok(nombres.some(k=>k.startsWith('run-city-orbe-' + encodeURIComponent(new URL('../../', page.url()).pathname) + '-')), 'caché versionada y separada por alcance');

    await ctx.setOffline(false);
    ok(errores.length === 0, 'sin errores en la consola' + (errores.length ? ': ' + errores.join(' | ') : ''));
    ok(externos.length === 0, 'sin pedir nada a internet');
  } catch (e) { console.error('Diagnóstico de Orbe:', errores, externos, await E().catch(() => null)); throw e; }

  /* ---- el puente del Río Mundo: desde una partida de la primera escena (v1), que se importa ---- */
  const pp = await ctx.newPage(), erroresPuente = [];
  pp.on('pageerror', e => erroresPuente.push(String(e)));
  /* la partida v1 se pone solo al abrir esta pestaña (sessionStorage), no en cada página: el prólogo debe encontrar lo guardado */
  await pp.addInitScript(() => { if (sessionStorage.getItem('prueba-v1')) return; sessionStorage.setItem('prueba-v1', '1'); localStorage.removeItem('run-city.orbe'); localStorage.setItem('run-city.orbe.v1', JSON.stringify({ version: 1, mundo: 'orbe-g0', x: 1350, z: 670, rumbo: 0, vehiculo: 'bike', distancia: 0, cruces: 0 })); });
  await pp.goto(base + rutaEscena);
  await pp.waitForFunction(() => window.RUN_CITY_MOTOR?.estado().listo, undefined, { timeout: 90000, polling: 'raf' });
  const ip = await pp.evaluate(() => window.RUN_CITY_MOTOR.estado());
  ok(ip.z === 670 && ip.vehiculo === 'bike', 'la partida de la primera escena (v1) se importa: en la bici, al sur del puente');
  await pp.keyboard.down('KeyW');
  await pp.waitForFunction(() => { const s = window.RUN_CITY_MOTOR.estado(); return s.z > 750 && s.nivel === 1 && s.y > 20 && s.y < 23; }, undefined, { timeout: 120000, polling: 'raf' });
  await pp.keyboard.up('KeyW');
  const mitad = await pp.evaluate(() => window.RUN_CITY_MOTOR.estado());
  ok(mitad.nivel === 1 && mitad.carga.errores.length === 0 && erroresPuente.length === 0, `cruza el Puente del Río Mundo por el tablero (nivel 1, a ${mitad.y.toFixed(1)} m)`);
  if (capturas) await pp.screenshot({ path: join(capturas, 'orbe-5-puente-412x860.png') });

  /* ---- el prólogo de Claude B se abre desde las opciones, con un toque (si la versión armada lo trae) ---- */
  if (existsSync(join(raiz, 'juego', 'index.html'))) {
    await pp.locator('#ajustes').tap(); await pp.locator('#oPrologo').waitFor({ state: 'visible' });
    const caja = await pp.locator('#oPrologo').boundingBox();
    await pp.locator('#oPrologo').tap();
    await pp.waitForFunction(() => window.RUN_CITY?.estado?.().listo, undefined, { timeout: 90000 });
    const guardada = await pp.evaluate(() => JSON.parse(localStorage.getItem('run-city.orbe') || 'null'));
    ok(caja.height >= 44 && new URL(pp.url()).pathname.endsWith('/juego/') && guardada?.datos?.z > 750 && erroresPuente.length === 0,
      `«Ir al prólogo» (${Math.round(caja.height)} px) abre la escena de la historia y deja guardado dónde iba`);
  }
  console.log(`✓ Orbe jugable en Chromium móvil: ${n} pruebas`);
} finally { await navegador.close(); servidor.close(); }
