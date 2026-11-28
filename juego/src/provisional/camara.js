/* Run City · cámara PROVISIONAL de respaldo, con la interfaz de la cámara del motor (CamaraCenitalInteligente):
   solo se usa si la copia del motor no trae cámara. Sigue el § 5 del plan con lo mínimo: cenital inclinada (~50°),
   panorámica, sigue el rumbo con resorte (zona muerta y giro máximo; quieta no gira), espera 2,5 s después de tocarla,
   acerca y aleja entre «de lejos» y «casi tercera persona», y acorta el brazo si algo se interpone. */
import { THREE } from '../motor.js';

const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
const angDif = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };

export class CamaraProvisional {
  constructor(cam, { terreno = null, colisiones = [] } = {}) {
    Object.assign(this, { cam, terreno, colisiones, yaw: 0, zoom: 0.46, zoomObj: 0.46, pitchOffset: 0, pausaManualSeg: 0, autoSeguir: true });
    this.blanco = new THREE.Vector3(); this.ojo = new THREE.Vector3(); this.brazo = 1;
  }
  getMoveBasis() { return { adelante: new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)), derecha: new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw)) }; }
  orbitarManual(dYaw, dPitch = 0) { this.yaw += dYaw; this.pitchOffset = limitar(this.pitchOffset + dPitch, -0.25, 0.3); this.pausaManualSeg = 2.5; }
  ajustarZoom(d) { this.zoomObj = limitar(this.zoomObj + d, 0, 1); }
  actualizar(dt, o) {
    dt = Math.min(dt, 0.05);
    this.zoom += (this.zoomObj - this.zoom) * (1 - Math.exp(-dt * 7));
    this.pausaManualSeg = Math.max(0, this.pausaManualSeg - dt);
    if (this.autoSeguir && this.pausaManualSeg <= 0 && o.rapidez > 0.7) {
      const err = angDif(this.yaw, o.rumbo);
      if (Math.abs(err) > 0.17) this.yaw += limitar(err * (1 - Math.exp(-dt * 2.2)), -1.6 * dt, 1.6 * dt);
    }
    const u = this.zoom * this.zoom * (3 - 2 * this.zoom), pitch = limitar(1.2 - 0.6 * u + this.pitchOffset, 0.45, 1.35), dist = (44 - 34 * u) * (1 + limitar((o.rapidez - 5) / 14, 0, 1) * 0.2);
    const adel = limitar(o.rapidez * 0.4, 0, 4.5);
    const t = new THREE.Vector3(o.pos.x - Math.sin(o.rumbo) * adel, o.pos.y + 1.3, o.pos.z - Math.cos(o.rumbo) * adel);
    this.blanco.lerp(t, 1 - Math.exp(-dt * 9));
    const d = new THREE.Vector3(Math.sin(this.yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(this.yaw) * Math.cos(pitch));
    let b = 1;
    for (let i = 1; i <= 10; i++) { const p = this.blanco.clone().addScaledVector(d, dist * i / 10); if (this.terreno && p.y < this.terreno.getHeight(p.x, p.z) + 1.2) { b = Math.max(0.3, (i - 1) / 10); break; } }
    this.brazo += (b - this.brazo) * (1 - Math.exp(-dt * (b < this.brazo ? 18 : 4)));
    this.ojo.copy(this.blanco).addScaledVector(d, dist * this.brazo);
    this.cam.fov = 40 + 14 * u; this.cam.updateProjectionMatrix();
    this.cam.position.copy(this.ojo); this.cam.lookAt(this.blanco);
  }
}
