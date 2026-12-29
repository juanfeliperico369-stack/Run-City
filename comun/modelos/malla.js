/* Run City · el constructor de mallas de colores planos y facetas (el estilo de Run Scooter, rehecho sobre Three.js).
   - Las mismas primitivas que usaba Run Scooter para todos sus modelos: triángulo, cuadrilátero, caja, cilindro (o cono),
     icosaedro con relieve, domo, cuña, barra entre dos puntos y rueda; con transformaciones anidadas (en).
   - Cada triángulo tiene su normal plana (facetas) y su color por vértice; «emisivo» marca lo que brilla (ventanas, luces).
   - Los colores pueden ser fijos ('#rrggbb') o de paleta: P(i, sombra) toma el color i (0..4) de la paleta del barrio,
     así un mismo árbol se ve distinto en el Malecón y en el Bosque nublado, como en Run Scooter.
   - Las ruedas pueden ir aparte (separarRuedas) para que giren de verdad: Δθ = v · dt / radio.
   Unidades: metros (1 unidad = 1 m), Y hacia arriba, el frente de los vehículos hacia −Z. */
import * as THREE from '../three.js';

/* color de paleta: índice 0..4 de la paleta del escenario del barrio y su sombra (multiplicador) */
export const P = (i, sombra = 1) => ({ p: i, s: sombra });

const cacheHex = new Map();
export function rgb(c) {
  if (Array.isArray(c)) return c;
  if (typeof c === 'number') return [(c >> 16 & 255) / 255, (c >> 8 & 255) / 255, (c & 255) / 255];
  let r = cacheHex.get(c);
  if (!r) {
    let h = String(c).replace('#', '');
    if (h.length === 3) h = h.replace(/./g, '$&$&');
    const n = parseInt(h, 16);
    r = [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
    cacheHex.set(c, r);
  }
  return r;
}

/* el mismo generador pseudoaleatorio de Run Scooter (mulberry32): las mismas semillas dan las mismas formas */
export function azar(semilla) {
  let a = (semilla >>> 0) || 1;
  return () => {
    a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

const PALETA_BASE = ['#3f8a4f', '#5b4636', '#0e6378', '#e8e4c4', '#ffd36b'];
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();

export class Malla {
  constructor({ separarRuedas = false } = {}) {
    this.v = []; this.n = []; this.col = []; this.pal = []; this.emi = [];
    this.T = new THREE.Matrix4(); this.pila = [];
    this.separarRuedas = separarRuedas; this.ruedas = [];
  }
  /* transformación anidada: T · Ry · Rx · Rz · S (el orden de Run Scooter) */
  en(x, y, z, ry, rx, rz, kx, ky, kz, fn) {
    _e.set(rx || 0, ry || 0, rz || 0, 'YXZ'); _q.setFromEuler(_e);
    _m.compose(_p.set(x, y, z), _q, _s.set(kx ?? 1, ky ?? kx ?? 1, kz ?? kx ?? 1));
    this.pila.push(this.T); this.T = this.T.clone().multiply(_m); fn(this); this.T = this.pila.pop();
    return this;
  }
  _tp(p) { const e = this.T.elements; return [e[0] * p[0] + e[4] * p[1] + e[8] * p[2] + e[12], e[1] * p[0] + e[5] * p[1] + e[9] * p[2] + e[13], e[2] * p[0] + e[6] * p[1] + e[10] * p[2] + e[14]]; }
  tri(a, b, c, color, emisivo = 0) {
    a = this._tp(a); b = this._tp(b); c = this._tp(c);
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    const pal = color && typeof color === 'object' && !Array.isArray(color) ? color : null, k = pal ? [0, 0, 0] : rgb(color);
    for (const p of [a, b, c]) {
      this.v.push(p[0], p[1], p[2]); this.n.push(nx, ny, nz);
      this.col.push(k[0], k[1], k[2]); this.pal.push(pal ? pal.p : -1, pal ? pal.s : 1); this.emi.push(emisivo);
    }
  }
  quad(a, b, c, d, color, emisivo = 0) { this.tri(a, b, c, color, emisivo); this.tri(a, c, d, color, emisivo); }
  caja(x, y, z, w, h, d, color, emisivo = 0) {
    const a = w / 2, b = h / 2, c = d / 2;
    const p = [[x - a, y - b, z - c], [x + a, y - b, z - c], [x + a, y + b, z - c], [x - a, y + b, z - c], [x - a, y - b, z + c], [x + a, y - b, z + c], [x + a, y + b, z + c], [x - a, y + b, z + c]];
    this.quad(p[4], p[5], p[6], p[7], color, emisivo); this.quad(p[1], p[0], p[3], p[2], color, emisivo);
    this.quad(p[0], p[4], p[7], p[3], color, emisivo); this.quad(p[5], p[1], p[2], p[6], color, emisivo);
    this.quad(p[3], p[7], p[6], p[2], color, emisivo); this.quad(p[0], p[1], p[5], p[4], color, emisivo);
  }
  /* cilindro vertical con la base en y; r2 = radio de arriba (0 = cono) */
  cilindro(x, y, z, r, h, seg, color, emisivo = 0, r2 = r, tapas = true) {
    for (let i = 0; i < seg; i++) {
      const a0 = i / seg * Math.PI * 2, a1 = (i + 1) / seg * Math.PI * 2;
      const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
      const b0 = [x + c0 * r, y, z + s0 * r], b1 = [x + c1 * r, y, z + s1 * r], t0 = [x + c0 * r2, y + h, z + s0 * r2], t1 = [x + c1 * r2, y + h, z + s1 * r2];
      if (r2 > 1e-4) this.quad(b0, t0, t1, b1, color, emisivo); else this.tri(b0, t0, b1, color, emisivo);
      if (tapas) { this.tri([x, y, z], b0, b1, color, emisivo); if (r2 > 1e-4) this.tri([x, y + h, z], t1, t0, color, emisivo); }
    }
  }
  /* icosaedro (copas, rocas, cabezas), con aplastado vertical ky y relieve aleatorio jit */
  ico(x, y, z, r, color, emisivo = 0, ky = 1, rng = null, jit = 0) {
    const t = (1 + Math.sqrt(5)) / 2;
    const v = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(p => {
      const l = Math.hypot(p[0], p[1], p[2]), j = rng ? 1 + (rng() - 0.5) * jit : 1;
      return [x + p[0] / l * r * j, y + p[1] / l * r * ky * j, z + p[2] / l * r * j];
    });
    const f = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
    for (const q of f) this.tri(v[q[0]], v[q[1]], v[q[2]], color, emisivo);
  }
  /* media esfera hacia arriba (cascos, techos, escudos) */
  domo(x, y, z, r, seg, anillos, color, emisivo = 0) {
    const Pt = (a, p) => [x + Math.cos(a) * Math.cos(p) * r, y + Math.sin(p) * r, z + Math.sin(a) * Math.cos(p) * r];
    for (let j = 0; j < anillos; j++) {
      const p0 = j / anillos * Math.PI / 2, p1 = (j + 1) / anillos * Math.PI / 2;
      for (let i = 0; i < seg; i++) {
        const a0 = i / seg * Math.PI * 2, a1 = (i + 1) / seg * Math.PI * 2;
        this.quad(Pt(a0, p0), Pt(a0, p1), Pt(a1, p1), Pt(a1, p0), color, emisivo);
      }
    }
  }
  /* cuña: rampa a lo largo de −z que sube hasta h */
  cuna(x, z0, w, largo, h, color, emisivo = 0) {
    const a = w / 2, z1 = z0 - largo;
    const A = [x - a, 0, z0], B = [x + a, 0, z0], C = [x + a, h, z1], D = [x - a, h, z1], E = [x - a, 0, z1], F = [x + a, 0, z1];
    this.quad(A, B, C, D, color, emisivo); this.quad(E, D, C, F, color, emisivo);
    this.tri(A, D, E, color, emisivo); this.tri(B, F, C, color, emisivo);
  }
  /* barra de grosor t entre dos puntos del plano y–z (x fijo): cuadros de bici, manubrios, piernas */
  barra(x, y0, z0, y1, z1, t, color, emisivo = 0) {
    const dy = y1 - y0, dz = z1 - z0, L = Math.hypot(dy, dz);
    this.en(x, (y0 + y1) / 2, (z0 + z1) / 2, 0, Math.atan2(dz, dy), 0, 1, 1, 1, m => m.caja(0, 0, 0, t, L, t, color, emisivo));
  }
  /* rueda con el eje en X; aparte si separarRuedas (para girarla) */
  rueda(x, y, z, r, w, color, seg = 12, aro = null) {
    if (this.separarRuedas) {
      const c = this._tp([x, y, z]);
      this.ruedas.push({ centro: c, radio: r, ancho: w, color, seg, aro });
      return;
    }
    this.en(x, y, z, 0, 0, Math.PI / 2, 1, 1, 1, m => m.cilindro(0, -w / 2, 0, r, w, seg, color));
    if (aro) this.en(x, y, z, 0, 0, Math.PI / 2, 1, 1, 1, m => m.cilindro(0, -(w + 0.02) / 2, 0, aro.r, w + 0.02, aro.seg || 6, aro.color));
  }
  get triangulos() { return this.v.length / 9; }
  /* la geometría de Three.js: posiciones, normales planas, colores (resueltos con la paleta) y emisivo */
  geometria({ paleta = PALETA_BASE, escala = 1 } = {}) {
    const n = this.v.length / 3, pos = new Float32Array(this.v.length), col = new Float32Array(n * 3), emi = new Float32Array(this.emi);
    const pk = (paleta || PALETA_BASE).map(rgb);
    for (let i = 0; i < this.v.length; i++) pos[i] = this.v[i] * escala;
    for (let i = 0; i < n; i++) {
      const k = this.pal[i * 2], s = this.pal[i * 2 + 1];
      if (k >= 0) { const c = pk[Math.min(4, Math.max(0, Math.round(k)))]; col[i * 3] = Math.min(1, c[0] * s); col[i * 3 + 1] = Math.min(1, c[1] * s); col[i * 3 + 2] = Math.min(1, c[2] * s); }
      else { col[i * 3] = this.col[i * 3]; col[i * 3 + 1] = this.col[i * 3 + 1]; col[i * 3 + 2] = this.col[i * 3 + 2]; }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(this.n), 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.setAttribute('emisivo', new THREE.BufferAttribute(emi, 1));
    g.computeBoundingBox(); g.computeBoundingSphere();
    return g;
  }
}

/* rueda suelta, centrada en el origen con el eje en X (para girarla sobre rotation.x) */
export function mallaRueda({ radio, ancho, color, seg = 12, aro = null }) {
  const m = new Malla();
  m.en(0, 0, 0, 0, 0, Math.PI / 2, 1, 1, 1, q => q.cilindro(0, -ancho / 2, 0, radio, ancho, seg, color));
  if (aro) m.en(0, 0, 0, 0, 0, Math.PI / 2, 1, 1, 1, q => q.cilindro(0, -(ancho + 0.02) / 2, 0, aro.r, ancho + 0.02, aro.seg || 6, aro.color));
  for (let i = 0; i < 4; i++) m.en(0, 0, 0, 0, i * Math.PI / 4, 0, 1, 1, 1, q => q.caja(0, 0, 0, ancho * 1.05, radio * 1.6, radio * 0.08, '#8a8f96'));
  return m;
}

/* une varias geometrías (ya transformadas) en una sola: un dibujo por grupo, que es lo que más ahorra en un celular */
export function unir(geoms) {
  const lista = geoms.filter(Boolean);
  if (!lista.length) return null;
  const tot = lista.reduce((s, g) => s + g.attributes.position.count, 0);
  const pos = new Float32Array(tot * 3), nor = new Float32Array(tot * 3), col = new Float32Array(tot * 3), emi = new Float32Array(tot);
  let o = 0;
  for (const g of lista) {
    const n = g.attributes.position.count;
    pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3);
    col.set(g.attributes.color.array, o * 3);
    if (g.attributes.emisivo) emi.set(g.attributes.emisivo.array, o);
    o += n;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('emisivo', new THREE.BufferAttribute(emi, 1));
  g.computeBoundingBox(); g.computeBoundingSphere();
  return g;
}

/* copia una geometría aplicándole una matriz (posición y giro en el mundo) */
export function transformada(geo, matriz) {
  const g = geo.clone(); g.applyMatrix4(matriz); return g;
}

/* 25‑dic · la luz de borde (Fresnel: el canto de lo redondo recoge la luz del cielo) y la hoja al trasluz (la dispersión bajo la
   superficie, barata: lo verde, con el sol detrás, se enciende de su propio color). Va en el mismo material, sin otra pasada */
/* 26‑dic · el detalle de la luz (relieve, brillo, borde y cáusticas) se apaga entero en calidad baja y en el teléfono que no da: es una sola
   perilla para todos los materiales y no arma programas nuevos (la mueve principal.js con el paso del acabado) */
export const DETALLE = { uDetalle: { value: 1 } };
/* 29‑dic · el cielo que reflejan los vidrios, el agua y lo pulido: el cenit y el horizonte (los mueve mundo.js, cieloVidrios) */
export const CIELO = { uCieloA: { value: new THREE.Color('#7fb4dc') }, uCieloH: { value: new THREE.Color('#dfe9ee') } };
export const GLSL_BORDE = `
	if (uDetalle > 0.5) { vec3 rV = normalize(vViewPosition); float rF = pow(1.0 - clamp(abs(dot(normal, rV)), 0.0, 1.0), 3.0);
#if NUM_DIR_LIGHTS > 0
	  vec3 rS = directionalLights[0].color; float hoja = clamp((diffuseColor.g - max(diffuseColor.r, diffuseColor.b)) * 9.0, 0.0, 1.0);
	  float tras = pow(clamp(dot(-rV, directionalLights[0].direction), 0.0, 1.0), 3.0);
	  totalEmissiveRadiance += diffuseColor.rgb * rS * (hoja * tras * vec3(0.3, 0.34, 0.06) + rF * (0.05 + 0.16 * tras));
#endif
	}`;
/* 29‑dic · después de las luces, dos cosas de cada material:
   - lo pulido (uPulido: los carros, las motos, las bicis y los trenes) con el modelo físico (PBR): el brillo del sol según lo áspero
     (GGX) y el cielo reflejado, que crece al mirar de lado (Fresnel). Lo áspero sale del color: el caucho y lo negro mate casi no brillan;
     la pintura, sí. Va sobre la luz que ya llegó, así que en la sombra no brilla el sol;
   - la piel (uPiel: la gente): la luz entra y sale un poco más allá (dispersión bajo la superficie), así que el paso de la luz a la
     sombra es más largo y más rojo. Solo en lo que tiene color de piel, no en la ropa */
export const GLSL_PULIDO = `#include <lights_fragment_end>
#if NUM_DIR_LIGHTS > 0
	if (uDetalle > 0.5 && uPulido + uPiel > 0.0) {
	  vec3 pV = normalize(vViewPosition), pL = directionalLights[0].direction, pS = directionalLights[0].color; float nl = dot(normal, pL), nv = max(dot(normal, pV), 0.001);
	  vec3 plena = BRDF_Lambert(diffuseColor.rgb) * pS * max(nl, 0.0); float llega = clamp(dot(reflectedLight.directDiffuse, vec3(1.0)) / max(dot(plena, vec3(1.0)), 1e-3), 0.0, 1.0);
	  if (uPulido > 0.0) {
	    float cla = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)), pint = smoothstep(0.012, 0.09, cla), aspero = mix(0.75, 0.3, pint), a2 = aspero * aspero; a2 *= a2;
	    vec3 pH = normalize(pL + pV); float nh = max(dot(normal, pH), 0.0), q = nh * nh * (a2 - 1.0) + 1.0;
	    float fr = 0.04 + 0.96 * pow(1.0 - max(dot(pV, pH), 0.0), 5.0), vis = 0.25 / mix(max(nl, 0.0) * nv, 1.0, 0.25);
	    reflectedLight.directDiffuse += pS * min(a2 / (3.1416 * q * q) * vis * fr, 2.5) * max(nl, 0.0) * llega * uPulido;
	    vec3 r = inverseTransformDirection(reflect(-pV, normal), viewMatrix); vec3 ce = mix(uCieloH, uCieloA, smoothstep(0.0, 0.6, r.y)) * mix(vec3(0.3, 0.32, 0.32), vec3(1.0), smoothstep(-0.12, 0.14, r.y));
	    float fe = (0.05 + 0.75 * pow(1.0 - nv, 5.0)) * pint * uPulido; reflectedLight.indirectDiffuse = mix(reflectedLight.indirectDiffuse, ce, fe);
	  }
	  if (uPiel > 0.0) {
	    vec3 k = diffuseColor.rgb; float piel = smoothstep(1.15, 1.5, k.r / max(k.g, 0.001)) * (1.0 - smoothstep(3.2, 4.2, k.r / max(k.g, 0.001))) * smoothstep(1.05, 1.3, k.g / max(k.b, 0.001)) * (1.0 - smoothstep(2.6, 3.6, k.g / max(k.b, 0.001)));
	    float envuelta = max(nl * 0.65 + 0.35, 0.0) - max(nl, 0.0);
	    reflectedLight.directDiffuse += BRDF_Lambert(k) * pS * max(envuelta, 0.0) * vec3(1.0, 0.42, 0.26) * piel * uPiel;
	  }
	}
#endif`;
/* el material único de Run City: Lambert (barato en celulares) con colores por vértice y la emisión de Run Scooter
   (lo emisivo se aclara según la «luz emisiva» del barrio: de día casi nada, en la Edición Neón todo brilla) */
export function materialPlano({ emision = 0.25, transparente = false, pulido = 0, piel = 0 } = {}) {
  /* las dos caras, como Run Scooter (que no descartaba caras y volteaba la normal): ninguna faceta queda hueca */
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: transparente, side: THREE.DoubleSide });
  m.userData.uEmision = { value: emision };
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uEmision = m.userData.uEmision; sh.uniforms.uDetalle = DETALLE.uDetalle; Object.assign(sh.uniforms, CIELO, { uPulido: { value: pulido }, uPiel: { value: piel } });
    sh.vertexShader = 'attribute float emisivo;\nvarying float vEmisivo;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n\tvEmisivo = emisivo;');
    sh.fragmentShader = 'uniform float uEmision, uPulido, uPiel;\nuniform vec3 uCieloA, uCieloH;\nuniform float uDetalle;\nvarying float vEmisivo;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n\ttotalEmissiveRadiance += diffuseColor.rgb * vEmisivo * uEmision;' + GLSL_BORDE).replace('#include <lights_fragment_end>', GLSL_PULIDO);
  };
  m.customProgramCacheKey = () => 'run-city-plano';
  return m;
}
