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

/* el mundo redondeado (pedido del autor del 1‑dic, con sus capturas de referencia: «esta perspectiva donde el mundo se ve
   redondeado»): cada vértice baja con el cuadrado de su distancia horizontal a la cámara (0,00022 m por m²: 2 m a 100 m,
   9 m a 200 m y 35 m a 400 m), así la ciudad se curva como un planeta pequeño hacia el horizonte. Se hace en el trozo
   project_vertex de Three.js, que comparten todos los materiales (también los que el juego remienda con onBeforeCompile).
   Solo cambia dónde se dibuja: la física, las sombras (sus mapas y su consulta van sin curvar) y los toques siguen en el mundo
   plano. Se apaga en Ajustes («Mundo redondeado») y vale al volver a abrir el juego (los sombreadores se compilan al arrancar). */
export const MUNDO_CURVO = (() => { try { const ranura = new URLSearchParams(location.search).get('mundo') === 'orbe-ii' ? 'runcity.v1.orbe-ii' : 'runcity.v1'; const a = JSON.parse(localStorage.getItem(ranura) || localStorage.getItem('runcity.v1') || '{}').ajustes || {}; return a.mundoCurvo === false ? 0 : 0.00022; } catch { return 0.00022; } })();   /* la misma ranura del guardado (guardado.js: Orbe II guarda aparte) */
{
  const original = 'mvPosition = modelViewMatrix * mvPosition;';
  if (MUNDO_CURVO > 0 && THREE.ShaderChunk.project_vertex.includes(original)) THREE.ShaderChunk.project_vertex = THREE.ShaderChunk.project_vertex.replace(original,
    '#if !defined( DEPTH_PACKING ) && !defined( DISTANCE )\n\tvec4 rcMundo = modelMatrix * mvPosition; vec2 rcD = rcMundo.xz - cameraPosition.xz;\n\trcMundo.y -= ' + MUNDO_CURVO.toFixed(6) + ' * dot( rcD, rcD ); mvPosition = viewMatrix * rcMundo;\n#else\n\t' + original + '\n#endif');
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
  return {
    Trafico: vial?.muestraVial&&redT?.RedTrafico&&choque?.pasoProtegidoJugador&&capa?.CapaTrafico&&marco5?.MarcoTerritorial?{muestraVial:vial.muestraVial,RedTrafico:redT.RedTrafico,pasoProtegidoJugador:choque.pasoProtegidoJugador,bloqueaJugador:choque.bloqueaJugador,CapaTrafico:capa.CapaTrafico,MarcoTerritorial:marco5.MarcoTerritorial}:null,
    Utileria: fisU?.Utileria && capaU?.CapaUtileria ? { Utileria: fisU.Utileria, CapaUtileria: capaU.CapaUtileria } : null,
    Camara: (camara && camara.CamaraCenitalInteligente) || null,
    /* la cámara única del § 5, con lo que necesita para ponerse en Three.js y chocar con los edificios */
    CamaraSeccion5: camara5 && camara5.Camara && pose5 && pose5.aplicarPose && geo5 && geo5.Obstaculos ? { Camara: camara5.Camara, aplicarPose: pose5.aplicarPose, Obstaculos: geo5.Obstaculos, MarcoTerritorial: marco5?.MarcoTerritorial || null } : null,
    Bucle: (bucle && bucle.Bucle) || BucleProvisional,
    ESCALA: escala && escala.ESCALA,
    pasoArcade: (arcade && arcade.pasoArcade) || null,
    origen: { camara: camara5 && pose5 && geo5 ? 'motor § 5' : camara ? 'motor' : 'provisional', bucle: bucle ? 'motor' : 'provisional', utileria: fisU?.Utileria && capaU?.CapaUtileria ? 'motor' : 'sin utilería', fisica: arcade && arcade.pasoArcade ? 'motor' : 'provisional', commit: version?.commit||null }
  };
}
