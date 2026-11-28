/* Run City · el puente con el motor (Motor City 6, la copia exportada en motor/, que aquí no se edita).
   Es el ÚNICO archivo del juego que importa de motor/. Cuando el Claude central traiga el motor nuevo (nucleo/bucle.js,
   camara/, entrada/, fisica/…), se cambia aquí y el resto del juego no se entera.
   - Three.js: la copia fija del motor (0.170).
   - La cámara: la del motor si existe (CamaraCenitalInteligente de motor/src/camara.js); si no, la provisional del juego.
   - El bucle de paso fijo: el del motor (nucleo/bucle.js) si ya llegó; si no, uno provisional con la misma interfaz. */
import * as THREE from '../../motor/vendor/three.module.min.js';
import { Bucle as BucleProvisional } from './provisional/bucle.js';

export { THREE };

/* la copia del motor dice qué archivos trae (motor/VERSION.json): solo se importa lo que existe (sin pedir rutas que no están) */
async function archivosDelMotor() {
  try { const r = await fetch(new URL('../../motor/VERSION.json', import.meta.url)); if (r.ok) return new Set(Object.keys((await r.json()).archivos || {})); } catch (e) { /* sin VERSION.json: se intentan las rutas conocidas */ }
  return null;
}
async function intentar(hay, rutas) {
  for (const r of rutas) {
    if (hay && !hay.has(r.replace('../../motor/', ''))) continue;
    try { return await import(r); } catch (e) { /* esa ruta no carga en esta copia del motor */ }
  }
  return null;
}
/* lo que el motor ya trae (o null): así se sabe qué se usa del motor y qué es provisional */
export async function cargarMotor() {
  const hay = await archivosDelMotor();
  const camara = await intentar(hay, ['../../motor/src/camara/camara.js', '../../motor/src/camara.js']);
  const bucle = await intentar(hay, ['../../motor/src/nucleo/bucle.js']);
  const escala = await intentar(hay, ['../../motor/src/nucleo/escala.js', '../../motor/src/escala.js']);
  return {
    Camara: camara && (camara.CamaraCenitalInteligente || camara.Camara || null),
    Bucle: (bucle && bucle.Bucle) || BucleProvisional,
    ESCALA: escala && escala.ESCALA,
    origen: { camara: camara ? 'motor' : 'provisional', bucle: bucle ? 'motor' : 'provisional', commit: null }
  };
}
