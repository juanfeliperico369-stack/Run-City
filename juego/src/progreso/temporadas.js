/* Run City · las temporadas en el juego (25‑dic‑2026): junta los niveles (niveles.js), el catálogo, la tienda, los anuncios y las
   páginas que ve el jugador. principal.js solo lo llama una vez por segundo (tic), al terminar una carrera o una racha, y al abrir sus
   paneles. Las páginas de nivel esperan a que el jugador se detenga, sin carrera, racha, paseo ni panel abierto. */
import { Niveles, NIVEL_MAX, temporadaDe, esSuyo, darPremio, tomarMedidas } from './niveles.js';
import { retrato, vestirInterfaz, Golpes } from '../vineta.js';
import { Anuncios } from '../negocio/anuncios.js';
import { Tienda, skuDe, enDolares } from '../negocio/tienda.js';
const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const fmt = n => Math.round(n).toLocaleString('es-CO');
const VOCES_BASE = { voces: ['¡ZAS!', '¡YA!', '¡ESO!', '¡FUM!'], color: '#f4c430' };
const TIPO = { vehiculo: 'Vehículo', casco: 'Para la cabeza', ropa: 'Ropa', pintura: 'Pintura', estela: 'Estela', mascota: 'Compañero', espalda: 'Para la espalda', golpe: 'Voces del cómic', edicion: 'Estilo visual', titulo: 'Título' };

export class Temporadas {
  constructor({ cfg, vestuario, negocio, edicion, guardado, nueva, hud, sonido, vehiculos, cosmeticos, prestigio, acabado, pausar, alGuardar, alPoner, alVehiculo }) {
    Object.assign(this, { cfg, negocio, edicion, g: guardado, hud, sonido, vehiculos, cosmeticos, prestigio, acabado, pausar, alGuardar, alPoner, alVehiculo });
    this.nv = new Niveles(cfg); this.items = new Map(vestuario.items.map(i => [i.id, i]));
    /* el vestuario nuevo entra al catálogo de siempre (el garaje, el personaje y los compañeros lo leen de ahí) */
    cosmeticos.categorias.espalda = [{ id: 'e0', nombre: 'Morral de EMSAY', precio: 0, color: '#0e6378' }];
    for (const it of vestuario.items) if (it.cat !== 'golpe') (cosmeticos.categorias[it.cat] ||= []).push(it);
    this.cola = []; this.quieto = 0; this.tMedida = 0; this.rachaVista = null;
    const s = this.nv.preparar(guardado, { nueva, vehiculos: vehiculos.vehiculos.map(v => v.id) });
    if (s.length) { for (const x of s) if (x.premio) darPremio(guardado, x.premio.tipo, x.premio.id); this._alCien(); if (this.p.nivel > 1) this.cola.push({ tipo: 'resumen', nivel: this.p.nivel, premios: s.filter(x => x.premio).map(x => x.premio) }); }
    this.anuncios = new Anuncios({ edicion, config: negocio, hud });
    this.tienda = new Tienda({ edicion, config: negocio, articulos: this.articulos(), alEntregar: (sku, propina) => this._entregar(sku, propina) });
    this.golpes = new Golpes({ caja: document.body, voces: () => this.items.get(this.p.golpe) || VOCES_BASE });
    this.aplicarEdicion();
  }
  get p() { return this.g.progreso; }
  get abierto() { return this.edicion.abierto || this.p.abierto; }
  suyo(tipo, id) { return esSuyo(this.g, tipo, id, this.edicion.abierto); }
  temporada() { return this.nv.temporada(this.p.nivel); }
  nivelDe(id) { return this.cfg.premios.find(x => x.id === id && x.tipo !== 'titulo')?.nivel || null; }

  /* ---- el catálogo de lo que se vende: todo lo que no es gratis ---- */
  articulos() {
    const a = this.vehiculos.vehiculos.filter(v => v.id !== 'foot').map(v => ({ id: v.id, tipo: 'vehiculo', nombre: v.nombre, usd: this.negocio.vehiculo_usd, precio: v.precio }));
    for (const [cat, l] of Object.entries(this.cosmeticos.categorias)) for (const i of l) if (i.precio !== 0) a.push({ id: i.id, tipo: 'vestuario', cat, nombre: i.nombre, usd: i.usd || (i.precio_estrellas_rs ? 0.99 : 0.49), precio: i.precio });
    for (const i of this.items.values()) if (i.cat === 'golpe') a.push({ id: i.id, tipo: 'golpe', cat: 'golpe', nombre: i.nombre, usd: i.usd, precio: i.precio });
    for (const [t, l] of [['pintura', 'pinturas_prestigio'], ['estela', 'estelas_prestigio_3d'], ['mascota', 'mascotas_prestigio']]) for (const i of this.prestigio?.[l] || []) a.push({ id: i.id, tipo: 'vestuario', cat: t, nombre: i.nombre, usd: 0.99, precio: null });
    for (const e of this.cfg.ediciones.slice(1)) a.push({ id: e.id, tipo: 'edicion', cat: 'edicion', nombre: e.nombre, usd: e.usd, precio: e.precio });
    return a;
  }
  articulo(id) { return (this._arts ||= new Map(this.articulos().map(a => [a.id, a]))).get(id); }
  _entregar(sku, propina) {
    if (propina) { this.hud.avisar('Gracias por tu apoyo. La rotativa te guarda un tarareo.', { ya: true }); return true; }
    if (sku === this.negocio.todo.sku) { if (!this.p.abierto) this.abrirTodo(); return this.alGuardar(); }
    const a = this.articulos().find(x => skuDe(x.id) === sku); if (!a) return false;
    if (darPremio(this.g, a.tipo, a.id)) { this.hud.avisar('Es tuyo: ' + a.nombre, { ya: true }); this.sonido.tocar('rank'); }
    return this.alGuardar();
  }
  comprarPaginas(id) {
    const a = this.articulo(id); if (!a || !(a.precio > 0) || this.suyo(a.tipo, id) || this.g.paginas < a.precio) return false;
    this.g.paginas -= a.precio; darPremio(this.g, a.tipo, id); this.hud.avisar('Estrenaste ' + a.nombre, { ya: true }); this.sonido.tocar('rank'); this.alGuardar(); return true;
  }
  async comprarDolares(id) {
    const r = await this.tienda.comprar(id === 'todo' ? this.negocio.todo.sku : id.startsWith('rc.') ? id : skuDe(id));
    if (r === 'error' || r === 'cerrada') this.hud.avisar('La tienda no respondió. No se te cobró nada.', { ya: true });
    return r === 'pedida';
  }
  abrirTodo() { this.p.abierto = true; this.p.anuncios = 0; this.hud.avisar('Todo abierto: temporadas, vehículos y vestuario', { ya: true }); this.sonido.tocar('rank'); this.alGuardar(); }

  /* ---- el paso del juego ---- */
  tic(dt, { libre, velocidad }) {
    if ((this.tMedida += dt) >= 1) { this.tMedida = 0; this._procesar(this.nv.avanzar(this.g)); }
    if (!this.cola.length || !this.edicion.paginas) return;
    this.quieto = libre && Math.abs(velocidad) < 1.2 ? this.quieto + dt : 0;
    if (this.quieto > 0.9) this.mostrarPagina();
  }
  alCarrera(r) { this._procesar(this.nv.sumarCarrera(this.g, r)); this.alGuardar(); }
  alRacha(r) {
    if (!r || r === this.rachaVista) return; this.rachaVista = r;
    const c = this.p.cuenta; c.entregas += r.entregas || 0; c.duelos += r.rivalGanados || 0; if (r.asegurada) c.rachas++;
  }
  _procesar(sucesos) {
    if (!sucesos.length) return;
    const callar = !this.edicion.paginas;
    for (const s of sucesos) {
      if (s.tipo === 'nivel') {
        if (s.premio) darPremio(this.g, s.premio.tipo, s.premio.id);
        if (s.nivel === NIVEL_MAX) this._alCien();
        if (!callar) this.cola.push(s);
      } else if (s.tipo === 'guia' && !callar) this.cola.push(s);
      else if (s.tipo === 'pedido' && !callar) this.hud.avisar('✓ Pedido cumplido: ' + s.texto);
      else if (s.tipo === 'casi' && !callar && s.falta <= s.meta * 0.35) this.hud.avisar('Casi alcanzas a ' + s.temporada.quien + ': te faltó ' + this._cuanto(s.temporada.marca.medida, s.falta));
    }
    const n = sucesos.filter(s => s.tipo === 'nivel').pop(), gu = sucesos.find(s => s.tipo === 'guia');
    if ((n || gu) && !callar) { this.sonido.tocar('rank'); this.golpes.dar(2, gu ? '¡LO SUPERASTE!' : '¡NIVEL ' + n.nivel + '!'); this.aplicarEdicion(); }
    if (n || gu) this.alGuardar();
  }
  _cuanto(m, v) { return fmt(v) + ({ distancia: ' m', puntos: ' puntos', entregas: v === 1 ? ' entrega' : ' entregas', civico: v === 1 ? ' semáforo' : ' semáforos' }[m] || ''); }
  /* el nivel 100 entrega todo lo que falte del juego: nada queda por fuera de quien solo jugó */
  _alCien() { if (this.p.nivel >= NIVEL_MAX) for (const a of this.articulos()) darPremio(this.g, a.tipo, a.id); }

  /* ---- la edición (el estilo del mundo y de la interfaz) ---- */
  edicionPuesta() { const id = this.p.edicion || this.temporada().edicion; return this.cfg.ediciones.find(e => e.id === id) || this.cfg.ediciones[0]; }
  aplicarEdicion() { const e = this.edicionPuesta(); this.acabado?.ponerEdicion?.(e); vestirInterfaz(e); }

  /* ---- lo que se gana, con su nombre, su clase y su causa ---- */
  ficha(pr) {
    if (pr.tipo === 'vehiculo') { const v = this.vehiculos.vehiculos.find(x => x.id === pr.id); return { nombre: v?.nombre || pr.id, clase: TIPO.vehiculo, causa: v?.ventaja || '', color: '#2f6b52' }; }
    if (pr.tipo === 'edicion') { const e = this.cfg.ediciones.find(x => x.id === pr.id); return { nombre: e.nombre, clase: TIPO.edicion, causa: 'El mundo y la interfaz cambian de tinta.', color: e.luz }; }
    if (pr.tipo === 'titulo') { const t = this.cfg.temporadas.find(x => x.id === pr.id); return { nombre: '«' + t.titulo + '»', clase: TIPO.titulo, causa: 'Va junto a tu nombre en la portada.', color: '#a8442b' }; }
    const it = this.items.get(pr.id); return { nombre: it.nombre, clase: TIPO[it.cat], causa: it.causa, color: it.color || it.colores?.[0] || '#ccc', cat: it.cat };
  }
  ponerPremio(pr) {
    if (pr.tipo === 'vehiculo') this.alVehiculo(pr.id);
    else if (pr.tipo === 'edicion') { this.p.edicion = pr.id; this.aplicarEdicion(); }
    else if (pr.tipo === 'titulo') this.p.titulo = pr.id;
    else { const it = this.items.get(pr.id); if (it.cat === 'golpe') { this.p.golpe = it.id; this.golpes.dar(2); } else this.alPoner({ cat: it.cat, id: it.id }); }
    this.alGuardar();
  }
  _premio(pr, conBoton = true) {
    const f = this.ficha(pr);
    return `<div class="ficha premio"><span class="t"><i class="muestra" style="background:${esc(f.color)}"></i>${esc(f.nombre)}</span>${conBoton && pr.tipo !== 'titulo' ? `<button class="b48" data-premio="${pr.tipo}:${pr.id}">Usar</button>` : ''}<span class="d"><b>${esc(f.clase)}</b> ${esc(f.causa)}</span></div>`;
  }
  _botonesPremio(c) { for (const b of c.querySelectorAll('[data-premio]')) b.onclick = () => { const [tipo, id] = b.dataset.premio.split(':'); this.ponerPremio({ tipo, id }); b.textContent = 'Puesto'; b.disabled = true; this.sonido.tocar('click'); }; }

  /* ---- las páginas: el nivel, el guía superado y la temporada que empieza ---- */
  mostrarPagina(alFinal = () => this.pausar(false)) {
    if (!this.cola.length || this.hud.panelAbierto) { alFinal(); return false; }
    const s = this.cola.splice(0), guias = s.filter(x => x.tipo === 'guia'), niveles = s.filter(x => x.tipo === 'nivel'), resumen = s.find(x => x.tipo === 'resumen'), abre = niveles.find(x => x.abre)?.abre;
    this.quieto = 0; this.p.visto = this.p.nivel; this.pausar(true);
    const premios = (resumen ? resumen.premios : []).concat(niveles.map(n => n.premio).filter(Boolean));
    let html = '';
    for (const x of guias) html += `<div class="vineta guia">${retrato(x.temporada.quien, 84)}<div><b>Superaste a ${esc(x.temporada.quien)}</b><p>${esc(x.temporada.cierre)}</p></div></div>`;
    if (resumen) html += `<div class="vineta alta"><strong class="cifra">${resumen.nivel}</strong><div><b>Tu nivel, por todo lo que ya jugaste</b><p>Conservas lo que tenías y te llevas los premios de cada nivel.</p></div></div>`;
    else if (niveles.length) html += `<div class="vineta alta"><strong class="cifra">${this.p.nivel}</strong><div><b>Subiste de nivel</b><p>${this.p.nivel >= NIVEL_MAX ? 'Ya no queda nada por ganar: todo es tuyo.' : 'Esto es tuyo desde hoy:'}</p></div></div>`;
    if (premios.length) html += '<div class="lista">' + premios.slice(-12).map(p => this._premio(p)).join('') + '</div>';
    if (abre) html += `<div class="vineta apertura">${retrato(abre.quien, 84)}<div><b>Temporada ${abre.n}: ${esc(abre.nombre)}</b><p>${esc(abre.entrada)}</p></div></div>`;
    html += '<button id="nivel-seguir" class="b56 primario">Seguir</button>';
    const c = this.hud.abrirPanel(guias.length ? 'Guía superado' : resumen ? 'Tu carrera en EMSAY' : 'Nivel ' + this.p.nivel, html, () => { this.alGuardar(); this.anuncios.mostrar(this.p, () => { this.alGuardar(); alFinal(); }); }, 'comic');
    this._botonesPremio(c); c.querySelector('#nivel-seguir').onclick = () => this.hud.cerrarPanel();
    return true;
  }

  /* ---- el panel de las temporadas ---- */
  abrir(alCerrar, vista = null) {
    const p = this.p, actual = this.temporada(), t = this.cfg.temporadas[(vista || actual.n) - 1], b = this.nv.barra(p), m = tomarMedidas(this.g), hecha = p.superados.includes(t.id), marca = this.nv.marca(p, t);
    const alcanzada = t.n <= actual.n, desde = (t.n - 1) * 10 + 1;
    const medir = ped => { const v = Math.min(m[ped.medida] || 0, ped.meta), listo = v >= ped.meta; return `<div class="pedido${listo ? ' listo' : ''}"><span>${esc(ped.texto)}</span><em>${listo ? '✓' : fmt(v) + '/' + fmt(ped.meta)}</em><i style="--p:${Math.round(100 * v / ped.meta)}%"></i></div>`; };
    const premios = this.cfg.premios.filter(x => x.nivel >= desde && x.nivel < desde + 10).map(x => { const f = this.ficha(x), si = x.nivel <= p.nivel; return `<li class="${si ? 'si' : x.nivel === p.nivel + 1 ? 'sigue' : ''}"><b>${x.nivel}</b><i class="muestra" style="background:${esc(f.color)}"></i><span>${esc(f.nombre)}<small>${esc(f.clase)}</small></span></li>`; }).join('');
    const html = `<div class="vineta alta"><strong class="cifra">${p.nivel}</strong><div><b>${esc(this.titulo())}</b><div class="barra-nivel" style="--p:${Math.round(b.parte * 100)}%"></div><p>${b.espera ? 'Falta superar al guía para seguir subiendo. Tu experiencia se guarda.' : fmt(b.tiene) + ' de ' + fmt(b.pide) + ' de experiencia'}</p></div></div>
      <div class="tiras" role="group" aria-label="Las diez temporadas">${this.cfg.temporadas.map(x => `<button class="b48${x.n === t.n ? ' primario' : ''}${p.superados.includes(x.id) ? ' hecha' : ''}" data-temp="${x.n}" aria-label="Temporada ${x.n}">${x.n}</button>`).join('')}</div>
      <div class="vineta apertura">${retrato(t.quien, 84)}<div><b>${esc(t.nombre)}</b><small>${esc(t.lugar)}</small><p>${esc(t.entrada)}</p></div></div>
      <div class="globo"><p>${esc(t.reto)}</p><b>${esc(t.quien)}</b></div>
      ${hecha ? `<p class="cierre">${esc(t.cierre)}</p>` : `<div class="pedido guia"><span>${esc(t.marca.texto)}</span>${marca.rebajada ? `<em>${esc(t.quien)} te la deja en ${this._cuanto(marca.medida, marca.meta)}</em>` : ''}</div>`}
      ${alcanzada && t.n === actual.n && !hecha ? '<button id="t-reto" class="b56 primario">Correr contra el guía</button>' : ''}
      ${this.abierto && t.n > actual.n ? `<button id="t-saltar" class="b56 primario">Saltar a esta temporada</button>` : ''}
      ${alcanzada ? '<h3>Pedidos de la redacción</h3>' + t.pedidos.map(medir).join('') : ''}
      <h3>Lo que ganas</h3><ol class="premios">${premios}</ol>
      <div class="fila-doble"><button id="t-estilo" class="b48">Estilo y voces</button><button id="t-tienda" class="b48">${this.edicion.vende ? 'Tienda y apoyo' : this.edicion.apoyo ? 'Abrir todo y apoyo' : 'Tu colección'}</button></div>`;
    const c = this.hud.abrirPanel('Temporada ' + t.n, html, alCerrar, 'comic');
    const otra = f => { this.hud.alCerrarPanel = null; f(); };
    for (const x of c.querySelectorAll('[data-temp]')) x.onclick = () => otra(() => this.abrir(alCerrar, +x.dataset.temp));
    c.querySelector('#t-estilo').onclick = () => otra(() => this.abrirEstilo(() => this.abrir(alCerrar)));
    c.querySelector('#t-tienda').onclick = () => otra(() => this.abrirTienda(() => this.abrir(alCerrar)));
    const sal = c.querySelector('#t-saltar'); if (sal) sal.onclick = () => { this.nv.saltar(this.g, t.n); this.cola.length = 0; this.aplicarEdicion(); this.alGuardar(); this.sonido.tocar('rank'); otra(() => this.abrir(alCerrar)); };
    const r = c.querySelector('#t-reto'); if (r) r.onclick = () => { this.hud.alCerrarPanel = null; this.hud.cerrarPanel(); this.alReto?.(alCerrar); };
  }
  titulo() { const t = this.cfg.temporadas.find(x => x.id === this.p.titulo); return t ? t.titulo : 'Practicante de EMSAY'; }

  /* ---- el estilo: las ediciones y las voces ---- */
  abrirEstilo(alCerrar) {
    const p = this.p, puesta = this.edicionPuesta(), auto = !p.edicion;
    const fila = (tipo, id, nombre, color, detalle, puesto) => { const mio = this.suyo(tipo, id), a = this.articulo(id); return `<div class="ficha${puesto ? ' actual' : ''}"><span class="t"><i class="muestra" style="background:${esc(color)}"></i>${esc(nombre)}</span>${puesto ? '<button class="b48" disabled>Puesto</button>' : mio ? `<button class="b48" data-usar="${tipo}:${id}">Usar</button>` : `<button class="b48 primario" data-pag="${id}"${this.g.paginas < a.precio ? ' disabled' : ''}>▤ ${fmt(a.precio)}</button>`}<span class="d">${mio ? esc(detalle) : 'Se gana en el nivel ' + this.nivelDe(id)}</span>${mio ? '' : this.botonDolar(id)}</div>`; };
    const html = `<p class="d">Cada temporada imprime el mundo con otra tinta. Deja que cambie solo o quédate con la que más te guste.</p><div class="lista">
      <div class="ficha${auto ? ' actual' : ''}"><span class="t">La de la temporada</span>${auto ? '<button class="b48" disabled>Puesto</button>' : '<button class="b48" data-usar="edicion:">Usar</button>'}<span class="d">Cambia cuando avanzas</span></div>
      ${this.cfg.ediciones.map(e => fila('edicion', e.id, e.nombre, e.luz, 'Tinta, trama y color propios', !auto && puesta.id === e.id)).join('')}</div>
      <h3>Voces del cómic</h3><div class="lista">${fila('golpe', 'to_base', 'Las de siempre', VOCES_BASE.color, VOCES_BASE.voces.join(' '), p.golpe === 'to_base' || !p.golpe)}${[...this.items.values()].filter(i => i.cat === 'golpe').map(i => fila('golpe', i.id, i.nombre, i.color, i.voces.join(' '), p.golpe === i.id)).join('')}</div>`;
    const c = this.hud.abrirPanel('Estilo y voces', html, alCerrar, 'comic'), volver = () => { const f = this.hud.alCerrarPanel; this.abrirEstilo(f); };
    for (const b of c.querySelectorAll('[data-usar]')) b.onclick = () => { const [tipo, id] = b.dataset.usar.split(':'); if (tipo === 'edicion') { p.edicion = id; this.aplicarEdicion(); } else { p.golpe = id; this.golpes.dar(2); } this.alGuardar(); this.sonido.tocar('click'); volver(); };
    for (const b of c.querySelectorAll('[data-pag]')) b.onclick = () => { if (this.comprarPaginas(b.dataset.pag)) volver(); };
    this.cablearDolar(c, volver);
  }
  botonDolar(id) { const a = this.articulo(id); return a && this.edicion.vende && this.tienda.activa ? `<button class="b48 dolar" data-usd="${id}">${esc(this.tienda.precio(skuDe(id), a.usd))}</button>` : ''; }
  cablearDolar(c, alTerminar) { for (const b of c.querySelectorAll('[data-usd]')) b.onclick = async () => { b.disabled = true; if (!(await this.comprarDolares(b.dataset.usd))) b.disabled = false; else setTimeout(alTerminar, 600); }; }

  /* ---- la tienda, abrir todo y el apoyo ---- */
  abrirTienda(alCerrar) {
    const n = this.negocio, arts = this.articulos(), mias = arts.filter(a => this.suyo(a.tipo, a.id)).length, e = this.edicion;
    let html = `<div class="vineta alta"><strong class="cifra">${mias}</strong><div><b>de ${arts.length} cosas son tuyas</b><p>Todo se gana jugando. Comprar solo es un atajo, y una forma de apoyarnos.</p></div></div>`;
    if (this.abierto) html += '<p class="cierre">Tienes el juego completo: todas las temporadas, los 100 niveles, los vehículos y el vestuario, sin anuncios.</p>';
    else if (e.regala) html += `<div class="vineta oferta"><div><b>Abrir todo, gratis</b><p>Las diez temporadas, los vehículos y el vestuario de una vez, sin anuncios. Tu historia sigue donde va. Si prefieres ganarlo todo jugando, no lo toques.</p><button id="ti-todo" class="b56 primario">Abrir todo</button></div></div>`;
    else if (e.vende) html += `<div class="vineta oferta"><div><b>Versión desbloqueada</b><p>Las diez temporadas, los vehículos y el vestuario para siempre, y sin anuncios. Sigues tu historia o saltas a donde quieras.</p>${this.tienda.activa ? `<button id="ti-todo" class="b56 primario">${esc(this.tienda.precio(n.todo.sku, n.todo.usd))}</button>` : `<p class="pronto">Muy pronto, por ${enDolares(n.todo.usd)}</p>`}</div></div>`;
    if (e.vende && this.tienda.activa) html += '<p class="d">Cada cosa también se compra sola, desde el Garaje.</p><button id="ti-restaurar" class="b48">Restaurar mis compras</button>';
    if (e.apoyo) html += '<h3>Apoyar a la rotativa</h3><p class="d">Es opcional y no cambia nada en el juego: ayuda a que haya más ciudades.</p>' + (this.tienda.activa ? '<div class="lista">' + n.propinas.map(p => `<div class="ficha"><span class="t">${esc(p.nombre)}</span><button class="b48" data-usd="${p.sku}">${esc(this.tienda.precio(p.sku, p.usd))}</button></div>`).join('') + '</div>' : n.apoyo_url && !e.vende ? `<a class="b48 enlace-tienda" href="${esc(n.apoyo_url)}" target="_blank" rel="noopener">Hacer una donación</a>` : '<p class="pronto">La opción de donar se abre muy pronto.</p>');
    const tiendas = e.vende ? [] : n.tiendas.filter(t => t.url);
    if (e.regala) html += '<h3>También en tiendas</h3>' + (tiendas.length ? '<div class="lista">' + tiendas.map(t => `<a class="b48 enlace-tienda" href="${esc(t.url)}" target="_blank" rel="noopener">${esc(t.nombre)}</a>`).join('') + '</div>' : '<p class="pronto">Pronto en Google Play, App Store, Steam, Epic Games y Microsoft Store.</p>');
    const c = this.hud.abrirPanel(e.vende ? 'Tienda y apoyo' : 'Tu colección', html, alCerrar, 'comic'), volver = () => this.abrirTienda(this.hud.alCerrarPanel);
    const t = c.querySelector('#ti-todo'); if (t) t.onclick = async () => { if (e.regala) { this.abrirTodo(); volver(); } else { t.disabled = true; if (await this.comprarDolares('todo')) setTimeout(volver, 800); else t.disabled = false; } };
    const r = c.querySelector('#ti-restaurar'); if (r) r.onclick = () => { this.tienda.restaurar(); setTimeout(volver, 1500); };
    this.cablearDolar(c, volver);
  }

  /* para las pruebas y el diagnóstico */
  estado() { const p = this.p, b = this.nv.barra(p); return { edicion: this.edicion.id, nivel: p.nivel, xp: Math.round(p.xp), temporada: temporadaDe(p.nivel), barra: b.parte, espera: b.espera, abierto: this.abierto, anuncios: p.anuncios, cola: this.cola.length, estilo: this.edicionPuesta().id }; }
}
