/* Run City · las cabinas de los cables del Transporte Público (2‑dic: lo más reconocible de Medellín, que faltaba en el valle).
   Corren por los cables que dibuja mundo.js (las líneas de cables.json, de herramientas/cables-valle.mjs): cada línea es un lazo,
   como un cable de verdad. Las cabinas van de la primera estación a la última por un cable y vuelven por el otro (cada sentido a
   2,4 m del eje, a su izquierda), y en las estaciones de los extremos dan la vuelta por detrás del andén.
   - En la línea van a 5 m/s y en las estaciones se sueltan del cable y pasan despacio (0,4 m/s) junto al andén, para que se
     pueda subir: todas siguen el mismo horario, así que en la estación se juntan y en el vano se separan (unos 60 m).
   - Cuelgan 3,6 m bajo el cable, con el piso a la altura del andén, y se mecen un poco con la marcha.
   - El color de cada cabina es el de su línea; sin letras ni logos.
   Van todas en UNA malla instanciada (una sola llamada de dibujo) y solo se dibujan las que están a menos de 700 m del
   repartidor, sobre un sector ya armado (donde ya está el cable). */
import { THREE } from './motor.js';

const LADO = 2.4, VEL = 5, VEL_ESTACION = 0.4, ESTACION = 11, FRENADA = 15, CADA_S = 12, RADIO = 700, PASO = 2;

/* la geometría de una cabina, con el origen en la pinza (sobre el cable) y el frente hacia +z, en colores de vértice. El cuerpo va
   en blanco: lo pinta el color de la instancia (el de la línea); las ventanas, la pinza y el piso quedan oscuros */
function geometriaCabina() {
  const partes = [];
  const caja = (w, h, d, x, y, z, color) => {
    const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z);
    const c = new THREE.Color(color), n = g.attributes.position.count, col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) c.toArray(col, i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); partes.push(g);
  };
  caja(0.35, 0.3, 0.7, 0, 0, 0, '#3a3f44');           // la pinza, sobre el cable
  caja(0.12, 1.3, 0.12, 0, -0.8, 0, '#4a5056');       // el colgante
  caja(1.9, 0.18, 2.2, 0, -1.54, 0, '#d9dde0');       // el techo
  caja(2.0, 1.75, 2.3, 0, -2.5, 0, '#ffffff');        // el cuerpo (lo pinta la línea)
  caja(2.04, 0.75, 2.34, 0, -2.15, 0, '#26343f');     // las ventanas, alrededor
  caja(1.9, 0.2, 2.2, 0, -3.45, 0, '#3a3f44');        // el piso
  const pos = [], col = [], nor = [];
  for (const g of partes) { const ng = g.index ? g.toNonIndexed() : g; pos.push(...ng.attributes.position.array); col.push(...ng.attributes.color.array); nor.push(...ng.attributes.normal.array); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return geo;
}

/* el lazo de una línea: los puntos (x, y, z del valle) cada PASO m como mucho, con el tiempo acumulado de llegar a cada uno */
export function lazoDeLinea(L) {
  const A = L.apoyos; if (!A || A.length < 2) return null;
  const est = A.filter(a => a.estacion), crudo = [];
  const dir = (p, q) => { const d = Math.hypot(q.x - p.x, q.z - p.z) || 1; return [(q.x - p.x) / d, (q.z - p.z) / d]; };
  /* el punto del cable de un lado (lado = ±LADO, a la izquierda de la ida si es positivo) en el apoyo k: en los extremos, el
     corrimiento del único vano; en un apoyo donde la línea gira, la esquina en inglete (donde se cruzan los dos corrimientos),
     para que el camino no se devuelva por dentro de la curva (en Las Torres, la línea H gira 55° y dos cabinas se tocaban) */
  const esquina = (k, lado) => {
    const p = A[k], u1 = k > 0 ? dir(A[k - 1], p) : null, u2 = k + 1 < A.length ? dir(p, A[k + 1]) : null;
    if (!u1 || !u2) { const [ux, uz] = u1 || u2; return [p.x - uz * lado, p.cable, p.z + ux * lado]; }
    const v1 = [-u1[1], u1[0]], v2 = [-u2[1], u2[0]], c = v1[0] * v2[0] + v1[1] * v2[1];
    if (c < -0.5) { const [ux, uz] = u2; return [p.x - uz * lado, p.cable, p.z + ux * lado]; }   // una vuelta casi en U: sin inglete
    const f = lado / (1 + c); return [p.x + (v1[0] + v2[0]) * f, p.cable, p.z + (v1[1] + v2[1]) * f];
  };
  /* la ida: por el cable izquierdo de cada vano (el corrimiento que dibuja mundo.js), con las esquinas en inglete */
  for (let k = 0; k < A.length; k++) crudo.push(esquina(k, LADO));
  /* la vuelta en la última estación: media vuelta por delante, de un cable al otro */
  const media = (c, ux, uz, desde) => { const vx = -uz, vz = ux; for (let k = 1; k < 8; k++) { const t = Math.PI * k / 8, s = desde * Math.cos(t); crudo.push([c.x + (vx * s + ux * Math.sin(t)) * LADO, c.cable, c.z + (vz * s + uz * Math.sin(t)) * LADO]); } };
  { const [ux, uz] = dir(A[A.length - 2], A[A.length - 1]); media(A[A.length - 1], ux, uz, 1); }
  /* el regreso: los apoyos al revés, por el otro cable (el izquierdo de quien regresa) */
  for (let k = A.length - 1; k >= 0; k--) crudo.push(esquina(k, -LADO));
  /* y la vuelta en la primera estación, por detrás, hasta el cable de la ida (el lazo se cierra en el primer punto) */
  { const [ux, uz] = dir(A[0], A[1]); media(A[0], -ux, -uz, 1); }
  /* cada PASO m, con la velocidad de cada pedazo: despacio junto a las estaciones y frenando en los FRENADA m de antes */
  const pts = [], t = [0], largo = [0];
  const velEn = (x, z) => { let d = Infinity; for (const e of est) d = Math.min(d, Math.hypot(x - e.x, z - e.z)); const f = Math.min(1, Math.max(0, (d - ESTACION) / FRENADA)); return VEL_ESTACION + (VEL - VEL_ESTACION) * f * f * (3 - 2 * f); };
  for (let i = 0; i < crudo.length; i++) {
    const a = crudo[i], b = crudo[(i + 1) % crudo.length], d = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.ceil(d / PASO));
    for (let k = 0; k < n; k++) {
      const p = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, a[2] + (b[2] - a[2]) * k / n];
      if (pts.length) { const q = pts[pts.length - 1], l = Math.hypot(p[0] - q[0], p[2] - q[2]); if (l < 1e-6) continue; largo.push(largo[largo.length - 1] + l); t.push(t[t.length - 1] + l / velEn((p[0] + q[0]) / 2, (p[2] + q[2]) / 2)); }
      pts.push(p);
    }
  }
  { const p = pts[0], q = pts[pts.length - 1], l = Math.hypot(p[0] - q[0], p[2] - q[2]); largo.push(largo[largo.length - 1] + l); t.push(t[t.length - 1] + l / velEn((p[0] + q[0]) / 2, (p[2] + q[2]) / 2)); }
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity; for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); z0 = Math.min(z0, p[2]); z1 = Math.max(z1, p[2]); }
  return { id: L.id, color: L.color, apoyos: A, pts, t, largo, vuelta: t[t.length - 1], caja: [x0, z0, x1, z1] };
}

/* dónde va una cabina del lazo a los τ s de su vuelta: el punto, el rumbo (desde el norte, hacia el oriente) y la velocidad */
export function enLazo(l, tau) {
  const T = l.t, n = l.pts.length; tau = ((tau % l.vuelta) + l.vuelta) % l.vuelta;
  let lo = 0, hi = T.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (T[m] <= tau) lo = m; else hi = m; }
  const a = l.pts[lo % n], b = l.pts[(lo + 1) % n], dt = T[lo + 1] - T[lo] || 1, f = (tau - T[lo]) / dt;
  /* el rumbo, de la cuerda entre 4 m atrás y 4 m adelante por el lazo: gira parejo en los empalmes de las estaciones y en la
     media vuelta, sin saltos de un pedazo al otro */
  const s = l.largo[lo] + (l.largo[lo + 1] - l.largo[lo]) * f, r0 = puntoEnLargo(l, s - 4), r1 = puntoEnLargo(l, s + 4);
  return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, z: a[2] + (b[2] - a[2]) * f, rumbo: Math.atan2(r1[0] - r0[0], r1[1] - r0[1]), vel: (l.largo[lo + 1] - l.largo[lo]) / dt };
}

/* el punto (x, z) del lazo a s m del principio, dando la vuelta */
function puntoEnLargo(l, s) {
  const S = l.largo, n = l.pts.length, total = S[S.length - 1]; s = ((s % total) + total) % total;
  let lo = 0, hi = S.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (S[m] <= s) lo = m; else hi = m; }
  const a = l.pts[lo % n], b = l.pts[(lo + 1) % n], f = (s - S[lo]) / (S[lo + 1] - S[lo] || 1);
  return [a[0] + (b[0] - a[0]) * f, a[2] + (b[2] - a[2]) * f];
}

export class Cabinas {
  constructor({ escena, mundo }) {
    this.mundo = mundo; this.cabinas = []; this.reloj = 0; this.listo = false; this.capacidad = 0;
    /* el paseo en cable (paseo-cable.js): el horario corre más rápido mientras se va en una cabina (todas al mismo paso, así
       que ninguna se adelanta ni se queda), y la cabina donde va el jugador no se dibuja (la vista es desde adentro) */
    this.acelerar = 1; this.ocultar = null;
    this.escena = escena;
    this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._e = new THREE.Euler(); this._v = new THREE.Vector3(); this._s = new THREE.Vector3(1, 1, 1); this._c = new THREE.Color();
  }
  _preparar() {
    const C = this.mundo.cables; if (!C || !C.length) return false;
    this.lineas = C.map(lazoDeLinea).filter(Boolean); if (!this.lineas.length) return false;
    /* una cabina cada CADA_S s de horario: unos 60 m en la línea */
    for (const l of this.lineas) { const n = Math.max(2, Math.round(l.vuelta / CADA_S)); for (let k = 0; k < n; k++) this.cabinas.push({ l, fase: l.vuelta * k / n, mece: k * 2.39 }); }
    this.capacidad = this.cabinas.length;
    this.malla = new THREE.InstancedMesh(geometriaCabina(), new THREE.MeshLambertMaterial({ vertexColors: true }), this.capacidad);
    this.malla.name = 'cabinas'; this.malla.count = 0; this.malla.frustumCulled = false; this.malla.castShadow = true;
    this.malla.setColorAt(0, this._c.set('#ffffff'));   // el color por instancia existe desde el principio (el sombreador lo trae compilado)
    this.escena.add(this.malla);
    return true;
  }
  paso(dt, p) {
    if (!this.listo) { if (!this.mundo.cables) return; this.listo = this._preparar(); if (!this.listo) { this.mundo.cables = null; return; } }
    this.reloj += dt * this.acelerar;
    let n = 0;
    for (const l of this.lineas) {
      const [x0, z0, x1, z1] = l.caja;   // la línea entera lejos: ni se calcula
      if (p.x < x0 - RADIO || p.x > x1 + RADIO || p.z < z0 - RADIO || p.z > z1 + RADIO) continue;
      this._c.set(l.color);
      for (const C of this.cabinas) {
        if (C.l !== l) continue;
        const q = enLazo(l, this.reloj + C.fase);
        if (Math.abs(q.x - p.x) > RADIO || Math.abs(q.z - p.z) > RADIO) continue;
        if (!this.mundo.sectores.has(this.mundo.idSector(q.x, q.z))) continue;   // el cable de ese sector todavía no está
        const o = this.ocultar; if (o && Math.hypot(q.x - o.x, q.y - 2.5 - o.y, q.z - o.z) < 4) continue;   // la cabina del paseo
        /* la escena pone el norte en −z: el rumbo del valle gira la malla π − rumbo; se mece de lado, más cuanto más rápido va */
        this._v.set(q.x, q.y, -q.z); this._e.set(0, Math.PI - q.rumbo, 0.03 * Math.min(1, q.vel / VEL) * Math.sin(this.reloj * 1.3 + C.mece), 'XYZ');
        this._q.setFromEuler(this._e); this._m.compose(this._v, this._q, this._s);
        this.malla.setMatrixAt(n, this._m); this.malla.setColorAt(n, this._c); n++;
      }
    }
    this.malla.count = n; this.malla.instanceMatrix.needsUpdate = true; if (this.malla.instanceColor) this.malla.instanceColor.needsUpdate = true;
  }
  estado() { return { cabinas: this.capacidad, visibles: this.malla ? this.malla.count : 0, lineas: (this.lineas || []).map(l => l.id) }; }
}
