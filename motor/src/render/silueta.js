/* Motor City 6 · render/silueta.js — la silueta lejana del mundo (O2‑A3 de Orbe II).
   El terreno de toda la isla en baja resolución, en UNA malla y UNA llamada de dibujo, para que se vean la cordillera, la
   costa y los pueblos lejanos más allá de los sectores cargados. Va 0,6 m por debajo del relieve de los sectores (que la
   tapan donde ya cargaron) y se funde con la niebla de la escena. Los pueblos lejanos van como volúmenes sencillos
   (`bloques`), sin simular nada de su vida: solo su forma contra el cielo.
   Datos (en el índice de sectores, campo opcional `silueta`):
     { x0, z0, paso, nx, nz, alturas_m: [nx·nz, fila a fila de sur a norte], bloques?: [{ x, z, ancho, largo, alto, base? }],
       tintas?: [[desde_m, '#rrggbb'], …], colores?: { muro?: '#rrggbb', techo?: '#rrggbb' } }
   Coordenadas de datos (x al oriente, z al norte), como los sectores. Sin `tintas` ni `colores` se ve como Orbe (playa, pasto,
   monte, roca; muros de cal y techos de teja); una ciudad grande trae los suyos (Turno Cero: la otra orilla de Manhattan). */
import * as THREE from './three.js';

const fin = Number.isFinite, COLOR = /^#[0-9a-f]{6}$/i;
/** ¿Sirven estos datos de silueta? Devuelve el motivo si no, o null si sirven. */
export function motivoSiluetaInvalida(s) {
  if (!s || typeof s !== 'object') return 'sin datos';
  if (![s.x0, s.z0, s.paso].every(fin) || s.paso <= 0) return 'origen o paso inválidos';
  if (!Number.isInteger(s.nx) || !Number.isInteger(s.nz) || s.nx < 2 || s.nz < 2 || s.nx * s.nz > 250000) return 'rejilla inválida';
  if (!Array.isArray(s.alturas_m) || s.alturas_m.length !== s.nx * s.nz || !s.alturas_m.every(fin)) return 'alturas inválidas';
  if (s.bloques !== undefined && (!Array.isArray(s.bloques) || !s.bloques.every(b => b && [b.x, b.z, b.ancho, b.largo, b.alto].every(fin) && b.ancho > 0 && b.largo > 0 && b.alto > 0 && (b.base === undefined || fin(b.base))))) return 'bloques inválidos';
  if (s.tintas !== undefined && (!Array.isArray(s.tintas) || !s.tintas.length || !s.tintas.every((t, i) => Array.isArray(t) && t.length === 2 && fin(t[0]) && COLOR.test(t[1]) && (i === 0 || t[0] > s.tintas[i - 1][0])))) return 'tintas inválidas';
  if (s.colores !== undefined && (!s.colores || typeof s.colores !== 'object' || !['muro', 'techo'].every(k => s.colores[k] === undefined || COLOR.test(s.colores[k])))) return 'colores inválidos';
  return null;
}

/* los colores de la tierra vista de lejos: playa, pasto, monte, roca; el fondo del mar queda bajo el agua */
const TINTAS = [[-1e9, 0x3b6f82], [0, 0xcdbf98], [1.6, 0x6f8a4e], [25, 0x5f7c44], [90, 0x6c6a48], [160, 0x7a6c56], [215, 0x938c82]];
function tinta(h, c, T = TINTAS) { let k = 0; while (k + 1 < T.length && h >= T[k + 1][0]) k++; return c.setHex(T[k][1]); }

/** Arma la malla de la silueta. `origen` es el origen de dibujo de la escena (el mismo de MundoSectores). */
export function crearSilueta(s, { origen = [0, 0, 0], hundir = 0.6 } = {}) {
  const motivo = motivoSiluetaInvalida(s); if (motivo) throw new RangeError('Silueta inválida: ' + motivo);
  const pos = [], col = [], idx = [], c = new THREE.Color(), T = s.tintas ? s.tintas.map(([h, x]) => [h, parseInt(x.slice(1), 16)]) : TINTAS;
  for (let j = 0; j < s.nz; j++) for (let i = 0; i < s.nx; i++) {
    const h = s.alturas_m[j * s.nx + i];
    pos.push(s.x0 + i * s.paso - origen[0], h - hundir - origen[1], s.z0 + j * s.paso - origen[2]);
    tinta(h, c, T); col.push(c.r, c.g, c.b);
  }
  /* el orden que mira hacia arriba con z al norte (el de los sectores) */
  for (let j = 0; j < s.nz - 1; j++) for (let i = 0; i < s.nx - 1; i++) { const a = j * s.nx + i, b = a + 1, e = a + s.nx, f = e + 1; idx.push(a, e, b, b, e, f); }
  /* los pueblos lejanos: cajas con el color de la cal (o el de `colores`), sin tapas abajo */
  const muro = new THREE.Color(s.colores?.muro ?? 0xd9d2c4), techo = new THREE.Color(s.colores?.techo ?? 0xa0634a);
  for (const b of s.bloques || []) {
    const base = (b.base ?? 0) - origen[1], x0 = b.x - b.ancho / 2 - origen[0], x1 = b.x + b.ancho / 2 - origen[0], z0 = b.z - b.largo / 2 - origen[2], z1 = b.z + b.largo / 2 - origen[2], y1 = base + b.alto;
    const v = (x, y, z, k) => { pos.push(x, y, z); col.push(k.r, k.g, k.b); return pos.length / 3 - 1; };
    /* una cara de cuatro puntos (abajo‑izq., abajo‑der., arriba‑izq., arriba‑der.) que mira hacia `fuera` */
    const cara = (p, k, fuera) => {
      const [p0, p1, p2] = p, u = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]], w = [p2[0] - p0[0], p2[1] - p0[1], p2[2] - p0[2]];
      const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], [a, b2, e, f] = p.map(q => v(...q, k));
      if (n[0] * fuera[0] + n[1] * fuera[1] + n[2] * fuera[2] > 0) idx.push(a, b2, e, b2, f, e); else idx.push(a, e, b2, b2, e, f);
    };
    cara([[x0, base, z0], [x1, base, z0], [x0, y1, z0], [x1, y1, z0]], muro, [0, 0, -1]);   // sur
    cara([[x1, base, z1], [x0, base, z1], [x1, y1, z1], [x0, y1, z1]], muro, [0, 0, 1]);    // norte
    cara([[x0, base, z1], [x0, base, z0], [x0, y1, z1], [x0, y1, z0]], muro, [-1, 0, 0]);   // occidente
    cara([[x1, base, z0], [x1, base, z1], [x1, y1, z0], [x1, y1, z1]], muro, [1, 0, 0]);    // oriente
    cara([[x0, y1, z0], [x1, y1, z0], [x0, y1, z1], [x1, y1, z1]], techo, [0, 1, 0]);       // techo
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere();
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true }));
  m.name = 'silueta'; m.receiveShadow = false; m.castShadow = false; m.matrixAutoUpdate = false; m.updateMatrix();
  m.userData.silueta = { celdas: (s.nx - 1) * (s.nz - 1), bloques: (s.bloques || []).length };
  return m;
}

/** Suelta la malla de la silueta (geometría y material). */
export function soltarSilueta(m) { if (!m) return; m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); }
