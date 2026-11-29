/* Run City · F3 · lo propio del valle en el juego (el mundo de la llegada, mundo/valle/llegada, de craquear.mjs):
   - Las Bicis (F3‑B3): rodar en bicicleta por el valle da Hojas, una cada 100 m (la moneda de Las Bicis y de EnCicla, § 14 del
     plan). La primera la celebra Gómez, el de Las Bicis (guion de Gemini, valle_ext_03);
   - El Transporte Público (F3‑B3): junto a una estación del Metro o del tranvía, el botón del contexto lleva a la siguiente de su
     línea (un viaje en el sistema, no un teletransporte de prueba: es el juego) y da un Crédito, la bonificación por viajar
     bien (§ 14). El primero lo celebra Rosalba (valle_ext_04);
   - el Señor Lugares (F3‑B4): en la llegada, al Alto de Las Palmas, presenta la bajada (valle_ext_01); en el mirador avisa de
     las últimas curvas (valle_ext_02); y al llegar a cada estación cuenta su dato (red_metro.json de El Metro).
   - el acto 1, «el recién llegado» (F3‑B4, § 7 del plan): sus pasos vienen de contenido/run-city/acto1-llegada.json y se
     cumplen por el estado del juego (la bajada, la primera Hoja, el primer viaje y tres estaciones), en el panel de la misión.
   Lo ya contado se guarda en guardado.valleVistos, para no repetirlo. Coordenadas del sector: [x, z] (z al norte). */
import {distanciaRodada} from './vuelo-persistente.js';
const BICIS = new Set(['bike', 'ebike']);
const FLECHAS = ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖'];
const flecha = (dx, dz, rumbo) => { const r = Math.atan2(dx, dz) - rumbo; return FLECHAS[Math.round((((r % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI / 4)) % 8]; };

export class Valle {
  constructor({ indice, guardado, hud, guion = [], acto = null, alGuardar = () => {} }) {
    Object.assign(this, { indice, guardado, hud, acto, alGuardar });
    this.estaciones = indice.estaciones || [];
    this.lineas = indice.lineas || {};
    this.escenas = indice.escenas || [];
    this.lineasGuion = new Map(guion.map(l => [l.escena, l]));
    this.metros = 0; this.ultima=null; // distancia efectiva en bici, no velocidad teórica
    if (!Array.isArray(guardado.valleVistos)) guardado.valleVistos = [];
    if (!guardado.acto1 || !Array.isArray(guardado.acto1.estaciones)) guardado.acto1 = { paso: 0, estaciones: [], terminado: false };
  }
  _visto(id) { return this.guardado.valleVistos.includes(id); }
  _marcar(id) { if (!this._visto(id)) { this.guardado.valleVistos.push(id); this.alGuardar(); } }
  _decir(escena, extra = null) {
    const l = this.lineasGuion.get(escena); if (!l || this._visto(escena)) return false;
    this.hud.hablar([{ personaje: l.personaje, texto: l.texto }, ...(extra ? [extra] : [])]); this._marcar(escena); return true;
  }
  /* al empezar a jugar en el valle: la bienvenida del Señor Lugares (una sola vez) */
  llegada() { this._decir('llegada_rionegro_eleccion'); }
  /* cada cuadro: las Hojas por rodar en bici y el mirador de la bajada */
  reiniciarMedicion(){this.ultima=null;}
  cuadro(e,vehiculo,dt){
    const actual={x:e.x,z:e.z,velocidad:e.velocidad,enSuelo:e.enSuelo,vehiculo};
    const distancia=distanciaRodada(this.ultima,actual,dt);this.ultima=actual;
    if(BICIS.has(vehiculo)&&distancia>0){
      this.metros+=distancia;
      while (this.metros >= 100) {
        this.metros -= 100; this.guardado.hojas = (this.guardado.hojas || 0) + 1;
        if (!this._decir('bienvenida_gomez_hojas') && this.guardado.hojas % 10 === 0) this.hud.avisar('❦ ' + this.guardado.hojas + ' Hojas de Las Bicis');
        this.alGuardar();
      }
    }
    for (const s of this.escenas) if (!this._visto(s.id) && Math.hypot(e.x - s.posicion[0], e.z - s.posicion[1]) < s.radio) this._decir(s.id);
    this._acto(e);
  }
  /* el acto 1: el paso de ahora en el panel de la misión, con la distancia y la flecha cuando tiene destino */
  _acto(e) {
    const A = this.acto, p = this.guardado.acto1;
    if (!A || p.terminado) { this.hud.mision(null); return; }
    let s = A.pasos[p.paso];
    while (s && this._cumplido(s, e)) { p.paso++; this.alGuardar(); s = A.pasos[p.paso]; if (s) this.hud.avisar('✓ Paso cumplido · ' + A.nombre); }
    if (!s) { p.terminado = true; this.hud.mision(null); this.hud.avisar('★ ' + A.nombre + ' · cumplido'); if (A.cierre) this.hud.hablar([A.cierre]); this.alGuardar(); return; }
    const d = this._destino(s, e);
    this.hud.mision({ nombre: A.nombre, paso: s.cantidad ? s.texto + ' (' + Math.min(p.estaciones.length, s.cantidad) + '/' + s.cantidad + ')' : s.texto,
      dist: d ? Math.hypot(d[0] - e.x, d[1] - e.z) : null, flecha: d ? flecha(d[0] - e.x, d[1] - e.z, e.rumbo) : '' });
  }
  _cumplido(s, e) {
    if (s.tipo === 'bajar') { const m = this.escenas.find(x => x.id === s.escena); return this._visto(s.escena) || (!!m && e.z >= m.posicion[1]); }   // pasó el mirador: ya va abajo
    if (s.tipo === 'hojas') return this._visto('bienvenida_gomez_hojas');
    if (s.tipo === 'estacion') return this._visto('bienvenida_rosalba_creditos');
    if (s.tipo === 'estaciones') return this.guardado.acto1.estaciones.length >= s.cantidad;
    return false;
  }
  _destino(s, e) {
    if (s.tipo === 'bajar') return this.escenas.find(x => x.id === s.escena)?.posicion || null;
    if (s.tipo === 'estacion' || s.tipo === 'estaciones') {
      const ya = new Set(this.guardado.acto1.estaciones); let m = null, d = Infinity;
      for (const t of this.estaciones) { const k = Math.hypot(e.x - t.posicion[0], e.z - t.posicion[1]); if (k < d && (s.tipo === 'estacion' || !ya.has(t.nombre) || k < 40)) { d = k; m = t; } }
      return m ? m.posicion : null;
    }
    return null;
  }
  /* la estación más cercana a menos de 40 m, o null */
  estacionCerca(x, z) { let m = null, d = 40; for (const s of this.estaciones) { const k = Math.hypot(x - s.posicion[0], z - s.posicion[1]); if (k < d) { d = k; m = s; } } return m; }
  /* la siguiente estación de la misma línea (al llegar al final de la línea en la zona, se devuelve) */
  siguiente(est, mover = false) {
    const misma = this.estaciones.filter(s => s.linea === est.linea).sort((a, b) => a.orden - b.orden), i = misma.indexOf(est);
    if (misma.length < 2) return null;
    if (!this._sentido) this._sentido = {};
    let paso = this._sentido[est.linea] || 1;
    if (!misma[i + paso]) paso = -paso;
    if (mover) this._sentido[est.linea] = paso;   // solo el viaje cambia el sentido (el texto del botón solo mira)
    return misma[i + paso];
  }
  textoAccion(est) { const s = this.siguiente(est); return s ? '🚇 ' + (est.linea === 'T' ? 'Tranvía' : 'Metro') + ' a ' + s.nombre : null; }
  /* el viaje en el sistema: un Crédito, Rosalba la primera vez y el Señor Lugares con el dato de la estación de llegada */
  llegarA(est) {
    this.guardado.creditos = (this.guardado.creditos || 0) + 1;
    if (!this.guardado.acto1.estaciones.includes(est.nombre)) this.guardado.acto1.estaciones.push(est.nombre);   // por nombre: San Antonio es una sola
    const linea = this.lineas[est.linea], dato = est.dato || (linea && linea.hechos.length ? linea.hechos[(est.orden || 0) % linea.hechos.length] : null);
    const delSeñor = dato ? { personaje: 'Señor Lugares', texto: est.nombre + ': ' + dato } : null;
    if (!this._decir('bienvenida_rosalba_creditos', delSeñor) && delSeñor) this.hud.hablar([delSeñor]);
    this.hud.avisar('◈ +1 Crédito · ' + (linea ? linea.nombre : 'El Transporte Público'));
    this.alGuardar();
  }
  estado() {
    const p = this.guardado.acto1, s = this.acto && this.acto.pasos[p.paso];
    return { estaciones: this.estaciones.length, hojas: this.guardado.hojas || 0, creditos: this.guardado.creditos || 0, metros: Math.round(this.metros), vistos: [...this.guardado.valleVistos],
      acto: { paso: p.paso, id: s ? s.id : null, terminado: p.terminado, estaciones: [...p.estaciones] } };
  }
}
