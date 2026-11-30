/* Capa visual genérica del tráfico: un solo lote de instancias con un carro de verdad (V3 y B‑R5: nada de juguete). Tiene
 * carrocería con capó, baúl y pasos de rueda, vidrios, farolas, stops y cuatro ruedas con su rin. Va en una sola llamada de
 * dibujo y da sombra.
 * El consumidor actualiza con el estado de RedTrafico y usa huellas() para registrar choques dinámicos. No altera la
 * simulación ni el mapa.
 * Con `suelo` (A‑R8), cada carro se apoya en la vía que se ve, pegada al relieve, y se inclina con la pendiente. La simulación
 * va por la rasante recta, y en las lomas el relieve la supera. Sin `suelo`, va por la rasante, como antes. */
import * as THREE from './three.js';

/* Colores de calle: blancos, platas, grises y negros sobre todo, algo de rojo y de azul oscuro, y el amarillo de los taxis.
   Se repiten según su peso en la mezcla. */
const COLORES = [0xe9e9e4, 0xe9e9e4, 0xdcdcd6, 0xb3b7b9, 0xa4a8ab, 0x6c7176, 0x4a4e53, 0x26292c, 0x1c1e21, 0x7d2020, 0x243853, 0xe0b21c];
/** Las partes del carro (atributo `aParte`): la pintura toma el color de cada carro; las demás, el suyo. */
export const PARTES = { pintura: 0, vidrio: 1, farola: 2, stop: 3, caucho: 4, rin: 5 };
/** El carro de referencia, en metros: cada actor lo escala a su ancho, su largo y su alto. */
export const CARRO = { largo: 4, ancho: 1.8, alto: 1.45, rueda: 0.31, ejes: 1.3, viaRuedas: 0.84 };

/* perfiles laterales [adelante (z), arriba (y)]: la carrocería con los pasos de rueda, y la cabina */
const PERFIL = [[2.0, 0.3], [2.02, 0.62], [1.8, 0.8], [0.8, 0.95], [-1.3, 0.98], [-1.95, 0.92], [-2.0, 0.62], [-1.98, 0.3],
  [-1.7, 0.3], [-1.63, 0.53], [-1.3, 0.67], [-0.97, 0.53], [-0.9, 0.3], [0.9, 0.3], [0.97, 0.53], [1.3, 0.67], [1.63, 0.53], [1.7, 0.3]];
const CABINA = [[0.8, 0.94], [0.05, 1.42], [-0.95, 1.42], [-1.35, 0.97]];

/* extruye un perfil lateral a lo ancho del carro (x), centrado */
function extruir(perfil, ancho, bisel) {
  const forma = new THREE.Shape(perfil.map(([z, y]) => new THREE.Vector2(z, y)));
  const g = new THREE.ExtrudeGeometry(forma, { depth: ancho - 2 * bisel, steps: 1, curveSegments: 1, bevelEnabled: bisel > 0, bevelThickness: bisel, bevelSize: bisel, bevelSegments: 1 });
  g.rotateY(-Math.PI / 2); g.translate(ancho / 2 - bisel, 0, 0);
  return g;
}
const caja = (w, h, l, x, y, z) => new THREE.BoxGeometry(w, h, l).translate(x, y, z);
/* un cilindro acostado a lo ancho, con un vértice justo abajo (lados = 4k + 2): la rueda toca el suelo en un punto */
const cilindro = (r, w, lados, x, y, z) => new THREE.CylinderGeometry(r, r, w, lados, 1, false, Math.PI / lados).rotateZ(Math.PI / 2).translate(x, y, z);

/** La geometría del carro de referencia: una sola malla con posición, normal y `aParte` (una parte por triángulo). */
export function geometriaCarro() {
  const piezas = [], { ancho, rueda, ejes, viaRuedas } = CARRO;
  piezas.push([extruir(PERFIL, ancho, 0.035), PARTES.pintura]);
  /* la cabina: el techo plano es pintura y el resto (parabrisas, ventanas y vidrio de atrás) es vidrio */
  piezas.push([extruir(CABINA, ancho * 0.84, 0), n => n.y > 0.95 ? PARTES.pintura : PARTES.vidrio]);
  for (const x of [-0.62, 0.62]) { piezas.push([caja(0.36, 0.12, 0.08, x, 0.7, 1.97), PARTES.farola]); piezas.push([caja(0.3, 0.12, 0.06, x * 1.06, 0.78, -1.99), PARTES.stop]); }
  for (const x of [-viaRuedas, viaRuedas]) for (const z of [-ejes, ejes]) {
    piezas.push([cilindro(rueda, 0.21, 14, x, rueda, z), PARTES.caucho]);
    piezas.push([cilindro(0.2, 0.02, 10, x + Math.sign(x) * 0.1, rueda, z), PARTES.rin]);
  }
  const pos = [], nor = [], parte = [], a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), ab = new THREE.Vector3();
  for (const [g0, p] of piezas) {
    const g = g0.index ? g0.toNonIndexed() : g0, P = g.attributes.position.array;
    for (let i = 0; i < P.length; i += 9) {
      a.fromArray(P, i); b.fromArray(P, i + 3); c.fromArray(P, i + 6);
      n.subVectors(c, b).cross(ab.subVectors(a, b)).normalize();
      const k = typeof p === 'function' ? p(n) : p;
      for (let j = 0; j < 9; j++) pos.push(P[i + j]);
      for (let j = 0; j < 3; j++) { nor.push(n.x, n.y, n.z); parte.push(k); }
    }
    if (g !== g0) g.dispose(); g0.dispose();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('aParte', new THREE.Float32BufferAttribute(parte, 1));
  g.computeBoundingSphere();
  return g;
}

/* el material: la pintura con el color de cada carro (instanceColor) y las demás partes con el suyo; `uLuces` (0 de día)
   enciende las farolas y los stops, para la noche (A‑R1) */
function materialCarro() {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.42, metalness: 0 }), uLuces = { value: 0 };
  m.userData.uLuces = uLuces;
  m.onBeforeCompile = s => {
    s.uniforms.uLuces = uLuces;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aParte;\nflat varying float vParte;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvParte = aParte;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nflat varying float vParte;\nuniform float uLuces;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        float parteC = floor(vParte + 0.5);
        if (parteC == 1.0) diffuseColor.rgb = vec3(0.035, 0.05, 0.065);
        else if (parteC == 2.0) diffuseColor.rgb = vec3(0.86, 0.87, 0.84);
        else if (parteC == 3.0) diffuseColor.rgb = vec3(0.42, 0.03, 0.03);
        else if (parteC == 4.0) diffuseColor.rgb = vec3(0.035, 0.035, 0.04);
        else if (parteC == 5.0) diffuseColor.rgb = vec3(0.5, 0.52, 0.54);`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        if (parteC == 1.0) roughnessFactor = 0.12; else if (parteC == 4.0) roughnessFactor = 0.92; else if (parteC == 5.0) roughnessFactor = 0.35;`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        if (parteC == 2.0) totalEmissiveRadiance += vec3(0.95, 0.92, 0.8) * uLuces; else if (parteC == 3.0) totalEmissiveRadiance += vec3(0.85, 0.05, 0.03) * uLuces;`);
  };
  m.customProgramCacheKey = () => 'carro-1';
  return m;
}

/** Dónde se apoya el carro: lee el suelo bajo las ruedas de adelante y de atrás y en el centro. Sube a la altura media de las
 * ruedas y se inclina con su diferencia. Nunca queda por debajo de la rasante, ni deja que una cresta le atraviese el piso
 * (el bajo del carro va a 0,3 m). Una lectura que no sirve (fuera de la vía, sin relieve cargado, o un puente a más de
 * 1,5 m) se queda con la rasante. */
export function apoyoVehiculo(a, suelo) {
  if (!suelo) return { y: a.y, cabeceo: 0 };
  const m = a.largo_m * CARRO.ejes / CARRO.largo, fx = Math.sin(a.rumbo) * m, fz = Math.cos(a.rumbo) * m;
  const leer = (px, pz) => { const v = suelo(px, pz, a.y); return Number.isFinite(v) && Math.abs(v - a.y) < 1.5 ? v : a.y; };
  const d = leer(a.x + fx, a.z + fz), t = leer(a.x - fx, a.z - fz), c = leer(a.x, a.z);
  return { y: Math.max(a.y, (d + t) / 2, c - 0.2), cabeceo: Math.atan2(d - t, 2 * m) };
}
const altoDe = largo => Math.min(2.1, Math.max(1.35, largo * 0.34));

export class CapaTrafico {
  constructor({ tope = 128, marco = null } = {}) {
    if (!Number.isInteger(tope) || tope < 1 || tope > 2048) throw RangeError('Tope inválido');
    this.marco = marco; this.tope = tope; this.raiz = new THREE.Group(); this.raiz.name = 'Trafico'; this.actores = []; this.cerrada = false;
    this.geometria = geometriaCarro(); this.material = materialCarro();
    const carros = new THREE.InstancedMesh(this.geometria, this.material, tope);
    carros.name = 'Carros'; carros.count = 0; carros.frustumCulled = false; carros.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.raiz.add(carros); this.lotes = [carros];
    this.color = new THREE.Color(); this.euler = new THREE.Euler(0, 0, 0, 'YXZ'); this.giro = new THREE.Quaternion(); this.m = new THREE.Matrix4();
    this.v = new THREE.Vector3(); this.e = new THREE.Vector3();
  }
  /** Las farolas y los stops encendidos (0 de día, 1 de noche). */
  luces(v) { if (!Number.isFinite(v)) throw RangeError('Luces inválidas'); this.material.userData.uLuces.value = Math.min(1, Math.max(0, v)); }
  actualizar(actores, { x = 0, z = 0, radio = 400, suelo = null } = {}) {
    if (this.cerrada) throw Error('Capa cerrada');
    if (![x, z, radio].every(Number.isFinite) || radio < 0) throw RangeError('Vista inválida');
    if (suelo !== null && typeof suelo !== 'function') throw RangeError('Suelo inválido');
    const seleccion = actores.filter(a => Math.hypot(a.x - x, a.z - z) <= radio).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z) || a.id.localeCompare(b.id)).slice(0, this.tope);
    const ids = new Set();
    for (const a of seleccion) { if (typeof a.id !== 'string' || ids.has(a.id) || ![a.x, a.y, a.z, a.rumbo, a.ancho_m, a.largo_m].every(Number.isFinite) || a.ancho_m <= 0 || a.largo_m <= 0) throw RangeError('Actor visual inválido'); ids.add(a.id); }
    /* lo que se dibuja (y las huellas) va donde el carro se apoya */
    this.actores = seleccion.map(a => ({ ...a, ...apoyoVehiculo(a, suelo) }));
    const [carros] = this.lotes;
    for (const [i, a] of this.actores.entries()) {
      // Los actores y sus huellas siguen en datos; las matrices de instancia son de render, con escala positiva.
      const p = this.marco ? this.marco.punto(a) : a, rumbo = this.marco ? this.marco.rumbo(a.rumbo) : a.rumbo;
      this.m.compose(this.v.set(p.x, p.y, p.z), this.giro.setFromEuler(this.euler.set(-a.cabeceo, rumbo, 0, 'YXZ')), this.e.set(a.ancho_m / CARRO.ancho, altoDe(a.largo_m) / CARRO.alto, a.largo_m / CARRO.largo));
      carros.setMatrixAt(i, this.m);
      const hash = [...a.id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 0);
      carros.setColorAt(i, this.color.set(COLORES[hash % COLORES.length]));
    }
    carros.count = seleccion.length; carros.instanceMatrix.needsUpdate = true; if (carros.instanceColor) carros.instanceColor.needsUpdate = true;
    return { visibles: seleccion.length, omitidos: actores.length - seleccion.length, lotes: seleccion.length ? 1 : 0 };
  }
  huellas() {
    return this.actores.map(a => {
      const c = Math.cos(a.rumbo), s = Math.sin(a.rumbo), w = a.ancho_m / 2, l = a.largo_m / 2;
      return { id: 'trafico:' + a.id, huella: [[-w, -l], [w, -l], [w, l], [-w, l]].map(([x, z]) => [a.x + c * x + s * z, a.z - s * x + c * z]), base_m: a.y, altura_m: altoDe(a.largo_m) };
    });
  }
  cerrar() { if (this.cerrada) return; this.cerrada = true; this.raiz.removeFromParent(); for (const o of this.lotes) o.dispose(); this.raiz.clear(); this.geometria.dispose(); this.material.dispose(); this.actores = []; }
}
