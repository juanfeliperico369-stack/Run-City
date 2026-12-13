#!/usr/bin/env node
/* Run City · lo lejano del valle (A4 del pedido del autor del 12‑dic: «la ciudad desde los cerros»).
   Desde Santo Domingo, el Picacho, Las Palmas o el Nutibara se debe ver el valle entero. Los sectores del juego se arman a unos
   400 m del jugador; lo demás lo pone juego/src/lejos.js con lo que esta herramienta deja en mundo/valle/lejos/, una tesela por
   kilómetro cuadrado:
   - L<i>_<j>.webp (512 px, 2 m por píxel) y L<i>_<j>-p.webp (256 px): la tesela vista desde arriba, fotografiada con el mismo juego.
     Se cargan sus sectores con MundoOrbe, como cuando uno pasa por ahí, y se dibujan con una cámara ortográfica y una luz pareja
     (una luz ambiente de π, que con la convención de Three.js devuelve el color de cada cosa: el albedo). Así el suelo de lejos
     tiene los mismos techos, calles, cebras, ciclorrutas verdes, parques, árboles y río que de cerca, y en el juego recibe la luz
     de la hora como todo lo demás. No es la ortofoto real: el paso de lo cercano a lo lejano no se nota porque las dos cosas son
     el mismo mundo. La ortofoto abierta de Medellín queda como referencia para comprobar que se parece a la ciudad.
   - L<i>_<j>.bin: el relieve de la tesela cada 25 m (41 × 41, el de los sectores después de aplanar-valle.mjs; donde no hay
     sector, el de silueta.json) y una caja por edificio de 6 m o más de los 16 sectores de la tesela, con su rectángulo mínimo
     (la huella girada), su cimiento, su alto y los colores de su fachada y su techo (los mismos que les da el juego:
     MundoOrbe._opcionesEdificio). Desde un cerro la mirada va casi horizontal y lo que se ve de la ciudad son fachadas: el suelo
     solo no basta.
   - mosaico.webp: todas las fotos chicas juntas, a 40 px por kilómetro (25 m por píxel), con el norte arriba y transparente donde
     no hay sector. Lo usa el valle de lejos (juego/src/valle-lejano.js) más allá de las teselas, en vez del tapete de ladrillo.
   - indice.json: las teselas, el formato, el mosaico (su rectángulo) y la fuente.
   El formato del .bin (little endian):
     'RCL1', u16 versión (1), u16 n (41), i32 x0, i32 z0 (m), f32 hBase (m), u32 cajas, u16 colores;
     n × n u16: el relieve en dm sobre hBase (fila por fila, de sur a norte; cada fila de occidente a oriente);
     colores × 3 u8: la paleta (los bytes del color que el juego le da al edificio);
     cajas × 18 B, de la más alta a la más baja: i16 cx, i16 cz (dm desde x0, z0), u16 medio largo, u16 medio ancho (dm), i16 ángulo
     (diezmilésimas de radián: el del lado largo contra el eje x, al norte), i16 cimiento (dm sobre hBase), u16 alto (dm), u8 fachada,
     u8 techo (índices de la paleta), u8 sector (el de los 16 de la tesela que lo arma: i + 4 j, de occidente a oriente y de sur a
     norte) y u8 sin uso (0).
   Uso: node herramientas/lejos-valle.mjs [--teselas 14_25,15_25] [--desde 14_25] [--mosaico] [--comprobar]
        sin --teselas, todas las que tienen algún sector; al final rehace el mosaico y el índice. --mosaico: solo el mosaico y el
        índice, con las fotos que ya están. --comprobar: no fotografía, revisa que cada tesela del índice tenga sus tres archivos,
        que cada .bin se lea entero y que esté el mosaico.
   En la tubería del valle va al final: después de aplanar-valle.mjs (el relieve), rural-valle.mjs (el suelo de las veredas) y de lo
   que cambie los sectores, porque fotografía lo que el juego arma. Si cambia un sector, se corre otra vez.
   Necesita el Chromium de Playwright (el de las pruebas). Tarda unos segundos por tesela. */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { leerTesela } from '../juego/src/lejos.js';   /* el mismo lector del juego: una sola fuente para el formato */

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CIUDAD = path.join(RAIZ, 'mundo/valle/ciudad'), SALIDA = process.env.LEJOS_SALIDA || path.join(RAIZ, 'mundo/valle/lejos');
const T = 1000, PASO = 25, NREL = T / PASO + 1, FOTO = 1024, MIN_ALTO = 6, CAJA = 18, PX_KM = 40;
/* WebP al 70 %: 38 KB la tesela del Centro (JPEG al 82 %: 65 KB) y de lejos no se nota (Baseline: Android WebView y Safari 14 o más) */
const FORMATO = (process.env.LEJOS_FORMATO || 'image/webp,0.7').split(','), EXT = FORMATO[0] === 'image/webp' ? 'webp' : 'jpg';
const args = process.argv.slice(2), opcion = n => { const i = args.indexOf(n); return i < 0 ? null : args[i + 1]; };

/* las teselas con algún sector (por el centro del sector) */
export function teselasDelValle() {
  const ids = fs.readdirSync(CIUDAD).filter(f => /^V\d+_\d+\.json$/.test(f)).map(f => f.match(/^V(\d+)_(\d+)/).slice(1).map(Number));
  const set = new Set(ids.map(([i, j]) => `${Math.floor((i * 250 + 125) / T)}_${Math.floor((j * 250 + 125) / T)}`));
  /* en serpiente, fila por fila: la siguiente tesela reusa los sectores del borde de la anterior */
  const filas = new Map(); for (const k of set) { const [i, j] = k.split('_').map(Number); if (!filas.has(j)) filas.set(j, []); filas.get(j).push(i); }
  const out = []; let n = 0;
  for (const j of [...filas.keys()].sort((a, b) => a - b)) { const fila = filas.get(j).sort((a, b) => a - b); if (n++ % 2) fila.reverse(); for (const i of fila) out.push(`${i}_${j}`); }
  return out;
}

/* el relieve de silueta.json (cada 300 m), bilineal: donde la tesela no tiene sectores */
const SIL = JSON.parse(fs.readFileSync(path.join(CIUDAD, 'silueta.json'), 'utf8'));
function alturaSilueta(x, z) {
  const fx = Math.max(0, Math.min(SIL.nx - 1.001, (x - SIL.x0) / SIL.paso)), fz = Math.max(0, Math.min(SIL.nz - 1.001, (z - SIL.z0) / SIL.paso));
  const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, H = SIL.alturas_m, k = j * SIL.nx + i;
  return H[k] * (1 - u) * (1 - v) + H[k + 1] * u * (1 - v) + H[k + SIL.nx] * (1 - u) * v + H[k + SIL.nx + 1] * u * v;
}

/* el .bin de una tesela */
export function escribirBin(i, j, relieve, cajas) {
  const x0 = i * T, z0 = j * T;
  const H = relieve.map((h, k) => h ?? alturaSilueta(x0 + (k % NREL) * PASO, z0 + Math.floor(k / NREL) * PASO));
  const hBase = Math.floor(Math.min(...H, ...cajas.map(c => c.base)) - 1);
  const paleta = [], indice = new Map(), color = hex => { if (!indice.has(hex)) { indice.set(hex, paleta.length); paleta.push(hex); } return indice.get(hex); };
  const filas = cajas.map(c => [c, color(c.fachada), color(c.techo)]);
  if (paleta.length > 256) throw new Error(`L${i}_${j}: ${paleta.length} colores (el máximo es 256)`);
  const buf = Buffer.alloc(4 + 2 + 2 + 4 + 4 + 4 + 4 + 2 + NREL * NREL * 2 + paleta.length * 3 + cajas.length * CAJA);
  let o = 0;
  buf.write('RCL1', 0, 'ascii'); o = 4;
  o = buf.writeUInt16LE(1, o); o = buf.writeUInt16LE(NREL, o); o = buf.writeInt32LE(x0, o); o = buf.writeInt32LE(z0, o);
  o = buf.writeFloatLE(hBase, o); o = buf.writeUInt32LE(cajas.length, o); o = buf.writeUInt16LE(paleta.length, o);
  for (const h of H) o = buf.writeUInt16LE(Math.max(0, Math.min(65535, Math.round((h - hBase) * 10))), o);
  for (const hex of paleta) for (let k = 0; k < 3; k++) o = buf.writeUInt8(parseInt(hex.slice(1 + 2 * k, 3 + 2 * k), 16), o);
  const u16 = v => Math.max(0, Math.min(65535, Math.round(v))), i16 = v => Math.max(-32768, Math.min(32767, Math.round(v)));
  for (const [c, f, t] of filas) {
    o = buf.writeInt16LE(i16((c.cx - x0) * 10), o); o = buf.writeInt16LE(i16((c.cz - z0) * 10), o);
    o = buf.writeUInt16LE(u16(c.mx * 10), o); o = buf.writeUInt16LE(u16(c.mz * 10), o);
    o = buf.writeInt16LE(i16(c.ang * 10000), o); o = buf.writeInt16LE(i16((c.base - hBase) * 10), o);
    o = buf.writeUInt16LE(u16(c.alto * 10), o); o = buf.writeUInt8(f, o); o = buf.writeUInt8(t, o); o = buf.writeUInt8(c.sector, o); o = buf.writeUInt8(0, o);
  }
  if (o !== buf.length) throw new Error(`L${i}_${j}: el .bin quedó de ${o} y no de ${buf.length} bytes`);
  return buf;
}

/* ---- lo que corre en la página del juego ---- */
const EN_PAGINA = `
window.__lejos = (() => {
  const R = window.RUN_CITY, M = R._mundo, sc = R._escena, ren = R._render;
  /* el juego deja de cargar y soltar por su cuenta (la tesela la carga esta herramienta) y deja de dibujar cada cuadro */
  M.actualizar = () => {}; M.tapar = () => {}; M.detalleExtra = 1e6;
  const dibujar = ren.render.bind(ren); ren.render = () => {};
  const hex = c => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v * 255))).toString(16).padStart(2, '0')).join('');
  /* el rectángulo mínimo de la huella (por los lados de su envolvente convexa) */
  const rectangulo = h => {
    const pts = h.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cruz = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const abajo = [], arriba = [];
    for (const p of pts) { while (abajo.length >= 2 && cruz(abajo[abajo.length - 2], abajo[abajo.length - 1], p) <= 0) abajo.pop(); abajo.push(p); }
    for (const p of pts.slice().reverse()) { while (arriba.length >= 2 && cruz(arriba[arriba.length - 2], arriba[arriba.length - 1], p) <= 0) arriba.pop(); arriba.push(p); }
    const env = abajo.slice(0, -1).concat(arriba.slice(0, -1)); let mejor = null;
    for (let k = 0; k < env.length; k++) {
      const a = env[k], b = env[(k + 1) % env.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1e-6) continue;
      const ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L; let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
      for (const p of env) { const u = p[0] * ux + p[1] * uz, v = -p[0] * uz + p[1] * ux; if (u < u0) u0 = u; if (u > u1) u1 = u; if (v < v0) v0 = v; if (v > v1) v1 = v; }
      const area = (u1 - u0) * (v1 - v0);
      if (!mejor || area < mejor.area) { const cu = (u0 + u1) / 2, cv = (v0 + v1) / 2; mejor = { area, cx: cu * ux - cv * uz, cz: cu * uz + cv * ux, mu: (u1 - u0) / 2, mv: (v1 - v0) / 2, ang: Math.atan2(uz, ux) }; }
    }
    if (!mejor) return null;
    /* el ángulo, el del lado largo, entre -π/2 y π/2 */
    let { mu, mv, ang } = mejor; if (mv > mu) { [mu, mv] = [mv, mu]; ang += Math.PI / 2; }
    while (ang > Math.PI / 2) ang -= Math.PI; while (ang <= -Math.PI / 2) ang += Math.PI;
    return { cx: mejor.cx, cz: mejor.cz, mx: mu, mz: mv, ang };
  };
  const puntos = (X0, Z0, T) => [[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]].map(([a, b]) => [X0 + T * (0.5 + a), Z0 + T * (0.5 + b)]);
  const necesarios = (X0, Z0, T) => new Set(puntos(X0, Z0, T).flatMap(([x, z]) => M.idx.cerca(x, z, 520).map(s => s.id)));
  const soltar = quedan => {
    for (const id of [...M.sectores.keys()]) if (!quedan.has(id)) M._liberar(id);
    for (const [id, d] of [...M.datos]) {
      if (quedan.has(id) || M.sectores.has(id)) continue;
      M.datos.delete(id); M._indexar(d, false); M.revisionDatos++; for (const n of d.nodos) if (M.nodos.get(n.id) === n) M.nodos.delete(n.id);
    }
  };
  let THREE = null;
  let TIPO = 'image/webp', CALIDAD = 0.8;
  return async (X0, Z0, T, N, PASO, MIN_ALTO, siguiente, formato) => {
    if (formato) [TIPO, CALIDAD] = formato;
    THREE = THREE || await import('/motor/vendor/three.module.min.js');
    const t0 = performance.now();
    for (const [x, z] of puntos(X0, Z0, T)) await M.asegurar(x, z);
    const tCarga = performance.now() - t0;
    for (const g of M.sectores.values()) { g.visible = true; for (const f of g.userData.fantasmas || []) f.visible = false; for (const m of [...(g.userData.fachadas || []), g.userData.decoradoMalla]) if (m) m.visible = true; }
    /* la foto: solo el mundo, con la luz pareja */
    const antes = []; for (const o of sc.children) { antes.push([o, o.visible]); if (o !== M.raiz) o.visible = false; }
    const luz = new THREE.AmbientLight(0xffffff, Math.PI); sc.add(luz);
    const niebla = sc.fog, fondo = sc.background; sc.fog = null; sc.background = new THREE.Color('#6f8f4f');
    const cx = X0 + T / 2, cz = Z0 + T / 2, cam = new THREE.OrthographicCamera(-T / 2, T / 2, T / 2, -T / 2, 1, 20000);
    cam.position.set(cx, 9000, -cz); cam.up.set(0, 0, -1); cam.lookAt(cx, 0, -cz); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    const rt = new THREE.WebGLRenderTarget(N, N, { samples: 4 }); rt.texture.colorSpace = THREE.SRGBColorSpace;
    ren.setRenderTarget(rt); dibujar(sc, cam); const buf = new Uint8Array(N * N * 4); ren.readRenderTargetPixels(rt, 0, 0, N, N, buf); ren.setRenderTarget(null);
    sc.remove(luz); sc.fog = niebla; sc.background = fondo; for (const [o, v] of antes) o.visible = v; rt.dispose();
    const cv = document.createElement('canvas'); cv.width = cv.height = N; const c2 = cv.getContext('2d'), im = c2.createImageData(N, N);
    for (let y = 0; y < N; y++) im.data.set(buf.subarray((N - 1 - y) * N * 4, (N - y) * N * 4), y * N * 4);   /* GL va de abajo arriba */
    c2.putImageData(im, 0, 0);
    const reducir = px => { const c = document.createElement('canvas'); c.width = c.height = px; const k = c.getContext('2d'); k.imageSmoothingEnabled = true; k.imageSmoothingQuality = 'high'; k.drawImage(cv, 0, 0, px, px); return c.toDataURL(TIPO, CALIDAD); };
    /* el relieve cada PASO m (null donde no hay sector cargado) */
    const n = T / PASO + 1, relieve = [];
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = X0 + i * PASO, z = Z0 + j * PASO, s = M.datos.get(M.idSector(Math.min(x, X0 + T - 0.01), Math.min(z, Z0 + T - 0.01))); relieve.push(s ? M._alturaEn(s, x, z) : null); }
    /* las cajas: los edificios de MIN_ALTO m o más de los 16 sectores de la tesela (el sector que los arma: el juego esconde la caja
       cuando ese sector está armado, y así nunca se ven dos veces ni faltan), con los colores del juego */
    const cajas = [], S = M.idx.tamano;
    for (const [id, s] of M.datos) {
      const m = /^V([0-9]+)_([0-9]+)$/.exec(id); if (!m) continue;
      const si = Math.floor((+m[1] * S + S / 2 - X0) / S), sj = Math.floor((+m[2] * S + S / 2 - Z0) / S); if (si < 0 || sj < 0 || si >= T / S || sj >= T / S) continue;
      const bajo = M._bajoViaducto(s);
      for (const o of s.objetos || []) {
        if (!o.huella || o.huella.length < 3 || !(o.altura_m >= MIN_ALTO) || bajo(o) || M.despejes?.has(o.id)) continue;
        const r = rectangulo(o.huella); if (!r) continue;
        /* lo que tiene su propio modelo (el estadio, las estaciones, los hitos con pieza) solo si es una torre */
        if (M._esEspecial(o) && !(r.mx * r.mz * 4 < 3000 && o.altura_m >= 25)) continue;
        if (M.denso && M.tipologias && !o.hito && o._fachada === undefined) M._aplicarTipologia(o);   /* como al armarlo (_construir) */
        const op = M._opcionesEdificio(o);
        cajas.push({ ...r, base: o.base_m, alto: o.altura_m, fachada: hex(op.tinte), techo: hex(op.techo), sector: si + (T / S) * sj });
      }
    }
    cajas.sort((a, b) => b.alto - a.alto || a.cx - b.cx);   /* de la más alta a la más baja: de lejos, el juego dibuja solo las primeras */
    const sectores = M.sectores.size;
    if (siguiente) soltar(necesarios(...siguiente, T));
    return { grande: reducir(N / 2), chica: reducir(N / 4), relieve, cajas, sectores, ms: Math.round(performance.now() - t0), msCarga: Math.round(tCarga) };
  };
})();`;

async function fotografiar(teselas) {
  const { servir } = await import(path.join(RAIZ, 'juego/herramientas/servidor.mjs'));
  const { chromium } = createRequire(path.join(RAIZ, 'juego/pruebas/valle.mjs'))('playwright');
  const ACTO = JSON.parse(fs.readFileSync(path.join(RAIZ, 'contenido/run-city/acto1-llegada.json'), 'utf8'));
  const pasoLibre = ACTO.pasos.findIndex(s => s.id === 'libre');
  const srv = await servir(0), nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await nav.newContext({ viewport: { width: 412, height: 860 } })).newPage();
  const errores = []; p.on('pageerror', e => errores.push(String(e)));
  /* el jugador empieza en el Olaya Herrera, con la hora del día y sin la curva del mundo */
  const g = { prologoVisto: true, mundo: 'valle', posValle: [12235, 22500], viajeLlegada: true, vehiculo: 'foot', comprados: ['foot'], valleVistos: ['llegada_rionegro_eleccion', 'mirador_valle_despeje', 'bienvenida_gomez_hojas'], acto1: { v: 2, paso: pasoLibre >= 0 ? pasoLibre : ACTO.pasos.length }, ajustes: { hora: 'dia', clima: 'despejado', mundoCurvo: false } };
  await p.addInitScript(g => { if (!sessionStorage.getItem('s')) { sessionStorage.setItem('s', '1'); localStorage.clear(); localStorage.setItem('runcity.v1', g); } }, JSON.stringify(g));
  await p.goto(srv.url + '/juego/?mundo=valle&depurar');
  await p.waitForFunction(() => window.RUN_CITY && window.RUN_CITY.listo, null, { timeout: 180000 });
  await p.locator('#p-jugar').click();
  await p.waitForFunction(() => { const e = window.RUN_CITY.estado(); return !e.portada && e.sectores.length >= 9; }, null, { timeout: 180000 });
  await p.evaluate(EN_PAGINA);
  fs.mkdirSync(SALIDA, { recursive: true });
  let k = 0; const t0 = Date.now();
  for (const id of teselas) {
    const [i, j] = id.split('_').map(Number), sig = teselas[k + 1] ? teselas[k + 1].split('_').map(n => Number(n) * T) : null;
    const r = await p.evaluate(([X0, Z0, T, N, PASO, MIN_ALTO, sig, F]) => window.__lejos(X0, Z0, T, N, PASO, MIN_ALTO, sig, F), [i * T, j * T, T, FOTO, PASO, MIN_ALTO, sig, [FORMATO[0], Number(FORMATO[1])]]);
    fs.writeFileSync(path.join(SALIDA, `L${id}.${EXT}`), Buffer.from(r.grande.split(',')[1], 'base64'));
    fs.writeFileSync(path.join(SALIDA, `L${id}-p.${EXT}`), Buffer.from(r.chica.split(',')[1], 'base64'));
    fs.writeFileSync(path.join(SALIDA, `L${id}.bin`), escribirBin(i, j, r.relieve, r.cajas));
    k++;
    console.log(`L${id}: ${r.cajas.length} cajas, ${r.sectores} sectores, ${r.ms} ms (carga ${r.msCarga}) · ${k}/${teselas.length} · ${Math.round((Date.now() - t0) / 1000)} s`);
    if (errores.length) throw new Error('la página falló: ' + errores[0]);
  }
  await nav.close(); await srv.cerrar();
}

/* el mosaico: las fotos chicas a PX_KM píxeles por tesela, el norte arriba; cada celda de sector que no existe queda transparente
   (ahí el valle de lejos pone sus colores de monte). Se arma en una página en blanco del mismo Chromium */
const idsEn = teselas => teselas.map(id => id.split('_').map(Number));
export function rectMosaico(teselas) {
  const ids = idsEn(teselas), I = ids.map(a => a[0]), J = ids.map(a => a[1]);
  const i0 = Math.min(...I), i1 = Math.max(...I), j0 = Math.min(...J), j1 = Math.max(...J);
  return { i0, i1, j0, j1, x0: i0 * T, z0: j0 * T, ancho_m: (i1 - i0 + 1) * T, alto_m: (j1 - j0 + 1) * T, px: [(i1 - i0 + 1) * PX_KM, (j1 - j0 + 1) * PX_KM] };
}
async function hacerMosaico(teselas, formato) {
  const r = rectMosaico(teselas), S = 250, porTesela = T / S;
  const hay = new Set(fs.readdirSync(CIUDAD).filter(f => /^V\d+_\d+\.json$/.test(f)).map(f => f.slice(0, -5)));
  const { chromium } = createRequire(path.join(RAIZ, 'juego/pruebas/valle.mjs'))('playwright');
  const nav = await chromium.launch(), p = await nav.newPage();
  await p.evaluate(([W, H]) => { window.__lienzo = new OffscreenCanvas(W, H); window.__k = window.__lienzo.getContext('2d'); }, r.px);
  const ids = idsEn(teselas);
  for (let b = 0; b < ids.length; b += 40) {
    const lote = ids.slice(b, b + 40).map(([i, j]) => {
      let bits = 0; for (let k = 0; k < porTesela * porTesela; k++) if (hay.has(`V${i * porTesela + (k % porTesela)}_${j * porTesela + Math.floor(k / porTesela)}`)) bits |= 1 << k;
      return { x: (i - r.i0) * PX_KM, y: (r.j1 - j) * PX_KM, bits, datos: fs.readFileSync(path.join(SALIDA, `L${i}_${j}-p.${formato}`)).toString('base64') };
    });
    await p.evaluate(async ({ lote, P, n, tipo }) => {
      const k = window.__k, c = P / n;
      for (const t of lote) {
        const img = await createImageBitmap(await (await fetch('data:' + tipo + ';base64,' + t.datos)).blob());
        k.save(); k.beginPath();
        for (let q = 0; q < n * n; q++) if (t.bits & (1 << q)) k.rect(t.x + (q % n) * c, t.y + (n - 1 - Math.floor(q / n)) * c, c, c);   /* la fila de abajo es la del sur */
        k.clip(); k.imageSmoothingEnabled = true; k.imageSmoothingQuality = 'high'; k.drawImage(img, t.x, t.y, P, P); k.restore(); img.close();
      }
    }, { lote, P: PX_KM, n: porTesela, tipo: 'image/' + formato });
  }
  const b64 = await p.evaluate(async q => {
    const blob = await window.__lienzo.convertToBlob({ type: 'image/webp', quality: q }), u = new Uint8Array(await blob.arrayBuffer());
    let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s);
  }, 0.8);
  await nav.close();
  fs.writeFileSync(path.join(SALIDA, 'mosaico.webp'), Buffer.from(b64, 'base64'));
  console.log(`mosaico.webp: ${r.px[0]} × ${r.px[1]} px, ${(Buffer.byteLength(b64, 'base64') / 1024).toFixed(0)} KB`);
}

/* el fondo del valle cerca de cada punto: el relieve más bajo a 3 km (cada 1 km, de silueta.json). Con él, el juego sabe cuánto
   ha subido el jugador sobre la ciudad (lejos.js: desde 45 m se empieza a ver lo lejano) */
function fondoDelValle(radio = 3000, paso = 1000) {
  const nx = Math.ceil((SIL.nx - 1) * SIL.paso / paso) + 1, nz = Math.ceil((SIL.nz - 1) * SIL.paso / paso) + 1, h = [], r = Math.ceil(radio / SIL.paso);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const ci = Math.round(i * paso / SIL.paso), cj = Math.round(j * paso / SIL.paso); let m = Infinity;
    for (let b = Math.max(0, cj - r); b <= Math.min(SIL.nz - 1, cj + r); b++) for (let a = Math.max(0, ci - r); a <= Math.min(SIL.nx - 1, ci + r); a++)
      if ((a - ci) ** 2 + (b - cj) ** 2 <= r * r && SIL.alturas_m[b * SIL.nx + a] < m) m = SIL.alturas_m[b * SIL.nx + a];
    h.push(Math.round(m));
  }
  return { x0: SIL.x0, z0: SIL.z0, paso, nx, nz, radio_m: radio, h };
}

function escribirIndice() {
  const teselas = fs.readdirSync(SALIDA).filter(f => /^L\d+_\d+\.bin$/.test(f)).map(f => f.slice(1, -4)).sort((a, b) => { const [ai, aj] = a.split('_').map(Number), [bi, bj] = b.split('_').map(Number); return aj - bj || ai - bi; });
  const r = rectMosaico(teselas), mosaico = fs.existsSync(path.join(SALIDA, 'mosaico.webp')) ? { archivo: 'mosaico.webp', x0: r.x0, z0: r.z0, ancho_m: r.ancho_m, alto_m: r.alto_m, px_km: PX_KM } : undefined;
  const ind = {
    version: 1, tamano_m: T, paso_m: PASO, n: NREL, grande_px: FOTO / 2, chica_px: FOTO / 4, formato: EXT, min_alto_m: MIN_ALTO, teselas, mosaico, fondo: fondoDelValle(),
    fuente: 'Fotografiadas desde arriba con el mismo juego (MundoOrbe, juego/src/mundo.js) sobre los sectores de mundo/valle/ciudad: edificios de © colaboradores de OpenStreetMap (ODbL), vía Overture Maps Foundation, y Google Open Buildings; relieve SRTM (NASA). Lo escribe herramientas/lejos-valle.mjs.'
  };
  /* compacto: las listas largas (las teselas y el fondo) en una línea */
  fs.writeFileSync(path.join(SALIDA, 'indice.json'), JSON.stringify({ ...ind, teselas: '§t', fondo: '§f' }, null, 1).replace('"§t"', JSON.stringify(ind.teselas)).replace('"§f"', JSON.stringify(ind.fondo)) + '\n');
  return ind;
}

function comprobar() {
  const ind = JSON.parse(fs.readFileSync(path.join(SALIDA, 'indice.json'), 'utf8')), fallas = [];
  let cajas = 0;
  for (const id of ind.teselas) {
    for (const f of [`L${id}.${ind.formato}`, `L${id}-p.${ind.formato}`, `L${id}.bin`]) if (!fs.existsSync(path.join(SALIDA, f))) fallas.push('falta ' + f);
    try { const b = leerTesela(fs.readFileSync(path.join(SALIDA, `L${id}.bin`))); cajas += b.cajas.n; const [i, j] = id.split('_').map(Number); if (b.x0 !== i * T || b.z0 !== j * T || b.n !== ind.n) fallas.push(`L${id}.bin: el origen o la rejilla no casan`); for (const h of b.relieve) if (!Number.isFinite(h)) { fallas.push(`L${id}.bin: relieve inválido`); break; } }
    catch (e) { fallas.push(`L${id}.bin: ${e.message}`); }
  }
  const m = ind.mosaico, r = rectMosaico(ind.teselas);
  if (!m || !fs.existsSync(path.join(SALIDA, m.archivo))) fallas.push('falta el mosaico');
  else if (m.x0 !== r.x0 || m.z0 !== r.z0 || m.ancho_m !== r.ancho_m || m.alto_m !== r.alto_m) fallas.push('el mosaico no cubre las teselas del índice');
  if (fallas.length) { console.error('✗ lo lejano:\n  ' + fallas.slice(0, 20).join('\n  ')); process.exit(1); }
  console.log(`✓ lo lejano: ${ind.teselas.length} teselas, ${cajas} cajas y el mosaico`);
}

if (path.resolve(process.argv[1] || '') === fileURLToPath(import.meta.url)) {
  if (args.includes('--comprobar')) comprobar();
  else {
    if (!args.includes('--mosaico')) {
      let lista = opcion('--teselas') ? opcion('--teselas').split(',') : teselasDelValle();
      const desde = opcion('--desde'); if (desde) lista = lista.slice(Math.max(0, lista.indexOf(desde)));
      await fotografiar(lista);
    }
    const ind = escribirIndice();
    await hacerMosaico(ind.teselas, ind.formato);
    escribirIndice();
    console.log(`✓ lo lejano: ${ind.teselas.length} teselas en el índice, con el mosaico`);
    process.exit(0);
  }
}
