/* Run City · el cielo de verdad (0.72.0, pedido del autor del 29‑dic: dispersión atmosférica, cielo de alto contraste, nubes con
   volumen). Hasta la 0.71 el cielo era un color plano detrás del mundo; ahora es una cúpula que se calcula en cada píxel:
   - la dispersión: el aire es más claro y más del color del horizonte abajo, más hondo arriba y, alrededor del sol, se enciende (la
     luz que se riega hacia adelante en la bruma). Los colores siguen siendo los del ambiente y los de cada barrio: el horizonte es
     exactamente el de la niebla, para que los cerros lejanos se fundan con él;
   - el sol, mucho más claro que el blanco (HDR): lo redondea la curva fílmica del acabado;
   - las nubes con volumen: unos pocos pasos dentro de una capa de aire, con el ruido de una textura que se arma una vez. Cada paso mira
     cuánta nube hay hacia el sol: la panza queda en sombra y el borde, encendido;
   - de noche, una franja lechosa de estrellas; las estrellas y la luna son las de ambiente.js.
   La misma capa de nubes echa su sombra en el suelo (acabado.js) y se ve en el agua (mundo.js), y se mueve con el mismo viento.
   Cuesta una llamada de dibujo y solo cuando el horizonte entra en la imagen: con la cámara de siempre, mirando hacia abajo, ninguna. */
import { THREE } from './motor.js';

/* el ruido: cuatro mezclas distintas de ruido de valor, que se repiten sin costura. R y G, las nubes; B y A, los detalles */
function texturaRuido(n = 128, semilla = 7) {
  let a = semilla >>> 0; const azar = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const datos = new Uint8Array(n * n * 4), suma = new Float32Array(n * n);
  for (let c = 0; c < 4; c++) {
    suma.fill(0); let total = 0;
    for (let o = 0, celdas = c < 2 ? 4 : 8, peso = 1; o < 5 && celdas <= n; o++, celdas *= 2, peso *= 0.52) {
      const red = Float32Array.from({ length: celdas * celdas }, azar); total += peso;
      for (let y = 0; y < n; y++) {
        const fy = y * celdas / n, y0 = Math.floor(fy), y1 = (y0 + 1) % celdas; let ty = fy - y0; ty = ty * ty * (3 - 2 * ty);
        for (let x = 0; x < n; x++) {
          const fx = x * celdas / n, x0 = Math.floor(fx), x1 = (x0 + 1) % celdas; let tx = fx - x0; tx = tx * tx * (3 - 2 * tx);
          const p = red[y0 * celdas + x0], q = red[y0 * celdas + x1], r = red[y1 * celdas + x0], s = red[y1 * celdas + x1];
          suma[y * n + x] += peso * (p + (q - p) * tx + (r - p + (p - q - r + s) * tx) * ty);
        }
      }
    }
    for (let i = 0; i < n * n; i++) datos[i * 4 + c] = Math.round(255 * Math.min(1, Math.max(0, (suma[i] / total - 0.5) * 1.75 + 0.5)));
  }
  const t = new THREE.DataTexture(datos, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
/* lo que comparten el cielo, el agua y el acabado. uNube: por dónde va el viento (x, z), desde qué ruido hay nube y cuánta luz tapa */
export const NUBES = { uRuido: { value: null }, uNube: { value: new THREE.Vector4(0, 0, 0.53, 0) } };
export const GLSL_NUBES = `uniform sampler2D uRuido; uniform vec4 uNube;
float cubreNube(vec2 p) { p += uNube.xy; return texture2D(uRuido, p).r * 0.6 + texture2D(uRuido, p * 3.1 + 0.37).b * 0.4; }
`;
export const ruido = () => NUBES.uRuido.value || (NUBES.uRuido.value = texturaRuido());

const FRAG = GLSL_NUBES + `
uniform vec3 uArriba, uHorizonte, uSol, uSolC; uniform vec4 uHora; uniform float uPasos; varying vec3 vCielo;
/* uHora: cuánto es de día, cuánto de crepúsculo, cuánta nube y cuánta neblina */
void main() {
  vec3 d = normalize(vCielo); float y = max(d.y, 0.0), mu = dot(d, uSol), dia = uHora.x, crep = uHora.y;
  /* la dispersión: el camino por el aire crece hacia el horizonte */
  float aire = exp(-y * 3.6);
  vec3 c = mix(uArriba * mix(1.0, 0.72, dia * smoothstep(0.25, 1.0, y) * (1.0 - uHora.z)), uHorizonte, aire);
  c *= 1.0 + 0.14 * dia * (mu * mu - 0.35) * (1.0 - aire);
  float g = 0.78, mie = (1.0 - g * g) / pow(max(1.0 + g * g - 2.0 * g * mu, 0.002), 1.5);   /* Henyey‑Greenstein */
  float libre = (1.0 - 0.75 * uHora.z) * (1.0 - 0.7 * uHora.w);
  float solto = smoothstep(-0.02, 0.05, d.y);
  c += uSolC * mie * (0.009 + 0.012 * crep) * libre * dia * mix(0.35, 1.0, exp(-y * 2.0)) * solto;
  c += uHorizonte * vec3(0.5, 0.2, 0.05) * crep * dia * exp(-y * 7.0) * pow(max(mu * 0.5 + 0.5, 0.0), 3.0);
  /* la noche: una franja lechosa */
  float franja = 1.0 - abs(dot(d, normalize(vec3(0.42, 0.55, 0.72))));
  if (dia < 0.6) c += vec3(0.05, 0.065, 0.1) * (0.6 - dia) * libre * smoothstep(0.72, 1.0, franja) * smoothstep(0.05, 0.35, y) * texture2D(uRuido, d.xz * 0.9 + d.y).b;
  float disco = smoothstep(0.99955, 0.99985, mu) * dia * solto;
  /* las nubes */
  if (d.y > 0.015 && uNube.z < 0.98) {
    float dy = d.y + 0.085, tr = 1.0; vec3 acu = vec3(0.0);
    float jit = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
    vec3 luz = mix(uHorizonte * 0.55 + 0.05, mix(vec3(1.0), uSolC / max(max(uSolC.r, uSolC.g), 0.001), 0.35 + 0.55 * crep) * (1.5 + 0.2 * crep), dia);
    luz += uSolC * mie * 0.02 * dia * libre;
    vec3 sombra = mix(uHorizonte * 0.32 + 0.01, (mix(uArriba, uHorizonte, 0.45) + vec3(0.02, 0.04, 0.09)) * mix(0.74, 0.42, uHora.z), dia);
    for (int i = 0; i < 10; i++) {
      if (float(i) >= uPasos || tr < 0.04) break;
      float h = (float(i) + jit) / uPasos; vec2 p = d.xz * (1.0 + 0.4 * h) / dy * 0.075;
      float n = cubreNube(p) - 0.09 * texture2D(uRuido, p * 9.0 - uNube.xy * 3.0).a + 0.045, corte = uNube.z + 0.05 * smoothstep(0.2, 0.0, h) + 0.2 * h * h, den = smoothstep(corte, corte + 0.13, n);
      if (den > 0.01) {
        float hacia = smoothstep(corte - 0.02, corte + 0.24, cubreNube(p + uSol.xz * 0.02 / (0.35 + abs(uSol.y))));
        float a = 1.0 - exp(-den * 9.0 / uPasos);
        acu += tr * a * mix(sombra, luz, (0.35 + 0.65 * h) * (1.0 - 0.85 * hacia) * 1.35); tr *= 1.0 - a;
      }
    }
    float lejos = smoothstep(0.015, 0.2, d.y); acu += tr * c; c = mix(c, acu, lejos); disco *= mix(1.0, tr * tr, lejos);
  }
  c += uSolC * disco * 9.0 * libre;
  gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export class Cielo {
  constructor({ escena, calidad = 'media' }) {
    this.escena = escena; this.calidad = calidad; this.pasos = calidad === 'alta' ? 10 : calidad === 'media' ? 7 : 3; this.t = 0;
    const u = this.u = { uArriba: { value: escena.background?.isColor ? escena.background : new THREE.Color('#5aa9d6') }, uHorizonte: { value: escena.fog?.color || new THREE.Color('#e8e0c8') },   /* los mismos objetos que mueve ambiente.js */
      uSol: { value: new THREE.Vector3(0, 1, 0) }, uSolC: { value: new THREE.Color('#fff3d6') }, uHora: { value: new THREE.Vector4(1, 0, 0, 0) }, uPasos: { value: this.pasos }, ...NUBES };
    ruido();
    /* la cúpula va pegada al fondo de la imagen (la profundidad, la más lejana) y sin moverse con la cámara: sirve con cualquier alcance */
    const mat = new THREE.ShaderMaterial({ uniforms: u, side: THREE.BackSide, depthWrite: false, fog: false,
      vertexShader: 'varying vec3 vCielo; void main() { vCielo = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position * 10.0, 1.0); gl_Position = vec4(p.xy, p.w * 0.999999, p.w); }', fragmentShader: FRAG });
    this.malla = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 14), mat); this.malla.name = 'cielo'; this.malla.frustumCulled = false; this.malla.renderOrder = 40;   /* después de lo sólido: solo paga el cielo que se ve */
    this.malla.visible = false; escena.add(this.malla); this._m = new THREE.Vector3();
  }
  /* si el horizonte entra en la imagen: el rayo más alto de la cámara mira casi al frente o hacia arriba */
  seVe(cam) {
    if (!cam?.isPerspectiveCamera) return false;
    cam.getWorldDirection(this._m); const medio = Math.atan(Math.tan(cam.fov * Math.PI / 360) * Math.hypot(1, cam.aspect) / (cam.zoom || 1));
    return Math.asin(Math.max(-1, Math.min(1, this._m.y))) + medio > -0.03;
  }
  /* amb: el ambiente; dt: el tiempo real (las nubes siguen aunque el juego esté en pausa); quieto: «menos movimiento»; detalle: 0 en el
     teléfono que no da (menos pasos en las nubes) */
  paso(dt, amb, cam, { quieto = false, detalle = 1 } = {}) {
    if (!quieto) this.t += Math.min(dt, 0.1);
    const u = this.u, dia = amb.dia, crep = Math.exp(-Math.pow(amb.altura / 0.24, 2)), nub = amb.nubes, N = NUBES.uNube.value;
    u.uSol.value.set(amb.dir.x, amb.dir.y, -amb.dir.z); u.uSolC.value.copy(amb.sol.color); u.uHora.value.set(dia, crep, nub, amb.neblina); u.uPasos.value = detalle ? this.pasos : 3;
    N.x = this.t * 0.0011 * (1 + nub); N.y = this.t * 0.0005; N.z = 0.53 - 0.2 * nub;
    N.w = dia * (0.3 - 0.16 * nub) * Math.min(1, Math.max(0, amb.dir.y) * 2.2) * (1 - 0.8 * amb.neblina);   /* bajo un cielo cerrado la sombra ya es pareja */
    this.malla.visible = this.seVe(cam);
    if (this._r && detalle && (this._h === null || Math.abs(((amb.hora - this._h + 36) % 24) - 12) > 2)) this.alumbrar(this._r, amb.hora);
  }
  /* al cargar: el mapa de entorno con las nubes más simples. Así cada material queda con su programa definitivo y no se arma otra vez */
  preparar(render) { this.u.uPasos.value = 3; this.alumbrar(render); this._simple = true; }
  /* la luz del cielo entero sobre lo que usa el modelo físico (los carros del tráfico, la utilería y los muebles): la cúpula se fotografía
     en un cubo de 64 (la luz de un material áspero no necesita más, y el de 256 costaba 16 veces eso) y de ahí sale el mapa de entorno
     (HDR, con sus niveles según lo áspero), al empezar y después cada dos horas de juego */
  alumbrar(render, hora = null) {
    if (!render) return; this._r = render; this._h = hora; this._simple = false;
    const v = this.malla.visible;
    try {
      this._pm ||= new THREE.PMREMGenerator(render); this._es ||= new THREE.Scene(); const antes = this._mapa;
      this._cubo ||= new THREE.WebGLCubeRenderTarget(64, { type: THREE.HalfFloatType, generateMipmaps: false }); this._ojos ||= new THREE.CubeCamera(0.1, 10, this._cubo);
      this.malla.visible = true; this._es.add(this.malla); this._ojos.update(render, this._es); this._mapa = this._pm.fromCubemap(this._cubo.texture); this.escena.add(this.malla); this.malla.visible = v;
      this.escena.environment = this._mapa.texture; this.escena.environmentIntensity = 0.4; antes?.dispose();
    } catch { this.escena.add(this.malla); this.malla.visible = v; this._r = null; /* sin mapa de entorno, la luz de siempre */ }
  }
  estado() { return { visible: this.malla.visible, entorno: !!this._mapa, pasos: this.u.uPasos.value, cubierto: +(1 - NUBES.uNube.value.z).toFixed(2), sombra: +NUBES.uNube.value.w.toFixed(2) }; }
}
