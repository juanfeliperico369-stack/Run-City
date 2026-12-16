/* Run City · la ciudad desde los cerros (A4 del pedido del autor del 12‑dic: «al subir a los barrios de las montañas, el resto
   de la ciudad queda escondido»). Se arma en anillos:
   - cerca, los sectores de siempre (mundo.js), a unos 400 m;
   - lejos, la ciudad en teselas de 1 km (mundo/valle/lejos, las escribe herramientas/lejos-valle.mjs):
     - el relieve cada 25 m (cada 50 m de lejos) con la foto de la tesela encima: el mismo juego, fotografiado desde arriba, así
       que lo lejano tiene los mismos techos, calles, ciclorrutas, parques y río que lo cercano;
     - una caja por edificio de 6 m o más, con los colores que el juego le da. Van de la más alta a la más baja: de lejos se dibujan
       solo las primeras (las torres), y cerca todas;
     - de noche, las ventanas de las cajas y las calles de la foto se encienden: el mar de luces del valle;
   - hasta el borde del valle, el valle de lejos de siempre (valle-lejano.js), con la silueta de los cerros y, donde hay ciudad, el
     mosaico del valle encima (mosaico.webp: las fotos de las teselas a 25 m por píxel). Se baja al subir y se suelta con lo demás.
   Cuándo: lo lejano aparece al subir. La cuenta es la altura de la cámara sobre el fondo del valle cercano (el relieve más bajo a
   3 km, que trae el índice): desde 45 m empieza y a 130 m está completo (f, de 0 a 1). Con f:
   - la curva del mundo (motor.js) se aplana: abajo, la ciudad se curva como un planeta pequeño; desde el cerro, el valle se ve
     entero. Va por un uniforme compartido (RC_CURVA), sin recompilar nada;
   - la niebla se abre (ambiente.alcance) y la cámara ve más lejos (far), con el near un poco más lejos para la profundidad.
   En los Miradores (modos/perspectivas.js) la curva, la niebla y la cámara las maneja ese modo; aquí solo las teselas.
   Lo que no se dibuja dos veces: cada caja sabe el sector que arma su edificio y cada tesela tiene sus 16 sectores en orden:
   donde un sector está armado (mundo.sectores), su parte de la tesela no se dibuja (sin descartar píxeles: los índices del
   relieve y un atributo de las cajas). El valle de lejos se esconde donde hay sector o tesela con una máscara (mascaraLejos).
   Las coordenadas: x al oriente y z al norte en los datos; en la escena, z = -z. */
import { THREE, RC_CURVA } from './motor.js';
import { NOCHE } from './mundo.js';

const SECTOR = 250, MASCARA = 256;   // la máscara cubre 64 km × 64 km en celdas de sector (el valle va de 5,5 a 42 km)
const HUNDIR = 1.5;   // el relieve lejano va un poco por debajo del cercano: en la costura gana el de cerca
const BAJA = 8;   // cada caja baja 8 m de su cimiento: en la ladera no queda colgando del lado de abajo

/** Lee el .bin de una tesela (lo escribe herramientas/lejos-valle.mjs). Sin Three.js: se prueba en Node. */
export function leerTesela(buf) {
  const v = buf instanceof DataView ? buf : new DataView(buf.buffer || buf, buf.byteOffset || 0, buf.byteLength);
  if (String.fromCharCode(v.getUint8(0), v.getUint8(1), v.getUint8(2), v.getUint8(3)) !== 'RCL1') throw new RangeError('no es una tesela de lo lejano');
  let o = 4; const version = v.getUint16(o, true); o += 2; const n = v.getUint16(o, true); o += 2;
  if (version !== 1 || n < 2 || n > 201) throw new RangeError('tesela de versión ' + version + ' o rejilla ' + n);
  const x0 = v.getInt32(o, true); o += 4; const z0 = v.getInt32(o, true); o += 4; const hBase = v.getFloat32(o, true); o += 4;
  const nCajas = v.getUint32(o, true); o += 4; const nColores = v.getUint16(o, true); o += 2;
  if (v.byteLength !== o + n * n * 2 + nColores * 3 + nCajas * 18) throw new RangeError('la tesela no mide lo que dice');
  const relieve = new Float32Array(n * n); for (let k = 0; k < n * n; k++, o += 2) relieve[k] = hBase + v.getUint16(o, true) / 10;
  const paleta = new Uint8Array(nColores * 3); for (let k = 0; k < nColores * 3; k++) paleta[k] = v.getUint8(o++);
  const c = { n: nCajas, cx: new Float32Array(nCajas), cz: new Float32Array(nCajas), mx: new Float32Array(nCajas), mz: new Float32Array(nCajas), ang: new Float32Array(nCajas), base: new Float32Array(nCajas), alto: new Float32Array(nCajas), fachada: new Uint8Array(nCajas), techo: new Uint8Array(nCajas), sector: new Uint8Array(nCajas) };
  for (let k = 0; k < nCajas; k++, o += 18) {
    c.cx[k] = v.getInt16(o, true) / 10; c.cz[k] = v.getInt16(o + 2, true) / 10; c.mx[k] = v.getUint16(o + 4, true) / 10; c.mz[k] = v.getUint16(o + 6, true) / 10;
    c.ang[k] = v.getInt16(o + 8, true) / 10000; c.base[k] = v.getInt16(o + 10, true) / 10; c.alto[k] = v.getUint16(o + 12, true) / 10;
    c.fachada[k] = v.getUint8(o + 14); c.techo[k] = v.getUint8(o + 15); c.sector[k] = v.getUint8(o + 16);
    if (c.fachada[k] >= nColores || c.techo[k] >= nColores || c.sector[k] > 15) throw new RangeError('caja con color o sector fuera de rango');
  }
  return { version, n, x0, z0, hBase, relieve, paleta, cajas: c };
}

/** Cuántas cajas se dibujan a d m (las cajas van de la más alta a la más baja): de lejos, solo lo que sobresale. */
export function altoMinimo(d, calidad = 'media') {
  const k = calidad === 'baja' ? 0.7 : calidad === 'alta' ? 1.3 : 1;
  return d < 1200 * k ? 0 : d < 2500 * k ? 9 : d < 4000 * k ? 14 : 20;
}
export function cuantasCajas(alto, n, minimo) { let a = 0, b = n; while (a < b) { const m = (a + b) >> 1; if (alto[m] >= minimo) a = m + 1; else b = m; } return a; }

/** f: cuánto de lo lejano se ve (0 abajo, 1 desde 130 m sobre el fondo del valle). */
export function cuantoLejos(sobreFondo) { const t = Math.max(0, Math.min(1, (sobreFondo - 45) / 85)); return t * t * (3 - 2 * t); }

/* la caja de un edificio: el cubo de -1 a 1 (y de 0 a 1 en alto) sin la base, cada cara con sus cuatro puntos */
function geometriaCaja() {
  const pos = [], nor = [], idx = [];
  const cara = (a, b, c, d, n) => { const i = pos.length / 3; pos.push(...a, ...b, ...c, ...d); for (let k = 0; k < 4; k++) nor.push(...n); idx.push(i, i + 1, i + 2, i, i + 2, i + 3); };
  cara([-1, 0, 1], [1, 0, 1], [1, 1, 1], [-1, 1, 1], [0, 0, 1]);
  cara([1, 0, -1], [-1, 0, -1], [-1, 1, -1], [1, 1, -1], [0, 0, -1]);
  cara([1, 0, 1], [1, 0, -1], [1, 1, -1], [1, 1, 1], [1, 0, 0]);
  cara([-1, 0, -1], [-1, 0, 1], [-1, 1, 1], [-1, 1, -1], [-1, 0, 0]);
  cara([-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1], [0, 1, 0]);
  return { pos, nor, idx };
}

/* el material de las cajas, uno para todas: la caja se arma en el sombreador con sus atributos (centro, medidas, giro, cimiento y
   alto, colores) y, si su sector está armado (aVer = 0), se encoge a un punto y no se dibuja */
function materialCajas() {
  const m = new THREE.MeshLambertMaterial({ color: 0xffffff });
  m.onBeforeCompile = sh => {
    sh.uniforms.uNoche = NOCHE.uNoche;
    sh.vertexShader = 'attribute vec4 aCaja;\nattribute vec4 aCaja2;\nattribute vec4 aFachada;\nattribute vec4 aTecho;\nattribute float aVer;\nvarying vec3 vRcTinte;\nvarying vec4 vRcVentana;\n' + sh.vertexShader
      .replace('#include <beginnormal_vertex>', 'float rcC = cos(aCaja2.x), rcS = sin(aCaja2.x);\n\tvec3 objectNormal = vec3(normal.x * rcC + normal.z * rcS, normal.y, -normal.x * rcS + normal.z * rcC);')
      .replace('#include <begin_vertex>', [
        'vec3 transformed = vec3(aCaja.x + position.x * aCaja.z * rcC + position.z * aCaja.w * rcS, aCaja2.y + position.y * aCaja2.z, -aCaja.y - position.x * aCaja.z * rcS + position.z * aCaja.w * rcC);',
        'if (aVer < 0.5) transformed = vec3(0.0);',
        'vRcTinte = normal.y > 0.5 ? aTecho.rgb : aFachada.rgb;',
        'vRcVentana = vec4(abs(normal.x) > 0.5 ? position.z * aCaja.w : position.x * aCaja.z, position.y * aCaja2.z - ' + BAJA.toFixed(1) + ', normal.y, aCaja.x * 0.37 + aCaja.y * 0.71);'
      ].join('\n\t'));
    sh.fragmentShader = 'uniform float uNoche;\nvarying vec3 vRcTinte;\nvarying vec4 vRcVentana;\n' + sh.fragmentShader
      .replace('#include <color_fragment>', '#include <color_fragment>\n\tdiffuseColor.rgb *= vRcTinte;')
      .replace('#include <emissivemap_fragment>', [
        '#include <emissivemap_fragment>',
        /* de noche, las ventanas: una de cada tres encendida, en una rejilla de 3,2 m por 3 m; de lejos (donde una ventana mide menos de un
           píxel y titilaría), su promedio */
        'if (uNoche > 0.01 && vRcVentana.z < 0.5 && vRcVentana.y > 2.6) {',
        '\tvec2 q = vec2(vRcVentana.x / 3.2, vRcVentana.y / 3.0), c = floor(q), r = fract(q);',
        '\tfloat h = fract(sin(dot(c + vRcVentana.w, vec2(12.9898, 78.233))) * 43758.5453);',
        '\tfloat cerca = step(0.64, h) * step(0.22, r.x) * step(r.x, 0.78) * step(0.28, r.y) * step(r.y, 0.82);',
        '\tfloat lejos = 0.36 * 0.56 * 0.54;',
        '\tfloat w = mix(cerca, lejos, smoothstep(250.0, 700.0, length(vViewPosition)));',
        '\ttotalEmissiveRadiance += vec3(1.0, 0.76, 0.42) * w * uNoche * 1.1;',
        '}'
      ].join('\n\t'));
  };
  m.customProgramCacheKey = () => 'rc-lejos-cajas';
  return m;
}

/* el material del relieve de una tesela: Lambert con su foto; de noche, las calles de la foto (el gris azulado del asfalto) dan
   la luz naranja de los postes, y las manzanas, puntos de luz de las casas */
function materialRelieve(mapa) {
  const m = new THREE.MeshLambertMaterial({ map: mapa });
  m.onBeforeCompile = sh => {
    sh.uniforms.uNoche = NOCHE.uNoche;
    sh.vertexShader = 'varying vec2 vRcMundo;\n' + sh.vertexShader.replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n\tvRcMundo = (modelMatrix * vec4(transformed, 1.0)).xz;');
    sh.fragmentShader = 'uniform float uNoche;\nvarying vec2 vRcMundo;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', [
      '#include <emissivemap_fragment>',
      'if (uNoche > 0.01) {',
      '\tvec3 t = diffuseColor.rgb;',
      '\tfloat via = step(0.025, t.b - t.r) * step(t.g, t.b + 0.02) * step(t.b - t.r, 0.16) * step(dot(t, vec3(0.33)), 0.45);',
      '\tfloat verde = step(t.r + 0.04, t.g) * step(t.b + 0.04, t.g);',
      '\tvec2 c = floor(vRcMundo / 7.0);',
      '\tfloat casa = (1.0 - via) * (1.0 - verde) * step(0.8, fract(sin(dot(c, vec2(12.9898, 78.233))) * 43758.5453));',
      '\tfloat d = smoothstep(300.0, 900.0, length(vViewPosition));',
      '\ttotalEmissiveRadiance += (vec3(1.0, 0.6, 0.24) * via * 0.85 + vec3(1.0, 0.8, 0.5) * mix(casa, 0.2 * (1.0 - via) * (1.0 - verde), d) * 0.6) * uNoche;',
      '}'
    ].join('\n\t'));
  };
  m.customProgramCacheKey = () => 'rc-lejos-relieve';
  return m;
}

export class Lejos {
  /** escena, mundo (MundoOrbe), render (para subir las texturas a tiempo), base: la carpeta de mundo/valle/lejos/, calidad,
      lejano: el ValleLejano (lo de más allá), ambiente (la niebla) */
  constructor({ escena, mundo, render, base, calidad = 'media', lejano = null, ambiente = null }) {
    Object.assign(this, { escena, mundo, render, base, calidad, lejano, ambiente });
    this.radio = calidad === 'baja' ? 3000 : calidad === 'alta' ? 6000 : 4500;   // hasta dónde llegan las teselas
    this.grande = calidad === 'baja' ? 900 : 1300;   // la foto de 512 px hasta ahí; más allá, la de 256
    this.alcanceMax = calidad === 'baja' ? 7 : calidad === 'alta' ? 14 : 10;   // la niebla con f = 1: 7, 10 o 14 veces la de abajo
    this.indice = null; this.teselas = new Map(); this.f = 0; this.activo = false; this._quieto = 0; this._t = 0;
    this.grupo = new THREE.Group(); this.grupo.name = 'lejos'; this.grupo.matrixAutoUpdate = false; escena.add(this.grupo);
    this.matCajas = materialCajas(); this._cola = []; this._bajando = 0; this._armados = new Set(); this.stats = { teselas: 0, cajas: 0, tri: 0 };
    this.mosaico = null; this._pidiendoMosaico = false;
    const g = geometriaCaja(); this.caja = { pos: new Float32Array(g.pos), nor: new Float32Array(g.nor), idx: g.idx };
    /* la máscara para el valle de lejos: R, el sector está armado; G, su tesela se dibuja (en celdas de 250 m) */
    this.mascara = new THREE.DataTexture(new Uint8Array(MASCARA * MASCARA * 4), MASCARA, MASCARA, THREE.RGBAFormat);
    this.mascara.magFilter = this.mascara.minFilter = THREE.NearestFilter; this.mascara.generateMipmaps = false; this.mascara.needsUpdate = true;
    if (lejano?.usarMascara) lejano.usarMascara(this.mascara, SECTOR);
  }
  /** El índice (la lista de teselas y el fondo del valle). Si no está, lo lejano no hace nada. */
  async preparar() {
    if (this.indice || this._preparando) return this._preparando;
    return (this._preparando = (async () => {
      try {
        const r = await fetch(this.base + 'indice.json'); if (!r.ok) return false;
        const ind = await r.json(); if (ind.version !== 1 || !Array.isArray(ind.teselas)) return false;
        ind._set = new Set(ind.teselas); this.indice = ind; return true;
      } catch (e) { console.warn('lo lejano:', e); return false; }
    })());
  }
  /** El fondo del valle cerca de x, z (el relieve más bajo a 3 km), del índice; null si no hay. */
  fondo(x, z) {
    const s = this.indice?.fondo; if (!s) return null;
    const fx = Math.max(0, Math.min(s.nx - 1.001, (x - s.x0) / s.paso)), fz = Math.max(0, Math.min(s.nz - 1.001, (z - s.z0) / s.paso));
    const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, H = s.h, k = j * s.nx + i;
    return H[k] * (1 - u) * (1 - v) + H[k + 1] * u * (1 - v) + H[k + s.nx] * (1 - u) * v + H[k + s.nx + 1] * u * v;
  }
  /** Cada cuadro, después de mundo.actualizar: dt, la cámara de la escena, p (el jugador o el punto del paseo, en datos: x, y, z al
      norte) y si está activo un modo que maneja la vista (contemplando: los Miradores). Lo que cuenta es la altura del jugador, no
      la de la cámara: en la Maqueta la cámara va alta sobre el Centro y ahí la ciudad sigue redonda. */
  paso(dt, camara, p, opciones) {
    try { this._paso(dt, camara, p, opciones); }
    catch (e) { if (!this._avisado) { this._avisado = true; console.warn('lo lejano:', e); } }   /* lo lejano nunca tumba un cuadro */
  }
  _paso(dt, camara, p, { contemplando = false } = {}) {
    if (!this.indice) { if (!this._preparando) this.preparar(); return; }
    const x = camara.position.x, z = -camara.position.z, fondo = p ? this.fondo(p.x, p.z) : null;
    const meta = contemplando ? 1 : fondo == null ? 0 : cuantoLejos(p.y - fondo);
    this.f += (meta - this.f) * (1 - Math.exp(-Math.min(dt, 0.25) * 2.5)); if (Math.abs(meta - this.f) < 0.002) this.f = meta;
    const f = this.f;
    if (!contemplando) {
      RC_CURVA.x = f;
      if (this.ambiente) this.ambiente.alcance = 1 + f * (this.alcanceMax - 1);
      const near = 0.5 + 0.5 * f, far = Math.max(2200, 980 * (1 + f * (this.alcanceMax - 1)) * 1.08);
      if (Math.abs(camara.far - far) > far * 0.01 || Math.abs(camara.near - near) > 0.01) { camara.near = near; camara.far = far; camara.updateProjectionMatrix(); }
      if (this.lejano) { if (f > 0.02 && !this.lejano.malla) this.lejano.preparar(); this.lejano.mostrar(f > 0.02); this.lejano.centro(x, z, 0); }
    }
    /* (14‑dic, el autor: «todo el mapa debe ser jugable, hasta el último borde») cerca de donde no hay sectores, las teselas se
       cargan también desde el suelo: son el piso del monte y de lo rural (alturaEn) */
    const cerca = !!(p && this.mundo && this._cercaDelBorde(p.x, p.z));
    const activo = f > 0.02 || cerca;
    if (activo !== this.activo) { this.activo = activo; this.grupo.visible = activo; }
    if (!activo) { if ((this._quieto += dt) > 20 && this.teselas.size) this.soltarTodo(); return; }
    this._quieto = 0;
    if (!this.mosaico && !this._pidiendoMosaico && this.indice.mosaico && f > 0.02) this._pedirMosaico();
    if ((this._t -= dt) <= 0) { this._t = 0.25; this._elegir(x, z, f > 0.02 ? this.radio : 1600); }
    this._armar();
    this._sectores();
  }
  /* si a 400 m o menos de x, z hay un punto sin sector (el borde de lo construido) */
  _cercaDelBorde(x, z) {
    const m = this.mundo; if (!m.idSector) return false;
    for (const [dx, dz] of [[0, 0], [400, 0], [-400, 0], [0, 400], [0, -400], [280, 280], [-280, 280], [280, -280], [-280, -280]]) if (!m.idSector(x + dx, z + dz)) return true;
    return false;
  }
  /** Las cajas (los edificios de lo lejano) en x, z de datos: si x, z cae dentro de una (con 3 m de margen) y cuántas hay a 30 m o
      menos, o null si su tesela no ha llegado. El monte no siembra dentro de los edificios de lo lejano y deja sin árboles lo urbano */
  cajasEn(x, z) {
    const T = this.indice?.tamano_m; if (!T) return null;
    const t = this.teselas.get(Math.floor(x / T) + '_' + Math.floor(z / T)); if (!t || !t.listo || !t.datos) return null;
    const C = t.datos.cajas, clave = (i, j) => (i + 100) * 1000 + j + 100;
    if (!t._rejCajas) {
      t._rejCajas = new Map();
      for (let k = 0; k < C.n; k++) {
        const r = Math.hypot(C.mx[k], C.mz[k]);
        for (let i = Math.floor((C.cx[k] - r) / 25); i <= Math.floor((C.cx[k] + r) / 25); i++) for (let j = Math.floor((C.cz[k] - r) / 25); j <= Math.floor((C.cz[k] + r) / 25); j++) { const q = clave(i, j); let l = t._rejCajas.get(q); if (!l) t._rejCajas.set(q, l = []); l.push(k); }
      }
    }
    const lx = x - t.x0, lz = z - t.z0, ci = Math.floor(lx / 25), cj = Math.floor(lz / 25), vistas = new Set(); let dentro = false, cerca = 0;
    for (let i = ci - 1; i <= ci + 1; i++) for (let j = cj - 1; j <= cj + 1; j++) for (const k of t._rejCajas.get(clave(i, j)) || []) {
      if (vistas.has(k)) continue; vistas.add(k);
      const dx = lx - C.cx[k], dz = lz - C.cz[k], c = Math.cos(C.ang[k]), s = Math.sin(C.ang[k]), u = Math.abs(dx * c + dz * s), v = Math.abs(dx * s - dz * c);
      if (u <= C.mx[k] + 3 && v <= C.mz[k] + 3) dentro = true;
      if (Math.hypot(Math.max(0, u - C.mx[k]), Math.max(0, v - C.mz[k])) < 30) cerca++;
    }
    return { dentro, cerca };
  }
  /** La altura del suelo de las teselas en x, z de datos (la misma de la malla que se ve), o null si su tesela no ha llegado. */
  alturaEn(x, z) {
    const T = this.indice?.tamano_m; if (!T) return null;
    const t = this.teselas.get(Math.floor(x / T) + '_' + Math.floor(z / T)); if (!t || !t.listo || !t.datos) return null;
    const D = t.datos, n = D.n, paso = T / (n - 1), fx = (x - t.x0) / paso, fz = (z - t.z0) / paso;
    const i = Math.min(n - 2, Math.max(0, Math.floor(fx))), j = Math.min(n - 2, Math.max(0, Math.floor(fz))), u = fx - i, v = fz - j, R = D.relieve;
    const a = R[j * n + i], b = R[j * n + i + 1], d = R[(j + 1) * n + i], e = R[(j + 1) * n + i + 1];
    /* los dos triángulos de la malla (a, b, d) y (b, e, d) */
    const h = u + v <= 1 ? a + (b - a) * u + (d - a) * v : e + (d - e) * (1 - u) + (b - e) * (1 - v);
    return h - HUNDIR;
  }
  /** Para «Ir aquí» fuera de los sectores: baja la tesela de x, z y espera a que se vea (true) o a que no se pueda (false). */
  async asegurar(x, z, espera = 12000) {
    if (!this.indice && !(await this.preparar())) return false;
    const T = this.indice.tamano_m, id = Math.floor(x / T) + '_' + Math.floor(z / T); if (!this.indice._set.has(id)) return false;
    if (!this.teselas.has(id)) this._nueva(id, 0);
    for (const fin = performance.now() + espera; performance.now() < fin;) {
      const t = this.teselas.get(id); if (!t) return false;
      if (t.listo) { this.activo = true; this.grupo.visible = true; this._sectores(); return true; }
      this._armar(); await new Promise(r => setTimeout(r, 50));
    }
    return false;
  }
  /* qué teselas hacen falta, con su nivel (la foto grande o la chica, y el relieve fino o grueso) y cuántas cajas */
  _elegir(x, z, R = this.radio) {
    const T = this.indice.tamano_m, quiero = new Map();
    for (let i = Math.floor((x - R) / T); i <= Math.floor((x + R) / T); i++) for (let j = Math.floor((z - R) / T); j <= Math.floor((z + R) / T); j++) {
      const id = i + '_' + j; if (!this.indice._set.has(id)) continue;
      const d = Math.hypot(Math.max(i * T - x, 0, x - (i + 1) * T), Math.max(j * T - z, 0, z - (j + 1) * T)); if (d > R) continue;
      quiero.set(id, d);
    }
    for (const [id, t] of this.teselas) {
      const d = quiero.get(id);
      if (d == null) { const dd = Math.hypot(Math.max(t.x0 - x, 0, x - t.x0 - T), Math.max(t.z0 - z, 0, z - t.z0 - T)); if (dd > R + 1500) this._soltar(id); continue; }
      t.d = d; if (!t.datos) continue;   /* aún no llegó su .bin: la foto se pide al armarla */
      const nivel = d < this.grande - (t.nivel === 'grande' ? -150 : 150) ? 'grande' : 'chica';   // con un margen, para no ir y venir en el borde
      if (nivel !== t.nivel && !t.pidiendo) this._pedirFoto(t, nivel);
      this._lod(t);
    }
    for (const [id, d] of [...quiero].sort((a, b) => a[1] - b[1])) if (!this.teselas.has(id)) this._nueva(id, d);
  }
  _nueva(id, d) {
    const [i, j] = id.split('_').map(Number), T = this.indice.tamano_m;
    const t = { id, x0: i * T, z0: j * T, d, nivel: null, datos: null, relieve: null, cajas: null, mat: null, mapa: null, pidiendo: false, sectores: 0xffff, listo: false };
    this.teselas.set(id, t); this._cola.push(t);
  }
  /* bajar el .bin y la foto (de a tres a la vez, las más cercanas primero) */
  _armar() {
    this._cola.sort((a, b) => a.d - b.d);
    while (this._bajando < 3 && this._cola.length) {
      const t = this._cola.shift(); if (this.teselas.get(t.id) !== t) continue;
      this._bajando++;
      fetch(this.base + 'L' + t.id + '.bin').then(r => { if (!r.ok) throw Error('L' + t.id + '.bin: ' + r.status); return r.arrayBuffer(); })
        .then(b => { if (this.teselas.get(t.id) !== t) return; t.datos = leerTesela(new DataView(b)); this._construir(t); return this._pedirFoto(t, t.d < this.grande ? 'grande' : 'chica'); })
        .catch(e => { console.warn('lo lejano:', e); this.teselas.delete(t.id); })
        .finally(() => { this._bajando--; });
    }
    /* subir a la tarjeta, una foto por cuadro (que no se trabe la imagen) */
    for (const t of this.teselas.values()) if (t.fotoLista && t.mat) {
      const tx = t.fotoLista; t.fotoLista = null;
      try { this.render?.initTexture?.(tx); } catch { /* la sube Three al dibujar */ }
      const viejo = t.mapa; t.mapa = tx; t.mat.map = tx; t.mat.needsUpdate = !viejo; if (viejo) viejo.dispose();
      t.relieve.visible = true; t.listo = true; break;
    }
  }
  async _pedirFoto(t, nivel) {
    t.pidiendo = true; t.nivel = nivel;
    try {
      const url = this.base + 'L' + t.id + (nivel === 'chica' ? '-p.' : '.') + (this.indice.formato || 'webp');
      const r = await fetch(url); if (!r.ok) throw Error(url + ': ' + r.status);
      const blob = await r.blob(); let img;
      if (typeof createImageBitmap === 'function') img = await createImageBitmap(blob);
      else { img = new Image(); img.src = URL.createObjectURL(blob); await img.decode(); }
      if (this.teselas.get(t.id) !== t) { img.close?.(); return; }
      const tx = new THREE.Texture(img); tx.flipY = false; tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
      tx.wrapS = tx.wrapT = THREE.ClampToEdgeWrapping; tx.generateMipmaps = true; tx.minFilter = THREE.LinearMipmapLinearFilter; tx.needsUpdate = true;
      t.fotoLista = tx;
    } catch (e) { console.warn('lo lejano:', e); }
    finally { t.pidiendo = false; }
  }
  /* el mosaico del valle para el valle de lejos (una sola foto, de unos 1.500 × 1.700 px) */
  async _pedirMosaico() {
    const m = this.indice?.mosaico; if (!m || !this.lejano?.usarMosaico) return;
    this._pidiendoMosaico = true;
    try {
      const r = await fetch(this.base + m.archivo); if (!r.ok) throw Error(m.archivo + ': ' + r.status);
      const blob = await r.blob(); let img;
      if (typeof createImageBitmap === 'function') img = await createImageBitmap(blob);
      else { img = new Image(); img.src = URL.createObjectURL(blob); await img.decode(); }
      if (!this.activo) { img.close?.(); return; }   /* se soltó todo mientras bajaba: otra vez al subir */
      const tx = new THREE.Texture(img); tx.flipY = false; tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
      tx.wrapS = tx.wrapT = THREE.ClampToEdgeWrapping; tx.generateMipmaps = true; tx.minFilter = THREE.LinearMipmapLinearFilter; tx.needsUpdate = true;
      this.mosaico = tx; this.lejano.usarMosaico(tx, [m.x0, m.z0, m.ancho_m, m.alto_m]);
    } catch (e) { console.warn('lo lejano:', e); this._sinMosaico = true; }
    finally { this._pidiendoMosaico = this._sinMosaico === true; }   /* si falló, no se vuelve a pedir en cada cuadro */
  }
  /* las mallas de una tesela: el relieve (con su foto) y las cajas */
  _construir(t) {
    const D = t.datos, n = D.n, T = this.indice.tamano_m, paso = T / (n - 1);
    /* el relieve: los vértices de la rejilla fina; los índices, por sector (16 grupos), para no dibujar los que están armados */
    const pos = new Float32Array(n * n * 3), uv = new Float32Array(n * n * 2);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * n + i; pos.set([i * paso, D.relieve[k] - D.hBase - HUNDIR, -j * paso], k * 3); uv.set([i / (n - 1), 1 - j / (n - 1)], k * 2); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    const idx = new Uint16Array((n - 1) * (n - 1) * 6); let c = 0;
    for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i, b = a + 1, d = a + n, e = d + 1; idx[c++] = a; idx[c++] = b; idx[c++] = d; idx[c++] = b; idx[c++] = e; idx[c++] = d; }
    geo.setIndex(new THREE.BufferAttribute(idx, 1)); geo.computeVertexNormals();   /* con la rejilla entera; después, solo los sectores que no están armados */
    t.geoRelieve = geo; t.porSector = SECTOR / paso;   // cuántas celdas de la rejilla mide un sector
    t.mat = materialRelieve(null);
    const malla = new THREE.Mesh(geo, t.mat); malla.name = 'lejos-' + t.id; malla.position.set(t.x0, D.hBase, -t.z0); malla.updateMatrix(); malla.matrixAutoUpdate = false;
    malla.visible = false; malla.castShadow = malla.receiveShadow = false;
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(T / 2, (Math.max(...D.relieve) - D.hBase) / 2, -T / 2), T * 0.75 + 60);
    t.relieve = malla; this.grupo.add(malla);
    /* las cajas */
    const C = D.cajas, N = C.n;
    if (N) {
      const caja = new Float32Array(N * 4), caja2 = new Float32Array(N * 4), fach = new Uint8Array(N * 4), tech = new Uint8Array(N * 4), ver = new Uint8Array(N).fill(255);
      for (let k = 0; k < N; k++) {
        caja.set([C.cx[k], C.cz[k], C.mx[k], C.mz[k]], k * 4); caja2.set([C.ang[k], C.base[k] - BAJA, C.alto[k] + BAJA, C.sector[k]], k * 4);
        for (let q = 0; q < 3; q++) { fach[k * 4 + q] = D.paleta[C.fachada[k] * 3 + q]; tech[k * 4 + q] = D.paleta[C.techo[k] * 3 + q]; }
      }
      const g = new THREE.InstancedBufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(this.caja.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(this.caja.nor, 3)); g.setIndex(this.caja.idx);
      g.setAttribute('aCaja', new THREE.InstancedBufferAttribute(caja, 4)); g.setAttribute('aCaja2', new THREE.InstancedBufferAttribute(caja2, 4));
      g.setAttribute('aFachada', new THREE.InstancedBufferAttribute(fach, 4, true)); g.setAttribute('aTecho', new THREE.InstancedBufferAttribute(tech, 4, true));
      g.setAttribute('aVer', new THREE.InstancedBufferAttribute(ver, 1, true));
      g.instanceCount = 0; let alto = 0; for (let k = 0; k < N; k++) alto = Math.max(alto, C.base[k] + C.alto[k]);
      g.boundingSphere = new THREE.Sphere(new THREE.Vector3(T / 2, alto / 2, -T / 2), Math.hypot(T * 0.75, alto / 2) + 40);
      const m = new THREE.Mesh(g, this.matCajas); m.name = 'lejos-cajas-' + t.id; m.position.copy(malla.position); m.updateMatrix(); m.matrixAutoUpdate = false;
      m.castShadow = m.receiveShadow = false; m.visible = false; t.cajas = m; this.grupo.add(m);
    }
    t.sectores = -1; this._mascaraSectores(t); this._lod(t);
    this._tesela(t, true);
  }
  /* cuántas cajas y qué rejilla según la distancia */
  _lod(t) {
    if (!t.datos) return;
    if (t.cajas) { const C = t.datos.cajas, k = cuantasCajas(C.alto, C.n, altoMinimo(t.d, this.calidad)); t.cajas.geometry.instanceCount = k; t.cajas.visible = k > 0 && t.listo; }
    const fino = t.d < 2000 ? 1 : 2; if (fino !== t.fino) { t.fino = fino; t.sectores = -1; this._mascaraSectores(t); }
  }
  /* los sectores armados de la tesela: sus triángulos del relieve se quitan y sus cajas se encogen */
  _mascaraSectores(t) {
    const M = this.mundo, S0i = t.x0 / SECTOR, S0j = t.z0 / SECTOR; let bits = 0;
    for (let k = 0; k < 16; k++) if (M?.sectores?.has('V' + (S0i + (k & 3)) + '_' + (S0j + (k >> 2)))) bits |= 1 << k;
    if (bits === t.sectores) return; t.sectores = bits;
    const n = t.datos.n, s = t.fino || 1, ps = t.porSector, idx = t.geoRelieve.index.array; let c = 0;
    for (let k = 0; k < 16; k++) {
      if (bits & (1 << k)) continue;
      const i0 = (k & 3) * ps, j0 = (k >> 2) * ps;
      for (let j = j0; j < j0 + ps; j += s) for (let i = i0; i < i0 + ps; i += s) {
        const a = j * n + i, b = a + s, d = a + s * n, e = d + s; idx[c++] = a; idx[c++] = b; idx[c++] = d; idx[c++] = b; idx[c++] = e; idx[c++] = d;
      }
    }
    t.geoRelieve.setDrawRange(0, c); t.geoRelieve.index.needsUpdate = true; t.triRelieve = c / 3;
    if (t.cajas) { const ver = t.cajas.geometry.attributes.aVer, C = t.datos.cajas; for (let k = 0; k < C.n; k++) ver.array[k] = bits & (1 << C.sector[k]) ? 0 : 255; ver.needsUpdate = true; }
  }
  /* cada cuadro: si cambió lo armado, las teselas de esos sectores se rehacen y la máscara del valle de lejos también */
  _sectores() {
    const M = this.mundo; if (!M?.sectores) return;
    let cambio = M.sectores.size !== this._armados.size;
    if (!cambio) for (const id of M.sectores.keys()) if (!this._armados.has(id)) { cambio = true; break; }
    if (!cambio) return;
    const antes = this._armados; this._armados = new Set(M.sectores.keys());
    const tocadas = new Set(), px = this.mascara.image.data;
    const marcar = (id, si) => {
      const m = /^V(\d+)_(\d+)$/.exec(id); if (!m) return; const i = +m[1], j = +m[2];
      if (i < MASCARA && j < MASCARA) px[(j * MASCARA + i) * 4] = si ? 255 : 0;
      tocadas.add(Math.floor(i * SECTOR / 1000) + '_' + Math.floor(j * SECTOR / 1000));
    };
    for (const id of antes) if (!this._armados.has(id)) marcar(id, false);
    for (const id of this._armados) if (!antes.has(id)) marcar(id, true);
    this.mascara.needsUpdate = true;
    for (const id of tocadas) { const t = this.teselas.get(id); if (t?.datos) this._mascaraSectores(t); }
  }
  /* la máscara de las teselas que se dibujan (G), para el valle de lejos */
  _tesela(t, si) {
    const px = this.mascara.image.data, i0 = t.x0 / SECTOR, j0 = t.z0 / SECTOR;
    for (let j = j0; j < j0 + 4; j++) for (let i = i0; i < i0 + 4; i++) if (i < MASCARA && j < MASCARA) px[(j * MASCARA + i) * 4 + 1] = si ? 255 : 0;
    this.mascara.needsUpdate = true;
  }
  _soltar(id) {
    const t = this.teselas.get(id); if (!t) return; this.teselas.delete(id);
    if (t.relieve) { this.grupo.remove(t.relieve); t.geoRelieve.dispose(); t.mat.dispose(); this._tesela(t, false); }
    if (t.cajas) { this.grupo.remove(t.cajas); t.cajas.geometry.dispose(); }
    if (t.mapa) { t.mapa.image?.close?.(); t.mapa.dispose(); }
    if (t.fotoLista) t.fotoLista.dispose();
  }
  soltarTodo() {
    for (const id of [...this.teselas.keys()]) this._soltar(id); this._cola.length = 0;
    if (this.mosaico) { this.lejano?.usarMosaico?.(null); this.mosaico.image?.close?.(); this.mosaico.dispose(); this.mosaico = null; }
  }
  estado() {
    let cajas = 0, tri = 0, listas = 0;
    for (const t of this.teselas.values()) { if (!t.listo) continue; listas++; tri += t.triRelieve || 0; if (t.cajas?.visible) { cajas += t.cajas.geometry.instanceCount; tri += t.cajas.geometry.instanceCount * 10; } }
    return { f: +this.f.toFixed(3), activo: this.activo, teselas: this.teselas.size, listas, cajas, tri, curva: +RC_CURVA.x.toFixed(3), mosaico: !!this.mosaico };
  }
}
