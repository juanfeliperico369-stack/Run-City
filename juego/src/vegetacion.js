/* Run City · el pasto y las flores en 3D alrededor del repartidor (pedido del autor del 29‑nov: «los terrenos más creíbles;
   las texturas con mejor detalle de yerbas y flores»). El suelo lleva el detalle plano (texturas.js); lo que tiene altura
   va en 3D (pedido del 25‑nov, P3: nada pintado en el suelo):
   - matas de pasto (cinco hojas, más oscuras abajo) y flores (tallo y cinco pétalos) que se mecen con el viento en el
     sombreador;
   - crecen solo donde hay pasto (mundo.sueloEn): ni en vías, andenes, edificios, agua, arena ni roca; en manchas, como el
     pasto de verdad, y más flores en los parques;
   - en celdas de 6 m alrededor del jugador (hasta 54 m): cada celda se calcula una vez (con semilla: siempre igual) y se
     guarda; al moverse solo se calculan las celdas nuevas, con un presupuesto de tiempo por cuadro; en el borde se encogen
     para que nada aparezca de golpe.
   Dos InstancedMesh (2 llamadas de dibujo). En calidad baja no se dibujan. */
import { THREE } from './motor.js';

const CELDA = 6, RADIO = 54;
const MONTE = { tipo: 'pasto', color: [0.34, 0.5, 0.27] };   /* el pasto del monte, fuera de los sectores */
const FLORES = [[1, 0.84, 0.25], [0.98, 0.97, 0.94], [0.9, 0.42, 0.62], [0.68, 0.52, 0.95], [1, 0.55, 0.22]];

function hashCelda(i, j) { let h = (i * 73856093) ^ (j * 19349663); h = Math.imul(h ^ (h >>> 13), 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; }
function azarDe(semilla) { let a = semilla || 1; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* una mata: cinco hojas que salen de la base, abiertas y un poco curvas; el color de la base es más oscuro */
function geometriaMata() {
  const pos = [], col = [], nor = [];
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * Math.PI * 2 + 0.3, h = 0.34 + (i % 3) * 0.09, ox = Math.cos(a) * 0.1, oz = Math.sin(a) * 0.1, px = -Math.sin(a) * 0.04, pz = Math.cos(a) * 0.04;
    for (const [v, c] of [[[px, 0, pz], [0.5, 0.56, 0.44]], [[-px, 0, -pz], [0.5, 0.56, 0.44]], [[ox * 1.7, h, oz * 1.7], [1.16, 1.2, 0.92]]]) { pos.push(...v); col.push(...c); nor.push(0, 1, 0); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return g;
}
/* una flor: el tallo verde y la corola de cinco pétalos (aPetalo = 1: toma el color de la flor) con su centro amarillo */
function geometriaFlor() {
  const pos = [], col = [], nor = [], pet = [];
  const v = (p, c, k, n = [0, 1, 0]) => { pos.push(...p); col.push(...c); pet.push(k); nor.push(...n); };
  const h = 0.32, verde = [0.28, 0.55, 0.24];
  v([-0.012, 0, 0], verde, 0, [0, 0, 1]); v([0.012, 0, 0], verde, 0, [0, 0, 1]); v([0, h, 0], verde, 0, [0, 0, 1]);
  for (let i = 0; i < 5; i++) {
    const a0 = i / 5 * Math.PI * 2, a1 = a0 + 0.9, R = 0.075;
    v([0, h, 0], [1, 1, 1], 1); v([Math.cos(a0) * R, h + 0.012, Math.sin(a0) * R], [1, 1, 1], 1); v([Math.cos(a1) * R, h + 0.012, Math.sin(a1) * R], [1, 1, 1], 1);
  }
  v([-0.022, h + 0.02, -0.012], [1, 0.82, 0.2], 0); v([0.022, h + 0.02, -0.012], [1, 0.82, 0.2], 0); v([0, h + 0.02, 0.024], [1, 0.82, 0.2], 0);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('aPetalo', new THREE.Float32BufferAttribute(pet, 1));
  return g;
}
/* el viento: la punta se mece más que la base (position.y), con una fase por lugar para que no se muevan todas igual */
function materialViento(T, petalos) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  m.onBeforeCompile = sh => {
    sh.uniforms.uT = T;
    let vs = 'uniform float uT;\n' + (petalos ? 'attribute float aPetalo;\n' : '') + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
\tvec3 base = vec3(instanceMatrix[3][0], 0.0, instanceMatrix[3][2]);
\tfloat fase = base.x * 0.31 + base.z * 0.23;
\ttransformed.x += sin(uT * 1.9 + fase) * 0.09 * position.y + sin(uT * 4.3 + fase * 2.0) * 0.02 * position.y;
\ttransformed.z += cos(uT * 1.5 + fase) * 0.06 * position.y;`);
    /* las flores: el color de la instancia solo pinta los pétalos (el tallo sigue verde y el centro amarillo) */
    if (petalos) vs = vs.replace('#include <color_vertex>', `#if defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
\tvColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
\tvColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
\tvColor.xyz *= mix( vec3( 1.0 ), instanceColor.xyz, aPetalo );
#endif`);
    sh.vertexShader = vs;
  };
  m.customProgramCacheKey = () => petalos ? 'flor-viento' : 'pasto-viento';
  return m;
}

export class Vegetacion {
  constructor({ escena, mundo, calidad = 'media' }) {
    Object.assign(this, { escena, mundo });
    this.activa = calidad !== 'baja';
    this.maxMatas = calidad === 'alta' ? 4200 : 2600; this.maxFlores = calidad === 'alta' ? 800 : 500;
    this.T = { value: 0 }; this.celdas = new Map(); this.centro = null; this.pendientes = []; this.cuenta = { matas: 0, flores: 0, celdas: 0 };
    this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._e = new THREE.Euler(); this._p = new THREE.Vector3(); this._s = new THREE.Vector3(); this._c = new THREE.Color();
    if (!this.activa) return;
    this.matas = new THREE.InstancedMesh(geometriaMata(), materialViento(this.T, false), this.maxMatas);
    this.flores = new THREE.InstancedMesh(geometriaFlor(), materialViento(this.T, true), this.maxFlores);
    for (const [im, n] of [[this.matas, this.maxMatas], [this.flores, this.maxFlores]]) {
      im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); im.count = 0; im.frustumCulled = false; im.receiveShadow = true; escena.add(im);
    }
    this.matas.name = 'pasto'; this.flores.name = 'flores';
  }
  /* lo que crece en una celda: matas en manchas (más donde el ruido de la celda lo dice) y flores (más en los parques) */
  _celda(i, j) {
    const r = azarDe(hashCelda(i, j)), M = this.mundo, out = { matas: [], flores: [] };
    const mancha = r(), nMatas = mancha < 0.2 ? 2 : mancha < 0.55 ? 7 : 14, enParque = this._parque((i + 0.5) * CELDA, (j + 0.5) * CELDA);
    const nFlores = enParque ? 4 : r() < 0.45 ? 1 : 0;
    for (let k = 0; k < nMatas + nFlores; k++) {
      const x = (i + r()) * CELDA, z = (j + r()) * CELDA, fuera = !M.enIsla(x, z) && M.sueloFuera ? M.sueloFuera(x, z) : null, s = fuera != null ? MONTE : M.sueloEn(x, z);
      if (s.tipo !== 'pasto') continue;
      const y = fuera != null ? fuera : M.superficie(x, z, 0).h, giro = r() * Math.PI * 2, esc = 0.75 + r() * 0.6;
      if (k < nMatas) out.matas.push([x, y, z, giro, esc, s.color, r()]);
      else out.flores.push([x, y, z, giro, 0.8 + r() * 0.5, FLORES[Math.floor(r() * FLORES.length)]]);
    }
    return out;
  }
  _parque(x, z) {
    const rev = this.mundo.revisionDatos ?? this.mundo.datos.size;   /* la revisión de los datos (2‑dic): los sectores lejanos ya se sueltan */
    if (!this._parques || this._nDatos !== rev) { this._nDatos = rev; this._parques = []; for (const s of this.mundo.datos.values()) for (const h of s.hitos) if (h.tipo === 'parque' && h.poligono) this._parques.push(h.poligono); }
    for (const pol of this._parques) { let d = false; for (let a = 0, b = pol.length - 1; a < pol.length; b = a++) if ((pol[a][1] > z) !== (pol[b][1] > z) && x < (pol[b][0] - pol[a][0]) * (z - pol[a][1]) / (pol[b][1] - pol[a][1]) + pol[a][0]) d = !d; if (d) return true; }
    return false;
  }
  /* dt: segundos; p: el jugador en el sector. presupuestoMs: lo que se puede gastar calculando celdas nuevas en este cuadro */
  paso(dt, p, presupuestoMs = 2) {
    if (!this.activa) return;
    this.T.value += Math.min(dt, 0.1);
    const ci = Math.floor(p.x / CELDA), cj = Math.floor(p.z / CELDA), n = Math.ceil(RADIO / CELDA);
    if (!this.centro || this.centro[0] !== ci || this.centro[1] !== cj) {
      this.centro = [ci, cj]; this.pendientes = [];
      for (let dj = -n; dj <= n; dj++) for (let di = -n; di <= n; di++) { const k = (ci + di) + ',' + (cj + dj); if (!this.celdas.has(k) && Math.hypot(di, dj) * CELDA <= RADIO + CELDA) this.pendientes.push([ci + di, cj + dj, Math.hypot(di, dj)]); }
      this.pendientes.sort((a, b) => a[2] - b[2]);
      this._sucio = true;
    }
    const t0 = performance.now();
    while (this.pendientes.length && performance.now() - t0 < presupuestoMs) { const [i, j] = this.pendientes.shift(); this.celdas.set(i + ',' + j, this._celda(i, j)); this._sucio = true; }
    if (this.celdas.size > 2500) for (const k of this.celdas.keys()) { const [i, j] = k.split(',').map(Number); if (Math.hypot(i - ci, j - cj) * CELDA > RADIO * 2) this.celdas.delete(k); if (this.celdas.size < 1800) break; }
    if (this._sucio) { this._armar(p); this._sucio = false; }
  }
  _armar(p) {
    let nm = 0, nf = 0;
    const [ci, cj] = this.centro, n = Math.ceil(RADIO / CELDA);
    for (let dj = -n; dj <= n; dj++) for (let di = -n; di <= n; di++) {
      const c = this.celdas.get((ci + di) + ',' + (cj + dj)); if (!c) continue;
      for (const [x, y, z, giro, esc, color, tono] of c.matas) {
        if (nm >= this.maxMatas) break;
        const d = Math.hypot(x - p.x, z - p.z); if (d > RADIO) continue;
        const k = esc * Math.min(1, (RADIO - d) / 10);   // en el borde se encogen: nada aparece de golpe
        this._e.set(0, giro, 0); this._q.setFromEuler(this._e); this._m.compose(this._p.set(x, y, -z), this._q, this._s.set(k, k, k)); this.matas.setMatrixAt(nm, this._m);
        this._c.setRGB(color[0] * (1.05 + tono * 0.25), color[1] * (1.12 + tono * 0.2), color[2] * (0.95 + tono * 0.2)); this.matas.setColorAt(nm, this._c); nm++;
      }
      for (const [x, y, z, giro, esc, color] of c.flores) {
        if (nf >= this.maxFlores) break;
        const d = Math.hypot(x - p.x, z - p.z); if (d > RADIO) continue;
        const k = esc * Math.min(1, (RADIO - d) / 10);
        this._e.set(0, giro, 0); this._q.setFromEuler(this._e); this._m.compose(this._p.set(x, y, -z), this._q, this._s.set(k, k, k)); this.flores.setMatrixAt(nf, this._m);
        this._c.setRGB(color[0], color[1], color[2]); this.flores.setColorAt(nf, this._c); nf++;
      }
    }
    this.matas.count = nm; this.flores.count = nf;
    for (const im of [this.matas, this.flores]) { im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; }
    Object.assign(this.cuenta, { matas: nm, flores: nf, celdas: this.celdas.size });
  }
  estado() { return { activa: this.activa, ...this.cuenta, pendientes: this.pendientes.length }; }
}
