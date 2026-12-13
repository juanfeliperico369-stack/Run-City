/* Run City · la escena del sin fin (B2 del pedido del autor del 12‑dic): dibuja el corredor de Run Scooter (corredor.js) sobre la
   ruta de verdad. Es común a la carrera de Run City y a la Carrera 3D de EnCicla 3D. El mundo (el valle, sus calles, sus edificios
   y su cielo) lo pone cada juego; aquí va solo lo de la carrera, como en render.js de Run Scooter:
   - los obstáculos con su modelo de Run City a escala real. Los de carril se estrechan a 0,8, como en el original;
   - lo que se mueve: carros, motos, ciclistas, y la gente que trota, camina o patina con su esqueleto;
   - lo que sale volando al estrellarlo, las páginas que giran y los poderes con su halo;
   - las entregas (buzón, muro de afiches o kiosco), con el ícono que flota y lo que se lanza;
   - los animalitos que cruzan, el rival, y el agente de tránsito o el perro que te persigue;
   - los cruces con semáforo que no son del valle, con sus carros;
   - las esquinas de verdad, con los postes y las flechas por los carriles que doblan;
   - las bifurcaciones, los parques y el pórtico de cada edición;
   - las chispas, el polvo y las rayas de velocidad;
   - la ciclovía de 4 carriles del original (Pista), del verde de las ciclorrutas, con sus líneas.
   Cada modelo es una InstancedMesh: una llamada por modelo, sin importar cuántos haya. Un punto de la lógica (s, x, y) va al
   valle con ruta.aMundo y mira hacia donde avanza la ruta: el giro es −rumbo, porque los modelos miran a −Z.
   Nada se pinta en el suelo (pedido del 25‑nov): las flechas, las grietas y las sombras tienen grosor.
   PosturaJugador y CamaraSinFin traen el jugador y la cámara de persecución de Run Scooter (drawPlayer y camera de render.js). */
import * as THREE from '../three.js';
import { Malla, materialPlano, rgb } from '../modelos/malla.js';
import { CIUDAD } from '../modelos/ciudad.js';
import { OBJETOS } from '../modelos/objetos.js';
import { vehiculo, carroTrafico, motoTrafico, motoAgente, ciclistaTrafico, camionDescargando } from '../modelos/vehiculos.js';
import { crearPersonaje, VESTUARIO_BASE } from '../modelos/personaje.js';
import { RS } from './corredor.js';

const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
const mezclar = (a, b, t) => a + (b - a) * t;
const HP = Math.PI / 2;
/* lo que se dibuja alrededor del jugador, en metros de ruta: Run Scooter genera hasta 190 m adelante */
export const ATRAS = 14, ADELANTE = 190;

/* ---------- los modelos ---------- */
/* los que el original estrecha a 0,8 para carriles de 1,6 m (los de la 3.0 ya vienen a la medida) */
const NUEVOS = new Set(['manhole', 'crack', 'bump', 'trash', 'pbike', 'container', 'sand', 'scaff', 'log', 'ice']);
const OBST = { rock: 'roca', cone: 'cono', barrier: 'vallaObra', pothole: 'bache', puddle: 'charco', kiosk: 'kiosco', ramp: 'rampa', jramp: 'rampaChica', bollard: 'bolardos', manhole: 'alcantarilla', crack: 'grieta', bump: 'resalto', trash: 'basura', pbike: 'biciParqueada', container: 'contenedor', sand: 'arena', log: 'tronco', ice: 'hielo', scaff: 'andamio' };
/* los que van pegados al piso: se inclinan con la pendiente de la ruta */
const AL_PISO = new Set(['pothole', 'puddle', 'manhole', 'crack', 'bump', 'sand', 'ice', 'ramp', 'jramp']);
const COLOR_HALO = { magnet: '#ff5a2a', turbo: '#ffc23a', x2: '#ff2fb3', shield: '#39c8ff', gift: '#ff2fb3', clue: '#2dffb3', glide: '#2dffb3', letter: '#ffc23a' };
const COLOR_ENTREGA = { per: '#f4f1e6', rev: '#39c8ff', cor: '#ffc23a', pos: '#ff2fb3', kio: '#2dffb3' };
const DOBLA = '#ffc23a', SIGUE = '#39c8ff';
/* el borde de la vía de 4 carriles (±3,2 m) y un poco más: ahí van los letreros de las salidas */
const BORDE = 4.1;
const LANZA = { per: 'periodico', cor: 'sobre', kio: 'paquete', rev: 'revista', pos: 'revista' };
/* la gente de la ciclovía que trota, camina o patina: un cuerpo con esqueleto (el de los personajes de Run City), con su ropa */
const VESTIDOS = [
  { piel: '#a8754e', camisa: '#c0191c', pantalon: '#2b2b33', casco: '#c0191c', colorPelo: '#1b1410' },
  { piel: '#6b4428', camisa: '#2f8a3f', pantalon: '#1b4459', casco: '#2f8a3f', colorPelo: '#0f0c0a' },
  { piel: '#f0c9a8', camisa: '#ffc23a', pantalon: '#3a3a46', casco: '#1d4e79', colorPelo: '#7a4f2a' },
  { piel: '#c98e62', camisa: '#a42cff', pantalon: '#e8e4c4', casco: '#ff5a2a', colorPelo: '#2b1d14' },
  { piel: '#8d5a3a', camisa: '#39c8ff', pantalon: '#1c1c22', casco: '#f4f1e6', colorPelo: '#1b1410' },
  { piel: '#e0b48c', camisa: '#ff2fb3', pantalon: '#1b4459', casco: '#ffc23a', colorPelo: '#c49a2c' }
].map(v => ({ ...VESTUARIO_BASE, ...v }));
const GENTE = 6;   /* cuántos de cada clase pueden verse a la vez */

/* la rama baja del guayacán (branch de Run Scooter): el tronco a un lado y la rama a la altura de agacharse, sobre los carriles dados */
function rama(lado, carriles) {
  const m = new Malla(), cafe = '#5b4636', hoja = '#3f8a4f', hoja2 = '#2f6e3c', r = RS.rngOf(carriles.length * 7 + lado + 20);
  const tx = lado * 4.4, xs = carriles.map(l => RS.LX(l)), lejos = lado > 0 ? Math.min(...xs) - 0.8 : Math.max(...xs) + 0.8, cerca = lado > 0 ? Math.max(...xs) + 0.8 : Math.min(...xs) - 0.8;
  m.cilindro(tx, 0, 0, 0.32, 4.2, 7, cafe); m.ico(tx, 4.6, 0, 1.7, hoja2, 0, 0.85, r, 0.25);
  /* el guayacán florecido de Medellín: unas flores amarillas en la copa */
  for (let i = 0; i < 7; i++) m.ico(tx + (r() - 0.5) * 2.4, 4.5 + r() * 1.2, (r() - 0.5) * 2.4, 0.32, '#ffd23a', 0.25, 0.8, r, 0.2);
  const largo = Math.abs(tx - lejos); m.en((tx + lejos) / 2, 3.1, 0, 0, 0, HP, 1, 1, 1, q => q.cilindro(0, -largo / 2, 0, 0.15, largo, 6, cafe));
  const ancho = Math.abs(cerca - lejos); m.en((cerca + lejos) / 2, 1.5, 0, 0, 0, HP, 1, 1, 1, q => q.cilindro(0, -ancho / 2, 0, 0.12, ancho, 6, cafe));
  for (const x of [cerca, lejos]) m.caja(x, 2.3, 0, 0.1, 1.6, 0.1, cafe);
  for (let x = Math.min(cerca, lejos) + 0.3; x < Math.max(cerca, lejos); x += 0.62) m.ico(x, 1.42 + r() * 0.12, (r() - 0.5) * 0.3, 0.36 + r() * 0.1, r() < 0.5 ? hoja : hoja2, 0, 0.8, r, 0.3);
  return m;
}
/* la grieta del pavimento, con relieve: la raja y los pedazos levantados (crack de Run Scooter, con semilla fija) */
function grieta() {
  const m = new Malla(), dk = '#121214', gris = '#4a4d54', r = RS.rngOf(331); let x = -0.76, z = 0;
  while (x < 0.76) {
    const nx = Math.min(0.76, x + 0.18 + r() * 0.12), nz = (r() - 0.5) * 0.36;
    m.en((x + nx) / 2, 0.02, (z + nz) / 2, Math.atan2(-(nz - z), nx - x), 0, 0, 1, 1, 1, q => q.caja(0, 0, 0, Math.hypot(nx - x, nz - z) + 0.02, 0.035, 0.07, dk));
    if (r() < 0.4) m.caja(nx, 0.02, nz + 0.12, 0.05, 0.035, 0.2, dk);
    x = nx; z = nz;
  }
  m.caja(0.2, 0.035, -0.15, 0.22, 0.07, 0.16, gris); m.caja(-0.35, 0.03, 0.18, 0.18, 0.06, 0.12, gris); m.caja(0.55, 0.025, 0.1, 0.14, 0.05, 0.1, '#5a5d64');
  return m;
}
/* la ficha de ×2 puntos: un disco magenta con la cifra en relieve */
function fichaX2() {
  const m = new Malla(), mg = '#ff2fb3', bl = '#fff6f9';
  m.en(0, 0, 0, 0, HP, 0, 1, 1, 1, q => q.cilindro(0, -0.03, 0, 0.36, 0.06, 14, mg, 0.8));
  for (const a of [0.785, -0.785]) m.en(-0.12, 0, 0, 0, 0, a, 1, 1, 1, q => q.caja(0, 0, 0, 0.05, 0.24, 0.08, bl, 1));
  const x0 = 0.13;
  m.caja(x0, 0.1, 0, 0.14, 0.04, 0.08, bl, 1); m.caja(x0 + 0.05, 0.05, 0, 0.04, 0.1, 0.08, bl, 1); m.caja(x0, 0, 0, 0.14, 0.04, 0.08, bl, 1);
  m.caja(x0 - 0.05, -0.05, 0, 0.04, 0.1, 0.08, bl, 1); m.caja(x0, -0.1, 0, 0.14, 0.04, 0.08, bl, 1);
  return m;
}
/* el letrero que guía hacia la salida: de pie en el borde de la vía, como los delineadores de curva (chevrones) de las carreteras,
   porque nada va pintado en el suelo (pedido del autor). El tablero es oscuro y las dos flechas, blancas, toman el color de la
   instancia. lado 1 apunta a la derecha y −1 a la izquierda; la cara mira a +z, hacia el que viene */
function flecha(lado) {
  const m = new Malla(), b = '#ffffff';
  m.cilindro(0, 0, 0, 0.045, 1.08, 8, '#3a3f47');
  m.caja(0, 1.38, 0, 0.84, 0.62, 0.05, '#1b1f26');
  for (const dx of [-0.17, 0.17]) for (const sy of [-1, 1]) m.en(lado * dx, 1.38 + sy * 0.125, 0.04, 0, 0, -lado * sy * 0.695, 1, 1, 1, q => q.caja(0, 0, 0, 0.44, 0.11, 0.03, b, 1));
  return m;
}
const marca = () => { const m = new Malla(); m.ico(0, 0, 0, 0.5, '#ffffff', 1); return m; };
const chispa = () => { const m = new Malla(); m.caja(0, 0, 0, 1, 1, 1, '#ffffff', 1); return m; };
/* la bici parqueada: el modelo del jugador con las ruedas puestas (no giran) */
function biciParqueada() {
  const m = vehiculo('bike', '#3b6fa0'), ruedas = m.ruedas.slice(); m.separarRuedas = false; m.ruedas = [];
  for (const r of ruedas) m.rueda(r.centro[0], r.centro[1], r.centro[2], r.radio, r.ancho, r.color, r.seg, r.aro);
  return m;
}
const PODER = { magnet: () => OBJETOS.iman(), turbo: () => OBJETOS.turbo(), x2: fichaX2, shield: () => OBJETOS.escudo(), gift: () => OBJETOS.regalo(), clue: () => OBJETOS.paginaPerdida(), glide: () => OBJETOS.paraguas() };

function modelo(clave) {
  const [k, a = '0', b = ''] = clave.split(':');
  switch (k) {
    case 'rampa': return CIUDAD.rampa(2.4, 6, '#ffc23a');
    case 'rampaChica': return CIUDAD.rampa(1.1, 4, '#ff5a2a');
    case 'grieta': return grieta();
    case 'biciParqueada': return biciParqueada();
    case 'persona': return CIUDAD.persona(+a);
    case 'caseta': return CIUDAD.caseta(+a);
    case 'camion': return camionDescargando(+a);
    case 'carro': return carroTrafico(+a);
    case 'moto': return motoTrafico(+a);
    case 'ciclista': return ciclistaTrafico(+a);
    case 'agente': return motoAgente();
    case 'perro': return CIUDAD.mascota('m1', '#c9935e');
    case 'gato': return CIUDAD.mascota('m2', '#3a3a46');
    case 'rama': return rama(+a, b.split('').map(Number));
    case 'poder': return (PODER[a] || PODER.gift)();
    case 'letra': return OBJETOS.letra(a);
    case 'halo': return OBJETOS.halo(COLOR_HALO[a] || '#ffc23a');
    case 'portico': return CIUDAD.portico(+a);
    case 'poste': return CIUDAD.posteIndicador(+a);
    case 'luz': return CIUDAD.luzSemaforo(+a);
    case 'chev': return flecha(+a < 0 ? -1 : 1);
    case 'marca': return marca();
    case 'chispa': return chispa();
    default: return CIUDAD[k] ? CIUDAD[k]() : OBJETOS[k] ? OBJETOS[k]() : null;
  }
}
/* cuántas instancias caben de cada modelo (el resto, 24) */
const CAP = { pagina: 200, chispa: 220, muro: 70, seto: 70, jardinera: 70, separador: 70, baranda: 70, chev: 64, marca: 24 };
/* los que llevan color por instancia (la geometría es blanca) */
const CON_COLOR = new Set(['chev', 'marca', 'chispa']);
/* lo que se arma al entrar a la carrera, para que nada se trabe la primera vez que aparece */
const PRECARGA = ['roca', 'cono', 'vallaObra', 'bache', 'charco', 'kiosco', 'rampa', 'rampaChica', 'bolardos', 'alcantarilla', 'grieta', 'resalto', 'basura', 'biciParqueada', 'contenedor', 'arena', 'tronco', 'hielo', 'andamio',
  'muro', 'seto', 'jardinera', 'separador', 'baranda', 'talanquera', 'barraTalanquera', 'impulsor', 'pagina', 'chev:-1', 'chev:1', 'marca', 'chispa', 'buzon', 'bandera', 'muroAfiches', 'semaforo', 'luz:0', 'luz:1', 'luz:2',
  'carro:0', 'carro:1', 'carro:2', 'carro:3', 'ciclista:0', 'ciclista:1', 'ciclista:2', 'ciclista:3', 'moto:0', 'persona:0', 'persona:1', 'caseta:0', 'camion:0', 'poste:2', 'letreroBifurcacion',
  'poder:magnet', 'poder:turbo', 'poder:x2', 'poder:shield', 'poder:gift', 'poder:clue', 'halo:magnet', 'halo:turbo', 'halo:x2', 'halo:shield', 'halo:gift', 'halo:clue'];

class Lote {
  constructor(geo, mat, cap, color) {
    this.malla = new THREE.InstancedMesh(geo, mat, cap); this.malla.frustumCulled = false; this.malla.count = 0;
    this.malla.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    if (color) { this.malla.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3).fill(1), 3); this.malla.instanceColor.setUsage(THREE.DynamicDrawUsage); }
    this.cap = cap; this.n = 0;
  }
}

/* ---------- la ciclovía de la carrera: la de road() en models.js de Run Scooter, sobre la ruta de verdad ----------
   Los 4 carriles del original miden 6,4 m, y la ciclorruta del valle lo que mide en la ciudad (casi siempre de 2,5 a 3 m). Sin
   esto, los carriles de las orillas caían en el andén o en la calle y no se leían como carriles. Mientras dura la carrera se
   pone la ciclovía del original. La calzada va del verde de las ciclorrutas (#2e9d55, el de EnCicla y el del valle), con un
   tramo de 4 m un poco más oscuro que el otro, como el original, para sentir la velocidad. Lleva las discontinuas entre
   carriles, la doble del centro y las de los bordes: son parte de la vía, como las del valle (pedido del 25‑nov). Un corte cada
   2 m de ruta; las discontinuas, 2 m pintados cada 4, quietas sobre la ruta */
const PASO = 2, CORTES = Math.ceil((ATRAS + ADELANTE) / PASO) + 2, VERDE = '#2e9d55';
/* [x0, x1, altura sobre la ruta, color (null: la calzada), discontinua] */
const FRANJAS = [[-3.2, 3.2, 0.135, null, false], [-3.12, -3.02, 0.14, '#f4f6f0', false], [3.02, 3.12, 0.14, '#f4f6f0', false],
  [-0.135, -0.065, 0.14, '#e8e4c4', false], [0.065, 0.135, 0.14, '#e8e4c4', false], [-1.65, -1.55, 0.14, '#f4f6f0', true], [1.55, 1.65, 0.14, '#f4f6f0', true]];
class Pista {
  constructor(mat) {
    const v = (CORTES - 1) * FRANJAS.length * 6, nor = new Float32Array(v * 3), g = new THREE.BufferGeometry();
    for (let i = 1; i < nor.length; i += 3) nor[i] = 1;
    this.pos = new Float32Array(v * 3); this.col = new Float32Array(v * 3);
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    g.setAttribute('color', new THREE.BufferAttribute(this.col, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('emisivo', new THREE.BufferAttribute(new Float32Array(v), 1));
    this.malla = new THREE.Mesh(g, mat); this.malla.name = 'sin-fin:ciclovia'; this.malla.frustumCulled = false; this.malla.visible = false; this.malla.receiveShadow = true;
    /* los colores como los de las mallas y los del valle (rgb de malla.js, sin pasarlos a lineal): el mismo verde */
    this.tonos = [rgb(VERDE), rgb(VERDE).map(v => v * 0.955)];
    this.lineas = FRANJAS.map(f => f[3] && rgb(f[3]));
    this.cortes = Array.from({ length: CORTES }, () => ({}));
  }
  /* la ciclovía de s0 a s1 (en metros de ruta) */
  poner(ruta, s0, s1) {
    const a = Math.max(0, Math.floor(s0 / PASO) * PASO), b = Math.min(ruta.L, s1), C = this.cortes, pos = this.pos, col = this.col;
    let n = 0, k = 0, c = null, y = 0;
    /* un vértice: la derecha de la ruta es (hz, −hx), como en RutaReal.aMundo; en Three.js, (x, h, −z) */
    const v = (o, x) => { const i = k * 3; pos[i] = o.x + o.hz * x; pos[i + 1] = o.h + y; pos[i + 2] = o.hx * x - o.z; col[i] = c[0]; col[i + 1] = c[1]; col[i + 2] = c[2]; k++; };
    for (; n < CORTES && a + n * PASO <= b; n++) ruta.en(a + n * PASO, C[n]);
    for (let i = 1; i < n; i++) {
      const p = C[i - 1], q = C[i], j = Math.round(a / PASO) + i - 1, tono = this.tonos[Math.floor(j / 2) & 1];
      for (let f = 0; f < FRANJAS.length; f++) {
        const F = FRANJAS[f], x0 = F[0], x1 = F[1];
        if (F[4] && (j & 1)) continue;
        c = this.lineas[f] || tono; y = F[2];
        /* la cara de arriba es la de adelante (la que se dibuja) */
        v(p, x0); v(q, x1); v(q, x0); v(p, x0); v(p, x1); v(q, x1);
      }
    }
    const g = this.malla.geometry; g.setDrawRange(0, k);
    g.attributes.position.needsUpdate = true; g.attributes.color.needsUpdate = true;
    this.malla.visible = k > 0;
  }
}

/* ---------- la escena ---------- */
export class EscenaSinFin {
  /* escena: la de Three.js del juego. calidad < 0,7 suelta la mitad de las chispas, como el original en celulares modestos */
  constructor({ escena, calidad = 1, emision = 0.42, sombras = false } = {}) {
    this.escena = escena; this.calidad = calidad; this.sombras = sombras; this.ruta = null;
    this.grupo = new THREE.Group(); this.grupo.name = 'sin-fin'; escena.add(this.grupo);
    this.mat = materialPlano({ emision }); this.lotes = new Map(); this.parts = []; this.proy = []; this.cars = [];
    /* la ciclovía: el mismo material, con la misma emisión, y un poco adelante en la profundidad para ganarle a la vía del mundo */
    this.matPista = materialPlano({ emision }); this.matPista.userData.uEmision = this.mat.userData.uEmision;
    /* una sola cara: en una esquina cerrada la orilla de adentro se dobla, y esas caras (de espaldas) no se dibujan en vez de
       salir oscuras con la normal volteada */
    Object.assign(this.matPista, { side: THREE.FrontSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
    this.pista = new Pista(this.matPista); this.grupo.add(this.pista.malla);
    this.gente = { foot: [], skate: [] }; this.usados = { foot: 0, skate: 0 }; this.polX = null;
    this._q = {}; this._p = new THREE.Vector3(); this._e = new THREE.Euler(0, 0, 0, 'YXZ'); this._qt = new THREE.Quaternion(); this._s = new THREE.Vector3();
    this._m = new THREE.Matrix4(); this._b = new THREE.Matrix4(); this._l = new THREE.Matrix4(); this._colores = new Map(); this._cp = new THREE.Color();
  }
  color(hex) { let c = this._colores.get(hex); if (!c) { c = new THREE.Color(hex); this._colores.set(hex, c); } return c; }
  _lote(clave) {
    let L = this.lotes.get(clave);
    if (L === undefined) {
      const m = modelo(clave); L = null;
      if (m) {
        const k = clave.split(':')[0];
        L = new Lote(m.geometria(), this.mat, CAP[k] || 24, CON_COLOR.has(k));
        L.malla.name = 'sin-fin:' + clave; L.malla.castShadow = this.sombras && !CON_COLOR.has(k); this.grupo.add(L.malla);
      }
      this.lotes.set(clave, L);
    }
    return L;
  }
  precargar() { for (const k of PRECARGA) this._lote(k); }
  /* un modelo en (s, x, y) de la lógica, girado (ry, rx, rz en el orden de Run Scooter) y escalado; piso: se inclina con la ruta.
     Devuelve la matriz (para colgarle algo con _colgar) o null si no cupo */
  _poner(clave, s, x, y, ry = 0, rx = 0, rz = 0, kx = 1, ky = kx, kz = kx, color = null, piso = false) {
    const L = this._lote(clave); if (!L || L.n >= L.cap) return null;
    const q = this.ruta.aMundo(s, x, y, this._q);
    this._p.set(q.x, q.h, -q.z);
    this._e.set(rx + (piso ? Math.atan(q.pend) : 0), ry - q.rumbo, rz, 'YXZ'); this._qt.setFromEuler(this._e);
    this._m.compose(this._p, this._qt, this._s.set(kx, ky, kz));
    L.malla.setMatrixAt(L.n, this._m); if (color && L.malla.instanceColor) L.malla.setColorAt(L.n, typeof color === 'string' ? this.color(color) : color);
    L.n++; return this._b.copy(this._m);
  }
  /* algo colgado de otro (la bandera del buzón): la matriz base por la local */
  _colgar(clave, base, x, y, z, ry = 0, rx = 0, rz = 0) {
    const L = this._lote(clave); if (!L || L.n >= L.cap) return;
    this._e.set(rx, ry, rz, 'YXZ'); this._qt.setFromEuler(this._e);
    this._l.compose(this._p.set(x, y, z), this._qt, this._s.set(1, 1, 1));
    L.malla.setMatrixAt(L.n++, this._m.multiplyMatrices(base, this._l));
  }
  /* alguien con esqueleto (trota, camina o patina): del grupo de cuerpos de esa clase */
  _persona(tipo, s, x, y, ry, rapidez, semilla, tiempo, dt) {
    const i = this.usados[tipo]++; if (i >= GENTE) return;
    let p = this.gente[tipo][i];
    if (!p) { p = crearPersonaje({ vestuario: VESTIDOS[(i + (tipo === 'skate' ? 3 : 0)) % VESTIDOS.length], vehiculo: tipo }); p.raiz.name = 'sin-fin:' + tipo; this.grupo.add(p.raiz); this.gente[tipo][i] = p; }
    const q = this.ruta.aMundo(s, x, y, this._q);
    p.raiz.visible = true; p.raiz.position.set(q.x, q.h, -q.z); p.raiz.rotation.set(0, ry - q.rumbo, 0, 'YXZ');
    p.posar({ rapidez, fase: tiempo * rapidez + semilla, tiempo: tiempo + semilla, enSuelo: true, dt });
  }
  /* las chispas de un evento (RN.emit de Run Scooter): n, color, rapidez, tamaño, vida, cuánto suben y su gravedad */
  emitir(n, x, y, s, color, rapidez, tam, vida, sube = 3, grav = 1) {
    if (this.calidad < 0.7) n = Math.ceil(n / 2);
    const c = this.color(color);
    for (let i = 0; i < n && this.parts.length < 140; i++) this.parts.push({ x, y, s, vx: (Math.random() - 0.5) * rapidez, vy: sube * (0.4 + Math.random()), vs: (Math.random() - 0.5) * rapidez, vida, max: vida, c, tam: tam * (0.6 + Math.random() * 0.6), grav, sx: 1, sz: 1 });
  }
  /* lo que un evento suelta en la escena: sus chispas (de jugo()) y, al entregar, lo que sale volando al buzón */
  alEvento(e, j, g) {
    if (j && j.chispas && j.en) { const c = j.chispas; this.emitir(c.n, j.en.x, j.en.y, j.en.s, c.color, c.rapidez, c.tam, c.vida, c.sube, c.grav); }
    if (e.k === 'deliver' && e.a) {
      const d = e.a, P = g.p;
      this.proy.push({ x0: P.x + d.side * 0.3, y0: P.y + 1.4, s0: P.s, x1: d.side * (d.obj === 'kiosko' ? 3.8 : 4.35), y1: d.obj === 'muro' ? 1.5 : 1.3, s1: d.s, t: 0, T: d.T || 0.35, m: LANZA[d.k] || 'revista' });
    }
  }
  /* un cuadro: todo lo del corredor alrededor del jugador */
  dibujar(co, tiempo, dt) {
    const g = co.g; if (!g) return;
    const P = g.p, s0 = P.s - ATRAS, s1 = P.s + ADELANTE, ver = (s, hd = 0) => s + hd > s0 && s - hd < s1;
    this.ruta = co.ruta;
    this.pista.poner(co.ruta, s0, s1);
    for (const L of this.lotes.values()) if (L) L.n = 0;
    this.usados.foot = this.usados.skate = 0;
    /* obstáculos */
    for (const o of g.obs) {
      if ((!o.alive && !o.fly) || !ver(o.s, o.hd + 2)) continue;
      const t = o.t;
      if (t === 'branch') { if (o.vis) this._poner('rama:' + o.vis.side + ':' + o.vis.lanes.join(''), o.s, 0, 0); continue; }
      if (t === 'gate' && !o.fly) { this._poner('talanquera', o.s, o.x, 0, 0, 0, 0, 0.8, 1, 1); this._poner('barraTalanquera', o.s, o.x, RS.gateY(o, g.t), 0, 0, 0, 0.8, 1, 1); continue; }
      if (t === 'pad') { this._poner('impulsor', o.s, o.x, 0.01, 0, 0, 0, 1, 1, 1, null, true); continue; }
      if (t === 'wall' || t === 'rail' || t === 'median') {
        const k = t === 'wall' ? (o.st ? (o.adj ? 'seto' : 'jardinera') : 'muro') : t === 'median' ? 'separador' : 'baranda', a0 = o.s - o.hd, a1 = o.s + o.hd;
        for (let i = Math.max(0, Math.floor((s0 - a0) / 4)); a0 + 4 * i < a1 && a0 + 4 * i < s1; i++) this._poner(k, a0 + 4 * i + 2, o.x, 0);
        continue;
      }
      if (o.T.moving && !o.fly) {
        const giro = o.u < 0 ? Math.PI : 0, c = (o.col | 0) % 4;
        if (t === 'car') this._poner('carro:' + c, o.s, o.x, 0, giro, 0, 0, 0.95, 1, 1);
        else if (o.nk === 5) this._poner('moto:' + c, o.s, o.x, 0, giro);
        else if (o.nk === 0) this._poner('ciclista:' + c, o.s, o.x, 0, giro, 0, 0, 0.9);
        else this._persona(o.nk === 2 ? 'skate' : 'foot', o.s, o.x, 0, giro, o.nk === 3 ? 1.4 : o.nk === 2 ? 4 : 6.5, o.R || 0, tiempo, dt);
        continue;
      }
      let clave, kx = NUEVOS.has(t) ? 1 : 0.8, ry = 0;
      if (t === 'truck') clave = 'camion:' + ((o.col || 0) % 3);
      else if (t === 'stall') { clave = 'caseta:' + ((o.v || 0) % 3); kx = 1; }
      else if (t === 'person') { clave = 'persona:' + ((o.v || 0) % 4); kx = 1; ry = o.ry || 0; }
      else if (o.T.moving) clave = t === 'car' ? 'carro:' + ((o.col | 0) % 4) : 'ciclista:' + ((o.col | 0) % 4);
      else clave = OBST[t];
      if (!clave) continue;
      if (o.fly) {
        /* como en el original, el reloj del vuelo corre al dibujarlo (la lógica lo quita a los 2,5 s) */
        const f = o.fly; f.t += dt; const u = f.t;
        this._poner(clave, o.s + f.vz * u, o.x + f.vx * u, Math.max(0, f.vy * u - RS.GRAV * 0.5 * u * u), f.ry * u, f.rx * u, 0);
      } else this._poner(clave, o.s, o.x, 0, ry, 0, 0, kx, 1, 1, null, AL_PISO.has(t));
    }
    /* entregas: buzones, muros de afiches y kioscos, con el ícono que flota */
    for (const d of g.dels) {
      if (!ver(d.s, 3)) continue;
      const sd = d.side; if (d.done && d.ta == null) d.ta = tiempo;
      const up = d.done ? limitar((tiempo - d.ta - (d.T || 0)) / 0.25, 0, 1) : 0;
      if (d.obj === 'muro') this._poner('muroAfiches', d.s, sd * 4.7, 0, sd > 0 ? 0 : Math.PI);
      else if (d.obj === 'kiosko') {
        this._poner('kiosco', d.s, sd * 4.75, 0, sd > 0 ? -HP : HP); this._poner('persona:' + (d.v % 4), d.s - 1.5, sd * 4.75, 0, sd > 0 ? -HP : HP);
        if (up > 0) for (let i = 0; i < 2; i++) this._poner('paquete', d.s + 0.3 - i * 0.1, sd * 3.75, 0.17 + i * 0.3 * up, i * 0.4);
      } else { const M = this._poner('buzon', d.s, sd * 4.35, 0, 0, 0, 0, sd, 1, 1); if (M) this._colgar('bandera', M, 0.12, 1.22, 0.27, 0, (1 - up) * HP, 0); }
      if (!d.done && !d.miss) this._poner('marca', d.s, sd * 4.35, 3.3 + Math.sin(tiempo * 6) * 0.15, tiempo * 3, 0.6, 0, 0.3, 0.3, 0.3, COLOR_ENTREGA[d.k] || DOBLA);
    }
    /* lo que se lanzó a una entrega: un arco hasta el buzón y un destello al llegar */
    for (let i = this.proy.length - 1; i >= 0; i--) {
      const p = this.proy[i]; p.t += dt; const k = Math.min(1, p.t / p.T);
      if (k >= 1) { this.emitir(8, p.x1, p.y1, p.s1, DOBLA, 3, 0.07, 0.5, 2.5); this.proy.splice(i, 1); continue; }
      this._poner(p.m, mezclar(p.s0, p.s1, k), mezclar(p.x0, p.x1, k), mezclar(p.y0, p.y1, k) + 4.4 * k * (1 - k), tiempo * 12, 0, tiempo * 7);
    }
    /* cruces con semáforo que no son del valle: los dos semáforos, los carros que cruzan en rojo y los que esperan */
    for (const X of g.xs) {
      if (X.real || !ver(X.s, 10)) continue;
      const st = RS.lightAt(X, g.t);
      for (let k = 0; k < 2; k++) { const lx = k ? -3.8 : 3.8, ls = X.s + (k ? 7.4 : -7.4); this._poner('semaforo', ls, lx, 0); this._poner('luz:' + st, ls, lx, 0); }
      for (const c of RS.crossCars(X, g.t, this.cars)) this._poner((c.moto ? 'moto:' : 'carro:') + c.col, c.s, c.x, 0, c.dir > 0 ? -HP : HP);
      if (st !== 2) for (let row = 0; row < 2; row++) { const dir = row ? -1 : 1; this._poner('carro:' + ((X.id + row) % 4), X.s + (row ? 2.2 : -2.2), -dir * 8.8, 0, dir > 0 ? -HP : HP); }
    }
    /* esquinas: los postes de las salidas y las flechas por los carriles que doblan (el 1 a la izquierda, el 4 a la derecha) */
    for (const C of g.corners) {
      if (!ver(C.s, 50)) continue;
      for (const sd of [-1, 1]) if (!C.real || (sd < 0 ? C.izq : C.der)) this._poner('poste:2', C.s - 8.5, sd * 4.7, 0, sd < 0 ? 0 : Math.PI);
      if (!C.done) {
        const pulso = 0.8 + 0.2 * Math.sin(tiempo * 6);
        for (let q = C.s - 46; q < C.s - 4; q += 8) {
          if (!ver(q)) continue;
          if (!C.real || C.izq) this._poner('chev:-1', q, -BORDE, 0, 0, 0, 0, 1, 1, 1, this._cp.set(SIGUE).multiplyScalar(pulso));
          if (!C.real || C.der) this._poner('chev:1', q, BORDE, 0, 0, 0, 0, 1, 1, 1, this._cp.set(DOBLA).multiplyScalar(pulso));
        }
      }
    }
    /* bifurcaciones: el letrero, las flechas por el lado de las entregas y los dos marcadores */
    for (const f of g.forks) {
      if (f.b < s0 || f.a - 40 > s1) continue;
      if (ver(f.a - 4)) this._poner('letreroBifurcacion', f.a - 4, 0, 0);
      const dx = f.dl ? 1.6 : -1.6, pulso = 0.75 + 0.25 * Math.sin(tiempo * 6);
      for (let q = f.a - 36; q < f.a; q += 9) { if (!ver(q)) continue; const sd = Math.sign(dx); this._poner('chev:' + sd, q, sd * BORDE, 0, 0, 0, 0, 1, 1, 1, this._cp.set(DOBLA).multiplyScalar(pulso)); this._poner('chev:' + -sd, q, -sd * BORDE, 0, 0, 0, 0, 1, 1, 1, this._cp.set(SIGUE).multiplyScalar(0.8)); }
      if (ver(f.a - 14)) for (const sd of [-1, 1]) this._poner('marca', f.a - 14, sd * 1.6, 3.6 + Math.sin(tiempo * 3) * 0.15, tiempo * 2, 0, 0, 0.42, 0.42, 0.42, (sd > 0) === !!f.dl ? DOBLA : SIGUE);
    }
    /* parques: el arco de la entrada y el de la salida; las ediciones: su pórtico */
    for (const p of g.parks) for (const s of [p[0], p[1]]) if (ver(s, 2)) this._poner('arcoParque', s, 0, 0);
    for (const sc of g.scen) if (sc.k === 'gate' && ver(sc.s, 2)) this._poner('portico:' + ((RS.ZONES[sc.z] && RS.ZONES[sc.z].bill) || 0), sc.s, 0, 0);
    /* animalitos que cruzan */
    for (const c of g.crs) {
      if (!ver(c.s, 2) || (c.done && Math.abs(c.x) > 6)) continue;
      const b = Math.abs(Math.sin(tiempo * 12)) * 0.1 * (c.t0 >= 0 ? 1 : 0);
      if (c.kind === 'duck') this._poner('patos', c.s, c.x, b * 0.3, c.dir > 0 ? 0 : Math.PI);
      else { const perro = c.kind === 'dog'; this._poner(perro ? 'perro' : 'gato', c.s, c.x, b, c.dir > 0 ? -HP : HP, 0, 0, perro ? 1.1 : 1); }
    }
    /* el rival de turno (patina) con su color encima */
    if (g.riv && ver(g.riv.s, 2)) {
      const R = g.riv; this._persona('skate', R.s, R.x, R.y || 0, 0, 4, R.i * 3, tiempo, dt);
      this._poner('marca', R.s, R.x, (R.y || 0) + 2.35, tiempo * 2, 0.6, 0, 0.24, 0.24, 0.24, (RS.RIV[R.i] && RS.RIV[R.i][1]) || DOBLA);
    }
    /* el agente de tránsito (con su luz que alterna) o el perro que te persigue */
    if (g.pol && P.alive) {
      const c = g.pol, d = Math.min(c.d, 30), sP = P.s - d;
      this.polX = this.polX == null ? P.x : mezclar(this.polX, P.x, Math.min(1, dt * 2.5));
      if (c.k === 'pol') { const r = Math.floor(tiempo * 8) % 2; this._poner('agente', sP, this.polX, 0); this._poner('marca', sP + 0.75, this.polX - 0.16, 1.12, 0, 0, 0, 0.11, 0.11, 0.11, r ? '#ff2a2a' : '#2a6aff'); this._poner('marca', sP + 0.75, this.polX + 0.16, 1.12, 0, 0, 0, 0.11, 0.11, 0.11, r ? '#2a6aff' : '#ff2a2a'); }
      else this._poner('perro', sP, this.polX, Math.abs(Math.sin(tiempo * 14)) * 0.12, 0, 0, 0, 1.1);
    } else this.polX = null;
    /* páginas que giran y poderes con su halo */
    const giro = tiempo * 4;
    for (const c of g.coins) if (c.alive && c.s > P.s - 8 && c.s < P.s + 125) this._poner('pagina', c.s, c.x, c.y, giro + c.s * 0.2, 0, 0, 1.3);
    for (const it of g.items) {
      if (!it.alive || it.s < P.s - 8 || it.s > P.s + 140) continue;
      const y = it.y + Math.sin(tiempo * 3 + it.s) * 0.12, k = it.k === 'glide' ? 0.55 : 1;
      this._poner(it.k === 'letter' ? 'letra:' + (it.ch || 'E') : 'poder:' + it.k, it.s, it.x, y, tiempo * 2, 0, 0, k);
      this._poner('halo:' + it.k, it.s, it.x, y, 0, 0, tiempo * 1.5);
    }
    /* el paraguas que planea */
    if (P.glide > 0 && P.alive) this._poner('poder:glide', P.s, P.x, P.y + 2.25, tiempo * 0.6, Math.sin(tiempo * 2) * 0.08, Math.sin(tiempo * 1.7) * 0.1, 1.35);
    /* chispas, polvo del freno y rayas de velocidad con el turbo */
    if ((P.turbo > 0 || P.boost > 0.4) && P.alive) for (let i = 0; i < (P.turbo > 0 ? 3 : 1); i++) this.parts.push({ x: P.x + (Math.random() - 0.5) * 9, y: Math.random() * 5, s: P.s + 6 + Math.random() * 12, vx: 0, vy: 0, vs: 0, vida: 0.12, max: 0.12, c: this.color('#ffffff'), tam: 0.05, grav: 0, sx: 1, sz: 40 });
    if (P.brake && P.v > 4 && !P.air && P.alive && Math.random() < 0.7) { const h = g.veh.kind === 'h'; this.emitir(1, P.x + (Math.random() - 0.5) * 0.3, 0.06, P.s - 0.25, h ? '#cfc4a8' : '#ffd27a', 1.5, h ? 0.1 : 0.05, 0.35, 1); }
    for (let i = this.parts.length - 1; i >= 0; i--) {
      const p = this.parts[i]; p.vida -= dt; if (p.vida <= 0) { this.parts.splice(i, 1); continue; }
      p.vy -= 9 * p.grav * dt; p.x += p.vx * dt; p.y = Math.max(0.02, p.y + p.vy * dt); p.s += p.vs * dt;
      const k = p.tam * (0.4 + 0.6 * p.vida / p.max);
      this._poner('chispa', p.s, p.x, p.y, 0, 0, 0, k * p.sx, k, k * p.sz, p.c);
    }
    /* se cierra el cuadro */
    for (const L of this.lotes.values()) if (L) { L.malla.count = L.n; L.malla.visible = L.n > 0; if (L.n) { L.malla.instanceMatrix.needsUpdate = true; if (L.malla.instanceColor) L.malla.instanceColor.needsUpdate = true; } }
    for (const tipo of ['foot', 'skate']) for (let i = this.usados[tipo]; i < this.gente[tipo].length; i++) this.gente[tipo][i].raiz.visible = false;
  }
  /* al salir de la carrera: nada queda en el valle */
  ocultar() {
    for (const L of this.lotes.values()) if (L) { L.n = 0; L.malla.count = 0; L.malla.visible = false; }
    for (const tipo of ['foot', 'skate']) for (const p of this.gente[tipo]) p.raiz.visible = false;
    this.pista.malla.visible = false;
    this.parts.length = 0; this.proy.length = 0; this.polX = null;
  }
  destruir() {
    this.ocultar();
    for (const L of this.lotes.values()) if (L) { L.malla.geometry.dispose(); L.malla.dispose(); }
    this.lotes.clear(); this.escena.remove(this.grupo); this.mat.dispose();
    this.pista.malla.geometry.dispose(); this.matPista.dispose();
  }
}

/* ---------- el jugador: la postura de drawPlayer de Run Scooter ---------- */
export class PosturaJugador {
  constructor() { this.cr = 0; this.brk = 0; this.land = 0; this.out = { cuerpo: {} }; }
  alEvento(j) { if (j && j.aterriza) this.land = j.aterriza; }
  /* el alabeo al cambiar de carril, el cabeceo en el aire, los giros y mortales de los trucos, el aplaste al caer, la caída y
     el parpadeo de la invulnerabilidad; y el estado con que se posa el cuerpo (personaje.js) */
  calcular(g, tiempo, dt) {
    const P = g.p, id = g.veh.id, TAU = Math.PI * 2, big = id === 'auto' || id === 'camion', o = this.out;
    this.cr = mezclar(this.cr, P.crouch > 0 ? 1 : P.grind ? 0.45 : 0, Math.min(1, dt * 18));
    this.brk = mezclar(this.brk, P.brake ? 1 : 0, Math.min(1, dt * 10));
    let spin = 0, vspin = 0, vflip = 0, flip = 0;
    if (P.air && !P.trickHit && P.airT > 0.15 && P.alive && !big && P.glide <= 0 && !P.trN) {
      const k = limitar((P.airT - 0.15) / 0.38, 0, 1), e = k * k * (3 - 2 * k) * TAU;
      if (id === 'skate') vflip = e; else if (id === 'scooter' || id === 'long') vspin = e; else if (id !== 'foot' && id !== 'jetpack') spin = e;
    }
    if (P.trN > 0 && P.air && !big) { const k = limitar(P.trT / 0.3, 0, 1), e = k * k * (3 - 2 * k) * TAU; if (P.trN === 1) flip = -e; else spin = e; }
    let muerto = 0, desliza = 0; if (!P.alive) { muerto = Math.min(1.5, P.deadT * 4); desliza = Math.min(3.5, P.deadT * 6); }
    const sq = this.land; this.land = Math.max(0, this.land - dt * 4.5);
    o.alabeo = limitar((RS.LX(P.lane) - P.x) * 0.16, -0.32, 0.32) * (big ? 0.3 : 1);
    o.cabeceo = (P.air ? limitar(-P.vy * 0.012, -0.25, 0.25) : 0) - muerto * 0.2 - (big ? this.brk * 0.03 : 0);
    o.giro = spin; o.mortal = flip; o.giroVehiculo = vspin; o.volteoVehiculo = vflip + muerto * 0.6; o.desliza = desliza;
    o.aplaste = sq > 0.01 ? sq : 0;
    o.visible = !(P.inv > 0 && P.alive && Math.floor(tiempo * 14) % 2);
    const c = o.cuerpo;
    c.rapidez = P.alive ? P.v : 0; c.fase = P.phase || 0; c.tiempo = tiempo; c.enSuelo = !P.air && P.alive; c.agachado = this.cr; c.frenando = !!P.brake; c.freno = this.brk;
    c.giro = limitar((RS.LX(P.lane) - P.x) * 0.8, -2, 2); c.caida = P.alive ? 0 : Math.min(1, muerto); c.dt = dt;
    return o;
  }
}
/* la postura sobre un personaje de personaje.js (raíz, vehículo y posar), ya puesto en su sitio con el rumbo de la ruta */
export function aplicarPostura(modelo, po, rumbo, { menosMovimiento = false, pivote = 0.84 } = {}) {
  const raiz = modelo.raiz;
  raiz.visible = po.visible;
  const mortal = menosMovimiento ? 0 : po.mortal, giro = menosMovimiento ? 0 : po.giro;
  raiz.rotation.set(po.cabeceo + mortal, giro - rumbo, menosMovimiento ? 0 : po.alabeo, 'YXZ');
  if (mortal) {
    /* el mortal gira alrededor de la cadera, no de los pies */
    const v = new THREE.Vector3(0, -pivote, 0).applyEuler(raiz.rotation); raiz.position.x += v.x; raiz.position.y += v.y + pivote; raiz.position.z += v.z;
  }
  if (po.aplaste && !menosMovimiento) { const sq = po.aplaste; raiz.scale.set(1 + 0.1 * sq, 1 - 0.16 * sq, 1 + 0.1 * sq); }
  if (modelo.vehiculo) { modelo.vehiculo.rotation.set(0, menosMovimiento ? 0 : po.giroVehiculo, menosMovimiento ? 0 : po.volteoVehiculo); modelo.vehiculo.position.z = -po.desliza / (modelo.escalaVehiculo || 1); }
  modelo.posar(po.cuerpo);
}

/* ---------- la cámara de persecución de Run Scooter, sobre la ruta de verdad ---------- */
export class CamaraSinFin {
  constructor() { this.camY = 0; this.land = 0; this.shake = 0; this.ojo = null; this.mira = null; this.trans = 1; this._q = {}; this._o = new THREE.Vector3(); this._m = new THREE.Vector3(); }
  /* al entrar: la cámara sale de donde está y llega a la persecución en ~0,8 s */
  empezar(cam) {
    this.trans = 0; this.camY = 0; this.land = 0; this.shake = 0;
    this.ojo = cam.position.clone(); this.mira = cam.getWorldDirection(new THREE.Vector3()).multiplyScalar(10).add(cam.position);
  }
  alEvento(j) { if (!j) return; if (j.temblor) this.shake = Math.max(this.shake, j.temblor); if (j.aterriza) this.land = j.aterriza; }
  /* camera() de render.js: detrás y arriba, mirando 10 m adelante; en vertical se aleja un poco y abre el campo; con la velocidad
     y el turbo se abre más; al caer se hunde; los golpes la sacuden. menosMovimiento quita la sacudida y el cambio de campo */
  poner(cam, co, dt, aspecto, { menosMovimiento = false } = {}) {
    const g = co.g, P = g.p, ruta = co.ruta, k = limitar((1.05 - aspecto) / 0.55, 0, 1);
    this.camY = mezclar(this.camY, P.y, Math.min(1, dt * 6));
    const hf = limitar((this.camY - 2.4) / 2, 0, 1);
    const ex = P.x * 0.72, ey = mezclar(3.15, 3.75, k) + this.camY * mezclar(0.62, 0.92, hf) - this.land * 0.22, ez = mezclar(5.9, 7.3, k);
    const cx = P.x * 0.86, cy = 1.1 + this.camY * mezclar(0.5, 0.86, hf);
    this.land = Math.max(0, this.land - dt * 4.5);
    const hJ = ruta.en(P.s, this._q).h;
    const a = ruta.aMundo(P.s - ez, ex, 0, this._q); this._o.set(a.x, Math.max(a.h, hJ) + ey, -a.z);
    const b = ruta.aMundo(P.s + 10, cx, 0, this._q); this._m.set(b.x, b.h + cy, -b.z);
    if (this.shake > 0) { if (!menosMovimiento) { this._o.x += (Math.random() - 0.5) * this.shake; this._o.y += (Math.random() - 0.5) * this.shake; } this.shake = Math.max(0, this.shake - dt * 2.5); }
    if (!this.ojo) { this.ojo = this._o.clone(); this.mira = this._m.clone(); }
    this.trans = Math.min(1, this.trans + dt / 0.8);
    const t = this.trans * this.trans * (3 - 2 * this.trans), f = 1 - Math.exp(-dt * (3 + 15 * t));
    this.ojo.lerp(this._o, f); this.mira.lerp(this._m, f);
    const fov = menosMovimiento ? mezclar(58, 66, k) : mezclar(58, 66, k) + limitar(P.v - 14, 0, 30) * 0.28 + (P.turbo > 0 ? 6 : 0);
    cam.position.copy(this.ojo); cam.fov += (fov - cam.fov) * Math.min(1, dt * 6); cam.updateProjectionMatrix(); cam.lookAt(this.mira);
  }
}
