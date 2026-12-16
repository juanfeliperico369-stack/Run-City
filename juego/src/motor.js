import * as THREE from '../../motor/vendor/three.module.min.js';
import { Bucle as BucleProvisional } from './provisional/bucle.js';
export { THREE };
export { RedGPS, progreso, instruccion, rutaRestante, puntosCompactos } from '../../motor/src/mundo/gps.js';
export { crearManejo, rebufo, pasoManejo, aplicarDinamica, sacudir, PERFILES as PERFILES_MANEJO, NITRO, COMPUESTOS } from '../../motor/src/fisica/manejo-carrera.js';
export const MUNDO_CURVO = (() => { try { const q = new URLSearchParams(location.search), ed = (q.get('edicion') || document.querySelector('meta[name="run-city-edicion"]')?.content || '').toLowerCase().trim(), ranura = ed === 'encicla' || ed === 'metro' ? 'runcity.v1.' + ed : q.get('mundo') === 'orbe-ii' ? 'runcity.v1.orbe-ii' : 'runcity.v1'; const a = JSON.parse(localStorage.getItem(ranura) || localStorage.getItem('runcity.v1') || '{}').ajustes || {}; return a.mundoCurvo === false ? 0 : 0.00022; } catch { return 0.00022; } })();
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
async function versionDelMotor(){try{const r=await fetch(new URL('../../motor/VERSION.json',import.meta.url));if(r.ok)return await r.json();}catch{}return null;}
async function intentar(hay, rutas) {
for (const r of rutas) {
if (hay && !hay.has(r.replace('../../motor/', ''))) continue;
try { return await import(r); } catch (e) { }
}
return null;
}
export async function cargarMotor() {
const version=await versionDelMotor(),hay=version?new Set(Object.keys(version.archivos||{})):null;
const camara = await intentar(hay, ['../../motor/src/camara.js']);
const camara5 = await intentar(hay, ['../../motor/src/camara/camara.js']);
const pose5 = camara5 && await intentar(hay, ['../../motor/src/camara/three.js']), geo5 = camara5 && await intentar(hay, ['../../motor/src/camara/geometria.js']);
const marco5 = camara5 && await intentar(hay, ['../../motor/src/mundo/marco-territorial.js']);
const bucle = await intentar(hay, ['../../motor/src/nucleo/bucle.js']);
const escala = await intentar(hay, ['../../motor/src/nucleo/escala.js', '../../motor/src/escala.js']);
const arcade = await intentar(hay, ['../../motor/src/fisica/arcade.js']);
const [vial,redT,choque,capa]=await Promise.all([intentar(hay,['../../motor/src/fisica/trafico.js']),intentar(hay,['../../motor/src/fisica/red-trafico.js']),intentar(hay,['../../motor/src/fisica/choques-trafico.js']),intentar(hay,['../../motor/src/render/trafico.js'])]);
const [fisU, capaU] = await Promise.all([intentar(hay, ['../../motor/src/fisica/utileria.js']), intentar(hay, ['../../motor/src/render/utileria.js'])]);
const seg = await intentar(hay, ['../../motor/src/fisica/seguridad.js']);
return {
Trafico: vial?.muestraVial&&redT?.RedTrafico&&choque?.pasoProtegidoJugador&&capa?.CapaTrafico&&marco5?.MarcoTerritorial?{muestraVial:vial.muestraVial,RedTrafico:redT.RedTrafico,pasoProtegidoJugador:choque.pasoProtegidoJugador,bloqueaJugador:choque.bloqueaJugador,CapaTrafico:capa.CapaTrafico,MarcoTerritorial:marco5.MarcoTerritorial}:null,
Utileria: fisU?.Utileria && capaU?.CapaUtileria ? { Utileria: fisU.Utileria, CapaUtileria: capaU.CapaUtileria } : null,
Camara: (camara && camara.CamaraCenitalInteligente) || null,
CamaraSeccion5: camara5 && camara5.Camara && pose5 && pose5.aplicarPose && geo5 && geo5.Obstaculos ? { Camara: camara5.Camara, aplicarPose: pose5.aplicarPose, Obstaculos: geo5.Obstaculos, MarcoTerritorial: marco5?.MarcoTerritorial || null } : null,
Bucle: (bucle && bucle.Bucle) || BucleProvisional,
ESCALA: escala && escala.ESCALA,
pasoArcade: (arcade && arcade.pasoArcade) || null,
choquePared: (arcade && arcade.choquePared) || null,
seguridadSuelo: seg?.muroDePendiente && seg?.PuntoSeguro ? { muroDePendiente: seg.muroDePendiente, pendienteMaxima: seg.pendienteMaxima, PuntoSeguro: seg.PuntoSeguro } : null,
origen: { camara: camara5 && pose5 && geo5 ? 'motor § 5' : camara ? 'motor' : 'provisional', bucle: bucle ? 'motor' : 'provisional', utileria: fisU?.Utileria && capaU?.CapaUtileria ? 'motor' : 'sin utilería', fisica: arcade && arcade.pasoArcade ? 'motor' : 'provisional', choque: arcade && arcade.choquePared ? 'motor' : 'el de antes', suelo: seg?.muroDePendiente ? 'motor' : 'sin red', commit: version?.commit||null }
};
}
