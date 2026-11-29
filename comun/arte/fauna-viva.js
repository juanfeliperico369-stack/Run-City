/* Run City · comun/arte/fauna-viva.js — 6 especies de animales 3D reactivos para darle vida a Orbe y el Valle (B-P11).
   Especies: paloma, gaviota, perro_barrio, gato_techo, pez_rio y garza_laguna.
   Sin huesos ni skinning; lógica 100 % determinista y verificable en Node, con reacciones amables para todo público. */
import * as THREE from '../three.js';

function crearAzar(semilla = 77) {
  let s = (semilla >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function mallaPerro(color = '#C88D55') {
  const g = new THREE.Group();
  const matP = new THREE.MeshLambertMaterial({ color, flatShading: true });
  const matOsc = new THREE.MeshLambertMaterial({ color: '#4E3929', flatShading: true });
  const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.24, 0.58), matP);
  cuerpo.position.y = 0.30; cuerpo.castShadow = true; g.add(cuerpo);
  const collar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.09), new THREE.MeshLambertMaterial({ color: '#E76F51' }));
  collar.position.set(0, 0.35, 0.24); g.add(collar);
  const cabeza = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.26), matP);
  cabeza.position.set(0, 0.44, 0.34); cabeza.castShadow = true; g.add(cabeza);
  const oreja = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.08), matOsc);
  oreja.position.set(0, 0.44, 0.26); g.add(oreja);
  const cola = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.24, 0.07), matOsc);
  cola.position.set(0, 0.44, -0.32); cola.rotation.x = -0.5; g.add(cola);
  for (const [lx, lz] of [[-0.09, 0.2], [0.09, 0.2], [-0.09, -0.2], [0.09, -0.2]]) {
    const pata = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.22, 0.07), matOsc);
    pata.position.set(lx, 0.11, lz); g.add(pata);
  }
  g.userData.cola = cola;
  return g;
}

function mallaGato(color = '#D68646') {
  const g = new THREE.Group();
  const mat = new THREE.MeshLambertMaterial({ color, flatShading: true });
  const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.20, 0.38), mat);
  cuerpo.position.y = 0.14; cuerpo.castShadow = true; g.add(cuerpo);
  const cabeza = new THREE.Group();
  cabeza.position.set(0, 0.28, 0.18);
  const craneo = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.18, 0.18), mat);
  cabeza.add(craneo);
  for (const ex of [-0.07, 0.07]) {
    const oreja = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.10, 3), mat);
    oreja.position.set(ex, 0.12, 0); cabeza.add(oreja);
  }
  g.add(cabeza);
  const cola = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.26, 0.05), mat);
  cola.position.set(0, 0.24, -0.21); cola.rotation.x = -0.35; g.add(cola);
  g.userData.cabeza = cabeza;
  g.userData.cola = cola;
  return g;
}

function mallaAve(colorCuerpo = '#ECE8DF', colorPico = '#F4A261', escala = 1) {
  const g = new THREE.Group();
  const mat = new THREE.MeshLambertMaterial({ color: colorCuerpo, flatShading: true });
  const cuerpo = new THREE.Mesh(new THREE.OctahedronGeometry(0.18 * escala, 0), mat);
  cuerpo.scale.set(0.75, 0.7, 1.45); cuerpo.castShadow = true; g.add(cuerpo);
  const alaI = new THREE.Mesh(new THREE.BoxGeometry(0.42 * escala, 0.04, 0.20 * escala), mat);
  alaI.position.set(-0.22 * escala, 0.03, 0); g.add(alaI);
  const alaD = new THREE.Mesh(new THREE.BoxGeometry(0.42 * escala, 0.04, 0.20 * escala), mat);
  alaD.position.set(0.22 * escala, 0.03, 0); g.add(alaD);
  const pico = new THREE.Mesh(new THREE.ConeGeometry(0.04 * escala, 0.14 * escala, 4), new THREE.MeshLambertMaterial({ color: colorPico }));
  pico.rotation.x = Math.PI * 0.5; pico.position.set(0, 0.02, 0.26 * escala); g.add(pico);
  g.userData.alaI = alaI;
  g.userData.alaD = alaD;
  return g;
}

function mallaPez() {
  const g = new THREE.Group();
  const cuerpo = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), new THREE.MeshLambertMaterial({ color: '#9BD7EA', flatShading: true }));
  cuerpo.scale.set(0.48, 0.72, 1.55); g.add(cuerpo);
  const cola = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.20, 3), new THREE.MeshLambertMaterial({ color: '#F4C95D', flatShading: true }));
  cola.rotation.x = -Math.PI * 0.5; cola.position.z = -0.26; g.add(cola);
  return g;
}

export class FaunaViva {
  constructor({ semilla = 77, alturaSuelo = () => 0, particulas = null } = {}) {
    this.azar = crearAzar(semilla);
    this.alturaSuelo = alturaSuelo;
    this.particulas = particulas;
    this.raiz = new THREE.Group();
    this.raiz.name = 'fauna-viva';
    this.animales = [];
    this.eventos = { vuelosPaloma: 0, saltosPez: 0, acompanamientosPerro: 0, vuelosGarza: 0 };
    this.t = 0;
  }

  agregarPerro({ x, z, color = '#C88D55' }) {
    const y = this.alturaSuelo(x, z);
    const malla = mallaPerro(color);
    malla.position.set(x, y, z);
    this.raiz.add(malla);
    const a = { tipo: 'perro', x, y, z, casaX: x, casaZ: z, rumbo: 0, estado: 'descansa', recorrido: 0, malla };
    this.animales.push(a);
    return a;
  }

  agregarGato({ x, y, z, color = '#D68646' }) {
    const malla = mallaGato(color);
    malla.position.set(x, y, z);
    this.raiz.add(malla);
    const a = { tipo: 'gato', x, y, z, rumbo: 0, estado: 'observa', malla };
    this.animales.push(a);
    return a;
  }

  agregarPaloma({ x, z }) {
    const y = this.alturaSuelo(x, z) + 0.14;
    const malla = mallaAve('#ECE8DF', '#D98E4E', 0.85);
    malla.position.set(x, y, z);
    this.raiz.add(malla);
    const a = { tipo: 'paloma', x, y, z, casaX: x, casaZ: z, rumbo: this.azar() * Math.PI * 2, estado: 'picotea', tiempoVuelo: 0, fase: this.azar() * 6, malla };
    this.animales.push(a);
    return a;
  }

  agregarGaviota({ centroX, centroZ, altura = 11, radio = 14 }) {
    const malla = mallaAve('#FAF8F5', '#F4A261', 1.25);
    this.raiz.add(malla);
    const a = { tipo: 'gaviota', centroX, centroZ, altura, radio, ang: this.azar() * Math.PI * 2, x: centroX + radio, y: altura, z: centroZ, estado: 'planea', malla };
    this.animales.push(a);
    return a;
  }

  agregarGarza({ x, z }) {
    const y = this.alturaSuelo(x, z) + 0.42;
    const malla = mallaAve('#FAF8F5', '#F4A261', 1.6);
    malla.position.set(x, y, z);
    this.raiz.add(malla);
    const a = { tipo: 'garza', x, y, z, casaX: x, casaZ: z, rumbo: 0, estado: 'orilla', tiempoVuelo: 0, fase: this.azar() * 6, malla };
    this.animales.push(a);
    return a;
  }

  agregarPez({ x, z, nivelAgua = -0.25 }) {
    const malla = mallaPez();
    malla.position.set(x, nivelAgua - 0.5, z);
    this.raiz.add(malla);
    const a = { tipo: 'pez', x, y: nivelAgua - 0.5, z, casaX: x, casaZ: z, nivelAgua, estado: 'sumergido', espera: 0.6 + this.azar() * 2.4, faseSalto: 0, malla };
    this.animales.push(a);
    return a;
  }

  paso(dt, jugador = { x: 999, z: 999, velocidad: 0, rumbo: 0 }) {
    const d = Math.min(0.05, Math.max(0, dt));
    this.t += d;
    for (const a of this.animales) {
      const dxJ = jugador.x - a.x;
      const dzJ = jugador.z - a.z;
      const distJ = Math.hypot(dxJ, dzJ);

      if (a.tipo === 'paloma') {
        const distHuida = 3.5 + Math.min(4.0, (jugador.velocidad || 0) * 0.45);
        if (a.estado === 'picotea') {
          if (distJ < distHuida) {
            a.estado = 'vuela';
            a.tiempoVuelo = 0;
            a.rumbo = Math.atan2(-dxJ, -dzJ) + (this.azar() - 0.5) * 0.8;
            this.eventos.vuelosPaloma++;
          } else {
            a.malla.position.y = this.alturaSuelo(a.x, a.z) + 0.14 + Math.abs(Math.sin(this.t * 4.5 + a.fase)) * 0.05;
          }
        } else {
          a.tiempoVuelo += d;
          const vel = 7.5;
          a.x += Math.sin(a.rumbo) * vel * d;
          a.z += Math.cos(a.rumbo) * vel * d;
          const alturaArco = Math.sin(Math.min(1, a.tiempoVuelo / 2.6) * Math.PI) * 5.2;
          a.y = this.alturaSuelo(a.x, a.z) + 0.14 + alturaArco;
          a.malla.position.set(a.x, a.y, a.z);
          a.malla.rotation.y = a.rumbo;
          const bat = Math.sin(this.t * 22 + a.fase) * 0.8;
          a.malla.userData.alaI.rotation.z = bat;
          a.malla.userData.alaD.rotation.z = -bat;
          if (a.tiempoVuelo >= 2.6) {
            a.estado = 'picotea';
            a.malla.userData.alaI.rotation.z = 0;
            a.malla.userData.alaD.rotation.z = 0;
          }
        }
      } else if (a.tipo === 'gaviota') {
        a.ang += d * 0.55;
        a.x = a.centroX + Math.cos(a.ang) * a.radio;
        a.z = a.centroZ + Math.sin(a.ang) * a.radio;
        a.y = a.altura + Math.sin(this.t * 1.4 + a.ang) * 0.9;
        a.malla.position.set(a.x, a.y, a.z);
        a.malla.rotation.y = -a.ang;
        const bat = Math.sin(this.t * 6.5 + a.ang) * 0.35;
        a.malla.userData.alaI.rotation.z = bat;
        a.malla.userData.alaD.rotation.z = -bat;
      } else if (a.tipo === 'perro') {
        if (a.estado === 'descansa' && distJ < 9.0) {
          a.estado = 'acompana';
          a.recorrido = 0;
          this.eventos.acompanamientosPerro++;
        }
        if (a.estado === 'acompana') {
          const objX = jugador.x + Math.cos(jugador.rumbo || 0) * 1.85;
          const objZ = jugador.z - Math.sin(jugador.rumbo || 0) * 1.85;
          const ox = objX - a.x, oz = objZ - a.z, od = Math.hypot(ox, oz);
          if (od > 0.35 && distJ > 1.45) {
            const pasoM = Math.min(od, 6.8 * d);
            a.x += (ox / od) * pasoM;
            a.z += (oz / od) * pasoM;
            a.recorrido += pasoM;
            a.rumbo = Math.atan2(ox, oz);
          }
          if (a.recorrido >= 45 || distJ > 24) a.estado = 'regresa';
        } else if (a.estado === 'regresa') {
          const cx = a.casaX - a.x, cz = a.casaZ - a.z, cd = Math.hypot(cx, cz);
          if (cd < 0.4) a.estado = 'descansa';
          else {
            const pasoM = Math.min(cd, 4.2 * d);
            a.x += (cx / cd) * pasoM;
            a.z += (cz / cd) * pasoM;
            a.rumbo = Math.atan2(cx, cz);
          }
        }
        a.y = this.alturaSuelo(a.x, a.z);
        a.malla.position.set(a.x, a.y, a.z);
        a.malla.rotation.y = a.rumbo;
        a.malla.rotation.z = a.estado === 'descansa' ? 0 : Math.sin(this.t * 14) * 0.08;
        a.malla.userData.cola.rotation.z = Math.sin(this.t * (a.estado === 'acompana' ? 16 : 6)) * 0.45;
      } else if (a.tipo === 'gato') {
        if (distJ < 12.0) {
          a.malla.userData.cabeza.rotation.y = Math.atan2(dxJ, dzJ);
          a.malla.userData.cola.rotation.z = Math.sin(this.t * 4) * 0.25;
        }
      } else if (a.tipo === 'pez') {
        if (a.estado === 'sumergido') {
          a.espera -= d;
          if (a.espera <= 0) {
            a.estado = 'salta';
            a.faseSalto = 0;
            this.eventos.saltosPez++;
            this.particulas?.emitir('gota', a.casaX, a.nivelAgua + 0.1, a.casaZ, 4, { velocidad: 0.9 });
          }
        } else {
          a.faseSalto += d * 1.35;
          if (a.faseSalto >= 1) {
            a.estado = 'sumergido';
            a.espera = 1.6 + this.azar() * 3.0;
            a.y = a.nivelAgua - 0.5;
            this.particulas?.emitir('gota', a.casaX + 2.2, a.nivelAgua + 0.1, a.casaZ, 4, { velocidad: 0.9 });
          } else {
            a.x = a.casaX + a.faseSalto * 2.2;
            a.y = a.nivelAgua + Math.sin(a.faseSalto * Math.PI) * 1.45;
            a.malla.rotation.x = -(0.5 - a.faseSalto) * 1.4;
          }
          a.malla.position.set(a.x, a.y, a.z);
        }
      } else if (a.tipo === 'garza') {
        if (a.estado === 'orilla' && distJ < 13.0) {
          a.estado = 'vuela';
          a.tiempoVuelo = 0;
          a.rumbo = Math.atan2(-dxJ, -dzJ);
          this.eventos.vuelosGarza++;
        }
        if (a.estado === 'vuela') {
          a.tiempoVuelo += d;
          a.x += Math.sin(a.rumbo) * 6.5 * d;
          a.z += Math.cos(a.rumbo) * 6.5 * d;
          a.y = this.alturaSuelo(a.x, a.z) + 0.42 + Math.sin(Math.min(1, a.tiempoVuelo / 3.4) * Math.PI) * 6.0;
          a.malla.position.set(a.x, a.y, a.z);
          a.malla.rotation.y = a.rumbo;
          const bat = Math.sin(this.t * 9 + a.fase) * 0.55;
          a.malla.userData.alaI.rotation.z = bat;
          a.malla.userData.alaD.rotation.z = -bat;
          if (a.tiempoVuelo >= 3.4) a.estado = 'orilla';
        }
      }
    }
  }

  estado() {
    return {
      total: this.animales.length,
      eventos: { ...this.eventos },
      estados: this.animales.map(a => ({ tipo: a.tipo, estado: a.estado, x: Math.round(a.x * 10) / 10, z: Math.round(a.z * 10) / 10 }))
    };
  }
}
