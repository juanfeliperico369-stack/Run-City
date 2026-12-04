/* Run City · Compañero 3D que acompaña al repartidor en Orbe, el Valle y Guatapé:
   - m1 · Perro Bache (#c9935e): trota contento al lado, salta en cada paso y acompaña por calles y parques.
   - m2 · Gata Tinta (#2d313a): ágil, de paso suave y ojos dorados luminosos.
   - m3 · Loro Domingo (#2ca047): vuela a la altura del hombro en arco suave, incluso en bici o volando.
   Usa los modelos ya esculpidos en comun/modelos/ciudad.js (CIUDAD.mascota), 1 sola llamada de dibujo. */
import { THREE } from './motor.js';
import { CIUDAD } from '../../comun/modelos/ciudad.js';

const COLORES_MASCOTA = Object.freeze({ m1: '#c9935e', m2: '#2d313a', m3: '#2ca047' });

export class Companero {
  constructor({ escena, mundo, id = 'm0' } = {}) {
    this.escena = escena;
    this.mundo = mundo;
    this.raiz = new THREE.Group();
    this.raiz.name = 'companero';
    this.raiz.visible = false;
    this.escena?.add?.(this.raiz);
    this.malla = null;
    this.id = 'm0';
    this.x = 0; this.y = 0; this.z = 0; this.rumbo = 0;
    this.fase = 0; this.listo = false;
    this.set(id);
  }

  set(id = 'm0') {
    const nuevo = COLORES_MASCOTA[id] ? id : 'm0';
    if (nuevo === this.id && (nuevo === 'm0' || this.malla)) return this.id;
    this.id = nuevo;
    if (this.malla) {
      this.raiz.remove(this.malla);
      this.malla.geometry?.dispose?.();
      this.malla.material?.dispose?.();
      this.malla = null;
    }
    if (nuevo === 'm0') { this.raiz.visible = false; return this.id; }
    const geo = CIUDAD.mascota(nuevo, COLORES_MASCOTA[nuevo]).geometria();
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
    this.malla = new THREE.Mesh(geo, mat);
    this.malla.castShadow = false;
    this.malla.name = 'mascota:' + nuevo;
    this.raiz.add(this.malla);
    this.raiz.visible = true;
    this.listo = false;
    return this.id;
  }

  paso(dt, p, menosMovimiento = false) {
    if (this.id === 'm0' || !this.malla || !p) return;
    dt = Math.min(Math.max(dt || 0, 0), 0.1);
    const vuela = this.id === 'm3';
    const r = p.rumbo || 0;
    /* meta ligeramente atrás y a la derecha del repartidor (sin tapar la cámara ni estorbar al frente) */
    const atras = vuela ? 0.85 : 1.55, lado = vuela ? 1.05 : 0.95;
    const tx = p.x - Math.sin(r) * atras + Math.cos(r) * lado;
    const tz = p.z - Math.cos(r) * atras - Math.sin(r) * lado;
    if (!this.listo || Math.hypot(tx - this.x, tz - this.z) > 28) {
      this.x = tx; this.z = tz; this.rumbo = r; this.listo = true;
    } else {
      const k = Math.min(1, dt * (vuela ? 5.5 : 6.2));
      const nx = this.x + (tx - this.x) * k, nz = this.z + (tz - this.z) * k;
      const dx = nx - this.x, dz = nz - this.z;
      if (Math.hypot(dx, dz) > 0.015) this.rumbo = Math.atan2(dx, dz);
      this.x = nx; this.z = nz;
    }
    const mov = Math.min(1, (p.velocidad || 0) / 5);
    this.fase += dt * (vuela ? 5.5 : 4 + mov * 9);
    const suelo = this.mundo?.superficie ? this.mundo.superficie(this.x, this.z, 999).h : (p.y || 0);
    if (vuela) {
      const aleteo = menosMovimiento ? 0 : Math.sin(this.fase) * 0.18;
      this.y = Math.max(suelo + 1.5, (p.y || suelo) + 1.85) + aleteo;
      this.malla.rotation.z = menosMovimiento ? 0 : Math.cos(this.fase * 0.7) * 0.14;
    } else {
      const brinco = menosMovimiento ? 0 : Math.abs(Math.sin(this.fase)) * (0.04 + mov * 0.14);
      this.y = (p.lancha ? (p.y || suelo) + 0.35 : suelo) + brinco;
      this.malla.rotation.z = menosMovimiento ? 0 : Math.sin(this.fase) * mov * 0.08;
    }
    this.raiz.position.set(this.x, this.y, -this.z);
    /* CIUDAD.mascota mira hacia −z local; en escena el norte es −z */
    this.raiz.rotation.y = -this.rumbo;
  }

  estado() {
    return { id: this.id, activo: this.id !== 'm0' && !!this.malla, x: Math.round(this.x * 10) / 10, y: Math.round(this.y * 10) / 10, z: Math.round(this.z * 10) / 10 };
  }
}
