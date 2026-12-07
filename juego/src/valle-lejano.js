/* Run City · el valle de lejos (ronda del 6‑dic, noche). El autor pidió «poder lograr ver la ciudad desde diferentes
   perspectivas»: desde un cerro, desde el aire y el valle entero.
   - Lo que se ve: las montañas del Valle de Aburrá y la ciudad más allá de los sectores cargados, que llegan a unos 400 m.
   - La malla: lee mundo/valle/ciudad/silueta.json (lo escribe mundo/tuberia/valle/silueta.py) la primera vez que hace falta,
     y lo arma en UNA malla y UNA llamada de dibujo:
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
import { THREE } from './motor.js';

const HUNDIR = 9;
/* un poco de variación, siempre la misma (de 0 a 1), para que el tapete y los bloques no se vean de un solo color */
const azar = (a, b) => { let h = Math.imul(a | 0, 73856093) ^ Math.imul(b | 0, 19349663); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const MONTE = [new THREE.Color('#6f8f4f'), new THREE.Color('#4f7440'), new THREE.Color('#3f6236'), new THREE.Color('#5d6650')];   // bajo, medio, alto y cumbre
const SUELO = [null, new THREE.Color('#b0663f'), new THREE.Color('#c39878'), new THREE.Color('#d4cfc4'), new THREE.Color('#9aa0a2')];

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
  const colores = s.colores.map(x => new THREE.Color(x)), techo = new THREE.Color();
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

export class ValleLejano {
  constructor({ escena, base = '../mundo/valle/ciudad/' }) {
    this.escena = escena; this.base = base; this.malla = null; this._cargando = null; this.visible = false; this.datos = null;
    this.u = { uCentro: { value: new THREE.Vector2() }, uHueco: { value: 0 } };
  }
  /** Carga y arma la malla la primera vez (las demás, nada). Devuelve true si quedó lista. */
  async preparar() {
    if (this.malla) return true;
    if (!this._cargando) this._cargando = (async () => {
      try {
        const r = await fetch(this.base + 'silueta.json'); if (!r.ok) return false;
        const datos = await r.json(), g = geometriaValleLejano(datos), geo = new THREE.BufferGeometry(); this.datos = datos;
        geo.setAttribute('position', new THREE.Float32BufferAttribute(g.pos, 3));
        geo.setAttribute('color', new THREE.Float32BufferAttribute(g.col, 3));
        geo.setIndex(g.idx); geo.computeVertexNormals(); geo.computeBoundingSphere();
        const mat = new THREE.MeshLambertMaterial({ vertexColors: true }); mat.defines = { RC_PLANO: '' };   /* siempre sin la curva del mundo (motor.js): solo se ve en las perspectivas */
        /* el hueco: lo que queda a menos de uHueco m (en planta) de uCentro no se dibuja: ahí ya están los sectores */
        mat.onBeforeCompile = sh => {
          Object.assign(sh.uniforms, this.u);
          sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vPlanta;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPlanta = (modelMatrix * vec4(transformed, 1.0)).xz;');
          sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vPlanta; uniform vec2 uCentro; uniform float uHueco;').replace('void main() {', 'void main() {\n\tif (uHueco > 0.0 && distance(vPlanta, uCentro) < uHueco) discard;');
        };
        const m = new THREE.Mesh(geo, mat); m.name = 'valle-lejano'; m.castShadow = m.receiveShadow = false; m.matrixAutoUpdate = false; m.updateMatrix();
        m.frustumCulled = false; m.visible = this.visible; m.userData.valleLejano = { vertices: g.vertices, bloques: g.bloques };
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
  estado() { return { lista: !!this.malla, visible: this.visible, ...(this.malla ? this.malla.userData.valleLejano : {}) }; }
  soltar() { if (!this.malla) return; this.malla.removeFromParent(); this.malla.geometry.dispose(); this.malla.material.dispose(); this.malla = null; this._cargando = null; }
}
