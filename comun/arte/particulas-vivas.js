/* Run City · comun/arte/particulas-vivas.js — piscina unificada de partículas 3D (1 solo draw call con InstancedMesh).
   Soporta 6 familias físicas recicladas sin crear objetos en el bucle:
   - papel: confeti y hojas editoriales que planean, giran y rebotan en el suelo;
   - petalo: pétalos rosados/amarillos de guayacán cayendo en espiral con la brisa;
   - polvo: nubes suaves al frenar o saltar;
   - gota: salpicaduras poliédricas de peces del Río Mundo y llovizna;
   - luciernaga: destellos cálidos que orbitan los faroles encendidos de noche;
   - chispa: destellos rápidos de impulso o entrega limpia. */
import * as THREE from '../three.js';

const PALETAS = Object.freeze({
  papel: ['#FAF6EE', '#FFD166', '#E76F51', '#7FD4E6'],
  petalo: ['#F4A6C0', '#F4C95D', '#F8C6D6', '#FFE184'],
  polvo: ['#D9D2B0', '#C4BAA0', '#B5AA8E'],
  gota: ['#BCE6F5', '#FAF8F5', '#7AC2DC'],
  luciernaga: ['#FFE3A3', '#FFD166', '#FFF5C4'],
  chispa: ['#FFD166', '#E76F51', '#FAF6EE']
});

function crearAzar(semilla = 42) {
  let s = (semilla >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export class PiscinaParticulas {
  constructor({ capacidad = 260, semilla = 42, alturaSuelo = () => 0 } = {}) {
    this.capacidad = capacidad;
    this.alturaSuelo = alturaSuelo;
    this.azar = crearAzar(semilla);
    this.cursor = 0;
    this.vivas = 0;
    this.rebotesTotales = 0;
    this.t = 0;
    this.items = Array.from({ length: capacidad }, () => ({
      activa: false, tipo: 'papel',
      x: 0, y: -999, z: 0, vx: 0, vy: 0, vz: 0,
      rx: 0, ry: 0, rz: 0, vrx: 0, vry: 0,
      sx: 0.12, sy: 0.12, sz: 0.12,
      edad: 0, vida: 1, gravedad: 9.8, rebote: 0.45, fase: 0,
      anclaX: 0, anclaY: 0, anclaZ: 0
    }));
    const geo = new THREE.OctahedronGeometry(0.5, 0);
    const mat = new THREE.MeshLambertMaterial({ color: '#FFFFFF', flatShading: true });
    this.malla = new THREE.InstancedMesh(geo, mat, capacidad);
    this.malla.name = 'piscina-particulas-vivas';
    this.malla.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.malla.frustumCulled = false;
    this._dummy = new THREE.Object3D();
    this._color = new THREE.Color();
    for (let i = 0; i < capacidad; i++) {
      this._dummy.position.set(0, -999, 0);
      this._dummy.scale.set(0.0001, 0.0001, 0.0001);
      this._dummy.updateMatrix();
      this.malla.setMatrixAt(i, this._dummy.matrix);
      this.malla.setColorAt(i, this._color.set('#FFFFFF'));
    }
    this.malla.instanceMatrix.needsUpdate = true;
    if (this.malla.instanceColor) this.malla.instanceColor.needsUpdate = true;
  }

  emitir(tipo, x, y, z, cantidad = 6, { velocidad = 1 } = {}) {
    const colores = PALETAS[tipo] || PALETAS.papel;
    for (let k = 0; k < cantidad; k++) {
      const idx = this.cursor;
      this.cursor = (this.cursor + 1) % this.capacidad;
      const it = this.items[idx];
      const ang = this.azar() * Math.PI * 2;
      const rad = (0.4 + this.azar() * 1.4) * velocidad;
      it.activa = true;
      it.tipo = tipo;
      it.edad = 0;
      it.fase = this.azar() * Math.PI * 2;
      it.x = x + (this.azar() - 0.5) * 0.4;
      it.y = y + (this.azar() - 0.5) * 0.2;
      it.z = z + (this.azar() - 0.5) * 0.4;
      it.anclaX = x; it.anclaY = y; it.anclaZ = z;
      if (tipo === 'papel') {
        it.vx = Math.cos(ang) * rad * 1.8;
        it.vy = 2.6 + this.azar() * 2.8;
        it.vz = Math.sin(ang) * rad * 1.8;
        it.gravedad = 6.2; it.rebote = 0.48; it.vida = 2.2 + this.azar() * 1.1;
        it.sx = 0.22; it.sy = 0.03; it.sz = 0.16;
        it.vrx = 6 + this.azar() * 6; it.vry = 5 + this.azar() * 5;
      } else if (tipo === 'petalo') {
        it.vx = Math.cos(ang) * 0.5;
        it.vy = -0.35 - this.azar() * 0.35;
        it.vz = Math.sin(ang) * 0.5;
        it.gravedad = 0.25; it.rebote = 0.1; it.vida = 3.2 + this.azar() * 2.0;
        it.sx = 0.14; it.sy = 0.03; it.sz = 0.11;
        it.vrx = 2.5; it.vry = 3.2;
      } else if (tipo === 'polvo') {
        it.vx = Math.cos(ang) * rad * 0.9;
        it.vy = 0.7 + this.azar() * 0.9;
        it.vz = Math.sin(ang) * rad * 0.9;
        it.gravedad = 1.6; it.rebote = 0.0; it.vida = 0.65 + this.azar() * 0.4;
        it.sx = 0.22; it.sy = 0.22; it.sz = 0.22;
        it.vrx = 1.5; it.vry = 1.5;
      } else if (tipo === 'gota') {
        it.vx = Math.cos(ang) * rad * 1.5;
        it.vy = 2.2 + this.azar() * 2.0;
        it.vz = Math.sin(ang) * rad * 1.5;
        it.gravedad = 11.5; it.rebote = 0.18; it.vida = 0.75 + this.azar() * 0.35;
        it.sx = 0.10; it.sy = 0.16; it.sz = 0.10;
        it.vrx = 2.0; it.vry = 2.0;
      } else if (tipo === 'luciernaga') {
        it.vx = 0; it.vy = 0; it.vz = 0;
        it.gravedad = 0; it.rebote = 0; it.vida = 3.5 + this.azar() * 2.5;
        it.sx = 0.10; it.sy = 0.10; it.sz = 0.10;
        it.vrx = 0; it.vry = 2.0;
      } else {
        it.vx = Math.cos(ang) * rad * 2.2;
        it.vy = 1.8 + this.azar() * 1.8;
        it.vz = Math.sin(ang) * rad * 2.2;
        it.gravedad = 5.0; it.rebote = 0.3; it.vida = 0.55 + this.azar() * 0.3;
        it.sx = 0.11; it.sy = 0.11; it.sz = 0.11;
        it.vrx = 8; it.vry = 8;
      }
      const hex = colores[Math.floor(this.azar() * colores.length)];
      this.malla.setColorAt(idx, this._color.set(hex));
    }
    if (this.malla.instanceColor) this.malla.instanceColor.needsUpdate = true;
  }

  paso(dt, { vientoX = 0.45, vientoZ = 0.15 } = {}) {
    const d = Math.min(0.05, Math.max(0, dt));
    this.t += d;
    let vivas = 0;
    for (let i = 0; i < this.capacidad; i++) {
      const it = this.items[i];
      if (!it.activa) continue;
      it.edad += d;
      if (it.edad >= it.vida) {
        it.activa = false;
        this._dummy.position.set(0, -999, 0);
        this._dummy.scale.set(0.0001, 0.0001, 0.0001);
        this._dummy.updateMatrix();
        this.malla.setMatrixAt(i, this._dummy.matrix);
        continue;
      }
      vivas++;
      if (it.tipo === 'luciernaga') {
        const w = this.t * 1.6 + it.fase;
        it.x = it.anclaX + Math.cos(w) * 1.4;
        it.y = it.anclaY + Math.sin(w * 1.7) * 0.55;
        it.z = it.anclaZ + Math.sin(w * 1.1) * 1.4;
      } else {
        if (it.tipo === 'petalo') {
          it.vx = vientoX + Math.sin(this.t * 2.4 + it.fase) * 0.75;
          it.vz = vientoZ + Math.cos(this.t * 1.9 + it.fase) * 0.55;
        }
        it.vy -= it.gravedad * d;
        it.x += it.vx * d;
        it.y += it.vy * d;
        it.z += it.vz * d;
        const piso = this.alturaSuelo(it.x, it.z) + 0.04;
        if (it.y < piso) {
          it.y = piso;
          if (it.rebote > 0 && Math.abs(it.vy) > 0.35) {
            it.vy = Math.abs(it.vy) * it.rebote;
            it.vx *= 0.72;
            it.vz *= 0.72;
            this.rebotesTotales++;
          } else {
            it.vy = 0;
            it.vx *= 0.6;
            it.vz *= 0.6;
          }
        }
      }
      it.rx += it.vrx * d;
      it.ry += it.vry * d;
      const frac = 1 - it.edad / it.vida;
      const esc = it.tipo === 'polvo' ? (0.6 + (1 - frac) * 1.3) * frac : Math.min(1, frac * 3);
      this._dummy.position.set(it.x, it.y, it.z);
      this._dummy.rotation.set(it.rx, it.ry, it.rz);
      this._dummy.scale.set(it.sx * esc, it.sy * esc, it.sz * esc);
      this._dummy.updateMatrix();
      this.malla.setMatrixAt(i, this._dummy.matrix);
    }
    this.vivas = vivas;
    this.malla.instanceMatrix.needsUpdate = true;
  }

  estado() {
    return { vivas: this.vivas, capacidad: this.capacidad, rebotes: this.rebotesTotales };
  }

  liberar() {
    this.malla.geometry.dispose();
    this.malla.material.dispose();
  }
}
