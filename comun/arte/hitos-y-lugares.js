/* Run City · comun/arte/hitos-y-lugares.js — 5 hitos emblemáticos 3D de Orbe y el Valle (Torre EMSAY, Puente Río Mundo,
   Estación «Las Bicis», Estación elevada «El Transporte Público» y Café de Esquina) + ObjetosRompibles (estilo arcade liviano).
   0 marcas ajenas, 0 ventanas en planta baja y materiales emisivos listos para ciclo día/noche. */
import * as THREE from '../three.js';

/** Hito central de Orbe: Torre escalonada de EMSAY con pórtico de reloj editorial y faro superior nocturno. */
export function crearTorreEmsay({ materialesEmisivos = [] } = {}) {
  const g = new THREE.Group();
  g.name = 'hito-torre-emsay';

  const matPodio = new THREE.MeshLambertMaterial({ color: '#E4DEC8', flatShading: true });
  const matTorre = new THREE.MeshLambertMaterial({ color: '#0E6378', flatShading: true });
  const matAcento = new THREE.MeshLambertMaterial({ color: '#E76F51', flatShading: true });
  const matCrema = new THREE.MeshLambertMaterial({ color: '#FAF6EE', flatShading: true });
  const matLuz = new THREE.MeshStandardMaterial({ color: '#FFF2C6', emissive: '#FFD166', emissiveIntensity: 0, roughness: 0.25 });
  materialesEmisivos.push(matLuz);

  const podio = new THREE.Mesh(new THREE.BoxGeometry(13.5, 4.6, 10.5), matPodio);
  podio.position.y = 2.3; podio.castShadow = true; podio.receiveShadow = true; g.add(podio);

  const porton = new THREE.Mesh(new THREE.BoxGeometry(3.6, 3.0, 0.3), new THREE.MeshLambertMaterial({ color: '#382B22' }));
  porton.position.set(0, 1.5, 5.26); g.add(porton);
  const marquesina = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.45, 2.0), matAcento);
  marquesina.position.set(0, 3.35, 6.1); marquesina.castShadow = true; g.add(marquesina);

  const nave = new THREE.Mesh(new THREE.BoxGeometry(10.6, 5.4, 8.2), matCrema);
  nave.position.y = 4.6 + 2.7; nave.castShadow = true; g.add(nave);

  const torre = new THREE.Mesh(new THREE.BoxGeometry(6.4, 8.6, 6.2), matTorre);
  torre.position.y = 10.0 + 4.3; torre.castShadow = true; g.add(torre);

  for (let p = 0; p < 3; p++) {
    for (const wx of [-1.8, 0, 1.8]) {
      const vent = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.25, 0.16), matLuz);
      vent.position.set(wx, 11.6 + p * 2.35, 3.12); g.add(vent);
    }
  }

  /* Reloj editorial luminoso en la fachada frontal */
  const aroReloj = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.22, 16), matAcento);
  aroReloj.rotation.x = Math.PI * 0.5; aroReloj.position.set(0, 7.6, 4.18); g.add(aroReloj);
  const esfera = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.26, 16), matLuz);
  esfera.rotation.x = Math.PI * 0.5; esfera.position.set(0, 7.6, 4.20); g.add(esfera);

  /* Linterna cumbre + antena */
  const linterna = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.2, 3.2), matLuz);
  linterna.position.y = 18.6 + 1.1; g.add(linterna);
  const remate = new THREE.Mesh(new THREE.ConeGeometry(2.5, 2.0, 4), matAcento);
  remate.position.y = 21.8; remate.rotation.y = Math.PI * 0.25; g.add(remate);

  return g;
}

/** Puente icónico en arco metálico teal para cruzar el Río Mundo con andenes y barandas 3D. */
export function crearPuenteRioMundo({ largo = 18, ancho = 7.4 } = {}) {
  const g = new THREE.Group();
  g.name = 'hito-puente-rio-mundo';

  const matTablero = new THREE.MeshLambertMaterial({ color: '#525B66' });
  const matAcero = new THREE.MeshLambertMaterial({ color: '#0E6378', flatShading: true });
  const matAnden = new THREE.MeshLambertMaterial({ color: '#DDD5BC' });

  const tablero = new THREE.Mesh(new THREE.BoxGeometry(largo, 0.55, ancho), matTablero);
  tablero.position.y = 0.65; tablero.castShadow = true; tablero.receiveShadow = true; g.add(tablero);

  for (const lz of [-ancho * 0.44, ancho * 0.44]) {
    const anden = new THREE.Mesh(new THREE.BoxGeometry(largo, 0.22, 0.9), matAnden);
    anden.position.set(0, 1.02, lz); g.add(anden);
    const arco = new THREE.Mesh(new THREE.TorusGeometry(largo * 0.44, 0.24, 6, 18, Math.PI), matAcero);
    arco.position.set(0, 0.95, lz); arco.castShadow = true; g.add(arco);
    for (let k = -3; k <= 3; k++) {
      const px = k * (largo * 0.11);
      const alto = Math.sqrt(Math.max(0.2, (largo * 0.44) ** 2 - px ** 2));
      const tensor = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, alto, 5), matAcero);
      tensor.position.set(px, 0.95 + alto * 0.5, lz); g.add(tensor);
    }
  }
  return g;
}

/** Estación de «Las Bicis» (sin marcas ajenas): cubierta fresca, tótem limpio y 5 bicicletas 3D ancladas. */
export function crearEstacionBicis({ materialesEmisivos = [] } = {}) {
  const g = new THREE.Group();
  g.name = 'lugar-estacion-las-bicis';

  const base = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.16, 2.8), new THREE.MeshLambertMaterial({ color: '#D6CEB2' }));
  base.position.y = 0.08; base.receiveShadow = true; g.add(base);

  const matTeal = new THREE.MeshLambertMaterial({ color: '#1E8275' });
  const matBici = new THREE.MeshLambertMaterial({ color: '#2EA866' });
  const matRueda = new THREE.MeshLambertMaterial({ color: '#1F2933' });

  for (const px of [-3.1, 3.1]) {
    const poste = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.6, 6), matTeal);
    poste.position.set(px, 1.38, -0.95); poste.castShadow = true; g.add(poste);
  }
  const techo = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.16, 2.3), matTeal);
  techo.position.set(0, 2.72, -0.2); techo.rotation.x = 0.09; techo.castShadow = true; g.add(techo);

  const matTira = new THREE.MeshStandardMaterial({ color: '#E8FFF6', emissive: '#6CE5B1', emissiveIntensity: 0, roughness: 0.3 });
  materialesEmisivos.push(matTira);
  const tira = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.10, 0.12), matTira);
  tira.position.set(0, 2.58, 0.85); g.add(tira);

  for (let i = 0; i < 5; i++) {
    const bx = -2.2 + i * 1.1;
    const bici = new THREE.Group();
    const cuadro = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.44, 0.95), matBici);
    cuadro.position.set(0, 0.55, 0); bici.add(cuadro);
    for (const rz of [-0.42, 0.42]) {
      const r = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.07, 8), matRueda);
      r.rotation.z = Math.PI * 0.5; r.position.set(0, 0.30, rz); bici.add(r);
    }
    bici.position.set(bx, 0.14, 0.25);
    g.add(bici);
  }
  return g;
}

/** Estación elevada estilizada de «El Transporte Público» (sin marcas ajenas) con viaducto y luz nocturna. */
export function crearEstacionTransportePublico({ materialesEmisivos = [] } = {}) {
  const g = new THREE.Group();
  g.name = 'lugar-estacion-transporte-publico';

  const matConcreto = new THREE.MeshLambertMaterial({ color: '#C8CFD4' });
  const matTecho = new THREE.MeshLambertMaterial({ color: '#2F6F8F' });
  const matLuz = new THREE.MeshStandardMaterial({ color: '#FFF5D6', emissive: '#FFD166', emissiveIntensity: 0, roughness: 0.25 });
  materialesEmisivos.push(matLuz);

  for (const px of [-5.2, 0, 5.2]) {
    const pilar = new THREE.Mesh(new THREE.BoxGeometry(1.1, 4.4, 1.4), matConcreto);
    pilar.position.set(px, 2.2, 0); pilar.castShadow = true; g.add(pilar);
  }
  const losa = new THREE.Mesh(new THREE.BoxGeometry(15.5, 0.75, 4.6), matConcreto);
  losa.position.y = 4.55; losa.castShadow = true; g.add(losa);

  const cubierta = new THREE.Mesh(new THREE.BoxGeometry(14.8, 0.28, 5.0), matTecho);
  cubierta.position.y = 7.45; cubierta.castShadow = true; g.add(cubierta);

  for (const px of [-5.8, 5.8]) {
    const sop = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.6, 0.28), matTecho);
    sop.position.set(px, 6.1, 0); g.add(sop);
  }
  const barraLuz = new THREE.Mesh(new THREE.BoxGeometry(13.2, 0.22, 0.35), matLuz);
  barraLuz.position.set(0, 7.22, 1.8); g.add(barraLuz);

  /* Tren limpio estilizado detenido en la plataforma */
  const tren = new THREE.Mesh(new THREE.BoxGeometry(9.6, 2.05, 2.2), new THREE.MeshLambertMaterial({ color: '#FAF6EE' }));
  tren.position.set(0, 5.95, -0.5); tren.castShadow = true; g.add(tren);
  const franja = new THREE.Mesh(new THREE.BoxGeometry(9.64, 0.42, 2.24), new THREE.MeshLambertMaterial({ color: '#2EA866' }));
  franja.position.set(0, 5.55, -0.5); g.add(franja);

  return g;
}

/** Café de esquina colombiano con barra luminosa, sombrillas de terraza y mesitas. */
export function crearCafeEsquina({ materialesEmisivos = [] } = {}) {
  const g = new THREE.Group();
  g.name = 'lugar-cafe-esquina';

  const tarima = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.16, 5.2), new THREE.MeshLambertMaterial({ color: '#B4845C' }));
  tarima.position.y = 0.08; tarima.receiveShadow = true; g.add(tarima);

  const barra = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.5, 2.1), new THREE.MeshLambertMaterial({ color: '#6E4C36' }));
  barra.position.set(0, 1.4, -1.3); barra.castShadow = true; g.add(barra);

  const matFoco = new THREE.MeshStandardMaterial({ color: '#FFF2C6', emissive: '#FFD166', emissiveIntensity: 0, roughness: 0.25 });
  materialesEmisivos.push(matFoco);
  const tira = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.18, 0.18), matFoco);
  tira.position.set(0, 2.45, -0.18); g.add(tira);

  const coloresSomb = ['#E76F51', '#FFD166'];
  for (let i = 0; i < 2; i++) {
    const mx = -1.8 + i * 3.6;
    const palo = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.15, 6), new THREE.MeshLambertMaterial({ color: '#2B3440' }));
    palo.position.set(mx, 1.2, 1.25); g.add(palo);
    const mesa = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.08, 10), new THREE.MeshLambertMaterial({ color: '#FAF6EE' }));
    mesa.position.set(mx, 0.88, 1.25); mesa.castShadow = true; g.add(mesa);
    const somb = new THREE.Mesh(new THREE.ConeGeometry(1.35, 0.45, 8), new THREE.MeshLambertMaterial({ color: coloresSomb[i], flatShading: true }));
    somb.position.set(mx, 2.38, 1.25); somb.castShadow = true; g.add(somb);
  }
  return g;
}

/** Objetos livianos rompibles/volables (cajas de revistas, conos y materas) estilo arcade todo público. */
export class ObjetosRompibles {
  constructor({ alturaSuelo = () => 0 } = {}) {
    this.alturaSuelo = alturaSuelo;
    this.raiz = new THREE.Group();
    this.raiz.name = 'objetos-rompibles';
    this.items = [];
    this.impactosTotales = 0;
  }

  agregar({ tipo = 'caja_revistas', x = 0, z = 0 } = {}) {
    const y0 = this.alturaSuelo(x, z);
    let malla;
    if (tipo === 'cono_vial') {
      malla = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.68, 6), new THREE.MeshLambertMaterial({ color: '#E76F51', flatShading: true }));
      malla.position.set(x, y0 + 0.34, z);
    } else if (tipo === 'matera') {
      malla = new THREE.Group();
      const maceta = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.44, 7), new THREE.MeshLambertMaterial({ color: '#B35C44', flatShading: true }));
      maceta.position.y = 0.22; malla.add(maceta);
      const planta = new THREE.Mesh(new THREE.DodecahedronGeometry(0.34, 0), new THREE.MeshLambertMaterial({ color: '#4E9456', flatShading: true }));
      planta.position.y = 0.60; malla.add(planta);
      malla.position.set(x, y0, z);
    } else {
      malla = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.46, 0.52), new THREE.MeshLambertMaterial({ color: '#E0C097', flatShading: true }));
      malla.position.set(x, y0 + 0.23, z);
    }
    malla.castShadow = true;
    this.raiz.add(malla);

    const item = {
      tipo,
      casaX: x, casaY: malla.position.y, casaZ: z,
      x, y: malla.position.y, z,
      vx: 0, vy: 0, vz: 0,
      vrx: 0, vrz: 0,
      estado: 'intacto',
      tiempoRoto: 0,
      malla
    };
    this.items.push(item);
    return item;
  }

  paso(dt, jugador = { x: 999, z: 999, velocidad: 0 }) {
    const d = Math.min(0.05, Math.max(0, dt));
    for (const it of this.items) {
      const dx = it.x - jugador.x;
      const dz = it.z - jugador.z;
      const dist = Math.hypot(dx, dz);

      if (it.estado === 'intacto' && dist < 1.35 && (jugador.velocidad || 0) > 1.8) {
        it.estado = 'volando';
        it.tiempoRoto = 0;
        const nx = dist > 0.01 ? dx / dist : 1;
        const nz = dist > 0.01 ? dz / dist : 0;
        const imp = Math.min(10, 3.8 + (jugador.velocidad || 4) * 0.45);
        it.vx = nx * imp;
        it.vy = 3.8 + Math.min(3.0, (jugador.velocidad || 4) * 0.25);
        it.vz = nz * imp;
        it.vrx = 8.5;
        it.vrz = -7.0;
        this.impactosTotales++;
      } else if (it.estado === 'volando') {
        it.tiempoRoto += d;
        it.vy -= 13.5 * d;
        it.x += it.vx * d;
        it.y += it.vy * d;
        it.z += it.vz * d;
        const piso = this.alturaSuelo(it.x, it.z) + 0.22;
        if (it.y < piso) {
          it.y = piso;
          it.vy = Math.abs(it.vy) > 1.0 ? Math.abs(it.vy) * 0.35 : 0;
          it.vx *= 0.65;
          it.vz *= 0.65;
          it.vrx *= 0.55;
          it.vrz *= 0.55;
        }
        it.malla.position.set(it.x, it.y, it.z);
        it.malla.rotation.x += it.vrx * d;
        it.malla.rotation.z += it.vrz * d;
        if (it.tiempoRoto > 6.5 && Math.hypot(it.casaX - jugador.x, it.casaZ - jugador.z) > 6) {
          it.estado = 'intacto';
          it.x = it.casaX; it.y = it.casaY; it.z = it.casaZ;
          it.vx = it.vy = it.vz = 0;
          it.malla.position.set(it.casaX, it.casaY, it.casaZ);
          it.malla.rotation.set(0, 0, 0);
        }
      }
    }
  }

  estado() {
    const volando = this.items.filter(i => i.estado === 'volando').length;
    return { total: this.items.length, volando, impactos: this.impactosTotales };
  }
}
