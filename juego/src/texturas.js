/* Run City · las texturas del juego se dibujan en un lienzo al arrancar (sin archivos): fachadas con ventanas al estilo
   Run Scooter (marcos planos, unas encendidas y otras no) y su mapa de luz para la noche de la Edición Neón. */
import { THREE } from './motor.js';

export function texturaFachada() {
  const W = 256, c = document.createElement('canvas'); c.width = c.height = W;
  const x = c.getContext('2d'), l = document.createElement('canvas'); l.width = l.height = W;
  const y = l.getContext('2d');
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, W); y.fillStyle = '#000000'; y.fillRect(0, 0, W, W);
  /* 4 × 4 ventanas por baldosa: cada baldosa es 4 pisos de 3,1 m y 4 columnas de 3,2 m */
  const cel = W / 4;
  let semilla = 7; const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const x0 = i * cel, y0 = j * cel, mx = cel * 0.22, my = cel * 0.2;
    x.fillStyle = '#dedad0'; x.fillRect(x0, y0 + cel - 6, cel, 6);
    const encendida = azar() < 0.42;
    x.fillStyle = encendida ? '#ffe9a8' : '#5b6b78'; x.fillRect(x0 + mx, y0 + my, cel - 2 * mx, cel - 2 * my);
    x.fillStyle = 'rgba(255,255,255,0.35)'; x.fillRect(x0 + mx, y0 + my, (cel - 2 * mx) * 0.35, cel - 2 * my);
    x.fillStyle = '#c9c4b8'; x.fillRect(x0 + mx - 2, y0 + cel - my, cel - 2 * mx + 4, 3);
    if (encendida) { y.fillStyle = '#ffd98a'; y.fillRect(x0 + mx, y0 + my, cel - 2 * mx, cel - 2 * my); }
  }
  const mapa = new THREE.CanvasTexture(c), luz = new THREE.CanvasTexture(l);
  for (const t of [mapa, luz]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.generateMipmaps = true; }
  return { mapa, luz };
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
