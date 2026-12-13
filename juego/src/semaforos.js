/* Run City · las luces de los semáforos (A‑4 y A‑6 de la F7, Claude B, 6‑dic‑2026).
   Los semáforos de las esquinas eran la caja sin luces, aunque los carros sí respetaban su ciclo (trafico-principal.js). Ahora
   cada uno enciende la fase de su cruce con el reloj de los carros (faseEje: una sola regla para los dos). Desde el 13‑dic, la del eje
   de su vía: los de la avenida y los de la calle que la cruza se turnan el verde, con un rojo total entre los dos:
   - el orden de siempre: el rojo arriba, el ámbar en medio y el verde abajo;
   - y la forma, para quien no distingue bien los colores: el rojo es un cuadrado, el ámbar un rombo y el verde un círculo;
   - el verde es verde azulado, como el de los semáforos de verdad, que así se separa mejor del rojo.
   Sin destellos (A‑6): cada fase dura segundos y nada titila; al armar las luces de una zona nueva, nacen ya con su fase.
   Son tres mallas instanciadas para todos los semáforos cercanos (tres llamadas de dibujo), y los colores se tocan solo
   cuando una fase cambia. Se ven hasta donde se ve el decorado (mundo.decoradoHasta), que es donde están las cajas. */
import { THREE } from './motor.js';
import { faseEje } from './trafico-principal.js';

/* en el modelo del semáforo (comun/modelos/ciudad.js) las luces miran hacia +z, a 0,135 m del eje del poste */
export const LAMPARAS = Object.freeze([
  Object.freeze({ fase: 'rojo', y: 3.55, color: '#ff3b30', forma: 'cuadrado' }),
  Object.freeze({ fase: 'ambar', y: 3.25, color: '#ffb000', forma: 'rombo' }),
  Object.freeze({ fase: 'verde', y: 2.95, color: '#12d39b', forma: 'circulo' }),
]);
export const APAGADA = '#2a2f35', FRENTE = 0.137, ALCANCE = 220;

function forma(nombre) {
  if (nombre === 'cuadrado') return new THREE.BoxGeometry(0.2, 0.2, 0.02);
  if (nombre === 'rombo') return new THREE.BoxGeometry(0.16, 0.16, 0.02).rotateZ(Math.PI / 4);
  return new THREE.CylinderGeometry(0.1, 0.1, 0.02, 16).rotateX(Math.PI / 2);
}

export class LucesSemaforo {
  constructor(escena, mundo, { tope = 400 } = {}) {
    this.mundo = mundo; this.tope = tope; this.reloj = 0; this.revision = -1; this.centro = null; this.lista = []; this.fases = []; this._t = 0;
    this.mallas = LAMPARAS.map(L => {
      const m = new THREE.InstancedMesh(forma(L.forma), new THREE.MeshBasicMaterial({ color: 0xffffff }), tope);
      m.name = 'semaforos-' + L.fase; m.count = 0; m.frustumCulled = false;
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      escena.add(m); return m;
    });
    this._m = new THREE.Matrix4(); this._r = new THREE.Matrix4(); this._l = new THREE.Matrix4();
    this.encendida = LAMPARAS.map(L => new THREE.Color(L.color)); this.apagada = new THREE.Color(APAGADA);
  }
  /* los semáforos cercanos al jugador, los más cercanos primero (hasta el tope) */
  _elegir(x, zs) {
    const radio = Math.min(this.mundo.decoradoHasta || 160, ALCANCE), out = [];
    for (const f of this.mundo.lucesSemaforo.values()) { const d = Math.hypot(f[0] - x, f[2] - zs); if (d < radio) out.push([d, f]); }
    out.sort((a, b) => a[0] - b[0]);
    return out.slice(0, this.tope).map(o => o[1]);
  }
  /* cada luz, donde poner() de mundo.js puso su caja: T(x, suelo, −z) · giro en y · T(0, altura de la luz, frente) */
  _armar() {
    for (const [k, L] of LAMPARAS.entries()) {
      const m = this.mallas[k];
      this.lista.forEach((f, i) => {
        this._m.makeTranslation(f[0], f[1], -f[2]).multiply(this._r.makeRotationY(f[3])).multiply(this._l.makeTranslation(0, L.y, FRENTE));
        m.setMatrixAt(i, this._m);
      });
      m.count = this.lista.length; m.instanceMatrix.needsUpdate = true;
    }
    this.fases = new Array(this.lista.length).fill(null); this._t = 0;   // nacen con su fase: sin un cuadro en blanco
  }
  /* dt: segundos; t: el reloj de los carros (trafico.t), o null si el tráfico está apagado; p: el jugador {x, z} */
  actualizar(dt, t, p) {
    this.reloj += dt;
    const M = this.mundo; if (!M.lucesSemaforo || !p) return;
    if (M.revisionSemaforos !== this.revision || !this.centro || Math.hypot(p.x - this.centro[0], p.z - this.centro[1]) > 20) {
      this.revision = M.revisionSemaforos; this.centro = [p.x, p.z]; this.lista = this._elegir(p.x, p.z); this._armar();
    }
    if ((this._t -= dt) > 0) return; this._t = 0.1;   // las fases cambian cada pocos segundos: diez miradas por segundo sobran
    const reloj = Number.isFinite(t) ? t : this.reloj; let cambio = false;
    for (let i = 0; i < this.lista.length; i++) {
      const fase = faseEje(reloj, this.lista[i][5], this.lista[i][6] || 0);   // la fase del eje de su vía (13‑dic): la avenida y la calle se turnan
      if (this.fases[i] === fase) continue;
      this.fases[i] = fase; cambio = true;
      for (const [k, L] of LAMPARAS.entries()) this.mallas[k].setColorAt(i, L.fase === fase ? this.encendida[k] : this.apagada);
    }
    if (cambio) for (const m of this.mallas) if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }
  estado() {
    const fases = {}; for (const f of this.fases) if (f) fases[f] = (fases[f] || 0) + 1;
    return { semaforos: this.lista.length, fases };
  }
}
