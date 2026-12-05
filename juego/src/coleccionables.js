/* Run City · lo que se recoge en Orbe:
   - las páginas de revista (la moneda de EMSAY, R5): en hileras sobre las ciclovías, como las monedas de Run Scooter
     (una hilera cada ~90 m, generadas con semilla por sector; se vuelven a poner a los 3 minutos);
   - las 12 primeras páginas perdidas (la historia, paginas.json) en los lugares que nombran;
   - las 7 pistas del Señor Lugares (R12), con su nota.
   Todo con instancias (un dibujo por tipo) y la vista de cerca: lo lejano no se anima. */
import { THREE } from './motor.js';
import { OBJETOS } from '../../comun/modelos/objetos.js';
import { materialPlano } from '../../comun/modelos/malla.js';

const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const MAX = 1600;

export class Coleccionables {
  constructor({ escena, mundo, prologo, guardado }) {
    Object.assign(this, { escena, mundo, prologo, guardado });
    this.mat = materialPlano({ emision: 0.9 });
    this.paginas = []; this.sectoresListos = new Set();
    this.inst = new THREE.InstancedMesh(OBJETOS.pagina().geometria(), this.mat, MAX); this.inst.count = 0; this.inst.frustumCulled = false; this.inst.name = 'paginas';
    escena.add(this.inst);
    /* páginas perdidas y pistas: mallas sueltas (son pocas) */
    const gp = OBJETOS.paginaPerdida().geometria(), gh = OBJETOS.halo('#ffc23a').geometria();
    this.perdidas = prologo.paginas_perdidas.filter(p => !guardado.perdidas.includes(p.n)).map(p => {
      const g = new THREE.Group(); g.add(new THREE.Mesh(gp, this.mat)); const h = new THREE.Mesh(gh, this.mat); h.scale.setScalar(1.3); g.add(h); g.scale.setScalar(1.3);
      g.name = 'pagina-perdida-' + p.n; escena.add(g); return { ...p, g, y: 0 };
    });
    const gs = OBJETOS.sobre().geometria(), gv = OBJETOS.halo('#a42cff').geometria();
    this.pistas = [];
    this._gs = gs; this._gv = gv;
    this.mx = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.v = new THREE.Vector3(); this.k = new THREE.Vector3(1.6, 1.6, 1.6); this.eje = new THREE.Vector3(0, 1, 0);
  }
  /* las pistas salen de los hitos de los sectores (tipo pista_senor_lugares) */
  _pistasDe(s) {
    for (const h of s.hitos) if (h.tipo === 'pista_senor_lugares' && !this.pistas.some(p => p.id === h.id) && !this.guardado.pistas.includes(h.id)) {
      const g = new THREE.Group(); const m = new THREE.Mesh(this._gs, this.mat); m.scale.setScalar(3); g.add(m); const v = new THREE.Mesh(this._gv, this.mat); v.scale.setScalar(1.1); g.add(v);
      g.name = 'pista-' + h.id; this.escena.add(g); this.pistas.push({ id: h.id, posicion: h.posicion, objeto: h.objeto, g });
    }
  }
  _sembrar(s) {
    const r = (() => { let a = hash(s.id) || 1; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })();
    for (const t of s.tramos) {
      if (t.red !== 'ciclovia') continue;
      const pts = t.puntos; let acc = 0, proxima = 20 + r() * 60;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        while (proxima < acc + l) {
          const f = (proxima - acc) / l, dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l, carril = (Math.floor(r() * 3) - 1) * Math.min(1.1, t.ancho_m / 4);
          for (let k = 0; k < 6 && this.paginas.length < MAX; k++) {
            const x = a[0] + (b[0] - a[0]) * f + dx * k * 3 - dz * carril, z = a[1] + (b[1] - a[1]) * f + dz * k * 3 + dx * carril;
            this.paginas.push({ x, z, y: null, viva: true, vuelve: 0, sector: s.id });
          }
          proxima += 80 + r() * 60;
        }
        acc += l;
      }
    }
  }
  /* cada cuadro: siembra lo de los sectores cargados, anima lo cercano y revisa qué se recogió */
  actualizar(p, dt, t) {
    const eventos = [];
    for (const [id, s] of this.mundo.datos) if (!this.sectoresListos.has(id) && this.mundo.sectores.has(id)) { this.sectoresListos.add(id); this._sembrar(s); this._pistasDe(s); }
    let n = 0;
    this.q.setFromAxisAngle(this.eje, t * 2.2);
    for (const pg of this.paginas) {
      if (!pg.viva) { if ((pg.vuelve -= dt) <= 0) pg.viva = true; else continue; }
      const dx = pg.x - p.x, dz = pg.z - p.z, d2 = dx * dx + dz * dz;
      if (d2 > 260 * 260) continue;
      if (pg.y === null) pg.y = this.mundo.superficie(pg.x, pg.z, 999).h + 1.0;
      const R = Math.max(1.9, this.radioBase || 0, this.radioIman || 0);   /* el imán de páginas (Ojo de editor o racha) agranda el alcance */
      if (d2 < R * R && Math.abs(pg.y - 1.0 - p.y) < 2.2) { pg.viva = false; pg.vuelve = 180; eventos.push({ tipo: 'pagina' }); continue; }
      if (n >= MAX) break;
      this.mx.compose(this.v.set(pg.x, pg.y + Math.sin(t * 3 + pg.x) * 0.12, -pg.z), this.q, this.k);
      this.inst.setMatrixAt(n++, this.mx);
    }
    this.inst.count = n; this.inst.instanceMatrix.needsUpdate = true;
    for (const pp of this.perdidas) {
      if (pp.tomada) continue;
      if (!pp.y) pp.y = this.mundo.superficie(pp.posicion[0], pp.posicion[1], 999).h + 1.6;
      pp.g.position.set(pp.posicion[0], pp.y + Math.sin(t * 2) * 0.25, -pp.posicion[1]); pp.g.rotation.y = t * 1.4;
      if (Math.hypot(pp.posicion[0] - p.x, pp.posicion[1] - p.z) < 2.6 && Math.abs(pp.y - 1.6 - p.y) < 3) { pp.tomada = true; this.escena.remove(pp.g); eventos.push({ tipo: 'perdida', n: pp.n }); }
    }
    for (const ps of this.pistas) {
      if (ps.tomada) continue;
      if (!ps.y) ps.y = this.mundo.superficie(ps.posicion[0], ps.posicion[1], 999).h + 1.4;
      ps.g.position.set(ps.posicion[0], ps.y + Math.sin(t * 2.4) * 0.2, -ps.posicion[1]); ps.g.rotation.y = -t;
      if (Math.hypot(ps.posicion[0] - p.x, ps.posicion[1] - p.z) < 3 && Math.abs(ps.y - 1.4 - p.y) < 3.5) { ps.tomada = true; this.escena.remove(ps.g); eventos.push({ tipo: 'pista', id: ps.id }); }
    }
    return eventos;
  }
  /* para las pruebas: la página viva más cercana */
  masCercana(p) { let m = null; for (const pg of this.paginas) if (pg.viva) { const d = Math.hypot(pg.x - p.x, pg.z - p.z); if (!m || d < m.d) m = { d, x: pg.x, z: pg.z }; } return m; }
}
