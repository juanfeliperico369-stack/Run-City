/* Run City · la tienda (25‑dic‑2026): comprar una cosa, la versión desbloqueada o dejar un apoyo. Todo lo que se vende también se gana
   jugando. La cobra la tienda del teléfono (Google Play o App Store) por el complemento cordova-plugin-purchase (window.CdvPurchase),
   que se instala con herramientas/android/activar-tienda.mjs cuando el autor tenga su cuenta. Sin él no hay botones de comprar: el juego
   dice que vienen pronto. Lo comprado se restaura desde la tienda (las propinas no: son consumibles).
   Los artículos se llaman rc.<id> y salen del catálogo (herramientas/productos-tienda.mjs arma el CSV para la consola). */
export const skuDe = id => 'rc.' + id.replace(/[^a-z0-9_]/g, '_');
export const enDolares = n => 'US$ ' + (n % 1 ? n.toFixed(2) : String(n)).replace('.', ',');

export class Tienda {
  constructor({ edicion, config, articulos, alEntregar }) {
    this.edicion = edicion; this.config = config; this.articulos = articulos; this.alEntregar = alEntregar; this.lista = false;
    if (edicion.vende && globalThis.CdvPurchase) this._abrir().catch(() => { this.lista = false; });
  }
  /* hay con qué cobrar */
  get activa() { return this.lista; }
  precio(sku, usd) { return (this.lista && this.S.get(sku)?.pricing?.price) || enDolares(usd); }
  async _abrir() {
    const { store, ProductType, Platform } = globalThis.CdvPurchase, plataforma = globalThis.Capacitor?.getPlatform?.() === 'ios' ? Platform.APPLE_APPSTORE : Platform.GOOGLE_PLAY;
    this.S = store;
    const propinas = this.config.propinas.map(p => p.sku), unicos = [this.config.todo.sku, ...this.articulos.map(a => skuDe(a.id))];
    store.register([...unicos.map(id => ({ id, type: ProductType.NON_CONSUMABLE, platform: plataforma })), ...propinas.map(id => ({ id, type: ProductType.CONSUMABLE, platform: plataforma }))]);
    /* primero se entrega y se guarda; solo entonces se le dice a la tienda que terminó */
    store.when().approved(t => { let ok = true; for (const p of t.products) ok = this.alEntregar(p.id, propinas.includes(p.id)) !== false && ok; if (ok) t.finish(); });
    await store.initialize([plataforma]); this.lista = true;
  }
  async comprar(sku) {
    if (!this.lista) return 'cerrada';
    const oferta = this.S.get(sku)?.getOffer(); if (!oferta) return 'cerrada';
    const e = await oferta.order(); return e ? (e.code === globalThis.CdvPurchase.ErrorCode.PAYMENT_CANCELLED ? 'cancelada' : 'error') : 'pedida';
  }
  restaurar() { return this.lista ? this.S.restorePurchases() : Promise.resolve(); }
}
