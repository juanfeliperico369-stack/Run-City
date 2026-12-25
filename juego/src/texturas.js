/* Run City · las texturas del juego se dibujan en datos al arrancar (sin archivos): las fachadas y las cubiertas de Medellín
   (comun/modelos/fachadas.js, un arreglo de texturas con una capa por clase) y el detalle del suelo. */
import { THREE } from './motor.js';
import { dibujarFachadas } from '../../comun/modelos/fachadas.js';

/* lado: los píxeles de cada capa (512; 256 en los equipos modestos: 18 o 4,5 MB de video) */
export function texturaFachadas(lado = 512) {
  const { datos, N, capas } = dibujarFachadas(lado), t = new THREE.DataArrayTexture(datos, N, N, capas);
  t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = THREE.RepeatWrapping;   // son datos: sin espacio de color
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}

/* el detalle del suelo (pedido del autor del 29‑nov: «las texturas deben llevar mejor detalle de yerbas y flores»), en datos
   (sin el premultiplicado del lienzo), 256 × 256, que se repite en coordenadas del mundo:
   - R: hojas de pasto (trazos cortos, claros y oscuros);
   - G: grano (tierra, arena y manchas de grama más seca o más verde);
   - B: el tono de cada florecita;
   - A: dónde hay florecitas (puntos pequeños y escasos: de lejos se funden, de cerca las hay en 3D, vegetacion.js).
   El suelo solo lleva lo que de verdad es plano (pedido del 25‑nov, P3): pasto, tierra y arena; lo que tiene altura es 3D. */
export function texturaSuelo() {
  const N = 256, d = new Uint8Array(N * N * 4);
  let semilla = 11; const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < N * N; i++) { d[i * 4] = 128; d[i * 4 + 1] = 128 + Math.round((azar() - 0.5) * 60); d[i * 4 + 2] = Math.round(azar() * 255); d[i * 4 + 3] = 0; }
  const pon = (x, y, c, v, k = 1) => { x = ((x % N) + N) % N; y = ((y % N) + N) % N; const i = (y * N + x) * 4 + c; d[i] = Math.round(d[i] * (1 - k) + v * k); };
  /* las hojas de pasto: 2600 trazos de 3 a 8 píxeles, casi verticales, claros arriba */
  for (let n = 0; n < 2600; n++) {
    const x0 = azar() * N, y0 = azar() * N, L = 3 + azar() * 5, a = -Math.PI / 2 + (azar() - 0.5) * 0.9, claro = azar() < 0.55;
    for (let t = 0; t < L; t++) pon(Math.round(x0 + Math.cos(a) * t), Math.round(y0 + Math.sin(a) * t), 0, claro ? 150 + t * 12 : 70 + t * 5, 0.85);
  }
  /* las manchas de grano: grama seca o tierra a ratos (círculos suaves) */
  for (let n = 0; n < 70; n++) {
    const cx = azar() * N, cy = azar() * N, r = 4 + azar() * 14, v = azar() < 0.5 ? 85 : 175;
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const q = Math.hypot(x, y) / r; if (q < 1) pon(Math.round(cx + x), Math.round(cy + y), 1, v, (1 - q) * 0.45); }
  }
  /* las florecitas: 60 puntos de 3 × 3 (con las esquinas sin pintar: redondas) */
  for (let n = 0; n < 60; n++) { const x = Math.floor(azar() * N), y = Math.floor(azar() * N), tono = Math.round(azar() * 255); for (let dy = 0; dy < 3; dy++) for (let dx = 0; dx < 3; dx++) { if ((dx === 0 || dx === 2) && (dy === 0 || dy === 2)) continue; pon(x + dx, y + dy, 3, 255); pon(x + dx, y + dy, 2, tono); } }
  const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat, THREE.UnsignedByteType);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}
