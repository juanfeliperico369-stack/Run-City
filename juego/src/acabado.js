/* Run City · el acabado (pedido del autor del 9‑dic: «un diseño uniforme de estilos híbridos, conviviendo juntos en cada
   fotograma, sin necesidad de cambiar opciones», con filtros nuevos). Un solo pase sobre la imagen 3D, siempre encendido:
   - la tinta: una línea oscura donde cambia la profundidad (los bordes y los pliegues), como un dibujo a mano encima del 3D, que se
     apaga con la distancia para que el horizonte quede limpio;
   - el color de la tarde de Medellín: un poco más de saturación y de contraste, las sombras un poco frías y las luces cálidas;
   - una viñeta suave.
   Lo usaban Run City y las ediciones 3D por el puente de ediciones/, retirado en A7 (14‑dic); así las tres se ven de la misma familia. Con la calidad baja,
   o sin WebGL 2, se dibuja directo, como antes. Sin opciones en Ajustes: es el estilo del juego, no un filtro que se escoge. En un
   teléfono que no da (el cuadro típico de más de 45 ms) se acomoda solo: suelta el antialias y, si no alcanza, se apaga (_medir). */
import { THREE } from './motor.js';

const FRAG = `
uniform sampler2D tColor; uniform sampler2D tDepth; uniform vec2 uTexel; uniform float uNear; uniform float uFar; uniform float uTinta; uniform float uOrto; uniform float uEsc;
varying vec2 vUv;
float lin(float d) { return uOrto > 0.5 ? uNear + d * (uFar - uNear) : uNear * uFar / (uFar - d * (uFar - uNear)); }
vec3 aSRGB(vec3 c) { c = max(c, 0.0); return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
void main() {
  vec3 c = texture2D(tColor, vUv).rgb;
  float d0 = lin(texture2D(tDepth, vUv).r);
  float dl = lin(texture2D(tDepth, vUv - vec2(uTexel.x, 0.0)).r), dr = lin(texture2D(tDepth, vUv + vec2(uTexel.x, 0.0)).r);
  float du = lin(texture2D(tDepth, vUv + vec2(0.0, uTexel.y)).r), dd = lin(texture2D(tDepth, vUv - vec2(0.0, uTexel.y)).r);
  /* en perspectiva el salto se mide contra la distancia; en la vista paralela (las ediciones), contra una escala fija en metros */
  float e = (abs(dl + dr - 2.0 * d0) + abs(du + dd - 2.0 * d0)) / max(uOrto > 0.5 ? uEsc : d0, 0.001);
  float lejos = uOrto > 0.5 ? 1.0 : (1.0 - smoothstep(0.55 * uFar, 0.85 * uFar, d0)) * (1.0 - smoothstep(420.0, 1500.0, d0));
  float tinta = smoothstep(0.018, 0.07, e) * uTinta * lejos;
  vec3 s = aSRGB(c);
  float l = dot(s, vec3(0.299, 0.587, 0.114));
  s = mix(vec3(l), s, 1.12);
  s += (s - 0.5) * 0.06;
  s += vec3(0.024, 0.012, -0.018) * smoothstep(0.45, 0.95, l) + vec3(-0.014, 0.0, 0.026) * (1.0 - smoothstep(0.05, 0.45, l));
  s *= 1.0 - tinta * 0.5;
  vec2 q = vUv - 0.5; s *= 1.0 - dot(q, q) * 0.3;
  gl_FragColor = vec4(clamp(s, 0.0, 1.0), 1.0);
}`;

export class Acabado {
  constructor(render, { calidad = 'media', activo = true } = {}) {
    this.r = render; this.activo = !!(activo && calidad !== 'baja' && render.capabilities.isWebGL2); this.tinta = 1;
    if (!this.activo) return;
    const flotante = render.extensions.has('EXT_color_buffer_half_float') || render.extensions.has('EXT_color_buffer_float');
    const dt = new THREE.DepthTexture(2, 2); dt.type = THREE.UnsignedIntType;
    this.rt = new THREE.WebGLRenderTarget(2, 2, { type: flotante ? THREE.HalfFloatType : THREE.UnsignedByteType, samples: calidad === 'alta' ? 4 : 2, depthTexture: dt });
    this.mat = new THREE.ShaderMaterial({
      uniforms: { tColor: { value: this.rt.texture }, tDepth: { value: dt }, uTexel: { value: new THREE.Vector2(0.5, 0.5) }, uNear: { value: 0.5 }, uFar: { value: 2000 }, uTinta: { value: 1 }, uOrto: { value: 0 }, uEsc: { value: 140 } },
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: FRAG, depthTest: false, depthWrite: false
    });
    const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mat); q.frustumCulled = false;
    this.escena = new THREE.Scene(); this.escena.add(q); this.cam = new THREE.Camera();
  }
  tam() { }   /* el tamaño sale del lienzo en cada cuadro */
  /* dibuja la escena con el acabado (la tinta usa el cerca y el lejos de la cámara; en una cámara paralela, la profundidad es lineal).
     tinta: cuánta tinta en este cuadro (por omisión, this.tinta) */
  dibujar(escena, camara, tinta = this.tinta) {
    const r = this.r;
    if (!this.activo || !(camara.isPerspectiveCamera || camara.isOrthographicCamera)) { r.render(escena, camara); return; }
    const W = r.domElement.width, H = r.domElement.height;
    if (this.rt.width !== W || this.rt.height !== H) { this.rt.setSize(W, H); this.mat.uniforms.uTexel.value.set(1 / W, 1 / H); }
    const u = this.mat.uniforms; u.uNear.value = camara.near; u.uFar.value = camara.far; u.uTinta.value = tinta; u.uOrto.value = camara.isOrthographicCamera ? 1 : 0;
    /* las cuentas del cuadro (render.info: llamadas de dibujo y triángulos, que leen el diagnóstico y las pruebas): las de la escena,
       como las cuenta three.js (reinicia después del pase de las sombras, que no entra), más la del pase. Sin esto, el render() del
       pase las reiniciaba y quedaban en una llamada */
    const prev = r.getRenderTarget(), info = r.info, auto = info.autoReset;
    r.setRenderTarget(this.rt); r.render(escena, camara); r.setRenderTarget(prev);
    info.autoReset = false;
    try { r.render(this.escena, this.cam); } finally { info.autoReset = auto; }
    this._medir();
    if (this._aDirecto) this._prepararDirecto(escena, camara);
  }
  /* (14‑dic, A8) dibujar directo cambia el programa de sombreado de cada material (la pantalla va en sRGB y el lienzo del acabado en
     lineal), y armarlos todos en el cuadro del cambio era el tirón más largo de la sesión (unos 600 ms a CPU 4×, 22 programas). Ahora
     se piden antes (render.compile con la pantalla de destino) y se sigue con el acabado mientras el navegador los arma aparte
     (KHR_parallel_shader_compile): se apaga cuando estén listos, o a los 3 s. Sin esa extensión, se espera 1 s, que es lo que tarda */
  _prepararDirecto(escena, camara) {
    const r = this.r, t = performance.now();
    if (!this._listos) {
      const prev = r.getRenderTarget(); r.setRenderTarget(null);
      try { this._listos = [...r.compile(escena, camara)].map(m => r.properties.get(m).currentProgram).filter(p => p?.isReady); }
      catch { this._listos = []; } finally { r.setRenderTarget(prev); }
      this._tListos = t; return;
    }
    const espera = t - this._tListos;
    if (r.extensions.has('KHR_parallel_shader_compile') ? espera < 3000 && !this._listos.every(p => p.isReady()) : espera < 1000) return;
    this.activo = false; this.rt.dispose(); this.paso = 'directo'; this._aDirecto = false; this._listos = null;
  }
  /* (9‑dic, la flexibilidad y la R10 del plan: «nada se siente lento») el acabado se acomoda al teléfono. Si el cuadro típico (la
     mediana de una ventana de 2 s) pasa de 45 ms, primero suelta el antialias y, si sigue lento, se apaga y se dibuja directo, como en
     la calidad baja. No vuelve en la sesión (así no titila). La carga (los primeros 3 s) y las pausas largas (la pestaña oculta) no
     cuentan. this.paso dice en qué va: 'completo', 'sin antialias' o 'directo' */
  _medir() {
    const t = performance.now();
    if (this._t0 === undefined) { this._t0 = this._t = t; this._v = []; this.paso = 'completo'; return; }
    const dt = t - this._t; this._t = t;
    if (!this.activo || dt > 1000 || t - this._t0 < 3000) return;
    const v = this._v; v.push(dt); let suma = 0; for (const x of v) suma += x;
    if (suma < 2000 || v.length < 12) return;
    v.sort((x, y) => x - y); const mediana = v[v.length >> 1]; v.length = 0;
    if (mediana <= 45) return;
    if (this.rt.samples > 0) { this.rt.samples = 0; this.rt.dispose(); this.paso = 'sin antialias'; }
    else this._aDirecto = true;   // (14‑dic, A8) se apaga cuando sus sombreadores para la pantalla estén listos (_prepararDirecto)
  }
}
