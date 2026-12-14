/* Run City · el puente con el motor (Motor City 6, la copia exportada en motor/, que aquí no se edita).
   Es el ÚNICO archivo del juego que importa de motor/. Cuando el Claude central traiga el motor nuevo (nucleo/bucle.js,
   camara/, entrada/, fisica/…), se cambia aquí y el resto del juego no se entera.
   - Three.js: la copia fija del motor (0.170).
   - La cámara: la del motor si existe (CamaraCenitalInteligente de motor/src/camara.js); si no, la provisional del juego.
   - El bucle de paso fijo: el del motor (nucleo/bucle.js) si ya llegó; si no, uno provisional con la misma interfaz. */
import * as THREE from '../../motor/vendor/three.module.min.js';
import { Bucle as BucleProvisional } from './provisional/bucle.js';

export { THREE };
/* el GPS común del motor (mundo/gps.js, motor 5.7.0, F6.0 «lo común sube al motor»): el mismo de Turno Cero. Antes vivía
   aquí, en juego/src/gps-red.js; el del motor da las mismas rutas, punto por punto, y en el valle es unas 30 veces más rápido */
export { RedGPS, progreso, instruccion, rutaRestante, puntosCompactos } from '../../motor/src/mundo/gps.js';
/* el manejo de carreras del motor (5.10.0, N4 del pedido del 13‑dic): calle, pista y óvalo, el mismo que heredará Turno Cero */
export { crearManejo, rebufo, pasoManejo, aplicarDinamica, sacudir, PERFILES as PERFILES_MANEJO, NITRO, COMPUESTOS } from '../../motor/src/fisica/manejo-carrera.js';

/* el mundo redondeado (pedido del autor del 1‑dic, con sus capturas de referencia: «esta perspectiva donde el mundo se ve
   redondeado»): cada vértice baja con el cuadrado de su distancia horizontal a la cámara (0,00022 m por m²: 2 m a 100 m,
   9 m a 200 m y 35 m a 400 m), así la ciudad se curva como un planeta pequeño hacia el horizonte. Se hace en el trozo
   project_vertex de Three.js, que comparten todos los materiales (también los que el juego remienda con onBeforeCompile).
   Solo cambia dónde se dibuja: la física, las sombras (sus mapas y su consulta van sin curvar) y los toques siguen en el mundo
   plano. Se apaga en Ajustes («Mundo redondeado») y vale al volver a abrir el juego (los sombreadores se compilan al arrancar). */
export const MUNDO_CURVO = (() => { try { const q = new URLSearchParams(location.search), ed = (q.get('edicion') || document.querySelector('meta[name="run-city-edicion"]')?.content || '').toLowerCase().trim(), ranura = ed === 'encicla' || ed === 'metro' ? 'runcity.v1.' + ed : q.get('mundo') === 'orbe-ii' ? 'runcity.v1.orbe-ii' : 'runcity.v1'; const a = JSON.parse(localStorage.getItem(ranura) || localStorage.getItem('runcity.v1') || '{}').ajustes || {}; return a.mundoCurvo === false ? 0 : 0.00022; } catch { return 0.00022; } })();   /* la misma ranura del guardado (guardado.js: Orbe II, EnCicla y El Metro guardan aparte; antes las ediciones leían la de Run City) */
/* (13‑dic, A4 · la ciudad desde los cerros) la curva se aplana al subir: RC_CURVA.x va de 0 (la curva entera, como siempre) a 1
   (plano), y lo mueve lejos.js con la altura del jugador sobre el fondo del valle. Desde un cerro, la curva hundiría la ciudad
   kilómetros bajo el horizonte. Es un uniforme compartido por todos los materiales, sin recompilar nada al cambiarlo: Three copia
   los uniformes de ShaderLib para cada material (UniformsUtils.cloneUniforms), y un Vector2 que al copiarse se devuelve a sí mismo
   queda compartido. Se declara en un trozo que solo va en los sombreadores de vértices (morphtarget_pars_vertex); los que no lo
   traen (RC_CURVA_U sin definir) se curvan como siempre. RC_PLANO (abajo) sigue mandando: los Miradores aplanan con él. */
export const RC_CURVA = new THREE.Vector2(0, 0);
RC_CURVA.clone = function () { return this; };
{
  const original = 'mvPosition = modelViewMatrix * mvPosition;';
  if (MUNDO_CURVO > 0 && THREE.ShaderChunk.project_vertex.includes(original)) {
    THREE.ShaderChunk.morphtarget_pars_vertex = 'uniform vec2 rcCurva;\n#define RC_CURVA_U\n' + THREE.ShaderChunk.morphtarget_pars_vertex;
    for (const k in THREE.ShaderLib) if (THREE.ShaderLib[k].uniforms) THREE.ShaderLib[k].uniforms.rcCurva = { value: RC_CURVA };
    THREE.ShaderChunk.project_vertex = THREE.ShaderChunk.project_vertex.replace(original,
      '#if !defined( DEPTH_PACKING ) && !defined( DISTANCE ) && !defined( RC_PLANO )\n\tvec4 rcMundo = modelMatrix * mvPosition; vec2 rcD = rcMundo.xz - cameraPosition.xz;\n#ifdef RC_CURVA_U\n\trcMundo.y -= ' + MUNDO_CURVO.toFixed(6) + ' * ( 1.0 - rcCurva.x ) * dot( rcD, rcD );\n#else\n\trcMundo.y -= ' + MUNDO_CURVO.toFixed(6) + ' * dot( rcD, rcD );\n#endif\n\tmvPosition = viewMatrix * rcMundo;\n#else\n\t' + original + '\n#endif');
  }
}
/* quitar y devolver la curva (6‑dic, las perspectivas de El Metro): desde 450 m de alto, la curva hundiría las montañas lejanas
   kilómetros bajo el horizonte. Se hace con un `define` en cada material (RC_PLANO): Three guarda cada programa con una clave que
   incluye los define, así que el material se compila sin la curva la primera vez y, al volver, usa otra vez su programa de antes,
   sin compilar. Cambiar el trozo del sombreador no bastaría: la clave sería la misma y Three reusaría el programa curvo.
   Devuelve cuántos materiales cambiaron (los nuevos que aparezcan después se marcan llamando otra vez). Sin la curva en
   Ajustes, no hace nada. */
export function planoEn(escena, si) {
  if (!(MUNDO_CURVO > 0) || !escena) return 0;
  let n = 0;
  escena.traverse(o => {
    if (!o.material) return;
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
      const tiene = !!m.defines && 'RC_PLANO' in m.defines; if (tiene === !!si) continue;
      if (si) (m.defines || (m.defines = {})).RC_PLANO = ''; else delete m.defines.RC_PLANO;
      m.needsUpdate = true; n++;
    }
  });
  return n;
}

/* la copia del motor dice qué archivos trae (motor/VERSION.json): solo se importa lo que existe (sin pedir rutas que no están) */
async function versionDelMotor(){try{const r=await fetch(new URL('../../motor/VERSION.json',import.meta.url));if(r.ok)return await r.json();}catch{}return null;}
async function intentar(hay, rutas) {
  for (const r of rutas) {
    if (hay && !hay.has(r.replace('../../motor/', ''))) continue;
    try { return await import(r); } catch (e) { /* esa ruta no carga en esta copia del motor */ }
  }
  return null;
}
/* lo que el motor ya trae (o null): así se sabe qué se usa del motor y qué es provisional */
export async function cargarMotor() {
  const version=await versionDelMotor(),hay=version?new Set(Object.keys(version.archivos||{})):null;
  /* la cámara con la interfaz que usa hoy el juego (CamaraCenitalInteligente, motor/src/camara.js). La del § 5 del Claude A
     (motor/src/camara/camara.js: Camara con ojo, blanco y guinada) tiene otra interfaz: queda a mano para la migración y
     no se mezcla (con ella el juego quedaba con la cámara quieta y cargaba menos sectores) */
  const camara = await intentar(hay, ['../../motor/src/camara.js']);
  const camara5 = await intentar(hay, ['../../motor/src/camara/camara.js']);
  const pose5 = camara5 && await intentar(hay, ['../../motor/src/camara/three.js']), geo5 = camara5 && await intentar(hay, ['../../motor/src/camara/geometria.js']);
  const marco5 = camara5 && await intentar(hay, ['../../motor/src/mundo/marco-territorial.js']);
  const bucle = await intentar(hay, ['../../motor/src/nucleo/bucle.js']);
  const escala = await intentar(hay, ['../../motor/src/nucleo/escala.js', '../../motor/src/escala.js']);
  /* el movimiento arcade del § 12 (fisica/arcade.js): misma firma y mismas fórmulas que el provisional del juego */
  const arcade = await intentar(hay, ['../../motor/src/fisica/arcade.js']);
  const [vial,redT,choque,capa]=await Promise.all([intentar(hay,['../../motor/src/fisica/trafico.js']),intentar(hay,['../../motor/src/fisica/red-trafico.js']),intentar(hay,['../../motor/src/fisica/choques-trafico.js']),intentar(hay,['../../motor/src/render/trafico.js'])]);
  /* la utilería liviana de PAKO 2 (A‑P5, motor 5.6.0): la física de los conos, cajas y materas y su dibujo por instancias */
  const [fisU, capaU] = await Promise.all([intentar(hay, ['../../motor/src/fisica/utileria.js']), intentar(hay, ['../../motor/src/render/utileria.js'])]);
  /* la red de seguridad del suelo (motor 5.9.0, § 3.1 del pedido del 7‑dic): el muro de pendiente y el último punto seguro de la vía */
  const seg = await intentar(hay, ['../../motor/src/fisica/seguridad.js']);
  return {
    Trafico: vial?.muestraVial&&redT?.RedTrafico&&choque?.pasoProtegidoJugador&&capa?.CapaTrafico&&marco5?.MarcoTerritorial?{muestraVial:vial.muestraVial,RedTrafico:redT.RedTrafico,pasoProtegidoJugador:choque.pasoProtegidoJugador,bloqueaJugador:choque.bloqueaJugador,CapaTrafico:capa.CapaTrafico,MarcoTerritorial:marco5.MarcoTerritorial}:null,
    Utileria: fisU?.Utileria && capaU?.CapaUtileria ? { Utileria: fisU.Utileria, CapaUtileria: capaU.CapaUtileria } : null,
    Camara: (camara && camara.CamaraCenitalInteligente) || null,
    /* la cámara única del § 5, con lo que necesita para ponerse en Three.js y chocar con los edificios */
    CamaraSeccion5: camara5 && camara5.Camara && pose5 && pose5.aplicarPose && geo5 && geo5.Obstaculos ? { Camara: camara5.Camara, aplicarPose: pose5.aplicarPose, Obstaculos: geo5.Obstaculos, MarcoTerritorial: marco5?.MarcoTerritorial || null } : null,
    Bucle: (bucle && bucle.Bucle) || BucleProvisional,
    ESCALA: escala && escala.ESCALA,
    pasoArcade: (arcade && arcade.pasoArcade) || null,
    /* el choque que desliza (A‑P3, motor 5.8.0): sin él, el jugador choca como antes */
    choquePared: (arcade && arcade.choquePared) || null,
    seguridadSuelo: seg?.muroDePendiente && seg?.PuntoSeguro ? { muroDePendiente: seg.muroDePendiente, pendienteMaxima: seg.pendienteMaxima, PuntoSeguro: seg.PuntoSeguro } : null,
    origen: { camara: camara5 && pose5 && geo5 ? 'motor § 5' : camara ? 'motor' : 'provisional', bucle: bucle ? 'motor' : 'provisional', utileria: fisU?.Utileria && capaU?.CapaUtileria ? 'motor' : 'sin utilería', fisica: arcade && arcade.pasoArcade ? 'motor' : 'provisional', choque: arcade && arcade.choquePared ? 'motor' : 'el de antes', suelo: seg?.muroDePendiente ? 'motor' : 'sin red', commit: version?.commit||null }
  };
}
