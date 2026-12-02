/* Run City · la vida de Orbe (pedido del autor del 28‑nov: «partículas, sombras, luces, rebotes, animales: lo que hace la
   realidad verdadera»):
   - las palomas de las plazas y los parques: caminan y picotean; si el repartidor pasa cerca, salen volando, dan unas
     vueltas y vuelven a bajar (la bandada no sale toda a la vez: unas se asustan antes que otras);
   - las gaviotas, que planean en círculos sobre la playa y la costa, y aletean de vez en cuando;
   - las partículas con rebote: papelitos que saltan al recoger una página o entregar un lote (caen girando, rebotan en el
     suelo y se quedan quietos un momento) y el polvo al caer de un salto o al frenar duro;
   - según lo que se pisa (2‑dic, ruta 5): el polvo del color del suelo en tierra, arena o pasto; las salpicaduras al nadar y la
     estela de la lancha ('agua': gotas que caen y se pierden en el agua); el humo del escape de la moto, el auto y el camión al
     arrancar o en marcha lenta, y el de la avioneta al estrellarse ('humo': sube despacio y se abre).
   Las alas se mueven en el sombreador (atributo aAla), las aves y los papelitos son InstancedMesh: 3 llamadas de dibujo en
   total. Nada se pinta en el suelo. Coordenadas del sector [x, z] con z al norte; la escena pone el norte en −z. */
import { THREE } from './motor.js';

const N_PALOMAS = 32, N_GAVIOTAS = 7, N_PART = 180;
const TAU = Math.PI * 2;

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
    this.cuenta = { estallidos: 0, rebotes: 0, vuelos: 0 };
  }
  /* una bandada de n palomas alrededor de [x, z] (sobre el suelo firme: ni agua ni dentro de un edificio) */
  bandada(x, z, n = 8, radio = 5) {
    const b = { x, z, n: 0, susto: 0 };
    for (let i = 0; i < n && this.palomas.length < N_PALOMAS; i++) {
      let px = x, pz = z;
      for (let k = 0; k < 6; k++) { px = x + (this.azar() - 0.5) * 2 * radio; pz = z + (this.azar() - 0.5) * 2 * radio; if (!this.mundo.agua(px, pz) && !this._enEdificio(px, pz)) break; }
      this.palomas.push({ b, x: px, z: pz, y: 0, rumbo: this.azar() * TAU, estado: 'suelo', t: this.azar() * 3, vuelo: 0, fase: this.azar() * TAU, vx: 0, vz: 0, vy: 0, miedo: 3.5 + this.azar() * 4, ang: this.azar() * TAU });
      b.n++;
    }
    this.bandadas.push(b); this.mPalomas.count = this.palomas.length; return b;
  }
  /* una bandada que quedó lejos se muda a otra plaza (así hay palomas donde ande el repartidor) */
  moverBandada(b, x, z, radio = 5) {
    b.x = x; b.z = z;
    for (const o of this.palomas) if (o.b === b) {
      for (let k = 0; k < 6; k++) { o.x = x + (this.azar() - 0.5) * 2 * radio; o.z = z + (this.azar() - 0.5) * 2 * radio; if (!this.mundo.agua(o.x, o.z) && !this._enEdificio(o.x, o.z)) break; }
      o.estado = 'suelo'; o.vuelo = 0; o.y = this._suelo(o.x, o.z);
    }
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
  /* el rastro del suelo (ruta 5 del reparto, con la idea de las nubes de nieve de Grand Mountain Adventure): quien rueda o
     corre por tierra, arena o pasto levanta un poco de lo que pisa, del color de ese suelo. En la vía, el andén y el agua,
     nada. Va cada ~1,2 m recorridos y solo desde 3 m/s, así que caminando no ensucia */
  _rastro(dt, p) {
    if (!p) return;
    const v = p.velocidad || 0, r = p.rumbo || 0, acel = dt > 0 ? (v - (this._vAntes ?? v)) / dt : 0; this._vAntes = v;
    /* el humo del escape (los de motor): al arrancar, una bocanada cada 0,18 s; quieto en marcha, una cada 1,2 s */
    if (p.motor && p.enSuelo !== false) {
      this._tHumo = (this._tHumo || 0) - dt;
      if (this._tHumo <= 0 && (acel > 1.5 || v < 0.5)) {
        this._tHumo = acel > 1.5 ? 0.18 : 1.2; const atras = p.vehiculo === 'camion' ? 3.4 : p.vehiculo === 'auto' ? 2.2 : 1.0;
        this.estallido('humo', p.x - Math.sin(r) * atras, (p.y ?? this._suelo(p.x, p.z)) + 0.3, p.z - Math.cos(r) * atras, 1, [0.62, 0.62, 0.64]);
      }
    }
    const minimo = p.nadando ? 0.6 : 3;
    if (!(v > minimo)) { this._acumRastro = 0; return; }
    this._acumRastro = (this._acumRastro || 0) + v * dt;
    if (this._acumRastro < (p.nadando ? 0.9 : p.lancha ? 1.6 : 1.2)) return;
    this._acumRastro = 0;
    /* en el agua: las brazadas salpican al lado; la lancha deja su estela atrás, a los dos lados del casco */
    if (p.nadando || p.lancha) {
      const nivel = this.mundo.nivelAgua ? this.mundo.nivelAgua(p.x, p.z) : (p.y ?? 0), atras = p.lancha ? 2.0 : 0.3;
      for (const lado of p.lancha ? [-1, 1] : [0]) this.estallido('agua', p.x - Math.sin(r) * atras + Math.cos(r) * lado * 0.8, nivel, p.z - Math.cos(r) * atras - Math.sin(r) * lado * 0.8, p.lancha ? 3 : 2);
      return;
    }
    if (p.enSuelo === false || p.avioneta) return;
    const s = this.mundo.sueloEn ? this.mundo.sueloEn(p.x, p.z) : null; if (!s) return;
    const c = s.tipo === 'arena' ? [0.93, 0.85, 0.66] : s.tipo === 'tierra' ? (s.color || [0.62, 0.5, 0.36]).map(v => v * 0.85)
      : s.tipo === 'pasto' ? [0.58, 0.55, 0.38] : null;
    if (!c) return;
    this.estallido('polvo', p.x, this._suelo(p.x, p.z), p.z, s.tipo === 'pasto' ? 1 : 2, c);
  }
  /* papelitos ('papel'), polvo ('polvo'), gotas ('agua') o humo ('humo') en [x, y, z] del sector; color: [r, g, b] o el del tipo.
     El humo de más de 4 bocanadas sale con fuerza (el de la avioneta al estrellarse); el de 1, despacio (el escape) */
  estallido(tipo, x, y, z, n = 12, color = null) {
    this.cuenta.estallidos++;
    let k = 0;
    for (let i = 0; i < N_PART && k < n; i++) {
      const q = this.part[i]; if (q.vida > 0) continue; k++;
      const u = this.azar() * TAU, f = tipo === 'papel' ? 2.5 + this.azar() * 3.5 : tipo === 'agua' ? 1 + this.azar() * 1.6 : tipo === 'humo' ? (n > 4 ? 1.5 + this.azar() * 2.5 : 0.2 + this.azar() * 0.3) : 0.6 + this.azar() * 1.2;
      const vy = tipo === 'papel' ? 4 + this.azar() * 3.5 : tipo === 'agua' ? 2.2 + this.azar() * 2 : tipo === 'humo' ? 0.5 + this.azar() * 0.6 : 0.6 + this.azar() * 0.8;
      const vida = tipo === 'papel' ? 2.6 + this.azar() * 1.2 : tipo === 'agua' ? 1.2 : tipo === 'humo' ? (n > 4 ? 2.2 : 1.4) + this.azar() * 0.8 : 0.9 + this.azar() * 0.5;
      Object.assign(q, { tipo, x, y: y + (tipo === 'papel' ? 0.6 : tipo === 'agua' ? 0.05 : 0.1), z, vx: Math.cos(u) * f, vz: Math.sin(u) * f, vy, giro: (this.azar() - 0.5) * 14, rot: this.azar() * TAU, vida, quieto: false, piso: y });
      q.vida0 = q.vida;
      const c = color || (tipo === 'papel' ? (this.azar() < 0.25 ? [0.95, 0.83, 0.45] : [0.97, 0.95, 0.89]) : tipo === 'agua' ? [0.86, 0.94, 1] : tipo === 'humo' ? [0.36, 0.36, 0.38] : [0.78, 0.72, 0.62]);
      this.mPart.instanceColor.setXYZ(i, c[0], c[1], c[2]);
    }
    this.mPart.instanceColor.needsUpdate = true;
  }
  /* dt: segundos; p: el jugador (x, y, z del sector y su rapidez) */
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
        if (Math.hypot(nx - o.b.x, nz - o.b.z) < 7 && !this.mundo.agua(nx, nz)) { o.x = nx; o.z = nz; } else o.rumbo += Math.PI * 0.7;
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
        if (bajar && o.y - hSuelo < 0.15) { o.estado = 'suelo'; o.y = hSuelo; o.t = 1 + this.azar() * 2; o.x = o.b.x + (o.x - o.b.x) * 0.5; o.z = o.b.z + (o.z - o.b.z) * 0.5; }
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
    /* las partículas: el papel cae girando y rebota (pierde 62 % de la velocidad al tocar el suelo); el polvo sube y se abre */
    let vivas = 0;
    for (let i = 0; i < N_PART; i++) {
      const q = this.part[i]; if (q.vida <= 0) continue;
      q.vida -= dt; vivas++;
      if (q.vida <= 0) { this._m.makeScale(0, 0, 0); this.mPart.setMatrixAt(i, this._m); continue; }
      let esc = 1;
      if (q.tipo === 'papel') {
        if (!q.quieto) {
          q.vy -= 9.8 * dt; q.vx *= 1 - dt * 0.8; q.vz *= 1 - dt * 0.8; q.vy = Math.max(q.vy, -6);
          q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.rot += q.giro * dt;
          const h = this._suelo(q.x, q.z) + 0.03;
          if (q.y < h) { q.y = h; if (Math.abs(q.vy) > 1.2) { q.vy = -q.vy * 0.38; q.vx *= 0.6; q.vz *= 0.6; q.giro *= 0.5; this.cuenta.rebotes++; } else { q.quieto = true; q.vy = 0; } }
        }
        esc = Math.min(1, q.vida / 0.5);
        this._e.set(q.quieto ? -Math.PI / 2 : q.rot, q.rot * 0.7, q.quieto ? 0 : q.rot * 0.4);
      } else if (q.tipo === 'agua') {
        /* la gota: sube, cae y se pierde al volver al agua (no rebota ni se queda en el suelo) */
        q.vy -= 9.8 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.rot += q.giro * dt;
        if (q.vy < 0 && q.y < q.piso) { q.vida = 0; this._m.makeScale(0, 0, 0); this.mPart.setMatrixAt(i, this._m); continue; }
        esc = 0.55; this._e.set(q.rot, q.rot * 0.7, 0);
      } else if (q.tipo === 'humo') {
        /* el humo: sube cada vez más despacio, se frena de lado y se abre mientras se deshace */
        q.vy += (0.7 - q.vy) * dt * 0.8; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.vx *= 1 - dt * 1.6; q.vz *= 1 - dt * 1.6; q.rot += q.giro * dt * 0.05;
        const t = 1 - q.vida / q.vida0; esc = (1 + t * 3.2) * (1 - t * t) * 1.3;
        this._e.set(-Math.PI / 2, 0, q.rot);
      } else {
        q.vy -= 0.6 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.vx *= 1 - dt * 2; q.vz *= 1 - dt * 2;
        const t = 1 - q.vida / q.vida0; esc = (0.8 + t * 2.4) * (1 - t);
        this._e.set(-Math.PI / 2, 0, q.rot);
      }
      this._q.setFromEuler(this._e); this._p.set(q.x, q.y, -q.z); const ancho = q.tipo === 'polvo' || q.tipo === 'humo' ? 2.6 : 1; this._s.set(esc * ancho, esc * (ancho > 1 ? 2 : 1), esc);
      this._m.compose(this._p, this._q, this._s); this.mPart.setMatrixAt(i, this._m);
    }
    if (vivas || this._habia) this.mPart.instanceMatrix.needsUpdate = true;
    this._habia = vivas > 0; this.vivas = vivas;
  }
  estado() {
    return { palomas: this.palomas.length, volando: this.palomas.filter(o => o.estado === 'vuelo').length, gaviotas: this.gaviotas.length, particulas: this.vivas || 0, bandadas: this.bandadas.map(b => [Math.round(b.x), Math.round(b.z)]), ...this.cuenta };
  }
}
