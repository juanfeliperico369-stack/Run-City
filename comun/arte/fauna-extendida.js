/* Run City · comun/arte/fauna-extendida.js — microfauna tropical y fauna silvestre avanzada para Orbe, el Valle y Guatapé:
   mariposas (Morpho azul, amarilla, monarca), colibríes esmeralda frente a flores, iguanas soleándose que se deslizan al acercarte,
   patos nadando sobre el Río Mundo / represa y bandadas de loros verdes en formación V. */
import * as THREE from '../three.js';

function crearAzar(semilla = 515) {
  let s = (semilla >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function mallaMariposa(color = '#4EA8DE') {
  const g = new THREE.Group();
  const matAla = new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide, flatShading: true });
  const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.16), new THREE.MeshLambertMaterial({ color: '#232B36' }));
  g.add(cuerpo);
  const alaI = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.02, 0.18), matAla);
  alaI.position.set(-0.11, 0, 0); g.add(alaI);
  const alaD = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.02, 0.18), matAla);
  alaD.position.set(0.11, 0, 0); g.add(alaD);
  g.userData = { alaI, alaD };
  return g;
}

function mallaColibri() {
  const g = new THREE.Group();
  const mat = new THREE.MeshLambertMaterial({ color: '#1F9E78', flatShading: true });
  const cuerpo = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), mat);
  cuerpo.scale.set(0.7, 0.7, 1.6); g.add(cuerpo);
  const pico = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.18, 4), new THREE.MeshLambertMaterial({ color: '#232B36' }));
  pico.rotation.x = Math.PI * 0.5; pico.position.set(0, 0.01, 0.22); g.add(pico);
  const alaI = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.02, 0.09), new THREE.MeshLambertMaterial({ color: '#7AE5C3' }));
  alaI.position.set(-0.15, 0.02, 0); g.add(alaI);
  const alaD = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.02, 0.09), new THREE.MeshLambertMaterial({ color: '#7AE5C3' }));
  alaD.position.set(0.15, 0.02, 0); g.add(alaD);
  g.userData = { alaI, alaD };
  return g;
}

function mallaIguana() {
  const g = new THREE.Group();
  const mat = new THREE.MeshLambertMaterial({ color: '#5D9E4A', flatShading: true });
  const matCresta = new THREE.MeshLambertMaterial({ color: '#A3C962', flatShading: true });
  const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.62), mat);
  cuerpo.position.y = 0.12; cuerpo.castShadow = true; g.add(cuerpo);
  const cresta = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.10, 0.50), matCresta);
  cresta.position.set(0, 0.22, -0.02); g.add(cresta);
  const cabeza = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.22), mat);
  cabeza.position.set(0, 0.17, 0.38); g.add(cabeza);
  const cola = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.75, 4), mat);
  cola.rotation.x = -Math.PI * 0.5; cola.position.set(0, 0.10, -0.66); g.add(cola);
  g.userData = { cabeza };
  return g;
}

function mallaPato() {
  const g = new THREE.Group();
  const cuerpo = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), new THREE.MeshLambertMaterial({ color: '#FAF6EE', flatShading: true }));
  cuerpo.scale.set(0.85, 0.65, 1.35); cuerpo.position.y = 0.14; cuerpo.castShadow = true; g.add(cuerpo);
  const cabeza = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), new THREE.MeshLambertMaterial({ color: '#2D6A4F' }));
  cabeza.position.set(0, 0.32, 0.22); g.add(cabeza);
  const pico = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.05, 0.16), new THREE.MeshLambertMaterial({ color: '#F4A261' }));
  pico.position.set(0, 0.30, 0.35); g.add(pico);
  return g;
}

function mallaLoro() {
  const g = new THREE.Group();
  const mat = new THREE.MeshLambertMaterial({ color: '#38A14B', flatShading: true });
  const cuerpo = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), mat);
  cuerpo.scale.set(0.7, 0.7, 1.5); g.add(cuerpo);
  const alaI = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.04, 0.18), new THREE.MeshLambertMaterial({ color: '#FFD166' }));
  alaI.position.set(-0.24, 0.02, 0); g.add(alaI);
  const alaD = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.04, 0.18), new THREE.MeshLambertMaterial({ color: '#FFD166' }));
  alaD.position.set(0.24, 0.02, 0); g.add(alaD);
  g.userData = { alaI, alaD };
  return g;
}

export class FaunaExtendida {
  constructor({ semilla = 515, alturaSuelo = () => 0 } = {}) {
    this.azar = crearAzar(semilla);
    this.alturaSuelo = alturaSuelo;
    this.raiz = new THREE.Group();
    this.raiz.name = 'fauna-extendida';
    this.criaturas = [];
    this.eventos = { huidasIguana: 0, cambiosFlor: 0 };
    this.t = 0;
  }

  agregarMariposa({ x, z, color = '#4EA8DE', radio = 2.6 }) {
    const malla = mallaMariposa(color);
    this.raiz.add(malla);
    const c = { tipo: 'mariposa', centroX: x, centroZ: z, x, y: this.alturaSuelo(x, z) + 0.9, z, radio, fase: this.azar() * 6.28, malla };
    this.criaturas.push(c);
    return c;
  }

  agregarColibri({ flores = [[0, 0], [3, 1]] }) {
    const malla = mallaColibri();
    this.raiz.add(malla);
    const f0 = flores[0];
    const c = { tipo: 'colibri', flores, indice: 0, x: f0[0], y: this.alturaSuelo(f0[0], f0[1]) + 1.2, z: f0[1], espera: 1.5, fase: this.azar() * 6, malla };
    this.criaturas.push(c);
    return c;
  }

  agregarIguana({ x, z, refugioX = x - 3.5, refugioZ = z - 2.0 }) {
    const malla = mallaIguana();
    const y = this.alturaSuelo(x, z);
    malla.position.set(x, y, z);
    this.raiz.add(malla);
    const c = { tipo: 'iguana', casaX: x, casaZ: z, refugioX, refugioZ, x, y, z, estado: 'solea', rumbo: 0, malla };
    this.criaturas.push(c);
    return c;
  }

  agregarPato({ centroX, centroZ, radio = 3.2, nivelAgua = -0.08 }) {
    const malla = mallaPato();
    this.raiz.add(malla);
    const c = { tipo: 'pato', centroX, centroZ, radio, nivelAgua, ang: this.azar() * 6.28, x: centroX + radio, y: nivelAgua, z: centroZ, malla };
    this.criaturas.push(c);
    return c;
  }

  agregarBandadaLoros({ centroX = 0, centroZ = 0, altura = 14, radio = 22, cantidad = 3 } = {}) {
    const lider = { tipo: 'bandada_loros', centroX, centroZ, altura, radio, ang: this.azar() * 6.28, aves: [] };
    for (let i = 0; i < cantidad; i++) {
      const m = mallaLoro();
      this.raiz.add(m);
      lider.aves.push({ malla: m, desfaseX: (i === 0 ? 0 : i % 2 === 1 ? -1.4 : 1.4), desfaseZ: -Math.ceil(i / 2) * 1.4 });
    }
    this.criaturas.push(lider);
    return lider;
  }

  paso(dt, jugador = { x: 999, z: 999 }) {
    const d = Math.min(0.05, Math.max(0, dt));
    this.t += d;

    for (const c of this.criaturas) {
      if (c.tipo === 'mariposa') {
        const w = this.t * 1.35 + c.fase;
        c.x = c.centroX + Math.cos(w) * c.radio;
        c.z = c.centroZ + Math.sin(w * 1.6) * (c.radio * 0.65);
        c.y = this.alturaSuelo(c.x, c.z) + 0.95 + Math.sin(w * 3.2) * 0.35;
        c.malla.position.set(c.x, c.y, c.z);
        c.malla.rotation.y = Math.atan2(-Math.sin(w) * c.radio, Math.cos(w * 1.6) * c.radio);
        const bat = Math.sin(this.t * 18 + c.fase) * 0.9;
        c.malla.userData.alaI.rotation.z = bat;
        c.malla.userData.alaD.rotation.z = -bat;
      } else if (c.tipo === 'colibri') {
        const meta = c.flores[c.indice];
        const dx = meta[0] - c.x, dz = meta[1] - c.z, dist = Math.hypot(dx, dz);
        if (dist < 0.25) {
          c.espera -= d;
          c.y = this.alturaSuelo(c.x, c.z) + 1.15 + Math.sin(this.t * 9 + c.fase) * 0.08;
          if (c.espera <= 0) {
            c.indice = (c.indice + 1) % c.flores.length;
            c.espera = 1.6;
            this.eventos.cambiosFlor++;
          }
        } else {
          const paso = Math.min(dist, 5.2 * d);
          c.x += (dx / dist) * paso;
          c.z += (dz / dist) * paso;
          c.y = this.alturaSuelo(c.x, c.z) + 1.35;
          c.malla.rotation.y = Math.atan2(dx, dz);
        }
        c.malla.position.set(c.x, c.y, c.z);
        const bat = Math.sin(this.t * 48 + c.fase) * 0.7;
        c.malla.userData.alaI.rotation.z = bat;
        c.malla.userData.alaD.rotation.z = -bat;
      } else if (c.tipo === 'iguana') {
        const distJ = Math.hypot(jugador.x - c.x, jugador.z - c.z);
        if (c.estado === 'solea' && distJ < 4.5) {
          c.estado = 'refugio';
          this.eventos.huidasIguana++;
        } else if (c.estado === 'refugio' && Math.hypot(jugador.x - c.casaX, jugador.z - c.casaZ) > 9.0) {
          c.estado = 'regresa';
        }
        if (c.estado === 'refugio' || c.estado === 'regresa') {
          const tx = c.estado === 'refugio' ? c.refugioX : c.casaX;
          const tz = c.estado === 'refugio' ? c.refugioZ : c.casaZ;
          const dx = tx - c.x, dz = tz - c.z, dist = Math.hypot(dx, dz);
          if (dist < 0.25) {
            if (c.estado === 'regresa') c.estado = 'solea';
          } else {
            const v = (c.estado === 'refugio' ? 3.8 : 1.6) * d;
            c.x += (dx / dist) * Math.min(dist, v);
            c.z += (dz / dist) * Math.min(dist, v);
            c.rumbo = Math.atan2(dx, dz);
          }
        }
        c.y = this.alturaSuelo(c.x, c.z);
        c.malla.position.set(c.x, c.y, c.z);
        c.malla.rotation.y = c.rumbo;
        c.malla.userData.cabeza.rotation.x = c.estado === 'solea' ? Math.sin(this.t * 3.5) * 0.14 : 0;
      } else if (c.tipo === 'pato') {
        c.ang += d * 0.42;
        c.x = c.centroX + Math.cos(c.ang) * c.radio;
        c.z = c.centroZ + Math.sin(c.ang) * (c.radio * 0.65);
        c.y = c.nivelAgua + Math.sin(this.t * 3 + c.ang) * 0.03;
        c.malla.position.set(c.x, c.y, c.z);
        c.malla.rotation.y = -c.ang;
      } else if (c.tipo === 'bandada_loros') {
        c.ang += d * 0.36;
        const bx = c.centroX + Math.cos(c.ang) * c.radio;
        const bz = c.centroZ + Math.sin(c.ang) * c.radio;
        const rumbo = -c.ang;
        const cosR = Math.cos(rumbo), sinR = Math.sin(rumbo);
        for (let i = 0; i < c.aves.length; i++) {
          const av = c.aves[i];
          const wx = bx + av.desfaseX * cosR + av.desfaseZ * sinR;
          const wz = bz - av.desfaseX * sinR + av.desfaseZ * cosR;
          av.malla.position.set(wx, c.altura + Math.sin(this.t * 2 + i) * 0.4, wz);
          av.malla.rotation.y = rumbo;
          const bat = Math.sin(this.t * 14 + i * 0.9) * 0.65;
          av.malla.userData.alaI.rotation.z = bat;
          av.malla.userData.alaD.rotation.z = -bat;
        }
      }
    }
  }

  estado() {
    return { total: this.criaturas.length, eventos: { ...this.eventos } };
  }
}
