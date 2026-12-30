/* Run City · el espejo del agua (0.72.0): el reflejo planar del mar de Orbe y del embalse de Guatapé. El mundo se dibuja otra vez,
   pequeño, desde una cámara puesta debajo del agua en espejo de la de verdad, y el agua lo muestra movido por sus olas (mundo.js).
   Solo cuando hay agua de esa cota cerca del jugador, un cuadro sí y otro no, y nunca en la calidad baja ni en el teléfono que no da.
   Los ríos y las quebradas del valle bajan con la ladera y no tienen un solo plano: reflejan el cielo y sus nubes, sin este pase. */
import { THREE } from './motor.js';
import { AGUA } from './mundo.js';
const NIVEL = -0.05;
export class Espejo {
  constructor({ render, escena, mundo, calidad = 'media' }) {
    Object.assign(this, { render, escena, mundo }); this.activo = calidad !== 'baja' && render.capabilities.isWebGL2; this.k = 0; this.cerca = false; this._t = 0; this._n = 0; this.dibujos = 0;
    if (!this.activo) return;
    this.rt = new THREE.WebGLRenderTarget(calidad === 'alta' ? 384 : 256, calidad === 'alta' ? 512 : 384, { type: render.extensions.has('EXT_color_buffer_float') || render.extensions.has('EXT_color_buffer_half_float') ? THREE.HalfFloatType : THREE.UnsignedByteType });
    this.cam = new THREE.PerspectiveCamera(); this.M = new THREE.Matrix4(); AGUA.uEspejo.value = this.rt.texture; AGUA.uEspejoM.value = this.M;
    this._d = new THREE.Vector3(); this._a = new THREE.Vector3(); this._p = new THREE.Plane(); this._v = new THREE.Vector4(); this._q = new THREE.Vector4();
  }
  /* si hay agua de la cota del mar a la vista: se mira en anillos alrededor del jugador, dos veces por segundo */
  _agua(p) {
    const M = this.mundo; if (!M.agua || !M.nivelAgua) return false;
    const si = (x, z) => M.agua(x, z) && Math.abs(M.nivelAgua(x, z) - NIVEL) < 0.02;
    if (si(p.x, p.z)) return true;
    for (const r of [18, 45, 85, 140]) for (let i = 0; i < 8; i++) if (si(p.x + Math.cos(i * Math.PI / 4) * r, p.z + Math.sin(i * Math.PI / 4) * r)) return true;
    return false;
  }
  paso(dt, p, camara, { detalle = 1, cielo = null } = {}) {
    if (!this.activo) return;
    if ((this._t -= dt) <= 0) { this._t = 0.5; this.cerca = this._agua(p); }
    const va = this.cerca && detalle > 0 && camara.isPerspectiveCamera && camara.position.y > NIVEL + 0.4 && camara.position.y < 260;
    this.k += ((va ? 1 : 0) - this.k) * Math.min(1, dt * 2.5); if (!va && this.k < 0.01) this.k = 0;
    AGUA.uEspejoK.value = this.k;
    if (!va || (this._n++ & 1)) return;
    const c = this.cam, r = this.render, d = this._d, a = this._a;
    camara.getWorldDirection(d); a.set(0, 1, 0).applyQuaternion(camara.quaternion);
    c.position.set(camara.position.x, 2 * NIVEL - camara.position.y, camara.position.z);
    /* el espejo: la cámara reflejada en el plano del agua (la imagen sale volteada de lado y la matriz M lo tiene en cuenta) */
    c.up.set(a.x, -a.y, a.z); c.lookAt(c.position.x + d.x, c.position.y - d.y, c.position.z + d.z);
    c.near = camara.near; c.far = Math.min(camara.far, 900); c.fov = camara.fov; c.aspect = camara.aspect; c.zoom = camara.zoom; c.updateProjectionMatrix(); c.updateMatrixWorld(); c.matrixWorldInverse.copy(c.matrixWorld).invert();
    this.M.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    /* el plano cercano, inclinado hasta el agua (Lengyel): lo que está debajo no se cuela en el reflejo */
    this._p.set(a.set(0, 1, 0), -NIVEL).applyMatrix4(c.matrixWorldInverse);
    const P = c.projectionMatrix.elements, v = this._v.set(this._p.normal.x, this._p.normal.y, this._p.normal.z, this._p.constant), q = this._q;
    q.set((Math.sign(v.x) + P[8]) / P[0], (Math.sign(v.y) + P[9]) / P[5], -1, (1 + P[10]) / P[14]); v.multiplyScalar(2 / v.dot(q));
    P[2] = v.x; P[6] = v.y; P[10] = v.z + 1 - 0.003; P[14] = v.w; c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    const mar = this.mundo.mar, antes = r.getRenderTarget(), sombras = r.shadowMap.autoUpdate, vm = mar.visible, vc = cielo?.malla.visible;
    mar.visible = false; if (cielo) cielo.malla.visible = true; r.shadowMap.autoUpdate = false;
    try { r.setRenderTarget(this.rt); r.render(this.escena, c); this.dibujos = r.info.render.calls; }
    finally { r.setRenderTarget(antes); r.shadowMap.autoUpdate = sombras; mar.visible = vm; if (cielo) cielo.malla.visible = vc; }
  }
  estado() { return { activo: this.activo, cerca: this.cerca, k: +this.k.toFixed(2), dibujos: this.k > 0 ? this.dibujos : 0 }; }
}
