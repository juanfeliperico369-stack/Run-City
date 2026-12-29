import { tipologia } from './procedural.js';
import { THREE } from './motor.js';
import { NUBES, GLSL_NUBES } from './cielo.js';
import { Malla, DETALLE, CIELO, materialPlano, unir, transformada, rgb } from '../../comun/modelos/malla.js';
import { distSeg, alturasTramo, enS, largo, desplazada, rejillaCalzadas, enOtraCalzada, calzadaParalela, hayOtraCalzada, sobreOtraVia, corridas, salidaDe, tablero, ladoGemela, tendida, recortesCruce, bandasCruce, piezasCruce } from './calzadas.js';
import { CIUDAD } from '../../comun/modelos/ciudad.js';
import { HITOS } from '../../comun/modelos/hitos.js';
import { texturaFachadas, texturaSuelo } from './texturas.js';
import { armarEdificio } from '../../comun/modelos/arquitectura.js';
import { indexarSectores } from './indice-sectores.js';
import { decodificar, normalizarIndice } from '../../comun/sector-formato.js';
import { RegistroSectorial, dependenciasDirectas, nodosDisponibles } from './registro-sectorial.js';
import { bordesDeVia, rejillaPisable, enOtraPisable } from './bordes.js';
import { referenciaCruce, ejeDe } from './trafico-principal.js';
const Zs = z => -z;
const MEDELLIN = {
centro: ['#b4573a', '#c2673f', '#a64b31', '#e8dfcf', '#d6cbb6', '#a5a29b', '#cfc6b4', '#b9694a', '#e2d2b4', '#9f4a30'],
ladrillo: ['#a84f32', '#b55a38', '#9c4a2f', '#c0653f', '#8f452c', '#b45f3c', '#d8c9b2', '#a9a49a', '#ad5535', '#c46c45'],
torres: ['#a3543a', '#b2603f', '#94492f', '#c27049', '#e6ded0', '#9d5637', '#ab5a3b'],
concreto: ['#c9c6bd', '#b3b0a8', '#d9d4c8', '#a64b31', '#bdb6a8', '#e4e0d6'],
bodega: ['#cfcac0', '#b9b4aa', '#a8a49b', '#d6d0c4']
};
const AZOTEAS = ['#8f8b84', '#9a958c', '#7f7b75', '#a39e94', '#86817a'];
const FAMILIA_MED = { comercio_candelaria: 'centro', patrimonial_prado: 'centro', civico_concreto: 'concreto', ladrillo_ladera: 'ladrillo', ribera_rio: 'ladrillo', campus_verde: 'ladrillo', montana_palmas: 'ladrillo', ladera_poblado: 'torres' };
const BARRIOS_VERDES = new Set(['El Poblado', 'Altos del Poblado', 'Castropol', 'El Tesoro', 'Lalinde', 'Las Lomas No.1', 'Las Lomas No.2', 'Los Naranjos', 'San Lucas', 'Villa Carlota', 'Manila', 'Astorga', 'La Florida', 'Patio Bonito', 'Los Balsos No.1', 'Los Balsos No.2', 'Santa María de Los Ángeles', 'Cerro Nutibara', 'Universidad Nacional', 'Las Palmas']);
const PAVIMENTO = [0.66, 0.63, 0.59];
const VIA_ALTO = 8.2, VIA_ANCHO = 9, VIA_GRUESO = 1.4, VIA_PILA = 32;
function prepararRieles(R) {
const lineas = [];
for (const [id, tramos] of Object.entries(R.lineas || {})) for (const pts of tramos) {
if (pts.length < 2) continue;
const nor = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1; return [-dz / L, dx / L]; });
const pilas = []; let acum = 0, sig = VIA_PILA / 2;
for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); while (sig <= acum + L) { const t = (sig - acum) / L; pilas.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, Math.atan2(b[0] - a[0], b[1] - a[1])]); sig += VIA_PILA; } acum += L; }
lineas.push({ id, elevada: (R.elevadas || ['A', 'B']).includes(id), pts, nor, pilas });
}
return lineas;
}
function recorteCuadro(a, b, x0, z0, x1, z1) {
let t0 = 0, t1 = 1; const dx = b[0] - a[0], dz = b[1] - a[1];
for (const [p, q] of [[-dx, a[0] - x0], [dx, x1 - a[0]], [-dz, a[1] - z0], [dz, z1 - a[1]]]) {
if (p === 0) { if (q < 0) return null; continue; }
const r = q / p; if (p < 0) { if (r > t1) return null; if (r > t0) t0 = r; } else { if (r < t0) return null; if (r < t1) t1 = r; }
}
return t1 - t0 > 1e-6 ? [t0, t1] : null;
}
export function dentroXZ(x, z, pol) { let r = false; for (let i = 0, j = pol.length - 1; i < pol.length; j = i++) { const a = pol[i], b = pol[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) r = !r; } return r; }
export function techoPisable(o) { const H = o.altura_m, uso = o.uso || 'edificio', hp = o.huella, area = Math.abs(hp.reduce((s, p, i) => { const q = hp[(i + 1) % hp.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2, casa = (uso === 'casa' || (uso !== 'bodega' && H < 6.5)) && area <= 350; return o.base_m + H - (casa ? 0 : uso === 'bodega' ? 0.55 : 0.9); }
export function dentro(p, pol) { let r = false; for (let i = 0, j = pol.length - 1; i < pol.length; j = i++) { const a = pol[i], b = pol[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) r = !r; } return r; }
export { distSeg };
const mezclar = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
function azar(semilla) { let a = semilla >>> 0 || 1; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const CORTE = { uCam: { value: new THREE.Vector3() }, uJug: { value: new THREE.Vector3() }, uRad: { value: 4.5 }, uActivo: { value: 1 }, uFantasma: { value: 0.16 } };
export const NOCHE = { uNoche: { value: 0 } };
export const FACHADA = { uFachada: { value: null }, uVentana: { value: 0 }, ...CIELO };
const GLSL_FACHADA = `float rcAltoF = 0.0;
varying vec2 vLiso; varying float vTapa; varying vec2 vUvF; uniform float uNoche; uniform float uVentana; uniform vec3 uCieloA; uniform vec3 uCieloH; uniform sampler2DArray uFachada;
float hF(vec2 c){ vec3 p = fract(vec3(c.xyx) * 0.1031); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }`;
const GLSL_FACHADA_COLOR = `#include <color_fragment>
	float fTex = step(vLiso.x, 0.5), fLej, fH1, fH2, fCort, fEsp; vec4 fA;
	{ vec2 q = vUvF * 4.0, dq = fwidth(q), c = floor(q);
	  fA = texture(uFachada, vec3(vUvF, max(0.0, floor(0.5 - vLiso.x)))); fA.a *= fTex;
	  fLej = smoothstep(0.35, 1.1, max(dq.x, dq.y)); fH1 = hF(c); fH2 = hF(c + 57.0);
	  fEsp = fA.a * fA.g;   // el vidrio espejo de las oficinas, del color de su fachada y sin cortinas
	  fCort = mix(step(0.6, fH2) * (0.35 + 0.45 * fH1) * smoothstep(0.0, 0.04, fract(q.y) - 0.75 * fract(fH1 * 7.0)), 0.13, fLej) * (1.0 - 0.9 * fEsp);
	  vec3 propio = mix(vec3(0.9, 0.885, 0.84), vec3(0.4, 0.22, 0.12), fA.b);
	  vec3 muro = fA.r * 1.275 * mix(propio, diffuseColor.rgb, fA.g);
	  vec3 vidrio = mix(mix(vec3(0.05, 0.08, 0.1), diffuseColor.rgb * 0.55, fEsp), vec3(0.6, 0.56, 0.48), fCort) * fA.r * 2.0;
	  diffuseColor.rgb = mix(diffuseColor.rgb, mix(muro, vidrio, fA.a), fTex);
	  rcAltoF = (fA.r * 0.05 - fA.a * 0.06) * fTex * (1.0 - fLej); }`;
const GLSL_FACHADA_LUZ = `	totalEmissiveRadiance += vLiso.y * uNoche * vec3( 0.86, 0.6, 0.34 );
	if (fA.a > 0.01) {
	  vec3 fV = normalize(vViewPosition), fR = reflect(-fV, normal); float fY = inverseTransformDirection(fR, viewMatrix).y + (fH1 - 0.5) * 0.08 * (1.0 - fLej);
	  vec3 cielo = mix(uCieloH, uCieloA, smoothstep(0.0, 0.6, fY)); cielo *= mix(vec3(0.42, 0.46, 0.46), vec3(1.0), smoothstep(-0.14, 0.1, fY));
	  float fFr = 0.2 + 0.22 * fEsp + 0.6 * pow(1.0 - max(dot(normal, fV), 0.0), 3.0);
	  vec3 luz = cielo * fFr * (1.0 - 0.5 * fCort) * min(1.0, fA.r * 2.0);
#if NUM_DIR_LIGHTS > 0
	  luz += directionalLights[0].color * 0.22 * pow(max(dot(fR, directionalLights[0].direction), 0.0), 90.0);
#endif
	  luz += mix(step(mix(0.44, 0.58, fEsp), fH1), mix(0.56, 0.42, fEsp), fLej) * uVentana * mix(0.75 + 0.55 * fract(fH2 * 9.0), 0.4 + 0.8 * fract(fH2 * 9.0), fEsp) * (0.4 + fA.r) * mix(vec3(1.0, 0.72, 0.38), vec3(0.78, 0.88, 1.0), step(0.86, fH2) * (1.0 - fLej));
	  totalEmissiveRadiance += luz * fA.a;
	}`;
const GLSL_CAUSTICA = `uniform float uDetalle;\nfloat tela(vec2 q, float t){ q += 0.7 * vec2(sin(q.y * 1.3 + t), cos(q.x * 1.1 - t * 0.8)); float n = sin(q.x + 0.6 * sin(q.y * 1.7 - t)) + cos(q.y * 1.2 + 0.6 * sin(q.x * 1.4 + t)); return pow(1.0 - min(abs(n) * 0.75, 1.0), 4.0); }
float caustica(vec2 p, float t){ return min(tela(p, t) + 0.8 * tela(mat2(0.62, 0.78, -0.78, 0.62) * p * 1.37 + 4.1, -t * 0.8), 1.4); }\n`;
export const AGUA = { uTiempo: { value: 0 }, uEspejo: { value: null }, uEspejoM: { value: new THREE.Matrix4() }, uEspejoK: { value: 0 } };
const SIN_ESPEJO = { value: 0 };
function materialAgua(opciones, espejo = false) {
const m = new THREE.MeshPhongMaterial({ shininess: 80, specular: new THREE.Color('#bfe3ff'), ...opciones });
m.onBeforeCompile = sh => {
sh.uniforms.uTiempo = AGUA.uTiempo; sh.uniforms.uCieloA = FACHADA.uCieloA; sh.uniforms.uCieloH = FACHADA.uCieloH; sh.uniforms.uDetalle = DETALLE.uDetalle; Object.assign(sh.uniforms, NUBES, { uEspejo: AGUA.uEspejo, uEspejoM: AGUA.uEspejoM, uEspejoK: espejo ? AGUA.uEspejoK : SIN_ESPEJO });
sh.vertexShader = 'varying vec3 vAguaMundo;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n\tvAguaMundo = (modelMatrix * vec4(transformed, 1.0)).xyz;');
sh.fragmentShader = GLSL_CAUSTICA + GLSL_NUBES + 'uniform sampler2D uEspejo;\nuniform mat4 uEspejoM;\nuniform float uEspejoK;\nuniform float uTiempo;\nuniform vec3 uCieloA;\nuniform vec3 uCieloH;\nvarying vec3 vAguaMundo;\n' + sh.fragmentShader
.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
	{ vec2 p = vAguaMundo.xz; float t = uTiempo; vec2 g = vec2(0.0);
	  g += vec2(0.8, 0.6) * cos(dot(p, vec2(0.8, 0.6)) * 0.32 + t * 1.2) * 0.22;
	  g += vec2(-0.5, 0.86) * cos(dot(p, vec2(-0.5, 0.86)) * 0.71 + t * 1.8) * 0.13;
	  g += vec2(0.2, -0.98) * cos(dot(p, vec2(0.2, -0.98)) * 1.6 + t * 2.6) * 0.07;
	  normal = normalize(normal + (viewMatrix * vec4(g.x, 0.0, g.y, 0.0)).xyz); }`)
.replace('#include <color_fragment>', `#include <color_fragment>
	diffuseColor.rgb *= 0.9 + 0.14 * sin(vAguaMundo.x * 0.045 + uTiempo * 0.5) * sin(vAguaMundo.z * 0.038 - uTiempo * 0.4);`)
.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
	{ vec3 aV = normalize(vViewPosition), aN = normalize(mix((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz, normal, 0.3));   /* la ola se ve en el reflejo, pero calmada: entera lo partía en franjas */
	  float aF = 0.02 + 0.5 * pow(1.0 - max(dot(aN, aV), 0.0), 5.0), aY = inverseTransformDirection(reflect(-aV, aN), viewMatrix).y;
	  float aD = distance(vAguaMundo, cameraPosition);
	  if (uDetalle > 0.5) reflectedLight.directDiffuse *= 1.0 + 0.6 * caustica(vAguaMundo.xz * 1.1, uTiempo * 0.8) * (1.0 - smoothstep(35.0, 130.0, aD));
	  vec3 aR = inverseTransformDirection(reflect(-aV, aN), viewMatrix), cieloA = mix(uCieloH, uCieloA, 0.35 + 0.65 * smoothstep(0.0, 0.35, aY));
	  /* 29‑dic · las mismas nubes del cielo, en el agua */
	  if (uDetalle > 0.5) { float nu = smoothstep(uNube.z, uNube.z + 0.2, cubreNube(aR.xz / (max(aR.y, 0.0) + 0.085) * 0.08)); cieloA = mix(cieloA, uCieloH * 1.25 + 0.04, nu * 0.75); aF = max(aF, 0.09 + 0.12 * nu); }
	  reflectedLight.indirectDiffuse = mix(reflectedLight.indirectDiffuse, cieloA, aF);
	  if (uEspejoK > 0.01) { vec4 eP = uEspejoM * vec4(vAguaMundo, 1.0); vec3 olaM = inverseTransformDirection(normal, viewMatrix); vec2 eU = eP.xy / eP.w + olaM.xz * vec2(0.035, 0.05);
	    vec2 eB = smoothstep(vec2(0.0), vec2(0.05), eU) * smoothstep(vec2(0.0), vec2(0.05), 1.0 - eU); vec3 eC = min(texture2D(uEspejo, eU).rgb, vec3(3.0));
	    float eF = (0.2 + 0.6 * pow(1.0 - max(dot(aN, aV), 0.0), 3.0)) * uEspejoK * eB.x * eB.y; reflectedLight.directDiffuse *= 1.0 - eF; reflectedLight.indirectDiffuse = mix(reflectedLight.indirectDiffuse, eC, eF); } }`);
};
m.customProgramCacheKey = () => 'agua-olas' + (opciones.vertexColors ? '-vc' : '');
return m;
}
const GLSL_CORTE = `uniform vec3 uCam; uniform vec3 uJug; uniform float uRad; uniform float uActivo; uniform float uFantasma; varying vec3 vMundo;
float corte(){ vec3 ab=uJug-uCam; float L2=max(dot(ab,ab),1e-3); float t=clamp(dot(vMundo-uCam,ab)/L2,0.0,1.0); float d=length(vMundo-(uCam+ab*t)); float r=mix(1.2,uRad,t); return uActivo*(1.0-smoothstep(r*0.75,r,d))*step(t,0.96)*step(0.03,t)*step(uJug.y+0.3,vMundo.y+2.5); }`;
function conCorte(mat, fantasma, liso = false, descarte = true) {
const previo = mat.onBeforeCompile, clavePrevia = mat.customProgramCacheKey === THREE.Material.prototype.customProgramCacheKey ? '' : mat.customProgramCacheKey() + '|';
mat.onBeforeCompile = (sh, rr) => {
previo.call(mat, sh, rr);
Object.assign(sh.uniforms, CORTE, NOCHE);
if (liso) {
Object.assign(sh.uniforms, FACHADA, DETALLE);
sh.vertexShader = 'attribute vec2 aLiso;\nattribute float aTapa;\nvarying vec2 vLiso;\nvarying float vTapa;\nvarying vec2 vUvF;\n' + sh.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n\tvLiso = aLiso; vTapa = aTapa; vUvF = uv;');
sh.fragmentShader = GLSL_RELIEVE + GLSL_FACHADA + '\n' + sh.fragmentShader.replace('#include <color_fragment>', GLSL_FACHADA_COLOR).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n\tif (uDetalle > 0.5 && vLiso.x < 0.5) normal = normalize(mix(rcRelieve(normal, -vViewPosition, rcAltoF), normal, fA.a));').replace('#include <emissivemap_fragment>', GLSL_FACHADA_LUZ);
}
sh.vertexShader = 'varying vec3 vMundo;\n' + sh.vertexShader.replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n#ifdef USE_INSTANCING\n\tvMundo = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;\n#else\n\tvMundo = (modelMatrix * vec4(transformed, 1.0)).xyz;\n#endif');
if (!sh.vertexShader.includes('vMundo = (')) sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n#ifdef USE_INSTANCING\n\tvMundo = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;\n#else\n\tvMundo = (modelMatrix * vec4(transformed, 1.0)).xyz;\n#endif');
const oculto = liso ? '(vTapa > 0.75 || (vTapa < 0.25 && corte() > 0.5))' : '(corte() > 0.5)';
if (fantasma || descarte) sh.fragmentShader = GLSL_CORTE + '\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n\tif (' + (fantasma ? '!' : '') + oculto + ') discard;');
if (fantasma) sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', '#include <opaque_fragment>\n\tgl_FragColor.a = ' + (liso ? 'vTapa > 0.75 ? uFantasma * smoothstep(2.5, 9.0, distance(vMundo, uCam)) : 0.28' : '0.28') + ';');
};
mat.customProgramCacheKey = () => clavePrevia + (fantasma ? 'corte-fantasma' : descarte ? 'corte' : 'lejos') + (liso ? '-fachadas' : '');
return mat;
}
const GLSL_RELIEVE = `uniform float uDetalle;\nvec3 rcRelieve(vec3 n, vec3 v, float h){ vec3 px = dFdx(v), py = dFdy(v), r1 = cross(py, n), r2 = cross(n, px); float d = dot(px, r1); return normalize(abs(d) * n - sign(d) * (dFdx(h) * r1 + dFdy(h) * r2)); }\n`;
export const MOJADO = { uMojado: { value: 0 } };
const GLSL_BRILLO = `#include <lights_fragment_end>
#if NUM_DIR_LIGHTS > 0
	if (uDetalle > 0.5) { vec3 bV = normalize(vViewPosition); float bs = pow(max(dot(reflect(-bV, normal), directionalLights[0].direction), 0.0), mix(7.0, 70.0, rcLiso));
	  reflectedLight.directDiffuse += (reflectedLight.directDiffuse * 1.6 + 0.02 * directionalLights[0].color) * bs * rcLiso;
#ifdef USE_FOG
	  reflectedLight.indirectDiffuse += fogColor * rcMoja * (0.06 + 0.7 * pow(1.0 - max(dot(normal, bV), 0.0), 3.0));
#endif
	}
#endif`;
function materialVia(tex, fija = 0) {
const m = new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
m.onBeforeCompile = sh => {
sh.uniforms.uGrano = { value: tex }; sh.uniforms.uMojado = MOJADO.uMojado; sh.uniforms.uDetalle = DETALLE.uDetalle;
sh.vertexShader = (fija ? '' : 'attribute float aClase;\n') + 'varying float vClase;\nvarying vec3 vViaM;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n\tvClase = ' + (fija ? fija.toFixed(1) : 'aClase') + '; vViaM = (modelMatrix * vec4(transformed, 1.0)).xyz;');
sh.fragmentShader = GLSL_RELIEVE + 'float rcAlto, rcLiso, rcMoja;\nuniform float uMojado;\nuniform sampler2D uGrano;\nvarying float vClase;\nvarying vec3 vViaM;\nfloat hashVia(vec2 c){ return fract(sin(dot(c, vec2(127.1, 311.7))) * 43758.5453); }\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
	{ float k = floor(vClase + 0.5); vec2 p = vViaM.xz;
	  float det = 1.0 - smoothstep(60.0, 200.0, distance(vViaM, cameraPosition));
	  float g0 = texture2D(uGrano, p / 0.8 + vec2(0.31, 0.17)).g, g1 = texture2D(uGrano, p / 9.0 + vec2(0.71, 0.43)).g;
	  float f = 1.0, alto = g0 * 0.5; rcLiso = 0.12;   /* alto: el relieve, sin los saltos del grano al azar, que con lluvia chispeaban */
	  if (k > 0.5 && k < 1.5) {
	    /* el grano del agregado, fino; las manchas, suaves y grandes (aceite, sello de grietas), sin celdas que se noten */
	    float g2 = texture2D(uGrano, p / 31.0 + vec2(0.17, 0.83)).g;
	    float arido = hashVia(floor(p * 14.0));
	    f = mix(0.95, 1.05, arido) * mix(0.9, 1.08, g1) * mix(0.96, 1.04, g0) * mix(0.9, 1.06, smoothstep(0.3, 0.7, g2));
	    rcLiso = 0.1 + 0.4 * (1.0 - smoothstep(0.34, 0.6, g2)) + 0.12 * g1;   /* el sello y el aceite brillan más que el asfalto nuevo */
	  } else if (k > 1.5 && k < 2.5) {
	    vec2 q = p / 0.4, fq = fract(q); float jun = min(min(fq.x, 1.0 - fq.x), min(fq.y, 1.0 - fq.y));
	    alto = smoothstep(0.02, 0.09, jun) * 0.6 + g0 * 0.2;
	    f = mix(0.74, 1.0, smoothstep(0.02, 0.07, jun)) * mix(0.93, 1.06, hashVia(floor(q))) * mix(0.94, 1.05, g1);
	  } else if (k > 2.5 && k < 3.5) {
	    f = mix(0.74, 1.0, smoothstep(0.3, 0.62, g1 * 0.7 + hashVia(floor(p * 9.0)) * 0.3));
	  } else if (k > 3.5) {
	    f = mix(0.92, 1.07, hashVia(floor(p * 10.0))) * mix(0.93, 1.06, g1);
	  }
	  /* mojada se oscurece y se pule, y en lo bajo queda el charco */
	  float charco = smoothstep(0.52, 0.66, 1.0 - texture2D(uGrano, p / 13.0 + vec2(0.27, 0.9)).g);
	  rcMoja = uMojado * mix(0.35, 1.0, charco); rcLiso = mix(rcLiso, mix(0.55, 0.95, charco), uMojado); rcAlto = alto * 0.014 * det * (1.0 - 0.9 * rcMoja * charco);
	  diffuseColor.rgb *= mix(1.0, f, det) * (1.0 - 0.32 * uMojado); }`).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n\tif (uDetalle > 0.5) normal = rcRelieve(normal, -vViewPosition, rcAlto);').replace('#include <lights_fragment_end>', GLSL_BRILLO);
};
m.customProgramCacheKey = () => 'via-superficie' + fija;
return m;
}
function materialSuelo(tex) {
const m = new THREE.MeshLambertMaterial({ vertexColors: true });
m.onBeforeCompile = sh => {
sh.uniforms.uSuelo = { value: tex }; sh.uniforms.uTiempoAgua = AGUA.uTiempo; sh.uniforms.uDetalle = DETALLE.uDetalle;
sh.vertexShader = 'varying vec3 vSueloM;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n\tvSueloM = (modelMatrix * vec4(transformed, 1.0)).xyz;');
sh.fragmentShader = GLSL_RELIEVE + 'float rcAlto;\nuniform sampler2D uSuelo;\nuniform float uTiempoAgua;\nvarying vec3 vSueloM;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
	vec4 d0 = texture2D(uSuelo, vSueloM.xz / 1.1 + vec2(0.13, 0.71));
	vec4 d1 = texture2D(uSuelo, vSueloM.xz / 3.1);
	vec4 d2 = texture2D(uSuelo, vSueloM.xz / 27.0 + vec2(0.37, 0.61));
	float verde = clamp((vColor.g - max(vColor.r, vColor.b)) * 6.0, 0.0, 1.0);
	float pasto = mix(0.72, 1.22, d1.r * 0.55 + d0.r * 0.45) * mix(0.85, 1.13, d2.g);
	float grano = mix(0.9, 1.08, d1.g) * mix(0.93, 1.06, d2.g);
	diffuseColor.rgb *= mix(grano, pasto, verde);
	float flor = step(0.6, d1.a) * verde;
	vec3 colFlor = d1.b < 0.34 ? vec3(1.0, 0.86, 0.32) : d1.b < 0.67 ? vec3(0.97, 0.96, 0.93) : vec3(0.86, 0.6, 0.95);
	diffuseColor.rgb = mix(diffuseColor.rgb, colFlor, flor * 0.8);
	/* la espuma de la orilla (pedido del autor del 30‑nov): la arena mojada junto al mar, a franjas que suben y bajan con las olas */
	float orilla = 1.0 - smoothstep(0.05, 0.55, abs(vSueloM.y + 0.05));
	float bandas = 0.5 + 0.5 * sin(vSueloM.y * 18.0 - uTiempoAgua * 2.2 + d2.r * 6.0);
	diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.97, 0.98, 1.0), orilla * (0.3 + 0.45 * bandas));
	rcAlto = mix(d1.g * 0.03, d1.r * 0.05 + d0.r * 0.02, verde) * (1.0 - smoothstep(40.0, 130.0, distance(vSueloM, cameraPosition)));`).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n\tif (uDetalle > 0.5) normal = rcRelieve(normal, -vViewPosition, rcAlto);');
};
m.customProgramCacheKey = () => 'suelo-detalle';
return m;
}
function triArriba(out, A, B, C, c) {
const ax = A[0], az = -A[2], bx = B[0], bz = -B[2], cx = C[0], cz = -C[2];
const y = (bz - az) * (cx - ax) - (bx - ax) * (cz - az);
const lista = y >= 0 ? [A, B, C] : [A, C, B];
for (const p of lista) { out.pos.push(p[0], p[1], -p[2]); out.col.push(c[0], c[1], c[2]); out.nor.push(0, 1, 0); }
}
const AEROPUERTO = { pista: '#3a3e43', rodaje: '#474b50', plataforma: '#8b8f93' };
const PISO_PIEZA = { estadio_abierto: 0.2, campus_universidad: 0.6, skatepark_4sur: 1.85, mirador_cerro: 0.7, mirador_valle: 1.83, mirador_sur: 1.83,
biblioteca_piramide: 26.6, biblioteca_espana: 13 }, SUBE_PIEZA = 1.2;
const PIEZA_ABIERTA = new Set(['parque_luces']);
const ANDEN_ALTO = 0.15, ANDEN_RAMPA = 1.2;
const ASFALTO = '#363b41', CONCRETO = '#cfcbc1', SEPARADOR = '#6d8f50', SEPARADOR_MAX = 14;
const asfaltoDe = z => mezclar(rgb(ASFALTO), rgb(z.via[0]), 0.1), andenDe = z => mezclar(rgb(CONCRETO), rgb(z.via[1]), 0.4);
export const CICLORRUTA = '#2e9d55';
const conAndenAlto = t => t.red === 'vial' && !t.nivel && t.tipo !== 'peatonal' && !AEROPUERTO[t.tipo] && Number.isFinite(t.calzada_m) && t.ancho_m - t.calzada_m >= 0.8;
const rampaAnden = (s, c) => Math.max(0, Math.min(1, (s - c.s0) / ANDEN_RAMPA, (c.s1 - s) / ANDEN_RAMPA));
function caraHacia(mm, a, b, c, d, color, h) {
const p0 = c[0] - a[0], p1 = c[1] - a[1], p2 = c[2] - a[2], q0 = d[0] - b[0], q1 = d[1] - b[1], q2 = d[2] - b[2];
if ((p1 * q2 - p2 * q1) * h[0] + (p2 * q0 - p0 * q2) * h[1] + (p0 * q1 - p1 * q0) * h[2] >= 0) mm.quad(a, b, c, d, color); else mm.quad(d, c, b, a, color);
}
export function densa(p3, paso) {
const out = [p3[0]];
for (let i = 1; i < p3.length; i++) { const a = p3[i - 1], b = p3[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) / paso));
for (let k = 1; k <= n; k++) { const t = k / n; out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]); } }
return out;
}
function losa(out, p3, ancho, color, dy, paso = 10) {
const q = densa(p3, paso), n = Math.max(1, Math.ceil(ancho / paso)), w = ancho / n;
for (let k = 0; k < n; k++) cinta(out, q, w + 0.02, color, dy, -ancho / 2 + w * (k + 0.5));
}
function cinta(out, pts, ancho, color, dy, desplaz = 0, guias = null, saltar = null) {
const c = rgb(color), n = pts.length; if (n < 2) return;
const { L, R } = bordesCinta(pts, ancho, dy, desplaz, guias);
for (let i = 1; i < n; i++) { if (saltar && saltar(i)) continue; triArriba(out, L[i - 1], R[i - 1], R[i], c); triArriba(out, L[i - 1], R[i], L[i], c); }
}
function murete(out, pts, ancho, alto, dy, cTop, cLado, desplaz = 0) {
if (pts.length < 2) return;
cinta(out, pts, ancho, cTop, dy + alto, desplaz);
const { L, R } = bordesCinta(pts, ancho, dy + alto, desplaz), c = rgb(cLado);
const cara = (A, B, abajo) => { const a0 = [A[0], A[1] - alto, A[2]], b0 = [B[0], B[1] - alto, B[2]], dx = B[0] - A[0], dz = B[2] - A[2], l = Math.hypot(dx, dz) || 1;
const nx = -dz / l * abajo, nz = -dx / l * abajo;
for (const q of abajo > 0 ? [A, a0, b0, A, b0, B] : [A, b0, a0, A, B, b0]) { out.pos.push(q[0], q[1], -q[2]); out.col.push(c[0], c[1], c[2]); out.nor.push(nx, 0, nz); } };
for (let i = 1; i < pts.length; i++) { cara(L[i - 1], L[i], 1); cara(R[i - 1], R[i], -1); }
}
function bordesCinta(pts, ancho, dy, desplaz = 0, guias = null) {
const n = pts.length, L = [], R = [];
for (let i = 0; i < n; i++) {
const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
let dx = b[0] - a[0], dz = b[2] - a[2]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
let nx = -dz, nz = dx, k = 1;
if (i > 0 && i < n - 1) { const d1x = pts[i][0] - pts[i - 1][0], d1z = pts[i][2] - pts[i - 1][2], l1 = Math.hypot(d1x, d1z) || 1, m = Math.max(0.55, (-d1z / l1) * nx + (d1x / l1) * nz); k = 1 / m; }
else if (n > 1 && guias && guias[i === 0 ? 0 : 1]) {
const g = guias[i === 0 ? 0 : 1], ix = i === 0 ? -g[0] : dx, iz = i === 0 ? -g[1] : dz, ox = i === 0 ? dx : g[0], oz = i === 0 ? dz : g[1];
const sx = ix + ox, sz = iz + oz, sl = Math.hypot(sx, sz);
if (sl > 0.2) { nx = -sz / sl; nz = sx / sl; k = 1 / Math.max(0.55, -iz * nx + ix * nz); }
}
const w = (typeof ancho === 'number' ? ancho : ancho[i]) / 2 * Math.min(k, 2.2), o = desplaz;
L.push([pts[i][0] + nx * (o + w), pts[i][1] + dy, pts[i][2] + nz * (o + w)]); R.push([pts[i][0] + nx * (o - w), pts[i][1] + dy, pts[i][2] + nz * (o - w)]);
}
return { L, R };
}
function hilosBorde(q, dy, empuja) {
const { pts, anchos, sv, omite, guias } = q, adentro = bordesCinta(pts, masAncho(anchos, -0.1), dy, 0, guias), afuera = bordesCinta(pts, masAncho(anchos, 0.5), dy, 0, guias);
for (let i = 1; i < pts.length; i++) {
const sm = (sv[i - 1] + sv[i]) / 2;
if (!omite(sm, 'izq')) { empuja(adentro.L[i - 1], afuera.L[i - 1], afuera.L[i]); empuja(adentro.L[i - 1], afuera.L[i], adentro.L[i]); }
if (!omite(sm, 'der')) { empuja(adentro.R[i - 1], afuera.R[i - 1], afuera.R[i]); empuja(adentro.R[i - 1], afuera.R[i], adentro.R[i]); }
}
}
function recorte(p3, s0, s1) {
const out = []; let acc = 0;
for (let i = 1; i < p3.length; i++) {
const a = p3[i - 1], b = p3[i], l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1e-6;
if (acc + l >= s0 && acc <= s1) { const t0 = Math.max(0, (s0 - acc) / l), t1 = Math.min(1, (s1 - acc) / l), p = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; if (!out.length) out.push(p(t0)); out.push(p(t1)); }
acc += l;
}
return out;
}
const restar = (ivs, q) => { let r = ivs; for (const [a, b] of q) r = r.flatMap(([c, d]) => b <= c || a >= d ? [[c, d]] : [...(a > c ? [[c, a]] : []), ...(b < d ? [[b, d]] : [])]); return r; };
function trazos(p3, lleno, hueco) {
const out = []; let acc = 0, on = true, tramo = [p3[0]];
for (let i = 1; i < p3.length; i++) {
const a = p3[i - 1], b = p3[i], l = Math.hypot(b[0] - a[0], b[2] - a[2]); let s = 0;
while (s < l) { const lim = (on ? lleno : hueco) - acc, paso = Math.min(lim, l - s); s += paso; acc += paso; const t = s / l, q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; if (on) tramo.push(q); if (acc >= (on ? lleno : hueco) - 1e-6) { if (on && tramo.length > 1) out.push(tramo); on = !on; acc = 0; tramo = [q]; } }
}
return out;
}
const BORDE_CICLO = '#f4f6f0', LINEA_CICLO = '#f7f3e9', CELDA_PINTURA = 8;
const TRANSICION_CICLO = 6;
const DY_BORDE_CICLO = 0.085;
const masAncho = (a, d) => typeof a === 'number' ? a + d : a.map(v => v + d);
class PinturaCiclo {
constructor(tris, falta) {
this.tris = tris; this.falta = falta; this.losas = falta.size ? [] : null; this.capas = [nuevo(), nuevo(), nuevo()]; this.rej = new Map(); this.marca = 0;
const C = CELDA_PINTURA;
for (const tr of tris) {
const [x0, z0, x1, z1] = tr.caja;
for (let i = Math.floor(x0 / C); i <= Math.floor(x1 / C); i++) for (let j = Math.floor(z0 / C); j <= Math.floor(z1 / C); j++) { const k = i * 1e6 + j, l = this.rej.get(k); if (l) l.push(tr); else this.rej.set(k, [tr]); }
}
}
losa(a, b, c, d) {
if (this.losas) this.losas.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], d[0], d[1], d[2]);
if (this.tris.length) { this._tri(a, b, c); this._tri(a, c, d); }
}
_tri(A, B, C) {
const area = (B[0] - A[0]) * (C[2] - A[2]) - (B[2] - A[2]) * (C[0] - A[0]); if (Math.abs(area) < 1e-6) return;
const sg = area > 0 ? 1 : -1, hs = (A[1] + B[1] + C[1]) / 3, m = ++this.marca, K = CELDA_PINTURA;
const x0 = Math.min(A[0], B[0], C[0]), x1 = Math.max(A[0], B[0], C[0]), z0 = Math.min(A[2], B[2], C[2]), z1 = Math.max(A[2], B[2], C[2]);
const den = (B[2] - C[2]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[2] - C[2]);
for (let i = Math.floor(x0 / K); i <= Math.floor(x1 / K); i++) for (let j = Math.floor(z0 / K); j <= Math.floor(z1 / K); j++) {
const l = this.rej.get(i * 1e6 + j); if (!l) continue;
for (const tr of l) {
if (tr.marca === m) continue; tr.marca = m;
const [a0, b0, a1, b1] = tr.caja; if (a0 > x1 || a1 < x0 || b0 > z1 || b1 < z0) continue;
const dh = hs - tr.h; if (dh < -0.5 || dh > 1) continue;
let pol = tr.p;
for (const [P, Q] of [[A, B], [B, C], [C, A]]) { pol = recortarLado(pol, P, Q, sg); if (pol.length < 3) break; }
if (pol.length < 3) continue;
const q = pol.map(([x, z]) => {
const wa = ((B[2] - C[2]) * (x - C[0]) + (C[0] - B[0]) * (z - C[2])) / den, wb = ((C[2] - A[2]) * (x - C[0]) + (A[0] - C[0]) * (z - C[2])) / den;
return [x, wa * A[1] + wb * B[1] + (1 - wa - wb) * C[1] + tr.dz, z];
});
const out = this.capas[tr.capa];
for (let k = 1; k < q.length - 1; k++) triArriba(out, q[0], q[k], q[k + 1], tr.c);
}
}
}
unir() { const out = nuevo(); for (const c of this.capas) for (const k of Object.keys(out)) for (let i = 0; i < c[k].length; i++) out[k].push(c[k][i]); return out; }
}
function sobreTriangulo(x, zs, T, hw) {
const [A, B, C] = T, den = (B[1] - C[1]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[1] - C[1]);
if (Math.abs(den) > 1e-9) {
const wa = ((B[1] - C[1]) * (x - C[0]) + (C[0] - B[0]) * (zs - C[1])) / den, wb = ((C[1] - A[1]) * (x - C[0]) + (A[0] - C[0]) * (zs - C[1])) / den, wc = 1 - wa - wb;
if (wa >= 0 && wb >= 0 && wc >= 0) return wa * A[2] + wb * B[2] + wc * C[2];
}
let h = -Infinity;
for (const [P, Q] of [[A, B], [B, C], [C, A]]) { const r = distSeg([x, zs], P, Q); if (r.d <= hw) h = Math.max(h, P[2] + (Q[2] - P[2]) * r.t); }
return h;
}
function recortarLado(pol, P, Q, sg) {
const ex = Q[0] - P[0], ez = Q[2] - P[2], lado = p => sg * (ex * (p[1] - P[2]) - ez * (p[0] - P[0])), out = [];
for (let i = 0; i < pol.length; i++) {
const a = pol[i], b = pol[(i + 1) % pol.length], sa = lado(a), sb = lado(b);
if (sa >= 0) out.push(a);
if ((sa >= 0) !== (sb >= 0)) { const t = sa / (sa - sb); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
}
return out;
}
function poligono(out, pol, y, color) {
const c = rgb(color), tri = THREE.ShapeUtils.triangulateShape(pol.map(p => new THREE.Vector2(p[0], p[1])), []);
for (const t of tri) triArriba(out, [pol[t[0]][0], y, pol[t[0]][1]], [pol[t[1]][0], y, pol[t[1]][1]], [pol[t[2]][0], y, pol[t[2]][1]], c);
}
function geometriaDe(out) {
const g = new THREE.BufferGeometry();
g.setAttribute('position', new THREE.Float32BufferAttribute(out.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(out.nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(out.col, 3));
if (out.cla && out.cla.length * 3 === out.pos.length) g.setAttribute('aClase', new THREE.Float32BufferAttribute(out.cla, 1));
g.computeBoundingSphere(); return g;
}
const nuevo = () => ({ pos: [], col: [], nor: [] });
function unirGeometrias(a, b, k) {
const g = new THREE.BufferGeometry(), na = a.getAttribute('position').count, nb = b.getAttribute('position').count;
for (const [nom, t] of [['position', 3], ['normal', 3], ['color', 3]]) { const r = new Float32Array((na + nb) * t); r.set(a.getAttribute(nom).array.subarray(0, na * t)); r.set(b.getAttribute(nom).array.subarray(0, nb * t), na * t); g.setAttribute(nom, new THREE.Float32BufferAttribute(r, t)); }
const c = new Float32Array(na + nb), ca = a.getAttribute('aClase'); if (ca) c.set(ca.array.subarray(0, na)); c.fill(k, na); g.setAttribute('aClase', new THREE.Float32BufferAttribute(c, 1));
g.computeBoundingSphere(); return g;
}
function claseHasta(out, k) { if (!out.cla) return; const n = out.pos.length / 3; while (out.cla.length < n) out.cla.push(out._k || 0); out._k = k; }
const SIN_TRAMOS = Object.freeze([]);
const especie = r => { const v = r(); return v < 0.42 ? 0 : v < 0.62 ? 1 : v < 0.75 ? 2 : v < 0.86 ? 3 : 4; };
const PASTEL = ['#bfe3d0', '#f2c6b4', '#f6e3a1', '#c9dcef', '#f4f0e6', '#eab8c8', '#d9eab0'];
const DECORADO = { tree: 'arbol', pine: 'pino', bush: 'arbusto', lamp: 'poste', bench: 'banca', bill: 'valla', palm: 'palmera', parasol: 'sombrilla', fence: 'cerca', coffee: 'cafetal' };
const VERDE = {
bosque: { paso: 10, total: 0.9, lista: [['copa', 0, 0.5], ['copa', 1, 0.22], ['copa', 2, 0.16], ['pino', null, 0.12]], escala: [1.1, 1.9], suelo: [0.25, 0.43, 0.22] },
retiro: { paso: 9, total: 0.78, lista: [['copa', 2, 0.42], ['copa', 0, 0.36], ['arbusto', 0, 0.16], ['copa', 1, 0.06]], escala: [1.0, 1.6], suelo: [0.29, 0.47, 0.25] },
ribera: { paso: 14, total: 0.5, lista: [['arbol', 'especie', 0.7], ['copa', 0, 0.3]], escala: [0.95, 1.35], suelo: [0.37, 0.56, 0.3] },
golf: { paso: 26, total: 0.32, lista: [['copa', 0, 0.55], ['copa', 1, 0.25], ['palmera', null, 0.2]], escala: [1.0, 1.5], suelo: [0.42, 0.64, 0.3] },
cementerio: { paso: 11, total: 0.42, lista: [['copa', 1, 0.55], ['arbusto', 0, 0.45]], escala: [0.8, 1.2], suelo: [0.4, 0.57, 0.32] },
campus: { paso: 15, total: 0.45, lista: [['arbol', 'especie', 0.66], ['copa', 0, 0.14], ['banca', null, 0.1], ['arbusto', 1, 0.1]], escala: [0.95, 1.45], suelo: [0.38, 0.56, 0.31] },
parque: { paso: 13, total: 0.62, lista: [['arbol', 'especie', 0.62], ['banca', null, 0.18], ['flores', null, 0.1], ['arbusto', 1, 0.1]], escala: [0.9, 1.4], suelo: [0.36, 0.55, 0.3] },
corredor: { paso: 8, total: 0.75, lista: [['arbol', 'especie', 0.8], ['arbusto', 1, 0.2]], escala: [0.9, 1.3], suelo: [0.36, 0.55, 0.3] },
zona_verde: { paso: 15, total: 0.45, lista: [['arbol', 'especie', 0.55], ['copa', 0, 0.25], ['arbusto', 0, 0.12], ['banca', null, 0.08]], escala: [0.9, 1.4], suelo: [0.37, 0.56, 0.3] }
};
const PLACA = { color: '#3d6fa6', borde: '#3f8a5c' };
const CANCHA_PISO = {
futbol: k => (k & 1 ? { color: '#4a9a4e', franja: '#55a659' } : { color: '#2f8a4f', franja: '#38955a' }),
micro: k => [PLACA, PLACA, { color: '#2f8a4f', franja: '#38955a' }, PLACA, { color: '#8e9aa3' }][k % 5],
baloncesto: k => [PLACA, { color: '#8e9aa3' }, { color: '#b5653f', borde: '#3f8a5c' }, PLACA][k % 4],
tenis: k => (k % 4 ? { color: '#b85a36' } : { color: '#3d7a5a', borde: '#4a6f8f' })
};
const cajaO = (c, f, hl, hw) => { const l = Math.hypot(f[0], f[1]) || 1; return { c, u: [f[0] / l, f[1] / l], hl, hw, r: Math.hypot(hl, hw) }; };
const chocanO = (A, B) => {
const dx = B.c[0] - A.c[0], dz = B.c[1] - A.c[1]; if (Math.hypot(dx, dz) > A.r + B.r) return false;
for (const e of [A.u, [-A.u[1], A.u[0]], B.u, [-B.u[1], B.u[0]]]) {
const pr = O => Math.abs(O.u[0] * e[0] + O.u[1] * e[1]) * O.hl + Math.abs(O.u[0] * e[1] - O.u[1] * e[0]) * O.hw;
if (Math.abs(dx * e[0] + dz * e[1]) > pr(A) + pr(B)) return false;
}
return true;
};
const CANCHA_MIN = { futbol: 40, tenis: 24, baloncesto: 18, micro: 16 };
export function acomodarCancha(h, cerca) {
if (!cerca || !cerca.length) return h;
const u = [Math.cos(h.rumbo), Math.sin(h.rumbo)], v = [-u[1], u[0]], L2 = h.largo / 2, W2 = h.ancho / 2;
const caja = (k, a, b) => cajaO([h.centro[0] + u[0] * a + v[0] * b, h.centro[1] + u[1] * a + v[1] * b], u, k * L2 + 1.5, k * W2 + 1.5);
const libre = C => !cerca.some(E => chocanO(C, E));
if (libre(caja(1, 0, 0))) return h;
const pasos = [0, 0.5, -0.5, 1, -1], min = CANCHA_MIN[h.clase] || 16;
for (let i = 1; i <= 6 && (1 - i / 10) * h.largo >= min; i++) {
const k = 1 - i / 10, sa = (1 - k) * L2, sb = (1 - k) * W2;
for (const pa of pasos) for (const pb of pasos) { const C = caja(k, pa * sa, pb * sb); if (libre(C)) return { ...h, centro: C.c, largo: h.largo * k, ancho: h.ancho * k, acomodada: true }; }
}
return null;
}
const canchasDe = s => { if (!s._canchas) { s._canchas = []; for (const h0 of s.hitos || []) { const h = h0.tipo === 'cancha' && h0.centro ? acomodarCancha(h0, s._estorbos) : h0; if (!h) continue; if (h.tipo === 'cancha' && h.centro) s._canchas.push({ h, c: h.centro, u: [Math.cos(h.rumbo), Math.sin(h.rumbo)], L: h.largo / 2 + 1.5, W: h.ancho / 2 + 1.5 }); else if (h.tipo === 'juegos' && h.posicion) s._canchas.push({ h, c: h.posicion, u: [Math.cos(h.rumbo || 0), Math.sin(h.rumbo || 0)], L: 6.5, W: 3.5 }); else if (h.tipo === 'uva' && h.centro && h.radio) s._canchas.push({ h, c: h.centro, u: [1, 0], L: h.radio + 1, W: h.radio + 1 }); } } return s._canchas; };
const canchaEn = (s, x, zs) => { for (const k of canchasDe(s)) { const dx = x - k.c[0], dz = zs - k.c[1], a = dx * k.u[0] + dz * k.u[1], b = -dx * k.u[1] + dz * k.u[0]; if (Math.abs(a) <= k.L && Math.abs(b) <= k.W) return k; } return null; };
export const enLaMalla = (q, paso = 10) => {
const out = [q[0]];
for (let i = 1; i < q.length; i++) {
const a = q[i - 1], b = q[i], L = Math.hypot(b[0] - a[0], b[2] - a[2]), ts = [];
if (L > 0.6) for (const [fa, fb] of [[a[0], b[0]], [a[2], b[2]], [a[0] + a[2], b[0] + b[2]]]) {
if (Math.abs(fb - fa) < 1e-9) continue; const lo = Math.min(fa, fb), hi = Math.max(fa, fb);
for (let k = Math.ceil(lo / paso) * paso; k < hi; k += paso) { const t = (k - fa) / (fb - fa); if (t * L > 0.3 && (1 - t) * L > 0.3) ts.push(t); }
}
ts.sort((x, y) => x - y); let u = 0;
for (const t of ts) if ((t - u) * L > 0.3) { out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]); u = t; }
out.push(b);
}
return out;
};
export const ALZA_MAX = 1.5, RAMPA_ALZA = 0.12, RADIO_CRUCE = 4, PUENTE_TAPADO = 1;
export const ALZA_VIA = 8, RAMPA_VIA = 0.5;
export const PASO_BAJO = 2.5, PUENTE_CERCA = 25, COS_CRUCE = Math.cos(35 * Math.PI / 180);
export const DEPORTIVA = /unidad deportiva|zona deportiva|parque deportivo|polideportivo|complejo deportivo|coliseo|estadio|villa deportiva/i;
const verdesDe = s => { if (!s._verdes) { s._verdes = []; for (const h of s.hitos || []) if (h.tipo === 'verde' && h.poligono && h.poligono.length > 2) { let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity; for (const p of h.poligono) { x0 = Math.min(x0, p[0]); z0 = Math.min(z0, p[1]); x1 = Math.max(x1, p[0]); z1 = Math.max(z1, p[1]); } s._verdes.push({ h, pol: h.poligono, caja: [x0, z0, x1, z1], V: VERDE[h.clase] || VERDE.zona_verde }); } } return s._verdes; };
const verdeEn = (s, x, zs) => { for (const v of verdesDe(s)) if (x >= v.caja[0] && x <= v.caja[2] && zs >= v.caja[1] && zs <= v.caja[3] && dentroXZ(x, zs, v.pol)) return v; return null; };
const uvaPlan = (h, alt) => {
const r = h.radio, cx = h.centro[0], cz = h.centro[1], g = (hash(h.id) % 360) / 180 * Math.PI;
if (!h.tanque) return { r, cx, cz, g, tanque: null, escalones: [] };
const rt = Math.min(7, r * 0.42), ux = Math.cos(g), uz = Math.sin(g), vx = -uz, vz = ux, pt = (d, w) => [cx + ux * d + vx * w, cz + uz * d + vz * w];
let yB = alt(cx, cz), abajo = yB;
for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * Math.PI, y = alt(cx + Math.cos(a) * rt, cz + Math.sin(a) * rt); yB = Math.max(yB, y); abajo = Math.min(abajo, y); }
const yT = yB + 4.2, pie = pt(rt + 4.4, 0), yF = Math.min(yT - 1.2, alt(pie[0], pie[1])), n = Math.min(24, Math.max(12, Math.ceil((yT - yF) / 0.3))), paso = 0.36, ancho = 1.6, escalones = [];
for (let k = 0; k < n; k++) { const d0 = rt + (n - k) * paso, d1 = rt + (n - k - 1) * paso - (k === n - 1 ? 0.4 : 0); escalones.push({ huella: [pt(d1, -ancho / 2), pt(d0, -ancho / 2), pt(d0, ancho / 2), pt(d1, ancho / 2)], piso: yF + (k + 1) * (yT - yF) / n }); }
return { r, cx, cz, g, tanque: { rt, yT, abajo: Math.min(abajo, yF), yF, n, paso, ancho, ux, uz, vx, vz }, escalones };
};
const ANCHO_SECTOR = 500;
const areaHuella = h => { let a = 0; for (let i = 0; i < h.length; i++) { const p = h[i], q = h[(i + 1) % h.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };
const DESCARTE = () => ({ pos: [], nor: [], col: [], uv: [], liso: [] });
const NADA_ = { push() {} }, NADA = Object.freeze({ pos: NADA_, nor: NADA_, col: NADA_, uv: NADA_, liso: NADA_ });
const nuevoBufer = () => ({ pos: [], nor: [], col: [], uv: [], liso: [] });
const TAPA_VE = 128, TAPA_OCULTO = 255;
function marcarDueño(A, id, v0) { if (A === NADA || !id) return; const v1 = A.pos.length / 3; if (v1 > v0) (A.dueños || (A.dueños = [])).push([v0, v1, id]); }
const desde = (v, v0) => (Number.isFinite(v) && v > v0 ? v : v0);
const detalleDe = (o, ligero) => { const soloLocales = ligero && !!(o.locales || o.tienda || o.destino === 'centro_comercial'); return { soloLocales, conD: !ligero || soloLocales || o.destino === 'cubierta' || o.destino === 'tanque' || o.destino === 'invernadero' }; };
function geometriaArq(A) {
const geo = new THREE.BufferGeometry();
geo.setAttribute('position', new THREE.Float32BufferAttribute(A.pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(A.nor, 3));
geo.setAttribute('color', new THREE.Float32BufferAttribute(A.col, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(A.uv, 2));
geo.setAttribute('aLiso', new THREE.Float32BufferAttribute(A.liso, 2));
if (A.dueños && A.dueños.length) {
const t = new Uint8Array(A.pos.length / 3), d = new Map();
for (const [v0, v1, id] of A.dueños) { t.fill(TAPA_VE, v0, v1); let l = d.get(id); if (!l) d.set(id, l = []); l.push([v0, v1]); }
geo.setAttribute('aTapa', new THREE.BufferAttribute(t, 1, true)); geo.userData.dueños = d;
}
geo.computeBoundingSphere(); return geo;
}
export class MundoOrbe {
constructor({ escena, zonas, base = '../mundo/orbe/ciudad/', radio = 820, piezas = null, arteBarrios = null, tipologias = null, semaforos = null, ladoFachada = 512 } = {}) {
Object.assign(this, { escena, zonas, base, radio });
this.urlSemaforos = semaforos; this.semaforosExtra = null;
this.arteBarrios = arteBarrios; this.tipologias = tipologias;
this.piezasValle = piezas && piezas.objetos ? piezas : null;
this._indexarPiezas();
this.raiz = new THREE.Group(); this.raiz.name = 'Orbe'; escena.add(this.raiz);
this.sectores = new Map(); this.datos = new Map(); this.pendientes = new Set(); this.colaConstruir = [];
this.porNodo = new Map(); this._revNodos = 0;
this.nodos = new Map(); this.registro = new RegistroSectorial(); this.revisionObs = 0; this.nObs = 0; this._sectorConstruyendo = null; this._reintentos = new Map(); this._purga = 0;
this.revisionDatos = 0;
this._protegidos = new Map();
FACHADA.uFachada.value = texturaFachadas(ladoFachada);
const fachadaCon = (side, descarte) => conCorte(new THREE.MeshLambertMaterial({ vertexColors: true, side, ...(side === THREE.FrontSide ? { shadowSide: THREE.DoubleSide } : {}) }), false, true, descarte);
this.mat = {
terreno: materialSuelo(texturaSuelo()),
via: materialVia(texturaSuelo()),
losa: materialVia(texturaSuelo(), 2),
agua: materialAgua({ vertexColors: true, transparent: true, opacity: 0.88, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }),
edificio: fachadaCon(THREE.DoubleSide, true),
volumen: fachadaCon(THREE.FrontSide, true),
fantasma: conCorte(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, depthWrite: false, forceSinglePass: true }), true, true),
plano: conCorte(materialPlano({ emision: 0.3 }), false),
planoFantasma: conCorte(Object.assign(materialPlano({ emision: 0.3 }), { transparent: true, depthWrite: false, forceSinglePass: true }), true),
edificioLejos: fachadaCon(THREE.DoubleSide, false),
volumenLejos: fachadaCon(THREE.FrontSide, false),
planoLejos: conCorte(materialPlano({ emision: 0.3 }), false, false, false)
};
this.mat.planoLejos.userData.uEmision = this.mat.plano.userData.uEmision;
this.mat.planoFantasma.userData.uEmision = this.mat.plano.userData.uEmision;
this._lejosDe = new Map([[this.mat.edificio, this.mat.edificioLejos], [this.mat.volumen, this.mat.volumenLejos], [this.mat.plano, this.mat.planoLejos]]);
this._cercaDe = new Map([...this._lejosDe].map(([c, l]) => [l, c]));
const mar = new THREE.Mesh(new THREE.PlaneGeometry(12000, 10000), materialAgua({ color: '#2b8fc6' }, true));
mar.rotation.x = -Math.PI / 2; mar.position.set(1500, -0.05, -1000); mar.name = 'mar'; this.raiz.add(mar); this.mar = mar;
this.rejObs = new Map(); this.rejCiclo = new Map(); this.rejPuente = new Map(); this.semaforos = []; this.aspas = [];
this.decoradoHasta = Infinity; this.sombraHasta = Infinity; this.liberarDetalleHasta = 450; this.detalleExtra = 200;
this.rejVia = new Map();
this.rejTapa = new Map();
this.rejBaranda = new Map();
this._tapados = new Set(); this._tapaCuadro = 0; this._tapaSucio = false;
this.faroles = new Map();
this.lucesSemaforo = new Map(); this.revisionSemaforos = 0;
this.utileria = new Map(); this.revisionUtileria = 0;
this.stats = { construidos: 0, triangulos: 0, ms: 0 };
}
async iniciar(previo = null) {
if (previo) this.indice = normalizarIndice(previo);
else { const r = await fetch(this.base + 'indice.json'); if (!r.ok) throw Error('Índice de Orbe: '+r.status); this.indice = normalizarIndice(await r.json()); }
this.barrios = this.indice.barrios || [];
this.idx = indexarSectores(this.indice, this.indice.tamano_m || ANCHO_SECTOR);
this.denso = this.indice.tipo === 'valle';
if (this.urlSemaforos) { try { const rs = await fetch(this.base + this.urlSemaforos); if (rs.ok) this.semaforosExtra = new Map(Object.entries((await rs.json()).sectores || {}).map(([k, L]) => [k, new Set(L)])); } catch { this.semaforosExtra = null; } }
if (this.denso) { try { const rr = await fetch(this.base + 'rieles.json'); this.rieles = rr.ok ? prepararRieles(await rr.json()) : null; } catch { this.rieles = null; } }
if (this.denso) { try { const rc = await fetch(this.base + 'cables.json'), cj = rc.ok ? await rc.json() : null; this.cables = cj?.lineas || null; this.despejes = new Set(cj?.despejes || []); } catch { this.cables = null; } }
if (this.denso) { try { const rb = await fetch(this.base + 'buses.json'), bj = rb.ok ? await rb.json() : null; this.busLineas = bj?.lineas || null; this.buses = (this.busLineas || []).map(L => ({ id: L.id, bus: true, mano: -1, vmax: L.tipo === 'corredor' ? 18 : 15, pts: L.puntos.map(q => [q[0], q[1]]) })); } catch { this.busLineas = null; this.buses = null; } }
this._estorbosCancha = this.denso ? this._estorbosDeCanchas() : null;
return this.indice;
}
idSector(x, zs) { const e = this.idx && this.idx.sectorEn(x, zs); return e ? e.id : null; }
barrioJugador(x, zs) {
const c = this._bJ; if (c && Math.abs(c.x - x) < 4 && Math.abs(c.z - zs) < 4) return c.b;
const b = this.barrioEn(x, zs); this._bJ = { x, z: zs, b }; return b;
}
zonaJugador(x, zs) { const b = this.barrioJugador(x, zs); return this.zonas.zonas[b ? b.zona : 0]; }
barrioEn(x, zs) {
const R = this._rejB && this._rejB.lista === this.barrios ? this._rejB : this._armarRejB();
const c = R.celdas.get(Math.floor(x / 250) * 1048576 + Math.floor(zs / 250)); if (!c) return null;
for (const [b, k] of c) if (x >= k[0] && x <= k[2] && zs >= k[1] && zs <= k[3] && dentro([x, zs], b.poligono)) return b;
return null;
}
_armarRejB() {
const celdas = new Map();
for (const b of this.barrios) {
let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
for (const p of b.poligono || []) { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < z0) z0 = p[1]; if (p[1] > z1) z1 = p[1]; }
if (!(x1 >= x0)) continue;
const k = [x0, z0, x1, z1];
for (let i = Math.floor(x0 / 250); i <= Math.floor(x1 / 250); i++) for (let j = Math.floor(z0 / 250); j <= Math.floor(z1 / 250); j++) { const id = i * 1048576 + j; let l = celdas.get(id); if (!l) celdas.set(id, l = []); l.push([b, k]); }
}
return (this._rejB = { lista: this.barrios, celdas });
}
zonaEn(x, zs) { const b = this.barrioEn(x, zs); return this.zonas.zonas[b ? b.zona : 0]; }
enIsla(x, zs) { return (this.denso || this.indice?.tipo === 'embalse') ? !!(this.idx && this.idx.sectorEn(x, zs)) : dentro([x, zs], this.indice.costa); }
_colorSuelo(zona, b) {
if (this.denso && b && !b.rural && !BARRIOS_VERDES.has(b.nombre)) return mezclar(PAVIMENTO, rgb(zona.via[1]), 0.18);
return b && !b.rural ? mezclar(rgb(zona.via[2]), rgb(zona.escenario[0]), 0.25) : rgb(zona.escenario[0]);
}
sueloEn(x, zs) {
if (!this.enIsla(x, zs) || this.agua(x, zs)) return { tipo: 'agua' };
for (const o of this._cerca(this.rejObs, x, zs, 2)) {
if (dentro([x, zs], o.huella)) return { tipo: 'edificio' };
const h = o.huella; for (let i = 0; i < h.length; i++) if (distSeg([x, zs], h[i], h[(i + 1) % h.length]).d < 1.5) return { tipo: 'anden' };
}
for (const v of this._cerca(this.rejVia, x, zs, 1)) if (distSeg([x, zs], v.a, v.b).d < v.r) return { tipo: 'via' };
const h = this.altura(x, zs); if (h < 1.7) return { tipo: 'arena' };
const e = 2, pend = Math.hypot(this.altura(x + e, zs) - this.altura(x - e, zs), this.altura(x, zs + e) - this.altura(x, zs - e)) / (2 * e);
if (pend > 0.4) return { tipo: 'roca' };
const b = this.barrioEn(x, zs), zona = this.zonaEn(x, zs), c = this._colorSuelo(zona, b);
return { tipo: c[1] - Math.max(c[0], c[2]) > 0.03 ? 'pasto' : 'tierra', color: c, rural: !b || !!b.rural };
}
_asiento(p) {
let c = p.centro, F = p.frente;
if (p.modelo === 'estacion_transporte' && this.rieles) { let mejor = null, d = 40;
for (const L of this.rieles) if (L.elevada) for (let i = 1; i < L.pts.length; i++) { const q = distSeg(p.centro, L.pts[i - 1], L.pts[i]); if (q.d < d) { d = q.d; mejor = { a: L.pts[i - 1], b: L.pts[i], t: q.t }; } }
if (mejor) { const dx = mejor.b[0] - mejor.a[0], dz = mejor.b[1] - mejor.a[1], l = Math.hypot(dx, dz) || 1; c = [mejor.a[0] + dx * mejor.t, mejor.a[1] + dz * mejor.t]; F = [dx / l, dz / l]; } }
return { c, F };
}
_estorbosDeCanchas() {
const E = [];
for (const L of this.rieles || []) { const hw = L.elevada ? VIA_ANCHO / 2 + 2 : 2.5;
for (let i = 1; i < L.pts.length; i++) { const a = L.pts[i - 1], b = L.pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > 0.01) E.push(cajaO([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], [b[0] - a[0], b[1] - a[1]], l / 2 + hw, hw)); } }
for (const p of this.piezasValle?.piezas || []) {
if (!/^estacion/.test(p.modelo) || !(p.ancho > 0) || !(p.fondo > 0)) continue;
const { c, F } = this._asiento(p), lados = p.modelo === 'estacion_transporte' ? 8.5 : 1.5;
E.push(cajaO(c, F, p.fondo / 2 + 1.5, p.ancho / 2 + lados));
}
return E;
}
sumarEstorbos(lista) {
if (!this._estorbosCancha) return 0;
let n = 0;
for (const e of lista || []) { if (!e || !Array.isArray(e.c) || !(e.largo > 0) || !(e.ancho > 0)) continue; this._estorbosCancha.push(cajaO(e.c, e.frente || [1, 0], e.largo / 2, e.ancho / 2)); n++; }
if (n) for (const s of this.datos.values()) { s._estorbos = this._estorbosCerca(s); s._canchas = null; }
return n;
}
_estorbosCerca(s) {
const T = s.tamano_m || this.idx?.tamano || 250, cx = s.origen[0] + T / 2, cz = s.origen[1] + T / 2, R = T * 0.71 + 160;
return this._estorbosCancha.filter(E => Math.hypot(E.c[0] - cx, E.c[1] - cz) <= R + E.r);
}
_indexarPiezas() {
this.rejPiezas = new Map();
for (const p of this.piezasValle?.piezas || []) {
const piso = PISO_PIEZA[p.modelo]; if (piso === undefined || !Number.isFinite(p.base_m) || !(p.ancho > 0) || !(p.fondo > 0)) continue;
const l = Math.hypot(p.frente[0], p.frente[1]) || 1, F = [p.frente[0] / l, p.frente[1] / l], e = [F[1], -F[0]];
const rect = m => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [p.centro[0] + e[0] * a * (p.ancho / 2 + m) + F[0] * b * (p.fondo / 2 + m), p.centro[1] + e[1] * a * (p.ancho / 2 + m) + F[1] * b * (p.fondo / 2 + m)]);
const huella = rect(0), libre = rect(1.5), caja = [Math.min(...libre.map(q => q[0])), Math.min(...libre.map(q => q[1])), Math.max(...libre.map(q => q[0])), Math.max(...libre.map(q => q[1]))];
const o = { id: p.id, huella, libre, caja, piso: p.base_m + piso, abajo: p.base_m - (p.zocalo_m || 0) };
for (let i = Math.floor(caja[0] / 40); i <= Math.floor(caja[2] / 40); i++) for (let j = Math.floor(caja[1] / 40); j <= Math.floor(caja[3] / 40); j++) { const k = i * 100000 + j; let L = this.rejPiezas.get(k); if (!L) this.rejPiezas.set(k, L = []); L.push(o); }
}
}
altura(x, zs) {
const id = this.idSector(x, zs), s = this.datos.get(id); if (s) return this._alturaEn(s, x, zs);
const f = !id && this.sueloFuera ? this.sueloFuera(x, zs) : null; return f ?? 0;
}
_alturaEn(s, x, zs) {
const r = s.relieve, paso = (s.tamano_m || this.idx?.tamano || 500) / Math.max(1, r.nx - 1), u = (x - s.origen[0]) / paso, v = (zs - s.origen[1]) / paso;
const i = Math.max(0, Math.min(r.nx - 2, Math.floor(u))), j = Math.max(0, Math.min(r.nz - 2, Math.floor(v))), f = Math.min(1, Math.max(0, u - i)), g = Math.min(1, Math.max(0, v - j));
const h = r.alturas_m, k = j * r.nx + i, ha = h[k], hb = h[k + 1], hc = h[k + r.nx], hd = h[k + r.nx + 1];
return f + g <= 1 ? ha + (hb - ha) * f + (hc - ha) * g : hd + (hc - hd) * (1 - f) + (hb - hd) * (1 - g);
}
superficie(x, zs, y = Infinity, conVias = true, conTechos = true) {
if (this.interior && this.interior.dentro(x, zs)) return { h: this.interior.piso, puente: true, techo: false };
let h = this.altura(x, zs), puente = false;
const celda = Math.floor(x / 40) * 100000 + Math.floor(zs / 40), lv = conVias ? this.rejVia.get(celda) : null;
if (lv) h = this._sobreVias(lv, x, zs, h, y);
const lp = this.rejPuente.get(celda);
if (lp) for (let k = 0; k < lp.length; k++) {
const p = lp[k], { d, t } = distSeg([x, zs], p.a, p.b); if (d > p.r) continue;
const hd = p.ha + (p.hb - p.ha) * t + 0.12;
if (y < hd - 1.8) continue;
if (hd > h) { h = hd; puente = true; }
else if (h - hd <= PUENTE_TAPADO) puente = true;
}
const lz = this.rejPiezas.get(celda);
if (lz) for (let k = 0; k < lz.length; k++) {
const p = lz[k], c = p.caja;
if (p.piso <= h || y < p.piso - SUBE_PIEZA || x < c[0] || x > c[2] || zs < c[1] || zs > c[3] || !dentroXZ(x, zs, p.huella)) continue;
h = p.piso; puente = true;
}
let techo = false;
if (conTechos && y !== Infinity && y > h + 1.2) {
const lo = this.rejObs.get(celda);
if (lo) for (let k = 0; k < lo.length; k++) {
const o = lo[k], t = o.techo ?? o.base + o.alto, c = o.caja;
if (t <= h || y < t - 1 || x < c[0] || x > c[2] || zs < c[1] || zs > c[3] || !dentroXZ(x, zs, o.huella)) continue;
h = t; techo = true;
}
}
return { h, puente, techo };
}
_sobreVias(lv, x, zs, h, y) {
let hCal = -Infinity, hAnd = -Infinity, base = -Infinity, pCal = -Infinity, pAnd = -Infinity, pBase = -Infinity;
for (let k = 0; k < lv.length; k++) {
const v = lv[k]; if (v.ha === null || v.ha === undefined) continue;
const dx = v.b[0] - v.a[0], dz = v.b[1] - v.a[1], l2 = dx * dx + dz * dz;
let t = l2 ? ((x - v.a[0]) * dx + (zs - v.a[1]) * dz) / l2 : 0; const punta = t < 0 || t > 1; t = t < 0 ? 0 : t > 1 ? 1 : t;
const ex = x - v.a[0] - t * dx, ez = zs - v.a[1] - t * dz, d2 = ex * ex + ez * ez; if (d2 > v.rs * v.rs) continue;
const hv = v.ha + (v.hb - v.ha) * t;
if (v.rc !== undefined && d2 > v.rc * v.rc) {
const ha = hv + ANDEN_ALTO * rampaAnden(v.sa + (v.sb - v.sa) * t, this._cortesAnden(v.tramo));
if (ha <= y + 0.7) { if (punta) { if (ha > pAnd) { pAnd = ha; pBase = hv; } } else if (ha > hAnd) { hAnd = ha; base = hv; } }
} else if (hv <= y + 0.7) { if (punta) { if (hv > pCal) pCal = hv; } else if (hv > hCal) hCal = hv; }
}
const frente = Math.max(hCal, base);
if (pCal > hCal && !(frente > -Infinity && pCal - frente < 2)) hCal = pCal;
if (pAnd > hAnd && !(frente > -Infinity && pBase - frente < 2)) { hAnd = pAnd; base = pBase; }
if (hAnd > base && hCal > -Infinity && Math.abs(base - hCal) < 1) hAnd = base;
return Math.max(h, hCal, hAnd);
}
alturaCalle(x, zs) { const h = this.altura(x, zs), lv = this.rejVia.get(Math.floor(x / 40) * 100000 + Math.floor(zs / 40)); return lv ? this._sobreVias(lv, x, zs, h, h + 3) : h; }
sueloSeguridad(x, zs, y = Infinity) {
const id = this.idSector(x, zs); if (id && !this.datos.has(id)) return null;
if (!id && this.sueloFuera && this.sueloFuera(x, zs) == null) return null;
const s = this.superficie(x, zs, y, false, false); let via = s.puente;
const lv = via ? null : this.rejVia.get(Math.floor(x / 40) * 100000 + Math.floor(zs / 40));
if (lv) for (let k = 0; k < lv.length && !via; k++) {
const v = lv[k], dx = v.b[0] - v.a[0], dz = v.b[1] - v.a[1], l2 = dx * dx + dz * dz;
let t = l2 ? ((x - v.a[0]) * dx + (zs - v.a[1]) * dz) / l2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t;
const ex = x - v.a[0] - t * dx, ez = zs - v.a[1] - t * dz; if (ex * ex + ez * ez > v.rs * v.rs || v.ha == null) continue;
const hv = v.ha + (v.hb - v.ha) * t;
if (y === Infinity || (y > hv - 1.5 && (y < hv + 1.5 || s.h >= hv - 0.2))) via = true;
}
return { h: s.h, via };
}
calleCercana(x, zs, r = 300) {
let mejor = null, dm = r;
for (const s of this.datos.values()) {
const T = s.tamano_m || this.idx.tamano, ox = s.origen[0], oz = s.origen[1];
if (x < ox - dm || x > ox + T + dm || zs < oz - dm || zs > oz + T + dm) continue;
for (const t of s.tramos) {
if (t.red !== 'vial' || t.nivel || t.tipo === 'peatonal') continue;
for (let i = 1; i < t.puntos.length; i++) { const a = t.puntos[i - 1], b = t.puntos[i], q = distSeg([x, zs], a, b); if (q.d < dm) { dm = q.d; mejor = [a[0] + (b[0] - a[0]) * q.t, a[1] + (b[1] - a[1]) * q.t]; } }
}
}
return mejor;
}
nivelAgua(x, zs) { if (this.indice?.tipo === 'embalse') return -0.05; return this.enIsla(x, zs) ? this.altura(x, zs) + 0.15 : -0.05; }
puedeNadar(x, zs) {
if (this.enIsla(x, zs)) return true;
if (this.conMar === false) return false;
for (const [dx, dz] of [[220, 0], [-220, 0], [0, 220], [0, -220]]) if (this.enIsla(x + dx, zs + dz)) return true;
return false;
}
agua(x, zs) {
if (!this.enIsla(x, zs)) return !(this.sueloFuera && this.sueloFuera(x, zs) != null);
if (this.indice?.tipo === 'embalse') return this.altura(x, zs) < -0.15;
const s = this.datos.get(this.idSector(x, zs)); if (!s) return false;
for (const w of s.agua) {
if (w.tipo === 'laguna' && dentro([x, zs], w.poligono)) return true;
if (w.tipo === 'canal' || w.tipo === 'rio') for (let i = 1; i < w.puntos.length; i++) { const a = w.puntos[i - 1], b = w.puntos[i], { d, t } = distSeg([x, zs], a, b), an = w.tipo === 'rio' ? a[3] + (b[3] - a[3]) * t : w.ancho_m; if (d < an / 2) return true; }
}
return false;
}
_celda(x, zs) { return Math.floor(x / 40) * 100000 + Math.floor(zs / 40); }
enPieza(x, zs) { const L = this.rejPiezas.get(Math.floor(x / 40) * 100000 + Math.floor(zs / 40)); if (L) for (const o of L) if (x >= o.caja[0] && x <= o.caja[2] && zs >= o.caja[1] && zs <= o.caja[3] && dentroXZ(x, zs, o.libre)) return true; return false; }
_tapaDe(id, huella, y0, y1) {
const cj = [Math.min(...huella.map(q => q[0])), Math.min(...huella.map(q => q[1])), Math.max(...huella.map(q => q[0])), Math.max(...huella.map(q => q[1]))];
this._agregar(this.rejTapa, { id, sector: this._sectorConstruyendo, huella, base: y0, alto: y1 - y0, caja: cj }, cj[0], cj[1], cj[2], cj[3]);
}
_agregar(rej, obj, x0, z0, x1, z1) { this.registro.agregar(this._sectorConstruyendo, rej, obj, x0, z0, x1, z1); }
grafoVial() {
const ady = new Map(), pos = new Map();
for (const s of this.datos.values()) for (const t of s.tramos) {
if (t.red !== 'vial' || !t.desde || !t.hasta || t.puntos.length < 2) continue;
let L = 0; for (let i = 1; i < t.puntos.length; i++) L += Math.hypot(t.puntos[i][0] - t.puntos[i - 1][0], t.puntos[i][1] - t.puntos[i - 1][1]);
pos.set(t.desde, t.puntos[0]); pos.set(t.hasta, t.puntos[t.puntos.length - 1]);
for (const [u, v, pts] of [[t.desde, t.hasta, t.puntos], [t.hasta, t.desde, [...t.puntos].reverse()]]) { if (!ady.has(u)) ady.set(u, []); ady.get(u).push({ v, L, pts }); }
}
return { ady, pos };
}
rutaVial(a, b) {
const { ady, pos } = this.grafoVial();
const cerca = q => { let m = null, d = Infinity; for (const [id, p] of pos) { const k = Math.hypot(p[0] - q[0], p[1] - q[1]); if (k < d) { d = k; m = id; } } return m; };
const ini = cerca(a), fin = cerca(b); if (!ini || !fin) return null;
const P = pos.get(fin), h = id => Math.hypot(pos.get(id)[0] - P[0], pos.get(id)[1] - P[1]);
const g = new Map([[ini, 0]]), de = new Map(), abiertos = new Set([ini]);
while (abiertos.size) {
let u = null, f = Infinity; for (const id of abiertos) { const k = g.get(id) + h(id); if (k < f) { f = k; u = id; } }
if (u === fin) break; abiertos.delete(u);
for (const e of ady.get(u) || []) { const ng = g.get(u) + e.L; if (ng < (g.get(e.v) ?? Infinity)) { g.set(e.v, ng); de.set(e.v, { u, pts: e.pts }); abiertos.add(e.v); } }
}
if (ini !== fin && !de.has(fin)) return null;
const camino = []; let c = fin; while (c !== ini) { const s = de.get(c); camino.unshift(...s.pts.slice(1)); c = s.u; }
camino.unshift(pos.get(ini)); camino.push(b); return camino;
}
_bosqueDeLuces(B, pol) {
const poste = rgb('#e9edf0'), luz = rgb('#fff1c2'), xs = pol.map(p => p[0]), zs = pol.map(p => p[1]), PASO = 7.5, ALTO = 24, a = 0.2;
const cara = (x, z, y0, y1, nx, nz, col, brillo) => {
const ux = -nz * a, uz = nx * a, cx = x + nx * a, cz = z + nz * a, S = p => [p[0], p[1], Zs(p[2])], ns = [nx, 0, -nz];
const Q = [[cx - ux, y0, cz - uz], [cx + ux, y0, cz + uz], [cx + ux, y1, cz + uz], [cx - ux, y1, cz - uz]].map(S);
for (let [p, q, r] of [[Q[0], Q[1], Q[2]], [Q[0], Q[2], Q[3]]]) {
const e1 = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], e2 = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
if ((e1[1] * e2[2] - e1[2] * e2[1]) * ns[0] + (e1[2] * e2[0] - e1[0] * e2[2]) * ns[1] + (e1[0] * e2[1] - e1[1] * e2[0]) * ns[2] < 0) [q, r] = [r, q];
for (const v of [p, q, r]) { B.pos.push(v[0], v[1], v[2]); B.nor.push(ns[0], ns[1], ns[2]); B.col.push(col[0], col[1], col[2]); B.uv.push(0, 0); B.liso.push(1, brillo); } } };
for (let x = Math.min(...xs) + PASO / 2; x < Math.max(...xs); x += PASO) for (let z = Math.min(...zs) + PASO / 2; z < Math.max(...zs); z += PASO) {
if (!dentroXZ(x, z, pol)) continue;
const y = this.altura(x, z);
for (const [nx, nz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { cara(x, z, y, y + ALTO - 1.2, nx, nz, poste, 0); cara(x, z, y + ALTO - 1.2, y + ALTO, nx, nz, luz, 0.9); }
const yt = y + ALTO, zc = Zs(z);
for (const [p, q, r] of [[[x - a, yt, zc - a], [x - a, yt, zc + a], [x + a, yt, zc + a]], [[x - a, yt, zc - a], [x + a, yt, zc + a], [x + a, yt, zc - a]]])
for (const v of [p, q, r]) { B.pos.push(v[0], v[1], v[2]); B.nor.push(0, 1, 0); B.col.push(luz[0], luz[1], luz[2]); B.uv.push(0, 0); B.liso.push(1, 0.9); }
}
}
_cables(B, x0, z0, T) {
const C = c => rgb(c), acero = C('#8d959c'), gris = C('#c9cdd1'), cable = C('#2b3035'), anden = C('#b7bcc1');
const quad = (a, b, c, d, n, col) => {
const S = p => [p[0], p[1], Zs(p[2])], ns = [n[0], n[1], -n[2]];
for (let [p, q, r] of [[a, b, c], [a, c, d]]) { p = S(p); q = S(q); r = S(r);
const ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2], vx = r[0] - p[0], vy = r[1] - p[1], vz = r[2] - p[2];
if ((uy * vz - uz * vy) * ns[0] + (uz * vx - ux * vz) * ns[1] + (ux * vy - uy * vx) * ns[2] < 0) [q, r] = [r, q];
for (const v of [p, q, r]) { B.pos.push(v[0], v[1], v[2]); B.nor.push(ns[0], ns[1], ns[2]); B.col.push(col[0], col[1], col[2]); B.uv.push(0, 0); B.liso.push(1, 0); } }
};
const caja = (cx, cz, y0, y1, ux, uz, a, b, col, a1 = a, b1 = b) => {
const vx = -uz, vz = ux, P = (s, t, y, ta, tb) => [cx + ux * s * ta + vx * t * tb, y, cz + uz * s * ta + vz * t * tb];
for (const [s, t] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
const n = s ? [ux * s, 0, uz * s] : [vx * t, 0, vz * t], [e0, e1] = s ? [[s, -1], [s, 1]] : [[-1, t], [1, t]];
quad(P(e0[0], e0[1], y0, a, b), P(e1[0], e1[1], y0, a, b), P(e1[0], e1[1], y1, a1, b1), P(e0[0], e0[1], y1, a1, b1), n, col);
}
quad(P(-1, -1, y1, a1, b1), P(1, -1, y1, a1, b1), P(1, 1, y1, a1, b1), P(-1, 1, y1, a1, b1), [0, 1, 0], col);
quad(P(-1, -1, y0, a, b), P(1, -1, y0, a, b), P(1, 1, y0, a, b), P(-1, 1, y0, a, b), [0, -1, 0], col);
};
const adentro = (x, z) => x >= x0 && x < x0 + T && z >= z0 && z < z0 + T;
for (const L of this.cables) {
const A = L.apoyos, techo = C(L.color);
for (let i = 0; i < A.length; i++) {
const p = A[i], o = A[Math.max(0, i - 1)], q = A[Math.min(A.length - 1, i + 1)], l = Math.hypot(q.x - o.x, q.z - o.z) || 1, ux = (q.x - o.x) / l, uz = (q.z - o.z) / l;
if (adentro(p.x, p.z)) {
if (p.estacion) {
for (const [s, t] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) caja(p.x + ux * 10 * s - uz * 6 * t, p.z + uz * 10 * s + ux * 6 * t, p.suelo - 0.5, p.cable + 3, ux, uz, 0.5, 0.5, gris);
caja(p.x, p.z, p.cable - 4.4, p.cable - 3.6, ux, uz, 11, 6.5, anden);
caja(p.x, p.z, p.cable + 3, p.cable + 3.8, ux, uz, 12, 7.5, techo);
} else {
caja(p.x, p.z, p.suelo - 0.5, p.cable + 0.6, ux, uz, 1.3, 1.3, acero, 0.55, 0.55);
caja(p.x, p.z, p.cable + 0.6, p.cable + 1.3, ux, uz, 0.5, 3.0, acero);
}
}
if (i + 1 >= A.length) continue;
const d = Math.hypot(q.x - p.x, q.z - p.z) || 1, vx = -(q.z - p.z) / d, vz = (q.x - p.x) / d, n = Math.max(1, Math.ceil(d / 25));
for (const s of [-2.4, 2.4]) for (let k = 0; k < n; k++) {
const a = [p.x + (q.x - p.x) * k / n + vx * s, p.z + (q.z - p.z) * k / n + vz * s], b = [p.x + (q.x - p.x) * (k + 1) / n + vx * s, p.z + (q.z - p.z) * (k + 1) / n + vz * s];
const r = recorteCuadro(a, b, x0, z0, x0 + T, z0 + T); if (!r) continue;
const ya = p.cable + (q.cable - p.cable) * (k + r[0]) / n, yb = p.cable + (q.cable - p.cable) * (k + r[1]) / n;
const A2 = [a[0] + (b[0] - a[0]) * r[0], a[1] + (b[1] - a[1]) * r[0]], B2 = [a[0] + (b[0] - a[0]) * r[1], a[1] + (b[1] - a[1]) * r[1]];
const w = 0.09;
for (const k of [1, -1]) {
quad([A2[0] - vx * w, ya, A2[1] - vz * w], [B2[0] - vx * w, yb, B2[1] - vz * w], [B2[0] + vx * w, yb, B2[1] + vz * w], [A2[0] + vx * w, ya, A2[1] + vz * w], [0, k, 0], cable);
quad([A2[0], ya - w, A2[1]], [B2[0], yb - w, B2[1]], [B2[0], yb + w, B2[1]], [A2[0], ya + w, A2[1]], [k * vx, 0, k * vz], cable);
}
}
}
}
}
sueloVia(L, x, z) {
const id = this.idSector(x, z), s = id && this.datos.get(id); if (!s) return null;
const T = s.tamano_m || this.idx?.tamano || 500, [x0, z0] = s.origen; let d = Infinity, y = null;
for (let i = 1; i < L.pts.length; i++) {
const a = L.pts[i - 1], b = L.pts[i], r = recorteCuadro(a, b, x0, z0, x0 + T, z0 + T); if (!r) continue;
const A = [a[0] + (b[0] - a[0]) * r[0], a[1] + (b[1] - a[1]) * r[0]], B = [a[0] + (b[0] - a[0]) * r[1], a[1] + (b[1] - a[1]) * r[1]], q = distSeg([x, z], A, B);
if (q.d < d) { d = q.d; y = this._alturaEn(s, ...A) * (1 - q.t) + this._alturaEn(s, ...B) * q.t; }
}
return y;
}
_viaducto(B, x0, z0, T) {
const C = c => rgb(c), losa = C('#b8bec4'), lado = C('#a3a9af'), baranda = C('#cfd4d8'), balasto = C('#5b5f63'), pila = C('#aeb4ba'), riel = C('#3b3f44');
const adentro = (x, z) => [Math.min(x0 + T - 0.01, Math.max(x0 + 0.01, x)), Math.min(z0 + T - 0.01, Math.max(z0 + 0.01, z))];
const suelo = (x, z) => this.altura(...adentro(x, z));
const quad = (a, b, c, d, n, col) => {
const S = p => [p[0], p[1], Zs(p[2])], ns = [n[0], n[1], -n[2]];
for (let [p, q, r] of [[a, b, c], [a, c, d]]) { p = S(p); q = S(q); r = S(r);
const ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2], vx = r[0] - p[0], vy = r[1] - p[1], vz = r[2] - p[2];
if ((uy * vz - uz * vy) * ns[0] + (uz * vx - ux * vz) * ns[1] + (ux * vy - uy * vx) * ns[2] < 0) [q, r] = [r, q];
for (const v of [p, q, r]) { B.pos.push(v[0], v[1], v[2]); B.nor.push(ns[0], ns[1], ns[2]); B.col.push(col[0], col[1], col[2]); B.uv.push(0, 0); B.liso.push(1, 0); } }
};
for (const L of this.rieles) for (let i = 1; i < L.pts.length; i++) {
const A = L.pts[i - 1], Bp = L.pts[i], r = recorteCuadro(A, Bp, x0, z0, x0 + T, z0 + T); if (!r) continue;
const lerp = (u, v, t) => [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t];
const a = lerp(A, Bp, r[0]), b = lerp(A, Bp, r[1]), na0 = lerp(L.nor[i - 1], L.nor[i], r[0]), nb0 = lerp(L.nor[i - 1], L.nor[i], r[1]);
const nn = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; }, na = nn(na0), nb = nn(nb0);
const P = (p, n, off, y) => [p[0] + n[0] * off, y, p[1] + n[1] * off];
if (!L.elevada) {
const ya = suelo(...a) + 0.16, yb = suelo(...b) + 0.16;
for (const s of [-0.72, 0.72]) quad(P(a, na, s - 0.06, ya), P(b, nb, s - 0.06, yb), P(b, nb, s + 0.06, yb), P(a, na, s + 0.06, ya), [0, 1, 0], riel);
continue;
}
const ya = suelo(...a) + VIA_ALTO, yb = suelo(...b) + VIA_ALTO, w = VIA_ANCHO / 2, g = VIA_GRUESO;
this._agregar(this.rejPuente, { a, b, r: w - 0.3, ha: ya, hb: yb }, Math.min(a[0], b[0]) - w, Math.min(a[1], b[1]) - w, Math.max(a[0], b[0]) + w, Math.max(a[1], b[1]) + w);
const v0 = B.pos.length / 3;
quad(P(a, na, -w, ya), P(b, nb, -w, yb), P(b, nb, w, yb), P(a, na, w, ya), [0, 1, 0], losa);
quad(P(a, na, -w, ya - g), P(a, na, w, ya - g), P(b, nb, w, yb - g), P(b, nb, -w, yb - g), [0, -1, 0], lado);
for (const s of [-1, 1]) quad(P(a, na, s * w, ya), P(b, nb, s * w, yb), P(b, nb, s * w, yb - g), P(a, na, s * w, ya - g), [s * na[0], 0, s * na[1]], lado);
for (const s of [-1.9, 1.9]) quad(P(a, na, s - 1.2, ya + 0.04), P(b, nb, s - 1.2, yb + 0.04), P(b, nb, s + 1.2, yb + 0.04), P(a, na, s + 1.2, ya + 0.04), [0, 1, 0], balasto);
for (const e of [-1.9, 1.9]) for (const s of [e - 0.72, e + 0.72]) quad(P(a, na, s - 0.06, ya + 0.16), P(b, nb, s - 0.06, yb + 0.16), P(b, nb, s + 0.06, yb + 0.16), P(a, na, s + 0.06, ya + 0.16), [0, 1, 0], riel);
for (const s of [-1, 1]) for (const k of [1, -1]) { const o = s * (w - 0.15); quad(P(a, na, o, ya), P(b, nb, o, yb), P(b, nb, o, yb + 1.1), P(a, na, o, ya + 1.1), [k * s * na[0], 0, k * s * na[1]], baranda); }
const idv = 'viaducto|' + this.rieles.indexOf(L) + '|' + i, hv = [P(a, na, -w, 0), P(b, nb, -w, 0), P(b, nb, w, 0), P(a, na, w, 0)].map(q => [q[0], q[2]]);
marcarDueño(B, idv, v0); this._tapaDe(idv, hv, Math.min(ya, yb) - g, Math.max(ya, yb) + 1.1);
}
for (const L of this.rieles) if (L.elevada) for (const [px, pz, giro] of L.pilas) {
if (px < x0 || px >= x0 + T || pz < z0 || pz >= z0 + T || this.agua(px, pz)) continue;
const y0 = suelo(px, pz) - 0.5, y1 = suelo(px, pz) + VIA_ALTO - VIA_GRUESO, ux = Math.sin(giro), uz = Math.cos(giro), vx = uz, vz = -ux, a1 = 0.9, a2 = 2.4;
const esq = [[-a1, -a2], [a1, -a2], [a1, a2], [-a1, a2]].map(([u, v]) => [px + ux * u + vx * v, pz + uz * u + vz * v]);
const v0 = B.pos.length / 3;
for (let k = 0; k < 4; k++) { const p = esq[k], q = esq[(k + 1) % 4], mx = (p[0] + q[0]) / 2 - px, mz = (p[1] + q[1]) / 2 - pz, l = Math.hypot(mx, mz) || 1;
quad([p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]], [mx / l, 0, mz / l], pila); }
const idp = 'pila|' + Math.round(px) + '|' + Math.round(pz); marcarDueño(B, idp, v0); this._tapaDe(idp, esq, y0, y1);
}
}
_pistasCargadas() {
const rev = this.revisionDatos ?? this.datos.size;
if (this._pistasN !== rev) { this._pistasN = rev; this._pistas = [];
for (const s of this.datos.values()) for (const t of s.tramos) if (t.tipo === 'pista') for (let i = 1; i < t.puntos.length; i++) this._pistas.push([t.puntos[i - 1], t.puntos[i], t.ancho_m / 2 + 180]); }
return this._pistas;
}
enRecintoAeropuerto(x, zs) { for (const [a, b, r] of this._pistasCargadas()) if (distSeg([x, zs], a, b).d < r) return true; return false; }
pistaCerca(x, zs, r = 12, rumbo = 0) {
let mejor = null;
for (const [a, b, , semi] of this._pistasCargadas()) {
const q = distSeg([x, zs], a, b); if (q.d > semi + r || (mejor && q.d >= mejor.d)) continue;
let ru = Math.atan2(b[0] - a[0], b[1] - a[1]); const d = Math.abs(Math.atan2(Math.sin(ru - rumbo), Math.cos(ru - rumbo)));
if (d > Math.PI / 2) ru += Math.PI;
mejor = { d: q.d, rumbo: Math.atan2(Math.sin(ru), Math.cos(ru)), a, b };
}
return mejor;
}
cargado(x, zs) { const id = this.idSector(x, zs); return !id || this.datos.has(id); }
_aplicarTipologia(o) {
if (o.destino === 'industria' && o.uso !== 'casa') o.uso = 'bodega';
const b0 = this.barrioEn(...o.huella[0]), arteB = b0 && this.arteBarrios ? this.arteBarrios[b0.nombre] : null;
const fam = o.uso === 'bodega' ? 'bodega' : b0 && BARRIOS_VERDES.has(b0.nombre) ? 'torres' : (arteB && FAMILIA_MED[arteB.id]) || (b0 && b0.zona === 0 ? 'centro' : 'ladrillo');
const dada = (o.destino && (this.tipologias.destinos || []).find(t => t.id === o.destino)) || (typeof o.tipologia === 'string' ? this.tipologias.tipologias.find(t => t.id === o.tipologia) : null);
const tp = dada ? { t: dada, fachada: dada.fachadas[hash(o.id) % dada.fachadas.length] } : tipologia(o, fam, this.tipologias, hash(o.id));
o.tipologia = tp ? tp.t.id : null; o._fachada = tp ? tp.fachada : null; if (!tp) return;
o._techo = tp.t.techo;
const A = Math.abs(o.huella.reduce((s, p, i) => { const q = o.huella[(i + 1) % o.huella.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
if (tp.t.remate === 'teja' && o.altura_m <= 9.5 && A <= 350 && o.uso !== 'bodega') o.uso = 'casa';
else if (!dada && tp.t.remate === 'varillas' && o.altura_fuente === 'relleno' && !o.remate && (hash(o.id) & 3) === 0) o.remate = 'varillas';
}
edificios() { const vistos = new Set(), out = []; for (const l of this.rejObs.values()) for (const o of l) if (!vistos.has(o)) { vistos.add(o); out.push(o); } return out; }
edificiosCerca(x, zs, r) { return [...this._cerca(this.rejObs, x, zs, r)]; }
*_cerca(rej, x, zs, r = 0) { const vistos = new Set(); for (let i = Math.floor((x - r) / 40); i <= Math.floor((x + r) / 40); i++) for (let j = Math.floor((zs - r) / 40); j <= Math.floor((zs + r) / 40); j++) { const l = rej.get(i * 100000 + j); if (l) for (const o of l) if (!vistos.has(o)) { vistos.add(o); yield o; } } }
resolver(x, zs, r, y = 0) {
if (this.interior && this.interior.cerca(x, zs)) return this.interior.encerrar(x, zs, r);
let q = this._resolverUna(x, zs, r, y);
for (let i = 1; i < 4 && Math.abs(q[0] - x) + Math.abs(q[1] - zs) > 0.004; i++) { x = q[0]; zs = q[1]; q = this._resolverUna(x, zs, r, y); }
return q;
}
_resolverUna(x, zs, r, y) {
let px = x, pz = zs;
for (const o of this._cerca(this.rejObs, x, zs, r + 2)) {
if (o.abierto || y > (o.techo ?? o.base + o.alto) - 0.3) continue;
const pol = o.huella; let dentroP = dentro([px, pz], pol), mejor = null;
for (let i = 0; i < pol.length; i++) { const a = pol[i], b = pol[(i + 1) % pol.length], { d, t } = distSeg([px, pz], a, b); if (!mejor || d < mejor.d) mejor = { d, a, b, t }; }
if (!dentroP && mejor.d >= r) continue;
const qx = mejor.a[0] + (mejor.b[0] - mejor.a[0]) * mejor.t, qz = mejor.a[1] + (mejor.b[1] - mejor.a[1]) * mejor.t;
let nx = px - qx, nz = pz - qz, l = Math.hypot(nx, nz) || 1e-6; nx /= l; nz /= l;
if (dentroP) { nx = -nx; nz = -nz; }
px = qx + nx * (r + 0.01); pz = qz + nz * (r + 0.01);
}
for (const o of this._cerca(this.rejPiezas, px, pz, r + 1)) {
if (y >= o.piso - SUBE_PIEZA || y < o.abajo - 3) continue;
const pol = o.huella; let dentroP = dentro([px, pz], pol), mejor = null;
for (let i = 0; i < pol.length; i++) { const a = pol[i], b = pol[(i + 1) % pol.length], q = distSeg([px, pz], a, b); if (!mejor || q.d < mejor.d) mejor = { d: q.d, a, b, t: q.t }; }
if (!dentroP && mejor.d >= r) continue;
const qx = mejor.a[0] + (mejor.b[0] - mejor.a[0]) * mejor.t, qz = mejor.a[1] + (mejor.b[1] - mejor.a[1]) * mejor.t;
let nx = px - qx, nz = pz - qz, l = Math.hypot(nx, nz) || 1e-6; nx /= l; nz /= l;
if (dentroP) { nx = -nx; nz = -nz; }
px = qx + nx * (r + 0.01); pz = qz + nz * (r + 0.01);
}
for (const b of this._cerca(this.rejBaranda, px, pz, r + 1)) {
const q = distSeg([px, pz], b.a, b.b); if (q.d >= r + 0.06) continue;
const hb = b.ha + (b.hb - b.ha) * q.t; if (y > hb + (b.alto || 0.85) || y < hb - 2.5) continue;
const qx = b.a[0] + (b.b[0] - b.a[0]) * q.t, qz = b.a[1] + (b.b[1] - b.a[1]) * q.t;
let nx = px - qx, nz = pz - qz, l = Math.hypot(nx, nz);
if (l < 1e-4) { nx = b.n[0]; nz = b.n[1]; l = 1; }
px = qx + nx / l * (r + 0.06); pz = qz + nz / l * (r + 0.06);
}
return [px, pz];
}
tapar(cam, jug) {
if (++this._tapaCuadro % 2 && !this._tapaSucio) return;
const nuevos = new Set(), cx = cam.x, cy = cam.y, cz = -cam.z, px = jug.x, py = jug.y, pz = -jug.z;
const tope = o => Math.max(o.base + o.alto, typeof o.techo === 'number' ? o.techo : -Infinity);
if (CORTE.uActivo.value > 0.5 && Math.hypot(px - cx, py - cy, pz - cz) > 1) {
const h = Math.hypot(px - cx, pz - cz) || 1, sx = -(pz - cz) / h * 0.9, sz = (px - cx) / h * 0.9;
for (const [bx, by, bz] of [[px, py, pz], [px, py - 0.8, pz], [px + sx, py - 0.4, pz + sz], [px - sx, py - 0.4, pz - sz]]) {
const n = Math.ceil(Math.hypot(bx - cx, by - cy, bz - cz) / 0.8);
let celda = null, lista = null, lista2 = null;
for (let k = 1; k < n; k++) {
const t = k / n; if (t > 0.97) break;
const x = cx + (bx - cx) * t, y = cy + (by - cy) * t, z = cz + (bz - cz) * t, c = Math.floor(x / 40) * 100000 + Math.floor(z / 40);
if (c !== celda) { celda = c; lista = this.rejObs.get(c); lista2 = this.rejTapa.get(c); }
for (const L of [lista, lista2]) if (L) for (const o of L) {
const cj = o.caja; if (nuevos.has(o) || x < cj[0] || x > cj[2] || z < cj[1] || z > cj[3] || y > tope(o) + 0.3 || y < o.base - 1) continue;
if (dentroXZ(x, z, o.huella)) nuevos.add(o);
}
}
}
for (const o of this._cerca(this.rejObs, px, pz, 0)) if (py - 1 < tope(o) && py + 1 > o.base && dentroXZ(px, pz, o.huella)) nuevos.add(o);
}
for (const o of this._tapados) if (!nuevos.has(o)) this._marcarTapa(o, TAPA_VE);
for (const o of nuevos) if (this._tapaSucio || !this._tapados.has(o)) this._marcarTapa(o, TAPA_OCULTO);
this._tapados = nuevos; this._tapaSucio = false;
}
_marcarTapa(o, v) {
const g = o.sector && this.sectores.get(o.sector); if (!g) return;
for (const m of g.children) {
const geo = m.geometry, r = geo?.userData?.dueños?.get(o.id), a = geo?.attributes?.aTapa; if (!r || !a || a.array[r[0][0]] === v) continue;
for (const [v0, v1] of r) a.array.fill(v, v0, v1);
a.needsUpdate = true;
}
}
_bordes(s, g) { const it = this._bordesPorPartes(s, g); let r; do r = it.next(); while (!r.done); }
*_bordesPorPartes(s, g) {
if (g.userData.bordes) return; g.userData.bordes = true;
let tPaso = performance.now();
const R = this._calzadasDe(s); if (performance.now() - tPaso > 6) { const sc = this._sectorConstruyendo; this._sectorConstruyendo = null; yield; tPaso = performance.now(); this._sectorConstruyendo = sc; }
const G = rejillaPisable(R), mm = new Malla(), mmLosa = new Malla(); if (performance.now() - tPaso > 6) { const sc = this._sectorConstruyendo; this._sectorConstruyendo = null; yield; tPaso = performance.now(); this._sectorConstruyendo = sc; }
const pinta = this._pinturaCiclo(s); if (performance.now() - tPaso > 6) { const sc = this._sectorConstruyendo; this._sectorConstruyendo = null; yield; tPaso = performance.now(); this._sectorConstruyendo = sc; }
const alt = (x, zs) => { const id = this.idSector(x, zs); if (id && !this.datos.has(id)) return null; return this._alturaEn(id ? this.datos.get(id) : s, x, zs); };
let barandas = 0, muros = 0, andenes = 0;
for (const t of s.tramos) {
if (performance.now() - tPaso > 6) { const sc = this._sectorConstruyendo; this._sectorConstruyendo = null; yield; tPaso = performance.now(); this._sectorConstruyendo = sc; }
if (t.red !== 'vial' || AEROPUERTO[t.tipo] || t.nivel || t.puntos.length < 2) continue;
const n0 = this.nodos.get(t.desde); if (!n0) continue;
const p30 = alturasTramo(t, n0.altura_m), viva = this._aNivel(t, p30, s), p3t = viva ? viva.q : p30, sube = conAndenAlto(t) ? ANDEN_ALTO : 0;
if (sube) andenes += this._anden(mm, t, p3t, R, pinta, mmLosa);
const b = bordesDeVia(viva ? p3t.map(p => [p[0], p[2]]) : t.puntos, p3t, t.ancho_m / 2, alt, (x, zs, y) => enOtraPisable(G, x, zs, y, t));
for (const w of b.muros) for (let i = 1; i < w.puntos.length; i++) {
const a = w.puntos[i - 1], c = w.puntos[i];
mm.quad([a[0], a[1], -a[2]], [c[0], c[1], -c[2]], [c[0], c[3], -c[2]], [a[0], a[3], -a[2]], '#9d968b');
muros += Math.hypot(c[0] - a[0], c[2] - a[2]);
}
for (const { lado, puntos: q } of b.barandas) {
const sobre = q.map(p => [p[0], p[1] + 0.07 + sube, p[2]]);
tablero(mm, sobre, 0.08, 0.85, 0.3, '#c9cfd6');
const L = largo(sobre);
for (let d = 0; d <= L + 0.01; d += L / Math.max(1, Math.round(L / 2.5))) { const p = enS(sobre, d); mm.caja(p[0], p[1] + 0.4, -p[2], 0.09, 0.8, 0.09, '#7b838c'); }
for (let i = 1; i < q.length; i++) {
const A = [q[i - 1][0], q[i - 1][2]], B = [q[i][0], q[i][2]], dx = B[0] - A[0], dz = B[1] - A[1], l = Math.hypot(dx, dz); if (!l) continue;
const n = [lado * dz / l, -lado * dx / l];
this._agregar(this.rejBaranda, { a: A, b: B, ha: q[i - 1][1] + 0.07 + sube, hb: q[i][1] + 0.07 + sube, n }, Math.min(A[0], B[0]) - 1, Math.min(A[1], B[1]) - 1, Math.max(A[0], B[0]) + 1, Math.max(A[1], B[1]) + 1);
barandas += l;
}
}
}
if (performance.now() - tPaso > 6) { const sc = this._sectorConstruyendo; this._sectorConstruyendo = null; yield; tPaso = performance.now(); this._sectorConstruyendo = sc; }
this.stats.barandas_m = (this.stats.barandas_m || 0) + barandas; this.stats.muros_m = (this.stats.muros_m || 0) + muros; this.stats.andenes_m = (this.stats.andenes_m || 0) + andenes;
if (mm.v.length) { const m = new THREE.Mesh(mm.geometria(), this.mat.plano); m.name = 'bordes'; m.receiveShadow = true; g.add(m); }
if (mmLosa.v.length) {
const gl = mmLosa.geometria(), vias = g.getObjectByName('vias');
if (vias) { const viejo = vias.geometry; vias.geometry = unirGeometrias(viejo, gl, 2); viejo.dispose(); gl.dispose(); }
else { const m = new THREE.Mesh(gl, this.mat.losa); m.name = 'losas'; m.receiveShadow = true; g.add(m); }
}
if (pinta) this._colgarPintura(g, pinta);
}
_pinturaCiclo(s) {
const T = s.tamano_m || this.idx.tamano, x0 = s.origen[0] - 20, z0 = s.origen[1] - 20, x1 = s.origen[0] + T + 20, z1 = s.origen[1] + T + 20;
const lista = [s], falta = new Set(), tris = [], borde = rgb(BORDE_CICLO), verde = rgb(CICLORRUTA), linea = rgb(LINEA_CICLO);
for (const e of this.idx.cerca(s.origen[0] + T / 2, s.origen[1] + T / 2, T * 1.6)) { if (e.id === s.id) continue; const d = this.datos.get(e.id); if (d) lista.push(d); else falta.add(e.id); }
const una = (a, b, d, c, dz, capa) => {
const caja = [Math.min(a[0], b[0], d[0]), Math.min(a[2], b[2], d[2]), Math.max(a[0], b[0], d[0]), Math.max(a[2], b[2], d[2])];
if (caja[0] > x1 || caja[2] < x0 || caja[1] > z1 || caja[3] < z0) return;
tris.push({ p: [[a[0], a[2]], [b[0], b[2]], [d[0], d[2]]], h: (a[1] + b[1] + d[1]) / 3, c, dz, capa, caja, marca: 0 });
};
const meter = (pts, ancho, c, dz, capa, guias = null, saltar = null) => {
const { L, R } = bordesCinta(pts, ancho, 0, 0, guias);
for (let i = 1; i < pts.length; i++) { if (saltar && saltar(i)) continue; una(L[i - 1], R[i - 1], R[i], c, dz, capa); una(L[i - 1], R[i], L[i], c, dz, capa); }
};
for (const d of lista) for (const t of d.tramos) {
if (t.red !== 'ciclovia' || t.nivel || t.puntos.length < 2 || !(t.ancho_m > 0)) continue;
let a0 = Infinity, b0 = Infinity, a1 = -Infinity, b1 = -Infinity;
for (const p of t.puntos) { a0 = Math.min(a0, p[0]); b0 = Math.min(b0, p[1]); a1 = Math.max(a1, p[0]); b1 = Math.max(b1, p[1]); }
if (a0 > x1 + t.ancho_m || a1 < x0 - t.ancho_m || b0 > z1 + t.ancho_m || b1 < z0 - t.ancho_m) continue;
let pv = t._pv;
if (!pv) { const n0 = this.nodos.get(t.desde); if (!n0) continue; const p3 = alturasTramo(t, n0.altura_m), td = this._aNivel(t, p3, d); pv = td ? td.q : p3; }
const cq = this._trazoCiclo(t, pv, d);
hilosBorde(cq, 0, (a, b, d) => una(a, b, d, borde, 0.01, 0)); meter(cq.pts, cq.anchos, verde, 0.025, 1, cq.guias, cq.salta);
for (const r of cq.rayas) for (const tr of trazos(r, 3, 4)) meter(tr, 0.14, linea, 0.03, 2);
}
return tris.length || falta.size ? new PinturaCiclo(tris, falta) : null;
}
_colgarPintura(g, P) {
const viejo = g.userData.pinturaMalla; if (viejo) { g.remove(viejo); viejo.geometry.dispose(); g.userData.pinturaMalla = null; }
const out = P.unir();
if (out.pos.length) { const m = new THREE.Mesh(geometriaDe(out), this.mat.via); m.name = 'ciclo-anden'; m.receiveShadow = true; g.add(m); g.userData.pinturaMalla = m; }
g.userData.pintura = P.losas && P.falta.size ? { losas: P.losas, falta: P.falta } : null;
}
_repintarCiclo(s, g) {
const v = g.userData.pintura; if (!v) return;
const P = this._pinturaCiclo(s) || new PinturaCiclo([], new Set()), L = v.losas;
for (let i = 0; i < L.length; i += 12) P.losa([L[i], L[i + 1], L[i + 2]], [L[i + 3], L[i + 4], L[i + 5]], [L[i + 6], L[i + 7], L[i + 8]], [L[i + 9], L[i + 10], L[i + 11]]);
this._colgarPintura(g, P);
}
_anden(mm, t, p3, R, pinta = null, mmLosa = mm) {
const c = this._cortesAnden(t), s0 = Math.max(0, c.s0), s1 = Math.min(c.L, c.s1); if (s1 - s0 < 0.5) return 0;
const rc = t.calzada_m / 2, ro = t.ancho_m / 2, mitad = (rc + ro) / 2, fuera = new Set([t]);
const m0 = t.puntos[Math.floor(t.puntos.length / 2)], losa = andenDe(this.zonaEn(m0[0], m0[1])), bordillo = '#d6d2c8', costado = '#a8a398';
const marcas = new Set([s0, s1, Math.min(s1, c.s0 + ANDEN_RAMPA), Math.max(s0, c.s1 - ANDEN_RAMPA)]);
let acc = 0; for (let i = 1; i < t.puntos.length; i++) { acc += Math.hypot(t.puntos[i][0] - t.puntos[i - 1][0], t.puntos[i][1] - t.puntos[i - 1][1]); if (acc > s0 && acc < s1) marcas.add(acc); }
const base = [...marcas].filter(s => s >= s0 && s <= s1).sort((a, b) => a - b), ss = [];
for (let i = 0; i < base.length; i++) {
if (i) {
const a = base[i - 1], b = base[i], P = enS(p3, a), Q = enS(p3, b), m = ro + 0.6;
if (hayOtraCalzada(R, Math.min(P[0], Q[0]) - m, Math.min(P[2], Q[2]) - m, Math.max(P[0], Q[0]) + m, Math.max(P[2], Q[2]) + m, fuera)) for (let k = 1, n = Math.ceil((b - a) / 1.2); k < n; k++) ss.push(a + (b - a) * k / n);
}
ss.push(base[i]);
}
const P = ss.map(s => enS(p3, s)), n = P.length; if (n < 2) return 0;
const nor = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1; return [-dz / l, dx / l]; });
const arriba = ss.map(s => 0.1 + ANDEN_ALTO * rampaAnden(s, c)), sube = i => arriba[i] > 0.105;
let metros = 0;
for (const sx of [-1, 1]) {
const sep = P.map((p, i) => { const ux = nor[i][1], uz = -nor[i][0];
for (let d = rc + 0.5; d <= rc + SEPARADOR_MAX; d += 0.5) if (calzadaParalela(R, p[0] + nor[i][0] * sx * d, p[2] + nor[i][1] * sx * d, p[1] + 0.1, fuera, ux, uz)) return Math.max(rc + 0.2, (rc + d - 0.25) / 2);
return 0; });
const ok = P.map((p, i) => sep[i] > 0 || !enOtraCalzada(R, p[0] + nor[i][0] * sx * mitad, p[2] + nor[i][1] * sx * mitad, p[1] + 0.1, fuera));
const fin = i => sep[i] || ro;
const en = (i, o, dy) => [P[i][0] + nor[i][0] * sx * o, P[i][1] + dy, -(P[i][2] + nor[i][1] * sx * o)];
const enMapa = (i, o, dy) => [P[i][0] + nor[i][0] * sx * o, P[i][1] + dy, P[i][2] + nor[i][1] * sx * o];
const haciaEje = i => [-nor[i][0] * sx, 0, nor[i][1] * sx], haciaFuera = i => [nor[i][0] * sx, 0, -nor[i][1] * sx], adelante = i => [nor[i][1], 0, nor[i][0]];
let corrida = null;
const cerrar = () => {
if (corrida && corrida.ida.length > 1) {
const huella = [...corrida.ida, ...corrida.vuelta.reverse()], xs = huella.map(q => q[0]), zs = huella.map(q => q[1]);
const caja = [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)];
this._agregar(this.rejPiezas, { id: 'sep:' + t.id, huella, libre: [], caja, piso: (corrida.lo + corrida.hi) / 2, abajo: corrida.lo - 0.3 }, caja[0], caja[1], caja[2], caja[3]);
}
corrida = null;
};
for (let i = 0; i < n; i++) {
const y = P[i][1] + arriba[i];
if (ok[i] && sep[i] > 0 && sube(i)) {
if (corrida && Math.max(corrida.hi, y) - Math.min(corrida.lo, y) > 0.2) { const a = corrida.ida.at(-1), b = corrida.vuelta.at(-1); cerrar(); corrida = { ida: [a], vuelta: [b], lo: y, hi: y }; }
if (!corrida) corrida = { ida: [], vuelta: [], lo: y, hi: y };
const a = enMapa(i, rc, 0), b = enMapa(i, sep[i], 0); corrida.ida.push([a[0], a[2]]); corrida.vuelta.push([b[0], b[2]]);
corrida.lo = Math.min(corrida.lo, y); corrida.hi = Math.max(corrida.hi, y);
} else cerrar();
}
cerrar();
for (let i = 0; i < n; i++) {
if (!ok[i]) continue;
if (sube(i) && (i === 0 || !ok[i - 1])) { const h = adelante(i); caraHacia(mm, en(i, rc, 0.1), en(i, fin(i), -0.05), en(i, fin(i), arriba[i]), en(i, rc, arriba[i]), bordillo, [-h[0], 0, -h[2]]); }
if (i === n - 1 || !ok[i + 1]) { if (sube(i)) caraHacia(mm, en(i, rc, 0.1), en(i, fin(i), -0.05), en(i, fin(i), arriba[i]), en(i, rc, arriba[i]), bordillo, adelante(i)); continue; }
if (!sube(i) && !sube(i + 1)) continue;
const esSep = sep[i] > 0 || sep[i + 1] > 0;
if (esSep) caraHacia(mm, en(i, rc, arriba[i]), en(i + 1, rc, arriba[i + 1]), en(i + 1, fin(i + 1), arriba[i + 1]), en(i, fin(i), arriba[i]), SEPARADOR, [0, 1, 0]);
else {
caraHacia(mmLosa, en(i, rc, arriba[i]), en(i + 1, rc, arriba[i + 1]), en(i + 1, ro, arriba[i + 1]), en(i, ro, arriba[i]), losa, [0, 1, 0]);
if (pinta) pinta.losa(enMapa(i, rc, arriba[i]), enMapa(i + 1, rc, arriba[i + 1]), enMapa(i + 1, ro, arriba[i + 1]), enMapa(i, ro, arriba[i]));
}
caraHacia(mm, en(i, rc, 0.1), en(i + 1, rc, 0.1), en(i + 1, rc, arriba[i + 1]), en(i, rc, arriba[i]), bordillo, haciaEje(i));
if (!esSep) caraHacia(mm, en(i, ro, arriba[i]), en(i + 1, ro, arriba[i + 1]), en(i + 1, ro, -0.05), en(i, ro, -0.05), costado, haciaFuera(i));
metros += Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][2] - P[i][2]);
}
}
return metros;
}
cajasCerca(x, zs, r = 70) {
const out = [];
for (const o of this._cerca(this.rejObs, x, zs, r)) out.push({ minX: o.caja[0], maxX: o.caja[2], minZ: Zs(o.caja[3]), maxZ: Zs(o.caja[1]), maxY: o.base + o.alto });
return out;
}
ciclovíaCerca(x, zs, r = 6) {
let mejor = null;
for (const c of this._cerca(this.rejCiclo, x, zs, r)) { const { d, t } = distSeg([x, zs], c.a, c.b); if (d < r && (!mejor || d < mejor.d)) mejor = { d, t, tramo: c.tramo, i: c.i }; }
return mejor;
}
actualizar(x, zs, presupuestoMs = 9) {
const t0 = performance.now();
if (!this._sel || this._sel.radio !== this.radio || Math.hypot(x - this._sel.x, zs - this._sel.z) > 8) {
const quiero = this.idx.cerca(x, zs, this.radio + this.idx.tamano * 0.72).map(s => ({ s, d: Math.hypot(s.x - x, s.z - zs) })).filter(o => o.d < this.radio + this.idx.tamano * 0.72) .sort((a, b) => a.d - b.d);
this._sel = { x, z: zs, radio: this.radio, quiero, ids: new Set(quiero.map(o => o.s.id)), solicitados: dependenciasDirectas(this.idx.porId, quiero.map(o=>o.s.id)) };
}
const { quiero, solicitados } = this._sel;
for (const id of solicitados) if (!this.datos.has(id) && !this.pendientes.has(id) && this.pendientes.size < 3 && (this._reintentos.get(id)||0) <= t0) this._pedir(id).catch(()=>{ this._reintentos.set(id,performance.now()+8000); });
let sigue = true;
if (this._enObra) { if (!this._sel.ids.has(this._enObra.id)) this._abortarObra(); else sigue = this._avanzarObra(t0, presupuestoMs); }
if (sigue) for (const { s, d } of quiero) {
const conDecorado = d < this.idx.tamano * 0.72 + this.detalleExtra;
const hecho = this.sectores.get(s.id);
if (this.datos.has(s.id) && nodosDisponibles(this.datos.get(s.id),this.nodos) && (!hecho || (conDecorado && !hecho.decorado))) {
if (hecho && conDecorado && !hecho.decorado) { this._enObra = { id: s.id, g: hecho, gen: this._obraDetalle(s.id, hecho), detalle: true }; if (!this._avanzarObra(t0, presupuestoMs)) break; }
else { this._iniciarObra(s.id, conDecorado); if (!this._avanzarObra(t0, presupuestoMs)) break; }
if (performance.now() - t0 > presupuestoMs) break;
}
}
if (this._revPintura !== this._revNodos) {
this._revPintura = this._revNodos;
for (const [id, g] of this.sectores) { const v = g.userData.pintura; if (v && this.datos.has(id) && [...v.falta].some(k => this.datos.has(k))) this._repintarCiclo(this.datos.get(id), g); }
}
for (const [id, g] of this.sectores) { const e = this.idx.porId.get(id); if (!e || Math.hypot(e.x - x, e.z - zs) > this.radio + this.idx.tamano * 1.4) this._liberar(id); }
if (++this._purga % 60 === 0) {
const lejos = this.radio + 1500;
for (const [id, d] of this.datos) {
if (this.sectores.has(id) || this.pendientes.has(id) || this._enObra?.id === id || this._protegidos.has(id)) continue;
const e = this.idx.porId.get(id); if (e && Math.hypot(e.x - x, e.z - zs) <= lejos) continue;
this.datos.delete(id); this._indexar(d, false); this.revisionDatos++; for (const n of d.nodos) if (this.nodos.get(n.id) === n) this.nodos.delete(n.id);
}
}
const cam = CORTE.uCam.value, jug = CORTE.uJug.value, rc = CORTE.uRad.value + 12, corteActivo = CORTE.uActivo.value > 0.5, mitad = this.idx.tamano / 2;
const fx0 = Math.min(cam.x, jug.x) - rc, fx1 = Math.max(cam.x, jug.x) + rc, fz0 = Math.min(-cam.z, -jug.z) - rc, fz1 = Math.max(-cam.z, -jug.z) + rc;
for (const [id, g] of this.sectores) {
const d = this.idx.distanciaA(id, x, zs), e = this.idx.porId.get(id);
this._verTrozos(g.userData.fachadas, x, zs, d, this.denso ? 100 : 160);
const conFantasma = corteActivo && !!e && e.x + mitad > fx0 && e.x - mitad < fx1 && e.z + mitad > fz0 && e.z - mitad < fz1;
for (const f of g.userData.fantasmas || []) f.visible = conFantasma;
const cj = g.userData.caja, corta = conFantasma || (corteActivo && !!cj && cj[2] > fx0 && cj[0] < fx1 && cj[3] > fz0 && cj[1] < fz1);
if (g.userData.cerca !== corta || g.userData.nHijos !== g.children.length) this._materialCorte(g, corta);
this._verTrozos(g.userData.decoradoMalla, x, zs, d, this.decoradoHasta);
if (g.decorado && d > this.liberarDetalleHasta) {
for (const m of [...(g.userData.fachadas || []), g.userData.decoradoMalla]) if (m) { g.remove(m); m.traverse(o => o.geometry?.dispose()); }
g.userData.fachadas = null; g.userData.decoradoMalla = null; g.userData.proyectan = (g.userData.proyectan || []).filter(m => m.parent);
g.decorado = false; g.userData.decorado = false; this._soltarSemaforos(id); this._soltarUtileria(id);
}
const sombra = d < this.sombraHasta;
if (g.userData.sombra !== sombra) { for (const m of g.userData.proyectan || []) m.castShadow = sombra; g.userData.sombra = sombra; }
}
this.stats.ms = performance.now() - t0;
}
_verTrozos(obj, x, zs, d, limite) {
if (!obj) return;
const lista = Array.isArray(obj) ? obj : obj.isGroup ? obj.children : [obj];
for (const m of lista) { const c = m.userData.caja; m.visible = (c ? Math.hypot(Math.max(c[0] - x, 0, x - c[2]), Math.max(c[1] - zs, 0, zs - c[3])) : d) < limite; }
}
async asegurar(x, zs, alAvanzar = null) {
const id = this.idSector(x, zs);
const cerca = this.idx.cerca(x, zs, 520).map(s => s.id);
const iniciales=[...new Set([id,...cerca].filter(Boolean))], suyos = new Set(iniciales), total = iniciales.length * 2;
let listos = 0; const avisar = () => { if (alAvanzar) alAvanzar(Math.min(1, listos / total)); };
const deps = dependenciasDirectas(this.idx.porId,iniciales);
for (const k of deps) this._protegidos.set(k, (this._protegidos.get(k) || 0) + 1);
try {
await Promise.all(deps.map(k=>this._pedir(k).then(r => { if (suyos.has(k)) { listos++; avisar(); } return r; })));
for (const k of iniciales) {
if (!this.sectores.has(k)) {
if (!nodosDisponibles(this.datos.get(k),this.nodos)) throw Error('Sector con nodos viales faltantes: '+k);
const e = this.idx.porId.get(k), d = e ? Math.hypot(e.x - x, e.z - zs) : 0;
this._construir(k, d < this.idx.tamano * 0.72 + this.detalleExtra);
if (alAvanzar) await new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)));
}
listos++; avisar();
}
} finally { for (const k of deps) { const n = (this._protegidos.get(k) || 1) - 1; if (n > 0) this._protegidos.set(k, n); else this._protegidos.delete(k); } }
}
_pedir(id) {
if (this.datos.has(id)) return Promise.resolve(this.datos.get(id));
if (this._promesas?.[id]) return this._promesas[id];
this._promesas = this._promesas || {};
this.pendientes.add(id);
const url=this.idx.porId.get(id)?.url; if (!url) {this.pendientes.delete(id);return Promise.reject(Error('Sector desconocido: '+id));}
return (this._promesas[id] = fetch(this.base + url).then(r => {if(!r.ok)throw Error('Sector '+id+': '+r.status);return r.json();}).then(s => {s=decodificar(s);if(s.id!==id||!Array.isArray(s.nodos)||!Array.isArray(s.tramos))throw Error('Sector inválido: '+id); if(this._estorbosCancha)s._estorbos=this._estorbosCerca(s); const sem=this.semaforosExtra?.get(id); if(sem)for(const n of s.nodos)if(sem.has(n.id))n.cruce='semaforo'; {const viejo=this.datos.get(id);if(viejo)this._indexar(viejo,false);} this.datos.set(id,s); this._indexar(s, true); this.revisionDatos++; for(const n of s.nodos)this.nodos.set(n.id,n); for(const t of s.tramos)if(t.nivel){(this._nodosFijos||(this._nodosFijos=new Set())).add(t.desde);this._nodosFijos.add(t.hasta);} this._reintentos.delete(id);return s;}).finally(()=>{this.pendientes.delete(id);delete this._promesas[id];}));
}
_liberar(id) {
const g = this.sectores.get(id); if (!g) return;
g.traverse(o => { if (o.isMesh && o.geometry && !o.userData.compartida) o.geometry.dispose(); });
this.raiz.remove(g); this.sectores.delete(id);
this.registro.borrar(id); this.nObs-=g.userData.obstaculos||0; this.revisionObs++;
this.stats.triangulos=Math.max(0,this.stats.triangulos-(g.userData.tri||0));
this.semaforos=this.semaforos.filter(s=>s.sector!==id);
for (const [k,f] of this.faroles) if (f[4]===id) this.faroles.delete(k);
this._soltarSemaforos(id); this._soltarUtileria(id);
this.aspas=this.aspas.filter(a=>a.parent!==g);
}
_bajoViaducto(s) {
const T0 = s.tamano_m || this.idx.tamano, SX0 = s.origen[0], SZ0 = s.origen[1], ejes = [];
for (const L of this.rieles || []) if (L.elevada) for (let i = 1; i < L.pts.length; i++) { const a = L.pts[i - 1], b = L.pts[i]; if (recorteCuadro(a, b, SX0 - 20, SZ0 - 20, SX0 + T0 + 20, SZ0 + T0 + 20)) ejes.push([a, b]); }
return o => { if (!ejes.length || o.hito) return false; for (const [a, b] of ejes) { for (const p of o.huella) if (distSeg(p, a, b).d < VIA_ANCHO / 2 + 2) return true; const L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let d = 0; d <= L; d += 4) { const t = d / L; if (dentroXZ(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, o.huella)) return true; } } return false; };
}
_esEspecial(o) { return !!(this.piezasValle?.objetos[o.id] || (o.hito && (HITOS[o.id] || o.id.startsWith('molino') || o.id.startsWith('hangar')))); }
_opcionesEdificio(o) {
const b0 = this.barrioEn(...o.huella[0]), zona = this.zonas.zonas[b0 ? b0.zona : 0], arteB = b0 && this.arteBarrios ? this.arteBarrios[b0.nombre] : null;
const opciones = o.estilo === 'deco_tropical' ? PASTEL : arteB ? arteB.fachadas : [zona.escenario[3], zona.via[1], zona.escenario[2], zona.via[3]];
let tinte = rgb(opciones[hash(o.id) % opciones.length]);
let techo = o.estilo === 'deco_tropical' ? rgb('#efe9dc') : arteB ? rgb(arteB.techo) : mezclar(rgb(zona.escenario[1]), [0.5, 0.5, 0.5], 0.3);
if (this.denso) {
const fam = o.uso === 'bodega' ? 'bodega' : b0 && BARRIOS_VERDES.has(b0.nombre) ? 'torres' : (arteB && FAMILIA_MED[arteB.id]) || (b0 && b0.zona === 0 ? 'centro' : 'ladrillo');
const P = MEDELLIN[fam], hh = hash(o.id); tinte = rgb(P[hh % P.length]); techo = rgb(AZOTEAS[(hh >>> 5) % AZOTEAS.length]);
if (o._fachada) { tinte = rgb(o._fachada); techo = rgb(o._techo); }
}
const suelo = (x, z) => (this.datos.has(this.idSector(x, z)) ? this.altura(x, z) : o.base_m);
return { tinte, techo, Zs, azar: azar(hash(o.id) ^ 0x5bd1e995), suelo, anden: mezclar(rgb(zona.via[1]), [0.45, 0.45, 0.45], 0.14) };
}
_medianeras(s, dibuja) {
if (s._ciegas) return s._ciegas;
const C = 4, rej = new Map(), lados = [], out = new Map();
const celdas = (a, l, tx, tz, f) => { const n = Math.max(1, Math.ceil(l / (C / 2))), vistas = new Set(); for (let k = 0; k <= n; k++) { const t = l * k / n, key = Math.floor((a[0] + tx * t) / C) * 100003 + Math.floor((a[1] + tz * t) / C); if (!vistas.has(key)) { vistas.add(key); f(key); } } };
for (const o of s.objetos) {
if (!dibuja(o)) continue;
const hp = o.huella, n = hp.length, cx = hp.reduce((a, p) => a + p[0], 0) / n, cz = hp.reduce((a, p) => a + p[1], 0) / n, techo = o.base_m + o.altura_m - 1;
for (let i = 0; i < n; i++) {
const a = hp[i], b = hp[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.5) continue;
const L = { o, i, a, l, tx: (b[0] - a[0]) / l, tz: (b[1] - a[1]) / l, cx, cz, techo }; lados.push(L);
celdas(a, l, L.tx, L.tz, key => { let arr = rej.get(key); if (!arr) rej.set(key, arr = []); arr.push(L); });
}
}
for (const L of lados) {
const cand = new Set(); celdas(L.a, L.l, L.tx, L.tz, key => { for (const M of rej.get(key) || []) if (M.o !== L.o) cand.add(M); });
if (!cand.size) continue;
const lado = (px, pz) => (px - L.a[0]) * L.tz - (pz - L.a[1]) * L.tx, propio = Math.sign(lado(L.cx, L.cz)), tramos = [];
for (const M of cand) {
if (Math.abs(L.tx * M.tx + L.tz * M.tz) < 0.985) continue;
const bx = M.a[0] + M.tx * M.l, bz = M.a[1] + M.tz * M.l;
if (Math.abs(lado(M.a[0], M.a[1])) > 0.4 || Math.abs(lado(bx, bz)) > 0.4) continue;
if (Math.sign(lado(M.cx, M.cz)) === propio) continue;
const u0 = (M.a[0] - L.a[0]) * L.tx + (M.a[1] - L.a[1]) * L.tz, u1 = (bx - L.a[0]) * L.tx + (bz - L.a[1]) * L.tz;
const lo = Math.max(0, Math.min(u0, u1)), hi = Math.min(L.l, Math.max(u0, u1)); if (hi - lo > 0.05) tramos.push([lo, hi, M.techo]);
}
if (!tramos.length) continue;
tramos.sort((p, q) => p[0] - q[0]);
let cubierto = 0, fin = 0, techo = Infinity;
for (const [lo, hi, t] of tramos) { techo = Math.min(techo, t); if (hi > fin) { cubierto += hi - Math.max(lo, fin); fin = hi; } }
if (cubierto >= L.l - 0.6) { let arr = out.get(L.o.id); if (!arr) out.set(L.o.id, arr = []); arr[L.i] = techo; }
}
s._ciegas = out; return out;
}
_ponerFachadas(g, s, Ds, nT) {
g.userData.fachadas = [];
Ds.forEach((Dk, k) => {
if (!Dk.pos.length) return;
const m = new THREE.Mesh(geometriaArq(Dk), this.mat.edificio); m.name = 'fachadas'; m.receiveShadow = true; m.visible = false; g.add(m); g.userData.fachadas.push(m);
if (nT > 1) { const T = s.tamano_m || this.idx.tamano, i = k % nT, j = Math.floor(k / nT); m.userData.caja = [s.origen[0] + i * T / nT, s.origen[1] + j * T / nT, s.origen[0] + (i + 1) * T / nT, s.origen[1] + (j + 1) * T / nT]; }
});
}
*_obraDetalle(id, g) {
const s = this.datos.get(id); if (!s) return;
let tPaso = performance.now();
const T = s.tamano_m || this.idx.tamano, nT = T > 300 ? 2 : 1, Ds = Array.from({ length: nT * nT }, nuevoBufer);
const cuadrante = (x, zs) => Math.min(nT - 1, Math.max(0, Math.floor((x - s.origen[0]) / T * nT))) + nT * Math.min(nT - 1, Math.max(0, Math.floor((zs - s.origen[1]) / T * nT)));
const lejano = !!g.userData.lejano, B = lejano ? nuevoBufer() : NADA, bajoViaducto = this._bajoViaducto(s);
const dibuja = o => !bajoViaducto(o) && !this.despejes?.has(o.id) && !this._esEspecial(o), ciegas = this._medianeras(s, dibuja);
for (const o of s.objetos) {
if (performance.now() - tPaso > 6) { yield; tPaso = performance.now(); }
if (!dibuja(o)) continue;
const ligero = this.denso && Math.abs(areaHuella(o.huella)) < 400, { soloLocales, conD } = detalleDe(o, ligero);
let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity; for (const p of o.huella) { x0 = Math.min(x0, p[0]); z0 = Math.min(z0, p[1]); x1 = Math.max(x1, p[0]); z1 = Math.max(z1, p[1]); }
const Dq = !conD ? NADA : Ds[cuadrante((x0 + x1) / 2, (z0 + z1) / 2)], b0 = B === NADA ? 0 : B.pos.length / 3, d0 = Dq === NADA ? 0 : Dq.pos.length / 3;
armarEdificio(B, o, { ...this._opcionesEdificio(o), ciegas: ciegas.get(o.id), soloLocales }, Dq);
marcarDueño(B, o.id, desde(o._libreB, b0)); marcarDueño(Dq, o.id, desde(o._libreD, d0));
}
yield;
if (this.sectores.get(id) !== g) return;
if (lejano) {
const m = g.children.find(c => c.name === 'edificios');
if (m) {
const viejo = m.geometry, n = viejo.attributes.position.count, ini = Math.min(n, g.userData.inicioExtras ?? n), inicio = B.pos.length / 3;
const copiar = (nombre, k, A) => { const a = viejo.attributes[nombre].array; for (let i = ini * k; i < n * k; i++) A.push(a[i]); };
copiar('position', 3, B.pos); copiar('normal', 3, B.nor); copiar('color', 3, B.col); copiar('uv', 2, B.uv); copiar('aLiso', 2, B.liso);
for (const [dueño, rs] of viejo.userData.dueños || []) for (const [v0, v1] of rs) if (v0 >= ini) (B.dueños || (B.dueños = [])).push([v0 - ini + inicio, v1 - ini + inicio, dueño]);
const nuevo = geometriaArq(B); for (const c of g.children) if (c.geometry === viejo) c.geometry = nuevo;
viejo.dispose(); g.userData.inicioExtras = inicio;
}
g.userData.lejano = false;
}
if (!g.userData.fachadas?.length) this._ponerFachadas(g, s, Ds, nT);
this._tapaSucio = true;
yield;
if (this.sectores.get(id) !== g) return;
if (this._enObra) this._enObra.critico = true;
this._sectorConstruyendo = id;
try { yield* this._bordesPorPartes(s, g); } finally { this._sectorConstruyendo = null; }
if (this._enObra) this._enObra.critico = false;
yield;
if (this.sectores.get(id) !== g) return;
this._sectorConstruyendo = id;
try {
if (this._enObra) this._enObra.critico = true;
const d = yield* this._decoradoPorPartes(s);
if (this._enObra) this._enObra.critico = false;
if (d) {
g.add(d); g.userData.decoradoMalla = d;
d.traverse(o => { if (o.isMesh && o.castShadow) { o.castShadow = g.userData.sombra !== false; (g.userData.proyectan || (g.userData.proyectan = [])).push(o); } });
}
g.userData.decorado = true; g.decorado = true;
} finally { this._sectorConstruyendo = null; }
let tri = 0; g.traverse(o => { if (o.isMesh && !o.userData.compartida) tri += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; });
this.stats.triangulos = Math.max(0, this.stats.triangulos + tri - (g.userData.tri || 0)); g.userData.tri = tri;
}
_construir(id, conDecorado) {
if (this._enObra) this._terminarObra();
const it = this._obra(id, conDecorado); let r; do r = it.next(); while (!r.done); return r.value;
}
_iniciarObra(id, conDecorado) { this._enObra = { id, g: null, gen: null }; this._enObra.gen = this._obra(id, conDecorado); }
_terminarObra() { const o = this._enObra; this._enObra = null; if (!o) return; let r; do r = o.gen.next(); while (!r.done); }
_avanzarObra(t0, presupuestoMs) {
const o = this._enObra;
for (;;) {
let r; try { r = o.gen.next(); } catch (e) { this._enObra = null; throw e; }
if (r.done) { this._enObra = null; return true; }
if (performance.now() - t0 > presupuestoMs) return false;
}
}
_abortarObra() {
const o = this._enObra; this._enObra = null; if (!o) return;
if (o.detalle) {
if (o.critico) { let r; do r = o.gen.next(); while (!r.done); return; }
try { o.gen.return(); } catch { } return;
}
try { o.gen.return(); } catch { }
this.registro.borrar(o.id); this.semaforos = this.semaforos.filter(x => x.sector !== o.id);
for (const [k, f] of this.faroles) if (f[4] === o.id) this.faroles.delete(k);
this._soltarSemaforos(o.id); this._soltarUtileria(o.id);
if (o.g) { this.aspas = this.aspas.filter(a => a.parent !== o.g); o.g.traverse(m => { if (m.isMesh && m.geometry && !m.userData.compartida) m.geometry.dispose(); }); }
}
*_obra(id, conDecorado) {
const t0 = performance.now(), s = this.datos.get(id);
const viejo = this.sectores.get(id); if (viejo) this._liberar(id);
const g = new THREE.Group(); g.name = 'sector:' + id;
if (this._enObra && this._enObra.id === id) this._enObra.g = g;
let tPaso = performance.now();
this._sectorConstruyendo=id;
try {
const zonaDe = (x, zs) => this.zonaEn(x, zs);
{
const r = s.relieve, paso = (s.tamano_m || this.idx?.tamano || 500) / Math.max(1, r.nx - 1), pos = new Float32Array(r.nx * r.nz * 3), col = new Float32Array(r.nx * r.nz * 3), idx = [];
const arena = rgb('#f0d9a0'), fondo = rgb('#c8b68a'), roca = rgb('#8a8f96'), nieve = rgb('#f4f7fa'), monte = rgb('#4f6f42');
const parquesS = this.denso ? (s.hitos || []).filter(h => h.tipo === 'parque' && h.poligono && !/luces/i.test(h.id)).map(h => h.poligono) : [];
for (let j = 0; j < r.nz; j++) { if (performance.now() - tPaso > 6) { this._sectorConstruyendo = null; yield; tPaso = performance.now(); this._sectorConstruyendo = id; } for (let i = 0; i < r.nx; i++) {
const k = j * r.nx + i, x = s.origen[0] + i * paso, zs = s.origen[1] + j * paso, h = r.alturas_m[k];
pos.set([x, h, Zs(zs)], k * 3);
const zona = zonaDe(x, zs), b = this.barrioEn(x, zs);
let c = this.denso && parquesS.some(pol => dentroXZ(x, zs, pol)) ? mezclar(rgb(zona.escenario[0]), [0.36, 0.55, 0.3], 0.35) : this._colorSuelo(zona, b);
if (this.denso) { const v = verdeEn(s, x, zs); if (v) c = mezclar(rgb(zona.escenario[0]), v.V.suelo, 0.45); }
if (this.denso && this.enRecintoAeropuerto(x, zs)) c = mezclar(rgb(zona.escenario[0]), [0.42, 0.58, 0.32], 0.55);
const hx = r.alturas_m[i < r.nx - 1 ? k + 1 : k - 1] - h, hz = r.alturas_m[j < r.nz - 1 ? k + r.nx : k - r.nx] - h, pend = Math.hypot(hx, hz) / paso;
if (pend > 0.35) c = mezclar(c, this.denso && c[1] > c[0] + 0.03 && c[1] > c[2] + 0.03 ? monte : roca, Math.min(1, (pend - 0.35) * 2));
if (zona.id === 'zona_14' && h > 55) c = mezclar(c, nieve, Math.min(1, (h - 55) / 15));
if (h < 1.6) c = mezclar(c, arena, Math.min(1, (1.6 - h) / 1.2));
if (h < 0) c = mezclar(arena, fondo, Math.min(1, -h / 4));
const v = 0.94 + ((i * 7 + j * 13) % 5) * 0.015; col.set([c[0] * v, c[1] * v, c[2] * v], k * 3);
} }
for (let j = 0; j < r.nz - 1; j++) for (let i = 0; i < r.nx - 1; i++) { const a = j * r.nx + i, b = a + 1, c = a + r.nx, d = c + 1; idx.push(a, b, c, b, d, c); }
const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals(); geo.computeBoundingSphere();
const m = new THREE.Mesh(geo, this.mat.terreno); m.name = 'relieve'; m.receiveShadow = true; g.add(m);
}
if (performance.now() - tPaso > 6) { this._sectorConstruyendo = null; yield; tPaso = performance.now(); this._sectorConstruyendo = id; }
{
const out = nuevo();
for (const w of s.agua) {
if (w.tipo === 'rio') { for (let i = 1; i < w.puntos.length; i++) { const a = w.puntos[i - 1], b = w.puntos[i]; cinta(out, [[a[0], a[2], a[1]], [b[0], b[2], b[1]]], (a[3] + b[3]) / 2 + 2, '#3aa0d6', 0.02); } }
else if (w.tipo === 'canal') cinta(out, w.puntos.map(p => [p[0], w.nivel_m, p[1]]), w.ancho_m + 1, '#3f9fc9', 0.02);
else if (w.tipo === 'laguna') poligono(out, w.poligono, w.nivel_m + 0.02, '#4f9fd0');
}
if (out.pos.length) { const m = new THREE.Mesh(geometriaDe(out), this.mat.agua); m.name = 'agua'; g.add(m); }
}
if (performance.now() - tPaso > 6) { this._sectorConstruyendo = null; yield; tPaso = performance.now(); this._sectorConstruyendo = id; }
{
const out = { ...nuevo(), cla: [] }, lineas = nuevo(), decks = [], cebrasCiclo = [];
const R = this._calzadasDe(s), fueraDe = t => this._fueraDe(t);
for (const t of s.tramos) {
if (performance.now() - tPaso > 6) { this._sectorConstruyendo = null; yield; tPaso = performance.now(); this._sectorConstruyendo = id; }
const n0 = this.nodos.get(t.desde); if (!n0) continue;
const p3 = alturasTramo(t, n0.altura_m), m0 = t.puntos[Math.floor(t.puntos.length / 2)], zona = zonaDe(m0[0], m0[1]);
if (t.red === 'vial' && AEROPUERTO[t.tipo]) {
for (let i = 1; i < t.puntos.length; i++) { const A = t.puntos[i - 1], Bv = t.puntos[i], rv = t.ancho_m / 2 + 0.5; this._agregar(this.rejVia, { a: A, b: Bv, r: rv, rs: t.ancho_m / 2, ha: p3[i - 1][1] + 0.1, hb: p3[i][1] + 0.1 }, Math.min(A[0], Bv[0]) - rv, Math.min(A[1], Bv[1]) - rv, Math.max(A[0], Bv[0]) + rv, Math.max(A[1], Bv[1]) + rv); }
claseHasta(out, 1); losa(out, p3, t.calzada_m, AEROPUERTO[t.tipo], 0.1); claseHasta(out, 0);
this._marcasAeropuerto(lineas, t, densa(p3, 10), s);
} else if (t.red === 'vial') {
const asfalto = asfaltoDe(zona), anden = andenDe(zona), td = t.nivel >= 1 ? this._tendida(t, p3, s) : this._aNivel(t, p3, s), pv = td ? td.q : p3;
if (t.nivel >= 1) decks.push({ t, p3 });
const b0 = this._cruce(t.desde)?.bandas.get(t), b1 = this._cruce(t.hasta)?.bandas.get(t);
claseHasta(out, 2);
if (!b0 && !b1) cinta(out, pv, t.ancho_m, anden, 0.07);
else if (t.ancho_m - t.calzada_m > 0.1) {
const Lb = largo(pv), fr = (t.ancho_m - t.calzada_m) / 2, o = (t.ancho_m + t.calzada_m) / 4;
const franja = (a, b, lado) => { if (b - a > 0.05) cinta(out, recorte(pv, a, b), fr, anden, 0.07, lado * o); };
franja(b0 ? b0.izq : 0, Lb - (b1 ? b1.der : 0), 1); franja(b0 ? b0.der : 0, Lb - (b1 ? b1.izq : 0), -1);
}
const alto = conAndenAlto(t), viva = td && !(t.nivel >= 1), P2 = viva ? pv.map(p => [p[0], p[2]]) : t.puntos, H3 = viva ? pv : p3; let sAc = 0;
for (let i = 1; i < P2.length; i++) {
const A = P2[i - 1], Bv = P2[i], rv = t.ancho_m / 2 + 0.5, l = Math.hypot(Bv[0] - A[0], Bv[1] - A[1]), e = { a: A, b: Bv, r: rv, rs: t.ancho_m / 2, ha: t.nivel ? null : H3[i - 1][1] + 0.1, hb: H3[i][1] + 0.1 };
if (alto) Object.assign(e, { tramo: t, rc: t.calzada_m / 2, sa: sAc, sb: sAc + l }); sAc += l;
this._agregar(this.rejVia, e, Math.min(A[0], Bv[0]) - rv, Math.min(A[1], Bv[1]) - rv, Math.max(A[0], Bv[0]) + rv, Math.max(A[1], Bv[1]) + rv);
}
if (td && !viva) this._pisable(td, t.ancho_m / 2 + 0.5, t.ancho_m / 2, 0.1);
claseHasta(out, 1); cinta(out, pv, t.calzada_m, asfalto, 0.1);
claseHasta(out, 0); this._marcasVia(out, lineas, t, pv, R, fueraDe(t));
} else {
const td = t.nivel >= 1 ? this._tendida(t, p3, s) : this._aNivel(t, p3, s), pv = td ? td.q : p3;
if (t.nivel >= 1) decks.push({ t, p3 });
const cq = this._trazoCiclo(t, pv, s); cebrasCiclo.push(...cq.cebras);
claseHasta(out, 0); const cb = rgb(BORDE_CICLO); hilosBorde(cq, DY_BORDE_CICLO, (a, b, c) => triArriba(out, a, b, c, cb));
claseHasta(out, 4); cinta(out, cq.pts, cq.anchos, CICLORRUTA, 0.125, 0, cq.guias, cq.salta); claseHasta(out, 0); if (!t.nivel) t._pv = pv;
for (let i = 1; i < t.puntos.length; i++) { const A = t.puntos[i - 1], Bv = t.puntos[i], rv = t.ancho_m / 2 + 0.6; this._agregar(this.rejVia, { a: A, b: Bv, r: rv, rs: t.ancho_m / 2 + 0.25, ha: t.nivel ? null : p3[i - 1][1] + 0.125, hb: p3[i][1] + 0.125 }, Math.min(A[0], Bv[0]) - rv, Math.min(A[1], Bv[1]) - rv, Math.max(A[0], Bv[0]) + rv, Math.max(A[1], Bv[1]) + rv); }
if (td) this._pisable(td, t.ancho_m / 2 + 0.6, t.ancho_m / 2 + 0.25, 0.125);
for (const r of cq.rayas) this._discontinua(lineas, r, LINEA_CICLO, 0.13);
for (let i = 1; i < t.puntos.length; i++) this._agregar(this.rejCiclo, { tramo: t, i, a: t.puntos[i - 1], b: t.puntos[i] }, Math.min(t.puntos[i - 1][0], t.puntos[i][0]) - 8, Math.min(t.puntos[i - 1][1], t.puntos[i][1]) - 8, Math.max(t.puntos[i - 1][0], t.puntos[i][0]) + 8, Math.max(t.puntos[i - 1][1], t.puntos[i][1]) + 8);
}
}
const cebrasHechas = [];
for (const k of cebrasCiclo) { if (cebrasHechas.some(h => h.u === k.u.id && Math.hypot(h.x - k.x, h.z - k.z) < 2)) continue; cebrasHechas.push({ u: k.u.id, x: k.x, z: k.z }); this._cebraCiclo(lineas, k); }
for (const n of s.nodos) {
if (performance.now() - tPaso > 6) { this._sectorConstruyendo = null; yield; tPaso = performance.now(); this._sectorConstruyendo = id; }
const cr = this._cruce(n.id);
if (cr) {
const pz = this._piezasCruce(cr, s), zn = zonaDe(...n.posicion), asfalto = asfaltoDe(zn), anden = andenDe(zn);
const abanico = (H, dy, c) => { for (let i = 1; i < H.length - 1; i++) triArriba(out, [H[0][0], H[0][1] + dy, H[0][2]], [H[i][0], H[i][1] + dy, H[i][2]], [H[i + 1][0], H[i + 1][1] + dy, H[i + 1][2]], c); };
claseHasta(out, 1); for (const H of pz.cunas) abanico(H, 0.1, asfalto);
claseHasta(out, 2); for (const H of pz.esquinas) abanico(H, 0.07, anden); claseHasta(out, 0);
}
if (n.cruce === 'cebra' || n.cruce === 'semaforo') this._cebras(lineas, n, cr, s, cebrasHechas);
if (n.cruce === 'semaforo') this.semaforos.push({ n, sector: id });
}
claseHasta(out, 3);
for (const k of Object.keys(out)) if (Array.isArray(lineas[k])) for (let i = 0; i < lineas[k].length; i++) out[k].push(lineas[k][i]);
claseHasta(out, 0);
if (out.pos.length) { const m = new THREE.Mesh(geometriaDe(out), this.mat.via); m.name = 'vias'; m.receiveShadow = true; g.add(m); }
this._puentes(g, decks, s, R);
}
if (performance.now() - tPaso > 6) { this._sectorConstruyendo = null; yield; tPaso = performance.now(); this._sectorConstruyendo = id; }
const pieza = (id, huella, libre, piso, abajo) => { const caja = [Math.min(...libre.map(q => q[0])), Math.min(...libre.map(q => q[1])), Math.max(...libre.map(q => q[0])), Math.max(...libre.map(q => q[1]))]; this._agregar(this.rejPiezas, { id, huella, libre, caja, piso, abajo }, caja[0], caja[1], caja[2], caja[3]); };
for (const k of canchasDe(s)) {
const h = k.h;
if (h.tipo === 'uva') {
const U = uvaPlan(h, (x, z) => this._alturaEn(s, x, z)); if (!U.tanque) continue;
const { rt, yT, abajo, yF } = U.tanque, circ = m => Array.from({ length: 20 }, (_, i) => [U.cx + Math.cos(i / 20 * 2 * Math.PI) * (rt + m), U.cz + Math.sin(i / 20 * 2 * Math.PI) * (rt + m)]);
pieza(h.id + ':tanque', circ(0), circ(0.6), yT, abajo);
U.escalones.forEach((e, i) => pieza(h.id + ':' + i, e.huella, e.huella, e.piso, yF));
continue;
}
if (h.tipo !== 'cancha' || !Number.isFinite(h.nivel)) continue;
const [ux, uz] = k.u, rect = m => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [k.c[0] + ux * a * (h.largo / 2 + m) - uz * b * (h.ancho / 2 + m), k.c[1] + uz * a * (h.largo / 2 + m) + ux * b * (h.ancho / 2 + m)]);
const huella = rect(0), libre = rect(1.5), caja = [Math.min(...libre.map(q => q[0])), Math.min(...libre.map(q => q[1])), Math.max(...libre.map(q => q[0])), Math.max(...libre.map(q => q[1]))];
let abajo = h.nivel; for (const [x, z] of huella) abajo = Math.min(abajo, this._alturaEn(s, x, z));
this._agregar(this.rejPiezas, { id: h.id, huella, libre, caja, piso: h.nivel + 0.05, abajo }, caja[0], caja[1], caja[2], caja[3]);
}
{
const B = { pos: [], nor: [], col: [], uv: [], liso: [] }, D = { pos: [], nor: [], col: [], uv: [], liso: [] };
const nT = (s.tamano_m || this.idx.tamano) > 300 ? 2 : 1, Ds = nT > 1 ? Array.from({ length: nT * nT }, () => ({ pos: [], nor: [], col: [], uv: [], liso: [] })) : [D];
const cuadrante = (x, zs) => { const T = s.tamano_m || this.idx.tamano; return Math.min(nT - 1, Math.max(0, Math.floor((x - s.origen[0]) / T * nT))) + nT * Math.min(nT - 1, Math.max(0, Math.floor((zs - s.origen[1]) / T * nT))); };
const especiales = [];
const T0 = s.tamano_m || this.idx.tamano, SX0 = s.origen[0], SZ0 = s.origen[1], bajoViaducto = this._bajoViaducto(s);
const ciegas = this._medianeras(s, o => !bajoViaducto(o) && !this.despejes?.has(o.id) && !this._esEspecial(o));
for (const o of s.objetos) {
if (performance.now() - tPaso > 6) { this._sectorConstruyendo = null; yield; tPaso = performance.now(); this._sectorConstruyendo = id; }
if (bajoViaducto(o) || this.despejes?.has(o.id)) continue;
if (this.denso && this.tipologias && !o.hito && o._fachada === undefined) this._aplicarTipologia(o);
const caja = [Math.min(...o.huella.map(p => p[0])), Math.min(...o.huella.map(p => p[1])), Math.max(...o.huella.map(p => p[0])), Math.max(...o.huella.map(p => p[1]))];
const reg = { huella: o.huella, base: o.base_m, alto: o.altura_m, techo: techoPisable(o), caja, id: o.id, sector: id, obj: o, abierto: o.destino === 'cubierta' };
this._agregar(this.rejObs, reg, caja[0], caja[1], caja[2], caja[3]);
if (this._esEspecial(o)) { especiales.push(o); continue; }
const ligero = this.denso && Math.abs(areaHuella(o.huella)) < 400, { soloLocales, conD } = detalleDe(o, ligero);
const Dq = !conD || !conDecorado ? NADA : Ds[cuadrante((caja[0] + caja[2]) / 2, (caja[1] + caja[3]) / 2)], b0 = B.pos.length / 3, d0 = Dq === NADA ? 0 : Dq.pos.length / 3;
armarEdificio(B, o, { ...this._opcionesEdificio(o), ciegas: ciegas.get(o.id), lejano: !conDecorado, soloLocales }, Dq);
marcarDueño(B, o.id, desde(o._libreB, b0)); marcarDueño(Dq, o.id, desde(o._libreD, d0));
if (Number.isFinite(o._techoPisable)) reg.techo = o._techoPisable;
if (Number.isFinite(o._piso) && o._rect) {
const { c, u, L, W } = o._rect, rect = m => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b2]) => [c[0] + u[0] * a * (L / 2 + m) - u[1] * b2 * (W / 2 + m), c[1] + u[1] * a * (L / 2 + m) + u[0] * b2 * (W / 2 + m)]);
let abajo = o._piso; for (const [x, z] of rect(0)) abajo = Math.min(abajo, this._alturaEn(s, x, z));
pieza(o.id + ':placa', rect(0), rect(0.5), o._piso, abajo);
}
}
g.userData.inicioExtras = B.pos.length / 3; g.userData.lejano = !conDecorado;
if (performance.now() - tPaso > 6) { this._sectorConstruyendo = null; yield; tPaso = performance.now(); this._sectorConstruyendo = id; }
const geoms = [];
const anexarLiso = (A, g, ab = null) => {
const P = g.attributes.position.array, N = g.attributes.normal.array, C = g.attributes.color.array, E = g.attributes.emisivo ? g.attributes.emisivo.array : null;
const poner = (i, s) => { A.pos.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); A.nor.push(s * N[i * 3], s * N[i * 3 + 1], s * N[i * 3 + 2]); A.col.push(C[i * 3], C[i * 3 + 1], C[i * 3 + 2]); A.uv.push(0, 0); A.liso.push(1, E ? Math.min(1, E[i]) : 0); };
if (ab && ab.length !== Math.floor(P.length / 9)) ab = null;
for (let i = 0, t = 0, n = P.length / 3; i + 2 < n; i += 3, t++) { poner(i, 1); poner(i + 1, 1); poner(i + 2, 1); if (!ab || ab[t]) { poner(i, -1); poner(i + 2, -1); poner(i + 1, -1); } }
};
const abiertosDe = (clave, geo) => {
const memo = this._abiertos || (this._abiertos = new Map());
let ab = memo.get(clave); if (ab !== undefined) return ab;
const P = geo.attributes.position.array;
if (!(P instanceof Float32Array)) { memo.set(clave, null); return null; }
const U = new Uint32Array(P.buffer, P.byteOffset, P.length), n = P.length / 3, ids = new Map(), id = new Int32Array(n);
for (let i = 0; i < n; i++) { const k = U[i * 3] + ',' + U[i * 3 + 1] + ',' + U[i * 3 + 2]; let v = ids.get(k); if (v === undefined) ids.set(k, v = ids.size); id[i] = v; }
const m = ids.size, L = new Set();
for (let i = 0; i + 2 < n; i += 3) L.add(id[i] * m + id[i + 1]).add(id[i + 1] * m + id[i + 2]).add(id[i + 2] * m + id[i]);
ab = new Uint8Array(Math.floor(n / 3));
for (let i = 0, t = 0; i + 2 < n; i += 3, t++) ab[t] = L.has(id[i + 1] * m + id[i]) && L.has(id[i + 2] * m + id[i + 1]) && L.has(id[i] * m + id[i + 2]) ? 0 : 1;
memo.set(clave, ab); return ab;
};
const ponerModelo = (clave, c, F, ex, ez, base, alto = 0, dueño = null) => {
const geo = HITOS[clave](ex, ez).geometria({ paleta: zonaDe(c[0], c[1]).escenario }), H = geo.boundingBox ? geo.boundingBox.max.y : 0;
const sy = alto && H > 0 && alto > H * 1.15 ? alto / H : 1;
const mat = new THREE.Matrix4().makeRotationY(Math.atan2(-F[0], F[1])).scale(new THREE.Vector3(1, sy, 1)).setPosition(c[0], base, Zs(c[1]));
const t = transformada(geo, mat);
if (this.denso) { const b0 = B.pos.length / 3; anexarLiso(B, t, abiertosDe(clave + '|' + ex + '|' + ez, geo)); marcarDueño(B, dueño, b0); } else geoms.push(t);
g.userData.hitos = (g.userData.hitos || 0) + 1;
return H * sy;
};
for (const o of especiales) {
const pv = this.piezasValle?.objetos[o.id];
if (pv && HITOS[pv.modelo]) { ponerModelo(pv.modelo, pv.centro, pv.frente, pv.ancho, pv.fondo, o.base_m, pv.fijo ? 0 : o.altura_m, o.id); continue; }
const hp = o.huella, cx = hp.reduce((s2, p) => s2 + p[0], 0) / hp.length, cz = hp.reduce((s2, p) => s2 + p[1], 0) / hp.length;
const F = { sur: [0, -1], norte: [0, 1], este: [1, 0], oeste: [-1, 0] }[o.frente || 'sur'], P = [F[1], -F[0]];
const proy = v => hp.map(p => p[0] * v[0] + p[1] * v[1]), ex = Math.max(...proy(P)) - Math.min(...proy(P)), ez = Math.max(...proy(F)) - Math.min(...proy(F));
const clave = o.id.startsWith('molino') ? 'molino' : o.id.startsWith('hangar') ? 'hangar' : o.id;
const modelo = clave === 'molino' ? HITOS.molino(o.altura_m) : HITOS[clave](ex, ez);
const mat = new THREE.Matrix4().makeRotationY(Math.atan2(-F[0], F[1])).setPosition(cx, o.base_m, Zs(cz));
geoms.push(transformada(modelo.geometria({ paleta: zonaDe(cx, cz).escenario }), mat));
if (clave === 'molino') { const a = new THREE.Mesh(HITOS.aspas().geometria(), this.mat.plano); a.position.set(cx, o.base_m + o.altura_m + 0.6, Zs(cz) + 1.4); a.userData.gira = true; g.add(a); this.aspas.push(a); }
}
for (const p of this.piezasValle ? this.piezasValle.piezas : []) if (p.sector === id && HITOS[p.modelo]) {
const { c, F } = this._asiento(p);
const base = Number.isFinite(p.base_m) ? p.base_m : this.altura(c[0], c[1]);
const Hm = ponerModelo(p.modelo, c, F, p.ancho, p.fondo, base, 0, p.id);
const yTapa = PISO_PIEZA[p.modelo] !== undefined ? base + PISO_PIEZA[p.modelo] - 0.6 : base + Hm, yPie = base - (p.zocalo_m || 0);
if (this.denso && Hm > 0 && yTapa > yPie + 0.3 && !PIEZA_ABIERTA.has(p.modelo)) { const l = Math.hypot(F[0], F[1]) || 1, f = [F[0] / l, F[1] / l], e = [f[1], -f[0]];
this._tapaDe(p.id, [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => [c[0] + e[0] * u * p.ancho / 2 + f[0] * v * p.fondo / 2, c[1] + e[1] * u * p.ancho / 2 + f[1] * v * p.fondo / 2]), yPie, yTapa); }
if (p.zocalo_m > 0) {
const zm = new Malla(); zm.caja(0, -p.zocalo_m / 2, 0, p.ancho, p.zocalo_m, p.fondo, '#a8a294');
const geo = zm.geometria(), t = transformada(geo, new THREE.Matrix4().makeRotationY(Math.atan2(-F[0], F[1])).setPosition(c[0], base, Zs(c[1])));
if (this.denso) { const z0 = B.pos.length / 3; anexarLiso(B, t, abiertosDe('zocalo|' + p.ancho + '|' + p.fondo + '|' + p.zocalo_m, geo)); marcarDueño(B, p.id, z0); } else geoms.push(t);
}
if (p.modelo === 'avion_comercial') {
const l = Math.hypot(F[0], F[1]) || 1, fx = F[0] / l, fz = F[1] / l, L2 = (p.fondo || 38) * 0.44, W2 = 2.1;
const huella = [[c[0] + fx * L2 - fz * W2, c[1] + fz * L2 + fx * W2], [c[0] + fx * L2 + fz * W2, c[1] + fz * L2 - fx * W2], [c[0] - fx * L2 + fz * W2, c[1] - fz * L2 - fx * W2], [c[0] - fx * L2 - fz * W2, c[1] - fz * L2 + fx * W2]];
const caja = [Math.min(...huella.map(q => q[0])), Math.min(...huella.map(q => q[1])), Math.max(...huella.map(q => q[0])), Math.max(...huella.map(q => q[1]))];
this._agregar(this.rejObs, { huella, base, alto: 5.4, techo: base + 5.4, caja, id: p.id, sector: id }, caja[0], caja[1], caja[2], caja[3]);
}
}
if (this.rieles && this.denso) this._viaducto(B, SX0, SZ0, T0);
if (this.cables && this.denso) this._cables(B, SX0, SZ0, T0);
if (this.denso) for (const h of s.hitos || []) if (h.tipo === 'parque' && h.poligono && /luces/i.test(h.id)) this._bosqueDeLuces(B, h.poligono);
if (geoms.length) { const geo = unir(geoms), m = new THREE.Mesh(geo, this.mat.plano); m.name = 'hitos'; m.castShadow = true; g.add(m); const f = new THREE.Mesh(geo, this.mat.planoFantasma); f.userData.compartida = true; f.renderOrder = 2; g.add(f); }
const geoDe = geometriaArq;
if (B.pos.length) {
const geo = geoDe(B);
const m = new THREE.Mesh(geo, this.mat.volumen); m.name = 'edificios'; m.castShadow = true; m.receiveShadow = true; g.add(m);
const f = new THREE.Mesh(geo, this.mat.fantasma); f.name = 'edificios-fantasma'; f.userData.compartida = true; f.renderOrder = 2; g.add(f);
}
this._ponerFachadas(g, s, Ds, nT);
}
if (performance.now() - tPaso > 6) { this._sectorConstruyendo = null; yield; tPaso = performance.now(); this._sectorConstruyendo = id; }
if (conDecorado) {
yield* this._bordesPorPartes(s, g);
if (performance.now() - tPaso > 6) { this._sectorConstruyendo = null; yield; tPaso = performance.now(); this._sectorConstruyendo = id; }
const d = yield* this._decoradoPorPartes(s); if (d) { g.add(d); g.userData.decoradoMalla = d; } g.userData.decorado = true;
}
g.decorado = conDecorado;
g.userData.fantasmas = g.children.filter(c => c.material === this.mat.fantasma || c.material === this.mat.planoFantasma);
g.userData.proyectan = []; g.traverse(o => { if (o.isMesh && o.castShadow) g.userData.proyectan.push(o); }); g.userData.sombra = true;
const bb = new THREE.Box3().setFromObject(g);
if (!bb.isEmpty()) g.userData.caja = [bb.min.x, -bb.max.z, bb.max.x, -bb.min.z];
this.raiz.add(g); this.sectores.set(id,g);
g.userData.obstaculos=s.objetos.length; this.nObs+=g.userData.obstaculos; this.revisionObs++;
this.stats.construidos++;
let tri = 0; g.traverse(o => { if (o.isMesh && !o.userData.compartida) tri += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; }); this.stats.triangulos = [...this.sectores.values()].reduce((s2, x) => s2 + (x.userData.tri || 0), 0) + tri; g.userData.tri = tri;
g.userData.ms = performance.now() - t0;
return g;
} catch(e) {
if(this.sectores.has(id)) this._liberar(id); else {
this.registro.borrar(id); this.semaforos=this.semaforos.filter(s=>s.sector!==id);
for(const [k,f] of this.faroles)if(f[4]===id)this.faroles.delete(k);
this._soltarSemaforos(id); this._soltarUtileria(id);
this.aspas=this.aspas.filter(a=>a.parent!==g);
g.traverse(o=>{if(o.isMesh&&o.geometry&&!o.userData.compartida)o.geometry.dispose();});
}
throw e;
} finally { this._sectorConstruyendo=null; }
}
_indexar(s, agregar) {
this._revNodos = (this._revNodos || 0) + 1;
if (!agregar && this._cruces) for (const n of s.nodos) this._cruces.delete(n.id);
for (const t of s.tramos) for (const id of t.desde === t.hasta ? [t.desde] : [t.desde, t.hasta]) {
const P = this.porNodo || (this.porNodo = new Map()), l = P.get(id);
if (agregar) { if (l) l.push(t); else P.set(id, [t]); }
else if (l) { const i = l.indexOf(t); if (i >= 0) l.splice(i, 1); if (!l.length) P.delete(id); }
}
}
_tramosDeNodo(id) { return this.porNodo?.get(id) || SIN_TRAMOS; }
_anchoEnNodo(t, id) { const u = this._parCiclo(t, id); return u ? (t.ancho_m + u.ancho_m) / 2 : t.ancho_m; }
_parCiclo(t, id) {
if (t.desde === t.hasta) return null;
const dt = this._saleCiclo(t, id); if (!dt) return null;
let otra = null, menor = -0.82;
for (const u of this._tramosDeNodo(id)) {
if (u === t || u.red !== 'ciclovia' || (u.nivel || 0) !== (t.nivel || 0) || !(u.ancho_m > 0) || u.desde === u.hasta) continue;
const du = this._saleCiclo(u, id); if (!du) continue;
const p = dt[0] * du[0] + dt[1] * du[1]; if (p < menor) { menor = p; otra = u; }
}
return otra;
}
_primerTrecho(u, id) {
const P = u.puntos, ini = id === u.desde, a = ini ? P[0] : P[P.length - 1];
for (let k = 1; k < P.length; k++) { const b = ini ? P[k] : P[P.length - 1 - k], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); if (l > 0.05) return [dx / l, dz / l]; }
return null;
}
_saleCiclo(u, id) {
const P = u.puntos, ini = id === u.desde, a = ini ? P[0] : P[P.length - 1];
for (let k = 1; k < P.length; k++) {
const b = ini ? P[k] : P[P.length - 1 - k], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz);
if (l >= 3 || k === P.length - 1) return l > 1e-6 ? [dx / l, dz / l] : null;
}
return null;
}
_bocasCiclo(t, id) {
const r = { izq: [], der: [] }; if (t.desde === t.hasta || t.puntos.length < 2) return r;
const c = t._bocas; if (c && c.rev === this._revNodos && c[id]) return c[id];
const par = this._parCiclo(t, id), otras = [];
for (const u of this._tramosDeNodo(id)) if (u !== t && u !== par && u.red === 'ciclovia' && (u.nivel || 0) === (t.nivel || 0) && u.ancho_m > 0 && u.desde !== u.hasta && u.puntos.length > 1) otras.push(u);
if (otras.length) {
const P = id === t.desde ? t.puntos : [...t.puntos].reverse(), sg = id === t.desde ? 1 : -1, off = t.ancho_m / 2 + 0.1, PASO = 0.25;
let i = 1, base = 0; const run = { izq: null, der: null };
for (let d = PASO / 2; d < 16; d += PASO) {
while (i < P.length && base + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) < d) { base += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); i++; }
if (i >= P.length) break;
const a = P[i - 1], b = P[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ex = (b[0] - a[0]) / l, ez = (b[1] - a[1]) / l, u = d - base;
const x = a[0] + ex * u, z = a[1] + ez * u, nx = -ez * sg, nz = ex * sg;
for (const [lado, k] of [['izq', 1], ['der', -1]]) {
const tapa = otras.some(o => this._bajoCinta(o, id, x + nx * off * k, z + nz * off * k));
if (tapa && !run[lado]) run[lado] = [d - PASO / 2, d + PASO / 2]; else if (tapa) run[lado][1] = d + PASO / 2;
else if (run[lado]) { r[lado].push(run[lado]); run[lado] = null; }
}
}
for (const lado of ['izq', 'der']) if (run[lado]) r[lado].push(run[lado]);
}
if (!t._bocas || t._bocas.rev !== this._revNodos) t._bocas = { rev: this._revNodos };
return (t._bocas[id] = r);
}
_bajoCinta(u, id, x, z) {
const P = u.puntos, hw = u.ancho_m / 2 - 0.05; let cerca = false;
for (let i = 1; i < P.length && !cerca; i++) {
const a = P[i - 1], b = P[i], dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz || 1e-9, q = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / L2));
cerca = Math.hypot(x - a[0] - dx * q, z - a[1] - dz * q) <= hw;
}
if (!cerca) return false;
const n = id === u.desde ? P[0] : P[P.length - 1], du = this._primerTrecho(u, id);
return !du || (x - n[0]) * du[0] + (z - n[1]) * du[1] >= 0;
}
_quitarCiclo(t, pv, S, s) {
const q = t._quita; if (q && q.rev === this._revNodos && q.s === s) return q.v;
const v = { tramos: [], cebras: [], cruce: 0, doble: 0 }, L = S[S.length - 1], PASO = 0.5, wt = t.ancho_m;
if (s && s.tramos && pv.length > 1 && !t.nivel) {
let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
for (const p of pv) { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[2] < z0) z0 = p[2]; if (p[2] > z1) z1 = p[2]; }
const segs = [];
for (const u of s.tramos) {
if (u === t || u.nivel || !(u.puntos?.length > 1)) continue;
let tipo, r;
if (u.red === 'vial') { if (u.tipo === 'peatonal' || AEROPUERTO[u.tipo]) continue; tipo = 'c'; r = (Number.isFinite(u.calzada_m) ? u.calzada_m : u.ancho_m) / 2; }
else if (u.red === 'ciclovia' && u.id !== t.id && (u.ancho_m > wt + 0.01 || (Math.abs(u.ancho_m - wt) <= 0.01 && String(u.id) < String(t.id)))) { tipo = 'd'; r = (u.ancho_m + wt) / 2 - 0.3; }
else continue;
if (!(r > 0.3)) continue;
for (let i = 1; i < u.puntos.length; i++) {
const A = u.puntos[i - 1], B = u.puntos[i], bx0 = Math.min(A[0], B[0]) - r, bx1 = Math.max(A[0], B[0]) + r, bz0 = Math.min(A[1], B[1]) - r, bz1 = Math.max(A[1], B[1]) + r;
if (bx1 < x0 || bx0 > x1 || bz1 < z0 || bz0 > z1) continue;
const dx = B[0] - A[0], dz = B[1] - A[1], len = Math.hypot(dx, dz); if (len < 1e-3) continue;
segs.push({ ax: A[0], az: A[1], ux: dx / len, uz: dz / len, len, r, tipo, u, i, bx0, bx1, bz0, bz1 });
}
}
if (segs.length) {
const N = Math.max(2, Math.floor(L / PASO) + 1), C = new Uint8Array(N), D = new Uint8Array(N), mejor = new Array(N).fill(null);
for (let j = 1; j < pv.length; j++) {
const a = pv[j - 1], b = pv[j], l = S[j] - S[j - 1]; if (l < 1e-6) continue;
const dx = (b[0] - a[0]) / l, dz = (b[2] - a[2]) / l, ax0 = Math.min(a[0], b[0]), ax1 = Math.max(a[0], b[0]), az0 = Math.min(a[2], b[2]), az1 = Math.max(a[2], b[2]);
const cand = segs.filter(g => !(ax1 < g.bx0 || ax0 > g.bx1 || az1 < g.bz0 || az0 > g.bz1)); if (!cand.length) continue;
for (let m = Math.ceil(S[j - 1] / PASO - 1e-9); m < N && m * PASO <= S[j] + 1e-9; m++) {
const f = (m * PASO - S[j - 1]) / l, px = a[0] + (b[0] - a[0]) * f, pz = a[2] + (b[2] - a[2]) * f;
for (const g of cand) {
const tc = Math.max(0, Math.min(g.len, (px - g.ax) * g.ux + (pz - g.az) * g.uz)), dist = Math.hypot(px - g.ax - g.ux * tc, pz - g.az - g.uz * tc);
if (dist >= g.r) continue;
const co = Math.abs(dx * g.ux + dz * g.uz);
if (g.tipo === 'd') { if (co > 0.94) D[m] = 1; } else if (co < 0.866) { C[m] = 1; if (!mejor[m] || dist < mejor[m].dist) mejor[m] = { dist, g, tc }; }
}
}
}
const tiras = (F, minimo) => { const out = []; let ini = -1; for (let m = 0; m <= N; m++) { const on = m < N && F[m]; if (on && ini < 0) ini = m; if (!on && ini >= 0) { const a = Math.max(0, ini * PASO - PASO / 2), b = Math.min(L, (m - 1) * PASO + PASO / 2); if (b - a >= minimo) out.push([a, b, ini, m - 1]); ini = -1; } } return out; };
const dobles = tiras(D, 8), cruces = tiras(C, 1.2);
for (const [a, b] of dobles) { v.tramos.push([a, b]); v.doble += b - a; }
const lado = m => { const o = mejor[m]; if (!o) return 0; const g = o.g, f = m * PASO; let j = 1; while (j < S.length - 1 && S[j] < f) j++; const a = pv[j - 1], b = pv[j], u = (f - S[j - 1]) / ((S[j] - S[j - 1]) || 1), px = a[0] + (b[0] - a[0]) * u, pz = a[2] + (b[2] - a[2]) * u; return Math.sign((px - g.ax) * g.uz - (pz - g.az) * g.ux); };
for (const [a, b, m0, m1] of cruces) {
if (a > 0.3 && b < L - 0.3 && mejor[m0] && mejor[m1] && mejor[m0].g.u === mejor[m1].g.u && lado(m0) === lado(m1)) continue;
v.tramos.push([a, b]); v.cruce += b - a; if (dobles.some(([c, d]) => a < d && b > c)) continue;
let best = null; for (let m = m0; m <= m1; m++) if (mejor[m] && (!best || mejor[m].dist < best.dist)) best = mejor[m];
if (!best) continue;
const g = best.g, x = g.ax + g.ux * best.tc, z = g.az + g.uz * best.tc;
if (!this._cruceConCebras(x, z, s)) v.cebras.push({ u: g.u, i: g.i, tc: best.tc, x, z, w: wt });
}
v.tramos.sort((p, o) => p[0] - o[0]);
}
}
t._quita = { rev: this._revNodos, s, v };
return v;
}
_cruceConCebras(x, z, s) {
for (const n of s.nodos || []) {
const dx = n.posicion[0] - x, dz = n.posicion[1] - z, d2 = dx * dx + dz * dz; if (d2 > 900) continue;
const vs = this._tramosDeNodo(n.id).filter(u => u.red === 'vial' && !AEROPUERTO[u.tipo] && u.desde !== u.hasta);
if (vs.length < 3) continue;
const R = Math.max(...vs.map(u => u.calzada_m ?? u.ancho_m)) / 2 + 4; if (d2 < R * R) return true;
}
return false;
}
_cebraCiclo(out, k) {
const u = k.u, n0 = this.nodos.get(u.desde); if (!n0) return;
const p3 = alturasTramo(u, n0.altura_m), A = p3[k.i - 1], B = p3[k.i]; if (!A || !B) return;
const l = Math.hypot(B[0] - A[0], B[2] - A[2]) || 1, f = Math.min(1, k.tc / l), ux = (B[0] - A[0]) / l, uz = (B[2] - A[2]) / l, y = A[1] + (B[1] - A[1]) * f;
const c = u.calzada_m ?? u.ancho_m, h = Math.max(1.2, k.w / 2 + 0.2), sube = (B[1] - A[1]) / l * h;
const tira = [[k.x - ux * h, y - sube, k.z - uz * h], [k.x + ux * h, y + sube, k.z + uz * h]];
for (let j = -3; j <= 3; j++) cinta(out, tira, c / 14, '#f4f1e6', 0.12, j * c / 7);
}
_trazoCiclo(t, pv, s = null) {
const w = t.ancho_m, wa = this._anchoEnNodo(t, t.desde), wb = this._anchoEnNodo(t, t.hasta), ba = this._bocasCiclo(t, t.desde), bb = this._bocasCiclo(t, t.hasta);
const S = [0]; for (let i = 1; i < pv.length; i++) S.push(S[i - 1] + Math.hypot(pv[i][0] - pv[i - 1][0], pv[i][2] - pv[i - 1][2]));
const L = S[S.length - 1], huecos = { izq: [], der: [] };
for (const lado of ['izq', 'der']) {
for (const [d0, d1] of ba[lado]) huecos[lado].push([d0 < 0.2 ? -1 : d0, Math.min(L, d1)]);
for (const [d0, d1] of bb[lado]) huecos[lado].push([Math.max(0, L - d1), d0 < 0.2 ? L + 1 : L - d0]);
}
const quita = this._quitarCiclo(t, pv, S, s), fuera = d => { for (const [a, b] of quita.tramos) if (d > a && d < b) return true; return false; };
const omite = (d, lado) => fuera(d) || huecos[lado].some(([a, b]) => d > a && d < b);
const igual = Math.abs(wa - w) < 0.02 && Math.abs(wb - w) < 0.02, T = TRANSICION_CICLO, corta = L < 2 * T;
const quiebres = igual ? [[0, w], [L, w]] : corta ? [[0, wa], [L, wb]] : [[0, wa], [T, w], [L - T, w], [L, wb]];
const ancho = d => { for (let k = 1; k < quiebres.length; k++) { const [d0, v0] = quiebres[k - 1], [d1, v1] = quiebres[k]; if (d <= d1 || k === quiebres.length - 1) return d1 > d0 ? v0 + (v1 - v0) * Math.min(1, Math.max(0, (d - d0) / (d1 - d0))) : v1; } return w; };
const cortes = [...(igual || corta ? [] : [T, L - T]), ...huecos.izq.flat(), ...huecos.der.flat(), ...quita.tramos.flat()].filter(c => c > 0.05 && c < L - 0.05).sort((a, b) => a - b);
const pts = [pv[0]], sv = [0];
for (let i = 1; i < pv.length; i++) {
for (const c of cortes) if (c > S[i - 1] + 0.05 && c < S[i] - 0.05 && c > sv[sv.length - 1] + 0.05) {
const u = (c - S[i - 1]) / (S[i] - S[i - 1]), a = pv[i - 1], b = pv[i];
pts.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]); sv.push(c);
}
pts.push(pv[i]); sv.push(S[i]);
}
const anchos = igual ? w : sv.map(ancho), pa = this._parCiclo(t, t.desde), pb = this._parCiclo(t, t.hasta);
const guias = pa || pb ? [pa && this._primerTrecho(pa, t.desde), pb && this._primerTrecho(pb, t.hasta)] : null;
const salta = quita.tramos.length ? i => fuera((sv[i - 1] + sv[i]) / 2) : null, cebras = quita.cebras;
const piezas = ivs => restar(ivs, quita.tramos).filter(([a, b]) => b - a >= 1).map(([a, b]) => recorte(pts, a, b)).filter(r => r.length > 1);
if (igual) return { pts, anchos, sv, omite, guias, salta, cebras, rayas: w > 3 ? (quita.tramos.length ? piezas([[0, L]]) : [pts]) : [] };
const rayas = []; let desde = null;
for (let k = 1; k < quiebres.length; k++) {
const [d0, v0] = quiebres[k - 1], [d1, v1] = quiebres[k];
const a = v0 > 3 ? d0 : v1 > 3 ? d1 - (d1 - d0) * (v1 - 3) / (v1 - v0) : null, b = v1 > 3 ? d1 : v0 > 3 ? d0 + (d1 - d0) * (v0 - 3) / (v0 - v1) : null;
if (a === null) { if (desde !== null) { rayas.push([desde, d0]); desde = null; } continue; }
if (desde === null) desde = a;
if (b < d1) { rayas.push([desde, b]); desde = null; }
}
if (desde !== null) rayas.push([desde, L]);
return { pts, anchos, sv, omite, guias, salta, cebras, rayas: piezas(rayas) };
}
_cortesAnden(t) {
const c = t._anden; if (c && c.rev === this._revNodos) return c;
let L = 0; for (let i = 1; i < t.puntos.length; i++) L += Math.hypot(t.puntos[i][0] - t.puntos[i - 1][0], t.puntos[i][1] - t.puntos[i - 1][1]);
const corte = id => {
const vs = this._tramosDeNodo(id).filter(u => u.red === 'vial');
if (vs.length >= 3) {
const cr = this._cruce(id), d = cr && cr.de.get(t), n = this.nodos.get(id);
if (d !== undefined && d !== null) return d + (n && (n.cruce === 'cebra' || n.cruce === 'semaforo') && cr.limpioDe.get(t) ? 2.9 : 0.5);
return Math.max(...vs.map(u => u.calzada_m ?? u.ancho_m)) / 2 + 2.4;
}
return vs.some(u => u !== t && !conAndenAlto(u)) ? 0 : -ANDEN_RAMPA;
};
return (t._anden = { rev: this._revNodos, s0: corte(t.desde), s1: L - corte(t.hasta), L });
}
_discontinua(out, p3, color, dy = 0.118, lleno = 3, hueco = 4, ancho = 0.14, desplaz = 0) {
for (const tramo of trazos(p3, lleno, hueco)) cinta(out, tramo, ancho, color, dy, desplaz);
}
_marcasAeropuerto(out, t, p3, s = null) {
const L = p3.slice(1).reduce((a, q, i) => a + Math.hypot(q[0] - p3[i][0], q[2] - p3[i][2]), 0);
if (t.tipo !== 'pista') { if (L > 1) cinta(out, p3, t.tipo === 'rodaje' ? 0.3 : 0.25, '#f2c230', 0.12); return; }
for (const sx of [-1, 1]) cinta(out, p3, 0.9, '#f2f0ea', 0.12, sx * (t.calzada_m / 2 - 1.2));
for (let s0 = 30; s0 < L - 20; s0 += 60) {
const col = (s0 < 300 || L - s0 < 300) ? '#ffd166' : '#fffef4';
const seg = [enS(p3, s0), enS(p3, Math.min(L, s0 + 1.5))];
for (const sx of [-1, 1]) cinta(out, seg, 1.3, col, 0.135, sx * (t.calzada_m / 2 - 0.35));
}
const SEG = {
top: [[-1, 1], [1, 1]], mid: [[-1, 0.5], [1, 0.5]], bot: [[-1, 0], [1, 0]],
tl: [[-1, 0.5], [-1, 1]], tr: [[1, 0.5], [1, 1]], bl: [[-1, 0], [-1, 0.5]], br: [[1, 0], [1, 0.5]],
c1: [[0, 0], [0, 1]], s1: [[-0.55, 0.82], [0, 1]]
};
const DIG = {
'0': ['top', 'bot', 'tl', 'tr', 'bl', 'br'], '1': ['c1', 's1'], '2': ['top', 'tr', 'mid', 'bl', 'bot'],
'3': ['top', 'tr', 'mid', 'br', 'bot'], '4': ['tl', 'mid', 'tr', 'br'], '5': ['top', 'tl', 'mid', 'br', 'bot'],
'6': ['top', 'tl', 'mid', 'bl', 'br', 'bot'], '7': ['top', 'tr', 'br'], '8': ['top', 'mid', 'bot', 'tl', 'tr', 'bl', 'br'],
'9': ['top', 'tl', 'tr', 'mid', 'br', 'bot']
};
const T = s?.tamano_m || 250, org = s?.origen;
const enBorde = p => org && (Math.abs(p[0] - org[0]) < 0.25 || Math.abs(p[0] - (org[0] + T)) < 0.25 || Math.abs(p[2] - org[1]) < 0.25 || Math.abs(p[2] - (org[1] + T)) < 0.25);
const cabeza = (id, p) => !enBorde(p) && this._tramosDeNodo(id).length === 1, inv = p3.slice().reverse();
const cab0 = cabeza(t.desde, p3[0]), cab1 = cabeza(t.hasta, inv[0]);
const compacto = L > 30 && L <= 65, margenEje = compacto ? 33 : 62;
const eje = recorte(p3, cab0 ? margenEje : 0, cab1 ? Math.max(0, L - margenEje) : L);
if (eje.length > 1) this._discontinua(out, eje, '#f2f0ea', 0.12, 30, 20, 0.9);
const par = /(\d{2})\/(\d{2})/.exec(t.nombre || '');
for (const [q, es] of [[p3, cab0], [inv, cab1]]) {
if (!es) continue;
if (L > 10) for (const sx of [-1, 1]) cinta(out, [enS(q, 1.5), enS(q, 3.2)], 2.2, '#4ade80', 0.138, sx * (t.calzada_m / 2 - 3.5));
const uIni = compacto ? 4 : 6, uFin = compacto ? 16 : 36;
if (L > (compacto ? 28 : 40)) for (let k = 0; k < 6; k++) for (const sx of [-1, 1]) cinta(out, densa([enS(q, uIni), enS(q, uFin)], 10), 1.8, '#f2f0ea', 0.128, sx * (3.2 + k * 3.3));
if (L > 30) {
const sNum = compacto ? 19 : 44, alto = compacto ? 9.5 : 11.0, ancho = compacto ? 2.3 : 2.7, sep = compacto ? 3.8 : 4.4;
const pA = enS(q, sNum), pB = enS(q, Math.min(L - 0.5, sNum + alto));
const dx = pB[0] - pA[0], dz = pB[2] - pA[2], dL = Math.hypot(dx, dz) || 1;
const fx = dx / dL, fz = dz / dL, rx = fz, rz = -fx;
const deg = (Math.atan2(fx, fz) * 180 / Math.PI + 360) % 360;
let txt;
if (par) {
const d1 = Math.abs(((+par[1] * 10 - deg + 540) % 360) - 180);
const d2 = Math.abs(((+par[2] * 10 - deg + 540) % 360) - 180);
txt = d1 <= d2 ? par[1] : par[2];
} else txt = String(Math.round(deg / 10) || 36).padStart(2, '0');
const pt = (cx, cz, u, v) => [cx + rx * (u * ancho) + fx * (v * alto), pA[1] + (pB[1] - pA[1]) * v, cz + rz * (u * ancho) + fz * (v * alto)];
for (let di = 0; di < 2; di++) {
const lat = (di === 0 ? -sep : sep), cx = pA[0] + rx * lat, cz = pA[2] + rz * lat;
for (const k of (DIG[txt[di]] || [])) { const [a, b] = SEG[k]; cinta(out, [pt(cx, cz, a[0], a[1]), pt(cx, cz, b[0], b[1])], 1.25, '#f2f0ea', 0.135); }
}
}
if (L > 460) for (const sx of [-1, 1]) cinta(out, densa([enS(q, 400), enS(q, 450)], 10), 9, '#f2f0ea', 0.125, sx * 7.5);
}
}
_cebras(out, n, cr, s, cebrasCiclo = null) {
const viales = cr ? cr.brazos.map(b => b.t) : this._tramosDeNodo(n.id).filter(t => t.red === 'vial' && !AEROPUERTO[t.tipo] && t.desde !== t.hasta);
const dos = viales.length < 3, sinPoligono = !cr && !dos ? Math.max(...viales.map(t => t.calzada_m ?? t.ancho_m)) / 2 + 1.2 : 0;
const enPaso = dos && cebrasCiclo ? cebrasCiclo.find(h => Math.hypot(h.x - n.posicion[0], h.z - n.posicion[1]) < 4) : null;
if (enPaso) {
if (n.cruce !== 'semaforo' || !viales.length) return;
const t = viales[0], p = this._perfilFuera(t, n.id, s); if (!p) return;
const wc = Math.max(2.4, ...this._tramosDeNodo(n.id).filter(u => u.red === 'ciclovia').map(u => u.ancho_m || 0)), h = Math.max(1.2, wc / 2 + 0.2), c = t.calzada_m ?? t.ancho_m;
if (largo(p) >= h + 1) cinta(out, recorte(p, h + 0.3, h + 0.7), c / 2, '#f4f1e6', 0.12, c / 4);
return;
}
viales.forEach((t, i) => {
if (dos ? i > 0 : cr && !cr.limpio[i]) return;
const p = this._perfilFuera(t, n.id, s); if (!p) return;
const d = dos ? (cr ? cr.d[i] : 0) + 2.2 : cr ? cr.d[i] : sinPoligono, L = largo(p), c = t.calzada_m ?? t.ancho_m; if (L < d + 3.4) return;
const tira = recorte(p, d + 0.3, d + 2.7);
for (let k = -3; k <= 3; k++) cinta(out, tira, c / 14, '#f4f1e6', 0.12, k * c / 7);
if (n.cruce === 'semaforo') cinta(out, recorte(p, d + 2.95, d + 3.35), c / 2, '#f4f1e6', 0.12, c / 4);
});
}
_cruce(id) {
const C = this._cruces || (this._cruces = new Map()), c = C.get(id); if (c && c.rev === this._revNodos) return c.v;
let v = null; const n = this.nodos.get(id);
if (n) {
const vs = this._tramosDeNodo(id).filter(t => t.red === 'vial' && !AEROPUERTO[t.tipo] && t.desde !== t.hasta && t.puntos.length > 1);
if (vs.length >= 2 && !(vs.length === 2 && vs.some(t => t.nivel))) {
const cruceEn = o => this._tramosDeNodo(o).filter(u => u.red === 'vial').length >= 3;
const brazos = vs.map(t => { let L = 0; for (let i = 1; i < t.puntos.length; i++) L += Math.hypot(t.puntos[i][0] - t.puntos[i - 1][0], t.puntos[i][1] - t.puntos[i - 1][1]); return { t, u: salidaDe(t, id), w: (t.calzada_m ?? t.ancho_m) / 2, W: Math.max(t.ancho_m, t.calzada_m ?? t.ancho_m) / 2, L, fraccion: cruceEn(t.desde === id ? t.hasta : t.desde) ? 0.5 : 0.9 }; });
const r = recortesCruce(brazos, vs.length === 2 ? { margen: 0 } : undefined);
if (r) { const bd = bandasCruce(brazos);
v = { n, brazos, orden: r.orden, d: r.d, esquinas: r.esquinas, limpio: r.limpio, izq: bd.izq, der: bd.der, de: new Map(brazos.map((b, i) => [b.t, r.d[i]])),
limpioDe: new Map(brazos.map((b, i) => [b.t, r.limpio[i]])), bandas: new Map(brazos.map((b, i) => [b.t, { izq: bd.izq[i], der: bd.der[i] }])) }; }
}
}
C.set(id, { rev: this._revNodos, v }); return v;
}
_perfilFuera(t, id, s) {
const n0 = this.nodos.get(t.desde); if (!n0) return null;
const p3 = alturasTramo(t, n0.altura_m), td = t.nivel >= 1 ? this._tendida(t, p3, s) : this._aNivel(t, p3, s), pv = td ? td.q : p3;
return t.hasta === id && t.desde !== id ? [...pv].reverse() : pv;
}
_piezasCruce(cr, s) {
const perf = cr.brazos.map(b => this._perfilFuera(b.t, cr.n.id, s));
const punto = (i, d, lado) => {
const p = perf[i]; if (!p) return [cr.n.posicion[0], cr.n.posicion[1], cr.n.altura_m];
const P = enS(p, d), A = enS(p, Math.max(0, d - 0.01)), B = enS(p, d + 0.01); let dx = B[0] - A[0], dz = B[2] - A[2], l = Math.hypot(dx, dz);
if (l < 1e-6) { dx = cr.brazos[i].u[0]; dz = cr.brazos[i].u[1]; l = 1; }
return [P[0] - dz / l * lado, P[2] + dx / l * lado, P[1]];
};
const pz = piezasCruce(cr.brazos, cr, { izq: cr.izq, der: cr.der }, punto, cr.n.posicion), a3 = p => [p[0], p[2], p[1]];
return { cunas: pz.cunas.map(H => H.map(a3)), esquinas: pz.esquinas.map(H => H.map(a3)) };
}
_puentes(g, decks, s, R) {
if (!decks.length) return;
const geoms = [], mm = new Malla(), suelo = (x, z) => this._suelo(s, x, z);
for (const { t, p3 } of decks) {
for (let i = 1; i < p3.length; i++) this._agregar(this.rejPuente, { a: [p3[i - 1][0], p3[i - 1][2]], b: [p3[i][0], p3[i][2]], ha: p3[i - 1][1], hb: p3[i][1], r: t.ancho_m / 2 + 0.3 }, Math.min(p3[i - 1][0], p3[i][0]) - t.ancho_m, Math.min(p3[i - 1][2], p3[i][2]) - t.ancho_m, Math.max(p3[i - 1][0], p3[i][0]) + t.ancho_m, Math.max(p3[i - 1][2], p3[i][2]) + t.ancho_m);
const a = p3[0], b = p3[p3.length - 1], cx = (a[0] + b[0]) / 2, cz = (a[2] + b[2]) / 2;
if (t.red === 'vial' && Math.abs(cx - 1350) < 40 && Math.abs(cz - 750) < 120) { geoms.push(this._puenteIconico(t, p3)); continue; }
const q = densa(p3, 5), alto = q.map(p => p[1] - suelo(p[0], p[2]) > 1.2), fuera = this._fueraDe(t);
for (let i = 0; i < q.length; i++) {
if (!alto[i]) continue;
let j = i; while (j + 1 < q.length && alto[j + 1]) j++;
this._tramoPuente(mm, q.slice(Math.max(0, i - 1), Math.min(q.length, j + 2)), t, R, fuera, suelo);
i = j;
}
}
if (mm.v.length) geoms.push(mm.geometria());
const geo = unir(geoms); if (geo) { const m = new THREE.Mesh(geo, this.mat.plano); m.name = 'puentes'; m.castShadow = true; g.add(m); const f = new THREE.Mesh(geo, this.mat.planoFantasma); f.name = 'puentes-fantasma'; f.userData.compartida = true; f.renderOrder = 2; g.add(f); }
}
_tramoPuente(mm, q, t, R, fuera, suelo) {
const ancho = t.ancho_m;
tablero(mm, q, ancho + 0.6, -0.05, 1.1, '#9aa0aa');
for (const sz of [-1, 1]) {
const off = sz * (ancho / 2 + 0.15);
for (const r of corridas(R, q, off, fuera)) {
const eje = desplazada(r, off), L = largo(eje); if (L < 0.3) continue;
tablero(mm, eje, 0.08, 0.79, 0.08, '#c0c4ca');
for (let d = 0; d <= L + 0.01; d += L / Math.max(1, Math.round(L / 2.5))) { const p = enS(eje, d); mm.caja(p[0], p[1] + 0.4, -p[2], 0.06, 0.7, 0.06, '#c0c4ca'); }
}
}
const L = largo(q);
for (let d = Math.min(12, L / 2); d < L - 4; d += 24) {
const p = enS(q, d), p2 = enS(q, Math.min(L, d + 1)), p1 = enS(q, Math.max(0, d - 1)), h0 = suelo(p[0], p[2]), arriba = p[1] - 1.15, abajo = h0 - 0.3;
if (arriba - abajo < 2.5 || sobreOtraVia(R, p[0], p[2], fuera)) continue;
const ang = Math.atan2(p2[2] - p1[2], p2[0] - p1[0]), alto = arriba - abajo;
mm.en(p[0], (arriba + abajo) / 2, -p[2], ang, 0, 0, 1, 1, 1, m => m.caja(0, 0, 0, 1.8, alto, ancho * 0.55, '#8a8f96'));
}
}
_puenteIconico(t, p3) {
const a = p3[0], b = p3[p3.length - 1], largo = Math.hypot(b[0] - a[0], b[2] - a[2]), ancho = t.ancho_m;
const ang = Math.atan2(b[2] - a[2], b[0] - a[0]), ym = (a[1] + b[1]) / 2, cx = (a[0] + b[0]) / 2, cz = (a[2] + b[2]) / 2, inc = Math.atan2(b[1] - a[1], largo);
const M = new THREE.Matrix4().makeRotationY(ang).multiply(new THREE.Matrix4().makeRotationZ(inc)).setPosition(cx, ym, Zs(cz));
const mm = new Malla();
mm.caja(0, -0.6, 0, largo, 1.1, ancho + 0.6, '#9aa0aa');
for (const sz of [-1, 1]) { mm.caja(0, 0.75, sz * (ancho / 2 + 0.15), largo, 0.08, 0.08, '#c0c4ca'); for (let x = -largo / 2; x <= largo / 2; x += 2.5) mm.caja(x, 0.4, sz * (ancho / 2 + 0.15), 0.06, 0.7, 0.06, '#c0c4ca'); }
for (let x = -largo / 2 + 14; x < largo / 2 - 8; x += 24) mm.caja(x, -7.5, 0, 1.8, 14, ancho * 0.55, '#8a8f96');
const apice = 30;
mm.en(0, 0, 0, Math.PI / 2, 0, 0, 1, 1, 1, q => { const pl = HITOS.pilon(apice, ancho + 5); for (let i = 0; i < pl.v.length; i += 9) q.tri([pl.v[i], pl.v[i + 1], pl.v[i + 2]], [pl.v[i + 3], pl.v[i + 4], pl.v[i + 5]], [pl.v[i + 6], pl.v[i + 7], pl.v[i + 8]], [pl.col[i], pl.col[i + 1], pl.col[i + 2]], pl.emi[i / 3]); });
for (const sz of [-1, 1]) for (let k = 1; k <= 7; k++) for (const sx of [-1, 1]) {
const x0 = 0, y0 = apice - 2 - k * 0.6, x1 = sx * k * largo / 16, y1 = 0.6, L = Math.hypot(x1 - x0, y1 - y0), ang2 = Math.atan2(y1 - y0, x1 - x0);
mm.en((x0 + x1) / 2, (y0 + y1) / 2, sz * (ancho / 2 - 0.3), 0, 0, ang2 - Math.PI / 2, 1, 1, 1, q => q.caja(0, 0, 0, 0.09, L, 0.09, '#e8e4c4', 0.2));
}
return transformada(mm.geometria(), M);
}
_suelo(s, x, z) {
const id = this.idSector(x, z); if (id && this.datos.has(id)) return this.altura(x, z);
const r = s.relieve, i = Math.max(0, Math.min(r.nx - 1, Math.round((x - s.origen[0]) / 10))), j = Math.max(0, Math.min(r.nz - 1, Math.round((z - s.origen[1]) / 10)));
return r.alturas_m[j * r.nx + i];
}
_tendida(t, p3, s) {
const q = densa(p3, 5), w = (t.calzada_m ?? t.ancho_m) / 2, sube = []; let alguno = false;
for (let i = 0; i < q.length; i++) {
const a = q[Math.max(0, i - 1)], b = q[Math.min(q.length - 1, i + 1)], dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, nx = -dz / l * w, nz = dx / l * w, p = q[i];
const h = Math.max(this._suelo(s, p[0], p[2]), this._suelo(s, p[0] + nx, p[2] + nz), this._suelo(s, p[0] - nx, p[2] - nz)) + 0.06;
sube.push(h > p[1]); if (h > p[1]) { q[i] = [p[0], h, p[2]]; alguno = true; }
}
return alguno ? { q, sube } : null;
}
_aNivel(t, p3, s) {
if (t._aNivel !== undefined) return t._aNivel;
if (t.nivel) return (t._aNivel = null);
const vial = t.red === 'vial', borde = vial ? t.ancho_m / 2 : t.ancho_m / 2 + 0.25, dyMin = vial ? 0.07 : DY_BORDE_CICLO + 0.015, ciclo = t.red === 'ciclovia';
const q = enLaMalla(densa(p3, 4), s.relieve && s.tamano_m ? s.tamano_m / (s.relieve.nx - 1) : 10), n = q.length, L = new Array(n), S = [0];
const V = ciclo && !this._soloRelieve ? new Array(n).fill(0) : null;
let falta = false;
const alt = (x, z) => { const id = this.idSector(x, z); if (id && this.datos.has(id)) return this.altura(x, z); falta = true; return this._suelo(s, x, z); };
for (let i = 1; i < n; i++) S.push(S[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][2] - q[i - 1][2]));
for (let i = 0; i < n; i++) {
const p = q[i]; let T = alt(p[0], p[2]);
for (const [a, b] of [[q[Math.max(0, i - 1)], q[Math.min(n - 1, i + 1)]], [q[Math.max(0, i - 1)], p], [p, q[Math.min(n - 1, i + 1)]]]) {
const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz); if (l < 1e-6) continue; const nx = -dz / l, nz = dx / l;
for (const o of [-borde, borde, -borde / 2, borde / 2]) T = Math.max(T, alt(p[0] + nx * o, p[2] + nz * o));
}
L[i] = Math.min(ALZA_MAX, Math.max(0, T - dyMin + 0.03 - p[1]));
if (V) {
const a = q[Math.max(0, i - 1)], b = q[Math.min(n - 1, i + 1)], ux = b[0] - a[0], uz = b[2] - a[2], lu = Math.hypot(ux, uz);
const e = this._viaEncima(p[0], p[2], borde, () => { falta = true; }, p[1] + L[i], lu > 1e-6 ? [[ux / lu, uz / lu]] : null);
if (e > -Infinity) V[i] = Math.max(0, Math.min(ALZA_VIA, e + 0.08 - dyMin + 0.03 - p[1]));
}
}
for (let i = 1; i < n; i++) L[i] = Math.max(L[i], L[i - 1] - RAMPA_ALZA * (S[i] - S[i - 1]));
for (let i = n - 2; i >= 0; i--) L[i] = Math.max(L[i], L[i + 1] - RAMPA_ALZA * (S[i + 1] - S[i]));
const na = this.nodos?.get(t.desde), nb = this.nodos?.get(t.hasta), St = S[n - 1];
const A = na ? this._alzaNodo(s, na) : null, B = nb ? this._alzaNodo(s, nb) : null;
if ((na && na._alza === undefined) || (nb && nb._alza === undefined)) falta = true;
if (A !== null || B !== null) for (let i = 0; i < n; i++) {
let lo = 0, hi = Infinity;
if (A !== null) { lo = Math.max(lo, A - RAMPA_ALZA * S[i]); hi = Math.min(hi, A + RAMPA_ALZA * S[i]); }
if (B !== null) { lo = Math.max(lo, B - RAMPA_ALZA * (St - S[i])); hi = Math.min(hi, B + RAMPA_ALZA * (St - S[i])); }
L[i] = lo <= hi ? Math.min(hi, Math.max(lo, L[i])) : (A ?? B) + ((B ?? A) - (A ?? B)) * (St ? S[i] / St : 0);
}
if (V) {
for (let i = 1; i < n; i++) V[i] = Math.max(V[i], V[i - 1] - RAMPA_VIA * (S[i] - S[i - 1]));
for (let i = n - 2; i >= 0; i--) V[i] = Math.max(V[i], V[i + 1] - RAMPA_VIA * (S[i + 1] - S[i]));
for (let i = 0; i < n; i++) {
if (A !== null) V[i] = Math.min(V[i], A + RAMPA_VIA * S[i]);
if (B !== null) V[i] = Math.min(V[i], B + RAMPA_VIA * (St - S[i]));
L[i] = Math.max(L[i], V[i]);
}
}
const sube = L.map(v => v > 0.005); let alguno = false;
for (let i = 0; i < n; i++) if (sube[i]) { q[i] = [q[i][0], q[i][1] + L[i], q[i][2]]; alguno = true; }
const r = alguno ? { q, sube } : null;
if (!falta) t._aNivel = r;
return r;
}
_viaEncima(x, zs, hw, falta, base = -Infinity, rumbos = null) {
let h = -Infinity, alto = -Infinity, puente = false; const ids = new Set(), mira = base > -Infinity;
for (const dx of [-16, 0, 16]) for (const dz of [-16, 0, 16]) { const id = this.idSector(x + dx, zs + dz); if (id) ids.add(id); }
for (const id of ids) {
const d = this.datos.get(id); if (!d) { falta(); continue; }
const l = this._vialesDe(d).get(Math.floor(x / 20) * 1e6 + Math.floor(zs / 20)); if (!l) continue;
for (const v of l) {
if (v.puente) { if (mira && !puente && distSeg([x, zs], v.a, v.b).d <= v.r + PUENTE_CERCA) puente = true; continue; }
let e, cruza = true;
if (v.tri) e = sobreTriangulo(x, zs, v.tri, hw);
else {
const r = distSeg([x, zs], v.a, v.b); if (r.d > v.r + hw) continue;
e = v.ha + (v.hb - v.ha) * r.t;
if (rumbos) { const ux = v.b[0] - v.a[0], uz = v.b[1] - v.a[1], lu = Math.hypot(ux, uz); cruza = lu > 1e-6 && rumbos.every(u => Math.abs(ux * u[0] + uz * u[1]) < COS_CRUCE * lu); }
}
if (mira && cruza && e > base + PASO_BAJO) alto = Math.max(alto, e); else h = Math.max(h, e);
}
}
return puente ? h : Math.max(h, alto);
}
_vialesDe(d) {
const c = d._viales; if (c && (c.fija || c.rev === this._revNodos)) return c.R;
const R = new Map(), C = 20, M = 2.5;
let fija = true;
for (const t of d.tramos) {
if (t.red !== 'vial' || AEROPUERTO[t.tipo] || t.puntos.length < 2) continue;
if (t.nivel > 0) {
const r = t.ancho_m / 2, Mp = r + PUENTE_CERCA;
for (let i = 1; i < t.puntos.length; i++) {
const a = t.puntos[i - 1], b = t.puntos[i], o = { a, b, r, puente: true };
for (let gx = Math.floor((Math.min(a[0], b[0]) - Mp) / C); gx <= Math.floor((Math.max(a[0], b[0]) + Mp) / C); gx++)
for (let gz = Math.floor((Math.min(a[1], b[1]) - Mp) / C); gz <= Math.floor((Math.max(a[1], b[1]) + Mp) / C); gz++) { const k = gx * 1e6 + gz, l = R.get(k); if (l) l.push(o); else R.set(k, [o]); }
}
continue;
}
if (t.nivel) continue;
const n0 = this.nodos.get(t.desde); if (!n0) { fija = false; continue; }
const p3 = alturasTramo(t, n0.altura_m), td = this._aNivel(t, p3, d), pv = td ? td.q : p3, r = t.ancho_m / 2;
if (t._aNivel === undefined) fija = false;
for (let i = 1; i < pv.length; i++) {
const a = pv[i - 1], b = pv[i], o = { a: [a[0], a[2]], b: [b[0], b[2]], ha: a[1], hb: b[1], r };
for (let gx = Math.floor((Math.min(a[0], b[0]) - r - M) / C); gx <= Math.floor((Math.max(a[0], b[0]) + r + M) / C); gx++)
for (let gz = Math.floor((Math.min(a[2], b[2]) - r - M) / C); gz <= Math.floor((Math.max(a[2], b[2]) + r + M) / C); gz++) { const k = gx * 1e6 + gz, l = R.get(k); if (l) l.push(o); else R.set(k, [o]); }
}
}
for (const n of d.nodos || []) {
const cr = this._cruce(n.id); if (!cr) continue;
const pz = this._piezasCruce(cr, d);
for (const H of [...pz.cunas, ...pz.esquinas]) for (let i = 1; i < H.length - 1; i++) {
const tri = [[H[0][0], H[0][2], H[0][1]], [H[i][0], H[i][2], H[i][1]], [H[i + 1][0], H[i + 1][2], H[i + 1][1]]], o = { tri };
for (let gx = Math.floor((Math.min(tri[0][0], tri[1][0], tri[2][0]) - M) / C); gx <= Math.floor((Math.max(tri[0][0], tri[1][0], tri[2][0]) + M) / C); gx++)
for (let gz = Math.floor((Math.min(tri[0][1], tri[1][1], tri[2][1]) - M) / C); gz <= Math.floor((Math.max(tri[0][1], tri[1][1], tri[2][1]) + M) / C); gz++) { const k = gx * 1e6 + gz, l = R.get(k); if (l) l.push(o); else R.set(k, [o]); }
}
}
const T = d.tamano_m || this.idx.tamano;
for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) { const id = this.idSector(d.origen[0] + T * (i + 0.5), d.origen[1] + T * (j + 0.5)); if (id && !this.datos.has(id)) fija = false; }
d._viales = { rev: this._revNodos, fija, R }; return R;
}
_alzaNodo(s, n) {
if (n._alza !== undefined) return n._alza;
if (this._nodosFijos?.has(n.id)) return (n._alza = 0);
let falta = false;
const alt = (x, z) => { const id = this.idSector(x, z); if (id && this.datos.has(id)) return this.altura(x, z); falta = true; return this._suelo(s, x, z); };
const [x, z] = n.posicion; let T = alt(x, z);
for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; for (const r of [RADIO_CRUCE / 2, RADIO_CRUCE]) T = Math.max(T, alt(x + Math.cos(a) * r, z + Math.sin(a) * r)); }
let v = Math.min(ALZA_MAX, Math.max(0, T - 0.07 + 0.03 - n.altura_m));
const ts = this._tramosDeNodo(n.id);
if (!this._soloRelieve && ts.length && ts.every(u => u.red === 'ciclovia')) {
const rumbos = [];
for (const u of ts) { const P = u.puntos, k = u.desde === n.id ? 0 : P.length - 1, o = P[k === 0 ? 1 : k - 1], ux = o[0] - P[k][0], uz = o[1] - P[k][1], lu = Math.hypot(ux, uz); if (lu > 1e-6) rumbos.push([ux / lu, uz / lu]); }
const e = this._viaEncima(x, z, Math.max(...ts.map(u => u.ancho_m / 2 + 0.25)), () => { falta = true; }, n.altura_m + v, rumbos.length ? rumbos : null);
if (e > -Infinity) v = Math.max(v, Math.min(ALZA_VIA, e - n.altura_m));
}
if (!falta) n._alza = v;
return v;
}
_cerramiento(s, v, libreDeVias, junto) {
const pol = v.pol, h = v.h, cem = h.clase === 'cementerio', dep = !cem && h.clase !== 'campus', mm = new Malla();
const PINTURA = [['#2f6f4f', '#e6e1d4'], ['#2b5d8a', '#e6e1d4'], ['#eeece4', '#b8b1a3'], ['#4d545b', '#d8d2c4'], ['#7a2e2e', '#e6e1d4']];
const [cReja, cMuro] = cem ? ['#5b6168', '#d9d3c3'] : dep ? ['#2f6f4f', '#d8d2c4'] : PINTURA[hash(h.id) % PINTURA.length], alto = cem ? 2.6 : 2.4, muroH = cem ? 2.6 : 0.5;
const nom = h.nombre || '', U = !dep && /universi|polit[eé]cnic|tecnol[oó]gic|hospital|cl[ií]nica|\bsena\b|eafit|esumer/i.test(nom) || (!/colegio|escuela|liceo|educativ|jard[ií]n/i.test(nom) && (h.area_m2 || 0) > 20000);
const pts = [];
for (let i = 0; i < pol.length; i++) { const a = pol[i], b = pol[(i + 1) % pol.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.05) continue; const n = Math.max(1, Math.ceil(l / 3)); for (let k = 0; k < n; k++) pts.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); }
const N = pts.length; if (N < 6) return null;
let area = 0; for (let i = 0; i < N; i++) { const a = pts[i], b = pts[(i + 1) % N]; area += a[0] * b[1] - b[0] * a[1]; }
const nAd = pts.map((_, i) => { const a = pts[(i - 1 + N) % N], b = pts[(i + 1) % N], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return area > 0 ? [-dz / l, dx / l] : [dz / l, -dx / l]; });
const T = s.tamano_m || this.idx.tamano, o = s.origen, lado = ([x, z]) => (Math.abs(x - o[0]) < 0.3 ? 1 : 0) | (Math.abs(x - o[0] - T) < 0.3 ? 2 : 0) | (Math.abs(z - o[1]) < 0.3 ? 4 : 0) | (Math.abs(z - o[1] - T) < 0.3 ? 8 : 0);
const enBorde = pts.map(lado), corte = (i, j) => (enBorde[i] & enBorde[j]) !== 0;
for (let i = 0; i < N; i++) {
if (enBorde[i]) continue; const n = nAd[i]; let q = pts[i], corrido = 0;
for (let it = 0; it < 4; it++) { let m = 0;
for (const e of this._cerca(this.rejVia, q[0], q[1], 18)) { if (e.ha == null) continue; const { d, t } = distSeg(q, e.a, e.b); if (d >= e.rs + 0.65) continue;
const fx = e.a[0] + (e.b[0] - e.a[0]) * t, fz = e.a[1] + (e.b[1] - e.a[1]) * t; m = Math.max(m, (fx - q[0]) * n[0] + (fz - q[1]) * n[1] + e.rs + 0.65); }
m = Math.min(m, 14 - corrido); if (m <= 0.01) break; q = [q[0] + n[0] * m, q[1] + n[1] * m]; corrido += m; }
pts[i] = q;
}
const viaCerca = (x, z) => { for (const e of this._cerca(this.rejVia, x, z, 4)) if (distSeg([x, z], e.a, e.b).d < e.rs + 0.6) return true; return false; };
const libre = pts.map(([x, z]) => libreDeVias(x, z, 0.6) && !viaCerca(x, z) && !junto(x, z, 0.4) && !this.agua(x, z) && !this.enPieza(x, z));
const alt = (x, z) => this._suelo(s, x, z), S = ([x, z], dy = 0) => [x, alt(x, z) + dy, Zs(z)], Y = pts.map(([x, z]) => alt(x, z));
const abre = U ? 3 : 2, hasta = (g, paso) => { let k = g, d = 0; for (let c = 0; c < N / 2 && d < abre; c++) { const q = (k + paso + N) % N; if (!libre[q] || enBorde[q]) break; d += Math.hypot(pts[q][0] - pts[k][0], pts[q][1] - pts[k][1]); k = q; } return k; };
const cabe = i => { const a = hasta(i, -1), b = hasta(i, 1); return a === i || b === i ? 0 : Math.hypot(pts[b][0] - pts[a][0], pts[b][1] - pts[a][1]); };
let g = -1, mejor = Infinity; const recortado = enBorde.some(Boolean);
for (let i = 0; i < N; i++) { if (!libre[i] || enBorde[i]) continue; const w = cabe(i); if (w < 2.5) continue; const [x, z] = pts[i], angosto = w < 2 * abre - 0.1 ? 15 : 0;
if (g < 0 && !recortado) g = i;
for (const e of this._cerca(this.rejVia, x, z, 30)) { if (e.ha == null) continue; const d = distSeg([x, z], e.a, e.b).d - e.rs; if (d > 30) continue; const k = d - Math.min(e.rs, 12) * 0.6 + angosto; if (k < mejor) { mejor = k; g = i; } } }
if (g < 0) return null;
const ia = hasta(g, -1), ib = hasta(g, 1), abierto = i => (i - ia + N) % N < (ib - ia + N) % N;
const va = pts.map((_, i) => { const j = (i + 1) % N; if (!libre[i] || !libre[j] || abierto(i) || corte(i, j) || Math.abs(Y[i] - Y[j]) > 2.5) return false;
const mx = (pts[i][0] + pts[j][0]) / 2, mz = (pts[i][1] + pts[j][1]) / 2; return libreDeVias(mx, mz, 0.4) && !viaCerca(mx, mz) && !junto(mx, mz, 0.2); });
const prisma = (q, x, y, z, w, a, d, col, puntas, tapa) => { const ex = w / 2, ey = a / 2, ez = d / 2, p = [[x - ex, y - ey, z - ez], [x + ex, y - ey, z - ez], [x + ex, y + ey, z - ez], [x - ex, y + ey, z - ez], [x - ex, y - ey, z + ez], [x + ex, y - ey, z + ez], [x + ex, y + ey, z + ez], [x - ex, y + ey, z + ez]];
q.quad(p[0], p[4], p[7], p[3], col); q.quad(p[5], p[1], p[2], p[6], col); if (puntas) { q.quad(p[4], p[5], p[6], p[7], col); q.quad(p[1], p[0], p[3], p[2], col); } if (tapa) q.quad(p[3], p[7], p[6], p[2], col); };
const tramo = (p0, p1, dy, t, a, col, puntas = false) => { const dx = p1[0] - p0[0], dz = p1[2] - p0[2], d = p1[1] - p0[1], l = Math.hypot(dx, dz); if (l < 0.05) return; mm.en(p0[0] + dx / 2, p0[1] + dy + d / 2, p0[2] + dz / 2, Math.atan2(dx, dz), Math.atan2(-d, l), 0, 1, 1, 1, q => prisma(q, 0, 0, 0, t, a, Math.hypot(l, d), col, puntas, true)); };
const poste = (x, y, z, w, a, col) => prisma(mm, x, y + a / 2, z, w, a, w, col, true, false);
let metros = 0;
for (let i = 0; i < N; i++) {
if (!va[i]) continue; const j = (i + 1) % N, A = [pts[i][0], Y[i], Zs(pts[i][1])], B = [pts[j][0], Y[j], Zs(pts[j][1])];
tramo(A, B, muroH / 2 - 0.15, 0.22, muroH + 0.3, cMuro, true);
if (cem) tramo(A, B, muroH + 0.04, 0.3, 0.08, '#eeeae0');
else {
poste(A[0], A[1], A[2], 0.09, alto, cReja); if (!va[j]) poste(B[0], B[1], B[2], 0.09, alto, cReja);
tramo(A, B, alto - 0.04, 0.05, 0.06, cReja); tramo(A, B, muroH + 0.12, 0.05, 0.05, cReja);
for (const f of [1 / 3, 2 / 3]) poste(A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f + muroH, A[2] + (B[2] - A[2]) * f, 0.035, alto - muroH, cReja);
}
const a = pts[i], b = pts[j], n = nAd[i];
this._agregar(this.rejBaranda, { a, b, ha: Y[i], hb: Y[j], n: [-n[0], -n[1]], alto }, Math.min(a[0], b[0]) - 1, Math.min(a[1], b[1]) - 1, Math.max(a[0], b[0]) + 1, Math.max(a[1], b[1]) + 1);
metros += Math.hypot(b[0] - a[0], b[1] - a[1]);
}
if (metros < 5) return null;
this.stats.cerramientos_m = (this.stats.cerramientos_m || 0) + metros;
{
const PA = pts[ia], PB = pts[ib], n = nAd[g], w = Math.hypot(PB[0] - PA[0], PB[1] - PA[1]) || 1, t = [(PB[0] - PA[0]) / w, (PB[1] - PA[1]) / w], ry = Math.atan2(t[0], -t[1]);
const en = (P, u, k) => [P[0] + t[0] * u + n[0] * k, P[1] + t[1] * u + n[1] * k];
s.portones.push({ c: pts[g], adentro: n, ancho: w, lote: h.id, nombre: nom, clase: cem ? 'cementerio' : dep ? 'deportiva' : U ? 'universidad' : 'colegio' });
for (const P of [PA, PB]) mm.en(P[0], alt(P[0], P[1]), Zs(P[1]), ry, 0, 0, 1, 1, 1, q => { prisma(q, 0, 1.45, 0, 0.5, 2.9, 0.5, cMuro, true, true); prisma(q, 0, 2.95, 0, 0.6, 0.1, 0.6, '#eeeae0', true, true); });
{ const L = w * 0.85, q0 = S(en(PB, 0.3, 0.35)), q1 = S(en(PB, 0.3 + L, 0.35)), nb = Math.max(2, Math.round(L / 0.3));
tramo(q0, q1, alto - 0.12, 0.07, 0.1, cReja); tramo(q0, q1, 0.18, 0.07, 0.12, cReja);
for (let k = 0; k <= nb; k++) { const f = k / nb; poste(q0[0] + (q1[0] - q0[0]) * f, q0[1] + (q1[1] - q0[1]) * f + 0.06, q0[2] + (q1[2] - q0[2]) * f, k % nb ? 0.035 : 0.08, alto - 0.12, cReja); } }
const c = en(PA, -1.7, 2.5);
if (!junto(c[0], c[1], 1.6) && libreDeVias(c[0], c[1], 1.5) && !this.enPieza(c[0], c[1]))
mm.en(c[0], alt(c[0], c[1]), Zs(c[1]), ry, 0, 0, 1, 1, 1, q => { prisma(q, 0, 1.3, 0, 2.4, 2.6, 2.4, cMuro, true, true); prisma(q, 0, 1.55, 0, 2.46, 0.8, 2.46, '#36424d', true, false); prisma(q, 0, 2.68, 0, 3.0, 0.16, 3.0, '#8e8a80', true, true); });
if (!cem && U) { const q0 = S(en(PA, 0.35, 1.0)), q1 = S(en(PB, -0.4, 1.0)); poste(q0[0], q0[1], q0[2], 0.3, 1.0, '#3d4650'); tramo(q0, q1, 0.95, 0.08, 0.08, '#e4572e'); }
if (!cem && !dep && !U) { const q = en(PB, 1.2, -1.2), yq = alt(q[0], q[1]); poste(q[0], yq, Zs(q[1]), 0.07, 2.2, '#8a9096'); mm.en(q[0], yq + 2.2, Zs(q[1]), Math.atan2(n[0], -n[1]), 0, Math.PI / 4, 1, 1, 1, k => k.caja(0, 0, -0.05, 0.6, 0.6, 0.03, '#f2c230')); }
}
return mm;
}
_hNodo(s, n) { return n.altura_m + this._alzaNodo(s, n); }
_pisable({ q, sube }, r, rs, dy) {
for (let i = 1; i < q.length; i++) {
if (!sube[i - 1] && !sube[i]) continue;
const A = [q[i - 1][0], q[i - 1][2]], B = [q[i][0], q[i][2]];
this._agregar(this.rejVia, { a: A, b: B, r, rs, ha: q[i - 1][1] + dy, hb: q[i][1] + dy }, Math.min(A[0], B[0]) - r, Math.min(A[1], B[1]) - r, Math.max(A[0], B[0]) + r, Math.max(A[1], B[1]) + r);
}
}
_calzadasDe(s) {
const T = s.tamano_m || this.idx.tamano, x0 = s.origen[0] - 40, z0 = s.origen[1] - 40, x1 = s.origen[0] + T + 40, z1 = s.origen[1] + T + 40;
const toca = p => p[0] > x0 && p[0] < x1 && p[1] > z0 && p[1] < z1;
const tramos = [], discos = [], nodos = new Set(), lista = [s];
for (const e of this.idx.cerca(s.origen[0] + T / 2, s.origen[1] + T / 2, T * 1.6)) { const d = this.datos.get(e.id); if (d && d !== s) lista.push(d); }
for (const d of lista) for (const t of d.tramos) {
if (t.red === 'vial' ? AEROPUERTO[t.tipo] : t.red !== 'ciclovia') continue;
if (d !== s && !t.puntos.some(toca)) continue;
tramos.push(t); nodos.add(t.desde); nodos.add(t.hasta);
}
for (const id of nodos) {
const n = this.nodos.get(id); if (!n || !toca(n.posicion)) continue;
const viales = this._tramosDeNodo(id).filter(t => t.red === 'vial');
if (viales.length < 3 || viales.some(t => AEROPUERTO[t.tipo])) continue;
const cr = this._cruce(id), cebra = n.cruce === 'cebra' || n.cruce === 'semaforo';
if (!cr) { discos.push({ n, c: n.posicion, h: n.altura_m, r: Math.max(...viales.map(t => t.calzada_m)) / 2 + 0.6 }); continue; }
const [cx, cz] = n.posicion, pol = [];
cr.orden.forEach((i, q) => {
const b = cr.brazos[i], d = Math.min(b.L, cr.d[i] + (cebra && cr.limpio[i] ? 3 : 0.2)), nx = -b.u[1] * b.w, nz = b.u[0] * b.w;
pol.push([cx + b.u[0] * d - nx, cz + b.u[1] * d - nz], [cx + b.u[0] * d + nx, cz + b.u[1] * d + nz]);
const e = cr.esquinas[q]; if (e) pol.push([cx + e.p[0], cz + e.p[1]]);
});
discos.push({ n, c: n.posicion, h: n.altura_m, r: Math.max(...pol.map(p => Math.hypot(p[0] - cx, p[1] - cz))) + 0.1, pol });
}
const perfil = (t, h0) => { const p3 = alturasTramo(t, h0); const td = t.nivel >= 1 ? this._tendida(t, p3, s) : t.red === 'vial' && AEROPUERTO[t.tipo] ? null : this._aNivel(t, p3, s); return td ? td.q : p3; };
return rejillaCalzadas(tramos, id => this.nodos.get(id)?.altura_m, discos, perfil);
}
_fueraDe(t) {
const fuera = new Set([t]);
for (const id of [t.desde, t.hasta]) {
const otros = this._tramosDeNodo(id).filter(u => u !== t && u.red === t.red);
if (otros.length === 1) { fuera.add(otros[0]); continue; }
const [ax, az] = salidaDe(t, id); let mejor = null, cos = -0.819;
for (const u of otros) { const [bx, bz] = salidaDe(u, id), d = ax * bx + az * bz; if (d < cos) { cos = d; mejor = u; } }
if (mejor) fuera.add(mejor);
}
return fuera;
}
_marcasVia(out, lineas, t, p3, R, fuera) {
const c = t.calzada_m, borde = c / 2 - 0.2, tipo = t.tipo, gemela = tipo === 'avenida' || tipo === 'carretera' ? ladoGemela(t, p3, R) : 0;
const linea = (q, desplaz, ancho, color, dy) => { for (const r of corridas(R, q, desplaz, fuera)) cinta(lineas, r, ancho, color, dy, desplaz); };
const discontinua = (q, desplaz, color, dy, ancho = 0.12) => { for (const r of corridas(R, q, desplaz, fuera)) this._discontinua(lineas, r, color, dy, 3, 4, ancho, desplaz); };
for (const sx of [-1, 1]) linea(p3, sx * borde, 0.14, gemela === sx ? '#ffd23a' : '#f4f1e6', 0.115);
if (conAndenAlto(t)) {
const o = c / 2 - 0.16;
for (const sx of [-1, 1]) for (const r of corridas(R, p3, sx * o, fuera)) {
cinta(out, r, 0.32, '#8e8b83', 0.108, sx * o);
const L = largo(r);
for (let d = sx > 0 ? 6 : 21; d < L - 4; d += 30) { const q = recorte(r, d, d + 0.9); if (q.length > 1) cinta(out, q, 0.34, '#34373a', 0.112, sx * (c / 2 - 0.19)); }
}
const tapa = rgb('#4b4e51');
for (const r of corridas(R, p3, 0, fuera)) {
const L = largo(r);
for (let d = 14; d < L - 10; d += 45) {
const P = enS(r, d), Q = enS(r, d + 0.5), dx = Q[0] - P[0], dz = Q[2] - P[2], l = Math.hypot(dx, dz) || 1, lado = c / 4 * ((Math.round(d / 45) % 2) ? 1 : -1);
const cx = P[0] - dz / l * lado, cz = P[2] + dx / l * lado, y = P[1] + 0.112, ctr = [cx, y, cz];
for (let k = 0; k < 10; k++) { const a0 = k / 10 * Math.PI * 2, a1 = (k + 1) / 10 * Math.PI * 2; triArriba(out, ctr, [cx + Math.cos(a0) * 0.34, y, cz + Math.sin(a0) * 0.34], [cx + Math.cos(a1) * 0.34, y, cz + Math.sin(a1) * 0.34], tapa); }
}
}
}
if (gemela) {
const n = Math.max(1, Math.min(5, Math.round(c / 3.4)));
for (let k = 1; k < n; k++) discontinua(p3, -c / 2 + k * c / n, '#f4f1e6', 0.12);
} else if (tipo === 'avenida') {
const L = largo(p3), corte = id => { const vs = this._tramosDeNodo(id).filter(u => u.red === 'vial'); if (vs.length >= 3) { const d = this._cruce(id)?.de.get(t); return d !== undefined && d !== null ? d + 4.4 : Math.max(...vs.map(u => u.calzada_m)) / 2 + 4.6; } const otra = vs.find(u => u !== t); return otra && otra.tipo === 'avenida' ? 0 : otra ? 6 : 3; };
const sep = recorte(p3, corte(t.desde), L - corte(t.hasta));
if (sep.length > 1) for (const r of corridas(R, sep, 0, fuera, 1.2, 4)) murete(out, r, 1.4, 0.15, 0.1, SEPARADOR, '#d6d2c8');
for (const s2 of [-1, 1]) discontinua(p3, s2 * c / 4, '#f4f1e6', 0.12);
} else if (tipo !== 'glorieta' && tipo !== 'peatonal') discontinua(p3, 0, tipo === 'carretera' ? '#ffd23a' : '#f4f1e6', 0.118, 0.14);
}
_vestirCentro(s, poner, libreDeVias) {
const H = id => s.hitos.find(h => h.id === id), glo = H('glorieta_km0'), sede = s.objetos.find(o => o.id === 'sede_emsay'), plaza = H('plaza_rotativa');
const fuera = s.tramos.filter(t => t.tipo !== 'glorieta');
const enEdificio = (x, z) => [...this._cerca(this.rejObs, x, z, 2)].some(o => dentro([x, z], o.huella));
const libre = (x, z, m) => !this.agua(x, z) && !enEdificio(x, z) && fuera.every(t => { for (let i = 1; i < t.puntos.length; i++) if (distSeg([x, z], t.puntos[i - 1], t.puntos[i]).d < t.ancho_m / 2 + m) return false; return true; });
const zona = (x, z) => this.zonaEn(x, z);
if (glo) {
const [cx, cz] = glo.posicion, R = glo.radio_m || 22, isla = R - 6;
for (let i = 0; i < 12; i++) { const a = (i + 0.5) * Math.PI / 6, x = cx + Math.sin(a) * (isla - 5.5), z = cz + Math.cos(a) * (isla - 5.5); poner('flores', x, z, a, zona(x, z)); }
for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6, x = cx + Math.sin(a) * (isla - 2.2), z = cz + Math.cos(a) * (isla - 2.2); poner('arbol', x, z, a * 3, zona(x, z), undefined, 0.8); }
for (const g of [0, 45, 135, 225, 315]) { const a = g * Math.PI / 180, x = cx + Math.sin(a) * (R + 5.1), z = cz + Math.cos(a) * (R + 5.1); if (libre(x, z, 0.4)) poner('poste', x, z, a + Math.PI, zona(x, z)); }
}
if (sede && sede.frente === 'sur') {
const xs = sede.huella.map(p => p[0]), z0 = Math.min(...sede.huella.map(p => p[1])), cx = (Math.min(...xs) + Math.max(...xs)) / 2;
const cosas = [['jardinera', cx - 9, z0 - 2.4, 0], ['jardinera', cx + 9, z0 - 2.4, 0], ['buzon', cx + 14, z0 - 2.2, Math.PI], ['bandera', cx - 20, z0 - 2, 0], ['bandera', cx + 22, z0 - 2, 0],
['banca', cx - 31, z0 - 3, Math.PI], ['kiosco', Math.max(...xs) - 5, z0 - 6.5, -Math.PI / 2], ['poste', cx - 26, z0 - 4, 0], ['poste', cx + 26, z0 - 4, 0]];
for (const [n, x, z, ry] of cosas) if (libre(x, z, 0.6)) poner(n, x, z, ry, zona(x, z));
}
if (plaza) {
const pol = plaza.poligono, xs = pol.map(p => p[0]), zs = pol.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs);
const en = (x, z, m = 0.8) => dentro([x, z], pol) && libre(x, z, m);
let fz = z0 + 4; while (fz < Math.max(...zs) - 10 && en((x0 + x1) / 2, fz + 10, 4)) fz += 2;
const fx = (x0 + x1) / 2, fc = Math.max(z0 + 14, (z0 + fz) / 2);
poner('fuente', fx, fc, 0, zona(fx, fc));
for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, x = fx + Math.sin(a) * 5.6, z = fc + Math.cos(a) * 5.6; if (en(x, z)) poner('flores', x, z, a, zona(x, z)); }
for (let i = 0; i < 4; i++) { const a = (i + 0.5) * Math.PI / 2, x = fx + Math.sin(a) * 9.5, z = fc + Math.cos(a) * 9.5; if (en(x, z)) poner('banca', x, z, a + Math.PI, zona(x, z)); }
for (let z = z0 + 4; z < fz; z += 9) { if (en(x0 + 3.5, z)) poner('arbol', x0 + 3.5, z, z, zona(x0, z), undefined, 0.95); }
for (let x = x0 + 12; x < x1 - 2; x += 8) { if (en(x, z0 + 3.5)) poner('arbol', x, z0 + 3.5, x, zona(x, z0), undefined, 0.9); }
for (const [x, z] of [[x0 + 2, z0 + 2], [x1 - 2, z0 + 2], [x1 - 2, fz - 2], [x0 + 2, fz - 2]]) if (en(x, z, 0.3)) poner('poste', x, z, 0, zona(x, z));
if (en(x1 - 5, fc + 8, 1.5)) { poner('kiosco', x1 - 5, fc + 8, Math.PI / 2, zona(x1, fc)); if (en(x1 - 5, fc + 1.5)) poner('buzon', x1 - 5, fc + 1.5, Math.PI / 2, zona(x1, fc)); }
}
}
_plazaUva(s, h, mm) {
const alt = (x, z) => this._alturaEn(s, x, z), U = uvaPlan(h, alt), { r, cx, cz, g } = U, hh = hash(h.id), K = U.tanque;
const paso = (s.tamano_m || this.idx?.tamano || 500) / Math.max(1, s.relieve.nx - 1), TUBOS = ['#e2553b', '#f0a030', '#3fa34d', '#2f86c6', '#9a55b4', '#e3c33a'];
const capa = (pol, dy, col) => { for (const q of tendida(pol, s.origen[0], s.origen[1], paso)) { const V = q.map(([x, z]) => [x, alt(x, z) + dy, Zs(z)]); for (let i = 1; i + 1 < V.length; i++) { const A = V[0], B = V[i], C = V[i + 1], n = (B[2] - A[2]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[2] - A[2]); if (n >= 0) mm.tri(A, B, C, col); else mm.tri(A, C, B, col); } } };
const P = (a, d) => [cx + Math.cos(a) * d, cz + Math.sin(a) * d], N = 28, arco = (a0, a1, d0, d1) => [P(a0, d0), P(a1, d0), P(a1, d1), P(a0, d1)];
const caja = (x, z, y0, a, l, alto, ancho, col, e = 0) => mm.en(x, y0 + alto / 2, Zs(z), a, 0, 0, 1, 1, 1, q => q.caja(0, 0, 0, l, alto, ancho, col, e));
const anillo = TUBOS[hh % TUBOS.length];
for (let i = 0; i < N; i++) { const a0 = i / N * 2 * Math.PI, a1 = (i + 1) / N * 2 * Math.PI; capa(arco(a0, a1, K ? K.rt : 0.01, r - 1), 0.06, '#d8d2c4'); capa(arco(a0, a1, r - 1, r), 0.06, anillo); }
const dF = K ? (K.rt + r) / 2 : 0, aF = g + Math.PI / 2, [fx, fz] = dF ? P(aF, dF) : [cx, cz], lF = Math.max(2.4, Math.min(5, (K ? r - K.rt : r) * 0.6));
capa([[fx - lF / 2, fz - lF / 2], [fx + lF / 2, fz - lF / 2], [fx + lF / 2, fz + lF / 2], [fx - lF / 2, fz + lF / 2]], 0.08, '#7f97a0');
const nF = lF > 3.5 ? 4 : 3;
for (let i = 0; i < nF; i++) for (let j = 0; j < nF; j++) { const x = fx - lF / 2 + lF * (i + 0.5) / nF, z = fz - lF / 2 + lF * (j + 0.5) / nF, al = 0.9 + ((hh >>> (i * 3 + j)) % 5) * 0.27; mm.cilindro(x, alt(x, z) + 0.08, Zs(z), 0.07, al, 5, '#bfe6f2', 0.3, 0.03); }
const ancho = K ? r - K.rt - 1.4 : r * 0.42;
if (ancho >= 3.2) {
const aS = g + Math.PI, dS = K ? K.rt + 0.7 + ancho / 2 : r * 0.5, [sx, sz] = P(aS, dS), cw = Math.min(10, ancho * 1.7), ux = Math.cos(aS), uz = Math.sin(aS), vx = -uz, vz = ux;
const Q = (a, b) => [sx + ux * a + vx * b, sz + uz * a + vz * b], y0 = alt(sx, sz), esq = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
const top = esq.map(([a, b]) => { const [x, z] = Q(a * ancho / 2, b * cw / 2); return [x, y0 + 4.6 + (a > 0 ? 0.8 : 0), Zs(z)]; });
mm.quad(top[0], top[1], top[2], top[3], '#f4f3ee');
for (const [a, b] of esq) { const [x, z] = Q(a * (ancho / 2 - 0.3), b * (cw / 2 - 0.3)); mm.cilindro(x, alt(x, z), Zs(z), 0.1, y0 + 4.6 + (a > 0 ? 0.8 : 0) - alt(x, z), 6, '#e7e6e0', 0, 0.1, false); }
}
const nT = r >= 12 ? 7 : 5, lejos = (a, b, m) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) < m;
for (let k = 0; k < nT; k++) {
const a = g + Math.PI / 5 + k * 2 * Math.PI / nT; if (K && lejos(a, g, 0.45)) continue; if (ancho >= 3.2 && lejos(a, g + Math.PI, 0.5)) continue;
const [x, z] = P(a, r - 1.6), y = alt(x, z), col = TUBOS[(hh + k) % TUBOS.length], ry = a + Math.PI;
mm.cilindro(x, y, Zs(z), 0.22, 4.2, 6, col);
mm.en(x, y + 4.0, Zs(z), ry, 0, 0, 1, 1, 1, q => { q.caja(0.65, 0, 0, 1.5, 0.42, 0.42, col); q.caja(1.2, -0.27, 0, 0.36, 0.12, 0.36, '#fff3cc', 1); });
}
const rb = K ? K.rt + (r - K.rt) * 0.72 : r * 0.72, aB = g - Math.PI / 2, nB = 12;
for (let k = 0; k < nB; k++) {
const t0 = -0.75 + 1.5 * k / nB, t1 = -0.75 + 1.5 * (k + 1) / nB, p0 = P(aB + t0, rb + 0.5 * Math.sin(t0 * 6)), p1 = P(aB + t1, rb + 0.5 * Math.sin(t1 * 6));
const xm = (p0[0] + p1[0]) / 2, zm = (p0[1] + p1[1]) / 2, l = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) + 0.05, ry = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]), y = alt(xm, zm);
caja(xm, zm, y, ry, l, 0.42, 0.55, '#c9c2b2'); caja(xm, zm, y + 0.42, ry, l, 0.06, 0.6, '#a5713f');
}
if (!K) return;
const { rt, yT, abajo, yF, n, paso: pE, ancho: wE, ux, uz, vx, vz } = K, NT = 20;
mm.cilindro(cx, abajo - 0.3, Zs(cz), rt, yT - 0.9 - abajo + 0.3, NT, '#e4e0d6', 0, rt, false);
mm.cilindro(cx, yT - 0.9, Zs(cz), rt + 0.03, 0.9, NT, anillo, 0, rt + 0.03, false);
for (let i = 0; i < NT; i++) { const a0 = i / NT * 2 * Math.PI, a1 = (i + 1) / NT * 2 * Math.PI, A = [cx, yT, Zs(cz)], B = [cx + Math.cos(a0) * rt, yT, Zs(cz + Math.sin(a0) * rt)], C = [cx + Math.cos(a1) * rt, yT, Zs(cz + Math.sin(a1) * rt)], nn = (B[2] - A[2]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[2] - A[2]); if (nn >= 0) mm.tri(A, B, C, '#bdb5a3'); else mm.tri(A, C, B, '#bdb5a3'); }
for (let i = 0; i < NT; i++) {
const a0 = i / NT * 2 * Math.PI, a1 = (i + 1) / NT * 2 * Math.PI, am = (a0 + a1) / 2; if (lejos(am, g, 0.22)) continue;
const [x0, z0] = P(a0, rt - 0.12), [x1, z1] = P(a1, rt - 0.12);
caja((x0 + x1) / 2, (z0 + z1) / 2, yT + 0.98, Math.atan2(z1 - z0, x1 - x0), Math.hypot(x1 - x0, z1 - z0) + 0.04, 0.06, 0.06, '#30393f');
mm.cilindro(x0, yT, Zs(z0), 0.03, 1.04, 4, '#30393f');
}
for (let k = 0; k < n; k++) {
const d0 = rt + (n - k) * pE, d1 = rt + (n - k - 1) * pE, dm = (d0 + d1) / 2, x = cx + ux * dm, z = cz + uz * dm, yk = U.escalones[k].piso, y0 = Math.min(yF, alt(x, z)) - 0.3;
caja(x, z, y0, g, d0 - d1 + 0.02, yk - y0, wE, k % 2 ? '#bdb6a6' : '#b3ac9c');
}
const largo = n * pE, alto = yT - yF, incl = Math.atan2(alto, largo);
for (const sg of [-1, 1]) {
const xm = cx + ux * (rt + largo / 2) + vx * sg * (wE / 2 - 0.05), zm = cz + uz * (rt + largo / 2) + vz * sg * (wE / 2 - 0.05), ym = (yF + yT) / 2 + 0.9;
mm.en(xm, ym, Zs(zm), g, 0, -incl, 1, 1, 1, q => q.caja(0, 0, 0, Math.hypot(largo, alto), 0.06, 0.06, '#30393f'));
}
}
_decorado(s) { const it = this._decoradoPorPartes(s); let r; do r = it.next(); while (!r.done); return r.value; }
*_decoradoPorPartes(s) {
let tPaso = performance.now();
const r = azar(hash(s.id) ^ 2811), geoms = [], cache = new Map();
const T = s.tamano_m || this.idx.tamano, nT = T > 300 ? 2 : 1, trozos = Array.from({ length: nT * nT }, () => []);
const cuadrante = (x, zs) => Math.min(nT - 1, Math.max(0, Math.floor((x - s.origen[0]) / T * nT))) + nT * Math.min(nT - 1, Math.max(0, Math.floor((zs - s.origen[1]) / T * nT)));
const modelo = (nombre, zona, arg) => { const k = nombre + ':' + zona.id + ':' + (arg ?? ''); let gg = cache.get(k); if (!gg) { const f = CIUDAD[nombre]; if (!f) return null; gg = f(arg).geometria({ paleta: zona.escenario }); cache.set(k, gg); } return gg; };
const T1 = s.tamano_m || this.idx.tamano, anchas = [];
for (const d of this.datos.values()) if (d !== s) for (const t of d.tramos) if (t.ancho_m > 20) { const r = t.ancho_m / 2 + 2;
let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity; for (const q of t.puntos) { x0 = Math.min(x0, q[0]); z0 = Math.min(z0, q[1]); x1 = Math.max(x1, q[0]); z1 = Math.max(z1, q[1]); }
if (x1 > s.origen[0] - r && x0 < s.origen[0] + T1 + r && z1 > s.origen[1] - r && z0 < s.origen[1] + T1 + r) anchas.push(t); }
const propias = anchas.length ? [...s.tramos, ...anchas] : s.tramos;
const libreDeVias = (x, zs, m) => { for (const t of propias) for (let i = 1; i < t.puntos.length; i++) if (distSeg([x, zs], t.puntos[i - 1], t.puntos[i]).d < t.ancho_m / 2 + m) return false; return true; };
const libreDeCalzada = (x, zs, m) => { for (const t of propias) { const mitad = t.red === 'vial' && Number.isFinite(t.calzada_m) ? t.calzada_m / 2 : t.ancho_m / 2; for (let i = 1; i < t.puntos.length; i++) if (distSeg([x, zs], t.puntos[i - 1], t.puntos[i]).d < mitad + m) return false; } return true; };
const puestos = [];
const poner = (nombre, x, zs, ry, zona, arg, k = 1, y) => { if (y === undefined && this.enPieza(x, zs)) return; const gg = modelo(nombre, zona, arg); if (!gg) return; puestos.push([x, zs]); const h = y ?? this.alturaCalle(x, zs); if (nombre === 'poste') this.faroles.set(Math.round(x) + ',' + Math.round(zs), [x, h, zs, ry, s.id]); const M = new THREE.Matrix4().makeRotationY(ry).scale(new THREE.Vector3(k, k, k)).setPosition(x, h, Zs(zs)); trozos[cuadrante(x, zs)].push(transformada(gg, M)); };
const elegir = lista => { let tot = 0; for (const it of lista) tot += it[1]; let v = r() * tot; for (const it of lista) { v -= it[1]; if (v <= 0) return it[0]; } return lista[0][0]; };
for (const t of s.tramos) {
if (performance.now() - tPaso > 6) { const sc = this._sectorConstruyendo; this._sectorConstruyendo = null; yield; tPaso = performance.now(); this._sectorConstruyendo = sc; }
if (t.red !== 'vial' || t.nivel === 1 || t.tipo === 'glorieta' || AEROPUERTO[t.tipo]) continue;
const pts = t.puntos, L = pts.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0); if (L < 24) continue;
const m0 = pts[Math.floor(pts.length / 2)], zona = this.zonaEn(m0[0], m0[1]), b = this.barrioEn(m0[0], m0[1]);
const cerca = (zona.decorado && zona.decorado.cerca || [['tree', 1]]).filter(([n]) => DECORADO[n]);
const paso = b && b.rural ? 26 : this.denso ? 34 : 19;
for (let s0 = 10; s0 < L - 10; s0 += paso) {
let acc = 0, i = 1; while (i < pts.length - 1 && acc + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]) < s0) { acc += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); i++; }
const a = pts[i - 1], bb = pts[i], l = Math.hypot(bb[0] - a[0], bb[1] - a[1]) || 1, f = Math.min(1, (s0 - acc) / l), dx = (bb[0] - a[0]) / l, dz = (bb[1] - a[1]) / l;
for (const lado of [1, -1]) {
if (r() < 0.25) continue;
const off = t.calzada_m / 2 + Math.max(0.7, t.anden_m * 0.55), x = a[0] + (bb[0] - a[0]) * f - dz * lado * off, zs = a[1] + (bb[1] - a[1]) * f + dx * lado * off;
if (!this.enIsla(x, zs) || this.agua(x, zs) || !libreDeCalzada(x, zs, 0.4) || this._cerca(this.rejObs, x, zs, 2).next().done === false && [...this._cerca(this.rejObs, x, zs, 2)].some(o => dentro([x, zs], o.huella))) continue;
const nombre = DECORADO[elegir(cerca)] || 'arbol';
poner(nombre, x, zs, Math.atan2(dx, dz) + (lado > 0 ? Math.PI : 0) + (nombre === 'poste' ? 0 : r() * 6.28), zona, nombre === 'valla' ? Math.floor(r() * 6) : nombre === 'arbol' ? especie(r) : nombre === 'arbusto' ? (r() < 0.4 ? 1 : 0) : undefined, nombre === 'arbol' || nombre === 'pino' ? 0.9 + r() * 0.5 : 1);
}
}
}
for (const n of s.nodos) {
if (performance.now() - tPaso > 6) { const sc = this._sectorConstruyendo; this._sectorConstruyendo = null; yield; tPaso = performance.now(); this._sectorConstruyendo = sc; }
if (n.cruce !== 'semaforo') continue;
const ts = this._tramosDeNodo(n.id).filter(t => t.red === 'vial'), zona = this.zonaEn(...n.posicion), ref = referenciaCruce(n, ts);
for (const t of ts.slice(0, 4)) {
const pts = t.hasta === n.id ? [...t.puntos].reverse() : t.puntos, a = pts[0], b = pts[1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l, d0 = t.calzada_m / 2 + 1.0, w = t.calzada_m / 2 + 0.8;
const x = a[0] + dx * (d0 + 3.5) - dz * w, zs = a[1] + dz * (d0 + 3.5) + dx * w;
poner('semaforo', x, zs, Math.atan2(dx, dz) + Math.PI, zona);
const u = salidaDe(t, n.id);
this.lucesSemaforo.set(Math.round(x) + ',' + Math.round(zs), [x, this.alturaCalle(x, zs), zs, Math.atan2(dx, dz) + Math.PI, s.id, n.posicion, ejeDe(ref, u[0], u[1])]); this.revisionSemaforos++;
}
}
for (const h of s.hitos) if (h.tipo === 'parque' && h.id !== 'playa' && h.id !== 'plaza_rotativa' && !/luces/i.test(h.id)) {
if (performance.now() - tPaso > 6) { const sc = this._sectorConstruyendo; this._sectorConstruyendo = null; yield; tPaso = performance.now(); this._sectorConstruyendo = sc; }
const pol = h.poligono, xs = pol.map(p => p[0]), zs2 = pol.map(p => p[1]), zona = this.zonaEn(h.posicion[0], h.posicion[1]);
for (let x = Math.min(...xs) + 6; x < Math.max(...xs) - 4; x += 13) for (let z = Math.min(...zs2) + 6; z < Math.max(...zs2) - 4; z += 13) {
const px = x + (r() - 0.5) * 6, pz = z + (r() - 0.5) * 6; if (!dentro([px, pz], pol) || !libreDeVias(px, pz, 1) || this.agua(px, pz)) continue;
const k = r(); poner(k < 0.62 ? (zona.id === 'zona_08' ? 'palmera' : 'arbol') : k < 0.8 ? 'banca' : k < 0.9 ? 'flores' : 'arbusto', px, pz, r() * 6.28, zona);
}
if (h.id === 'plaza_rotativa' || h.id === 'mercado_pulgas') poner('fuente', h.posicion[0], h.posicion[1], 0, zona);
}
const CONCRETO = ['#a7a195', '#9d978b'], CORONA = '#bdb7aa', HUMEDAD = '#8b8579', PINTURA = ['#3f8f86', '#4c8f4f', '#4a74a8', '#c99a3c', '#b8553f'];
for (const k of canchasDe(s)) {
if (performance.now() - tPaso > 6) { const sc = this._sectorConstruyendo; this._sectorConstruyendo = null; yield; tPaso = performance.now(); this._sectorConstruyendo = sc; }
const h = k.h, zona = this.zonaEn(k.c[0], k.c[1]);
if (h.tipo === 'juegos') { poner('juegos', k.c[0], k.c[1], Math.atan2(k.u[0], -k.u[1]), zona); continue; }
if (h.tipo === 'uva') { const mu = new Malla(); this._plazaUva(s, h, mu); trozos[cuadrante(k.c[0], k.c[1])].push(mu.geometria({ paleta: zona.escenario })); continue; }
const L = h.largo, W = h.ancho, [ux, uz] = k.u, vx = -uz, vz = ux, cx = k.c[0], cz = k.c[1], hh = hash(h.id), piso = (CANCHA_PISO[h.clase] || CANCHA_PISO.micro)(hh);
const alt = (x, z) => this._alturaEn(this.datos.get(this.idSector(x, z)) || s, x, z);
const nivel = Number.isFinite(h.nivel) ? h.nivel : null;
const en = (a, b) => [cx + ux * a + vx * b, cz + uz * a + vz * b], P3 = (a, b, dy) => { const [x, z] = en(a, b); return [x, (nivel ?? alt(x, z)) + dy, Zs(z)]; };
const R = s.relieve, paso = (s.tamano_m || this.idx?.tamano || 500) / Math.max(1, R.nx - 1), mm = new Malla();
const capa = (pol, dy, col) => {
if (nivel !== null && pol.length === 4) {
const [p0, p1, p2, p3] = pol, n = Math.max(1, Math.ceil(Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) / 4)), m = Math.max(1, Math.ceil(Math.hypot(p3[0] - p0[0], p3[1] - p0[1]) / 4));
const P = (i, j) => { const u = i / n, v = j / m, w0 = (1 - u) * (1 - v), w1 = u * (1 - v), w2 = u * v, w3 = (1 - u) * v; const [x, z] = en(w0 * p0[0] + w1 * p1[0] + w2 * p2[0] + w3 * p3[0], w0 * p0[1] + w1 * p1[1] + w2 * p2[1] + w3 * p3[1]); return [x, nivel + dy, Zs(z)]; };
const tri = (A, B, C) => { const k = (B[2] - A[2]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[2] - A[2]); if (k >= 0) mm.tri(A, B, C, col); else mm.tri(A, C, B, col); };
for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const A = P(i, j), B = P(i + 1, j), C = P(i + 1, j + 1), D = P(i, j + 1); tri(A, B, C); tri(A, C, D); }
return;
}
for (const q of nivel !== null ? [pol.map(([a, b]) => en(a, b))] : tendida(pol.map(([a, b]) => en(a, b)), s.origen[0], s.origen[1], paso)) {
const V = q.map(([x, z]) => [x, (nivel ?? alt(x, z)) + dy, Zs(z)]);
for (let i = 1; i + 1 < V.length; i++) { const A = V[0], B = V[i], C = V[i + 1], n = (B[2] - A[2]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[2] - A[2]); if (n >= 0) mm.tri(A, B, C, col); else mm.tri(A, C, B, col); } } };
const rect = (a0, b0, a1, b1) => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];
const pared = (P0, P1, yT0, yT1, yB0, yB1, ox, oz, col) => {
const A = [P0[0], yT0, Zs(P0[1])], B = [P1[0], yT1, Zs(P1[1])], C = [P1[0], yB1, Zs(P1[1])], D = [P0[0], yB0, Zs(P0[1])];
const e1 = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], e2 = [C[0] - A[0], C[1] - A[1], C[2] - A[2]], nx = e1[1] * e2[2] - e1[2] * e2[1], nz = e1[0] * e2[1] - e1[1] * e2[0];
if (nx * ox - nz * oz >= 0) mm.quad(A, B, C, D, col); else mm.quad(A, D, C, B, col);
};
const viga = (p0, p1, dy, t, alto, col) => { const dx = p1[0] - p0[0], dz = p1[2] - p0[2], d = p1[1] - p0[1], l = Math.hypot(dx, dz); if (l < 0.05) return; mm.en(p0[0] + dx / 2, p0[1] + dy + d / 2, p0[2] + dz / 2, Math.atan2(dx, dz), Math.atan2(-d, l), 0, 1, 1, 1, q2 => q2.caja(0, 0, 0, t, alto, Math.hypot(l, d), col)); };
const perimetro = (m, pasoP, f) => { const esq = rect(-L / 2 + m, -W / 2 + m, L / 2 - m, W / 2 - m); for (let e = 0; e < 4; e++) { const [a0, b0] = esq[e], [a1, b1] = esq[(e + 1) % 4], n = Math.max(1, Math.round(Math.hypot(a1 - a0, b1 - b0) / pasoP)); for (let q = 0; q < n; q++) f(P3(a0 + (a1 - a0) * q / n, b0 + (b1 - b0) * q / n, 0), P3(a0 + (a1 - a0) * (q + 1) / n, b0 + (b1 - b0) * (q + 1) / n, 0)); } };
const reflector = (p, alto) => { mm.cilindro(p[0], p[1], p[2], 0.14, alto, 6, '#8a9096'); mm.caja(p[0], p[1] + alto + 0.2, p[2], 1.3, 0.45, 0.35, '#d8dcd8'); };
if (piso.franja) { const nL = Math.max(1, Math.ceil(L / 4)); for (let i = 0; i < nL; i++) capa(rect(-L / 2 + L * i / nL, -W / 2, -L / 2 + L * (i + 1) / nL, W / 2), 0.05, i % 2 ? piso.franja : piso.color); }
else if (piso.borde) {
const iL = Math.max(1, L / 2 - 1.3), iW = Math.max(1, W / 2 - 1.3);
capa(rect(-iL, -iW, iL, iW), 0.05, piso.color);
for (const q of [rect(-L / 2, -W / 2, L / 2, -iW), rect(-L / 2, iW, L / 2, W / 2), rect(-L / 2, -iW, -iL, iW), rect(iL, -iW, L / 2, iW)]) capa(q, 0.05, piso.borde);
} else capa(rect(-L / 2, -W / 2, L / 2, W / 2), 0.05, piso.color);
let muro = 0;
if (nivel !== null) {
const yT = nivel + 0.05, esq = rect(-L / 2, -W / 2, L / 2, W / 2);
for (let e = 0; e < 4; e++) {
const [a0, b0] = esq[e], [a1, b1] = esq[(e + 1) % 4], l = Math.hypot(a1 - a0, b1 - b0), n = Math.max(1, Math.ceil(l / 2));
const E0 = en(a0, b0), E1 = en(a1, b1), ox = (E1[1] - E0[1]) / l, oz = -(E1[0] - E0[0]) / l;
for (let q = 0; q < n; q++) {
const P0 = en(a0 + (a1 - a0) * q / n, b0 + (b1 - b0) * q / n), P1 = en(a0 + (a1 - a0) * (q + 1) / n, b0 + (b1 - b0) * (q + 1) / n), t0 = alt(P0[0], P0[1]), t1 = alt(P1[0], P1[1]);
if (yT - t0 < 0.04 && yT - t1 < 0.04) continue;
muro = Math.max(muro, yT - Math.min(t0, t1));
for (let y = yT, j = 0; y > Math.min(t0, t1) - 0.3 + 0.01; j++) {
const yb = y - (j ? 1.5 : 0.25), b0y = Math.max(yb, t0 - 0.3), b1y = Math.max(yb, t1 - 0.3), suelo = yb <= Math.max(t0, t1) - 0.3;
if (y > b0y + 0.005 || y > b1y + 0.005) pared(P0, P1, y, y, Math.min(y, b0y), Math.min(y, b1y), ox, oz, !j ? CORONA : suelo ? HUMEDAD : CONCRETO[j % 2]);
y = yb;
}
const tMin = Math.min(t0, t1);
if (yT - tMin > 2.5 && Math.floor((q + 1) * l / n / 4) > Math.floor(q * l / n / 4)) {
const xm = (P0[0] + P1[0]) / 2 + ox * 0.15, zm = (P0[1] + P1[1]) / 2 + oz * 0.15, alto = yT - 0.25 - (tMin - 0.3);
mm.en(xm, tMin - 0.3 + alto / 2, Zs(zm), Math.atan2(E1[0] - E0[0], Zs(E1[1]) - Zs(E0[1])), 0, 0, 1, 1, 1, q2 => q2.caja(0, 0, 0, 0.3, alto, 0.4, CONCRETO[0]));
}
}
}
}
const linea = (a0, b0, a1, b1) => { const l = Math.hypot(a1 - a0, b1 - b0), na = -(b1 - b0) / l * 0.05, nb = (a1 - a0) / l * 0.05; capa([[a0 + na, b0 + nb], [a1 + na, b1 + nb], [a1 - na, b1 - nb], [a0 - na, b0 - nb]], 0.07, '#f2f1ea'); };
const mL = L / 2 - 1.6, mW = W / 2 - 1.6;
linea(-mL, -mW, mL, -mW); linea(mL, -mW, mL, mW); linea(mL, mW, -mL, mW); linea(-mL, mW, -mL, -mW);
if (h.clase !== 'tenis') linea(0, -mW, 0, mW); else linea(-mL, 0, mL, 0);
if (h.clase === 'futbol' || h.clase === 'micro') { const rc = Math.min(9.15, mW * 0.3); for (let q = 0; q < 12; q++) { const g0 = q / 12 * Math.PI * 2, g1 = (q + 1) / 12 * Math.PI * 2; linea(Math.cos(g0) * rc, Math.sin(g0) * rc, Math.cos(g1) * rc, Math.sin(g1) * rc); } }
if (h.clase === 'futbol') for (const sg of [-1, 1]) { const ap = Math.min(16.5, mL * 0.3), an = Math.min(20, mW * 0.6); linea(sg * mL, -an, sg * (mL - ap), -an); linea(sg * (mL - ap), -an, sg * (mL - ap), an); linea(sg * (mL - ap), an, sg * mL, an); }
if (h.clase === 'micro' || h.clase === 'baloncesto') {
const pintura = PINTURA[(hh >>> 3) % PINTURA.length], poste = (hh >>> 6) & 1 ? '#2e5e46' : '#7d868d', alto = 6 + (hh >>> 7) % 3, techo = (hh >>> 9) % 10 < (h.clase === 'micro' ? 7 : 5);
perimetro(0.1, 3, (p0, p1) => { viga(p0, p1, 0.45, 0.16, 0.9, pintura); mm.caja(p0[0], p0[1] + alto / 2, p0[2], 0.09, alto, 0.09, poste); viga(p0, p1, alto, 0.06, 0.06, poste); viga(p0, p1, 3.4, 0.04, 0.04, poste); });
if (techo) {
const n = Math.max(2, Math.round(L / 3)); for (let q = 0; q <= n; q++) { const a = -L / 2 + 0.1 + (L - 0.2) * q / n; viga(P3(a, -W / 2 + 0.1, 0), P3(a, W / 2 - 0.1, 0), alto, 0.03, 0.03, poste); }
for (const b of [-W / 6, W / 6]) viga(P3(-L / 2 + 0.1, b, 0), P3(L / 2 - 0.1, b, 0), alto, 0.03, 0.03, poste);
}
} else if (h.clase === 'tenis') {
perimetro(0.15, 3, (p0, p1) => { mm.caja(p0[0], p0[1] + 1.75, p0[2], 0.07, 3.5, 0.07, '#2d4f3a'); viga(p0, p1, 3.5, 0.05, 0.05, '#2d4f3a'); viga(p0, p1, 1.35, 0.03, 2.2, '#24473a'); });
for (const sg of [-1, 1]) reflector(P3(0, sg * (W / 2 - 0.4), 0), 8);
} else if (h.clase === 'futbol') {
for (const sg of [-1, 1]) {
const a = sg * (L / 2 - 0.3), bw = Math.min(W / 2 - 0.3, 22), n = Math.max(2, Math.round(2 * bw / 5));
for (let q = 0; q <= n; q++) { const p = P3(a, -bw + 2 * bw * q / n, 0); mm.caja(p[0], p[1] + 5, p[2], 0.12, 10, 0.12, '#7d868d'); }
for (const y of [3, 6.5, 10]) viga(P3(a, -bw, 0), P3(a, bw, 0), y, 0.04, 0.04, '#7d868d');
}
if (muro > 1.2) perimetro(0.15, 2, (p0, p1) => { mm.caja(p0[0], p0[1] + 0.55, p0[2], 0.06, 1.1, 0.06, '#8a9096'); viga(p0, p1, 1.1, 0.06, 0.06, '#8a9096'); });
if (L > 60) for (const [sa, sb] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) reflector(P3(sa * (L / 2 - 0.6), sb * (W / 2 - 0.6), 0), 12);
}
trozos[cuadrante(cx, cz)].push(mm.geometria({ paleta: zona.escenario }));
for (const sg of [-1, 1]) {
const ry = Math.atan2(sg * ux, -sg * uz), y = nivel !== null ? nivel + 0.05 : undefined;
if (h.clase === 'futbol' || h.clase === 'micro') { const [x, z] = en(sg * (mL - 0.1), 0); poner('arco', x, z, ry, zona, h.clase === 'futbol' ? 0 : 1, 1, y); }
if (h.clase === 'baloncesto' || h.clase === 'micro') { const [x, z] = en(sg * (mL - 1.2), 0); poner('tablero', x, z, ry, zona, undefined, 1, y); }
}
}
const junto = (x, zs, m) => { for (const o of this._cerca(this.rejObs, x, zs, m + 1)) { if (x < o.caja[0] - m || x > o.caja[2] + m || zs < o.caja[1] - m || zs > o.caja[3] + m) continue; if (dentro([x, zs], o.huella)) return true; const p = o.huella; for (let i = 0; i < p.length; i++) if (distSeg([x, zs], p[i], p[(i + 1) % p.length]).d < m) return true; } return false; };
for (const v of verdesDe(s)) {
if (performance.now() - tPaso > 6) { const sc = this._sectorConstruyendo; this._sectorConstruyendo = null; yield; tPaso = performance.now(); this._sectorConstruyendo = sc; }
const { V, pol, caja } = v, zona = this.zonaEn(v.h.posicion[0], v.h.posicion[1]), pesoT = V.lista.reduce((a, it) => a + it[2], 0);
for (let x = caja[0] + V.paso / 2; x < caja[2]; x += V.paso) for (let z = caja[1] + V.paso / 2; z < caja[3]; z += V.paso) {
const px = x + (r() - 0.5) * V.paso * 0.8, pz = z + (r() - 0.5) * V.paso * 0.8, k = r(); if (k > V.total) continue;
if (!dentroXZ(px, pz, pol) || canchaEn(s, px, pz) || junto(px, pz, 1.5) || !libreDeVias(px, pz, 1) || this.agua(px, pz)) continue;
let w = r() * pesoT, it = V.lista[0]; for (const c of V.lista) { w -= c[2]; if (w <= 0) { it = c; break; } }
const arg = it[1] === 'especie' ? especie(r) : it[1] ?? undefined, esc = it[0] === 'banca' || it[0] === 'flores' ? 1 : V.escala[0] + r() * (V.escala[1] - V.escala[0]) * (it[0] === 'arbusto' ? 0.4 : 1);
poner(it[0], px, pz, r() * 6.28, zona, arg, esc);
}
}
s.portones = [];
for (const v of verdesDe(s)) if (v.h.clase === 'campus' || v.h.clase === 'cementerio' || DEPORTIVA.test(v.h.nombre || '')) {
if (performance.now() - tPaso > 6) { const sc = this._sectorConstruyendo; this._sectorConstruyendo = null; yield; tPaso = performance.now(); this._sectorConstruyendo = sc; }
const zona = this.zonaEn(v.h.posicion[0], v.h.posicion[1]), mc = this._cerramiento(s, v, libreDeVias, junto);
if (mc) trozos[cuadrante(v.h.posicion[0], v.h.posicion[1])].push(mc.geometria({ paleta: zona.escenario }));
}
this._vestirCentro(s, poner, libreDeVias);
if (s.origen[1] === 0 && !this.denso && this.indice?.tipo !== 'embalse') for (let x = s.origen[0] + 8; x < s.origen[0] + (s.tamano_m || ANCHO_SECTOR); x += 16) for (const z of [175, 196]) {
const px = x + (r() - 0.5) * 8, pz = z + (r() - 0.5) * 8; if (!this.enIsla(px, pz) || this.agua(px, pz) || !libreDeVias(px, pz, 1.2) || this.altura(px, pz) < 0.4) continue;
const zona = this.zonas.zonas[7]; poner(r() < 0.55 ? 'palmera' : 'sombrilla', px, pz, r() * 6.28, zona);
}
for (const h of s.hitos) if (h.tipo === 'playa' && h.poligono) {
if (performance.now() - tPaso > 6) { const sc = this._sectorConstruyendo; this._sectorConstruyendo = null; yield; tPaso = performance.now(); this._sectorConstruyendo = sc; }
const pol = h.poligono, x0 = Math.max(s.origen[0], Math.min(...pol.map(p => p[0]))), x1 = Math.min(s.origen[0] + (s.tamano_m || ANCHO_SECTOR), Math.max(...pol.map(p => p[0])));
const z0 = Math.max(s.origen[1], Math.min(...pol.map(p => p[1]))), z1 = Math.min(s.origen[1] + (s.tamano_m || ANCHO_SECTOR), Math.max(...pol.map(p => p[1])));
for (let x = x0 + 3; x < x1; x += 9) for (let z = z0 + 3; z < z1; z += 9) {
const px = x + (r() - 0.5) * 6, pz = z + (r() - 0.5) * 6;
if (!dentro([px, pz], pol) || !this.enIsla(px, pz) || this.agua(px, pz) || !libreDeVias(px, pz, 1.5)) continue;
const alto = this.altura(px, pz), zona = this.zonaEn(px, pz), k = r(); if (alto < 0.3) continue;
if (alto > 1.15) { if (k < 0.34) poner('palmera', px, pz, r() * 6.28, zona); else if (k < 0.37) poner('ducha', px, pz, r() * 6.28, zona); continue; }
if (alto < 0.45) { if (k < 0.04) poner('bote', px, pz, r() * 6.28, zona); continue; }
if (k < 0.2) { const g = r() * 6.28; poner('sombrilla', px, pz, g, zona); poner('silla', px + Math.cos(g) * 1.2, pz + Math.sin(g) * 1.2, g + Math.PI / 2, zona, (r() * 4) | 0); }
else if (k < 0.25) poner('sentado', px, pz, r() * 6.28, zona, (r() * 4) | 0);
else if (k < 0.262 && alto > 0.6 && alto < 1.0) poner('salvavidas', px, pz, r() * 6.28, zona);
}
}
for (let x = s.origen[0] + 7; x < s.origen[0] + (s.tamano_m || ANCHO_SECTOR); x += 17) for (let z = s.origen[1] + 7; z < s.origen[1] + (s.tamano_m || ANCHO_SECTOR); z += 17) {
if (performance.now() - tPaso > 6) { const sc = this._sectorConstruyendo; this._sectorConstruyendo = null; yield; tPaso = performance.now(); this._sectorConstruyendo = sc; }
const px = x + (r() - 0.5) * 12, pz = z + (r() - 0.5) * 12, b = this.barrioEn(px, pz);
const rural = !b || b.rural, dens = !b ? 0.08 : b.id === 'loma_alta' ? 0.55 : b.id === 'bosque_lagos' ? 0.5 : b.rural ? 0.32 : 0.02;
if (r() > dens || verdeEn(s, px, pz) || canchaEn(s, px, pz) || !this.enIsla(px, pz) || this.agua(px, pz) || this.altura(px, pz) < 1.5 || !libreDeVias(px, pz, 2.5) || [...this._cerca(this.rejObs, px, pz, 8)].some(o => dentro([px, pz], o.huella) || Math.hypot(px - (o.caja[0] + o.caja[2]) / 2, pz - (o.caja[1] + o.caja[3]) / 2) < 9)) continue;
const zona = this.zonaEn(px, pz), lejos = (zona.decorado && zona.decorado.lejos || [['tree', 1]]).filter(([n]) => DECORADO[n]);
const nombre = rural ? DECORADO[elegir(lejos.length ? lejos : [['tree', 1]])] || 'arbol' : 'arbol';
if (nombre === 'valla' || nombre === 'poste' || nombre === 'banca') continue;
poner(nombre, px, pz, r() * 6.28, zona, undefined, nombre === 'pino' ? 1.4 + r() * 1.2 : nombre === 'arbol' ? 1 + r() * 0.8 : 1);
}
this._ponerUtileria(s, puestos, libreDeCalzada);
trozos[0].push(...geoms);
if (performance.now() - tPaso > 6) { const sc = this._sectorConstruyendo; this._sectorConstruyendo = null; yield; tPaso = performance.now(); this._sectorConstruyendo = sc; }
const mallas = [];
trozos.forEach((gs, k) => {
const geo = unir(gs); if (!geo) return;
const m = new THREE.Mesh(geo, this.mat.plano); m.name = 'decorado'; m.castShadow = true; m.receiveShadow = false;
if (nT > 1) { const i = k % nT, j = Math.floor(k / nT); m.userData.caja = [s.origen[0] + i * T / nT, s.origen[1] + j * T / nT, s.origen[0] + (i + 1) * T / nT, s.origen[1] + (j + 1) * T / nT]; }
mallas.push(m);
});
if (!mallas.length) return null;
if (mallas.length === 1 && nT === 1) return mallas[0];
const grupo = new THREE.Group(); grupo.name = 'decorado'; for (const m of mallas) grupo.add(m); return grupo;
}
animar(dt) { for (const a of this.aspas) a.rotation.z += dt * 0.8; AGUA.uTiempo.value = (AGUA.uTiempo.value + dt) % 10000; }
_soltarSemaforos(id) { for (const [k, f] of this.lucesSemaforo) if (f[4] === id) { this.lucesSemaforo.delete(k); this.revisionSemaforos++; } }
_ponerUtileria(s, puestos, libreDeCalzada) {
if (this.denso || this.indice?.tipo === 'embalse') return;
const r = azar(hash(s.id) ^ 0x7e57), lista = [];
const enEdificio = (x, zs) => [...this._cerca(this.rejObs, x, zs, 2)].some(o => dentro([x, zs], o.huella));
const libre = (x, zs, m = 0.6) => this.enIsla(x, zs) && !this.agua(x, zs) && libreDeCalzada(x, zs, m) && !enEdificio(x, zs) &&
!puestos.some(p => Math.abs(p[0] - x) < 1.4 && Math.abs(p[1] - zs) < 1.4 && Math.hypot(p[0] - x, p[1] - zs) < 1.4) && !lista.some(q => Math.hypot(q.x - x, q.z - zs) < 0.9);
const grupo = piezas => { if (!piezas.every(([, x, zs]) => libre(x, zs))) return 0; for (const [tipo, x, zs, rumbo] of piezas) lista.push({ id: s.id + ':u' + lista.length, tipo, x, z: zs, rumbo, sector: s.id }); return piezas.length; };
const plaza = s.hitos.find(h => h.id === 'plaza_rotativa' && h.poligono);
if (plaza) {
const pol = plaza.poligono, xs = pol.map(p => p[0]), zs = pol.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs);
for (let x = x1 - 4; x > x0 + 4; x -= 1.5) {
const fila = Array.from({ length: 7 }, (_, i) => ['cono', x, z0 + 8 + i * 3.5, 0]);
if (fila.every(([, px, pz]) => dentro([px, pz], pol)) && grupo(fila)) break;
}
}
const prob = 0.1;
for (const t of s.tramos) {
if (t.red !== 'vial' || t.nivel === 1 || t.tipo === 'glorieta' || AEROPUERTO[t.tipo]) continue;
const pts = t.puntos, L = pts.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0); if (L < 24) continue;
const m0 = pts[Math.floor(pts.length / 2)], b = this.barrioEn(m0[0], m0[1]); if (b && b.rural) continue;
const paso = 19, mitad = Number.isFinite(t.calzada_m) ? t.calzada_m / 2 : t.ancho_m / 2, anden = Number.isFinite(t.anden_m) ? t.anden_m : 2;
for (let s0 = 10 + paso / 2; s0 < L - 10; s0 += paso) for (const lado of [1, -1]) {
if (r() >= prob) continue;
let acc = 0, i = 1; while (i < pts.length - 1 && acc + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]) < s0) { acc += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); i++; }
const a = pts[i - 1], bb = pts[i], l = Math.hypot(bb[0] - a[0], bb[1] - a[1]) || 1, f = Math.min(1, (s0 - acc) / l), dx = (bb[0] - a[0]) / l, dz = (bb[1] - a[1]) / l;
const cx = a[0] + (bb[0] - a[0]) * f, cz = a[1] + (bb[1] - a[1]) * f, en = off => [cx - dz * lado * off, cz + dx * lado * off];
const largo = Math.atan2(dx, -dz), k = r();
if (k < 0.4) { const [x, zs] = en(mitad + Math.max(1.1, anden * 0.8)); grupo([['matera', x, zs, r() * 6.28]]); }
else if (k < 0.72) { const [x, zs] = en(mitad + Math.max(1, anden * 0.7)); grupo([['caja', x, zs, largo + (r() - 0.5) * 0.4], ['caja', x + dx * 0.85, zs + dz * 0.85, largo + (r() - 0.5) * 0.6]]); }
else { const [x, zs] = en(mitad + 0.75), n = r() < 0.5 ? 2 : 3; grupo(Array.from({ length: n }, (_, j) => ['cono', x + dx * j * 1.3, zs + dz * j * 1.3, 0])); }
}
}
if (lista.length) { this.utileria.set(s.id, lista); this.revisionUtileria++; }
}
_soltarUtileria(id) { if (this.utileria.delete(id)) this.revisionUtileria++; }
farolesCerca(x, zs, n = 3, r = 60) {
const out = []; for (const f of this.faroles.values()) { const d = Math.hypot(f[0] - x, f[2] - zs); if (d < r) out.push([d, f]); }
return out.sort((a, b) => a[0] - b[0]).slice(0, n).map(o => o[1]);
}
_materialCorte(g, cerca) {
const par = cerca ? this._cercaDe : this._lejosDe;
g.traverse(o => { if (o.isMesh) { const m = par.get(o.material); if (m) o.material = m; } });
g.userData.cerca = cerca; g.userData.nHijos = g.children.length;
}
luzBarrio(zona, noche = 0, suave = 1) {
const k = Math.max(0, Math.min(1, noche)), barrioNoche = zona.cielo.estrellas >= 0.9 ? 1 : 0, L = this._luz || (this._luz = {});
const ir = (clave, meta) => (L[clave] = L[clave] === undefined || suave >= 1 ? meta : L[clave] + (meta - L[clave]) * suave);
FACHADA.uVentana.value = ir('emisivo', Math.max(0, (zona.luz.emisivo - 0.2) * 0.9, k * 0.85));
this.mat.plano.userData.uEmision.value = ir('plano', Math.max(zona.luz.emisivo * 0.6, k * 0.95));
NOCHE.uNoche.value = ir('noche', Math.max(k, barrioNoche));
}
cieloVidrios(arriba, horizonte) { FACHADA.uCieloA.value.copy(arriba); FACHADA.uCieloH.value.copy(horizonte); }
}
