/* Run City · el valle de lejos (ronda del 6‑dic, noche). El autor pidió «poder lograr ver la ciudad desde diferentes
   perspectivas»: desde un cerro, desde el aire y el valle entero.
   - Lo que se ve: las montañas del Valle de Aburrá y la ciudad más allá de los sectores cargados, que llegan a unos 400 m.
   - La malla: lee mundo/valle/ciudad/silueta.json (lo escribe mundo/tuberia/valle/silueta.py) la primera vez que hace falta,
     y lo arma en trozos de 7,2 km con los mismos puntos (25‑dic: antes era una sola malla de 61 × 66 km que se dibujaba
     entera, 135.618 triángulos, aunque quedara a la espalda); solo se dibujan los que la cámara alcanza (recortar):
     - el relieve cada 300 m, teñido de monte (más oscuro arriba) o de ciudad, que es el tapete de ladrillo de las laderas, el
       centro, la torre clara y la bodega;
     - los volúmenes de lo alto: los cuartos de sector de 14 m o más en promedio y cada torre de 45 m o más, del color de su
       barrio, con el techo un poco más oscuro.
   - Para no tapar lo cercano: va 9 m por debajo del relieve real. En el sombreador lleva un hueco redondo alrededor de lo que
     está cargado (centro(x, z, radio)), para que nunca tape la ciudad de cerca ni parpadee contra ella.
   - Las coordenadas: el eje z de la escena va al sur (como en mundo.js: Zs(z) = -z), así que la malla se arma con z cambiado
     de signo. Los datos van con x al oriente y z al norte, como los sectores.
   - Los datos: el formato `silueta` del motor (motor/src/render/silueta.js), con los bloques compactos y el `suelo`. El motor
     tiñe por altura sobre el mar; el valle está a 1.500 m o más, así que el color se pone aquí. */
import { THREE, MUNDO_CURVO, RC_CURVA } from './motor.js';
import { NOCHE } from './mundo.js';

const HUNDIR = 9;
/* un poco de variación, siempre la misma (de 0 a 1), para que el tapete y los bloques no se vean de un solo color */
const azar = (a, b) => { let h = Math.imul(a | 0, 73856093) ^ Math.imul(b | 0, 19349663); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/* los colores como los da el juego (rgb de comun/modelos/malla.js): el hex tal cual, sin pasarlo a lineal. Con THREE.Color('#…') se
   pasaba a lineal y el monte lejano salía más oscuro que el mismo pasto en las fotos de lo lejano: una franja oscura en la cresta,
   encima de los cerros de las teselas (13‑dic). El monte es el pasto de las zonas del valle (contenido/run-city/zonas.json) */
const crudo = hex => { const n = parseInt(hex.slice(1), 16); return new THREE.Color().setRGB((n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); };
const MONTE = ['#3a844b', '#327642', '#2c683a', '#58735a'].map(crudo);   // bajo, medio, alto y cumbre
const SUELO = [null, ...['#b0663f', '#c39878', '#d4cfc4', '#9aa0a2'].map(crudo)];

/** ¿Sirve el archivo? null si sirve, o el motivo. */
export function motivoValleLejanoInvalido(s) {
  if (!s || typeof s !== 'object') return 'sin datos';
  if (![s.x0, s.z0, s.paso].every(Number.isFinite) || s.paso <= 0) return 'origen o paso inválidos';
  if (!Number.isInteger(s.nx) || !Number.isInteger(s.nz) || s.nx < 2 || s.nz < 2 || s.nx * s.nz > 250000) return 'rejilla inválida';
  if (!Array.isArray(s.alturas_m) || s.alturas_m.length !== s.nx * s.nz || !s.alturas_m.every(Number.isFinite)) return 'alturas inválidas';
  if (typeof s.suelo !== 'string' || s.suelo.length !== s.nx * s.nz || /[^0-4]/.test(s.suelo)) return 'suelo inválido';
  if (!Array.isArray(s.bloques) || s.bloques.length % 7 || !s.bloques.every(Number.isFinite)) return 'bloques inválidos';
  if (!Array.isArray(s.colores) || !s.colores.every(c => /^#[0-9a-f]{6}$/i.test(c))) return 'colores inválidos';
  return null;
}

/** La geometría (posiciones, colores e índices) del valle lejano; sin Three.js en el medio, para probarla en Node. */
export function geometriaValleLejano(s) {
  const motivo = motivoValleLejanoInvalido(s); if (motivo) throw new RangeError('Valle lejano inválido: ' + motivo);
  const { nx, nz, paso, x0, z0, alturas_m: H } = s, pos = [], col = [], idx = [], c = new THREE.Color();
  let hMin = Infinity; for (const h of H) if (h < hMin) hMin = h;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const k = j * nx + i, h = H[k], u = +s.suelo[k];
    pos.push(x0 + i * paso, h - HUNDIR, -(z0 + j * paso));
    if (u) c.copy(SUELO[u]);
    else { const t = Math.max(0, Math.min(1, (h - hMin - 250) / 1900)), a = Math.min(2, Math.floor(t * 3)); c.copy(MONTE[a]).lerp(MONTE[a + 1], t * 3 - a); }
    c.multiplyScalar(0.9 + 0.2 * azar(i, j)); col.push(c.r, c.g, c.b);
  }
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, e = a + nx, f = e + 1; idx.push(a, b, e, b, f, e); }
  const colores = s.colores.map(crudo), techo = new THREE.Color();
  const v = (x, y, z, k) => { pos.push(x, y, z); col.push(k.r, k.g, k.b); return pos.length / 3 - 1; };
  for (let n = 0; n < s.bloques.length; n += 7) {
    const [x, z, an, la, alto, base, ci] = s.bloques.slice(n, n + 7), muro = (colores[ci] || colores[0]).clone().multiplyScalar(0.8 + 0.16 * azar(n, 7));
    techo.copy(muro).multiplyScalar(0.8);
    const xa = x - an / 2, xb = x + an / 2, za = -(z - la / 2), zb = -(z + la / 2), y0 = base - 1, y1 = base + alto;
    /* cuatro caras y el techo; cada cara con sus cuatro puntos (abajo‑izq., abajo‑der., arriba‑izq., arriba‑der.), mirando afuera */
    for (const [p0, p1, k] of [[[xa, za], [xb, za], muro], [[xb, zb], [xa, zb], muro], [[xa, zb], [xa, za], muro], [[xb, za], [xb, zb], muro]]) {
      const a = v(p0[0], y0, p0[1], k), b = v(p1[0], y0, p1[1], k), e = v(p0[0], y1, p0[1], k), f = v(p1[0], y1, p1[1], k); idx.push(a, b, e, b, f, e);
    }
    const a = v(xa, y1, za, techo), b = v(xb, y1, za, techo), e = v(xa, y1, zb, techo), f = v(xb, y1, zb, techo); idx.push(a, b, e, b, f, e);
  }
  return { pos, col, idx, vertices: pos.length / 3, bloques: s.bloques.length / 7 };
}

/** Los triángulos repartidos en cuadros de `lado` celdas de la rejilla: [{ idx, caja: [x0, y0, z0, x1, y1, z1] }]. Ninguno se pierde ni se repite. */
export function trozosDe(g, s, lado = 24) {
  const m = new Map(), L = s.paso * lado, { pos, idx } = g;
  for (let k = 0; k < idx.length; k += 3) {
    const a = idx[k] * 3, b = idx[k + 1] * 3, c = idx[k + 2] * 3, x = (pos[a] + pos[b] + pos[c]) / 3, z = -(pos[a + 2] + pos[b + 2] + pos[c + 2]) / 3;
    const q = Math.floor((x - s.x0) / L) + ',' + Math.floor((z - s.z0) / L); let t = m.get(q);
    if (!t) m.set(q, t = { idx: [], caja: [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity] });
    t.idx.push(idx[k], idx[k + 1], idx[k + 2]);
    for (const p of [a, b, c]) for (let e = 0; e < 3; e++) { if (pos[p + e] < t.caja[e]) t.caja[e] = pos[p + e]; if (pos[p + e] > t.caja[e + 3]) t.caja[e + 3] = pos[p + e]; }
  }
  return [...m.values()];
}
const _vista = new THREE.Frustum(), _mat = new THREE.Matrix4(), _caja = new THREE.Box3();

export class ValleLejano {
  constructor({ escena, base = '../mundo/valle/ciudad/' }) {
    this.escena = escena; this.base = base; this.malla = null; this._cargando = null; this.visible = false; this.datos = null;
    this.u = {
      uCentro: { value: new THREE.Vector2() }, uHueco: { value: 0 }, uMascara: { value: null }, uCelda: { value: 0 },
      uMosaico: { value: null }, uMosaicoRect: { value: new THREE.Vector4(0, 0, 0, 0) }, uSueloN: { value: 0 }, uNoche: NOCHE.uNoche
    };
  }
  /** Carga y arma la malla la primera vez (las demás, nada). Devuelve true si quedó lista. */
  async preparar() {
    if (this.malla) return true;
    if (!this._cargando) this._cargando = (async () => {
      try {
        const r = await fetch(this.base + 'silueta.json'); if (!r.ok) return false;
        const datos = await r.json(), g = geometriaValleLejano(datos), geo = new THREE.BufferGeometry(); this.datos = datos;
        this.u.uSueloN.value = datos.nx * datos.nz;   // los primeros puntos son el relieve; los demás, los bloques
        geo.setAttribute('position', new THREE.Float32BufferAttribute(g.pos, 3));
        geo.setAttribute('color', new THREE.Float32BufferAttribute(g.col, 3));
        geo.setIndex(g.idx); geo.computeVertexNormals(); geo.computeBoundingSphere();
        /* (13‑dic) con la curva del mundo como lo demás (motor.js): desde los cerros se aplana con todo (lejos.js), y en los Miradores
           la quita RC_PLANO. Antes iba siempre plano porque solo se veía en los Miradores */
        const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
        /* el hueco: lo que queda a menos de uHueco m (en planta) de uCentro no se dibuja: ahí ya están los sectores. Y, con la máscara
           de lo lejano (lejos.js), donde hay un sector armado (R) o una tesela (G): la ciudad cercana y la de 1 km mandan.
           (13‑dic) El mosaico del valle (lejos.js lo trae: mundo/valle/lejos/mosaico.webp, las fotos de las teselas a 25 m por píxel)
           va encima del relieve donde hay ciudad, en vez del tapete de ladrillo: de lejos se ven los mismos techos, calles y parques
           que de cerca. Los bloques siguen con su color. De noche, las calles de la foto dan la luz de los postes, las manzanas un
           brillo de casas y las paredes de los bloques el de sus ventanas (como las cajas de lejos.js, de lejos) */
        mat.onBeforeCompile = sh => {
          Object.assign(sh.uniforms, this.u);
          sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vPlanta; uniform int uSueloN; varying float vRcSuelo; varying float vRcMuro;').replace('#include <begin_vertex>', [
            '#include <begin_vertex>',
            'vPlanta = (modelMatrix * vec4(transformed, 1.0)).xz;',
            'vRcSuelo = gl_VertexID < uSueloN ? 1.0 : 0.0; vRcMuro = (1.0 - vRcSuelo) * step(abs(normal.y), 0.5);'
          ].join('\n'));
          sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vPlanta; uniform vec2 uCentro; uniform float uHueco; uniform sampler2D uMascara; uniform float uCelda;\nuniform sampler2D uMosaico; uniform vec4 uMosaicoRect; uniform float uNoche; varying float vRcSuelo; varying float vRcMuro;').replace('void main() {', [
            'void main() {',
            '\tif (uHueco > 0.0 && distance(vPlanta, uCentro) < uHueco) discard;',
            '\tif (uCelda > 0.0) { ivec2 c = ivec2(floor(vPlanta.x / uCelda), floor(-vPlanta.y / uCelda)); ivec2 t = textureSize(uMascara, 0);',
            '\t\tif (c.x >= 0 && c.y >= 0 && c.x < t.x && c.y < t.y) { vec4 m = texelFetch(uMascara, c, 0); if (m.r + m.g > 0.5) discard; } }'
          ].join('\n')).replace('#include <color_fragment>', [
            '#include <color_fragment>',
            /* la foto se lee siempre (fuera de un si: las derivadas del mipmap); su alfa dice dónde hay ciudad */
            '\tvec2 rcQ = vec2(vPlanta.x - uMosaicoRect.x, uMosaicoRect.y + uMosaicoRect.w + vPlanta.y) / max(uMosaicoRect.zw, vec2(1.0));',
            '\tvec4 rcM = texture(uMosaico, clamp(rcQ, 0.0, 1.0));',
            '\tfloat rcA = rcM.a * vRcSuelo * step(0.5, uMosaicoRect.z) * step(0.0, rcQ.x) * step(rcQ.x, 1.0) * step(0.0, rcQ.y) * step(rcQ.y, 1.0);',
            '\tdiffuseColor.rgb = mix(diffuseColor.rgb, rcM.rgb, rcA);'
          ].join('\n')).replace('#include <emissivemap_fragment>', [
            '#include <emissivemap_fragment>',
            '\tif (uNoche > 0.01) {',
            '\t\tvec3 t = diffuseColor.rgb;',
            '\t\tfloat via = step(0.025, t.b - t.r) * step(t.g, t.b + 0.02) * step(t.b - t.r, 0.16) * step(dot(t, vec3(0.33)), 0.45);',
            '\t\tfloat verde = step(t.r + 0.04, t.g) * step(t.b + 0.04, t.g);',
            '\t\ttotalEmissiveRadiance += (vec3(1.0, 0.6, 0.24) * via * 0.85 + vec3(1.0, 0.8, 0.5) * 0.12 * (1.0 - via) * (1.0 - verde)) * uNoche * rcA;',
            '\t\ttotalEmissiveRadiance += vec3(1.0, 0.76, 0.42) * (0.36 * 0.56 * 0.54 * 1.1) * uNoche * vRcMuro;',
            '\t}'
          ].join('\n'));
        };
        const m = new THREE.Group(); m.name = 'valle-lejano'; m.matrixAutoUpdate = false; m.updateMatrix(); m.visible = this.visible;
        /* todos los trozos comparten los puntos (y gl_VertexID): cada uno solo trae sus índices */
        for (const t of trozosDe(g, datos)) {
          const gt = new THREE.BufferGeometry(); for (const a in geo.attributes) gt.setAttribute(a, geo.attributes[a]);
          gt.setIndex(new THREE.BufferAttribute(Uint32Array.from(t.idx), 1)); gt.boundingSphere = geo.boundingSphere;
          const h = new THREE.Mesh(gt, mat); h.name = 'valle-lejano-trozo'; h.castShadow = h.receiveShadow = false; h.matrixAutoUpdate = false; h.updateMatrix();
          h.frustumCulled = false; h.userData.caja = t.caja; m.add(h);
        }
        this.material = mat; m.userData.valleLejano = { vertices: g.vertices, bloques: g.bloques, trozos: m.children.length };
        this.malla = m; this.escena.add(m); return true;
      } catch (e) { console.warn('valle lejano:', e); return false; }
    })();
    return this._cargando;
  }
  /** La altura del relieve lejano en (x, z) de datos (bilineal), o null si aún no cargó o queda fuera. */
  altura(x, z) {
    const s = this.datos; if (!s) return null;
    const fx = (x - s.x0) / s.paso, fz = (z - s.z0) / s.paso, i = Math.floor(fx), j = Math.floor(fz);
    if (i < 0 || j < 0 || i >= s.nx - 1 || j >= s.nz - 1) return null;
    const H = s.alturas_m, k = j * s.nx + i, u = fx - i, v = fz - j;
    return H[k] * (1 - u) * (1 - v) + H[k + 1] * u * (1 - v) + H[k + s.nx] * (1 - u) * v + H[k + s.nx + 1] * u * v;
  }
  /** El centro de lo cargado (en coordenadas de datos: z al norte) y el radio del hueco. */
  centro(x, z, radio) { this.u.uCentro.value.set(x, -z); this.u.uHueco.value = Math.max(0, radio); }
  mostrar(si) { this.visible = !!si; if (this.malla) this.malla.visible = this.visible; }
  /** Justo antes de dibujar: solo quedan los trozos que la cámara alcanza. La curva del mundo hunde lo lejano (motor.js), así que la caja
      de cada uno baja lo que baje su punto más lejos: nunca se quita uno que se vea. Devuelve cuántos quedan. */
  recortar(camara) {
    if (!this.malla || !this.visible) return 0;
    camara.updateMatrixWorld(); _vista.setFromProjectionMatrix(_mat.multiplyMatrices(camara.projectionMatrix, camara.matrixWorldInverse));
    const k = this.material.defines && 'RC_PLANO' in this.material.defines ? 0 : MUNDO_CURVO * (1 - RC_CURVA.x), X = camara.position.x, Z = camara.position.z; let n = 0;
    for (const h of this.malla.children) {
      const [x0, y0, z0, x1, y1, z1] = h.userData.caja, dx = Math.max(Math.abs(X - x0), Math.abs(X - x1)), dz = Math.max(Math.abs(Z - z0), Math.abs(Z - z1));
      _caja.min.set(x0, y0 - k * (dx * dx + dz * dz), z0); _caja.max.set(x1, y1, z1);
      if (h.visible = _vista.intersectsBox(_caja)) n++;
    }
    return n;
  }
  /** La máscara de lo lejano (lejos.js): una textura con una celda de `celda` m por texel desde el origen; no se dibuja donde R o G. */
  usarMascara(textura, celda) { this.u.uMascara.value = textura; this.u.uCelda.value = textura ? celda : 0; }
  /** El mosaico del valle (lejos.js): la textura y su rectángulo en datos [x0, z0, ancho, alto] (m; z al norte, la fila de arriba es
      el norte). Sin textura, el relieve vuelve a sus colores. */
  usarMosaico(textura, rect) { this.u.uMosaico.value = textura || null; if (textura && rect) this.u.uMosaicoRect.value.set(rect[0], rect[1], rect[2], rect[3]); else this.u.uMosaicoRect.value.set(0, 0, 0, 0); }
  estado() { return { lista: !!this.malla, visible: this.visible, ...(this.malla ? this.malla.userData.valleLejano : {}) }; }
  soltar() { if (!this.malla) return; this.malla.removeFromParent(); for (const h of this.malla.children) h.geometry.dispose(); this.material.dispose(); this.malla = null; this._cargando = null; }
}
