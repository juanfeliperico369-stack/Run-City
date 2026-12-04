/* Run City · Fase 4 (R13) · Los 3 buzones postales anfibios del embalse de Guatapé.
   Flotan en aguas abiertas del embalse (Cala Norte, Isla del Peñón junto a La Piedra y Cala Sur) y guardan las
   tres postales selladas del Señor Lugares (guatape_ext_03, guatape_ext_04 y guatape_ext_05 en
   contenido/run-city/guion-valle-guatape-extendido.json) que anticipan Turno Cero y Manhattan. */
import { THREE } from './motor.js';
import { Malla, materialPlano } from '../../comun/modelos/malla.js';

export const POSTALES_GUATAPE = [
  { id: 'easter_egg_cala_norte', lineaId: 'guatape_ext_03', nombre: 'Buzón anfibio · Cala Norte', posicion: [2840, 2520], premio: 25 },
  { id: 'easter_egg_isla_penon', lineaId: 'guatape_ext_04', nombre: 'Buzón anfibio · Isla del Peñón', posicion: [280, 760], premio: 25 },
  { id: 'easter_egg_cala_sur', lineaId: 'guatape_ext_05', nombre: 'Buzón anfibio · Cala Sur', posicion: [2400, 1400], premio: 25 }
];

const RADIO_HALLAZGO = 16;
const MAT_BOYA = materialPlano({ emision: 0.7 });

function crearBoya(hallada) {
  const m = new Malla();
  const baseCol = hallada ? '#2a9d8f' : '#0e6378';
  const aroCol = hallada ? '#74d3ae' : '#f2c14e';
  const faroCol = hallada ? '#74d3ae' : '#ff9f43';
  /* flotador anular + casco cónico de boya + buzón postal + bandera/sobre */
  m.cilindro(0, -0.35, 0, 1.55, 0.72, 10, baseCol, 0, 1.35);
  m.cilindro(0, 0.25, 0, 1.38, 0.34, 10, '#f3eee2', 0, 1.15);
  m.cilindro(0, 0.56, 0, 1.18, 0.24, 10, aroCol, 0, 1.02);
  /* mástil continuo hasta la baliza y buzón postal de EMSAY */
  m.cilindro(0, 0.75, 0, 0.14, 2.65, 8, '#3b434d');
  m.caja(0, 1.55, 0, 0.85, 0.62, 0.56, '#1e5aa8');
  m.caja(0, 1.88, 0, 0.92, 0.14, 0.62, '#e76f51');
  /* sobre dorado giratorio / baliza luminosa visible desde el embalse */
  m.caja(0, 2.75, 0, 1.05, 0.68, 0.14, faroCol, 0.85);
  m.cilindro(0, 3.28, 0, 0.26, 0.42, 8, '#fff2a6', 1.0);
  const mesh = new THREE.Mesh(m.geometria(), MAT_BOYA);
  mesh.castShadow = false;
  return mesh;
}

export class GuatapePostales {
  constructor({ escena, guardado, hud, guion = [], alGuardar = null, alHallar = null } = {}) {
    Object.assign(this, { escena, guardado, hud, alGuardar, alHallar });
    this.lineas = new Map((Array.isArray(guion) ? guion : []).map(l => [l.id, l]));
    this.vistos = new Set(Array.isArray(guardado?.valleVistos) ? guardado.valleVistos : []);
    this.t = 0;
    this.grupo = new THREE.Group();
    this.grupo.name = 'guatape-postales';
    this.boyas = POSTALES_GUATAPE.map((p, idx) => {
      const hallada = this.vistos.has(p.id);
      const raiz = new THREE.Group();
      raiz.name = 'boya:' + p.id;
      raiz.position.set(p.posicion[0], -0.05, -p.posicion[1]);
      const malla = crearBoya(hallada);
      raiz.add(malla);
      this.grupo.add(raiz);
      return { ...p, idx, hallada, raiz, malla };
    });
    if (escena) escena.add(this.grupo);
  }

  paso(dt, pos) {
    this.t += Math.min(dt || 0, 0.1);
    let nueva = null;
    for (const b of this.boyas) {
      /* vaivén suave sobre las olas del embalse */
      const f = this.t * 1.9 + b.idx * 2.1;
      b.raiz.position.y = -0.05 + Math.sin(f) * 0.14;
      b.raiz.rotation.z = Math.sin(f * 0.8) * 0.08;
      b.raiz.rotation.y += (b.hallada ? 0.35 : 0.9) * Math.min(dt || 0, 0.1);
      if (b.hallada || !pos) continue;
      const d = Math.hypot(pos.x - b.posicion[0], pos.z - b.posicion[1]);
      if (d <= RADIO_HALLAZGO) {
        b.hallada = true;
        this.vistos.add(b.id);
        if (this.guardado) {
          if (!Array.isArray(this.guardado.valleVistos)) this.guardado.valleVistos = [];
          if (!this.guardado.valleVistos.includes(b.id)) this.guardado.valleVistos.push(b.id);
          this.guardado.paginas = (this.guardado.paginas || 0) + b.premio;
        }
        /* cambiar aspecto a boya descubierta */
        b.raiz.remove(b.malla);
        b.malla.geometry?.dispose?.();
        b.malla = crearBoya(true);
        b.raiz.add(b.malla);
        const lin = this.lineas.get(b.lineaId);
        if (lin && this.hud?.hablar) this.hud.hablar([{ personaje: lin.personaje, texto: lin.texto }]);
        const n = this.boyas.filter(x => x.hallada).length;
        this.hud?.avisar?.(n === this.boyas.length
          ? '✦ 3/3 Postales anfibias del Señor Lugares (+' + b.premio + ' Páginas) · Turno Cero te espera'
          : '✉ ' + b.nombre + ' (' + n + '/' + this.boyas.length + ') · +' + b.premio + ' Páginas');
        this.alHallar?.(b);
        this.alGuardar?.();
        nueva = b;
      }
    }
    return nueva;
  }

  estado(pos = null) {
    const halladas = this.boyas.filter(b => b.hallada).map(b => b.id);
    const pendientes = this.boyas.filter(b => !b.hallada);
    let proxima = null;
    if (pos && pendientes.length) {
      let best = null;
      for (const b of pendientes) {
        const d = Math.hypot(pos.x - b.posicion[0], pos.z - b.posicion[1]);
        if (!best || d < best.d) best = { id: b.id, nombre: b.nombre, metros: Math.round(d), posicion: b.posicion, d };
      }
      if (best) proxima = { id: best.id, nombre: best.nombre, metros: best.metros, posicion: best.posicion };
    }
    return { total: this.boyas.length, halladas: halladas.length, ids: halladas, proxima };
  }
}
