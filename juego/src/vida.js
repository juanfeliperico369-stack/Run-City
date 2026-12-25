/* Run City · la vida de Orbe (pedido del autor del 28‑nov: «partículas, sombras, luces, rebotes, animales: lo que hace la
   realidad verdadera»):
   - las palomas de las plazas y los parques: caminan y picotean; si el repartidor pasa cerca, salen volando, dan unas
     vueltas y vuelven a bajar (la bandada no sale toda a la vez: unas se asustan antes que otras);
   - las gaviotas, que planean en círculos sobre la playa y la costa, y aletean de vez en cuando;
   - las partículas con rebote: papelitos que saltan al recoger una página o entregar un lote (caen girando, rebotan en el
     suelo y se quedan quietos un momento) y el polvo al caer de un salto o al frenar duro.
   Las alas se mueven en el sombreador (atributo aAla), las aves y los papelitos son InstancedMesh: 3 llamadas de dibujo en
   total. Nada se pinta en el suelo. Coordenadas del sector [x, z] con z al norte; la escena pone el norte en −z. */
import { THREE } from './motor.js';

const N_PALOMAS = 32, N_GAVIOTAS = 7, N_PART = 240;
const TAU = Math.PI * 2;
const MOTORES_HUMO = new Set(['moped', 'moto', 'auto', 'camion']);

/* un pájaro de pocas caras: cuerpo, cabeza, cola y dos alas (aAla = 1 en las alas: el sombreador las bate) */
function geometriaAve(cuerpo, ala, pico) {
  const pos = [], col = [], ala1 = [];
  const tri = (a, b, c, k, w = 0) => { for (const v of [a, b, c]) { pos.push(...v); col.push(...k); ala1.push(w ? Math.abs(v[0]) * w : 0); } };
  const C = new THREE.Color(cuerpo), A = new THREE.Color(ala), P = new THREE.Color(pico), c = [C.r, C.g, C.b], aa = [A.r, A.g, A.b], pp = [P.r, P.g, P.b];
  /* el cuerpo: un rombo alargado (mira hacia +z) */
  const n = [0, 0.16, 0.18], s = [0, 0.02, 0.18], cola = [0, 0.1, -0.28], cab = [0, 0.24, 0.3], l = [-0.1, 0.1, 0.02], r = [0.1, 0.1, 0.02];
  tri(n, l, cab, c); tri(n, cab, r, c); tri(s, cab, l, c); tri(s, r, cab, c);
  tri(n, cola, l, c); tri(n, r, cola, c); tri(s, l, cola, c); tri(s, cola, r, c);
  tri([0, 0.24, 0.36], [-0.025, 0.22, 0.3], [0.025, 0.22, 0.3], pp);
  /* las alas: planas, desde el lomo hacia afuera */
  tri([-0.06, 0.14, 0.12], [-0.06, 0.14, -0.1], [-0.42, 0.13, -0.04], aa, 1); tri([0.06, 0.14, 0.12], [0.42, 0.13, -0.04], [0.06, 0.14, -0.1], aa, 1);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('aAla', new THREE.Float32BufferAttribute(ala1, 1));
  g.computeVertexNormals(); return g;
}
function materialAve(T) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  m.onBeforeCompile = sh => {
    sh.uniforms.uT = T;
    sh.vertexShader = 'attribute float aAla;\nattribute vec2 aVuelo;\nuniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n\tfloat bate = sin(uT * mix(9.0, 21.0, aVuelo.x) + aVuelo.y) * mix(0.05, 0.85, aVuelo.x);\n\ttransformed.y += aAla * bate;\n\ttransformed.x *= 1.0 - aAla * (1.0 - aVuelo.x) * 0.55;');
  };
  m.customProgramCacheKey = () => 'ave';
  return m;
}

/* 25‑dic: las estelas de las temporadas, del catálogo: id → [tipo, paleta] */
const ESTELAS_TEMPORADA = {};
export function sumarEstelas(items) { const c = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255); for (const it of items) if (it.cat === 'estela') ESTELAS_TEMPORADA[it.id] = [it.tipo, it.paleta.map(c)]; }
export class Vida {
  constructor({ escena, mundo, calidad = 'media', semilla = 3 }) {
    Object.assign(this, { escena, mundo });
    let a = semilla >>> 0 || 1; this.azar = () => { a = (a * 16807) % 2147483647; return a / 2147483647; };
    this.T = { value: 0 }; this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._s = new THREE.Vector3(); this._p = new THREE.Vector3(); this._e = new THREE.Euler();
    /* las palomas */
    this.palomas = []; this.bandadas = [];
    this.mPalomas = new THREE.InstancedMesh(geometriaAve('#8d939e', '#6f7682', '#d9a441'), materialAve(this.T), N_PALOMAS);
    this.vPalomas = new THREE.InstancedBufferAttribute(new Float32Array(N_PALOMAS * 2), 2); this.mPalomas.geometry.setAttribute('aVuelo', this.vPalomas);
    this.mPalomas.name = 'palomas'; this.mPalomas.castShadow = calidad === 'alta'; this.mPalomas.count = 0; this.mPalomas.frustumCulled = false; escena.add(this.mPalomas);
    /* las gaviotas */
    this.gaviotas = [];
    this.mGaviotas = new THREE.InstancedMesh(geometriaAve('#f4f4f0', '#c9ced4', '#e8b33a'), materialAve(this.T), N_GAVIOTAS);
    this.vGaviotas = new THREE.InstancedBufferAttribute(new Float32Array(N_GAVIOTAS * 2), 2); this.mGaviotas.geometry.setAttribute('aVuelo', this.vGaviotas);
    this.mGaviotas.name = 'gaviotas'; this.mGaviotas.count = 0; this.mGaviotas.frustumCulled = false; escena.add(this.mGaviotas);
    /* las partículas: papelitos (rebotan) y polvo (sube y se deshace) */
    const gp = new THREE.PlaneGeometry(0.22, 0.3);
    this.mPart = new THREE.InstancedMesh(gp, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), N_PART);
    this.mPart.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(N_PART * 3), 3);
    this.mPart.name = 'particulas'; this.mPart.frustumCulled = false; this.mPart.count = N_PART; escena.add(this.mPart);
    this.part = Array.from({ length: N_PART }, () => ({ vida: 0 }));
    for (let i = 0; i < N_PART; i++) { this._m.makeScale(0, 0, 0); this.mPart.setMatrixAt(i, this._m); }
    this.cuenta = { estallidos: 0, rebotes: 0, vuelos: 0, salpicaduras: 0, humos: 0, huellas: 0, estelas: 0 };
  }
  /* Nunca aceptar el último intento si cayó en agua o dentro de un edificio. */
  _sitioPaloma(x, z, radio) {
    for (let k = 0; k < 12; k++) {
      const px = x + (this.azar() - 0.5) * 2 * radio, pz = z + (this.azar() - 0.5) * 2 * radio;
      if (!this.mundo.agua(px, pz) && !this._enEdificio(px, pz)) return [px, pz];
    }
    return null;
  }
  /* una bandada de n palomas alrededor de [x, z] (sobre el suelo firme: ni agua ni dentro de un edificio) */
  bandada(x, z, n = 8, radio = 5) {
    const b = { x, z, n: 0, susto: 0 };
    for (let i = 0; i < n && this.palomas.length < N_PALOMAS; i++) {
      const sitio = this._sitioPaloma(x, z, radio); if (!sitio) break;
      const [px, pz] = sitio;
      this.palomas.push({ b, x: px, z: pz, y: 0, rumbo: this.azar() * TAU, estado: 'suelo', t: this.azar() * 3, vuelo: 0, fase: this.azar() * TAU, vx: 0, vz: 0, vy: 0, miedo: 3.5 + this.azar() * 4, ang: this.azar() * TAU });
      b.n++;
    }
    if (b.n) this.bandadas.push(b); this.mPalomas.count = this.palomas.length; return b;
  }
  /* una bandada que quedó lejos se muda a otra plaza (así hay palomas donde ande el repartidor) */
  moverBandada(b, x, z, radio = 5) {
    const aves = this.palomas.filter(o => o.b === b), sitios = aves.map(() => this._sitioPaloma(x, z, radio));
    if (sitios.some(s => !s)) return false;
    b.x = x; b.z = z;
    for (let i = 0; i < aves.length; i++) {
      const o = aves[i]; [o.x, o.z] = sitios[i];
      o.estado = 'suelo'; o.vuelo = 0; o.y = this._suelo(o.x, o.z);
    }
    return true;
  }
  get centroGaviotas() { const g = this.gaviotas; if (!g.length) return null; return [g.reduce((s, o) => s + o.cx, 0) / g.length, g.reduce((s, o) => s + o.cz, 0) / g.length]; }
  moverGaviotas(x, z) { for (const g of this.gaviotas) { g.cx = x + (this.azar() - 0.5) * 60; g.cz = z + (this.azar() - 0.5) * 60; } }
  /* las gaviotas sobre la costa: giran en círculo alrededor de [x, z] */
  gaviotasEn(x, z, n = N_GAVIOTAS) {
    for (let i = 0; i < n && this.gaviotas.length < N_GAVIOTAS; i++) this.gaviotas.push({ cx: x + (this.azar() - 0.5) * 60, cz: z + (this.azar() - 0.5) * 60, r: 14 + this.azar() * 22, h: 16 + this.azar() * 14, w: (0.18 + this.azar() * 0.12) * (this.azar() < 0.5 ? -1 : 1), a: this.azar() * TAU, fase: this.azar() * TAU, bate: 0 });
    this.mGaviotas.count = this.gaviotas.length;
  }
  _enEdificio(x, z) { for (const o of this.mundo._cerca(this.mundo.rejObs, x, z, 2)) { const h = o.huella; let r = false; for (let i = 0, j = h.length - 1; i < h.length; j = i++) if ((h[i][1] > z) !== (h[j][1] > z) && x < (h[j][0] - h[i][0]) * (z - h[i][1]) / (h[j][1] - h[i][1]) + h[i][0]) r = !r; if (r) return true; } return false; }
  _suelo(x, z) { return this.mundo.superficie(x, z, 999).h; }
  /* partículas por suelo (Ruta 5, referencia Grand Mountain Adventure):
     - tierra café en pasto y tierra, arena dorada en playas, con huellas que quedan en la arena/tierra y se borran suaves;
     - salpicaduras blancas/aguamarina al nadar o llevar la lancha;
     - humo ligero de escape en motos, carros, camiones y avioneta. */
  _rastro(dt, p) {
    if (!p) return;
    const v = p.velocidad || 0, rumbo = p.rumbo || 0;
    /* 1. salpicaduras en el agua (nadando o en la lancha) */
    if ((p.lancha && v > 1.2) || (p.nadando && v > 0.45)) {
      this._acumAgua = (this._acumAgua || 0) + v * dt;
      const paso = p.lancha ? 0.95 : 0.7;
      if (this._acumAgua >= paso) {
        this._acumAgua = 0;
        const yAgua = this.mundo.nivelAgua ? this.mundo.nivelAgua(p.x, p.z) : (p.y ?? this._suelo(p.x, p.z));
        const ax = p.x - Math.sin(rumbo) * (p.lancha ? 1.5 : 0.35), az = p.z - Math.cos(rumbo) * (p.lancha ? 1.5 : 0.35);
        this.estallido('agua', ax, yAgua, az, p.lancha ? 3 : 2);
      }
    } else this._acumAgua = 0;
    /* 2. humo de escape en vehículos de motor y avioneta */
    if ((MOTORES_HUMO.has(p.vehiculo) || p.avioneta) && v > 1.2) {
      this._acumHumo = (this._acumHumo || 0) + dt;
      if (this._acumHumo >= 0.18) {
        this._acumHumo = 0;
        const dist = p.avioneta ? 2.2 : p.vehiculo === 'camion' ? 2.4 : p.vehiculo === 'auto' ? 1.9 : 0.95;
        const hx = p.x - Math.sin(rumbo) * dist, hz = p.z - Math.cos(rumbo) * dist;
        const hy = (p.y != null ? p.y : this._suelo(p.x, p.z)) + (p.avioneta ? 0.65 : 0.35);
        this.estallido('humo', hx, hy, hz, 1);
      }
    } else this._acumHumo = 0;
    /* 3. estela cosmética equipada al moverse rápido (0 llamadas de dibujo extra, respeta menosMovimiento) */
    if (p.estela && p.estela !== 't0' && !p.menosMovimiento && v > 2.2) {
      this._acumEstela = (this._acumEstela || 0) + v * dt;
      const pasoE = p.estela === 't3' || p.estela === 'estela_espuma_mar' || ESTELAS_TEMPORADA[p.estela]?.[0] === 'polvo' ? 0.55 : 0.85;
      if (this._acumEstela >= pasoE) {
        this._acumEstela = 0;
        const ex = p.x - Math.sin(rumbo) * 0.75, ez = p.z - Math.cos(rumbo) * 0.75;
        const ey = (p.y != null ? p.y : this._suelo(p.x, p.z)) + 0.35;
        const extras = {
          ...ESTELAS_TEMPORADA,
          estela_confeti: ['papel', [[0.98, 0.96, 0.93], [0.91, 0.44, 0.32], [1.0, 0.82, 0.40]]],
          estela_guayacan_rosa: ['papel', [[0.96, 0.65, 0.75], [0.91, 0.51, 0.64], [0.98, 0.96, 0.93]]],
          estela_guayacan_oro: ['papel', [[0.96, 0.79, 0.36], [1.0, 0.82, 0.40], [0.91, 0.66, 0.22]]],
          estela_espuma_mar: ['polvo', [[0.65, 0.85, 0.91], [0.98, 0.97, 0.96], [0.18, 0.62, 0.82]]],
          estela_chispas_farol: ['polvo', [[1.0, 0.89, 0.64], [1.0, 0.82, 0.40], [1.0, 0.94, 0.76]]]
        };
        if (extras[p.estela]) {
          const [tipoE, pal] = extras[p.estela];
          this.estallido(tipoE, ex, ey + (tipoE === 'papel' ? 0.1 : -0.1), ez, 2, pal[Math.floor(this.azar() * pal.length)]);
        } else if (p.estela === 't1') this.estallido('polvo', ex, ey - 0.2, ez, 2, [0.92, 0.82, 0.56]);
        else if (p.estela === 't2') {
          const cols = [[0.95, 0.35, 0.24], [0.16, 0.68, 0.84], [0.97, 0.78, 0.22], [0.22, 0.78, 0.48]];
          this.estallido('papel', ex, ey, ez, 2, cols[Math.floor(this.azar() * cols.length)]);
        } else if (p.estela === 't3') {
          this.estallido('polvo', ex, ey, ez, 2, this.azar() < 0.5 ? [0.18, 0.92, 1.0] : [0.96, 0.28, 0.84]);
        } else if (p.estela === 't4') {
          this.estallido('papel', ex, ey + 0.15, ez, 2, [1.0, 0.88, 0.32]);
        }
        this.cuenta.estelas = (this.cuenta.estelas || 0) + 1;
      }
    } else this._acumEstela = 0;
    /* 4. polvo y huellas en arena, tierra café y pasto */
    if (p.enSuelo === false || p.nadando || p.lancha || !(v > 2.2)) { this._acumRastro = 0; this._acumHuella = 0; return; }
    const s = this.mundo.sueloEn ? this.mundo.sueloEn(p.x, p.z) : null; if (!s) return;
    if (s.tipo === 'arena' || s.tipo === 'tierra') {
      this._acumHuella = (this._acumHuella || 0) + v * dt;
      if (this._acumHuella >= 0.9) {
        this._acumHuella = 0;
        const colH = s.tipo === 'arena' ? [0.71, 0.61, 0.43] : [0.38, 0.25, 0.15];
        this.estallido('huella', p.x, this._suelo(p.x, p.z) + 0.04, p.z, 1, colH, rumbo);
      }
    } else this._acumHuella = 0;
    if (!(v > 3)) { this._acumRastro = 0; return; }
    this._acumRastro = (this._acumRastro || 0) + v * dt;
    if (this._acumRastro < 1.2) return;
    this._acumRastro = 0;
    const c = s.tipo === 'arena' ? [0.93, 0.84, 0.62] : s.tipo === 'tierra' ? [0.50, 0.34, 0.21]
      : s.tipo === 'pasto' ? [0.46, 0.48, 0.28] : null;
    if (!c) return;
    this.estallido('polvo', p.x, this._suelo(p.x, p.z), p.z, s.tipo === 'pasto' ? 1 : 2, c);
  }
  estallido(tipo, x, y, z, n = 12, color = null, rumbo = 0) {
    this.cuenta.estallidos++;
    if (tipo === 'agua') this.cuenta.salpicaduras++;
    else if (tipo === 'humo') this.cuenta.humos++;
    else if (tipo === 'huella') this.cuenta.huellas++;
    let k = 0;
    for (let i = 0; i < N_PART && k < n; i++) {
      const q = this.part[i]; if (q.vida > 0) continue; k++;
      const u = this.azar() * TAU;
      if (tipo === 'huella') {
        Object.assign(q, { tipo, x, y: y + 0.02, z, vx: 0, vz: 0, vy: 0, giro: 0, rot: -rumbo, vida: 3.4, vida0: 3.4, quieto: true });
      } else if (tipo === 'agua') {
        const f = 1.0 + this.azar() * 1.9;
        Object.assign(q, { tipo, x, y: y + 0.12, z, vx: Math.cos(u) * f, vz: Math.sin(u) * f, vy: 1.8 + this.azar() * 2.0, giro: (this.azar() - 0.5) * 8, rot: u, vida: 0.55 + this.azar() * 0.3, quieto: false });
        q.vida0 = q.vida;
      } else if (tipo === 'humo') {
        const f = 0.25 + this.azar() * 0.55;
        Object.assign(q, { tipo, x, y, z, vx: Math.cos(u) * f, vz: Math.sin(u) * f, vy: 0.7 + this.azar() * 0.65, giro: (this.azar() - 0.5) * 3, rot: u, vida: 0.85 + this.azar() * 0.45, quieto: false });
        q.vida0 = q.vida;
      } else {
        const f = tipo === 'papel' ? 2.5 + this.azar() * 3.5 : 0.6 + this.azar() * 1.2;
        Object.assign(q, { tipo, x, y: y + (tipo === 'papel' ? 0.6 : 0.1), z, vx: Math.cos(u) * f, vz: Math.sin(u) * f, vy: tipo === 'papel' ? 4 + this.azar() * 3.5 : 0.6 + this.azar() * 0.8, giro: (this.azar() - 0.5) * 14, rot: this.azar() * TAU, vida: tipo === 'papel' ? 2.6 + this.azar() * 1.2 : 0.9 + this.azar() * 0.5, quieto: false });
        q.vida0 = q.vida;
      }
      const c = color || (tipo === 'papel' ? (this.azar() < 0.25 ? [0.95, 0.83, 0.45] : [0.97, 0.95, 0.89])
        : tipo === 'agua' ? (this.azar() < 0.35 ? [0.72, 0.93, 0.98] : [0.94, 0.98, 1.0])
        : tipo === 'humo' ? [0.74, 0.76, 0.79]
        : tipo === 'huella' ? [0.68, 0.58, 0.42]
        : [0.78, 0.72, 0.62]);
      this.mPart.instanceColor.setXYZ(i, c[0], c[1], c[2]);
    }
    this.mPart.instanceColor.needsUpdate = true;
  }
  /* dt: segundos; p: el jugador (x, y, z del sector, rumbo, rapidez y modo) */
  paso(dt, p) {
    dt = Math.min(dt, 0.05); this.T.value += dt;
    this._rastro(dt, p);
    /* las palomas: se asustan si alguien pasa cerca (más lejos si va rápido) */
    for (let i = 0; i < this.palomas.length; i++) {
      const o = this.palomas[i], d = Math.hypot(o.x - p.x, o.z - p.z), umbral = o.miedo + Math.min(6, (p.velocidad || 0) * 0.6);
      if (o.estado === 'suelo') {
        o.y = this._suelo(o.x, o.z);
        o.t -= dt;
        if (o.t <= 0) { o.rumbo += (this.azar() - 0.5) * 2.2; o.t = 0.6 + this.azar() * 2.4; }
        const paso = Math.sin(this.T.value * 5 + o.fase) > 0.3 ? 0.35 : 0;
        const nx = o.x + Math.sin(o.rumbo) * paso * dt, nz = o.z + Math.cos(o.rumbo) * paso * dt;
        if (paso > 0) {
          if (Math.hypot(nx - o.b.x, nz - o.b.z) < 7 && !this.mundo.agua(nx, nz) && !this._enEdificio(nx, nz)) { o.x = nx; o.z = nz; }
          else o.rumbo += Math.PI * 0.7;
        }
        if (d < umbral) { o.estado = 'vuelo'; o.t = 5 + this.azar() * 5; const u = Math.atan2(o.x - p.x, o.z - p.z) + (this.azar() - 0.5); o.vx = Math.sin(u) * 6; o.vz = Math.cos(u) * 6; o.vy = 5 + this.azar() * 2; this.cuenta.vuelos++; }
        o.vuelo = Math.max(0, o.vuelo - dt * 3);
      } else {
        /* en el aire: sube, da vueltas alrededor de su plaza y, cuando se calma y no hay nadie cerca, baja */
        o.vuelo = Math.min(1, o.vuelo + dt * 4);
        o.ang += dt * 0.9; const meta = [o.b.x + Math.sin(o.ang) * 12, o.b.z + Math.cos(o.ang) * 12];
        o.t -= dt;
        const bajar = o.t <= 0 && Math.hypot(o.b.x - p.x, o.b.z - p.z) > 14;
        const hSuelo = this._suelo(o.x, o.z), hMeta = bajar ? hSuelo : hSuelo + 9 + Math.sin(o.fase) * 3;
        o.vx += ((meta[0] - o.x) * 0.6 - o.vx) * dt * 1.5; o.vz += ((meta[1] - o.z) * 0.6 - o.vz) * dt * 1.5; o.vy += ((hMeta - o.y) * 1.2 - o.vy) * dt * 2;
        o.x += o.vx * dt; o.z += o.vz * dt; o.y += o.vy * dt;
        o.rumbo = Math.atan2(o.vx, o.vz);
        if (bajar) {
          const sueloActual = this._suelo(o.x, o.z);
          if (o.y - sueloActual < 0.15) {
            if (!this.mundo.agua(o.x, o.z) && !this._enEdificio(o.x, o.z)) { o.estado = 'suelo'; o.y = sueloActual; o.t = 1 + this.azar() * 2; }
            else { o.y = sueloActual + 0.2; o.vy = Math.max(o.vy, 1); }
          }
        }
      }
      this._p.set(o.x, o.y, -o.z); this._s.setScalar(1.05);
      /* la escena tiene el norte en −z: el rumbo del sector (0 = norte, + hacia el oriente) mira con −z */
      this._e.set(o.estado === 'vuelo' ? -0.25 : 0, Math.PI - o.rumbo, 0); this._q.setFromEuler(this._e);
      this._m.compose(this._p, this._q, this._s); this.mPalomas.setMatrixAt(i, this._m);
      this.vPalomas.setXY(i, o.vuelo, o.fase);
    }
    if (this.palomas.length) { this.mPalomas.instanceMatrix.needsUpdate = true; this.vPalomas.needsUpdate = true; }
    /* las gaviotas: planean y aletean a ratos */
    for (let i = 0; i < this.gaviotas.length; i++) {
      const g = this.gaviotas[i]; g.a += g.w * dt;
      const x = g.cx + Math.sin(g.a) * g.r, z = g.cz + Math.cos(g.a) * g.r, y = g.h + Math.sin(g.a * 2 + g.fase) * 1.5;
      const rumbo = g.a + (g.w > 0 ? Math.PI / 2 : -Math.PI / 2);
      g.bate = Math.max(0.25, Math.sin(this.T.value * 0.5 + g.fase) > 0.6 ? 1 : 0.25);
      this._e.set(0, Math.PI - rumbo, g.w > 0 ? -0.35 : 0.35); this._q.setFromEuler(this._e); this._p.set(x, y, -z); this._s.setScalar(2.1);
      this._m.compose(this._p, this._q, this._s); this.mGaviotas.setMatrixAt(i, this._m); this.vGaviotas.setXY(i, g.bate, g.fase);
    }
    if (this.gaviotas.length) { this.mGaviotas.instanceMatrix.needsUpdate = true; this.vGaviotas.needsUpdate = true; }
    /* las partículas: papel (rebota), agua (salpicadura en arco), humo (sube y se abre), huella (queda en el suelo) y polvo */
    let vivas = 0;
    for (let i = 0; i < N_PART; i++) {
      const q = this.part[i]; if (q.vida <= 0) continue;
      q.vida -= dt; vivas++;
      if (q.vida <= 0) { this._m.makeScale(0, 0, 0); this.mPart.setMatrixAt(i, this._m); continue; }
      let sx = 1, sy = 1, sz = 1;
      if (q.tipo === 'papel') {
        if (!q.quieto) {
          q.vy -= 9.8 * dt; q.vx *= 1 - dt * 0.8; q.vz *= 1 - dt * 0.8; q.vy = Math.max(q.vy, -6);
          q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.rot += q.giro * dt;
          const h = this._suelo(q.x, q.z) + 0.03;
          if (q.y < h) { q.y = h; if (Math.abs(q.vy) > 1.2) { q.vy = -q.vy * 0.38; q.vx *= 0.6; q.vz *= 0.6; q.giro *= 0.5; this.cuenta.rebotes++; } else { q.quieto = true; q.vy = 0; } }
        }
        const esc = Math.min(1, q.vida / 0.5); sx = sy = sz = esc;
        this._e.set(q.quieto ? -Math.PI / 2 : q.rot, q.rot * 0.7, q.quieto ? 0 : q.rot * 0.4);
      } else if (q.tipo === 'huella') {
        const esc = Math.min(1, q.vida / 0.9);
        sx = 1.6 * esc; sy = 2.6 * esc; sz = esc;
        this._e.set(-Math.PI / 2, 0, q.rot);
      } else if (q.tipo === 'agua') {
        q.vy -= 9.8 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.rot += q.giro * dt;
        const t = 1 - q.vida / q.vida0, esc = (0.7 + t * 0.9) * (1 - t);
        sx = esc * 1.4; sy = esc * 1.4; sz = esc;
        this._e.set(q.rot * 0.4, q.rot, 0);
      } else if (q.tipo === 'humo') {
        q.vy += 0.25 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.vx *= 1 - dt * 1.5; q.vz *= 1 - dt * 1.5; q.rot += q.giro * dt;
        const t = 1 - q.vida / q.vida0, esc = (0.9 + t * 2.8) * (1 - t);
        sx = esc * 2.4; sy = esc * 2.2; sz = esc;
        this._e.set(-Math.PI / 2, 0, q.rot);
      } else {
        q.vy -= 0.6 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.vx *= 1 - dt * 2; q.vz *= 1 - dt * 2;
        const t = 1 - q.vida / q.vida0, esc = (0.8 + t * 2.4) * (1 - t);
        sx = esc * 2.6; sy = esc * 2.0; sz = esc;
        this._e.set(-Math.PI / 2, 0, q.rot);
      }
      this._q.setFromEuler(this._e); this._p.set(q.x, q.y, -q.z); this._s.set(sx, sy, sz);
      this._m.compose(this._p, this._q, this._s); this.mPart.setMatrixAt(i, this._m);
    }
    if (vivas || this._habia) this.mPart.instanceMatrix.needsUpdate = true;
    this._habia = vivas > 0; this.vivas = vivas;
  }
  estado() {
    return { palomas: this.palomas.length, volando: this.palomas.filter(o => o.estado === 'vuelo').length, gaviotas: this.gaviotas.length, particulas: this.vivas || 0, bandadas: this.bandadas.map(b => [Math.round(b.x), Math.round(b.z)]), ...this.cuenta };
  }
}
