/* Run City · comun/arte/cielo-y-clima.js — cielo dinámico 24 h (shader degradado + sol/luna), nubes 3D volumétricas,
   lluvia 3D instanciada (1 draw call) y arcoíris tropical post-llovizna para Orbe y el Valle de Aburrá.
   Complementa comun/arte/filtros-ambiente.js y juego/src/cine.js con interpolación continua hora a hora sin saltos. */
import * as THREE from '../three.js';

function crearAzar(semilla = 909) {
  let s = (semilla >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function mezclarHex(hexA, hexB, t) {
  const a = new THREE.Color(hexA);
  const b = new THREE.Color(hexB);
  return '#' + a.lerp(b, Math.min(1, Math.max(0, t))).getHexString();
}

const CLAVES_HORA = [
  { h: 0, cenit: '#09152B', horiz: '#162948', sol: '#A8C5F8', solInt: 0.92, hemiInt: 0.88, noche: 1.0, exp: 1.06 },
  { h: 5.5, cenit: '#1C2E52', horiz: '#C87872', sol: '#FFA678', solInt: 1.25, hemiInt: 0.95, noche: 0.55, exp: 1.08 },
  { h: 7.0, cenit: '#5DA8D4', horiz: '#F6C69C', sol: '#FFE0A6', solInt: 2.05, hemiInt: 1.08, noche: 0.08, exp: 1.10 },
  { h: 12.0, cenit: '#4B9ED6', horiz: '#C2E4F2', sol: '#FFF7E2', solInt: 2.55, hemiInt: 1.18, noche: 0.0, exp: 1.08 },
  { h: 17.3, cenit: '#4F6FA8', horiz: '#F29D6B', sol: '#FFB366', solInt: 2.45, hemiInt: 0.96, noche: 0.22, exp: 1.12 },
  { h: 19.2, cenit: '#142242', horiz: '#57466E', sol: '#B7B8F2', solInt: 1.10, hemiInt: 0.85, noche: 0.82, exp: 1.06 },
  { h: 24.0, cenit: '#09152B', horiz: '#162948', sol: '#A8C5F8', solInt: 0.92, hemiInt: 0.88, noche: 1.0, exp: 1.06 }
];

/** Interpola suavemente colores de cielo, niebla, sol, intensidad y exposición para cualquier hora (0..24) y lluvia (0..1). */
export function interpolarHoraDia(hora = 10, lluvia = 0) {
  const h = ((hora % 24) + 24) % 24;
  const ll = Math.min(1, Math.max(0, lluvia));
  let a = CLAVES_HORA[0];
  let b = CLAVES_HORA[CLAVES_HORA.length - 1];
  for (let i = 0; i < CLAVES_HORA.length - 1; i++) {
    if (h >= CLAVES_HORA[i].h && h <= CLAVES_HORA[i + 1].h) {
      a = CLAVES_HORA[i];
      b = CLAVES_HORA[i + 1];
      break;
    }
  }
  const tramo = Math.max(0.001, b.h - a.h);
  const t = (h - a.h) / tramo;
  const cenitBase = mezclarHex(a.cenit, b.cenit, t);
  const horizBase = mezclarHex(a.horiz, b.horiz, t);
  const cenit = mezclarHex(cenitBase, '#5A6F82', ll * 0.65);
  const horiz = mezclarHex(horizBase, '#8EA2B2', ll * 0.72);
  const solColor = mezclarHex(mezclarHex(a.sol, b.sol, t), '#D2E0EA', ll * 0.65);
  const noche = a.noche + (b.noche - a.noche) * t;
  const solIntensidad = (a.solInt + (b.solInt - a.solInt) * t) * (1 - ll * 0.45);
  const hemiIntensidad = (a.hemiInt + (b.hemiInt - a.hemiInt) * t) * (1 + ll * 0.12);
  const exposicion = (a.exp + (b.exp - a.exp) * t) * (1 - ll * 0.08);
  const angSol = ((h - 6) / 12) * Math.PI;
  const elev = Math.sin(angSol);
  const solPos = [
    Math.cos(angSol) * 62,
    Math.max(14, Math.abs(elev) * 66 + (elev < 0 ? 22 : 12)),
    elev >= 0 ? 28 : -24
  ];
  return {
    hora: h,
    lluvia: ll,
    cenit,
    horizonte: horiz,
    niebla: horiz,
    solColor,
    solIntensidad,
    solPos,
    hemiIntensidad,
    noche,
    exposicion
  };
}

function crearMallaNube(azar, escala = 1) {
  const g = new THREE.Group();
  const mat = new THREE.MeshLambertMaterial({ color: '#FAF8F4', flatShading: true });
  const lobulos = [
    [0, 0, 0, 2.2, 1.1, 1.5],
    [-1.7, -0.2, 0.2, 1.5, 0.9, 1.3],
    [1.8, -0.15, -0.15, 1.6, 0.95, 1.25],
    [0.4, 0.55, 0.1, 1.35, 0.85, 1.15]
  ];
  for (const [x, y, z, sx, sy, sz] of lobulos) {
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), mat);
    m.position.set(x + (azar() - 0.5) * 0.3, y, z + (azar() - 0.5) * 0.25);
    m.scale.set(sx, sy, sz);
    g.add(m);
  }
  g.scale.setScalar(escala);
  g.userData.material = mat;
  return g;
}

function crearArcoiris() {
  const g = new THREE.Group();
  g.name = 'arcoiris-tropical';
  const franjas = ['#E76F51', '#F4A261', '#FFD166', '#52B788', '#4EA8DE', '#6C63B5'];
  const materiales = [];
  for (let i = 0; i < franjas.length; i++) {
    const radio = 42 - i * 0.9;
    const mat = new THREE.MeshBasicMaterial({
      color: franjas[i],
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const arco = new THREE.Mesh(new THREE.RingGeometry(radio - 0.85, radio, 40, 1, 0, Math.PI), mat);
    g.add(arco);
    materiales.push(mat);
  }
  g.position.set(0, -1, -48);
  g.userData.materiales = materiales;
  return g;
}

/** Sistema completo de cielo 24 h, nubes 3D flotantes, lluvia 3D instanciada (1 draw call) y arcoíris post-lluvia. */
export class CieloYClima {
  constructor({ semilla = 909, radioCielo = 220, cantidadNubes = 9, gotasLluvia = 180 } = {}) {
    this.azar = crearAzar(semilla);
    this.raiz = new THREE.Group();
    this.raiz.name = 'cielo-y-clima';
    this.hora = 10.0;
    this.lluvia = 0.0;
    this.arcoirisFuerza = 0.0;
    this.t = 0;

    /* Cúpula de cielo degradada con halo solar/lunar compatible con ACESFilmic */
    this.cieloMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        cenit: { value: new THREE.Color('#4B9ED6') },
        horizonte: { value: new THREE.Color('#C2E4F2') },
        solDir: { value: new THREE.Vector3(0.4, 0.8, 0.3).normalize() },
        brilloSol: { value: 0.85 }
      },
      vertexShader: 'varying vec3 vPos; void main(){ vPos = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader:
        'varying vec3 vPos; uniform vec3 cenit, horizonte, solDir; uniform float brilloSol;' +
        'void main(){ vec3 d = normalize(vPos); float h = pow(clamp(d.y * 0.85 + 0.15, 0.0, 1.0), 0.7);' +
        'vec3 col = mix(horizonte, cenit, h); float disco = pow(max(0.0, dot(d, solDir)), 28.0) * brilloSol;' +
        'col += vec3(0.32, 0.22, 0.10) * disco; gl_FragColor = vec4(col, 1.0); }'
    });
    this.cupula = new THREE.Mesh(new THREE.SphereGeometry(radioCielo, 20, 12), this.cieloMat);
    this.cupula.name = 'cupula-cielo';
    this.raiz.add(this.cupula);

    /* Nubes 3D volumétricas */
    this.nubes = [];
    for (let i = 0; i < cantidadNubes; i++) {
      const nube = crearMallaNube(this.azar, 1.15 + this.azar() * 0.85);
      const x = -55 + i * (110 / Math.max(1, cantidadNubes)) + (this.azar() - 0.5) * 8;
      const y = 24 + this.azar() * 9;
      const z = -34 + (this.azar() - 0.5) * 32;
      nube.position.set(x, y, z);
      this.raiz.add(nube);
      this.nubes.push({ malla: nube, x, y, z, vel: 0.7 + this.azar() * 0.65 });
    }

    /* Arcoíris tropical */
    this.arcoiris = crearArcoiris();
    this.raiz.add(this.arcoiris);

    /* Lluvia 3D en 1 solo draw call (InstancedMesh reciclado) */
    const geoGota = new THREE.BoxGeometry(0.045, 0.85, 0.045);
    const matGota = new THREE.MeshBasicMaterial({ color: '#D6ECFA', transparent: true, opacity: 0.62, depthWrite: false });
    this.lluviaMalla = new THREE.InstancedMesh(geoGota, matGota, gotasLluvia);
    this.lluviaMalla.name = 'lluvia-3d-instanciada';
    this.lluviaMalla.visible = false;
    this.lluviaMalla.frustumCulled = false;
    this.gotas = Array.from({ length: gotasLluvia }, () => ({
      x: (this.azar() - 0.5) * 56,
      y: this.azar() * 26,
      z: (this.azar() - 0.5) * 46,
      vel: 16 + this.azar() * 7
    }));
    this._dummy = new THREE.Object3D();
    this.raiz.add(this.lluviaMalla);
  }

  aplicar({ hora = 10, lluvia = 0, arcoiris = 0, escena = null, sol = null, hemi = null, renderer = null, faroles = [], materialesEmisivos = [], estrellas = null } = {}) {
    this.hora = hora;
    this.lluvia = Math.min(1, Math.max(0, lluvia));
    this.arcoirisFuerza = Math.min(1, Math.max(0, arcoiris));
    const st = interpolarHoraDia(this.hora, this.lluvia);

    this.cieloMat.uniforms.cenit.value.set(st.cenit);
    this.cieloMat.uniforms.horizonte.value.set(st.horizonte);
    this.cieloMat.uniforms.solDir.value.set(st.solPos[0], st.solPos[1], st.solPos[2]).normalize();
    this.cieloMat.uniforms.brilloSol.value = (1 - st.noche * 0.7) * (1 - this.lluvia * 0.85);

    if (escena) {
      escena.background = new THREE.Color(st.cenit);
      escena.fog = new THREE.Fog(st.niebla, 48 - this.lluvia * 18, 220 - this.lluvia * 75);
    }
    if (sol) {
      sol.color.set(st.solColor);
      sol.intensity = st.solIntensidad;
      sol.position.set(st.solPos[0], st.solPos[1], st.solPos[2]);
    }
    if (hemi) {
      hemi.color.set(st.horizonte);
      hemi.groundColor.set(st.noche > 0.5 ? '#263448' : '#586A57');
      hemi.intensity = st.hemiIntensidad;
    }
    if (renderer) {
      if ('ACESFilmicToneMapping' in THREE) renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = st.exposicion;
    }
    for (const f of faroles) {
      if (f.luz) f.luz.intensity = st.noche * 4.0;
      if (f.haloMat) f.haloMat.opacity = st.noche * 0.85;
    }
    for (const m of materialesEmisivos) {
      if ('emissiveIntensity' in m) m.emissiveIntensity = st.noche > 0.2 ? 0.35 + st.noche * 1.2 : 0;
    }
    if (estrellas && estrellas.material) {
      estrellas.material.opacity = Math.max(0, (st.noche - 0.35) / 0.65);
    }

    const colorNube = mezclarHex(st.noche > 0.5 ? '#354969' : '#FAF8F4', '#7C8E9E', this.lluvia * 0.8);
    for (const n of this.nubes) n.malla.userData.material.color.set(colorNube);

    const opArco = this.arcoirisFuerza * (1 - st.noche * 0.85) * 0.52;
    this.arcoiris.visible = opArco > 0.02;
    for (const mat of this.arcoiris.userData.materiales) mat.opacity = opArco;

    this.lluviaMalla.visible = this.lluvia >= 0.25;
    return st;
  }

  paso(dt, { centroX = 0, centroZ = 0 } = {}) {
    const d = Math.min(0.05, Math.max(0, dt));
    this.t += d;
    for (const n of this.nubes) {
      n.x += n.vel * d * (1 + this.lluvia * 0.8);
      if (n.x > 65) n.x = -65;
      n.malla.position.set(n.x, n.y + Math.sin(this.t * 0.4 + n.z) * 0.25, n.z);
    }
    if (this.lluviaMalla.visible) {
      for (let i = 0; i < this.gotas.length; i++) {
        const g = this.gotas[i];
        g.y -= g.vel * d;
        g.x += 2.2 * d;
        if (g.y < 0) {
          g.y = 22 + this.azar() * 6;
          g.x = centroX + (this.azar() - 0.5) * 56;
          g.z = centroZ + (this.azar() - 0.5) * 46;
        }
        this._dummy.position.set(g.x, g.y, g.z);
        this._dummy.rotation.set(0, 0, -0.11);
        this._dummy.scale.set(1, 0.8 + this.lluvia * 0.5, 1);
        this._dummy.updateMatrix();
        this.lluviaMalla.setMatrixAt(i, this._dummy.matrix);
      }
      this.lluviaMalla.instanceMatrix.needsUpdate = true;
    }
  }

  estado() {
    return {
      hora: Math.round(this.hora * 10) / 10,
      lluvia: Math.round(this.lluvia * 100) / 100,
      lluviaActiva: this.lluviaMalla.visible,
      arcoirisVisible: this.arcoiris.visible,
      nubes: this.nubes.length
    };
  }

  liberar() {
    this.cupula.geometry.dispose();
    this.cieloMat.dispose();
    this.lluviaMalla.geometry.dispose();
    this.lluviaMalla.material.dispose();
  }
}
