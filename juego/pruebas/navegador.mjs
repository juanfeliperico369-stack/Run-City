/* Run City · prueba honesta en el navegador (Chromium, 412 × 860, táctil): juega con teclas y toques reales.
   - Nada se teletransporta: el jugador camina, rueda y llega a la ciclovía manejando (un bot que solo oprime teclas).
   - Todo espera por el estado del juego (window.RUN_CITY.estado()), no por tiempo.
   - Revisa: arranque sin errores; en cada pantalla, todos los botones de 44 px o más, sin texto recortado y dentro de la
     pantalla (el ✕ de 48, G‑7 H‑2.1); el tema de comun/ui y las misiones de Antigravity leídos; el diálogo completo;
     moverse con teclado y con la palanca táctil, el manejo «avanza solo» con toques reales,
     la pausa que sí pausa (la física no avanza ni un paso), el garaje, la velocidad arcade de la bici (§ 12), la cámara
     panorámica sobre el jugador y la carrera en la ciclovía real (entrar, avanzar y salir en el mismo punto).
   Uso: node juego/pruebas/navegador.mjs [carpeta de capturas]   (MC_CHROMIUM=/ruta/chromium si no está el de Playwright;
   MC_CPU=3 para probar con la página 3 veces más lenta) */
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
  /* MC_CPU=3 hace la página 3 veces más lenta (como la CI o un celular modesto): el piloto y las esperas deben aguantarlo */
  if (process.env.MC_CPU) await (await ctx.newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate: Number(process.env.MC_CPU) });
  /* los errores de la página, y de cada recurso que falla, con su dirección (la consola no la dice) */
  p.on('pageerror', e => errores.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) errores.push(m.text()); });
  p.on('response', r => { if (r.status() >= 400) errores.push(r.status() + ' ' + new URL(r.url()).pathname); });
  p.on('requestfailed', r => errores.push('falló ' + new URL(r.url()).pathname + ' (' + (r.failure() || {}).errorText + ')'));
  const estado = () => p.evaluate(() => window.RUN_CITY.estado());
  /* espera por estado; si se acaba el tiempo, dice si el bucle del motor se tragó un error (bucle.fallos) */
  const esperar = (fn, arg, ms = 60000) => p.waitForFunction(fn, arg, { timeout: ms }).catch(async err => {
    const f = await p.evaluate(() => { const e = window.RUN_CITY?.estado?.(); return e ? { fallos: e.fallos, ultimo: e.ultimoFallo, x: Math.round(e.x), z: Math.round(e.z), v: Math.round(e.velocidad * 100) / 100, veh: e.vehiculo, auto: e.auto, manejo: e.manejo, pausa: e.pausa, racha: e.racha && e.racha.fase } : null; }).catch(() => null);
    throw new Error(err.message + (f ? '\n  estado: ' + JSON.stringify({ ...f, ultimo: undefined }) : '') + (f && f.fallos ? '\n  el bucle tuvo ' + f.fallos + ' cuadros con error; el último: ' + f.ultimo : ''));
  });
  /* una página perdida encontrada por el camino detiene el juego y se muestra: se cierra con el ✕, como haría una persona */
  const cerrarPagina = async () => {
    const hay = await p.evaluate(() => window.RUN_CITY.estado().pausa && !document.getElementById('panel').hidden && !document.querySelector('#panel button.mejora, #r-seguir, #z-seguir, #a-manejo, button[data-v]'));
    if (hay) { await p.locator('#panel-cerrar').tap(); await esperar(() => !window.RUN_CITY.estado().pausa, undefined, 5000); }
    return hay;
  };
  const foto = async n => { if (capturas) await p.screenshot({ path: path.join(capturas, n + '.png') }); };
  /* todos los botones visibles: 44 px o más, el texto completo (sin «…» del navegador) y dentro de la pantalla (los de las
     listas que se desplazan pueden quedar abajo) */
  const auditar = async donde => {
    const malos = await p.evaluate(() => [...document.querySelectorAll('button')].flatMap(b => {
      if (!b.getClientRects().length) return [];
      const r = b.getBoundingClientRect(), n = b.id || b.textContent.trim(), out = [];
      if (r.width < 44 || r.height < 44) out.push(n + ' mide ' + Math.round(r.width) + '×' + Math.round(r.height));
      if (b.scrollWidth > b.clientWidth + 1) out.push(n + ' tiene el texto recortado');
      if (!b.closest('.lista') && (r.left < -0.5 || r.top < -0.5 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5)) out.push(n + ' se sale de la pantalla');
      return out;
    }));
    assert.deepEqual(malos, [], donde + ': ' + malos.join('; '));
  };
  const dentro = async sel => { const b = await p.locator(sel).boundingBox(); assert.ok(b, sel + ' no se ve'); assert.ok(b.width >= 44 && b.height >= 44, sel + ' mide ' + b.width + '×' + b.height + ' (mínimo 44 px)'); assert.ok(b.x >= 0 && b.y >= 0 && b.x + b.width <= 412 && b.y + b.height <= 860, sel + ' queda recortado'); return b; };

  await p.goto(srv.url + '/juego/?mundo=orbe&semilla=11');   /* la semilla repite los puntos de la racha (el resto no cambia) */
  await esperar(() => window.RUN_CITY?.listo, undefined, 120000);
  for (const sel of ['#p-jugar', '#p-racha', '#p-carrera', '#p-mas', '#p-ajustes']) await dentro(sel);
  /* «Más modos» (29‑dic): los demás modos salen en el mismo sitio, enteros, y «Volver» los guarda */
  await p.locator('#p-mas').tap(); for (const sel of ['#p-circuito', '#p-garaje', '#p-historia', '#p-bolsillo', '#p-mas']) await dentro(sel); await p.locator('#p-mas').tap(); assert.ok(await p.locator('#p-carrera').isVisible() && !await p.locator('#p-garaje').isVisible(), '«Volver» deja la portada corta');
  await auditar('portada');
  await foto('01-portada');
  /* la flexibilidad no rompe la alineación: con la interfaz «Muy grande» y «Compacta», todo sigue entero y dentro */
  for (const escala of ['1.3', '0.92', '1']) {
    await p.locator('#p-ajustes').tap();
    await esperar(() => !!document.querySelector('#a-escala'));
    await p.locator('#a-escala').selectOption(escala);
    await dentro('#panel-cerrar');
    await p.locator('#panel-cerrar').tap();
    await esperar(() => document.getElementById('panel').hidden);
    await auditar('portada a escala ' + escala);
  }
  await p.locator('#p-jugar').tap();
  await esperar(() => { const e = window.RUN_CITY.estado(); return !e.portada && !e.pausa; });
  for (const sel of ['#b-pausa', '#b-camara', '#b-saltar', '#b-correr', '#b-freno', '#b-vehiculo']) await dentro(sel);
  const e0 = await estado();
  assert.equal(e0.vehiculo, 'foot', 'se empieza a pie, como en Run Scooter');
  /* lo que el motor ya trae se usa del motor (la copia de motor/ lo dice en VERSION.json) */
  const V = JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'motor', 'VERSION.json'), 'utf8')).archivos || {};
  if ('src/nucleo/bucle.js' in V) assert.equal(e0.motor.bucle, 'motor', 'el bucle de paso fijo es el del motor');
  if ('src/fisica/arcade.js' in V) assert.equal(e0.motor.fisica, 'motor', 'el movimiento del § 12 es el del motor');
  if ('src/camara/camara.js' in V) assert.equal(e0.motor.camara, 'motor § 5', 'la cámara es la única del § 5, la del motor');
  if ('src/fisica/utileria.js' in V && 'src/render/utileria.js' in V) assert.equal(e0.motor.utileria, 'motor', 'la utilería que sale volando es la del motor (A‑P5)');
  assert.ok(e0.sectores.length >= 4, 'los sectores cercanos cargaron: ' + e0.sectores);
  /* la cámara: panorámica, arriba del jugador y a la distancia justa (§ 5) */
  const dCam = Math.hypot(e0.camara.x - e0.x, e0.camara.y - e0.y, -e0.camara.z - e0.z);
  assert.ok(e0.camara.y > e0.y + 10 && dCam > 15 && dCam < 90, 'la cámara está a ' + dCam.toFixed(1) + ' m y ' + (e0.camara.y - e0.y).toFixed(1) + ' m arriba');
  /* el pasto y las flores en 3D crecen alrededor del repartidor en la grama del Kilómetro Cero (y no en las vías, los andenes
     ni los edificios: donde el suelo del barrio no es grama no crecen) */
  await esperar(() => { const v = window.RUN_CITY.estado().vegetacion; return v.pendientes === 0 && v.matas >= 60 && v.flores >= 3; });
  await foto('02-inicio');
  await auditar('inicio');
  /* las perspectivas (se empieza cerca, para que se vea quién juega, y la maqueta de PAKO 2 y las demás se cambian jugando) */
  if (e0.perspectiva) {
    assert.equal(e0.perspectiva, 'justa', 'se empieza cerca del repartidor');
    for (const [id, max] of [['cercano', 24], ['maqueta', 90], ['justa', 45]]) {
      await p.locator('#b-perspectiva').tap();
      await esperar(([i, m]) => { const e = window.RUN_CITY.estado(); return e.perspectiva === i && e.distanciaCamara < m; }, [id, max], 10000);
    }
  }
  /* los tokens de comun/ui/temas.json (G‑5) y las misiones de misiones-prologo.json, leídos de verdad */
  assert.ok(['--panel', '--primario', '--accion', '--paginas', '--hojas', '--creditos', '--dialogo-lineas'].every(v => e0.tema.includes(v)), 'el tema de comun/ui: ' + e0.tema);
  const MP = JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'contenido', 'run-city', 'misiones-prologo.json'), 'utf8'));
  assert.equal(e0.mision.nombre, MP.misiones[0].nombre, 'la misión se llama como en misiones-prologo.json');
  /* el diálogo de la editora se lee completo (nada recortado ni escondido): lo largo pasa a la página siguiente */
  const leerDialogo = () => p.evaluate(() => { const d = document.getElementById('dialogo'), t = document.getElementById('dialogo-texto'); return { visible: !d.hidden, cabe: t.scrollHeight <= t.clientHeight + 1, texto: t.textContent, boton: document.getElementById('dialogo-seguir').textContent }; });
  const d1 = await leerDialogo();
  assert.ok(d1.visible && d1.cabe, 'el diálogo se ve completo: ' + JSON.stringify(d1));
  await p.locator('#dialogo-seguir').tap();
  await esperar(t => { const d = document.getElementById('dialogo'), x = document.getElementById('dialogo-texto'); return d.hidden || (x.textContent !== t && x.scrollHeight <= x.clientHeight + 1); }, d1.texto, 10000);

  /* caminar con el teclado (de verdad: se oprime la tecla y se espera a que se mueva): hacia la puerta de EMSAY */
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
  await auditar('pausa');
  await p.locator('#z-seguir').tap();
  await esperar(() => !window.RUN_CITY.estado().pausa);

  /* la palanca táctil: un dedo real sobre la zona de la palanca (CDP) */
  const zona = await p.locator('#zona-palanca').boundingBox(), cdp = await ctx.newCDPSession(p);
  const x0 = zona.x + 80, y0 = zona.y + zona.height - 80, antes = await estado();
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y: y0, id: 1 }] });
  /* hacia abajo de la pantalla (el sur): al norte está la fachada de EMSAY, contra la que acaba de caminar */
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 + 10, y: y0 + 50, id: 1 }] });
  await esperar(([x, z]) => { const e = window.RUN_CITY.estado(); return Math.hypot(e.x - x, e.z - z) > 2; }, [antes.x, antes.z]);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });

  /* el garaje: elegir la bicicleta y rodar (3‑dic, la física real: la bici va a 30 km/h en plano, 8,3 m/s; pasa de 6 m/s en
     unos 4 s; antes, el § 12 arcade: 11 m/s en 1,8 s) */
  await p.locator('#b-vehiculo').tap();
  await esperar(() => !!document.querySelector('#panel:not([hidden]) button[data-v="bike"]'));
  await auditar('garaje');
  const cerrar = await dentro('#panel-cerrar');
  assert.ok(cerrar.width >= 48 && cerrar.height >= 48, 'el ✕ del panel mide ' + cerrar.width + '×' + cerrar.height + ' (G‑7, H‑2.1: 48 × 48)');
  await p.locator('button[data-v="bike"]').tap();
  await esperar(() => window.RUN_CITY.estado().vehiculo === 'bike' && !window.RUN_CITY.estado().pausa);
  /* hacia el sur por la calzada oriental de la glorieta, que está despejada (al norte está la fachada de EMSAY) */
  await p.keyboard.down('KeyS');
  await esperar(() => window.RUN_CITY.estado().velocidad > 6, undefined, 30000);
  const rapida = await estado();
  await p.keyboard.up('KeyS');
  await foto('04-bici');
  /* el avance automático (⏩, pedido del autor): sin tocar nada la bici sigue; al apagarlo, frena sola hasta parar */
  await dentro('#b-auto');
  await p.locator('#b-auto').tap();
  await esperar(() => window.RUN_CITY.estado().auto, undefined, 5000);
  const a1 = await estado();
  await esperar(([x, z]) => { const e = window.RUN_CITY.estado(); return e.velocidad > 3 && Math.hypot(e.x - x, e.z - z) > 15; }, [a1.x, a1.z], 20000);
  await p.locator('#b-auto').tap();
  await esperar(() => { const e = window.RUN_CITY.estado(); return !e.auto && e.velocidad < 0.3; }, undefined, 20000);
  /* un mando (en la CI no hay uno físico: se conecta por la Gamepad API del navegador, que es lo que el juego lee) */
  await p.evaluate(() => { window.__mando = { connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }; navigator.getGamepads = () => [window.__mando]; });
  const m0 = await estado();
  await p.evaluate(() => { window.__mando.axes[1] = -1; });
  await esperar(([x, z]) => { const e = window.RUN_CITY.estado(); return e.mando && Math.hypot(e.x - x, e.z - z) > 4; }, [m0.x, m0.z], 20000);
  await p.evaluate(() => { window.__mando.axes[1] = 0; window.__mando.buttons[5] = { pressed: true, value: 1 }; });
  await esperar(() => window.RUN_CITY.estado().auto, undefined, 5000);
  await p.evaluate(() => { window.__mando.buttons[5] = { pressed: false, value: 0 }; });
  await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
  await p.evaluate(() => { window.__mando.buttons[5] = { pressed: true, value: 1 }; });
  await esperar(() => !window.RUN_CITY.estado().auto, undefined, 5000);
  await p.evaluate(() => { window.__mando.buttons[5] = { pressed: false, value: 0 }; navigator.getGamepads = () => []; });
  await esperar(() => window.RUN_CITY.estado().velocidad < 0.3, undefined, 20000);

  /* llegar manejando a la ciclovía más cercana (un bot que solo oprime teclas) y seguir la ciclorruta */
  /* (25‑dic) el botón ofrece una cosa a la vez: a menos de 9 m de un mentor dice «Hablar con…» y no «Seguir la ciclorruta». Si la bici
     queda ahí (pasaba a ratos junto a (1311, 1106), a 6 m de Don Gustavo), se hace lo que haría una persona que lee el botón: seguir
     rodando por la ciclorruta hasta que la ofrezca */
  const ofreceCarrera = () => p.evaluate(() => { const b = document.querySelector('#b-accion'); return !!b && !b.hidden && b.getClientRects().length > 0 && b.textContent.includes('Seguir la ciclorruta'); });
  const llegar = async (limite = 90000) => {
    const t0 = Date.now(), abajo = new Set(); let lejos = null;
    const apretar = async teclas => { for (const k of [...abajo]) if (!teclas.includes(k)) { await p.keyboard.up(k); abajo.delete(k); } for (const k of teclas) if (!abajo.has(k)) { await p.keyboard.down(k); abajo.add(k); } };
    while (Date.now() - t0 < limite) {
      if (await cerrarPagina()) { await apretar([]); continue; }
      const e = await estado(); if (e.cicloviaCerca && await ofreceCarrera()) break;
      const c = await p.evaluate(() => window.RUN_CITY.cicloviaMasCercana(400)); if (!c) throw new Error('no hay ciclovía cerca');
      /* ya encima, pero el botón ofrece otra cosa: al punto más cercano de este tramo que quede a 15 m o más (o al más lejano) */
      const dista = q => Math.hypot(q[0] - e.x, q[1] - e.z);
      if (lejos && dista(lejos) < 3) lejos = null;
      if (e.cicloviaCerca && !lejos) lejos = c.puntos.reduce((m, q) => { const a = dista(m), b = dista(q); return a >= 15 ? (b >= 15 && b < a ? q : m) : b > a ? q : m; });
      const meta = lejos || c.punto, ang = Math.atan2(meta[0] - e.x, meta[1] - e.z) + e.camara.yaw, adelante = Math.cos(ang), lado = Math.sin(ang);
      const teclas = []; if (adelante > 0.38) teclas.push('KeyW'); if (adelante < -0.38) teclas.push('KeyS'); if (lado > 0.38) teclas.push('KeyD'); if (lado < -0.38) teclas.push('KeyA');
      await apretar(teclas.length ? teclas : ['KeyW']);
      await p.waitForTimeout(120);
    }
    await apretar([]);
  };
  /* como lo haría una persona: llegar, frenar con la B hasta quedar quieto sobre la ciclovía y solo entonces tocar el botón
     (si la inercia la sacó del borde, vuelve a acercarse) */
  for (let intento = 0; ; intento++) {
    await llegar();
    await cerrarPagina();
    await p.keyboard.down('KeyB');
    await esperar(() => window.RUN_CITY.estado().velocidad < 0.3, undefined, 15000);
    await p.keyboard.up('KeyB');
    /* y se lee el botón: junto a un guía dice «Hablar con…», que manda sobre la ciclorruta; ahí se rueda un poco más y se vuelve a buscar.
       El botón dura un segundo más al salirse, así que también se mira que la ciclovía siga al lado */
    if (await p.waitForFunction(() => { const b = document.getElementById('b-accion'); return !b.hidden && b.textContent.includes('ciclorruta') && !!window.RUN_CITY.cicloviaMasCercana(4.3); }, undefined, { timeout: 4000 }).then(() => true, () => false)) break;
    const q = await estado();
    assert.ok(intento < 4, 'no logra quedarse quieto junto a la ciclovía: ' + JSON.stringify({ x: q.x, z: q.z, cerca: q.cicloviaCerca, boton: await p.locator('#b-accion').textContent() }));
    if (q.cicloviaCerca) {
      const tecla = ['KeyS', 'KeyD', 'KeyA', 'KeyW'][intento]; await p.keyboard.down(tecla);
      await p.waitForFunction(([x, z]) => { const e = window.RUN_CITY.estado(); return e.pausa || Math.hypot(e.x - x, e.z - z) > 14; }, [q.x, q.z], { timeout: 15000 }).catch(() => {});
      await p.keyboard.up(tecla);
    }
  }
  await dentro('#b-accion');
  await p.locator('#b-accion').tap();
  await esperar(() => window.RUN_CITY.estado().carrera?.fase === 'carrera', undefined, 10000);
  await esperar(() => { const r = document.querySelector('#gps-mini'); return r && !r.hidden && getComputedStyle(r).display !== 'none'; });
  const radar = await p.locator('#gps-mini').boundingBox(), accion = await p.locator('#b-accion').boundingBox();
  assert.ok(radar && accion, 'el radar y la salida están visibles durante la carrera');
  assert.ok(radar.x + radar.width <= accion.x || accion.x + accion.width <= radar.x || radar.y + radar.height <= accion.y || accion.y + accion.height <= radar.y, 'el radar no tapa el botón de salida');
  assert.equal(await p.locator('#gps-mini').evaluate(el => getComputedStyle(el).pointerEvents), 'none');
  assert.equal(await p.locator('#b-gps').isVisible(), false, 'no se ofrece abrir el mapa durante la carrera');
  await esperar(() => window.RUN_CITY.estado().carrera?.distancia > 25, undefined, 60000);
  await foto('05-carrera');
  const enCarrera = await estado();
  assert.ok(enCarrera.carrera.carriles >= 1 && enCarrera.carrera.carriles <= 4, 'carriles según el ancho real: ' + enCarrera.carrera.carriles);
  await p.locator('#b-accion').tap();
  await esperar(() => window.RUN_CITY.estado().carrera === null, undefined, 10000);
  await esperar(() => !document.querySelector('#gps-mini').hidden && getComputedStyle(document.querySelector('#b-gps')).display !== 'none');
  const fuera = await estado();
  /* el aviso del final de la carrera, como todo texto de la interfaz, se lee completo */
  const cortados = await p.evaluate(() => ['aviso', 'mision', 'dialogo-texto'].map(id => document.getElementById(id)).filter(el => el && el.getClientRects().length && el.scrollHeight > el.clientHeight + 1).map(el => el.id + ': «' + el.textContent + '»'));
  assert.deepEqual(cortados, [], 'textos recortados: ' + cortados.join('; '));
  assert.ok(Math.hypot(fuera.x - enCarrera.x, fuera.z - enCarrera.z) < 40, 'se sale en el mismo punto del mundo abierto');
  await foto('06-salida');
  /* la Racha editorial (modo agregado, PAKO 2 como norte): desde la portada; un bot que solo oprime teclas sigue la ruta
     por las calles (RUN_CITY.ruta, A* sobre la red vial) al aro azul, al dorado, elige una mejora y asegura en el buzón verde */
  /* el piloto: maneja en «Avanza solo» (el control de PAKO 2) como una persona, tocando A o D según hacia dónde queda el
     punto de la ruta que va 14 m adelante (persecución pura), y frena con los dos antes de una curva cerrada */
  /* el límite del piloto es en tiempo del juego (los pasos de 60 Hz del bucle), no del reloj de la pared: en una CI lenta el
     juego dibuja despacio y avanza menos de un segundo de juego por segundo real (pasó con la escena más detallada); el reloj de
     la pared solo es un tope de seguridad, 3 veces el límite */
  const conducirHasta = async (cumplido, destino, limite = 150000) => {
    const t0 = Date.now(), paso0 = (await estado()).pasos, abajo = new Set(), dif = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)); let ruta = null, i = 0, para = null;
    const apretar = async teclas => { for (const k of [...abajo]) if (!teclas.includes(k)) { await p.keyboard.up(k); abajo.delete(k); } for (const k of teclas) if (!abajo.has(k)) { await p.keyboard.down(k); abajo.add(k); } };
    while (Date.now() - t0 < limite * 3) {
      const e = await estado(); if (cumplido(e) || (e.pasos - paso0) / 60 > limite / 1000) break;
      /* si por el camino se encuentra una página perdida, el juego la muestra y espera: se lee y se cierra, como haría una persona */
      if (e.pausa && await p.evaluate(() => !document.getElementById('panel').hidden && !document.querySelector('#panel button.mejora, #r-seguir'))) { await apretar([]); await p.locator('#panel-cerrar').tap(); await p.waitForTimeout(200); continue; }
      const q = destino(e); if (!q) { await p.waitForTimeout(150); continue; }
      if (!ruta || para !== String(q)) { ruta = await p.evaluate(([x, z]) => window.RUN_CITY.ruta(x, z), q); i = 0; para = String(q); }
      if (!ruta) { await p.waitForTimeout(200); continue; }
      let j = i; while (j < ruta.length - 1 && Math.hypot(ruta[j][0] - e.x, ruta[j][1] - e.z) < 14) j++; i = Math.max(i, j);   /* nunca vuelve a un punto ya pasado (si no, a 14 m justos va y viene) */
      const w = ruta[j], err = dif(Math.atan2(w[0] - e.x, w[1] - e.z), e.rumbo);
      /* cerca del último punto, con el ángulo abierto, frena con los dos lados antes de girar (como una persona): si no, a
         7,7 m/s el giro no cierra y da vueltas alrededor del aro sin entrar (pasó en la CI, que es más lenta) */
      const alFinal = j === ruta.length - 1 && Math.hypot(w[0] - e.x, w[1] - e.z) < 22 && Math.abs(err) > 0.45 && e.velocidad > 2.5;
      await apretar((Math.abs(err) > 1.1 && e.velocidad > 5) || alFinal ? ['KeyA', 'KeyD'] : err > 0.12 ? ['KeyD'] : err < -0.12 ? ['KeyA'] : []);
      await p.waitForTimeout(90);
    }
    await apretar([]);
    const fin = await estado();
    assert.ok(cumplido(fin), 'el piloto no llegó a tiempo: ' + JSON.stringify({ x: Math.round(fin.x), z: Math.round(fin.z), juego_s: Math.round((fin.pasos - paso0) / 60), pared_s: Math.round((Date.now() - t0) / 1000), racha: fin.racha }));
  };
  await p.locator('#b-pausa').tap();
  await esperar(() => !!document.querySelector('#z-portada'));
  await p.locator('#z-portada').tap();
  await esperar(() => window.RUN_CITY.estado().portada);
  await dentro('#p-racha');
  await auditar('portada con racha');
  /* desde la portada, en Ajustes, el manejo «Avanza solo» para la racha */
  await p.locator('#p-ajustes').tap();
  await esperar(() => !!document.querySelector('#a-manejo'));
  await p.locator('#a-manejo').selectOption('avanza');
  await esperar(() => window.RUN_CITY.estado().manejo === 'avanza');
  await p.locator('#panel-cerrar').tap();
  await p.locator('#p-racha').tap();
  await esperar(() => { const r = window.RUN_CITY.estado().racha; return r.activa && r.fase === 'recoger' && !!r.objetivo; });
  const p0 = (await estado()).paginas;
  await conducirHasta(e => e.racha.fase !== 'recoger', e => e.racha.objetivo);
  { const r = (await estado()).racha; assert.equal(r.fase, 'entregar', 'recogió el lote: ' + JSON.stringify(r)); }
  await conducirHasta(e => e.racha.fase !== 'entregar', e => e.racha.objetivo);
  await esperar(() => window.RUN_CITY.estado().racha.fase === 'elegir' && document.querySelectorAll('#panel:not([hidden]) button.mejora').length === 2);
  await foto('08-racha-mejora');
  await auditar('mejoras de la racha');
  await p.locator('button.mejora').first().tap();
  await esperar(() => { const r = window.RUN_CITY.estado().racha; return r.fase === 'recoger' && !!r.buzon && !window.RUN_CITY.estado().pausa; });
  const conBote = (await estado()).racha;
  assert.ok(conBote.bote >= 20 && conBote.entregas === 1 && conBote.multiplicador > 1, 'la entrega suma al bote y sube la racha: ' + JSON.stringify(conBote));
  await conducirHasta(e => !e.racha.activa, e => e.racha.buzon);
  await esperar(() => window.RUN_CITY.estado().racha.resultado?.asegurada === true && !!document.querySelector('#r-seguir'));
  const asegurada = await estado();
  assert.ok(asegurada.paginas >= p0 + conBote.bote, 'las páginas aseguradas llegan a la billetera: ' + p0 + ' → ' + asegurada.paginas);
  /* la primera racha asegurada da una estrella (el prestigio de Orbe); los papelitos de la fiesta saltaron y rebotaron */
  assert.ok(asegurada.estrellas >= 1 && asegurada.logros >= 1, 'la racha asegurada da estrellas: ' + asegurada.estrellas);
  assert.ok(asegurada.vida.estallidos >= 2 && asegurada.vida.rebotes > 0, 'los papelitos saltan y rebotan en el suelo: ' + JSON.stringify(asegurada.vida));
  assert.ok(asegurada.fachadas >= 1, 'los detalles de las fachadas se dibujan cerca del jugador');

  await p.locator('#r-seguir').tap();
  await esperar(() => !window.RUN_CITY.estado().pausa);
  /* «Avanza solo» (el manejo de los arcades de persecución): se elige en Ajustes desde la pausa, el ✕ vuelve a la pausa,
     y con toques reales: un dedo a la derecha avanza y gira a la derecha; los dos lados a la vez frenan */
  await p.locator('#b-pausa').tap();
  await esperar(() => window.RUN_CITY.estado().pausa && !!document.querySelector('#z-ajustes'));
  await p.locator('#z-ajustes').tap();
  await esperar(() => !!document.querySelector('#a-manejo'));
  await p.locator('#a-manejo').selectOption('avanza');
  await esperar(() => window.RUN_CITY.estado().manejo === 'avanza' && document.body.classList.contains('manejo-avanza'));
  await p.locator('#panel-cerrar').tap();
  await esperar(() => !!document.querySelector('#z-seguir'), undefined, 5000);   /* volvió a la pausa, no quedó congelado */
  await p.locator('#z-seguir').tap();
  await esperar(() => !window.RUN_CITY.estado().pausa);
  const a0 = await estado(), cdp2 = await ctx.newCDPSession(p);
  await cdp2.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 330, y: 330, id: 7 }] });
  await esperar(([r]) => { const e = window.RUN_CITY.estado(); const d = Math.atan2(Math.sin(e.rumbo - r), Math.cos(e.rumbo - r)); return e.velocidad > 2 && d > 0.35; }, [a0.rumbo], 20000);
  await cdp2.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 330, y: 330, id: 7 }, { x: 80, y: 330, id: 8 }] });
  await esperar(() => window.RUN_CITY.estado().velocidad < 0.6, undefined, 20000);
  await cdp2.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await auditar('avanza solo');
  /* el Modo Postal (desde la pausa): sin interfaz, un dedo gira la cámara (aun en «avanza solo»), y el ✕ vuelve a la pausa */
  await p.locator('#b-pausa').tap();
  await esperar(() => !!document.querySelector('#z-postal'));
  await p.locator('#z-postal').tap();
  await esperar(() => window.RUN_CITY.estado().postal && document.getElementById('hud').hidden && !document.getElementById('postal-salir').hidden);
  await foto('07-postal');
  await auditar('postal');
  const yawPostal = (await estado()).camara.yaw;
  await cdp2.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 120, y: 420, id: 9 }] });
  for (let i = 1; i <= 6; i++) await cdp2.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 120 + i * 30, y: 420, id: 9 }] });
  await cdp2.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await esperar(y => Math.abs(Math.atan2(Math.sin(window.RUN_CITY.estado().camara.yaw - y), Math.cos(window.RUN_CITY.estado().camara.yaw - y))) > 0.2, yawPostal, 10000);
  await p.locator('#postal-salir').tap();
  await esperar(() => !window.RUN_CITY.estado().postal && !!document.querySelector('#z-seguir'));
  await p.locator('#z-seguir').tap();
  await esperar(() => !window.RUN_CITY.estado().pausa);
  /* ---- un repartidor que vuelve: 9 estrellas guardadas, de noche y en «Avanza solo» (el guardado es su punto de partida) ---- */
  { const f0 = await estado(); assert.equal(f0.fallos, 0, 'cuadros con error antes de recargar: ' + f0.ultimoFallo); }
  /* se siembra al abrir la página nueva (al salir, el juego guarda la partida y pisaría lo sembrado antes) */
  await p.addInitScript(() => { if (!sessionStorage.getItem('sembrado')) { sessionStorage.setItem('sembrado', '1'); localStorage.setItem('runcity.v1', JSON.stringify({ prologoVisto: true, estrellas: 9, ajustes: { manejo: 'avanza', hora: 'noche', clima: 'despejado' } })); } });
  await p.goto(srv.url + '/juego/?mundo=orbe&semilla=11&negocio=movil&idioma=es');
  await esperar(() => window.RUN_CITY?.listo && window.RUN_CITY.estado().portada, undefined, 120000);
  /* la noche: el cielo oscuro, las estrellas, y los faroles cercanos encendidos con luz de verdad */
  await esperar(() => { const a = window.RUN_CITY.estado().ambiente; return a.noche > 0.9 && a.luces >= 1 && a.estrellas > 0.5; });
  assert.match(await p.locator('#p-fecha').textContent(), /p\. m\.|a\. m\./, 'la portada dice la hora de Orbe');
  assert.equal(await p.locator('#p-estrellas').textContent(), '9');
  /* el vestuario de prestigio en el garaje: se compra con estrellas, se pone y se guarda */
  await p.locator('#p-mas').tap(); await p.locator('#p-garaje').tap();
  await esperar(() => !!document.querySelector('.prestigio button[data-comprar]'));
  await auditar('garaje con vestuario');
  const precio = await p.locator('.prestigio button[data-comprar]:not([disabled])').first().evaluate(b => [b.dataset.comprar, +b.textContent.replace(/\D/g, '')]);
  await p.locator('.prestigio button[data-comprar]:not([disabled])').first().tap();
  await esperar(([id, n]) => { const e = window.RUN_CITY.estado(); return e.estrellas === 9 - n && Object.values(e.vestuario).includes(id); }, precio);
  assert.ok(await p.locator('.prestigio button[disabled]', { hasText: 'Puesto' }).count() >= 1, 'el comprado queda puesto');
  await p.locator('#panel-cerrar').tap();
  await esperar(() => document.getElementById('panel').hidden);
  /* la Racha de bolsillo: la misma racha en 2D y con píxeles; el piloto en «Avanza solo» va hasta las palomas de la plaza */
  await p.locator('#p-bolsillo').tap();
  await esperar(() => { const e = window.RUN_CITY.estado(); return e.bolsillo && e.pixeles < 1 && e.racha.activa && document.body.classList.contains('bolsillo'); });
  await foto('09-bolsillo');
  await auditar('racha de bolsillo');
  const v0 = (await estado()).vida;
  assert.ok(v0.palomas >= 8 && v0.gaviotas >= 1 && v0.bandadas.length >= 1, 'hay palomas en las plazas y gaviotas en la costa: ' + JSON.stringify(v0));
  const cercana = e => e.vida.bandadas.slice().sort((a, b) => Math.hypot(a[0] - e.x, a[1] - e.z) - Math.hypot(b[0] - e.x, b[1] - e.z))[0];
  await conducirHasta(e => e.vida.vuelos > v0.vuelos, cercana, 120000);
  assert.ok((await estado()).vida.volando >= 1, 'las palomas salen volando cuando el repartidor pasa cerca');
  /* terminar la racha vuelve a la cámara única en 3D, con todos sus píxeles: los que diga la resolución dinámica (6‑dic: viene
     encendida con la calidad «Automática»), nunca los gruesos del bolsillo */
  await p.locator('#b-pausa').tap();
  await esperar(() => !!document.querySelector('#z-racha-fin'));
  await p.locator('#z-racha-fin').tap();
  await esperar(() => { const e = window.RUN_CITY.estado(); return !e.racha.activa && !e.bolsillo && e.pixeles === e.resolucion.ratio && e.pixeles >= e.resolucion.base * 0.65 - 1e-9 && !document.body.classList.contains('bolsillo'); });
  for (let i = 0; i < 3 && await p.locator('#r-seguir').isVisible().catch(() => false); i++) { await p.locator('#r-seguir').tap(); await p.waitForTimeout(200); }
  /* el día corre con el juego y se detiene en la pausa; la llovizna se elige en Ajustes y cae */
  await p.locator('#b-pausa').tap();
  await esperar(() => !!document.querySelector('#z-ajustes'));
  await p.locator('#z-ajustes').tap();
  await esperar(() => !!document.querySelector('#a-hora'));
  await p.locator('#a-hora').selectOption('ciclo');
  await p.locator('#a-clima').selectOption('llovizna');
  await esperar(() => { const a = window.RUN_CITY.estado().ambiente; return a.modo === 'ciclo' && a.clima === 'llovizna'; });
  const horaPausa = (await estado()).ambiente.hora;
  await p.waitForTimeout(1500);
  assert.equal((await estado()).ambiente.hora, horaPausa, 'en la pausa la hora no corre');
  await p.locator('#panel-cerrar').tap();
  await esperar(() => !!document.querySelector('#z-seguir'));
  await p.locator('#z-seguir').tap();
  await esperar(() => !window.RUN_CITY.estado().pausa);
  await esperar(h => { const a = window.RUN_CITY.estado().ambiente; return a.lluvia > 0.5 && a.hora > h + 0.01; }, horaPausa, 30000);
  await foto('10-noche-llovizna');
  const fin = await estado();
  assert.equal(fin.fallos, 0, 'cuadros con error en el bucle: ' + fin.fallos + ' (' + fin.ultimoFallo + ')');
  assert.deepEqual(errores, [], 'errores en la página:\n' + errores.join('\n'));
  console.log(`✓ navegador (412 × 860): arranque, botones ≥ 44 px, teclado, palanca táctil, pausa real, garaje, perspectivas, avance automático, mando, racha editorial con estrellas, papelitos que rebotan y el pasto y las flores en 3D, «avanza solo» con toques, modo postal, la noche con faroles, la llovizna, el vestuario de prestigio, la racha de bolsillo (2D y píxeles) con las palomas que vuelan, bici a ${rapida.velocidad.toFixed(1)} m/s, cámara a ${dCam.toFixed(0)} m y la carrera en la ciclovía (${Math.round(enCarrera.carrera.distancia)} m, ${enCarrera.carrera.carriles} carriles)`);
} finally { await nav.close(); await srv.cerrar(); }
