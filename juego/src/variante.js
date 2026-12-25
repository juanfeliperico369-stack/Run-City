/* Run City · las dos versiones del mismo juego (15‑dic‑2026). El autor: «puedes hacer inclusive dos versiones: la original, que es
   mi idea como ha quedado el proyecto siguiendo mi dirección, y la segunda, con firmas diferentes pero compartiendo lo mismo que
   las hace el mismo videojuego, con las mejoras y como crees que sería mejor el videojuego».
   Es el mismo código, el mismo mundo y las mismas mejoras; la segunda solo cambia cómo empieza, guarda aparte y sale con su
   propio nombre, su propia app (com.runcity.directo) y su propia firma. El porqué de cada cambio: docs/SEGUNDA-VERSION.md.
   - original: Run City, como lo dirigió el autor: abre con la bajada en moto por Las Palmas (bajada.js, 25‑dic) y de ahí la
     historia vuelve al principio: la isla de Orbe, con el prólogo de EMSAY. Guarda en «runcity.v1».
   - directo: Run City Directo, «el valle de una»: la primera partida empieza en el Alto de Las Palmas, en bici, a la hora dorada y
     con la cámara más cerca, con la bajada a Medellín (el acto 1 del valle). Orbe queda a un vuelo. Guarda en «runcity-directo.v1»: las dos versiones
     nunca se pisan la partida, ni en la web (el mismo sitio) ni en el celular.
   Se elige con <meta name="run-city-variante" content="directo"> (lo pone el armado en juego/directo.html y en el APK de la
   segunda versión) o con ?variante=directo, para probar. Es lógica pura: sin Three.js ni el DOM, salvo la lectura del meta. */
export const VARIANTES = Object.freeze({
  original: Object.freeze({ id: 'original', nombre: 'Run City', clave: 'runcity.v1', mundoInicial: null, apertura: 'bajada', inicio: null, portada: null }),
  directo: Object.freeze({
    id: 'directo', nombre: 'Run City Directo', clave: 'runcity-directo.v1', mundoInicial: 'valle',
    /* la partida nueva: la bici ya es suya (y los pies), el prólogo de la isla ya se vio, el día va por las 5 de la tarde y la
       cámara (la misma y única del juego) empieza en «Justa», el doble de cerca que la maqueta: se ve al repartidor y la calle */
    inicio: Object.freeze({ vehiculo: 'bike', comprados: Object.freeze(['foot', 'bike']), prologoVisto: true, hora: 17.2, perspectiva: 'justa' }),
    portada: Object.freeze({ edicion: 'Edición Directo', antetitulo: 'Medellín desde el primer minuto', lema: '¡Al valle de una, en bici!' })
  })
});

/* la versión de esta página: ?variante= manda (para las pruebas); si no, el meta; si no, la original */
export function detectarVariante(busqueda = globalThis.location?.search || '', doc = globalThis.document) {
  let id = null;
  try { id = new URLSearchParams(busqueda).get('variante'); } catch (e) { id = null; }
  if (!id) id = doc?.querySelector?.('meta[name="run-city-variante"]')?.content || 'original';
  return VARIANTES[id] || VARIANTES.original;
}

/* lo que la versión le pone a una partida nueva (sin guardado). Una partida que ya existe nunca se toca */
export function aplicarInicio(guardado, variante) {
  const i = variante?.inicio;
  if (!i || !guardado) return guardado;
  if (Array.isArray(i.comprados)) for (const v of i.comprados) if (!guardado.comprados.includes(v)) guardado.comprados.push(v);
  if (i.vehiculo && guardado.comprados.includes(i.vehiculo)) guardado.vehiculo = i.vehiculo;
  if (i.prologoVisto) { guardado.prologoVisto = true; guardado.prologo = { ...guardado.prologo, terminado: true }; }
  if (Number.isFinite(i.hora)) guardado.hora = i.hora;
  if (i.perspectiva && guardado.ajustes) guardado.ajustes.perspectiva = i.perspectiva;
  return guardado;
}

/* la portada y el título de la página con el nombre de la versión (solo la segunda los cambia) */
export function vestirPagina(variante, doc = globalThis.document) {
  if (!doc || !variante || variante.id === 'original') return;
  doc.documentElement.dataset.variante = variante.id;
  doc.title = variante.nombre;
  const p = variante.portada; if (!p) return;
  const poner = (sel, txt) => { const el = doc.querySelector(sel); if (el && txt) el.textContent = txt; };
  poner('#portada .edicion > span:first-child', p.edicion);
  poner('#portada .antetitulo', p.antetitulo);
  poner('#portada .lema', p.lema);
  const marca = doc.querySelector('#portada .marca'); if (marca) marca.alt = variante.nombre;
}
