/* Run City · Compañero 3D que acompaña al repartidor en Orbe, el Valle y Guatapé:
   - Base (páginas / estrellas): m1 · Perro Bache, m2 · Gata Tinta, m3 · Loro Domingo.
   - Prestigio de Orbe (prestigio-y-rival-orbe.json):
     · mascota_perrito · Canelo de la Plaza (pañoleta coral, trote firme)
     · mascota_gatico  · Michi de Azotea (naranja y crema, collar petróleo)
     · mascota_paloma  · Mensajera del Km 0 (planea en círculo sobre el hombro y baja suave al frenar)
     · mascota_mariposa · Mariposa de la Sabana (aletea siguiendo tu estela incluso en saltos)
   Usa los modelos esculpidos en comun/modelos/ciudad.js (CIUDAD.mascota), 1 sola llamada de dibujo. */
import { THREE } from './motor.js';
import { CIUDAD } from '../../comun/modelos/ciudad.js';
import { COMPANEROS } from '../../comun/modelos/vestuario-temporadas.js';
import { Malla } from '../../comun/modelos/malla.js';

const PERFIL_MASCOTA = {
  m1:               { color: '#c9935e', acento: '#c0191c', modo: 'tierra' },
  m2:               { color: '#2d313a', acento: '#ffd23a', modo: 'tierra' },
  m3:               { color: '#2ca047', acento: '#ffc23a', modo: 'vuela' },
  mascota_perrito:  { color: '#c88d55', acento: '#e76f51', modo: 'tierra' },
  mascota_gatico:   { color: '#d68646', acento: '#0e6378', modo: 'tierra' },
  mascota_paloma:   { color: '#ece8df', acento: '#6f767d', modo: 'paloma' },
  mascota_mariposa: { color: '#ffd166', acento: '#f4a261', modo: 'mariposa' }
};
/* 25‑dic: los compañeros de las temporadas llegan del catálogo (contenido/run-city/vestuario-temporadas.json) */
export function sumarCompaneros(items) { for (const it of items) if (it.cat === 'mascota') PERFIL_MASCOTA[it.id] = { color: it.color, acento: it.acento, modo: it.modo === 'flota' ? 'vuela' : it.modo, modelo: it.modelo }; }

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
    const nuevo = PERFIL_MASCOTA[id] ? id : 'm0';
    if (nuevo === this.id && (nuevo === 'm0' || this.malla)) return this.id;
    this.id = nuevo;
    if (this.malla) {
      this.raiz.remove(this.malla);
      this.malla.geometry?.dispose?.();
      this.malla.material?.dispose?.();
      this.malla = null;
    }
    if (nuevo === 'm0') { this.raiz.visible = false; return this.id; }
    const pf = PERFIL_MASCOTA[nuevo];
    const propia = COMPANEROS[pf.modelo], m = propia ? new Malla() : null; if (propia) propia(m, pf.color, pf.acento);
    const geo = (m || CIUDAD.mascota(pf.modelo || nuevo, pf.color, pf.acento)).geometria();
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
    const pf = PERFIL_MASCOTA[this.id] || PERFIL_MASCOTA.m1;
    const modo = pf.modo;
    const aereo = modo !== 'tierra';
    const r = p.rumbo || 0;
    const mov = Math.min(1, (p.velocidad || 0) / 5);
    this.fase += dt * (modo === 'mariposa' ? 8.2 : aereo ? 5.5 : 4 + mov * 9);
    /* meta ligeramente atrás y al lado del repartidor (sin tapar la cámara ni estorbar al frente) */
    let atras = aereo ? 0.85 : 1.55, lado = aereo ? 1.05 : 0.95;
    if (modo === 'paloma' && !menosMovimiento && mov < 0.25) {
      atras = Math.cos(this.fase * 0.45) * 1.15;
      lado = Math.sin(this.fase * 0.45) * 1.15;
    } else if (modo === 'mariposa') {
      atras = 1.15 + (menosMovimiento ? 0 : Math.sin(this.fase * 0.5) * 0.3);
      lado = menosMovimiento ? 0.85 : Math.sin(this.fase * 0.65) * 0.95;
    }
    const tx = p.x - Math.sin(r) * atras + Math.cos(r) * lado;
    const tz = p.z - Math.cos(r) * atras - Math.sin(r) * lado;
    if (!this.listo || Math.hypot(tx - this.x, tz - this.z) > 28) {
      this.x = tx; this.z = tz; this.rumbo = r; this.listo = true;
    } else {
      const k = Math.min(1, dt * (modo === 'mariposa' ? 7.2 : aereo ? 5.5 : 6.2));
      const nx = this.x + (tx - this.x) * k, nz = this.z + (tz - this.z) * k;
      const dx = nx - this.x, dz = nz - this.z;
      if (Math.hypot(dx, dz) > 0.015) this.rumbo = Math.atan2(dx, dz);
      this.x = nx; this.z = nz;
    }
    const suelo = this.mundo?.superficie ? this.mundo.superficie(this.x, this.z, 999).h : (p.y || 0);
    if (modo === 'mariposa') {
      const aleteo = menosMovimiento ? 0 : Math.sin(this.fase) * 0.22;
      this.y = (p.y || suelo) + 1.55 + aleteo;
      this.malla.rotation.z = menosMovimiento ? 0 : Math.sin(this.fase * 1.4) * 0.22;
      this.malla.scale.x = menosMovimiento ? 1 : 0.82 + Math.abs(Math.sin(this.fase * 1.6)) * 0.3;
    } else if (aereo) {
      const aleteo = menosMovimiento ? 0 : Math.sin(this.fase) * 0.18;
      const extraAlto = modo === 'paloma' && mov < 0.2 ? 1.55 : 1.85;
      this.y = Math.max(suelo + 1.35, (p.y || suelo) + extraAlto) + aleteo;
      this.malla.rotation.z = menosMovimiento ? 0 : Math.cos(this.fase * 0.7) * 0.14;
      this.malla.scale.x = 1;
    } else {
      const brinco = menosMovimiento ? 0 : Math.abs(Math.sin(this.fase)) * (0.04 + mov * 0.14);
      this.y = (p.lancha ? (p.y || suelo) + 0.35 : suelo) + brinco;
      this.malla.rotation.z = menosMovimiento ? 0 : Math.sin(this.fase) * mov * 0.08;
      this.malla.scale.x = 1;
    }
    this.raiz.position.set(this.x, this.y, -this.z);
    /* CIUDAD.mascota mira hacia −z local; en escena el norte es −z */
    this.raiz.rotation.y = -this.rumbo;
  }

  estado() {
    return { id: this.id, activo: this.id !== 'm0' && !!this.malla, modo: PERFIL_MASCOTA[this.id]?.modo || 'ninguno', x: Math.round(this.x * 10) / 10, y: Math.round(this.y * 10) / 10, z: Math.round(this.z * 10) / 10 };
  }
}
