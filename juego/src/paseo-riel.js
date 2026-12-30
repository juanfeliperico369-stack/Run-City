/* Run City · el paseo en Metro y en tranvía (2‑dic, «terminando de añadir otras cosas»): tomar el Metro o el tranvía es ir en el
   tren viendo el valle, como el paseo en cable (paseo-cable.js), y no un salto con la pantalla de carga.
   - El camino es el eje de la línea (rieles.json, como lo arma mundo.js), de la estación de salida a la de llegada, cada una
     proyectada a la línea, por la vía de su sentido: a 1,9 m del eje, a la izquierda de la marcha, como los trenes de trenes.js.
   - Arranca y frena con 2,5 m/s² y va a 30 m/s como mucho (algo más que el tren de verdad, para que el tramo dure lo de un viaje de
     juego). La vista va en la cabina: a 2,3 m sobre el tablero del viaducto (que va a 8,2 m del suelo) o a 2,5 m sobre la calle en
     el tranvía, con la entrada suave desde la cámara del juego. El mundo se carga alrededor del tren.
   - Si la pausa está abierta, el tren espera (paso con dt 0). «⏭ Bajarse en …» lo termina antes; al llegar o al bajarse, el juego
     pone al repartidor en la calle de la estación (alTerminar) y la vista se queda quieta hasta que esté.
   - Los trenes de trenes.js que pasen a menos de 30 m de la cabina no se dibujan (el tren del paseo no está entre ellos).
   - (16‑dic) También el paseo en bus: las líneas de mundo.buses (buses.json) van por la calle, por la derecha de la marcha (mano −1)
     y más despacio (su vmax), con la vista a 2,5 m.
   La misma interfaz que paseo-cable.js: principal.js usa el que esté activo. */
import { THREE } from './motor.js';

const LADO = 1.9, VMAX = 30, ACEL = 2.5, OJO_VIADUCTO = 8.2 + 2.3, OJO_CALLE = 2.5, MEZCLA = 1.2, ADELANTE = 40, ABAJO = 5, LEJOS = 150;

/* el largo acumulado de una línea (se guarda en ella) */
const acumDe = L => { if (!L._acum) { const a = [0]; for (let i = 1; i < L.pts.length; i++) a.push(a[i - 1] + Math.hypot(L.pts[i][0] - L.pts[i - 1][0], L.pts[i][1] - L.pts[i - 1][1])); L._acum = a; } return L._acum; };
/* el punto de la línea más cercano a p: su largo s desde el principio y la distancia d */
function proyectar(L, p) {
  const A = acumDe(L); let mejor = { s: 0, d: Infinity };
  for (let i = 1; i < L.pts.length; i++) {
    const a = L.pts[i - 1], b = L.pts[i], dx = b[0] - a[0], dz = b[1] - a[1], q = dx * dx + dz * dz;
    const t = q ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / q)) : 0, d = Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dz);
    if (d < mejor.d) mejor = { s: A[i - 1] + t * (A[i] - A[i - 1]), d };
  }
  return mejor;
}
/* el punto a s m del principio de la línea, corrido `lado` m a la izquierda de su sentido creciente, y su rumbo (desde el norte) */
export function enLinea(L, s, lado) {
  const A = acumDe(L), n = L.pts.length; s = Math.max(0, Math.min(A[n - 1], s));
  let lo = 0, hi = n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (A[m] <= s) lo = m; else hi = m; }
  const a = L.pts[lo], b = L.pts[hi], l = A[hi] - A[lo] || 1, t = (s - A[lo]) / l, dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l;
  return { x: a[0] + (b[0] - a[0]) * t - dz * lado, z: a[1] + (b[1] - a[1]) * t + dx * lado, rumbo: Math.atan2(dx, dz) };
}

export class PaseoRiel {
  constructor({ mundo, trenes = null }) {
    this.mundo = mundo; this.trenes = trenes; this.activo = false; this.llegando = false; this.trans = 0; this.q = null; this.alTerminar = null; this.alLlegar = null; this.enEstacion = false;
    this._ojo = new THREE.Vector3(); this._mira = new THREE.Vector3(); this._ojo0 = new THREE.Vector3(); this._mira0 = new THREE.Vector3(); this._v = new THREE.Vector3();
  }
  /* la línea que lleva de una estación a la otra (las dos a menos de 150 m de su eje) y dónde queda cada una en ella; null si no hay */
  plan(desde, hasta) {
    let mejor = null;
    for (const L of [...(this.mundo.rieles || []), ...(this.mundo.buses || [])]) {
      if (L.id !== desde.linea || L.id !== hasta.linea) continue;
      const a = proyectar(L, desde.posicion), b = proyectar(L, hasta.posicion);
      if (a.d > LEJOS || b.d > LEJOS) continue;
      if (!mejor || a.d + b.d < mejor.dd) mejor = { L, s0: a.s, s1: b.s, dd: a.d + b.d };
    }
    if (!mejor || Math.abs(mejor.s1 - mejor.s0) < 30) return null;
    return { ...mejor, desde, hasta, sentido: Math.sign(mejor.s1 - mejor.s0), largo: Math.abs(mejor.s1 - mejor.s0) };
  }
  iniciar(desde, hasta, cam) {
    if (this.activo && !this.enEstacion) return false;
    const P = this.plan(desde, hasta); if (!P) return false;
    this.P = P; this.activo = true; this.enEstacion = false; this.llegando = false; this.trans = 0; this.v = 0; this.recorrido = 0; this.suelo = null;
    this._ojo0.copy(cam.position); cam.getWorldDirection(this._v); this._mira0.copy(cam.position).addScaledVector(this._v, ADELANTE);
    this._ubicar(0);
    return true;
  }
  /* dónde va la cabina: el punto de la vía, el rumbo de la marcha y el suelo (si su sector no está cargado, el último que hubo) */
  _ubicar(dt) {
    const P = this.P, s = P.s0 + P.sentido * this.recorrido, q = enLinea(P.L, s, LADO * P.sentido * (P.L.mano || 1));
    if (P.sentido < 0) q.rumbo += Math.PI;
    const M = this.mundo; let g = null;
    if (M.datos.has(M.idSector(q.x, q.z))) {
      /* (29‑dic) en el viaducto, sobre el tablero como se dibuja, y nunca bajo el cerro; en la calle, sobre la calzada de verdad */
      const h = M.altura(q.x, q.z); g = P.L.elevada ? Math.max(M.sueloVia?.(P.L, q.x, q.z) ?? h, h + 2.5 - OJO_VIADUCTO) : Math.max(h, M.superficie?.(q.x, q.z, h + 4)?.h ?? h);
    }
    if (g != null) this.suelo = this.suelo == null ? g : this.suelo + (g - this.suelo) * Math.min(1, dt * 4 || 1);
    q.y = (this.suelo ?? 0) + (P.L.elevada ? OJO_VIADUCTO : OJO_CALLE); q.s = s;
    this.q = q;
    if (this.trenes) this.trenes.ocultar = { x: q.x, z: q.z };
  }
  paso(dt) {
    if (!this.activo || this.llegando || this.enEstacion) return;
    const P = this.P; this.trans = Math.min(1, this.trans + dt / MEZCLA);
    const falta = P.largo - this.recorrido, vFreno = Math.sqrt(2 * ACEL * Math.max(0, falta)) + 0.5;
    this.v = Math.min(P.L.vmax || VMAX, this.v + ACEL * dt, vFreno);
    this.recorrido = Math.min(P.largo, this.recorrido + this.v * dt);
    this._ubicar(dt);
    if (this.recorrido >= P.largo - 0.05) {
      /* (16‑dic) con alLlegar, el tren se queda en la estación mientras el juego pregunta (como el cable, paseo-cable.js) */
      if (this.alLlegar) { const f = this.alLlegar; this.alLlegar = null; this.enEstacion = true; f(P.hasta); return; }
      this.terminar();
    }
  }
  terminar() {
    if (!this.activo || this.llegando) return;
    this.llegando = true;
    const fin = this.alTerminar; Promise.resolve(fin ? fin(this.P.hasta) : null).catch(e => console.warn(e)).finally(() => this.cerrar());
  }
  bajarse() { if (!this.enEstacion) return; this.enEstacion = false; this.terminar(); }
  soltar() { this.enEstacion = false; this.cerrar(); }
  cerrar() { this.activo = false; this.llegando = false; this.enEstacion = false; this.alTerminar = null; this.alLlegar = null; this.accion = null; this.textoAccion = undefined; if (this.trenes) this.trenes.ocultar = null; }
  punto() { const q = this.q; return { x: q.x, y: q.y, z: q.z }; }
  camara(cam) {
    const q = this.q, P = this.P; if (!q) return;
    const m = enLinea(P.L, q.s + P.sentido * ADELANTE, LADO * P.sentido * (P.L.mano || 1)), k = this.trans * this.trans * (3 - 2 * this.trans);
    this._ojo.set(q.x, q.y, -q.z); this._mira.set(m.x, q.y - ABAJO, -m.z);
    cam.position.lerpVectors(this._ojo0, this._ojo, k); this._v.lerpVectors(this._mira0, this._mira, k); cam.lookAt(this._v);
  }
  estado() {
    if (!this.activo) return { activo: false };
    const P = this.P;
    return { activo: true, enEstacion: this.enEstacion, llegando: this.llegando, linea: P.L.id, desde: P.desde.nombre, hasta: P.hasta.nombre, avance: Math.min(1, this.recorrido / P.largo), x: this.q.x, z: this.q.z, y: this.q.y, alto: this.q.y - (this.suelo ?? 0), velocidad: this.v };
  }
}
