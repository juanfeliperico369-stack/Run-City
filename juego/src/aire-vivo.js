/* Run City · el aire con vida (0.72.0): lo que flota alrededor. De día, el polen que brilla al sol y los pétalos amarillos y rosados de
   los guayacanes y los ocobos, que caen girando con el viento; de noche, los cocuyos a ras del piso. Con lluvia no hay nada.
   Va en una sola llamada de dibujo y sin gastar en el procesador: cada punto se mueve en el sombreador, dentro de una caja que sigue al
   jugador y se repite, y se desvanece antes del borde. Los cocuyos suben y bajan su luz despacio (menos de una vez por segundo, A‑6) y
   todo se apaga con «menos movimiento». Nada queda pintado en el suelo: lo que cae se desvanece antes de llegar. */
import { THREE } from './motor.js';
export class AireVivo {
  constructor({ escena, calidad = 'media' }) {
    const n = this.n = calidad === 'alta' ? 200 : calidad === 'media' ? 120 : 0; if (!n) return;
    const pos = new Float32Array(n * 3), s = new Float32Array(n); let a = 99; const azar = () => { a = (a * 16807) % 2147483647; return a / 2147483647; };
    for (let i = 0; i < n; i++) { pos[i * 3] = azar(); pos[i * 3 + 1] = azar(); pos[i * 3 + 2] = azar(); s[i] = azar(); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aSem', new THREE.BufferAttribute(s, 1));
    this.u = { uT: { value: 0 }, uCentro: { value: new THREE.Vector3() }, uDia: { value: 1 }, uK: { value: 0 }, uAlto: { value: 800 }, uSolC: { value: new THREE.Color('#fff3d6') } };
    const m = new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, fog: false,
      vertexShader: `attribute float aSem; uniform float uT, uDia, uK, uAlto; uniform vec3 uCentro; varying vec4 vCol; varying vec3 vForma; uniform vec3 uSolC;
void main() {
  float tipo = aSem < 0.42 ? 0.0 : 1.0, cocuyo = step(0.5, 1.0 - uDia); vec3 caja = vec3(64.0, 15.0, 64.0);
  vec3 q = position * caja; float s = aSem * 37.0;
  q += vec3(uT * (0.7 + aSem), -uT * mix(0.55 + 0.5 * fract(s), 0.05, tipo), uT * 0.35) * (1.0 - 0.8 * cocuyo);
  q += vec3(sin(uT * 0.9 + s), sin(uT * 0.7 + s * 2.0) * 0.4, cos(uT * 0.8 + s * 1.3)) * mix(0.8, 1.6, cocuyo);
  q.xz = mod(q.xz - uCentro.xz, caja.xz) - caja.xz * 0.5; q.y = mod(q.y, caja.y);
  if (cocuyo > 0.5) q.y = q.y * 0.22 + 0.4;
  vec3 b = vec3(1.0) - smoothstep(vec3(0.36, 1.0, 0.36), vec3(0.5, 1.1, 0.5), abs(vec3(q.x, 0.0, q.z)) / caja);
  float borde = b.x * b.z * smoothstep(0.05, 1.4, q.y) * (1.0 - smoothstep(0.75, 1.0, q.y / caja.y));
  vec4 mv = viewMatrix * vec4(uCentro.x + q.x, uCentro.y + q.y, uCentro.z + q.z, 1.0); gl_Position = projectionMatrix * mv;
  float tam = mix(mix(0.26, 0.1, tipo), 0.34, cocuyo);
  gl_PointSize = clamp(tam * uAlto * projectionMatrix[1][1] * 0.5 / max(-mv.z, 1.0), 1.6, 22.0);
  vec3 flor = mix(vec3(1.0, 0.74, 0.1), vec3(0.93, 0.5, 0.66), step(0.24, aSem));
  float pulso = 0.5 + 0.5 * sin(uT * 2.2 + s * 5.0);
  vCol = cocuyo > 0.5 ? vec4(vec3(0.75, 1.0, 0.28) * 1.3, pulso * pulso * step(0.5, aSem)) : mix(vec4(flor * (0.35 + 0.65 * uSolC), 0.95), vec4(uSolC * 1.3, 0.5), tipo);
  vCol.a *= borde * uK; vForma = vec3(uT * (1.0 + fract(s)) + s, cocuyo > 0.5 ? 2.0 : tipo, 0.0);
}`,
      fragmentShader: `varying vec4 vCol; varying vec3 vForma;
void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0; float a;
  if (vForma.y < 0.5) { float c = cos(vForma.x), s = sin(vForma.x); p = mat2(c, -s, s, c) * p; p.y *= 1.5 + abs(sin(vForma.x * 0.7)) * 2.0; a = 1.0 - smoothstep(0.75, 1.0, length(p)); }
  else a = pow(max(1.0 - length(p), 0.0), vForma.y > 1.5 ? 2.0 : 1.2);
  a *= vCol.a; if (a < 0.01) discard; gl_FragColor = vec4(vCol.rgb, a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` });
    this.puntos = new THREE.Points(g, m); this.puntos.name = 'aire-vivo'; this.puntos.frustumCulled = false; this.puntos.visible = false; escena.add(this.puntos);
  }
  paso(dt, p, amb, { quieto = false, detalle = 1, enAgua = false, alto = 800 } = {}) {
    if (!this.n) return;
    const u = this.u, meta = quieto || !detalle ? 0 : Math.max(0, 1 - amb.lluvia * 2) * (enAgua ? 0 : 1) * (1 - 0.6 * amb.neblina);
    /* al pasar del día a la noche se apagan los unos y se encienden los otros, sin saltos */
    const dn = Math.min(1, Math.abs(amb.dia - 0.5) * 5); u.uK.value += (meta * dn - u.uK.value) * Math.min(1, dt * 1.5);
    this.puntos.visible = u.uK.value > 0.02; if (!this.puntos.visible) return;
    u.uT.value += Math.min(dt, 0.1); u.uDia.value = amb.dia; u.uCentro.value.set(p.x, p.y, -p.z); u.uAlto.value = alto; u.uSolC.value.copy(amb.sol.color);
  }
  estado() { return { visible: !!this.puntos?.visible, k: this.n ? +this.u.uK.value.toFixed(2) : 0 }; }
}
