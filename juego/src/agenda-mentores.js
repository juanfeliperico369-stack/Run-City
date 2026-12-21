/* Run City · Agenda viva de los 8 Mentores (contenido/run-city/agenda-mentores-orbe.json en Orbe y agenda-mentores-valle.json en el valle, + mentores.json):
   - Coloca a los 8 mentores en 3D en sus puntos de encuentro de Orbe usando vestuarioMentor() (escala real 1,72 m).
   - Conecta los 4 eventos horarios del día de 24 min (Mañana de entrenamiento, Feria del Libro, Mercado de las Pulgas
     y Edición nocturna) con actividades jugables reales (reparto, saltos limpios, carrera de barrio y entrega nocturna),
     sin teletransportes ni marcas en el suelo.
   - Premia páginas + ★ 1 la primera vez por mentor, y al completar los 8 desbloquea el logro #26 «mentores-orbe-agenda» (★ +2). */
import { THREE } from './motor.js';
import { plazo, alCambiarPlazo } from './tiempo.js';
import { crearPersonaje, vestuarioMentor } from '../../comun/modelos/personaje.js';

export function enHorario(hora = 8, h = null) {
  if (!h || typeof h.inicio_h !== 'number' || typeof h.fin_h !== 'number') return true;
  const t = ((hora % 24) + 24) % 24;
  return h.inicio_h <= h.fin_h ? (t >= h.inicio_h && t < h.fin_h) : (t >= h.inicio_h || t < h.fin_h);
}

export function formatoHora(h) {
  const n = ((Math.floor(h) % 24) + 24) % 24;
  const suf = n >= 12 ? 'p. m.' : 'a. m.';
  const h12 = n % 12 === 0 ? 12 : n % 12;
  return `${h12} ${suf}`;
}

export function eventoActual(agenda, hora = 8) {
  const evs = agenda?.eventos_horarios_orbe || [];
  return evs.find(e => enHorario(hora, { inicio_h: e.hora_inicio, fin_h: e.hora_fin })) || evs[0] || null;
}

export function habilidadesDe(guardado, agenda, mentoresCat) {
  const hechos = new Set(Array.isArray(guardado?.mentoresHechos) ? guardado.mentoresHechos : []);
  const acts = agenda?.actividades_mentores || [];
  const mapaM = new Map((mentoresCat?.mentores || []).map(m => [m.id, m]));
  const ids = [];
  const fichas = [];
  for (const a of acts) {
    if (!hechos.has(a.actividad_id)) continue;
    const m = mapaM.get(a.mentor_id);
    if (!m) continue;
    const clave = m.ventaja || m.regala_vehiculo || null;
    if (!clave || ids.includes(clave)) continue;
    ids.push(clave);
    fichas.push({ id: clave, mentorId: m.id, mentor: m.nombre, nombre: m.habilidad || clave, efecto: m.efecto || '', color: m.color || '#0e6378' });
  }
  return { ids, fichas };
}

export function resumenAgenda(agenda, mentoresCat, guardado, hora = 8) {
  const acts = agenda?.actividades_mentores || [];
  const hechos = new Set(Array.isArray(guardado?.mentoresHechos) ? guardado.mentoresHechos : []);
  const mapaM = new Map((mentoresCat?.mentores || []).map(m => [m.id, m]));
  const items = acts.map(a => {
    const m = mapaM.get(a.mentor_id);
    return {
      actividadId: a.actividad_id,
      mentorId: a.mentor_id,
      nombreMentor: a.nombre_mentor || m?.nombre || a.mentor_id,
      titulo: a.titulo,
      tipo: a.tipo,
      barrio: a.barrio || m?.barrio || agenda?.lugar || 'Orbe',
      objetivo: a.objetivo || '',
      habilidad: m?.habilidad || '',
      efecto: m?.efecto || '',
      claveHabilidad: m?.ventaja || m?.regala_vehiculo || null,
      horarioTexto: a.horario ? `${formatoHora(a.horario.inicio_h)} – ${formatoHora(a.horario.fin_h)}` : 'Todo el día',
      enHorario: enHorario(hora, a.horario),
      hecha: hechos.has(a.actividad_id),
      paginas: a.recompensa?.paginas || 50,
      estrella: a.recompensa?.estrella_primera_vez || 1,
      color: m?.color || '#0e6378',
      punto: a.punto_encuentro_ref || [1325, 1129]
    };
  });
  const ev = eventoActual(agenda, hora);
  return {
    lugar: agenda?.lugar || 'Orbe',
    hora: Math.round(hora * 10) / 10,
    eventoActivo: ev ? { id: ev.id, nombre: ev.nombre, barrios: ev.barrios || [], ambiente: ev.ambiente_sugerido || '' } : null,
    completadas: items.filter(i => i.hecha).length,
    total: items.length,
    habilidades: habilidadesDe(guardado, agenda, mentoresCat).fichas,
    items
  };
}

export class AgendaMentores {
  constructor({ escena, mundo, hud, sonido, guardado, agenda, mentores, alGuardar = () => {}, alFiesta = () => {}, alLogroCompleto = () => {}, alHabilidad = () => {} }) {
    Object.assign(this, { escena, mundo, hud, sonido, guardado, agenda, mentores, alGuardar, alFiesta, alLogroCompleto, alHabilidad });
    alCambiarPlazo(k => { if (this.activa) this.activa.reloj *= k; });   // A‑8, «Sin prisa»: el reloj en curso se estira
    if (!Array.isArray(guardado.mentoresHechos)) guardado.mentoresHechos = [];
    this.nodos3d = [];
    this.activa = null;
    this.aro = null;
    this.flecha = null;
    this.guia = null;
    this.t = 0;
    this._crearMentores();
  }

  _crearMentores() {
    const acts = this.agenda?.actividades_mentores || [];
    const mapaM = new Map((this.mentores?.mentores || []).map(m => [m.id, m]));
    for (const act of acts) {
      const m = mapaM.get(act.mentor_id);
      if (!m || !Array.isArray(act.punto_encuentro_ref)) continue;
      const g = new THREE.Group();
      g.name = 'mentor-orbe:' + act.mentor_id;
      const pj = crearPersonaje({ vestuario: vestuarioMentor(m), vehiculo: 'foot' });
      g.add(pj.raiz);
      const baliza = new THREE.Mesh(
        new THREE.TorusGeometry(0.42, 0.08, 6, 18),
        new THREE.MeshBasicMaterial({ color: m.color || '#ffd166' })
      );
      baliza.position.set(0, 2.55, 0);
      baliza.rotation.x = Math.PI / 2;
      g.add(baliza);
      g.visible = false;
      this.escena?.add?.(g);
      this.nodos3d.push({ act, mentor: m, g, pj, baliza, pos: act.punto_encuentro_ref, listo: false });
    }
  }

  _altura(p) {
    return this.mundo?.superficie ? this.mundo.superficie(p[0], p[1], 999).h : 0;
  }

  _ponerAro(punto, color = '#ffb703') {
    this._quitarAro();
    const col = new THREE.Color(color);
    const g = new THREE.Group(); g.name = 'agenda-aro';
    const anillo = new THREE.Mesh(new THREE.TorusGeometry(3.0, 0.32, 8, 24), new THREE.MeshBasicMaterial({ color: col }));
    anillo.position.y = 3.4; g.add(anillo);
    const luz = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 0.95, 58, 12, 1, true),
      new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.24, depthWrite: false, side: THREE.DoubleSide })
    );
    luz.position.y = 29; g.add(luz);
    g.position.set(punto[0], this._altura(punto), -punto[1]);
    this.escena?.add?.(g);
    this.aro = { g, anillo, punto };
  }

  _quitarAro() {
    if (!this.aro) return;
    this.escena?.remove?.(this.aro.g);
    this.aro.g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
    this.aro = null;
  }

  _ponerFlecha(color = '#ffb703') {
    this._quitarFlecha();
    const g = new THREE.Group(); g.name = 'agenda-flecha';
    const cono = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.35, 4), new THREE.MeshBasicMaterial({ color }));
    cono.rotation.x = Math.PI / 2; g.add(cono);
    this.escena?.add?.(g);
    this.flecha = g;
  }

  _quitarFlecha() {
    if (!this.flecha) return;
    this.escena?.remove?.(this.flecha);
    this.flecha.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
    this.flecha = null;
  }

  _puntosRuta(origen, cantidad = 3, minD = 65, maxD = 165) {
    const grafo = this.mundo?.grafoVial?.();
    const usados = [origen];
    const salida = [];
    if (grafo && grafo.pos && grafo.pos.size > 0) {
      const nodos = [...grafo.pos.values()];
      let ref = origen;
      for (let i = 0; i < cantidad; i++) {
        let mejor = null, dMejor = Infinity;
        for (const p of nodos) {
          if (this.mundo?.agua?.(p[0], p[1])) continue;
          if (usados.some(u => Math.hypot(p[0] - u[0], p[1] - u[1]) < 45)) continue;
          const d = Math.hypot(p[0] - ref[0], p[1] - ref[1]);
          if (d >= minD && d <= maxD && d < dMejor) { dMejor = d; mejor = p; }
        }
        if (mejor) { salida.push(mejor); usados.push(mejor); ref = mejor; }
      }
    }
    while (salida.length < cantidad) {
      const ang = (salida.length + 1) * 1.45;
      const dist = 75 + salida.length * 20;
      salida.push([Math.round(origen[0] + Math.cos(ang) * dist), Math.round(origen[1] + Math.sin(ang) * dist)]);
    }
    return salida;
  }

  guiarHacia(actividadId) {
    const nodo = this.nodos3d.find(n => n.act.actividad_id === actividadId);
    if (!nodo) return false;
    this.guia = nodo;
    if (!this.activa) this._ponerFlecha(nodo.mentor.color || '#ffb703');
    this.hud?.avisar?.(`🧭 Rumbo a ${nodo.act.nombre_mentor} en ${nodo.act.barrio}`);
    return true;
  }

  mentorCerca(pos, radio = 9.0) {
    if (!pos || this.activa) return null;
    let mejor = null, dMejor = radio;
    for (const n of this.nodos3d) {
      const d = Math.hypot(n.pos[0] - pos.x, n.pos[1] - pos.z);
      if (d <= dMejor) { dMejor = d; mejor = n; }
    }
    return mejor;
  }

  iniciar(actividadId, hora = 8) {
    const nodo = this.nodos3d.find(n => n.act.actividad_id === actividadId);
    if (!nodo) return false;
    this.cancelar(false);
    this.guia = null;
    const act = nodo.act;
    const esSaltos = act.tipo === 'saltos';
    const saltosMeta = esSaltos ? (act.mentor_id === 'ollie' ? 5 : 4) : 0;
    const puntos = this._puntosRuta(nodo.pos, esSaltos ? 1 : 3, 65, 160);
    this.activa = {
      nodo,
      act,
      puntos,
      idx: 0,
      saltos: 0,
      saltosMeta,
      enAireAntes: false,
      reloj: Math.round(plazo((act.duracion_min || 3) * 60)),
      color: nodo.mentor.color || '#ffb703'
    };
    this._ponerAro(puntos[0], this.activa.color);
    this._ponerFlecha(this.activa.color);
    const saludo = act.dialogos?.saludo;
    const inicio = act.dialogos?.inicio;
    const lineas = [];
    if (saludo) lineas.push({ personaje: act.nombre_mentor, texto: saludo });
    if (inicio) lineas.push({ personaje: act.nombre_mentor, texto: inicio });
    if (lineas.length && this.hud?.hablar) this.hud.hablar(lineas);
    const vivo = enHorario(hora, act.horario) ? ' · En horario' : '';
    this.hud?.avisar?.(`🗓 ${act.titulo}${vivo}`);
    this.sonido?.tocar?.('zone');
    return true;
  }

  cancelar(avisar = true) {
    if (!this.activa) return;
    this._quitarAro();
    this._quitarFlecha();
    this.activa = null;
    this.hud?.mision?.(null);
    if (avisar) this.hud?.avisar?.('Actividad del mentor cancelada');
  }

  pasoPasivo(dt, pos, hora = 8, menosMovimiento = false, camara = null) {
    this.t += Math.min(Math.max(dt || 0, 0), 0.1);
    /* lo que ve la cámara (del cuadro anterior), para encender la sombra de los mentores solo si su sombra puede caer en cuadro */
    if (camara) { this._vista = this._vista || { m: new THREE.Matrix4(), f: new THREE.Frustum(), e: new THREE.Sphere(new THREE.Vector3(), 8) }; this._vista.m.multiplyMatrices(camara.projectionMatrix, camara.matrixWorldInverse); this._vista.f.setFromProjectionMatrix(this._vista.m); }
    for (const n of this.nodos3d) {
      const cargado = !this.mundo?.datos || !this.mundo?.idSector || this.mundo.datos.has(this.mundo.idSector(n.pos[0], n.pos[1]));
      if (cargado && !n.listo) {
        /* B4 (0.57): en el valle los puntos de encuentro salen de lugares reales; si uno cae dentro de un edificio, el mentor se corre a la calle */
        const q = this.mundo?.resolver?.(n.pos[0], n.pos[1], 1.2);
        if (q && Number.isFinite(q[0]) && Number.isFinite(q[1])) n.pos = [q[0], q[1]];
        const h = this._altura(n.pos);
        n.g.position.set(n.pos[0], h, -n.pos[1]);
        n.g.visible = true;
        n.listo = true;
      }
      if (n.listo) {
        const vivo = enHorario(hora, n.act.horario);
        n.baliza.rotation.z = this.t * (vivo ? 1.8 : 0.7);
        n.baliza.position.y = 2.55 + (menosMovimiento ? 0 : Math.sin(this.t * 3 + n.pos[0]) * 0.1);
        n.baliza.scale.setScalar(vivo ? 1.05 : 0.78);
        if (pos) {
          const dx = pos.x - n.pos[0], dz = pos.z - n.pos[1], d = Math.hypot(dx, dz);
          if (d < 22) n.g.rotation.y = -Math.atan2(dx, dz);
          /* rendimiento (5‑dic): el mentor proyecta sombra solo cerca del repartidor y si su sombra puede caer en cuadro (una esfera
             de 8 m a su alrededor toca lo que ve la cámara). Son 7 mallas por mentor, y fuera de cuadro se dibujaban igual en el mapa
             de sombras (que cubre ±70 m): en el inicio de Orbe II, dos mentores a 35 y 39 m eran 14 llamadas de dibujo de más */
          let sombra = d < 40;
          if (sombra && camara) { this._vista.e.center.set(n.g.position.x, n.g.position.y + 1, n.g.position.z); sombra = this._vista.f.intersectsSphere(this._vista.e); }
          if (n.sombra !== sombra) { n.sombra = sombra; n.pj.raiz.traverse(o => { if (o.isMesh) o.castShadow = sombra; }); }
        }
      }
    }
    if (!this.activa && this.guia && pos) {
      const q = this.guia.pos;
      const dist = Math.hypot(q[0] - pos.x, q[1] - pos.z);
      if (dist < 10) {
        this.guia = null;
        this._quitarFlecha();
      } else if (this.flecha) {
        const ang = Math.atan2(q[0] - pos.x, q[1] - pos.z), r = 2.6;
        this.flecha.position.set(pos.x + Math.sin(ang) * r, (pos.y || 0) + 1.05, -(pos.z + Math.cos(ang) * r));
        this.flecha.lookAt(pos.x + Math.sin(ang) * (r + 3), (pos.y || 0) + 1.05, -(pos.z + Math.cos(ang) * (r + 3)));
      }
    }
  }

  cuadro(dt, pos, hora = 8) {
    if (!this.activa || !pos) return null;
    const A = this.activa;
    A.reloj -= dt;
    if (this.aro) this.aro.anillo.rotation.y += dt * 1.4;
    if (A.reloj <= 0) {
      const act = A.act;
      this.cancelar(false);
      this.sonido?.tocar?.('dmiss');
      if (act.dialogos?.reintento && this.hud?.hablar) this.hud.hablar([{ personaje: act.nombre_mentor, texto: act.dialogos.reintento }]);
      this.hud?.avisar?.(`Tiempo agotado en «${act.titulo}»`);
      return { resultado: 'tiempo', actividadId: act.actividad_id };
    }
    /* conteo honesto de saltos limpios en actividades de tipo 'saltos' */
    if (A.saltosMeta > 0) {
      const enAire = pos.enSuelo === false;
      if (enAire && !A.enAireAntes && A.saltos < A.saltosMeta) {
        A.saltos++;
        this.sonido?.tocar?.('coin');
        this.hud?.avisar?.(`Salto limpio ${A.saltos} de ${A.saltosMeta}`);
      }
      A.enAireAntes = enAire;
    }
    const meta = A.puntos[A.idx];
    const dist = Math.hypot(meta[0] - pos.x, meta[1] - pos.z);
    if (this.flecha) {
      const ang = Math.atan2(meta[0] - pos.x, meta[1] - pos.z), r = 2.6;
      this.flecha.position.set(pos.x + Math.sin(ang) * r, (pos.y || 0) + 0.95, -(pos.z + Math.cos(ang) * r));
      this.flecha.lookAt(pos.x + Math.sin(ang) * (r + 3), (pos.y || 0) + 0.95, -(pos.z + Math.cos(ang) * (r + 3)));
    }
    const listoSaltos = A.saltos >= A.saltosMeta;
    if (dist < 6.8 && (A.idx < A.puntos.length - 1 || listoSaltos)) {
      if (A.idx < A.puntos.length - 1) {
        A.idx++;
        this._ponerAro(A.puntos[A.idx], A.color);
        this.sonido?.tocar?.('gift');
        this.hud?.avisar?.(`Punto ${A.idx} de ${A.puntos.length} · sigue al siguiente aro`);
      } else {
        return this._completar();
      }
    }
    const detalle = A.saltosMeta > 0
      ? (listoSaltos ? '¡Saltos listos! Llega al aro final' : `Saltos limpios: ${A.saltos}/${A.saltosMeta} · y llega al aro`)
      : `Punto ${A.idx + 1} de ${A.puntos.length} · ${A.act.barrio}`;
    this.hud?.mision?.({ nombre: `${A.act.nombre_mentor} · ${A.act.titulo}`, paso: detalle, dist, flecha: '', reloj: Math.max(0, A.reloj) });
    return null;
  }

  _completar() {
    const nodo = this.activa.nodo;
    const act = this.activa.act;
    this._quitarAro();
    this._quitarFlecha();
    this.activa = null;
    this.hud?.mision?.(null);
    const pag = act.recompensa?.paginas || 55;
    const est = act.recompensa?.estrella_primera_vez || 1;
    const yaHecha = this.guardado.mentoresHechos.includes(act.actividad_id);
    this.guardado.paginas = (this.guardado.paginas || 0) + pag;
    let primeraVez = false;
    let habilidadNueva = null;
    if (!yaHecha) {
      primeraVez = true;
      this.guardado.mentoresHechos.push(act.actividad_id);
      this.guardado.estrellas = (this.guardado.estrellas || 0) + est;
      const m = nodo?.mentor;
      const clave = m?.ventaja || m?.regala_vehiculo || null;
      if (clave) {
        habilidadNueva = { id: clave, nombre: m.habilidad || clave, efecto: m.efecto || '', mentor: m.nombre };
        this.alHabilidad(habilidadNueva);
      }
    }
    this.sonido?.tocar?.('rank');
    this.alFiesta(32);
    if (act.dialogos?.victoria && this.hud?.hablar) this.hud.hablar([{ personaje: act.nombre_mentor, texto: act.dialogos.victoria }]);
    const etHab = habilidadNueva ? ` · 🎓 ${habilidadNueva.nombre}` : '';
    this.hud?.avisar?.(primeraVez ? `★ +${est} · +${pag} páginas${etHab}` : `+${pag} páginas · ${act.titulo}`);
    const totalActs = (this.agenda?.actividades_mentores || []).length || 8;
    const escuelaCompleta = this.guardado.mentoresHechos.length >= totalActs;
    if (escuelaCompleta) this.alLogroCompleto();
    this.alGuardar();
    return { resultado: 'completada', actividadId: act.actividad_id, paginas: pag, estrella: primeraVez ? est : 0, habilidad: habilidadNueva?.id || null, escuelaCompleta };
  }

  estado(hora = 8) {
    return {
      mentoresVisibles: this.nodos3d.filter(n => n.listo).length,
      completadas: this.guardado.mentoresHechos.length,
      total: this.nodos3d.length,
      activa: !!this.activa,
      actividadId: this.activa?.act.actividad_id || null,
      paso: this.activa ? this.activa.idx + 1 : 0,
      pasosTotal: this.activa ? this.activa.puntos.length : 0,
      saltos: this.activa?.saltos || 0,
      saltosMeta: this.activa?.saltosMeta || 0,
      reloj: this.activa ? Math.round(this.activa.reloj * 10) / 10 : null,
      guiando: this.guia?.act.actividad_id || null,
      eventoActivo: eventoActual(this.agenda, hora)?.id || null
    };
  }
}
