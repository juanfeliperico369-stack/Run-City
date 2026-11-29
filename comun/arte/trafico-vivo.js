/* Run City · comun/arte/trafico-vivo.js — tráfico urbano 3D con 5 tipos de vehículos colombianos/editoriales (sin marcas),
   faros delanteros nocturnos, stops rojos que se encienden al frenar, distancia de seguridad y respeto real al semáforo y al jugador. */
import * as THREE from '../three.js';

const COLORES_COMPACTO = ['#2E86AB', '#E76F51', '#52B788', '#F4C95D', '#7B68A6'];

function crearMallaVehiculo(tipo, { color = null, materialesEmisivos = [] } = {}) {
  const g = new THREE.Group();
  g.name = 'vehiculo-' + tipo;

  const matRueda = new THREE.MeshLambertMaterial({ color: '#1F262E', flatShading: true });
  const matFaro = new THREE.MeshStandardMaterial({ color: '#FFF7DC', emissive: '#FFE8A3', emissiveIntensity: 0, roughness: 0.25 });
  const matFreno = new THREE.MeshStandardMaterial({ color: '#8A2323', emissive: '#FF3B30', emissiveIntensity: 0.1, roughness: 0.3 });
  const matVidrio = new THREE.MeshLambertMaterial({ color: '#273D52' });
  materialesEmisivos.push(matFaro);

  if (tipo === 'ciclista_vecino') {
    const cuadro = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.42, 1.05), new THREE.MeshLambertMaterial({ color: color || '#0E6378' }));
    cuadro.position.y = 0.52; cuadro.castShadow = true; g.add(cuadro);
    const ruedas = [];
    for (const rz of [-0.46, 0.46]) {
      const r = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.08, 10), matRueda);
      r.rotation.z = Math.PI * 0.5;
      r.position.set(0, 0.32, rz);
      g.add(r);
      ruedas.push(r);
    }
    const ciclista = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.56, 0.28), new THREE.MeshLambertMaterial({ color: '#FFD166' }));
    ciclista.position.set(0, 1.02, -0.05); ciclista.rotation.x = 0.22; ciclista.castShadow = true; g.add(ciclista);
    const casco = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), new THREE.MeshLambertMaterial({ color: '#E76F51' }));
    casco.position.set(0, 1.44, 0.04); g.add(casco);
    g.userData = { matFreno, ruedas, largo: 1.5 };
    return g;
  }

  const specs = {
    bus_orbe: { ancho: 2.35, alto: 2.55, largo: 7.4, color: color || '#0E6378', franja: '#FAF6EE', cabina: false },
    taxi_amarillo: { ancho: 1.78, alto: 1.38, largo: 4.1, color: color || '#F4C430', franja: '#1F2933', cabina: true },
    furgon_emsay: { ancho: 1.92, alto: 1.95, largo: 4.9, color: color || '#FAF6EE', franja: '#E76F51', cabina: false },
    compacto_barrio: { ancho: 1.76, alto: 1.35, largo: 3.9, color: color || COLORES_COMPACTO[0], franja: '#FAF6EE', cabina: true }
  };
  const s = specs[tipo] || specs.compacto_barrio;

  const chasis = new THREE.Mesh(
    new THREE.BoxGeometry(s.ancho, s.cabina ? 0.68 : s.alto * 0.78, s.largo),
    new THREE.MeshLambertMaterial({ color: s.color, flatShading: true })
  );
  chasis.position.y = 0.34 + (s.cabina ? 0.34 : s.alto * 0.39);
  chasis.castShadow = true; chasis.receiveShadow = true; g.add(chasis);

  const franja = new THREE.Mesh(
    new THREE.BoxGeometry(s.ancho + 0.04, 0.24, s.largo * 0.94),
    new THREE.MeshLambertMaterial({ color: s.franja })
  );
  franja.position.y = s.cabina ? 0.68 : 1.15;
  g.add(franja);

  if (s.cabina) {
    const cabina = new THREE.Mesh(
      new THREE.BoxGeometry(s.ancho * 0.84, 0.62, s.largo * 0.52),
      new THREE.MeshLambertMaterial({ color: s.color, flatShading: true })
    );
    cabina.position.set(0, 1.30, -0.15); cabina.castShadow = true; g.add(cabina);
    const vidrio = new THREE.Mesh(new THREE.BoxGeometry(s.ancho * 0.86, 0.42, s.largo * 0.44), matVidrio);
    vidrio.position.set(0, 1.32, -0.15); g.add(vidrio);
    if (tipo === 'taxi_amarillo') {
      const letrero = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.18), new THREE.MeshStandardMaterial({ color: '#FFF4CC', emissive: '#FFD166', emissiveIntensity: 0.5 }));
      letrero.position.set(0, 1.68, 0.12); g.add(letrero);
    }
  } else {
    const parabrisas = new THREE.Mesh(new THREE.BoxGeometry(s.ancho * 0.86, 0.72, 0.10), matVidrio);
    parabrisas.position.set(0, s.alto * 0.66, s.largo * 0.5 + 0.01); g.add(parabrisas);
    const ventLat = new THREE.Mesh(new THREE.BoxGeometry(s.ancho + 0.03, 0.62, s.largo * 0.72), matVidrio);
    ventLat.position.set(0, s.alto * 0.68, -0.1); g.add(ventLat);
  }

  const ruedas = [];
  const ejeZ = s.largo * 0.34;
  const ejeX = s.ancho * 0.48;
  for (const rx of [-ejeX, ejeX]) {
    for (const rz of [-ejeZ, ejeZ]) {
      const r = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 10), matRueda);
      r.rotation.z = Math.PI * 0.5;
      r.position.set(rx, 0.34, rz);
      g.add(r);
      ruedas.push(r);
    }
  }

  for (const fx of [-s.ancho * 0.34, s.ancho * 0.34]) {
    const faro = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.08), matFaro);
    faro.position.set(fx, 0.66, s.largo * 0.5 + 0.02); g.add(faro);
    const stop = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.16, 0.08), matFreno);
    stop.position.set(fx, 0.66, -s.largo * 0.5 - 0.02); g.add(stop);
  }

  g.userData = { matFreno, ruedas, largo: s.largo };
  return g;
}

export class TraficoVivo {
  constructor({ alturaSuelo = () => 0, paradasSemaforo = [], materialesEmisivos = [] } = {}) {
    this.alturaSuelo = alturaSuelo;
    this.paradasSemaforo = paradasSemaforo;
    this.materialesEmisivos = materialesEmisivos;
    this.raiz = new THREE.Group();
    this.raiz.name = 'trafico-vivo';
    this.vehiculos = [];
    this.metricas = { frenadasSemaforo: 0, cedidasJugador: 0, distanciasSeguras: 0 };
  }

  agregarVehiculo({ tipo = 'compacto_barrio', ruta, velocidadMax = 7.5, color = null, indiceInicial = 0 } = {}) {
    const malla = crearMallaVehiculo(tipo, { color, materialesEmisivos: this.materialesEmisivos });
    const ini = ruta[indiceInicial % ruta.length];
    const y = this.alturaSuelo(ini[0], ini[1]);
    malla.position.set(ini[0], y, ini[1]);
    this.raiz.add(malla);
    const v = {
      id: 'veh_' + (this.vehiculos.length + 1),
      tipo,
      ruta,
      indice: (indiceInicial + 1) % ruta.length,
      x: ini[0], y, z: ini[1],
      rumbo: 0,
      velocidadMax,
      velocidad: velocidadMax * 0.5,
      estado: 'circula',
      frenando: false,
      malla
    };
    this.vehiculos.push(v);
    return v;
  }

  paso(dt, { luzSemaforo = 'verde', jugador = { x: 999, z: 999 }, noche = 0 } = {}) {
    const d = Math.min(0.05, Math.max(0, dt));

    for (let i = 0; i < this.vehiculos.length; i++) {
      const v = this.vehiculos[i];
      const meta = v.ruta[v.indice];
      const mx = meta[0] - v.x;
      const mz = meta[1] - v.z;
      const md = Math.hypot(mx, mz);
      const dirX = md > 0.01 ? mx / md : Math.sin(v.rumbo);
      const dirZ = md > 0.01 ? mz / md : Math.cos(v.rumbo);

      let objetivoVel = v.velocidadMax;
      let nuevoEstado = 'circula';

      /* 1. Respeto al jugador: cede el paso si está por delante en un cono frontal de 5.5 m */
      const dxJ = jugador.x - v.x;
      const dzJ = jugador.z - v.z;
      const distJ = Math.hypot(dxJ, dzJ);
      const proyJ = dxJ * dirX + dzJ * dirZ;
      const latJ = Math.abs(-dxJ * dirZ + dzJ * dirX);
      if (proyJ > 0.4 && proyJ < 5.5 + v.malla.userData.largo * 0.4 && latJ < 2.1 && distJ < 8) {
        objetivoVel = 0;
        nuevoEstado = 'ceder_paso';
        if (v.estado !== 'ceder_paso') this.metricas.cedidasJugador++;
      }

      /* 2. Semáforo en rojo: detenerse limpiamente antes de la línea de parada */
      if (objetivoVel > 0 && luzSemaforo === 'rojo') {
        for (const p of this.paradasSemaforo) {
          const px = p[0] - v.x;
          const pz = p[1] - v.z;
          const proyP = px * dirX + pz * dirZ;
          const latP = Math.abs(-px * dirZ + pz * dirX);
          if (proyP > 0.2 && proyP < 4.5 + v.malla.userData.largo * 0.45 && latP < 2.6) {
            objetivoVel = 0;
            nuevoEstado = 'detenido_semaforo';
            if (v.estado !== 'detenido_semaforo') this.metricas.frenadasSemaforo++;
            break;
          }
        }
      }

      /* 3. Distancia segura con otros vehículos delante */
      if (objetivoVel > 0) {
        for (let j = 0; j < this.vehiculos.length; j++) {
          if (i === j) continue;
          const o = this.vehiculos[j];
          const ox = o.x - v.x;
          const oz = o.z - v.z;
          const proyO = ox * dirX + oz * dirZ;
          const latO = Math.abs(-ox * dirZ + oz * dirX);
          const minSep = (v.malla.userData.largo + o.malla.userData.largo) * 0.5 + 2.8;
          if (proyO > 0 && proyO < minSep && latO < 2.0) {
            objetivoVel = Math.min(objetivoVel, Math.max(0, o.velocidad * 0.6));
            nuevoEstado = 'distancia_segura';
            if (v.estado !== 'distancia_segura') this.metricas.distanciasSeguras++;
            break;
          }
        }
      }

      const acel = objetivoVel < v.velocidad ? 12.0 : 5.5;
      v.frenando = objetivoVel < v.velocidad - 0.3 || objetivoVel === 0;
      if (v.velocidad < objetivoVel) v.velocidad = Math.min(objetivoVel, v.velocidad + acel * d);
      else v.velocidad = Math.max(objetivoVel, v.velocidad - acel * d);
      v.estado = nuevoEstado;

      if (md < 0.8) {
        v.indice = (v.indice + 1) % v.ruta.length;
      } else if (v.velocidad > 0.02) {
        const pasoM = Math.min(md, v.velocidad * d);
        v.x += dirX * pasoM;
        v.z += dirZ * pasoM;
        v.rumbo = Math.atan2(dirX, dirZ);
      }

      v.y = this.alturaSuelo(v.x, v.z);
      v.malla.position.set(v.x, v.y, v.z);
      v.malla.rotation.y = v.rumbo;

      for (const r of v.malla.userData.ruedas) r.rotation.x += v.velocidad * d * 2.4;
      v.malla.userData.matFreno.emissiveIntensity = v.frenando ? 1.8 : (noche > 0.25 ? 0.55 : 0.1);
    }
  }

  estado() {
    const porEstado = {};
    let frenando = 0;
    for (const v of this.vehiculos) {
      porEstado[v.estado] = (porEstado[v.estado] || 0) + 1;
      if (v.frenando) frenando++;
    }
    return { total: this.vehiculos.length, frenando, porEstado, metricas: { ...this.metricas } };
  }
}
