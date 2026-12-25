/* Run City · Guatapé · la misión M‑15 «Páginas sobre el agua» (25‑dic‑2026): subirse a una embarcación, rescatar en orden las páginas
   selladas que flotan entre las boyas y entregarlas en la cala del fondo. Los pasos y el lugar de cada página salen de
   contenido/run-city/mision-guatape.json; las voces, de guion.json. El avance queda en guardado.guatape. */
import { THREE } from './motor.js';
import { Malla, materialPlano } from '../../comun/modelos/malla.js';
const FLECHAS = ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖'], RADIO = 9, RADIO_ENTREGA = 20;

/* la lógica, sin escena: se prueba en Node */
export class PasosGuatape {
  constructor({ datos, guardado }) { this.d = datos; this.g = guardado.guatape ||= { paso: 0, halladas: 0, empezada: false, terminada: false }; }
  get paso() { return this.g.terminada ? null : this.d.pasos[this.g.paso]; }
  get meta() { const s = this.paso; return !s ? null : s.tipo === 'rescatar' ? this.d.paginas[this.g.halladas] : s.donde; }
  /* devuelve lo que pasó en este cuadro: 'embarco', 'pagina', 'todas', 'fin' o null */
  avanzar({ x, z, embarcado }) {
    const s = this.paso; if (!s) return null;
    if (s.tipo === 'embarcarse') { if (!embarcado) return null; this.g.paso++; return 'embarco'; }
    if (!embarcado) return null;   /* las páginas selladas se recogen navegando */
    const m = this.meta, d = Math.hypot(m[0] - x, m[1] - z);
    if (s.tipo === 'rescatar') { if (d > RADIO) return null; if (++this.g.halladas < this.d.paginas.length) return 'pagina'; this.g.paso++; return 'todas'; }
    if (d > RADIO_ENTREGA) return null; this.g.terminada = true; return 'fin';
  }
}

function boya(color, sobre) {
  const m = new Malla();
  m.cilindro(0, -0.3, 0, 1.1, 0.7, 10, color, 0, 0.95); m.cilindro(0, 0.4, 0, 0.9, 0.22, 10, '#f6ecd6', 0, 0.7);
  if (sobre) { m.cilindro(0, 0.6, 0, 0.09, 1.5, 6, '#12201b'); m.caja(0, 2.0, 0, 1.5, 1.0, 0.12, '#f6ecd6', 0.7); m.caja(0, 2.15, 0.08, 0.42, 0.42, 0.06, '#a8442b', 0.7); }
  else { m.cilindro(0, 0.6, 0, 0.16, 4.2, 8, '#12201b'); m.caja(0.95, 4.0, 0, 1.8, 1.1, 0.1, '#e9879f', 0.8); }
  return m.geometria();
}

export class MisionGuatape {
  constructor({ escena, datos, guardado, hud, guion, sonido, alGuardar, alPremiar }) {
    Object.assign(this, { escena, hud, guardado, sonido, alGuardar, alPremiar, datos }); this.pasos = new PasosGuatape({ datos, guardado }); this.lineas = new Map(guion.map(l => [l.id, l])); this.t = 0;
    this.grupo = new THREE.Group(); this.grupo.name = 'mision-guatape'; const mat = materialPlano({ emision: 0.55 }), g = boya('#f4c430', true);
    this.boyas = datos.paginas.map(p => { const m = new THREE.Mesh(g, mat); m.position.set(p[0], 0, -p[1]); this.grupo.add(m); return m; });
    const e = datos.pasos.at(-1).donde; this.meta = new THREE.Mesh(boya('#2f6b52', false), mat); this.meta.position.set(e[0], 0, -e[1]); this.grupo.add(this.meta);
    escena.add(this.grupo); this._pintar();
  }
  _pintar() { const { g } = this.pasos; this.boyas.forEach((b, i) => { b.visible = !g.terminada && i >= g.halladas; }); this.meta.visible = !g.terminada; }
  _decir(ids) { const l = ids.map(i => this.lineas.get(i)).filter(Boolean); if (l.length) this.hud.hablar(l.map(x => ({ personaje: x.personaje, texto: x.texto }))); }
  empezar() { const { g } = this.pasos; if (g.terminada) return; if (!g.empezada) { g.empezada = true; this._decir(this.datos.al_empezar); this.alGuardar(); } this.hud.avisar('Misión ' + this.datos.id + ': ' + this.datos.nombre); }
  cuadro(dt, e, embarcado) {
    this.t += dt; if (this.pasos.g.terminada) { if (!this._cerrada) { this._cerrada = true; this.hud.mision(null); } return; }
    this.boyas.forEach((b, i) => { if (b.visible) { b.position.y = Math.sin(this.t * 1.8 + i) * 0.13; b.rotation.y = this.t * 0.8 + i; } }); this.meta.position.y = Math.sin(this.t * 1.5) * 0.12;
    const q = this.pasos.avanzar({ x: e.x, z: e.z, embarcado }), { g } = this.pasos, D = this.datos;
    if (q) {
      if (q === 'embarco') { this.sonido.tocar('zone'); this.hud.avisar('A bordo. Sigue las boyas amarillas'); }
      else if (q === 'fin') {
        const p = D.premio; this.guardado.paginas += p.paginas; this.guardado.hojas += p.hojas; this.guardado.creditos += p.creditos; this.sonido.tocar('deliver');
        this._decir(D.al_terminar); this.hud.avisar('¡Misión cumplida! +' + p.paginas + ' páginas'); this.alPremiar();
      } else { this.guardado.paginas += 5; this.sonido.tocar(q === 'todas' ? 'gift' : 'coin'); if (q === 'todas') this.hud.avisar('Todas a salvo. Busca la bandera rosada'); }
      this._pintar(); this.alGuardar(); if (g.terminada) { this.hud.mision(null); return; }
    }
    const s = this.pasos.paso, m = this.pasos.meta, dx = m[0] - e.x, dz = m[1] - e.z, rel = Math.atan2(dx, dz) - e.rumbo, v = Math.PI * 2;
    this.hud.mision({ nombre: D.id + ' · ' + D.nombre, paso: s.tipo === 'rescatar' ? s.texto + ' (' + g.halladas + '/' + D.paginas.length + ')' : s.texto, dist: Math.hypot(dx, dz), flecha: FLECHAS[Math.round((((rel % v) + v) % v) / (Math.PI / 4)) % 8] });
  }
  estado() { const { g } = this.pasos; return { ...g, paso: this.pasos.paso?.tipo || null, meta: this.pasos.meta, total: this.datos.paginas.length }; }
}
