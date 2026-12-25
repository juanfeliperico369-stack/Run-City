const CLASIFICADOS = [
['SE BUSCA', 'Pato con sentido del ritmo para concierto en el Malecón. Indispensable saber cruzar.', 'Luna Brisa · Avenida Neón'],
['SE ARREGLAN FRENOS', 'Y prisas. Traiga la bici, el patín o el carácter.', 'Maestra Freno · Puente del Río Mundo'],
['PERMUTO', 'Reloj adelantado cinco minutos por uno que llegue a tiempo por sus propios medios.', 'Portería de EMSAY'],
['CLASES DE BARANDA', 'Primera caída gratis. Las demás también, pero duelen igual.', 'Ollie · Barrio Sakura'],
['AGUAPANELA A DOMICILIO', 'Llega caliente si usted va despacio y tibia si va ganando.', 'Entrenador Tito · Sabana Dorada'],
['HALLADO', 'Un paraguas, un sombrero y media noticia. Se devuelve todo, menos la noticia.', 'Doña Correo · Centro de Orbe'],
['CURSO DE SILENCIO', 'Por la Rotativa. Cupo lleno: nadie ha logrado callarla.', 'Taller de EMSAY'],
['VENDO NUBE', 'Poco uso. Se entrega en el aire; el comprador pone la escalera.', 'Capitana Cometa · Puerto Nórdico'],
['ARRIENDO BALCÓN', 'Con vista a la ciclorruta y derecho a gritar «¡hágale!».', 'Valle de Aburrá'],
['NO SE BUSCA', 'Rival. Con el que hay sobra. Favor no insistir.', 'El Relámpago de la Tinta'],
['CAMBIO', 'Tres semáforos en rojo por uno en verde. No hago domicilios.', 'Agente Pito'],
['SE LEEN CARTAS', 'Las ajenas no. Las suyas, con voz bonita y sin comentarios.', 'Biblioteca de Orbe']
];
export class Anuncios {
constructor({ edicion, config, hud }) { this.edicion = edicion; this.config = config || {}; this.hud = hud; this.vistos = 0; this.ultimo = -1e9; }
get medio() {
const a = this.config.anuncios || {}, w = globalThis;
if (w.Capacitor?.Plugins?.AdMob && (a.admob_android || a.admob_ios)) return 'admob';
if (a.adsense_cliente && typeof w.adBreak === 'function') return 'h5';
return 'casa';
}
async mostrar(progreso, listo = () => {}) {
if (!this.edicion.anuncios || progreso.abierto || progreso.anuncios < 1 || performance.now() - this.ultimo < 45000) { listo(); return false; }
progreso.anuncios--; this.ultimo = performance.now(); this.vistos++;
try { if (this.medio === 'admob') { await this._admob(); listo(); } else if (this.medio === 'h5') { await this._h5(); listo(); } else this._casa(listo); }
catch { listo(); }
return true;
}
async _admob() {
const A = globalThis.Capacitor.Plugins.AdMob, a = this.config.anuncios, ios = globalThis.Capacitor.getPlatform?.() === 'ios';
if (!this._listo) { await A.initialize({}); this._listo = true; }
await A.prepareInterstitial({ adId: ios ? a.admob_ios : a.admob_android, npa: true });
await A.showInterstitial();
}
_h5() { return new Promise(ok => { const fin = setTimeout(ok, 60000); globalThis.adBreak({ type: 'next', name: 'nivel', adBreakDone: () => { clearTimeout(fin); ok(); } }); }); }
_casa(listo) {
const [t, x, f] = CLASIFICADOS[(this.vistos - 1 + new Date().getDate()) % CLASIFICADOS.length];
this.hud.abrirPanel('Clasificados de EMSAY', `<div class="clasificado"><b>${t}</b><p>${x}</p><small>${f}</small></div><p class="d">Un aviso por cada nivel que subes. Así el juego sigue siendo gratis.</p><button id="ad-seguir" class="b56 primario">Seguir</button>`, listo, 'comic')
.querySelector('#ad-seguir').onclick = () => this.hud.cerrarPanel();
}
}
