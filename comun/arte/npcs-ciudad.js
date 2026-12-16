/* Run City · comun/arte/npcs-ciudad.js — NPCs urbanos 3D y su Inteligencia Artificial comportamental + Repartidor Rival.
   Dale vida a toda la ciudad: peatones que caminan por andenes, respetan semáforos, miran vitrinas, se sientan en bancas,
   saludan al repartidor, se apartan con suavidad si pasas rápido (todo público: 0 atropellos) y sacan paraguas de colores
   para refugiarse bajo toldos cuando empieza la llovizna; además de la conducta adaptativa de «El Relámpago de la Tinta». */
import * as THREE from '../three.js';

const PIELES = ['#F0C9A8', '#E0B089', '#C98E62', '#A8754E', '#8A5A3A', '#5A3A24'];
const CAMISAS = ['#0E6378', '#E76F51', '#F4C95D', '#3F8A4F', '#8E6F56', '#6C7D9E', '#C94A6A', '#FAF6EE'];
const PANTALONES = ['#2B3440', '#3E4C5E', '#5B4636', '#46525E'];
const PARAGUAS = ['#E76F51', '#FFD166', '#0E6378', '#C94A6A', '#2EA866'];

function crearAzar(semilla = 2026) {
  let s = (semilla >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function crearMallaNpc({ piel, camisa, pantalon, colorParaguas, sombrero = false }) {
  const g = new THREE.Group();
  const matPiel = new THREE.MeshLambertMaterial({ color: piel, flatShading: true });
  const matCam = new THREE.MeshLambertMaterial({ color: camisa, flatShading: true });
  const matPan = new THREE.MeshLambertMaterial({ color: pantalon, flatShading: true });

  const piernaI = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.56, 0.16), matPan);
  piernaI.position.set(-0.09, 0.28, 0); piernaI.castShadow = true; g.add(piernaI);
  const piernaD = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.56, 0.16), matPan);
  piernaD.position.set(0.09, 0.28, 0); piernaD.castShadow = true; g.add(piernaD);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.54, 0.22), matCam);
  torso.position.y = 0.83; torso.castShadow = true; g.add(torso);

  const brazoI = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.46, 0.12), matCam);
  brazoI.position.set(-0.26, 0.84, 0); g.add(brazoI);
  const brazoD = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.46, 0.12), matCam);
  brazoD.position.set(0.26, 0.84, 0); g.add(brazoD);

  const cabeza = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.26, 0.26), matPiel);
  cabeza.position.y = 1.26; cabeza.castShadow = true; g.add(cabeza);

  if (sombrero) {
    const ala = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.04, 8), new THREE.MeshLambertMaterial({ color: '#E8DFC5' }));
    ala.position.y = 1.40; g.add(ala);
    const copa = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.13, 8), new THREE.MeshLambertMaterial({ color: '#E8DFC5' }));
    copa.position.y = 1.47; g.add(copa);
  }

  const paraguas = new THREE.Group();
  const mango = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.85, 5), new THREE.MeshLambertMaterial({ color: '#232B36' }));
  mango.position.set(0.26, 1.38, 0.10); paraguas.add(mango);
  const toldo = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.24, 8), new THREE.MeshLambertMaterial({ color: colorParaguas, flatShading: true }));
  toldo.position.set(0.26, 1.82, 0.10); toldo.castShadow = true; paraguas.add(toldo);
  paraguas.visible = false;
  g.add(paraguas);

  g.userData = { piernaI, piernaD, brazoI, brazoD, paraguas };
  return g;
}

/** Rutina horaria del día de Orbe: regula el ritmo de la ciudad entre mañana, feria, mercado y noche. */
export function densidadHoraria(hora = 10) {
  const h = ((hora % 24) + 24) % 24;
  if (h >= 10 && h < 19) return 1.0;
  if (h >= 6 && h < 10) return 0.78;
  if (h >= 19 && h < 22) return 0.65;
  return 0.35;
}

export class MultitudUrbana {
  constructor({ semilla = 2026, alturaSuelo = () => 0, toldosRefugio = [], crucesSemaforo = [], vitrinas = [], bancas = [] } = {}) {
    this.azar = crearAzar(semilla);
    this.alturaSuelo = alturaSuelo;
    this.toldosRefugio = toldosRefugio;
    this.crucesSemaforo = crucesSemaforo;
    this.vitrinas = vitrinas;
    this.bancas = bancas;
    this.raiz = new THREE.Group();
    this.raiz.name = 'npcs-ciudad';
    this.npcs = [];
    this.metricas = {
      saludos: 0, esquives: 0, esperasSemaforo: 0, refugiosLluvia: 0,
      miradasVitrina: 0, descansosBanca: 0, charlas: 0, crucesCebra: 0
    };
    this.t = 0;
  }

  agregarPeaton({ ruta, velocidad = 1.45, rol = 'vecino', semilla = null, bancaIndice = -1 }) {
    const azar = semilla === null ? this.azar : crearAzar(semilla);
    const piel = PIELES[Math.floor(azar() * PIELES.length)];
    const camisa = CAMISAS[Math.floor(azar() * CAMISAS.length)];
    const pantalon = PANTALONES[Math.floor(azar() * PANTALONES.length)];
    const colorParaguas = PARAGUAS[Math.floor(azar() * PARAGUAS.length)];
    const sombrero = azar() > 0.62;
    const malla = crearMallaNpc({ piel, camisa, pantalon, colorParaguas, sombrero });
    const inicio = ruta[0];
    const y = this.alturaSuelo(inicio[0], inicio[1]);
    malla.position.set(inicio[0], y, inicio[1]);
    this.raiz.add(malla);

    const npc = {
      id: 'npc_' + (this.npcs.length + 1),
      rol,
      ruta,
      indice: 1 % ruta.length,
      x: inicio[0], y, z: inicio[1],
      rumbo: 0,
      velocidadBase: velocidad,
      estado: bancaIndice >= 0 ? 'sentarse_banca' : 'caminar_anden',
      bancaIndice,
      temporizador: 0,
      enfriamientoSocial: 0,
      paraguasAbierto: false,
      saludoHecho: false,
      fase: azar() * Math.PI * 2,
      malla
    };
    this.npcs.push(npc);
    return npc;
  }

  paso(dt, {
    jugador = { x: 999, z: 999, velocidad: 0 },
    lluvia = 0,
    hora = 10,
    luzSemaforo = 'verde'
  } = {}) {
    const d = Math.min(0.05, Math.max(0, dt));
    this.t += d;
    const llueve = lluvia > 0.35;
    const densidad = densidadHoraria(hora);

    for (let i = 0; i < this.npcs.length; i++) {
      const n = this.npcs[i];
      const activoHora = (i / Math.max(1, this.npcs.length)) <= densidad + 0.15;
      n.malla.visible = activoHora;
      if (!activoHora) continue;

      if (n.enfriamientoSocial > 0) n.enfriamientoSocial -= d;
      n.paraguasAbierto = llueve;
      n.malla.userData.paraguas.visible = llueve;

      const dxJ = jugador.x - n.x;
      const dzJ = jugador.z - n.z;
      const distJ = Math.hypot(dxJ, dzJ);

      /* 1. Prioridad máxima: convivencia segura (esquive suave si el jugador viene rápido cerca) */
      if (distJ < 2.6 && (jugador.velocidad || 0) > 2.2) {
        if (n.estado !== 'esquivar_suave') this.metricas.esquives++;
        n.estado = 'esquivar_suave';
        const nx = distJ > 0.01 ? -dxJ / distJ : 1;
        const nz = distJ > 0.01 ? -dzJ / distJ : 0;
        n.x += nx * 2.8 * d;
        n.z += nz * 2.8 * d;
        n.rumbo = Math.atan2(nx, nz);
      } else if (llueve && this.toldosRefugio.length > 0) {
        /* 2. Llovizna: buscar el toldo o pórtico más cercano con paraguas abierto */
        let mejor = this.toldosRefugio[0];
        let mejorD = Infinity;
        for (const r of this.toldosRefugio) {
          const rd = Math.hypot(r[0] - n.x, r[1] - n.z);
          if (rd < mejorD) { mejorD = rd; mejor = r; }
        }
        if (n.estado !== 'refugiarse_llovizna') this.metricas.refugiosLluvia++;
        n.estado = 'refugiarse_llovizna';
        if (mejorD > 0.8) {
          const rx = mejor[0] - n.x, rz = mejor[1] - n.z;
          const v = n.velocidadBase * 1.45 * d;
          n.x += (rx / mejorD) * Math.min(mejorD, v);
          n.z += (rz / mejorD) * Math.min(mejorD, v);
          n.rumbo = Math.atan2(rx, rz);
        }
      } else if (n.bancaIndice >= 0 && this.bancas[n.bancaIndice]) {
        /* 3. Vecino descansando en una banca del parque */
        const b = this.bancas[n.bancaIndice];
        if (n.estado !== 'sentarse_banca') this.metricas.descansosBanca++;
        n.estado = 'sentarse_banca';
        n.x = b[0];
        n.z = b[1];
        n.rumbo = b[2] ?? 0;
      } else if (distJ < 4.2 && (jugador.velocidad || 0) <= 5.5 && !n.saludoHecho) {
        /* 4. Saludo cálido al repartidor cuando pasa cerca */
        n.estado = 'saludar_repartidor';
        n.temporizador = 1.4;
        n.saludoHecho = true;
        n.rumbo = Math.atan2(dxJ, dzJ);
        this.metricas.saludos++;
      } else if ((n.estado === 'saludar_repartidor' || n.estado === 'mirar_vitrina' || n.estado === 'charlar_pareja') && n.temporizador > 0) {
        n.temporizador -= d;
        if (n.estado === 'saludar_repartidor') n.rumbo = Math.atan2(dxJ, dzJ);
        if (n.temporizador <= 0) {
          n.estado = 'caminar_anden';
          n.enfriamientoSocial = 5.0;
        }
      } else {
        /* 5. Semáforo peatonal, cruce de cebra, vitrinas y charlas vecinales */
        const cercaCruce = this.crucesSemaforo.some(c => Math.hypot(c[0] - n.x, c[1] - n.z) < 2.2);
        if (luzSemaforo === 'rojo' && cercaCruce) {
          if (n.estado !== 'esperar_semaforo') this.metricas.esperasSemaforo++;
          n.estado = 'esperar_semaforo';
        } else {
          let interactuo = false;
          if (n.enfriamientoSocial <= 0 && this.vitrinas.length > 0) {
            for (const v of this.vitrinas) {
              if (Math.hypot(v[0] - n.x, v[1] - n.z) < 1.6) {
                n.estado = 'mirar_vitrina';
                n.temporizador = 2.2;
                n.rumbo = Math.atan2(v[0] - n.x, v[1] - n.z);
                this.metricas.miradasVitrina++;
                interactuo = true;
                break;
              }
            }
          }
          if (!interactuo && n.enfriamientoSocial <= 0) {
            for (let j = i + 1; j < this.npcs.length; j++) {
              const o = this.npcs[j];
              if (o.estado === 'caminar_anden' && o.enfriamientoSocial <= 0 && Math.hypot(o.x - n.x, o.z - n.z) < 1.45) {
                n.estado = 'charlar_pareja';
                o.estado = 'charlar_pareja';
                n.temporizador = 2.0;
                o.temporizador = 2.0;
                n.rumbo = Math.atan2(o.x - n.x, o.z - n.z);
                o.rumbo = Math.atan2(n.x - o.x, n.z - o.z);
                this.metricas.charlas++;
                interactuo = true;
                break;
              }
            }
          }
          if (!interactuo) {
            if (luzSemaforo === 'verde' && cercaCruce) {
              if (n.estado !== 'cruzar_cebra') this.metricas.crucesCebra++;
              n.estado = 'cruzar_cebra';
            } else {
              n.estado = 'caminar_anden';
            }
            const meta = n.ruta[n.indice];
            const mx = meta[0] - n.x, mz = meta[1] - n.z, md = Math.hypot(mx, mz);
            if (md < 0.35) {
              n.indice = (n.indice + 1) % n.ruta.length;
              if (distJ > 8) n.saludoHecho = false;
            } else {
              const mult = n.estado === 'cruzar_cebra' ? 1.25 : 1.0;
              const pasoM = Math.min(md, n.velocidadBase * mult * d);
              n.x += (mx / md) * pasoM;
              n.z += (mz / md) * pasoM;
              n.rumbo = Math.atan2(mx, mz);
            }
          }
        }
      }

      const sentado = n.estado === 'sentarse_banca';
      n.y = this.alturaSuelo(n.x, n.z) + (sentado ? 0.14 : 0);
      n.malla.position.set(n.x, n.y, n.z);
      n.malla.rotation.y = n.rumbo;

      const caminando = n.estado === 'caminar_anden' || n.estado === 'cruzar_cebra' || n.estado === 'esquivar_suave' ||
        (n.estado === 'refugiarse_llovizna' && this.toldosRefugio.every(r => Math.hypot(r[0] - n.x, r[1] - n.z) > 0.85));
      const ciclo = caminando ? Math.sin(this.t * 7.5 + n.fase) * 0.55 : 0;
      n.malla.userData.piernaI.rotation.x = sentado ? -1.35 : ciclo;
      n.malla.userData.piernaD.rotation.x = sentado ? -1.35 : -ciclo;
      n.malla.userData.brazoI.rotation.x = n.estado === 'charlar_pareja' ? -0.45 + Math.sin(this.t * 6 + n.fase) * 0.25 : -ciclo * 0.7;
      if (n.estado === 'saludar_repartidor') {
        n.malla.userData.brazoD.rotation.x = -2.4 + Math.sin(this.t * 14) * 0.35;
      } else if (n.paraguasAbierto) {
        n.malla.userData.brazoD.rotation.x = -1.2;
      } else if (n.estado === 'charlar_pareja') {
        n.malla.userData.brazoD.rotation.x = -0.55 + Math.cos(this.t * 5.5 + n.fase) * 0.25;
      } else {
        n.malla.userData.brazoD.rotation.x = ciclo * 0.7;
      }
    }
  }

  estado() {
    const porEstado = {};
    let conParaguas = 0;
    for (const n of this.npcs) {
      porEstado[n.estado] = (porEstado[n.estado] || 0) + 1;
      if (n.paraguasAbierto) conParaguas++;
    }
    return { total: this.npcs.length, conParaguas, porEstado, metricas: { ...this.metricas } };
  }
}

/** Conducta adaptativa del Repartidor Rival («El Relámpago de la Tinta», B-P7): sigue una ruta en patineta y ajusta su ritmo al del jugador. */
export class RivalEditorial {
  constructor({ ruta = [[0, 0], [10, 0]], velocidadBase = 9.5, alturaSuelo = () => 0 } = {}) {
    this.ruta = ruta;
    this.indice = 1 % ruta.length;
    this.x = ruta[0][0];
    this.z = ruta[0][1];
    this.y = alturaSuelo(this.x, this.z);
    this.rumbo = 0;
    this.velocidadBase = velocidadBase;
    this.velocidadActual = velocidadBase;
    this.alturaSuelo = alturaSuelo;
    this.vueltas = 0;
    this.malla = crearMallaNpc({ piel: '#C98E62', camisa: '#FFD166', pantalon: '#0E6378', colorParaguas: '#E76F51', sombrero: false });
    this.malla.name = 'rival-relampago-tinta';
    const tabla = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 1.05), new THREE.MeshLambertMaterial({ color: '#E76F51' }));
    tabla.position.set(0, 0.14, 0.06); tabla.castShadow = true; this.malla.add(tabla);
    const manillar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.02, 6), new THREE.MeshLambertMaterial({ color: '#1F2933' }));
    manillar.position.set(0, 0.65, 0.44); this.malla.add(manillar);
    const bolso = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 0.24), new THREE.MeshLambertMaterial({ color: '#FAF6EE' }));
    bolso.position.set(0, 0.90, -0.22); this.malla.add(bolso);
  }

  paso(dt, { velocidadJugador = 9.5, distanciaJugador = 15 } = {}) {
    const d = Math.min(0.05, Math.max(0, dt));
    const factor = distanciaJugador > 22 ? 0.92 : distanciaJugador < 6 ? 1.06 : 1.0;
    const objetivoVel = Math.max(5.5, Math.min(13.5, Math.max(this.velocidadBase, velocidadJugador) * factor));
    this.velocidadActual += (objetivoVel - this.velocidadActual) * Math.min(1, d * 3);
    const meta = this.ruta[this.indice];
    const mx = meta[0] - this.x, mz = meta[1] - this.z, md = Math.hypot(mx, mz);
    if (md < 0.6) {
      this.indice = (this.indice + 1) % this.ruta.length;
      if (this.indice === 0) this.vueltas++;
    } else {
      const pasoM = Math.min(md, this.velocidadActual * d);
      this.x += (mx / md) * pasoM;
      this.z += (mz / md) * pasoM;
      this.rumbo = Math.atan2(mx, mz);
    }
    this.y = this.alturaSuelo(this.x, this.z);
    this.malla.position.set(this.x, this.y, this.z);
    this.malla.rotation.y = this.rumbo;
    this.malla.userData.brazoI.rotation.x = -0.85;
    this.malla.userData.brazoD.rotation.x = -0.85;
  }

  estado() {
    return { x: Math.round(this.x * 10) / 10, z: Math.round(this.z * 10) / 10, velocidad: Math.round(this.velocidadActual * 10) / 10, vueltas: this.vueltas };
  }
}
