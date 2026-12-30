/* Run City · El Metro · «Contemplar el valle» (ronda del 6‑dic, noche). El autor pidió que El Metro se sienta «como cuando se va
   a la cima de una montaña y se puede contemplar toda la ciudad», y después: «algo importante a conseguir es poder lograr ver
   la ciudad desde diferentes perspectivas».
   - Las vistas, todas de datos reales del valle:
     - el valle entero desde muy alto;
     - tres vistas desde el aire, como un dron, a unos 450 m: el Centro, el río con el Metro y las torres de El Poblado;
     - los miradores y los cerros tutelares. Su cima sale del relieve de los sectores (mundo/valle/ciudad).
   - Cada vista trae un dato conocido y uno poco conocido. La altura sobre el Parque Berrío se calcula del relieve, no se escribe.
   - La cámara: en el cerro, la mirada va y viene despacio y el dedo la gira; desde el aire, el dron avanza a 6 m/s.
     - En el cerro el ojo va a 6 m del suelo, o 4 m por encima de lo que tape la vista: los techos a 90 m o menos (el Pueblito
       Paisa, en el Nutibara) y el relieve de los 150 m de adelante.
   - El cielo: mientras dura la vista, una cúpula con el degradado del horizonte al cenit, con los colores del ambiente a cada
     hora (el juego usa un cielo de un solo color).
   - La luz se cambia: mañana, mediodía, atardecer o noche. La interfaz del juego se aparta y queda una tarjeta pequeña.
   - Lejos se ve el valle de lejos (valle-lejano.js). Mientras dura la vista:
     - la niebla se abre (ambiente.alcance);
     - la cámara ve hasta 90 km;
     - la curva del mundo y el corte de los edificios se quitan.
     Al salir, todo vuelve como estaba.
   - Va en la ranura de `paseo` de principal.js, con su misma interfaz: activo, paso, punto, camara, terminar y estado. Además
     trae accion y textoAccion: el botón de acción pasa a la vista siguiente.
   - El álbum: cada vista que se contempla 12 s o más queda en guardado.album (guardado.js), en cualquier juego del valle. */
import { THREE, planoEn } from '../motor.js';
import { leer as leerEnVoz, vozDisponible, callar } from '../voz.js';

const BERRIO = [14627.8, 26012];   // el corazón del Centro (la estación de Las Bicis del Parque Berrío, hitos-valle.json)
const LUCES = [['🌅 Atardecer', 17.7], ['🌃 Noche', 20.6], ['🌄 Mañana', 7.2], ['☀ Mediodía', 12]];
const r = g => g * Math.PI / 180;

/* tipo: 'cerro' (el ojo en la cima, 6 m sobre el suelo), 'aire' (el dron, de `desde` a `hasta`, a `alto` m sobre el relieve) o
   'valle' (muy alto). `mira`: hacia dónde se mira (x, z de datos); en el aire, adelante y abajo */
export const VISTAS = Object.freeze([
  { id: 'valle', tipo: 'valle', nombre: 'Todo el Valle de Aburrá', desde: [9800, 6500], hasta: [12600, 14000], alto: 2300, mira: [24000, 38000], adelante: 6500,
    sabido: 'El valle mide unos 60 km de largo, de Caldas a Barbosa, y lo recorre el río Medellín, que aquí también se llama Aburrá.',
    pocos: 'Su Área Metropolitana fue la primera de Colombia (1980). Envigado quedó por fuera en 1983 y volvió en 2016, por consulta popular: hoy son diez municipios.' },
  { id: 'aire-centro', tipo: 'aire', nombre: 'Desde el aire · el Centro', desde: [11600, 25300], hasta: [13400, 25700], alto: 430, adelante: 1500,
    sabido: 'El Parque Berrío es el corazón del Centro; junto a él pasa el viaducto de la Línea A.',
    pocos: 'Desde arriba, Medellín es de color ladrillo: casi todas las casas de las laderas muestran el ladrillo sin pañetar.' },
  { id: 'aire-rio', tipo: 'aire', nombre: 'Desde el aire · el río y el tren', desde: [13600, 30600], hasta: [14100, 28200], alto: 380, adelante: 1300,
    sabido: 'La Línea A corre casi todo el tiempo junto al río Medellín, de norte a sur.',
    pocos: 'El río nace en el Alto de San Miguel, en Caldas, y sale del valle por el norte, después de Barbosa, rumbo al río Porce.' },
  { id: 'aire-poblado', tipo: 'aire', nombre: 'Desde el aire · las torres de El Poblado', desde: [13200, 21800], hasta: [14300, 22300], alto: 470, adelante: 1600,
    sabido: 'Las torres de El Poblado suben por la ladera oriental del valle.',
    pocos: 'El Poblado de San Lorenzo, de 1616, es el origen de la ciudad: fue el primer poblado antes de la Villa de la Candelaria.' },
  { id: 'nutibara', tipo: 'cerro', nombre: 'Cerro Nutibara', cima: [13265, 24386], mira: BERRIO,
    sabido: 'En su cima está el Pueblito Paisa, una réplica de un pueblo antioqueño de antes.',
    pocos: 'Honra al cacique Nutibara, que gobernaba en el occidente antioqueño y no en este valle. Y el Pueblito Paisa se armó con materiales del viejo El Peñol, hoy bajo el embalse.' },
  { id: 'volador', tipo: 'cerro', nombre: 'Cerro El Volador', cima: [12948, 27816], mira: BERRIO,
    sabido: 'Es uno de los siete cerros tutelares de Medellín y uno de sus parques naturales más grandes.',
    pocos: 'Es un sitio arqueológico: allí se han hallado tumbas y objetos de los pueblos que vivieron en el valle antes de la Conquista.' },
  { id: 'asomadera', tipo: 'cerro', nombre: 'Cerro La Asomadera', cima: [14878, 24424], mira: [13400, 27800],
    sabido: 'Es otro de los cerros tutelares, entre el Centro y El Poblado.',
    pocos: 'Es un bosque en plena ciudad: sus senderos suben entre árboles a pocas cuadras de las avenidas.' },
  { id: 'tres-cruces', tipo: 'cerro', nombre: 'Cerro de las Tres Cruces', cima: [9577.5, 21907.9], mira: BERRIO,
    sabido: 'Es el cerro de los deportistas: cada mañana cientos de personas suben a pie.',
    pocos: 'Las tres cruces de su cima le dan el nombre.' },
  { id: 'picacho', tipo: 'cerro', nombre: 'Cerro El Picacho', cima: [12352.5, 31967.9], mira: BERRIO,
    sabido: 'Es el cerro tutelar del noroccidente de la ciudad.',
    pocos: 'Es de los más altos de los siete: mira la altura sobre el Parque Berrío en esta tarjeta.' },
  { id: 'calasanz', tipo: 'cerro', nombre: 'Mirador de Calasanz', cima: [10527.5, 28532.9], mira: [15500, 26000],
    sabido: 'Mira el valle desde el occidente.',
    pocos: 'En la tarde, el sol queda a la espalda y alumbra de frente las laderas del oriente: es la mejor hora para venir.' },
  { id: 'palmas', tipo: 'cerro', nombre: 'Mirador de Las Palmas', cima: [16865, 19365.4], mira: [13000, 26500],
    sabido: 'Por aquí entra al valle quien llega del aeropuerto de Rionegro.',
    pocos: 'De noche, desde aquí se ve el valle entero encendido.' }
]);

export class Perspectivas {
  constructor({ mundo, ambiente, hud, lejano, escena, camara3, corte, lienzo, guardado, alGuardar = null, doc = document }) {
    Object.assign(this, { mundo, ambiente, hud, lejano, escena, camara3, corte, lienzo, guardado, alGuardar, doc });
    this.activo = false; this.llegando = false; this.q = null; this.alTerminar = null; this.i = 0; this.t = 0; this.luz = -1; this.textoAccion = '▶ Siguiente vista';
    this._ojo = new THREE.Vector3(); this._mira = new THREE.Vector3(); this._foco = { x: 0, y: 0, z: 0 }; this.giro = 0; this.inclina = 0;
    this._arrastre = null; this._tMarca = 0; this.contemplativo = true;
    this._al = { abajo: e => { if (this.activo && e.isPrimary) this._arrastre = { x: e.clientX, y: e.clientY }; },
      mueve: e => { if (!this._arrastre) return; this.giro -= (e.clientX - this._arrastre.x) * 0.004; this.inclina = Math.max(-0.5, Math.min(0.35, this.inclina - (e.clientY - this._arrastre.y) * 0.003)); this._arrastre = { x: e.clientX, y: e.clientY }; },
      arriba: () => { this._arrastre = null; } };
  }
  get vista() { return VISTAS[this.i]; }
  /** Abre la vista `id` (o la primera). Devuelve una promesa: true si se abrió. */
  async iniciar(id = null) {
    if (this.activo) return false;
    await this.lejano?.preparar?.();
    this.antes = { hora: this.ambiente.hora, modo: this.ambiente.modo, alcance: this.ambiente.alcance ?? 1, near: this.camara3.near, far: this.camara3.far, corte: this.corte.uActivo.value, radio: this.mundo.radio };
    this.activo = true; this.i = Math.max(0, VISTAS.findIndex(v => v.id === id)); this._abrir();
    planoEn(this.escena, true); this._tMarca = 1;   /* sin la curva del mundo: cada material se compila plano (motor.js) */
    this.ambiente.alcance = 40; this.camara3.near = 2; this.camara3.far = 90000; this.camara3.updateProjectionMatrix(); this.corte.uActivo.value = 0;
    const cielo = this._cielo(); if (cielo) cielo.visible = true;
    this.lejano?.mostrar(true); this.hud.mostrar(false); this._tarjeta(true); this._pintar(); this.doc.body.classList.add('contemplando');
    for (const [ev, f] of [['pointerdown', this._al.abajo], ['pointermove', this._al.mueve], ['pointerup', this._al.arriba], ['pointercancel', this._al.arriba]]) this.lienzo.addEventListener(ev, f);
    return true;
  }
  _abrir() { callar(); this.t = 0; this.giro = 0; this.inclina = 0; this._visto = false; this._tOjo = 0; this._yCerro = null; this._ubicar(0); this._pintar(); }
  /* la altura del ojo en un cerro: 6 m sobre la cima, o 4 m sobre lo que tape la vista (los techos cercanos y el relieve de adelante) */
  _alturaOjo(V, rumbo) {
    const [x, z] = V.cima; let y = this._suelo(x, z) + 6;
    for (const c of this.mundo.cajasCerca?.(x, z, 90) || []) if (Number.isFinite(c.maxY)) y = Math.max(y, c.maxY + 4);
    for (let d = 30; d <= 150; d += 30) y = Math.max(y, this._suelo(x + Math.sin(rumbo) * d, z + Math.cos(rumbo) * d) + 3);
    return y;
  }
  /* la cúpula del cielo: de la luz del horizonte (abajo) a la del cenit (arriba), con los colores vivos del ambiente */
  _cielo() {
    if (this._cupula || !this.escena) return this._cupula;
    if (this.escena.getObjectByName('cielo')) return null;   /* 29‑dic: el cielo de verdad (cielo.js) ya va pegado al fondo, con cualquier alcance */
    const geo = new THREE.SphereGeometry(70000, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2 + 0.25);
    const mat = new THREE.ShaderMaterial({
      /* los mismos objetos de color que el ambiente mueve cada cuadro: el fondo arriba y la niebla en el horizonte, para que el
         relieve lejano, ya en la niebla, se funda con el cielo */
      uniforms: { uArriba: { value: this.escena.background?.isColor ? this.escena.background : new THREE.Color('#5aa9d6') }, uHorizonte: { value: this.escena.fog?.color || new THREE.Color('#e8e0c8') } },
      vertexShader: 'varying float vAlto;\nvoid main() { vAlto = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform vec3 uArriba; uniform vec3 uHorizonte; varying float vAlto;\nvoid main() { gl_FragColor = vec4(mix(uHorizonte, uArriba, pow(clamp(vAlto, 0.0, 1.0), 0.42)), 1.0); }',
      side: THREE.BackSide, depthWrite: false, fog: false });
    const m = new THREE.Mesh(geo, mat); m.name = 'cielo-contemplar'; m.frustumCulled = false; m.renderOrder = -10; m.visible = false;
    this.escena.add(m); this._cupula = m; return m;
  }
  /** el botón de acción: la vista siguiente */
  accion() { if (!this.activo) return; this.i = (this.i + 1) % VISTAS.length; this._abrir(); }
  anterior() { if (!this.activo) return; this.i = (this.i + VISTAS.length - 1) % VISTAS.length; this._abrir(); }
  cambiarLuz() {
    this.luz = (this.luz + 1) % LUCES.length; this.ambiente.modo = 'vista'; this.ambiente.hora = LUCES[this.luz][1];
    const b = this.doc.getElementById('ct-luz'); if (b) b.textContent = LUCES[(this.luz + 1) % LUCES.length][0];
  }
  /** el suelo en (x, z): el de los sectores si ya cargó; si no, el del valle de lejos */
  _suelo(x, z) { const M = this.mundo; if (M.datos?.has?.(M.idSector(x, z))) return M.altura(x, z); return this.lejano?.altura?.(x, z) ?? 1500; }
  _ubicar(dt) {
    const V = this.vista;
    if (V.tipo === 'cerro') {
      const base = Math.atan2(V.mira[0] - V.cima[0], V.mira[1] - V.cima[1]);
      if (!(this._tOjo > 0) || (this._tOjo -= dt) <= 0) { this._tOjo = 0.5; this._yMeta = this._alturaOjo(V, base); }
      this._yCerro = this._yCerro == null || !dt ? this._yMeta : this._yCerro + (this._yMeta - this._yCerro) * Math.min(1, dt * 1.5);
      const y = this._yCerro;
      const yaw = base + this.giro + (this._arrastre ? 0 : 0.32 * Math.sin(this.t * 2 * Math.PI / 70)), pitch = r(-7) + this.inclina;
      this._ojo.set(V.cima[0], y, V.cima[1]);
      this._mira.set(V.cima[0] + Math.sin(yaw) * 1000 * Math.cos(pitch), y + Math.sin(pitch) * 1000, V.cima[1] + Math.cos(yaw) * 1000 * Math.cos(pitch));
      this._foco = { x: V.cima[0] + Math.sin(yaw) * 280, z: V.cima[1] + Math.cos(yaw) * 280 };
    } else {
      const L = Math.hypot(V.hasta[0] - V.desde[0], V.hasta[1] - V.desde[1]), dx = (V.hasta[0] - V.desde[0]) / L, dz = (V.hasta[1] - V.desde[1]) / L;
      const vel = V.tipo === 'valle' ? 18 : 6, s = (this.t * vel) % L, x = V.desde[0] + dx * s, z = V.desde[1] + dz * s;
      const yaw = (V.mira ? Math.atan2(V.mira[0] - x, V.mira[1] - z) : Math.atan2(dx, dz)) + this.giro;
      const y = (V.tipo === 'valle' ? 1500 : this._suelo(x, z)) + V.alto, ad = V.adelante || 9000;
      const fx = x + Math.sin(yaw) * ad, fz = z + Math.cos(yaw) * ad, fy = this._suelo(fx, fz);
      this._ojo.set(x, this._ojo.y && dt ? this._ojo.y + (y - this._ojo.y) * Math.min(1, dt * 0.8) : y, z);
      this._mira.set(fx, fy + this.inclina * 900, fz);
      this._foco = V.tipo === 'valle' ? { x: fx, z: fz } : { x: x + Math.sin(yaw) * ad * 0.55, z: z + Math.cos(yaw) * ad * 0.55 };
    }
    this._foco.y = this._suelo(this._foco.x, this._foco.z);
    this.q = { rumbo: Math.atan2(this._mira.x - this._ojo.x, this._mira.z - this._ojo.z) };
    this.lejano?.centro(this._foco.x, this._foco.z, (this.mundo.radio || 400) * 0.92);
  }
  paso(dt) {
    if (!this.activo) return;
    this.t += dt; this._ubicar(dt);
    if ((this._tMarca -= dt) <= 0) { this._tMarca = 1; planoEn(this.escena, true); }   /* lo que cargó después (sectores, gente) también va plano */
    if (!this._visto && this.t >= 12) {
      this._visto = true; const g = this.guardado; if (!Array.isArray(g.album)) g.album = [];
      if (!g.album.includes(this.vista.id)) { g.album.push(this.vista.id); this.alGuardar?.(); this._pintar(); }
    }
  }
  punto() { return { x: this._foco.x, y: this._foco.y, z: this._foco.z }; }
  camara(cam) { cam.position.set(this._ojo.x, this._ojo.y, -this._ojo.z); cam.lookAt(this._mira.x, this._mira.y, -this._mira.z); this._cupula?.position.copy(cam.position); }
  terminar() {
    if (!this.activo) return;
    for (const [ev, f] of [['pointerdown', this._al.abajo], ['pointermove', this._al.mueve], ['pointerup', this._al.arriba], ['pointercancel', this._al.arriba]]) this.lienzo.removeEventListener(ev, f);
    const A = this.antes; this.ambiente.alcance = A.alcance; this.ambiente.modo = A.modo; this.ambiente.hora = A.hora;
    this.camara3.near = A.near; this.camara3.far = A.far; this.camara3.updateProjectionMatrix(); this.corte.uActivo.value = A.corte;
    planoEn(this.escena, false);   /* la curva vuelve: cada material usa otra vez su programa de antes */
    if (this._cupula) this._cupula.visible = false;
    this.lejano?.mostrar(false); this._tarjeta(false); this.hud.mostrar(true); this.doc.body.classList.remove('contemplando');
    this.activo = false; this._arrastre = null; this.luz = -1;
    const fin = this.alTerminar; this.alTerminar = null; fin?.();
  }
  cerrar() { this.terminar(); }
  /* la tarjeta: el nombre, los dos datos, la altura sobre el Parque Berrío y los botones (48 px) */
  _tarjeta(si) {
    let t = this.doc.getElementById('contemplar');
    if (!si) { if (t) { t.hidden = true; callar(); } return; }
    if (!t) {
      t = this.doc.createElement('section'); t.id = 'contemplar'; t.setAttribute('aria-live', 'polite');
      /* «Solo mirar» pliega los datos y deja solo los botones: la vista queda casi libre */
      t.innerHTML = '<div class="ct-cab"><h2 id="ct-nombre"></h2><button class="b48" id="ct-leer" aria-label="Leer en voz alta" hidden>🔊</button><button class="b48" id="ct-plegar" aria-expanded="true">Solo mirar</button></div><div class="ct-datos"><p class="ct-alto" id="ct-alto"></p><p><b>Lo que se sabe:</b> <span id="ct-sabido"></span></p><p><b>Lo que pocos saben:</b> <span id="ct-pocos"></span></p><p class="ct-album" id="ct-album"></p></div>'
        + '<div class="ct-botones"><button class="b48" id="ct-ant" aria-label="Vista anterior">◀</button><button class="b48" id="ct-sig">Siguiente ▶</button><button class="b48" id="ct-luz">🌅 Atardecer</button><button class="b48" id="ct-salir">✕ Salir</button></div>';
      this.doc.body.append(t);
      t.querySelector('#ct-ant').onclick = () => this.anterior(); t.querySelector('#ct-sig').onclick = () => this.accion();
      t.querySelector('#ct-luz').onclick = () => this.cambiarLuz(); t.querySelector('#ct-salir').onclick = () => this.terminar();
      /* «🔊» (A‑9, U‑5 de la revisión del 6‑dic): lee el nombre y los dos datos; solo se ve si el equipo tiene voz */
      t.querySelector('#ct-leer').onclick = () => { const V = this.vista; leerEnVoz(V.nombre + '. Lo que se sabe: ' + V.sabido + ' Lo que pocos saben: ' + V.pocos, { siempre: true }); };
      t.querySelector('#ct-plegar').onclick = e => { const pl = t.classList.toggle('plegada'); e.currentTarget.setAttribute('aria-expanded', String(!pl)); e.currentTarget.textContent = pl ? 'Ver datos' : 'Solo mirar'; };
    }
    t.querySelector('#ct-leer').hidden = !vozDisponible();
    t.hidden = false;
  }
  _pintar() {
    const V = this.vista, $ = id => this.doc.getElementById(id); if (!$('ct-nombre')) return;
    $('ct-nombre').textContent = V.nombre; $('ct-sabido').textContent = V.sabido; $('ct-pocos').textContent = V.pocos;
    const sobre = Math.round(this._ojo.y - this._suelo(BERRIO[0], BERRIO[1]));
    $('ct-alto').textContent = sobre > 0 ? 'Estás a ' + sobre.toLocaleString('es-CO') + ' m sobre el Parque Berrío' : 'Estás a la altura del Parque Berrío';
    const n = (this.guardado.album || []).length; $('ct-album').textContent = '📷 Álbum: ' + n + ' de ' + VISTAS.length + ' vistas contempladas';
  }
  estado() { return this.activo ? { activo: true, vista: this.vista.id, tipo: this.vista.tipo, t: Math.round(this.t * 10) / 10, ojo: { x: this._ojo.x, y: this._ojo.y, z: this._ojo.z }, foco: this.punto(), album: (this.guardado.album || []).length, plegada: !!this.doc.getElementById('contemplar')?.classList.contains('plegada') } : { activo: false }; }
}
