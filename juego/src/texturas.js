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
