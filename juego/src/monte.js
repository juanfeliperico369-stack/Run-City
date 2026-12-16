/* Run City · el monte alrededor del jugador, fuera de los sectores del valle. Desde la 0.47 el monte se camina sobre el relieve de
   las teselas (mundo.sueloFuera), pero se veía liso. Aquí crece lo que tiene un cerro de Antioquia:
   - manchas de bosque (copas en tres formas y algún pino) y potreros con arbustos y árboles sueltos, según un ruido suave de 110 m;
   - en lo muy empinado, menos árboles y más piedra; en la cañada (lo más bajo de cerca), más bosque, como en los retiros;
   - en celdas de 16 m hasta 230 m: cada celda se siembra una vez con su semilla (siempre igual) y se guarda; al moverse solo se
     siembran las celdas nuevas, con un presupuesto de tiempo por cuadro, y en el borde todo crece de a poco: nada aparece de golpe;
   - nada cae dentro de un sector (allá manda el verde del valle), ni dentro de los edificios de lo lejano (lo urbano queda sin
     árboles), ni donde la tesela no ha llegado (esa celda se siembra después).
   Una InstancedMesh por modelo (6 llamadas de dibujo), con el material del decorado del mundo, el corte de la cámara incluido. En
   calidad baja, la mitad de lejos y de árboles. */
import { THREE } from './motor.js';
import { CIUDAD } from '../../comun/modelos/ciudad.js';
import { Malla } from '../../comun/modelos/malla.js';

const CELDA = 16, BORDE = 30;
const PALETA = ['#4c7a3e', '#5b4636', '#0e6378', '#e8e4c4', '#ffd36b'];
const ROCA = ['#8b8e8f', '#9a9488', '#7c8084'];

function hashCelda(i, j, s = 0) { let h = (i * 73856093) ^ (j * 19349663) ^ (s * 83492791); h = Math.imul(h ^ (h >>> 13), 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; }
function azarDe(semilla) { let a = semilla || 1; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
/* un ruido suave de 0 a 1 (valores en una rejilla, interpolados): dónde hay bosque y dónde potrero */
function ruido(x, z, escala, s) {
  const u = x / escala, v = z / escala, i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j, K = 4294967296;
  const a = hashCelda(i, j, s) / K, b = hashCelda(i + 1, j, s) / K, c = hashCelda(i, j + 1, s) / K, d = hashCelda(i + 1, j + 1, s) / K;
  const su = fu * fu * (3 - 2 * fu), sv = fv * fv * (3 - 2 * fv), ab = a + (b - a) * su, cd = c + (d - c) * su;
  return ab + (cd - ab) * sv;
}
/* la piedra: un icosaedro aplastado y torcido, en tres grises */
function piedra(k) { const m = new Malla(), r = azarDe(77 + k); m.ico(0, 0.35, 0, 0.9, ROCA[k % ROCA.length], 0, 0.55, r, 0.45); return m; }

export class Monte {
  constructor({ escena, mundo, calidad = 'media' }) {
    Object.assign(this, { escena, mundo });
    const baja = calidad === 'baja', alta = calidad === 'alta';
    this.radio = baja ? 150 : alta ? 260 : 230;
    this.celdas = new Map(); this.centro = null; this.pendientes = []; this.cuenta = { arboles: 0, arbustos: 0, piedras: 0, celdas: 0 };
    this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._e = new THREE.Euler(); this._p = new THREE.Vector3(); this._s = new THREE.Vector3();
    const mat = mundo.mat?.plano; this.activo = !!(mat && mundo.sueloFuera);
    if (!this.activo) return;
    const tope = (n) => Math.round(n * (baja ? 0.5 : alta ? 1.3 : 1));
    /* los modelos: [nombre, geometría, tope de instancias, ¿árbol?] */
    const geo = (malla) => malla.geometria({ paleta: PALETA });
    this.tipos = [
      ['copa0', geo(CIUDAD.copa(0)), tope(900), true], ['copa1', geo(CIUDAD.copa(1)), tope(500), true], ['copa2', geo(CIUDAD.copa(2)), tope(600), true],
      ['pino', geo(CIUDAD.pino()), tope(260), true], ['arbusto', geo(CIUDAD.arbusto(0)), tope(700), false], ['piedra', geo(piedra(0)), tope(360), false]
    ].map(([nombre, g, max, arbol]) => {
      const im = new THREE.InstancedMesh(g, mat, max); im.count = 0; im.frustumCulled = false; im.castShadow = alta && arbol; im.receiveShadow = true; im.name = 'monte-' + nombre;
      escena.add(im); return { nombre, im, max, arbol, n: 0 };
    });
    this.porNombre = Object.fromEntries(this.tipos.map(t => [t.nombre, t]));
  }
  /* lo que crece en una celda: null si la tesela todavía no está (se vuelve a intentar); [] si cae en un sector o no lleva nada */
  _celda(i, j) {
    const M = this.mundo, r = azarDe(hashCelda(i, j, 11)), out = [];
    const cx = (i + 0.5) * CELDA, cz = (j + 0.5) * CELDA;
    if (M.idSector(cx, cz)) return out;
    const h0 = M.sueloFuera(cx, cz); if (h0 == null) return null;
    const bosque = ruido(cx, cz, 110, 3) * 0.75 + ruido(cx, cz, 37, 5) * 0.25;
    for (let k = 0; k < 4; k++) {
      const x = (i + r()) * CELDA, z = (j + r()) * CELDA, u = r(), giro = r() * Math.PI * 2, tam = r(), tono = r();
      if (M.idSector(x, z)) continue;
      /* los edificios de lo lejano: dentro de uno no crece nada, y donde hay tres o más cerca (lo urbano) solo algún arbusto */
      const cj = M.cajasFuera ? M.cajasFuera(x, z) : { dentro: false, cerca: 0 }; if (cj == null) return null; if (cj.dentro) continue;
      if (cj.cerca >= 3) { if (u < 0.08) out.push(['arbusto', x, (M.sueloFuera(x, z) ?? 0) - 0.3, z, giro, 0.7 + tam * 0.4, tono]); continue; }
      const y = M.sueloFuera(x, z), yx = M.sueloFuera(x + 3, z), yz = M.sueloFuera(x, z + 3); if (y == null || yx == null || yz == null) return null;
      const pend = Math.hypot(yx - y, yz - y) / 3;
      /* la cañada: lo que queda más bajo que el promedio de su alrededor (a 25 m) lleva más bosque */
      const alrededor = [[25, 0], [-25, 0], [0, 25], [0, -25]].map(([dx, dz]) => M.sueloFuera(x + dx, z + dz)).filter(v => v != null);
      const canada = alrededor.length ? Math.max(0, Math.min(1, (alrededor.reduce((a, b) => a + b, 0) / alrededor.length - y) / 6)) : 0;
      const b = Math.min(1, bosque + canada * 0.35);
      let nombre = null, esc = 1;
      if (pend > 1.25) { if (u < 0.45) { nombre = 'piedra'; esc = 0.7 + tam * 1.4; } else if (u < 0.6) { nombre = 'arbusto'; esc = 0.7 + tam * 0.5; } }
      else if (b > 0.52) {
        const densa = pend > 0.8 ? 0.55 : 0.92;
        if (u < densa) { const q = r(); nombre = q < 0.44 ? 'copa0' : q < 0.66 ? 'copa2' : q < 0.88 ? 'copa1' : 'pino'; esc = 1.1 + tam * 0.9; }
        else if (u < densa + 0.06) { nombre = 'arbusto'; esc = 0.8 + tam * 0.6; }
      } else {
        if (u < 0.07) { nombre = r() < 0.7 ? 'copa0' : 'copa2'; esc = 1.0 + tam * 0.8; }
        else if (u < 0.3) { nombre = 'arbusto'; esc = 0.7 + tam * 0.7; }
        else if (u < 0.36) { nombre = 'piedra'; esc = 0.4 + tam * 0.7; }
      }
      if (nombre) out.push([nombre, x, y - (nombre === 'piedra' ? 0.25 * esc : 0.3), z, giro, esc, tono]);
    }
    return out;
  }
  /* dt: segundos; p: el jugador en el sector. presupuestoMs: lo que se puede gastar sembrando celdas nuevas en este cuadro */
  paso(dt, p, presupuestoMs = 1.5) {
    if (!this.activo) return;
    const ci = Math.floor(p.x / CELDA), cj = Math.floor(p.z / CELDA), n = Math.ceil(this.radio / CELDA);
    if (!this.centro || this.centro[0] !== ci || this.centro[1] !== cj || (this._reintentar -= dt) <= 0) {
      const movio = !this.centro || this.centro[0] !== ci || this.centro[1] !== cj;
      this.centro = [ci, cj]; this.pendientes = []; this._reintentar = 1.5;
      for (let dj = -n; dj <= n; dj++) for (let di = -n; di <= n; di++) { const d = Math.hypot(di, dj) * CELDA; if (d <= this.radio + CELDA && !this.celdas.has((ci + di) + ',' + (cj + dj))) this.pendientes.push([ci + di, cj + dj, d]); }
      this.pendientes.sort((a, b) => a[2] - b[2]);
      if (movio) this._sucio = true;
    }
    const t0 = performance.now();
    while (this.pendientes.length && performance.now() - t0 < presupuestoMs) {
      const [i, j] = this.pendientes.shift(), c = this._celda(i, j);
      if (c) { this.celdas.set(i + ',' + j, c); if (c.length) this._sucio = true; }
    }
    if (this.celdas.size > 1600) for (const k of this.celdas.keys()) { const [i, j] = k.split(',').map(Number); if (Math.hypot(i - ci, j - cj) * CELDA > this.radio * 1.8) this.celdas.delete(k); if (this.celdas.size < 1200) break; }
    /* lo que crece en el borde se arma de nuevo cada medio segundo, aunque no cambie de celda: así va creciendo de a poco */
    if ((this._tArmar = (this._tArmar || 0) - dt) <= 0) { this._tArmar = 0.5; this._sucio = true; }
    if (this._sucio) { this._armar(p); this._sucio = false; }
  }
  _armar(p) {
    for (const t of this.tipos) t.n = 0;
    const [ci, cj] = this.centro, n = Math.ceil(this.radio / CELDA), R = this.radio;
    for (let dj = -n; dj <= n; dj++) for (let di = -n; di <= n; di++) {
      const c = this.celdas.get((ci + di) + ',' + (cj + dj)); if (!c) continue;
      for (const [nombre, x, y, z, giro, esc] of c) {
        const t = this.porNombre[nombre]; if (t.n >= t.max) continue;
        const d = Math.hypot(x - p.x, z - p.z); if (d > R) continue;
        const k = esc * Math.min(1, (R - d) / BORDE);
        this._e.set(0, giro, 0); this._q.setFromEuler(this._e); this._m.compose(this._p.set(x, y, -z), this._q, this._s.set(k, k, k)); t.im.setMatrixAt(t.n++, this._m);
      }
    }
    let arboles = 0;
    for (const t of this.tipos) { t.im.count = t.n; t.im.instanceMatrix.needsUpdate = true; if (t.arbol) arboles += t.n; }
    Object.assign(this.cuenta, { arboles, arbustos: this.porNombre.arbusto.n, piedras: this.porNombre.piedra.n, celdas: this.celdas.size });
  }
  estado() { return { activo: this.activo, radio: this.radio, ...this.cuenta, pendientes: this.pendientes.length }; }
}
