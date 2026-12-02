/* Run City · los trenes del Transporte Público sobre el viaducto del valle (pedido del autor del 1‑dic: lo reconocible de Medellín
   y una ciudad con vida). Corren por los ejes elevados que dibuja mundo.js (las líneas A y B de rieles.json), en los dos sentidos
   (cada sentido por su vía, a 1,9 m del eje), con tres coches de 20 m: blancos, con su franja azul y las ventanas oscuras (los
   mismos trenes corren por las dos líneas).
   Paran unos segundos en las estaciones del índice. Van todos en UNA malla instanciada (una sola llamada de dibujo) y solo se
   mueven los que están a menos de 900 m del repartidor. Sin letras ni logos. */
import { THREE } from './motor.js';

const COCHE = 20, HUECO = 0.9, COCHES = 3, VEL = 14, PARADA = 12, ALTO = 8.2, RADIO = 900, POR_LINEA = 4;

/* la geometría de un coche (a lo largo de +z), con su franja y su fila de ventanas, en colores de vértice */
function geometriaCoche() {
  const partes = [];
  const caja = (w, h, d, x, y, z, color) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); const c = new THREE.Color(color), n = g.attributes.position.count, col = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(col, i * 3); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); partes.push(g); };
  caja(2.9, 3.3, COCHE, 0, 1.95, 0, '#eef1f3');          // la caja del coche
  caja(2.96, 0.55, COCHE - 0.4, 0, 1.25, 0, '#1c5c9c');  // la franja (la recolorea cada instancia)
  caja(2.98, 0.95, COCHE - 2.2, 0, 2.55, 0, '#24323d');  // la fila de ventanas
  caja(2.4, 0.35, COCHE - 1.5, 0, 3.75, 0, '#b9c0c6');   // el techo con sus equipos
  caja(2.6, 0.5, COCHE - 3, 0, 0.3, 0, '#3a3f44');        // los bogies
  const pos = [], col = [], nor = [];
  for (const g of partes) { const ng = g.index ? g.toNonIndexed() : g; pos.push(...ng.attributes.position.array); col.push(...ng.attributes.color.array); nor.push(...ng.attributes.normal.array); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return geo;
}

export class Trenes {
  constructor({ escena, mundo }) {
    this.mundo = mundo; this.trenes = []; this.t = 0; this.listo = false;
    this.malla = new THREE.InstancedMesh(geometriaCoche(), new THREE.MeshLambertMaterial({ vertexColors: true }), POR_LINEA * 2 * COCHES);
    this.malla.name = 'trenes'; this.malla.count = 0; this.malla.frustumCulled = false; this.malla.castShadow = true; escena.add(this.malla);
    this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._e = new THREE.Euler(); this._v = new THREE.Vector3(); this._s = new THREE.Vector3(1, 1, 1);
  }
  /* las líneas elevadas como polilíneas con su largo acumulado, y las paradas (las estaciones del índice proyectadas a la línea) */
  _preparar() {
    const L = (this.mundo.rieles || []).filter(l => l.elevada); if (!L.length) return false;
    const estaciones = this.mundo.indice?.estaciones || [];
    this.lineas = L.map(l => {
      const acum = [0]; for (let i = 1; i < l.pts.length; i++) acum.push(acum[i - 1] + Math.hypot(l.pts[i][0] - l.pts[i - 1][0], l.pts[i][1] - l.pts[i - 1][1]));
      const paradas = estaciones.filter(e => e.linea === l.id).map(e => { let mejor = null, d = 40; for (let i = 1; i < l.pts.length; i++) { const a = l.pts[i - 1], b = l.pts[i], dx = b[0] - a[0], dz = b[1] - a[1], q = dx * dx + dz * dz, t = q ? Math.max(0, Math.min(1, ((e.posicion[0] - a[0]) * dx + (e.posicion[1] - a[1]) * dz) / q)) : 0, k = Math.hypot(e.posicion[0] - a[0] - t * dx, e.posicion[1] - a[1] - t * dz); if (k < d) { d = k; mejor = acum[i - 1] + t * Math.sqrt(q); } } return mejor; }).filter(s => s !== null).sort((a, b) => a - b);
      return { id: l.id, pts: l.pts, acum, largo: acum[acum.length - 1], paradas };
    }).filter(l => l.largo > 200);
    /* un tren cada 1,8 km de línea (hasta cuatro), repartidos a lo largo y en los dos sentidos */
    for (const l of this.lineas) { const n = Math.max(1, Math.min(POR_LINEA, Math.round(l.largo / 1800))); for (let k = 0; k < n; k++) this.trenes.push({ l, s: l.largo * (k + 0.5) / n, sentido: k % 2 ? -1 : 1, espera: 0, ultima: null }); }
    return true;
  }
  /* el punto y el rumbo a una distancia s de la línea, corrido de lado hacia su vía */
  _en(l, s, lado) {
    s = Math.max(0, Math.min(l.largo, s)); let i = 1; while (i < l.acum.length - 1 && l.acum[i] < s) i++;
    const a = l.pts[i - 1], b = l.pts[i], L = l.acum[i] - l.acum[i - 1] || 1, t = (s - l.acum[i - 1]) / L, dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L;
    return { x: a[0] + (b[0] - a[0]) * t - dz * lado, z: a[1] + (b[1] - a[1]) * t + dx * lado, rumbo: Math.atan2(dx, dz) };
  }
  paso(dt, p) {
    if (!this.listo) { if (!this.mundo.rieles) return; this.listo = this._preparar(); if (!this.listo) { this.mundo.rieles = null; return; } }
    let n = 0;
    for (const T of this.trenes) {
      const l = T.l;
      if (T.espera > 0) T.espera -= dt;
      else {
        T.s += T.sentido * VEL * dt;
        if (T.s >= l.largo || T.s <= 0) { T.sentido *= -1; T.s = Math.max(0, Math.min(l.largo, T.s)); T.espera = PARADA; }   // la última estación del tramo: da la vuelta
        for (const q of l.paradas) if (q !== T.ultima && Math.abs(T.s - q) < VEL * dt * 1.5) { T.s = q; T.espera = PARADA; T.ultima = q; break; }
      }
      const c = this._en(l, T.s, 1.9 * T.sentido);
      if (Math.hypot(c.x - p.x, c.z - p.z) > RADIO) continue;
      /* el paseo en Metro (paseo-riel.js): un tren que pasa junto a la cabina del paseo no se dibuja (iría por dentro de la vista) */
      if (this.ocultar && Math.hypot(c.x - this.ocultar.x, c.z - this.ocultar.z) < 30 + COCHES * (COCHE + HUECO)) continue;
      for (let k = 0; k < COCHES; k++) {
        const sk = T.s - T.sentido * (k * (COCHE + HUECO)), q = this._en(l, sk, 1.9 * T.sentido);
        const y = this.mundo.altura(q.x, q.z); if (!y) continue;   // un sector sin cargar: ese coche no se dibuja
        /* la escena pone el norte en −z: un rumbo del sector (desde el norte, hacia el oriente) gira la malla π − rumbo */
        this._v.set(q.x, y + ALTO + 0.05, -q.z); this._e.set(0, Math.PI - (T.sentido > 0 ? q.rumbo : q.rumbo + Math.PI), 0); this._q.setFromEuler(this._e); this._m.compose(this._v, this._q, this._s);
        this.malla.setMatrixAt(n, this._m); n++;
      }
    }
    this.malla.count = n; this.malla.instanceMatrix.needsUpdate = true;
  }
  estado() { return { trenes: this.trenes.length, visibles: this.malla.count / COCHES, lineas: (this.lineas || []).map(l => l.id) }; }
}
