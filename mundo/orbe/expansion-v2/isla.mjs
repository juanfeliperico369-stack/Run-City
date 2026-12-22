/* Run City · Orbe II · la isla dibujada como un todo (A6, pedido del autor del 7‑dic, § 3.4: «el mapa quedó hecho de círculos
   pegados uno tras otro: no tiene forma de mapa ni de isla»). Coordenadas [x, z] en metros: x al oriente y z al norte.

   La costa: la silueta de territorio.json es el dibujo a mano alzada (el control). Sobre ella, un desplazamiento fractal por el
   punto medio, de 900 m a 50 m, le pone cabos, bahías y caletas. No se mueve:
   - la orilla de la ciudad de hoy (los lados de la costa vieja que siguen en la silueta): su malecón, su puerto y su aeropuerto;
   - lo que vive junto al agua: las dos playas, el muelle y el Paseo de la Brisa, el faro, Punta Sal y el puerto ligero;
   - los corredores: ninguna bahía se mete hasta una carretera.
   Cerca de cada cosa fija, el desplazamiento se apaga suave (de 0 a 1 entre 140 y 420 m). Lo que se movería a una celda de mar
   puro (las 5 que no se arman) o fuera de los límites se queda en su punto medio.

   Los ríos: nacen en la cordillera y bajan al mar por la línea de mayor pendiente, con un cauce que se cava en el relieve. Con
   su nivel en cada punto, que nunca sube, y su ancho, que crece hacia la desembocadura. El juego los dibuja y los nada como el
   Río Mundo (sector.agua, tipo «rio», puntos [x, z, nivel, ancho]).

   Determinista: la misma entrada da la misma salida. Es diseño ficticio, no geografía medida. */
import * as G from '../diseno/geo.mjs';
import * as D from '../diseno/orbe.mjs';

const suave = (a, b, t) => { const k = Math.max(0, Math.min(1, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
const hash = (x, z, s = 0) => { let h = (Math.round(x * 10) * 374761393 + Math.round(z * 10) * 668265263 + s * 2246822519) ^ 0x5bd1e995; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

/* ============ la costa ============ */
const clave = p => p[0] + ',' + p[1];
/* un lado de la silueta es de la ciudad de hoy si sus dos puntas siguen seguidas en la costa vieja */
function ladosDeHoy(control) {
  const enL = new Map(D.COSTA.map((p, i) => [clave(p), i])), n = D.COSTA.length;
  return control.map((a, i) => { const b = control[(i + 1) % control.length], ia = enL.get(clave(a)), ib = enL.get(clave(b)); return ia !== undefined && ib !== undefined && (ib === (ia + 1) % n || ia === (ib + 1) % n); });
}
/* lo que no se mueve: los puntos y las polilíneas que fijan la costa (de territorio.json) */
function fijos(T) {
  const pts = [], lineas = [];
  for (const h of T.hitos) pts.push(h.posicion);
  for (const c of T.caminos) lineas.push(c.puntos);
  /* las playas (generar.mjs, PLAYAS) y la bahía de Brisamar con su paseo */
  lineas.push([[5280, 3600], [4560, 4170]], [[5000, 750], [5290, 1220]]);
  return { pts, lineas };
}
/* la silueta redibujada (A6): de la orilla de hoy al sur de la ciudad (3250, 1030), por el oriente y el norte, hasta la orilla de
   hoy al occidente (60, 1700). Rasgos: la caleta del sur, el cabo de Punta Sal y su playa, la bahía de las Fincas, el cabo del
   Faro, la Bahía de Brisamar con su playa, la cabeza de los Farallones, la Ensenada del Norte, el Cabo de la Bruma al noroeste y
   la caleta del occidente. Las celdas de mar puro (G4, H4, K4, A‑N5 y K‑N5) quedan en el agua */
export const SILUETA = [
  [3250, 1030], [3420, 820], [3600, 640], [3760, 700], [3900, 540], [4350, 460], [4780, 560], [5120, 850], [5330, 1300],
  [5445, 1700], [5380, 1900], [5250, 2060], [5020, 2380], [5230, 2700], [5420, 3050], [5465, 3230], [5320, 3490],
  [5100, 3800], [4800, 4040], [4430, 4230], [4150, 4300], [3990, 4440], [3800, 4380], [3520, 4200], [3200, 4400],
  [2740, 4390], [2450, 4040], [2250, 3990], [2000, 4250], [1980, 4440], [1510, 4270], [1100, 4100], [780, 3860],
  [520, 3940], [370, 3960], [320, 3700], [470, 3520], [290, 3170], [175, 2750], [380, 2460], [170, 2300], [100, 2050]
];
export function siluetaControl(T) {
  const i0 = T.costa.findIndex(p => p[0] === 3250 && p[1] === 1030), i1 = T.costa.findIndex(p => p[0] === 60 && p[1] === 1700);
  if (i0 < 0 || i1 < 0) throw new Error('la costa de territorio.json cambió: revisa SILUETA');
  return [...T.costa.slice(0, i0), ...SILUETA, ...T.costa.slice(i1)];
}
export function costaIsla(T) {
  const control = siluetaControl(T), deHoy = ladosDeHoy(control), F = fijos(T), [lx0, lz0, lx1, lz1] = T.limites;
  const mar = new Set(T.sectores.filter(s => s.estado === 'mar').map(s => s.columna + ',' + s.fila));
  const S = T.tamano_m || 500, enMar = p => mar.has(Math.floor(p[0] / S) + ',' + Math.floor(p[1] / S));
  const ladosVivos = control.map((a, i) => [a, control[(i + 1) % control.length], deHoy[i]]);
  /* el peso del desplazamiento en un punto: 0 junto a lo fijo y a la orilla de hoy, 1 lejos */
  const peso = p => {
    let d = Infinity, c = Infinity;
    for (const q of F.pts) d = Math.min(d, G.dist(p, q));
    for (const L of F.lineas) for (let i = 1; i < L.length; i++) c = Math.min(c, G.distPuntoSegmento(p, L[i - 1], L[i]));
    for (const [a, b, h] of ladosVivos) if (h) d = Math.min(d, G.distPuntoSegmento(p, a, b));
    return Math.min(suave(90, 320, d), suave(60, 220, c));
  };
  const out = [];
  const partir = (a, b, nivel) => {
    const L = G.dist(a, b);
    if (L < 50) return;   // más fino que 50 m solo sería ruido: el relieve se muestrea cada 10 m y la espuma lo dibujaría dentado
    const m = G.lerp2(a, b, 0.5), n = G.perp(G.norm(G.sub(b, a)));
    /* la amplitud baja con la escala (dimensión fractal ≈ 1,25) y se apaga cerca de lo fijo */
    const amp = Math.min(L * (L > 150 ? 0.32 : 0.17), 240) * peso(m), r = hash(m[0], m[1], nivel) * 2 - 1;
    let q = G.add(m, G.mul(n, r * amp));
    if (enMar(q) || q[0] < lx0 + 30 || q[0] > lx1 - 30 || q[1] < lz0 + 30 || q[1] > lz1 - 30) q = m;
    q = G.rp(q);
    partir(a, q, nivel + 1); out.push(q); partir(q, b, nivel + 1);
  };
  for (let i = 0; i < control.length; i++) {
    const a = control[i], b = control[(i + 1) % control.length];
    out.push(a);
    if (!deHoy[i]) partir(a, b, 0);
  }
  /* sin vueltas sobre sí misma: si dos lados se cortan, el pedazo se queda con la silueta de control */
  for (let i = 0; i < out.length; i++) for (let j = i + 2; j < out.length; j++) {
    if (i === 0 && j === out.length - 1) continue;
    if (G.corte(out[i], out[(i + 1) % out.length], out[j], out[(j + 1) % out.length])) throw new Error('la costa se corta en ' + out[i] + ' y ' + out[j]);
  }
  return out;
}
