/* Run City · el mundo de Orbe en 3D: carga los sectores diseñados (mundo/orbe/ciudad, formato versión 1) por cercanía y arma
   cada uno con el estilo de Run Scooter (colores planos y facetas, la paleta de cada barrio):
   - el relieve (51 × 51 alturas por sector), con la playa, las orillas y la vegetación del barrio;
   - las vías: calzada, andenes, líneas, cebras en los cruces y las ciclovías verdes con borde blanco, como en EnCicla (12‑dic);
   - los puentes (tablero, barandas y pilas) y el Puente del Río Mundo atirantado;
   - el río, los canales, las lagunas y el mar;
   - los edificios a lo largo de las calles, con fachadas de ventanas, y los hitos (EMSAY, el Kilómetro Cero, el faro…);
   - lo genérico con semilla (árboles, postes, bancas, semáforos, palmeras, pinos y cafetales): no se guarda, se genera.
   Lo que tapa al jugador se vuelve transparente (como en Chinatown Wars, plan § 5) con un corte en el sombreador.
   Coordenadas: los sectores usan [x, z] con z al norte; en la escena el norte es −Z (así el mapa no queda al revés). */
import { tipologia } from './procedural.js';
import { THREE } from './motor.js';
import { NUBES, GLSL_NUBES } from './cielo.js';
import { Malla, DETALLE, CIELO, materialPlano, unir, transformada, rgb } from '../../comun/modelos/malla.js';
import { distSeg, alturasTramo, enS, largo, desplazada, rejillaCalzadas, enOtraCalzada, calzadaParalela, hayOtraCalzada, sobreOtraVia, corridas, salidaDe, tablero, ladoGemela, tendida, recortesCruce, bandasCruce, piezasCruce } from './calzadas.js';   // las calzadas, sus cortes y el tablero de los puentes (3‑dic)
import { CIUDAD } from '../../comun/modelos/ciudad.js';
import { HITOS } from '../../comun/modelos/hitos.js';
import { texturaFachadas, texturaSuelo } from './texturas.js';
import { armarEdificio } from '../../comun/modelos/arquitectura.js';
import { indexarSectores } from './indice-sectores.js';
import { decodificar, normalizarIndice } from '../../comun/sector-formato.js';   // el valle en formato 2 (2‑dic)
import { RegistroSectorial, dependenciasDirectas, nodosDisponibles } from './registro-sectorial.js';
import { bordesDeVia, rejillaPisable, enOtraPisable } from './bordes.js';
import { referenciaCruce, ejeDe } from './trafico-principal.js';   // el eje de cada semáforo: la avenida o la calle que la cruza (13‑dic)   // las barandas y los muros de contención (8‑dic, § 3.1)

const Zs = z => -z;
/* el valle con la cara de Medellín (pedido del autor del 1‑dic): el ladrillo a la vista manda (casas de ladera, torres de El
   Poblado y Laureles, campus); en el Centro se mezcla con el pañete claro, el concreto y la piedra de los edificios viejos; las
   bodegas, claras. Las azoteas son de concreto gris (las casas bajas siguen con su tejado de barro). El suelo de lo construido es
   andén y patio de cemento, no pasto: el pasto queda en los parques, los separadores, El Poblado y la montaña */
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
/* el viaducto del Transporte Público (pedido del autor del 1‑dic: lo reconocible de Medellín): los ejes de OpenStreetMap que trae
   herramientas/rieles-valle.mjs. Las líneas A y B van elevadas: el tablero arriba a 8,2 m del suelo (a la altura del andén de las
   estaciones que ya estaban), de 9 m de ancho, con sus barandas, el balasto oscuro de las vías y una pila cada 32 m; el tranvía (T)
   va a nivel, con sus dos rieles sobre la calle. Cada sector dibuja solo su pedazo (recortado a su cuadro, sin repetir) dentro de
   la malla de los edificios: ninguna llamada de dibujo de más */
const VIA_ALTO = 8.2, VIA_ANCHO = 9, VIA_GRUESO = 1.4, VIA_PILA = 32;
function prepararRieles(R) {
  const lineas = [];
  for (const [id, tramos] of Object.entries(R.lineas || {})) for (const pts of tramos) {
    if (pts.length < 2) continue;
    /* la normal horizontal de cada punto, promediada con sus vecinos (el tablero no se abre en los quiebres) */
    const nor = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1; return [-dz / L, dx / L]; });
    const pilas = []; let acum = 0, sig = VIA_PILA / 2;
    for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); while (sig <= acum + L) { const t = (sig - acum) / L; pilas.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, Math.atan2(b[0] - a[0], b[1] - a[1])]); sig += VIA_PILA; } acum += L; }
    lineas.push({ id, elevada: (R.elevadas || ['A', 'B']).includes(id), pts, nor, pilas });
  }
  return lineas;
}
/* el pedazo de un segmento que cae dentro de un cuadro (Liang‑Barsky): [t0, t1] o null */
function recorteCuadro(a, b, x0, z0, x1, z1) {
  let t0 = 0, t1 = 1; const dx = b[0] - a[0], dz = b[1] - a[1];
  for (const [p, q] of [[-dx, a[0] - x0], [dx, x1 - a[0]], [-dz, a[1] - z0], [dz, z1 - a[1]]]) {
    if (p === 0) { if (q < 0) return null; continue; }
    const r = q / p; if (p < 0) { if (r > t1) return null; if (r > t0) t0 = r; } else { if (r < t0) return null; if (r < t1) t1 = r; }
  }
  return t1 - t0 > 1e-6 ? [t0, t1] : null;
}
/* dentro() sin arreglos de por medio (la usa la superficie en cada cuadro) */
export function dentroXZ(x, z, pol) { let r = false; for (let i = 0, j = pol.length - 1; i < pol.length; j = i++) { const a = pol[i], b = pol[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) r = !r; } return r; }
/* la altura que se pisa en lo alto de un edificio, con las mismas reglas de comun/modelos/arquitectura.js: la azotea queda dentro
   del pretil (0,9 m; 0,55 m en las bodegas) y la casa con tejado se pisa en el alero */
export function techoPisable(o) { const H = o.altura_m, uso = o.uso || 'edificio', hp = o.huella, area = Math.abs(hp.reduce((s, p, i) => { const q = hp[(i + 1) % hp.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2, casa = (uso === 'casa' || (uso !== 'bodega' && H < 6.5)) && area <= 350; return o.base_m + H - (casa ? 0 : uso === 'bodega' ? 0.55 : 0.9); }
export function dentro(p, pol) { let r = false; for (let i = 0, j = pol.length - 1; i < pol.length; j = i++) { const a = pol[i], b = pol[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) r = !r; } return r; }
export { distSeg };
const mezclar = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
function azar(semilla) { let a = semilla >>> 0 || 1; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* el corte de lo que tapa: cilindro entre la cámara y el jugador (uniformes compartidos por todos los edificios) */
export const CORTE = { uCam: { value: new THREE.Vector3() }, uJug: { value: new THREE.Vector3() }, uRad: { value: 4.5 }, uActivo: { value: 1 }, uFantasma: { value: 0.16 } };
/* cuánto es de noche (0 de día, 1 de noche): enciende las vitrinas y los apliques de las plantas bajas (ambiente.js) */
export const NOCHE = { uNoche: { value: 0 } };
/* (25‑dic) las fachadas: el arreglo de texturas, cuánto alumbran las ventanas y el cielo que reflejan los vidrios (cieloVidrios) */
export const FACHADA = { uFachada: { value: null }, uVentana: { value: 0 }, ...CIELO };
/* fA: la muestra de la capa (R luz, G color de la fachada, B madera u óxido, A vidrio). Cada ventana es una celda de 3,2 × 3,1 m con su
   azar (hF): su cortina, si está encendida y de qué color. De lejos, cuando la celda ya no cabe en un par de píxeles, todo pasa a su
   promedio (fLej): así las luces no titilan (A‑6 de la F7) */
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
	  rcAltoF = (fA.r * 0.05 - fA.a * 0.06) * fTex * (1.0 - fLej); }`;   /* el ladrillo y la losa salen, la ventana se hunde */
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
/* el agua que se mueve (pedido del autor del 30‑nov: «no hay físicas del agua»): la normal ondula con tres trenes de olas en
   coordenadas del mundo y el sol brilla sobre ellas (Phong); el color respira un poco. Sin vértices de más: el plano del mar sirve */
/* 25‑dic · las cáusticas: dos telas de ondas que se deforman una a la otra; la luz se junta donde cada una cruza por cero, y queda una red
   de hilos claros que se mueve */
const GLSL_CAUSTICA = `uniform float uDetalle;\nfloat tela(vec2 q, float t){ q += 0.7 * vec2(sin(q.y * 1.3 + t), cos(q.x * 1.1 - t * 0.8)); float n = sin(q.x + 0.6 * sin(q.y * 1.7 - t)) + cos(q.y * 1.2 + 0.6 * sin(q.x * 1.4 + t)); return pow(1.0 - min(abs(n) * 0.75, 1.0), 4.0); }
float caustica(vec2 p, float t){ return min(tela(p, t) + 0.8 * tela(mat2(0.62, 0.78, -0.78, 0.62) * p * 1.37 + 4.1, -t * 0.8), 1.4); }\n`;
/* 29‑dic · el espejo (espejo.js): la imagen reflejada del mundo, su matriz y cuánto se ve. Solo en el agua de una sola cota (el mar y el
   embalse); los ríos reflejan el cielo con sus nubes */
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
      /* 25‑dic · el reflejo del cielo, que crece al mirar el agua de lado (Fresnel), y las cáusticas: la red de luz del sol, solo de cerca */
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
/* el corte (lo que tapa al jugador se corta). Con «descarte» en falso, el mismo material sin el «discard» (6‑dic, la pasada de
   rendimiento: con un «discard» en el sombreador, la prueba de profundidad temprana no sirve, y cada píxel tapado se pinta igual). Lo
   que el material ya traía en onBeforeCompile se conserva: antes se perdía, y lo que se arma con materialPlano (los hitos, los puentes
   y el decorado) no tenía su luz propia (las ventanas y los focos que brillan de noche) */
function conCorte(mat, fantasma, liso = false, descarte = true) {
  const previo = mat.onBeforeCompile, clavePrevia = mat.customProgramCacheKey === THREE.Material.prototype.customProgramCacheKey ? '' : mat.customProgramCacheKey() + '|';
  mat.onBeforeCompile = (sh, rr) => {
    previo.call(mat, sh, rr);
    Object.assign(sh.uniforms, CORTE, NOCHE);
    /* (25‑dic) las fachadas: aLiso.x dice la capa de la textura (0, −1, −2…) o 1 en las caras lisas de la arquitectura (zócalo, planta
       baja, cornisa, toldos), y aLiso.y cuánto brillan de noche las vitrinas y los apliques (comun/modelos/arquitectura.js) */
    if (liso) {
      Object.assign(sh.uniforms, FACHADA, DETALLE);
      sh.vertexShader = 'attribute vec2 aLiso;\nattribute float aTapa;\nvarying vec2 vLiso;\nvarying float vTapa;\nvarying vec2 vUvF;\n' + sh.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n\tvLiso = aLiso; vTapa = aTapa; vUvF = uv;');
      sh.fragmentShader = GLSL_RELIEVE + GLSL_FACHADA + '\n' + sh.fragmentShader.replace('#include <color_fragment>', GLSL_FACHADA_COLOR).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n\tif (uDetalle > 0.5 && vLiso.x < 0.5) normal = normalize(mix(rcRelieve(normal, -vViewPosition, rcAltoF), normal, fA.a));').replace('#include <emissivemap_fragment>', GLSL_FACHADA_LUZ);
    }
    sh.vertexShader = 'varying vec3 vMundo;\n' + sh.vertexShader.replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n#ifdef USE_INSTANCING\n\tvMundo = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;\n#else\n\tvMundo = (modelMatrix * vec4(transformed, 1.0)).xyz;\n#endif');
    if (!sh.vertexShader.includes('vMundo = (')) sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n#ifdef USE_INSTANCING\n\tvMundo = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;\n#else\n\tvMundo = (modelMatrix * vec4(transformed, 1.0)).xyz;\n#endif');
    /* (8‑dic, pedido del autor) en la arquitectura, lo que tapa se oculta entero: aTapa vale 1 en el edificio que tapa (lo marca
       tapar()), 0,5 en uno que se ve y 0 en lo que no es de ningún edificio (el viaducto, los cables, las piezas), que sigue con el
       cono de antes. El fantasma deja del edificio oculto una silueta tenue (0,16), que se apaga del todo a menos de 2,5 m de la
       cámara (8‑dic: con la cámara dentro del tablero del viaducto, su fantasma lavaba toda la pantalla); en un interior, 0,05 (uFantasma). Desde el 8‑dic también el
       tablero y las pilas del viaducto tienen dueño (rejTapa) */
    const oculto = liso ? '(vTapa > 0.75 || (vTapa < 0.25 && corte() > 0.5))' : '(corte() > 0.5)';
    if (fantasma || descarte) sh.fragmentShader = GLSL_CORTE + '\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n\tif (' + (fantasma ? '!' : '') + oculto + ') discard;');
    if (fantasma) sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', '#include <opaque_fragment>\n\tgl_FragColor.a = ' + (liso ? 'vTapa > 0.75 ? uFantasma * smoothstep(2.5, 9.0, distance(vMundo, uCam)) : 0.28' : '0.28') + ';');
  };
  mat.customProgramCacheKey = () => clavePrevia + (fantasma ? 'corte-fantasma' : descarte ? 'corte' : 'lejos') + (liso ? '-fachadas' : '');
  return mat;
}

/* las vías con su superficie (20‑dic, pedido del autor del 14‑dic: «pulir bien las calles en su dibujado y pavimentación»): según
   la clase de cada vértice (claseHasta), el asfalto lleva su grano y los parches de repavimentación de las calles de Medellín, el
   andén sus baldosas de 40 cm con la junta, la pintura se gasta y la ciclorruta lleva un grano fino. El color de cada barrio se
   conserva: el detalle solo lo matiza, y se apaga con la distancia para que no titile */
/* 25‑dic · el relieve sin geometría: la normal se inclina con la altura h (en metros) que da el mismo dibujo de la superficie */
const GLSL_RELIEVE = `uniform float uDetalle;\nvec3 rcRelieve(vec3 n, vec3 v, float h){ vec3 px = dFdx(v), py = dFdy(v), r1 = cross(py, n), r2 = cross(n, px); float d = dot(px, r1); return normalize(abs(d) * n - sign(d) * (dFdx(h) * r1 + dFdy(h) * r2)); }\n`;
/* 25‑dic · lo pulido y lo áspero: el brillo del sol sobre la superficie, que crece con lo liso (de 0 a 1). Va sobre la luz directa que
   ya llegó, así que en la sombra no brilla. Mojada (MOJADO), refleja además el cielo al mirarla de lado */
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
/* el suelo con detalle (pedido del autor del 29‑nov: «terrenos más creíbles; texturas con mejor detalle de yerbas y flores»):
   la textura de texturas.js se repite en coordenadas del mundo a tres escalas (1,1 y 3,1 m para las hojas de pasto y 27 m
   para las manchas, así no se nota la repetición). Donde el color del suelo es verde lleva pasto y florecitas; donde no, grano
   de tierra o arena. El color de cada barrio (la paleta de Run Scooter) se conserva: el detalle solo lo matiza. */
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

/* un triángulo plano que siempre mira hacia arriba (así recibe bien la luz y las sombras, venga la vía en el sentido que venga) */
function triArriba(out, A, B, C, c) {
  const ax = A[0], az = -A[2], bx = B[0], bz = -B[2], cx = C[0], cz = -C[2];
  const y = (bz - az) * (cx - ax) - (bx - ax) * (cz - az);
  const lista = y >= 0 ? [A, B, C] : [A, C, B];
  for (const p of lista) { out.pos.push(p[0], p[1], -p[2]); out.col.push(c[0], c[1], c[2]); out.nor.push(0, 1, 0); }
}
/* una cinta (vía, andén, ciclovía, agua) sobre una polilínea 3D [x, y, zs]: devuelve triángulos con normal hacia arriba */
/* el aeropuerto de Rionegro (F3, ruta 2a): la pista de asfalto oscuro, el rodaje y la plataforma de concreto, sin andén ni mobiliario */
const AEROPUERTO = { pista: '#3a3e43', rodaje: '#474b50', plataforma: '#8b8f93' };
/* (8‑dic, V‑5 y V‑6 de la revisión visual del #152) las piezas que se pisan: a cuántos metros sobre su base queda su piso (la cancha
   del estadio, la plazoleta del campus, la losa del skatepark, la terraza y el deck de los miradores; los de comun/modelos). Hasta
   SUBE_PIEZA m por debajo de él se sube, como un escalón; más abajo, su zócalo es una pared */
const PISO_PIEZA = { estadio_abierto: 0.2, campus_universidad: 0.6, skatepark_4sur: 1.85, mirador_cerro: 0.7, mirador_valle: 1.83, mirador_sur: 1.83,
  /* (9‑dic) los emblemáticos macizos: su piso es la cubierta, así su zócalo es la pared que los hace sólidos (no se atraviesan) */
  biblioteca_piramide: 26.6, biblioteca_espana: 13 }, SUBE_PIEZA = 1.2;
/* (9‑dic) las piezas abiertas, que no se ocultan cuando tapan al jugador: entre los postes de la plaza de las luces se camina */
const PIEZA_ABIERTA = new Set(['parque_luces']);
/* (8‑dic, § 3.2 y el plano primero) el andén va 15 cm por encima de la calzada, con su bordillo: nada pintado en el suelo (antes era
   una cinta 3 cm por debajo del asfalto). Junto a un cruce de tres o más vías baja en una rampa de 1,2 m, donde cae la cebra, y junto
   a una vía sin andén alto (una peatonal, un puente) baja en el mismo nodo; si no, sigue de un tramo al siguiente. Lo tienen las
   calles de carros a nivel con andén de 0,4 m o más por lado */
const ANDEN_ALTO = 0.15, ANDEN_RAMPA = 1.2;
/* (20‑dic, el autor: «un diseño más original, moderno y fiel a la realidad») la paleta de la calle, la misma en todo el valle con un
   matiz de su barrio: el asfalto carbón de una vía recién pavimentada de Medellín y el andén de concreto claro, que se lee contra él
   (antes el asfalto era gris medio con un 18 % del color del barrio y el andén, el color crema del barrio: se confundían) */
const ASFALTO = '#363b41', CONCRETO = '#cfcbc1', SEPARADOR = '#6d8f50', SEPARADOR_MAX = 14;
const asfaltoDe = z => mezclar(rgb(ASFALTO), rgb(z.via[0]), 0.1), andenDe = z => mezclar(rgb(CONCRETO), rgb(z.via[1]), 0.4);
/* (12‑dic) el verde de las ciclorrutas: el de EnCicla */
export const CICLORRUTA = '#2e9d55';
const conAndenAlto = t => t.red === 'vial' && !t.nivel && t.tipo !== 'peatonal' && !AEROPUERTO[t.tipo] && Number.isFinite(t.calzada_m) && t.ancho_m - t.calzada_m >= 0.8;
/* cuánto sube el andén (de 0 a 1) a s metros del nodo «desde», con los cortes de _cortesAnden */
const rampaAnden = (s, c) => Math.max(0, Math.min(1, (s - c.s0) / ANDEN_RAMPA, (c.s1 - s) / ANDEN_RAMPA));
/* una cara (cuatro puntos en orden) que mira hacia «h»: si quedó al revés, se voltea */
function caraHacia(mm, a, b, c, d, color, h) {
  const p0 = c[0] - a[0], p1 = c[1] - a[1], p2 = c[2] - a[2], q0 = d[0] - b[0], q1 = d[1] - b[1], q2 = d[2] - b[2];
  if ((p1 * q2 - p2 * q1) * h[0] + (p2 * q0 - p0 * q2) * h[1] + (p0 * q1 - p1 * q0) * h[2] >= 0) mm.quad(a, b, c, d, color); else mm.quad(d, c, b, a, color);
}
/* la polilínea 3D [x, y, z] con un punto cada «paso» metros como mucho, y la losa: una cinta ancha partida en franjas de «paso»
   metros. El mundo redondeado (motor.js) dobla cada vértice por su distancia a la cámara: una cinta de 190 m con vértices solo en
   las esquinas se hundía bajo el relieve, que tiene uno cada 10 m. Así la pista y la plataforma se doblan igual que el suelo */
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
/* (20‑dic) un murete sobre una polilínea: la cara de arriba (cTop) a dy + alto y sus dos costados (cLado) hasta dy, cada uno con su
   normal hacia afuera. El separador de las avenidas (antes una cinta verde pintada en el asfalto) */
function murete(out, pts, ancho, alto, dy, cTop, cLado, desplaz = 0) {
  if (pts.length < 2) return;
  cinta(out, pts, ancho, cTop, dy + alto, desplaz);
  const { L, R } = bordesCinta(pts, ancho, dy + alto, desplaz), c = rgb(cLado);
  const cara = (A, B, abajo) => { const a0 = [A[0], A[1] - alto, A[2]], b0 = [B[0], B[1] - alto, B[2]], dx = B[0] - A[0], dz = B[2] - A[2], l = Math.hypot(dx, dz) || 1;
    /* la normal en la escena (z = −zs), hacia el lado de «abajo» (±1 a la izquierda del avance) */
    const nx = -dz / l * abajo, nz = -dx / l * abajo;
    for (const q of abajo > 0 ? [A, a0, b0, A, b0, B] : [A, b0, a0, A, B, b0]) { out.pos.push(q[0], q[1], -q[2]); out.col.push(c[0], c[1], c[2]); out.nor.push(nx, 0, nz); } };
  for (let i = 1; i < pts.length; i++) { cara(L[i - 1], L[i], 1); cara(R[i - 1], R[i], -1); }
}
/* los dos bordes de una cinta, [x, y, zs] por cada punto, con el inglete de cada vuelta (los mismos con que la dibuja cinta). El
   ancho es uno solo o uno por punto (14‑dic: la ciclorruta que cambia de ancho en un nodo, _trazoCiclo) */
function bordesCinta(pts, ancho, dy, desplaz = 0, guias = null) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    let dx = b[0] - a[0], dz = b[2] - a[2]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
    let nx = -dz, nz = dx, k = 1;
    if (i > 0 && i < n - 1) { const d1x = pts[i][0] - pts[i - 1][0], d1z = pts[i][2] - pts[i - 1][2], l1 = Math.hypot(d1x, d1z) || 1, m = Math.max(0.55, (-d1z / l1) * nx + (d1x / l1) * nz); k = 1 / m; }
    else if (n > 1 && guias && guias[i === 0 ? 0 : 1]) {
      /* (14‑dic) una punta con guía [x, zs] (hacia dónde sale del nodo la ciclorruta que sigue): se corta por la bisectriz, igual que
         la otra, y no derecha; entre dos puntas rectas que se juntan torcidas quedaba una grieta en cuña con el asfalto a la vista */
      const g = guias[i === 0 ? 0 : 1], ix = i === 0 ? -g[0] : dx, iz = i === 0 ? -g[1] : dz, ox = i === 0 ? dx : g[0], oz = i === 0 ? dz : g[1];
      const sx = ix + ox, sz = iz + oz, sl = Math.hypot(sx, sz);
      if (sl > 0.2) { nx = -sz / sl; nz = sx / sl; k = 1 / Math.max(0.55, -iz * nx + ix * nz); }
    }
    const w = (typeof ancho === 'number' ? ancho : ancho[i]) / 2 * Math.min(k, 2.2), o = desplaz;
    L.push([pts[i][0] + nx * (o + w), pts[i][1] + dy, pts[i][2] + nz * (o + w)]); R.push([pts[i][0] + nx * (o - w), pts[i][1] + dy, pts[i][2] + nz * (o - w)]);
  }
  return { L, R };
}
/* (14‑dic) el borde blanco de una ciclorruta en dos hilos, uno por lado (de w/2 − 0,05 a w/2 + 0,25 del eje, bajo el verde), sin
   los pedazos que _trazoCiclo abre en los cruces; empuja(a, b, c) recibe cada triángulo en [x, y, zs] */
function hilosBorde(q, dy, empuja) {
  const { pts, anchos, sv, omite, guias } = q, adentro = bordesCinta(pts, masAncho(anchos, -0.1), dy, 0, guias), afuera = bordesCinta(pts, masAncho(anchos, 0.5), dy, 0, guias);
  for (let i = 1; i < pts.length; i++) {
    const sm = (sv[i - 1] + sv[i]) / 2;
    if (!omite(sm, 'izq')) { empuja(adentro.L[i - 1], afuera.L[i - 1], afuera.L[i]); empuja(adentro.L[i - 1], afuera.L[i], adentro.L[i]); }
    if (!omite(sm, 'der')) { empuja(adentro.R[i - 1], afuera.R[i - 1], afuera.R[i]); empuja(adentro.R[i - 1], afuera.R[i], adentro.R[i]); }
  }
}
/* el pedazo de una polilínea 3D entre dos distancias (para recortar separadores y líneas cerca de los cruces) */
function recorte(p3, s0, s1) {
  const out = []; let acc = 0;
  for (let i = 1; i < p3.length; i++) {
    const a = p3[i - 1], b = p3[i], l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1e-6;
    if (acc + l >= s0 && acc <= s1) { const t0 = Math.max(0, (s0 - acc) / l), t1 = Math.min(1, (s1 - acc) / l), p = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; if (!out.length) out.push(p(t0)); out.push(p(t1)); }
    acc += l;
  }
  return out;
}
/* (16‑dic) los intervalos [a, b] de ivs sin los de q */
const restar = (ivs, q) => { let r = ivs; for (const [a, b] of q) r = r.flatMap(([c, d]) => b <= c || a >= d ? [[c, d]] : [...(a > c ? [[c, a]] : []), ...(b < d ? [[b, d]] : [])]); return r; };
/* los trazos de una línea discontinua sobre la polilínea p3: «lleno» metros pintados y «hueco» sin pintar, desde la primera punta */
function trazos(p3, lleno, hueco) {
  const out = []; let acc = 0, on = true, tramo = [p3[0]];
  for (let i = 1; i < p3.length; i++) {
    const a = p3[i - 1], b = p3[i], l = Math.hypot(b[0] - a[0], b[2] - a[2]); let s = 0;
    while (s < l) { const lim = (on ? lleno : hueco) - acc, paso = Math.min(lim, l - s); s += paso; acc += paso; const t = s / l, q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; if (on) tramo.push(q); if (acc >= (on ? lleno : hueco) - 1e-6) { if (on && tramo.length > 1) out.push(tramo); on = !on; acc = 0; tramo = [q]; } }
  }
  return out;
}
/* (14‑dic; el autor: «mucho cuidado con las ciclovías que se cortan en su dibujado») la ciclorruta pintada sobre el andén alto.
   En Medellín la ciclorruta casi siempre va por el andén o pegada a él: el 58 % de su largo en el valle pisa la franja de algún
   andén alto (medido cada metro). La losa del andén, 15 cm por encima de la calle, tapaba esa parte de la cinta verde y, desde
   arriba, la ciclorruta se veía cortada o más angosta. Ahora lo de la cinta (el borde claro, el verde y la línea del medio) que cae
   sobre la losa se pinta encima de ella, recortado a la losa y con sus mismas alturas y rampas: la ciclorruta sigue entera y del
   mismo ancho. La física no cambia: ya se pisaba la losa (_sobreVias). Se arma con los bordes (_bordes), cerca, donde está la losa */
const BORDE_CICLO = '#f4f6f0', LINEA_CICLO = '#f7f3e9', CELDA_PINTURA = 8;
/* (14‑dic) los metros en que una ciclorruta pasa del ancho de su nodo al suyo (_trazoCiclo) */
const TRANSICION_CICLO = 6;
/* (14‑dic) la altura del borde blanco de la ciclorruta sobre su eje: sobre el andén plano de la vía (0,07) y 4 cm bajo el verde (0,125) */
const DY_BORDE_CICLO = 0.085;
const masAncho = (a, d) => typeof a === 'number' ? a + d : a.map(v => v + d);
class PinturaCiclo {
  /* tris: los triángulos de las cintas ({ p: [[x, zs] ×3], h, c, dz, capa, caja }); falta: los vecinos que aún no tienen datos */
  constructor(tris, falta) {
    this.tris = tris; this.falta = falta; this.losas = falta.size ? [] : null; this.capas = [nuevo(), nuevo(), nuevo()]; this.rej = new Map(); this.marca = 0;
    const C = CELDA_PINTURA;
    for (const tr of tris) {
      const [x0, z0, x1, z1] = tr.caja;
      for (let i = Math.floor(x0 / C); i <= Math.floor(x1 / C); i++) for (let j = Math.floor(z0 / C); j <= Math.floor(z1 / C); j++) { const k = i * 1e6 + j, l = this.rej.get(k); if (l) l.push(tr); else this.rej.set(k, [tr]); }
    }
  }
  /* la cara de arriba de un pedazo de losa: a, b, c y d en [x, y, zs], como la arma _anden. Se guarda si falta algún vecino, para
     pintarla otra vez cuando llegue (_repintarCiclo) */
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
        /* al mismo nivel: la losa queda 25 cm sobre su vía; una ciclorruta un metro más arriba o más abajo va por otra parte */
        const dh = hs - tr.h; if (dh < -0.5 || dh > 1) continue;
        let pol = tr.p;
        for (const [P, Q] of [[A, B], [B, C], [C, A]]) { pol = recortarLado(pol, P, Q, sg); if (pol.length < 3) break; }
        if (pol.length < 3) continue;
        /* cada punto a la altura de la losa en ese punto (baricéntricas en el triángulo), y la capa encima */
        const q = pol.map(([x, z]) => {
          const wa = ((B[2] - C[2]) * (x - C[0]) + (C[0] - B[0]) * (z - C[2])) / den, wb = ((C[2] - A[2]) * (x - C[0]) + (A[0] - C[0]) * (z - C[2])) / den;
          return [x, wa * A[1] + wb * B[1] + (1 - wa - wb) * C[1] + tr.dz, z];
        });
        const out = this.capas[tr.capa];
        for (let k = 1; k < q.length - 1; k++) triArriba(out, q[0], q[k], q[k + 1], tr.c);
      }
    }
  }
  /* las tres capas en un búfer, en el orden en que se dibujan en la vía: el borde, el verde y la línea */
  unir() { const out = nuevo(); for (const c of this.capas) for (const k of Object.keys(out)) for (let i = 0; i < c[k].length; i++) out[k].push(c[k][i]); return out; }
}
/* la altura de un triángulo [[x, zs, y] ×3] en (x, zs), o la de su borde más alto a menos de hw; −Infinity si queda más lejos */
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
/* Sutherland–Hodgman: lo del polígono pol ([x, zs]) que queda del lado de adentro de la arista P→Q de un triángulo de sentido sg */
function recortarLado(pol, P, Q, sg) {
  const ex = Q[0] - P[0], ez = Q[2] - P[2], lado = p => sg * (ex * (p[1] - P[2]) - ez * (p[0] - P[0])), out = [];
  for (let i = 0; i < pol.length; i++) {
    const a = pol[i], b = pol[(i + 1) % pol.length], sa = lado(a), sb = lado(b);
    if (sa >= 0) out.push(a);
    if ((sa >= 0) !== (sb >= 0)) { const t = sa / (sa - sb); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  }
  return out;
}
/* polígono plano (lagunas, parques); los cruces son un polígono desde el 12‑dic (_piezasCruce) */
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
/* la clase de cada vértice de las vías (20‑dic): 1 asfalto, 2 andén, 3 pintura, 4 ciclorruta, 0 lo demás; el material de las vías
   le da a cada una su textura (materialVia). Marca con la clase anterior lo que se agregó desde la última llamada */
/* una geometría con las de a y b seguidas (posición, normal, color y clase); los vértices de b llevan la clase k */
function unirGeometrias(a, b, k) {
  const g = new THREE.BufferGeometry(), na = a.getAttribute('position').count, nb = b.getAttribute('position').count;
  for (const [nom, t] of [['position', 3], ['normal', 3], ['color', 3]]) { const r = new Float32Array((na + nb) * t); r.set(a.getAttribute(nom).array.subarray(0, na * t)); r.set(b.getAttribute(nom).array.subarray(0, nb * t), na * t); g.setAttribute(nom, new THREE.Float32BufferAttribute(r, t)); }
  const c = new Float32Array(na + nb), ca = a.getAttribute('aClase'); if (ca) c.set(ca.array.subarray(0, na)); c.fill(k, na); g.setAttribute('aClase', new THREE.Float32BufferAttribute(c, 1));
  g.computeBoundingSphere(); return g;
}
function claseHasta(out, k) { if (!out.cla) return; const n = out.pos.length / 3; while (out.cla.length < n) out.cla.push(out._k || 0); out._k = k; }
const SIN_TRAMOS = Object.freeze([]);
/* las alturas a lo largo de un tramo: lineales entre sus nodos (la pendiente del tramo) */

/* de los nombres del decorado de Run Scooter (zonas.json) a los modelos rehechos */
/* las especies de los árboles de la calle (comun/modelos/ciudad.js): frondoso, samán, guayacán amarillo, guayacán rosado
   y mango; los guayacanes, que florecen en las calles de Medellín, son los menos para que destaquen */
const especie = r => { const v = r(); return v < 0.42 ? 0 : v < 0.62 ? 1 : v < 0.75 ? 2 : v < 0.86 ? 3 : 4; };
/* los tonos del deco tropical (originales: menta, coral, arena, cielo, hueso, guayaba y lima) */
const PASTEL = ['#bfe3d0', '#f2c6b4', '#f6e3a1', '#c9dcef', '#f4f0e6', '#eab8c8', '#d9eab0'];
const DECORADO = { tree: 'arbol', pine: 'pino', bush: 'arbusto', lamp: 'poste', bench: 'banca', bill: 'valla', palm: 'palmera', parasol: 'sombrilla', fence: 'cerca', coffee: 'cafetal' };
/* el verde del valle (9‑dic, mundo/tuberia/valle/verde.py; pedido del autor: «muchos lugares que sí tienen bastantes árboles no
   los tienen»): cada clase con su paso de siembra en metros, la parte de los puntos que lleva algo, qué lleva (modelo, variante
   y peso; 'especie' es la de los árboles de la calle) y la escala, y el tono de su suelo. Los bosques y los retiros llevan la
   copa barata (comun/modelos/ciudad.js), que se siembra por cientos */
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
/* (9‑dic, canchas.py) el piso de cada clase de cancha, por la semilla: la grama con franjas (natural o sintética); la placa de los
   barrios, casi siempre el acrílico azul con su franja verde (las fotos de Betania Belencito, Enciso y La Divisa), o la grama o el
   cemento; el baloncesto, igual o con el rojo del ladrillo; el tenis, casi siempre el polvo de ladrillo (el Country), o el duro verde */
const PLACA = { color: '#3d6fa6', borde: '#3f8a5c' };
const CANCHA_PISO = {
  futbol: k => (k & 1 ? { color: '#4a9a4e', franja: '#55a659' } : { color: '#2f8a4f', franja: '#38955a' }),
  micro: k => [PLACA, PLACA, { color: '#2f8a4f', franja: '#38955a' }, PLACA, { color: '#8e9aa3' }][k % 5],
  baloncesto: k => [PLACA, { color: '#8e9aa3' }, { color: '#b5653f', borde: '#3f8a5c' }, PLACA][k % 4],
  tenis: k => (k % 4 ? { color: '#b85a36' } : { color: '#3d7a5a', borde: '#4a6f8f' })
};
/* (9‑dic, pedido del autor: «la estación en EnCicla se cruza con una cancha», y que nada se vea ni se juegue tosco) lo que una
   cancha no puede pisar: el viaducto y los rieles, con su holgura, y las estaciones (las junta el mundo del valle al cargar,
   _estorbosDeCanchas, y cada sector se queda con las de cerca). La que choca se acomoda con flexibilidad dentro de su propia
   terraza (la que la tubería ya dejó plana): se corre y se achica de a poco, sin bajar de la medida de su clase (la de fútbol
   queda de fútbol 8; la de tenis, más corta) y, si ni así cabe, no se pone: queda su terraza, plana, como una plazoleta */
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
/* las canchas y los juegos de un sector, con su marco (centro, ejes y medias medidas), para saber si un punto cae en ellas */
const canchasDe = s => { if (!s._canchas) { s._canchas = []; for (const h0 of s.hitos || []) { const h = h0.tipo === 'cancha' && h0.centro ? acomodarCancha(h0, s._estorbos) : h0; if (!h) continue; if (h.tipo === 'cancha' && h.centro) s._canchas.push({ h, c: h.centro, u: [Math.cos(h.rumbo), Math.sin(h.rumbo)], L: h.largo / 2 + 1.5, W: h.ancho / 2 + 1.5 }); else if (h.tipo === 'juegos' && h.posicion) s._canchas.push({ h, c: h.posicion, u: [Math.cos(h.rumbo || 0), Math.sin(h.rumbo || 0)], L: 6.5, W: 3.5 }); else if (h.tipo === 'uva' && h.centro && h.radio) s._canchas.push({ h, c: h.centro, u: [1, 0], L: h.radio + 1, W: h.radio + 1 }); } } return s._canchas; };   /* (9‑dic) y la plaza de cada UVA (destinos.py) */
const canchaEn = (s, x, zs) => { for (const k of canchasDe(s)) { const dx = x - k.c[0], dz = zs - k.c[1], a = dx * k.u[0] + dz * k.u[1], b = -dx * k.u[1] + dz * k.u[0]; if (Math.abs(a) <= k.L && Math.abs(b) <= k.W) return k; } return null; };
/* los verdes de un sector con su caja (para buscarlos rápido) */
/* (9‑dic, noche) una polilínea [x, y, z] con un vértice más donde cruza una arista de la malla del relieve (las líneas x y z cada
   `paso` m y las diagonales x + z, como arma sus triángulos _alturaEn): entre dos vértices el relieve va recto bajo el eje de la cinta
   y no se asoma por en medio. Los cruces a menos de 0,3 m de un vértice no se ponen */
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
/* (10‑dic) las cintas a nivel suben sobre el relieve (_aNivel) con tope y en rampa, y los cruces suben lo mismo para todas:
   ALZA_MAX en metros, RAMPA_ALZA en metros por metro, RADIO_CRUCE el del disco que mira el relieve de un cruce */
export const ALZA_MAX = 1.5, RAMPA_ALZA = 0.12, RADIO_CRUCE = 4, PUENTE_TAPADO = 1;
/* (14‑dic) lo más que sube una ciclorruta para ir encima de la cinta de una calle que la tapa (_viaEncima): en las laderas, las dos
   calzadas de una avenida van a alturas distintas y la ciclorruta del medio quedaba hasta 2 m por debajo de la de arriba.
   (14‑dic, madrugada) De 3 m a 8 m, y su rampa, RAMPA_VIA, aparte de la del relieve: la calle a nivel tapa la ciclorruta que va por ella,
   así que no hay «por debajo» (no es un puente: la altura de los puentes no cuenta en _viaEncima) y lo que no sube se ve cortado. Con 3 m y la rampa
   del relieve, 14 ciclorrutas seguían tapadas (en el Paseo Bolívar, 25 m bajo la Carrera 51, cuya cinta va 4,9 m sobre la de la
   ciclorruta; en Las Vegas, bajo la Calle 4 Sur): la que más necesita en el valle, 7,5 m (V47_85). Casi todas van paralelas a la calle,
   por su borde: subida a ella, sigue su cinta, y no se ve un lomo sino la ciclorruta junto a los carriles */
export const ALZA_VIA = 8, RAMPA_VIA = 0.5;
/* (14‑dic, mañana) pero junto a un puente sí hay «por debajo»: la calle que CRUZA la ciclorruta (más de 35°) más de PASO_BAJO metros
   por encima de ella, a menos de PUENTE_CERCA metros de un puente, es el paso elevado (su estribo, que en los datos va a nivel), y la
   ciclorruta pasa por debajo, como en la calle. Con la regla de la madrugada, en Las Vegas la ciclorruta subía 4,7 m al estribo de la
   Calle 4 Sur, que la cruza en puente a 71°, en rampas del 50 %, y aun así quedaba un corte de 4 m en el borde del tablero; en la
   Calle 77 Sur, once ciclorrutas subían hasta 6,9 m. 2,5 m es lo que hace falta para pasar en bici por debajo: una calle más baja que
   eso, que cruza, no es un puente sino un dato que no cuadra, y la ciclorruta sigue encima. La paralela se sigue siempre */
export const PASO_BAJO = 2.5, PUENTE_CERCA = 25, COS_CRUCE = Math.cos(35 * Math.PI / 180);
/* (9‑dic, noche) las unidades deportivas también se cierran (vienen como parque o zona verde, por su nombre) */
export const DEPORTIVA = /unidad deportiva|zona deportiva|parque deportivo|polideportivo|complejo deportivo|coliseo|estadio|villa deportiva/i;
const verdesDe = s => { if (!s._verdes) { s._verdes = []; for (const h of s.hitos || []) if (h.tipo === 'verde' && h.poligono && h.poligono.length > 2) { let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity; for (const p of h.poligono) { x0 = Math.min(x0, p[0]); z0 = Math.min(z0, p[1]); x1 = Math.max(x1, p[0]); z1 = Math.max(z1, p[1]); } s._verdes.push({ h, pol: h.poligono, caja: [x0, z0, x1, z1], V: VERDE[h.clase] || VERDE.zona_verde }); } } return s._verdes; };
const verdeEn = (s, x, zs) => { for (const v of verdesDe(s)) if (x >= v.caja[0] && x <= v.caja[2] && zs >= v.caja[1] && zs <= v.caja[3] && dentroXZ(x, zs, v.pol)) return v; return null; };
/* (9‑dic) la plaza de una UVA (destinos.py: su centro, su radio de hasta 16 m y si lleva tanque). Las de EPM se hicieron sobre los
   tanques de agua de los barrios (la Imaginación, La Libertad, La Armonía): el tanque en la mitad, 4,2 m sobre lo más alto de su
   borde, con la escalera hasta arriba, que es un mirador; alrededor, la plaza. Lo que se pisa (el techo del tanque y cada escalón,
   al armar el sector) y lo que se dibuja (el decorado) salen de aquí, con la misma altura del terreno */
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
const DESCARTE = () => ({ pos: [], nor: [], col: [], uv: [], liso: [] });   // los detalles que no se dibujan
/* el sumidero que no guarda nada (5‑dic, memoria): los detalles de fachada de un sector lejano ni se arman en arreglos */
const NADA_ = { push() {} }, NADA = Object.freeze({ pos: NADA_, nor: NADA_, col: NADA_, uv: NADA_, liso: NADA_ });
const nuevoBufer = () => ({ pos: [], nor: [], col: [], uv: [], liso: [] });
/* (8‑dic) de quién es cada vértice: los rangos de cada edificio en su búfer (A.dueños: [v0, v1, id]). geometriaArq los pasa a la
   geometría (userData.dueños: id → [[v0, v1]…]) y al atributo aTapa (0 sin dueño, 0,5 visible, 1 oculto: ver conCorte y tapar) */
const TAPA_VE = 128, TAPA_OCULTO = 255;
function marcarDueño(A, id, v0) { if (A === NADA || !id) return; const v1 = A.pos.length / 3; if (v1 > v0) (A.dueños || (A.dueños = [])).push([v0, v1, id]); }
/* (9‑dic) lo que la arquitectura deja sin dueño al principio (la placa de la cubierta y lo que va en ella): no se oculta cuando el
   jugador entra bajo el techo. Y qué edificios llevan detalle en el valle denso: los de 400 m² o más; de los pequeños, los que tienen
   locales o tienda (solo su planta baja) y los que no son de pisos (la cubierta, el tanque, el invernadero) */
const desde = (v, v0) => (Number.isFinite(v) && v > v0 ? v : v0);
const detalleDe = (o, ligero) => { const soloLocales = ligero && !!(o.locales || o.tienda || o.destino === 'centro_comercial'); return { soloLocales, conD: !ligero || soloLocales || o.destino === 'cubierta' || o.destino === 'tanque' || o.destino === 'invernadero' }; };
/* la geometría de un búfer de arquitectura (comun/modelos/arquitectura.js): posición, normal, color, uv, aLiso y aTapa */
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
    /* 7‑dic: los cruces con semáforo que el craqueo no trae (el valle), de herramientas/semaforos-valle.mjs. Se marcan «semaforo» al
       cargar cada sector, antes de que nadie los lea: el poste, la cebra, las luces y los carros salen solos, como en Orbe */
    this.urlSemaforos = semaforos; this.semaforosExtra = null;
    /* los colores de fachada y de techo de cada barrio del valle (G‑4 del #49: arte-barrios-valle.json, por el nombre del
       barrio). Solo pintan los edificios: el cielo, la luz y la niebla siguen siendo los del valle */
    this.arteBarrios = arteBarrios; this.tipologias = tipologias;
    /* en el valle (F3), los modelos 3D del #49 en sus sitios reales (contenido/run-city/hitos-valle.json, lo calcula
       herramientas/hitos-valle.mjs): los edificios con modelo propio, por su id, y las piezas sueltas de cada sector */
    this.piezasValle = piezas && piezas.objetos ? piezas : null;
    /* su rejilla de 40 m, hecha una vez (son pocas y no dependen de qué sector esté armado): el piso, la huella y, 1,5 m más
       ancha, la que el decorado deja libre (los árboles y las bancas del parque atravesaban la cancha, V‑5) */
    this._indexarPiezas();
    this.raiz = new THREE.Group(); this.raiz.name = 'Orbe'; escena.add(this.raiz);
    this.sectores = new Map(); this.datos = new Map(); this.pendientes = new Set(); this.colaConstruir = [];
    this.porNodo = new Map(); this._revNodos = 0;   /* los tramos de cada nodo (3‑dic), para no recorrer todos los tramos cargados en cada consulta; _revNodos sube cuando cambian (los cortes del andén la miran) */
    this.nodos = new Map(); this.registro = new RegistroSectorial(); this.revisionObs = 0; this.nObs = 0; this._sectorConstruyendo = null; this._reintentos = new Map(); this._purga = 0;
    /* sube cada vez que entran o salen datos de sectores (2‑dic): el tráfico y la vegetación lo miran en vez de contar los sectores, que
       ya no solo crecen (se sueltan los lejanos) */
    this.revisionDatos = 0;
    this._protegidos = new Map();   // los sectores que asegurar() está bajando y armando: no se sueltan aunque el jugador siga lejos
    FACHADA.uFachada.value = texturaFachadas(ladoFachada);
    /* el material de las fachadas, con o sin el descarte del corte. La textura y las luces van en FACHADA, iguales para todos */
    const fachadaCon = (side, descarte) => conCorte(new THREE.MeshLambertMaterial({ vertexColors: true, side, ...(side === THREE.FrontSide ? { shadowSide: THREE.DoubleSide } : {}) }), false, true, descarte);
    this.mat = {
      terreno: materialSuelo(texturaSuelo()),
      via: materialVia(texturaSuelo()),
      /* la losa del andén alto, con sus baldosas (la misma superficie de las vías, clase 2) */
      losa: materialVia(texturaSuelo(), 2),
      agua: materialAgua({ vertexColors: true, transparent: true, opacity: 0.88, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }),
      edificio: fachadaCon(THREE.DoubleSide, true),
      /* (6‑dic) el volumen de los edificios, de una cara. La pasada medida de rendimiento (docs/informes/2026-12-06-rendimiento-
         valle.md) halló que el valle lo frena el llenado de píxeles, y con dos caras se pintaban también las de atrás de cada
         volumen: de cerca, el cuadro bajó un 11 % en el Centro y un 16 % en Bello, y desde la maqueta quedó igual (CPU 4×, medido
         alternando). El orden de los vértices ya sigue a la normal (arquitectura.js y malla.js); lo que se ve por los dos lados
         lleva su cara de atrás en la geometría, y solo eso (el alero del tejado, el pretil, las barandas del viaducto, los cables y
         lo abierto de los modelos de los hitos: anexarLiso). La sombra sigue de dos caras, como antes. Las fachadas de detalle
         siguen con el material de dos caras */
      volumen: fachadaCon(THREE.FrontSide, true),
      /* (5‑dic) en una sola pasada: Three.js dibuja dos veces (atrás y adelante) lo transparente de dos caras, y el fantasma solo
         pinta a 0,28 dentro del corte; eran dos llamadas por sector con todos sus triángulos */
      fantasma: conCorte(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, depthWrite: false, forceSinglePass: true }), true, true),
      plano: conCorte(materialPlano({ emision: 0.3 }), false),
      planoFantasma: conCorte(Object.assign(materialPlano({ emision: 0.3 }), { transparent: true, depthWrite: false, forceSinglePass: true }), true),
      /* (6‑dic) los mismos, sin el descarte del corte, para los sectores que no toca la caja de la cámara al jugador: allí el corte
         nunca corta (actualizar() los cambia; ver _materialCorte). Comparten las texturas y la luz con los de arriba */
      edificioLejos: fachadaCon(THREE.DoubleSide, false),
      volumenLejos: fachadaCon(THREE.FrontSide, false),
      planoLejos: conCorte(materialPlano({ emision: 0.3 }), false, false, false)
    };
    this.mat.planoLejos.userData.uEmision = this.mat.plano.userData.uEmision;
    this.mat.planoFantasma.userData.uEmision = this.mat.plano.userData.uEmision;
    /* de cerca o de lejos, el mismo material con o sin el descarte (la llave es el de cerca) */
    this._lejosDe = new Map([[this.mat.edificio, this.mat.edificioLejos], [this.mat.volumen, this.mat.volumenLejos], [this.mat.plano, this.mat.planoLejos]]);
    this._cercaDe = new Map([...this._lejosDe].map(([c, l]) => [l, c]));
    const mar = new THREE.Mesh(new THREE.PlaneGeometry(12000, 10000), materialAgua({ color: '#2b8fc6' }, true));
    mar.rotation.x = -Math.PI / 2; mar.position.set(1500, -0.05, -1000); mar.name = 'mar'; this.raiz.add(mar); this.mar = mar;
    this.rejObs = new Map(); this.rejCiclo = new Map(); this.rejPuente = new Map(); this.semaforos = []; this.aspas = [];
    this.decoradoHasta = Infinity; this.sombraHasta = Infinity; this.liberarDetalleHasta = 450; this.detalleExtra = 200;   /* los fija la calidad (principal.js) */
    this.rejVia = new Map();    // los tramos de vía y de ciclovía con su medio ancho: donde no crece el pasto
    this.rejTapa = new Map();   // (8‑dic) lo que tapa la vista sin ser un edificio (el tablero y las pilas del viaducto): se oculta entero
    this.rejBaranda = new Map();   // las barandas de los bordes con caída (bordes.js): chocan como una pared baja
    this._tapados = new Set(); this._tapaCuadro = 0; this._tapaSucio = false;   // los edificios que tapan la vista (tapar)
    this.faroles = new Map();   // los postes de luz puestos [x, altura del suelo, z, giro]: el ambiente enciende los más cercanos de noche
    this.lucesSemaforo = new Map(); this.revisionSemaforos = 0;   // los semáforos puestos [x, suelo, z, giro, sector, posición del cruce, eje]: semaforos.js los enciende (A‑4)
    this.utileria = new Map(); this.revisionUtileria = 0;   // la utilería liviana de cada sector con decorado (0.28): utileria.js la hace volar
    this.stats = { construidos: 0, triangulos: 0, ms: 0 };
  }
  async iniciar(previo = null) {
    /* el índice: el que ya bajó principal.js al elegir el mundo, o se baja aquí */
    if (previo) this.indice = normalizarIndice(previo);
    else { const r = await fetch(this.base + 'indice.json'); if (!r.ok) throw Error('Índice de Orbe: '+r.status); this.indice = normalizarIndice(await r.json()); }
    this.barrios = this.indice.barrios || [];
    this.idx = indexarSectores(this.indice, this.indice.tamano_m || ANCHO_SECTOR);   // los sectores del índice, sin suponer 6 × 4 (Orbe II)
    this.denso = this.indice.tipo === 'valle';                 // la ciudad real del valle (F3): menos detalle por edificio
    if (this.urlSemaforos) { try { const rs = await fetch(this.base + this.urlSemaforos); if (rs.ok) this.semaforosExtra = new Map(Object.entries((await rs.json()).sectores || {}).map(([k, L]) => [k, new Set(L)])); } catch { this.semaforosExtra = null; } }
    if (this.denso) { try { const rr = await fetch(this.base + 'rieles.json'); this.rieles = rr.ok ? prepararRieles(await rr.json()) : null; } catch { this.rieles = null; } }
    /* los cables (2‑dic, herramientas/cables-valle.mjs): las líneas con sus apoyos y las cotas ya calculadas */
    if (this.denso) { try { const rc = await fetch(this.base + 'cables.json'), cj = rc.ok ? await rc.json() : null; this.cables = cj?.lineas || null; this.despejes = new Set(cj?.despejes || []); } catch { this.cables = null; } }
    /* los buses (16‑dic, herramientas/transporte-valle.mjs): el bus de carril exclusivo y los alimentadores, con sus paradas. busLineas
       va al valle (las paradas son estaciones), al tráfico vivo y a la gente (los paraderos); buses, al paseo en bus (paseo-riel.js) */
    if (this.denso) { try { const rb = await fetch(this.base + 'buses.json'), bj = rb.ok ? await rb.json() : null; this.busLineas = bj?.lineas || null; this.buses = (this.busLineas || []).map(L => ({ id: L.id, bus: true, mano: -1, vmax: L.tipo === 'corredor' ? 18 : 15, pts: L.puntos.map(q => [q[0], q[1]]) })); } catch { this.busLineas = null; this.buses = null; } }
    this._estorbosCancha = this.denso ? this._estorbosDeCanchas() : null;
    return this.indice;
  }
  /* ---- consultas ---- */
  idSector(x, zs) { const e = this.idx && this.idx.sectorEn(x, zs); return e ? e.id : null; }
  /* el barrio y la zona del jugador, que piden el HUD y el ambiente en cada cuadro: se recalculan cuando se movió más de
     4 m. Antes eran dos recorridos de todos los polígonos de barrio (61 en el valle) por cuadro, aun estando quieto */
  barrioJugador(x, zs) {
    const c = this._bJ; if (c && Math.abs(c.x - x) < 4 && Math.abs(c.z - zs) < 4) return c.b;
    const b = this.barrioEn(x, zs); this._bJ = { x, z: zs, b }; return b;
  }
  zonaJugador(x, zs) { const b = this.barrioJugador(x, zs); return this.zonas.zonas[b ? b.zona : 0]; }
  /* el barrio en [x, z]: el primero de la lista que contiene el punto, como siempre, pero buscado en una rejilla de 250 m con la caja
     de cada barrio (2‑dic). Antes se recorrían los ~600 barrios del valle con su polígono por cada edificio al armar un sector y
     dos veces por cada brizna de pasto; la rejilla guarda los barrios en el orden de la lista, así que la respuesta es la misma */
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
  /* en tierra: en Orbe, dentro de la costa; en el valle (F3), dentro de un sector del índice (el corredor de Las Palmas y el
     Centro no son una isla: afuera no hay mapa) */
  enIsla(x, zs) { return (this.denso || this.indice?.tipo === 'embalse') ? !!(this.idx && this.idx.sectorEn(x, zs)) : dentro([x, zs], this.indice.costa); }
  /* el color del suelo: en lo rural, la vegetación del barrio; en lo urbano, el suelo del barrio con un 25 % de su
     vegetación (grama entre los edificios, no un piso pintado) */
  _colorSuelo(zona, b) {
    if (this.denso && b && !b.rural && !BARRIOS_VERDES.has(b.nombre)) return mezclar(PAVIMENTO, rgb(zona.via[1]), 0.18);
    return b && !b.rural ? mezclar(rgb(zona.via[2]), rgb(zona.escenario[0]), 0.25) : rgb(zona.escenario[0]);
  }
  /* qué hay en el suelo en [x, z]: 'agua', 'edificio', 'anden' (a menos de 1,5 m de un edificio), 'via', 'arena', 'roca',
     'pasto' o 'tierra' (con su color); lo usa la vegetación en 3D para saber dónde crece el pasto y dónde hay flores */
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
  /* las estaciones elevadas se alinean y se centran sobre el viaducto más cercano (a menos de 40 m), con el andén a lo largo de la
     vía: así el tablero entra por el andén y no de lado. Las demás piezas, donde las trae su archivo */
  _asiento(p) {
    let c = p.centro, F = p.frente;
    if (p.modelo === 'estacion_transporte' && this.rieles) { let mejor = null, d = 40;
      for (const L of this.rieles) if (L.elevada) for (let i = 1; i < L.pts.length; i++) { const q = distSeg(p.centro, L.pts[i - 1], L.pts[i]); if (q.d < d) { d = q.d; mejor = { a: L.pts[i - 1], b: L.pts[i], t: q.t }; } }
      if (mejor) { const dx = mejor.b[0] - mejor.a[0], dz = mejor.b[1] - mejor.a[1], l = Math.hypot(dx, dz) || 1; c = [mejor.a[0] + dx * mejor.t, mejor.a[1] + dz * mejor.t]; F = [dx / l, dz / l]; } }
    return { c, F };
  }
  /* (9‑dic) lo que las canchas no pisan (acomodarCancha): cada tramo del viaducto (su tablero de 9 m y 2 m de holgura para las
     pilas) y del tranvía, y cada estación con lo que se abre a los lados (los puentes peatonales y las escaleras del Metro) */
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
  /* (9‑dic, noche; el autor: «la estación sigue en la cancha») los estorbos que trae una edición: EnCicla 3D dibuja sus propias
     estaciones, que no están en las piezas del valle, y la de Parque Explora quedaba encima de la cancha auxiliar del Cincuentenario.
     Se suman a los de las canchas (antes de armar los sectores; los que ya llegaron vuelven a acomodar las suyas). Cada uno es
     { c: [x, zs], frente: [fx, fz], largo, ancho } en metros, con la holgura incluida. Devuelve cuántos se sumaron */
  sumarEstorbos(lista) {
    if (!this._estorbosCancha) return 0;
    let n = 0;
    for (const e of lista || []) { if (!e || !Array.isArray(e.c) || !(e.largo > 0) || !(e.ancho > 0)) continue; this._estorbosCancha.push(cajaO(e.c, e.frente || [1, 0], e.largo / 2, e.ancho / 2)); n++; }
    if (n) for (const s of this.datos.values()) { s._estorbos = this._estorbosCerca(s); s._canchas = null; }
    return n;
  }
  /* los estorbos de las canchas que tocan un sector (con 160 m de vecindad: la cancha más grande y su corrida) */
  _estorbosCerca(s) {
    const T = s.tamano_m || this.idx?.tamano || 250, cx = s.origen[0] + T / 2, cz = s.origen[1] + T / 2, R = T * 0.71 + 160;
    return this._estorbosCancha.filter(E => Math.hypot(E.c[0] - cx, E.c[1] - cz) <= R + E.r);
  }
  /* la rejilla de 40 m de las piezas que se pisan (8‑dic, V‑5), hecha una vez: no dependen de qué sector esté armado */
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
  /* altura del terreno (relieve del sector, interpolado) */
  /* (14‑dic) fuera de los sectores, el suelo de las teselas de lo lejano (sueloFuera, lo pone principal.js en el valle) */
  altura(x, zs) {
    const id = this.idSector(x, zs), s = this.datos.get(id); if (s) return this._alturaEn(s, x, zs);
    const f = !id && this.sueloFuera ? this.sueloFuera(x, zs) : null; return f ?? 0;
  }
  /* la altura del relieve de un sector dado (fuera de él, la de su borde más cercano) */
  _alturaEn(s, x, zs) {
    const r = s.relieve, paso = (s.tamano_m || this.idx?.tamano || 500) / Math.max(1, r.nx - 1), u = (x - s.origen[0]) / paso, v = (zs - s.origen[1]) / paso;
    const i = Math.max(0, Math.min(r.nx - 2, Math.floor(u))), j = Math.max(0, Math.min(r.nz - 2, Math.floor(v))), f = Math.min(1, Math.max(0, u - i)), g = Math.min(1, Math.max(0, v - j));
    /* la misma superficie que dibuja la malla del terreno: cada celda son dos triángulos con la diagonal de (i+1, j) a
       (i, j+1) (idx: a, b, c y b, d, c). Antes se interpolaba bilineal y, en las pendientes fuertes (la playa), el
       personaje se hundía o flotaba frente a lo que se ve */
    const h = r.alturas_m, k = j * r.nx + i, ha = h[k], hb = h[k + 1], hc = h[k + r.nx], hd = h[k + r.nx + 1];
    return f + g <= 1 ? ha + (hb - ha) * f + (hc - ha) * g : hd + (hc - hd) * (1 - f) + (hb - hd) * (1 - g);
  }
  /* la superficie donde se para el jugador: el terreno, una vía a nivel o el tablero de un puente (si viene por arriba).
     Las vías se dibujan rectas entre sus nodos (alturasTramo) y el relieve no siempre las sigue: en las subidas, las bajadas y
     las playas la vía quedaba por encima del suelo de la física y «se tragaba» al jugador (pedido del autor, 30‑nov). Dentro del
     medio ancho dibujado de una vía a nivel, el suelo es la vía si está más alta que el relieve. Como en el motor
     (motor/src/mundo/superficie.js), con la altura de quien pisa (y) solo se sube a una vía que esté a 0,7 m o menos por
     encima: así no lo levanta de golpe la rampa de un puente ni la cinta de otra vía más alta que se le encima. Sin objetos
     por llamada: la usan el jugador, el tráfico, la gente y la cámara en cada cuadro. Con conVias = false da el relieve y los
     puentes (la pendiente que frena o empuja al jugador: el borde de la cinta, de 0,2 a 0,5 m, no es una subida) */
  superficie(x, zs, y = Infinity, conVias = true, conTechos = true) {
    if (this.interior && this.interior.dentro(x, zs)) return { h: this.interior.piso, puente: true, techo: false };   // (8‑dic) el piso del interior
    let h = this.altura(x, zs), puente = false;
    const celda = Math.floor(x / 40) * 100000 + Math.floor(zs / 40), lv = conVias ? this.rejVia.get(celda) : null;
    if (lv) h = this._sobreVias(lv, x, zs, h, y);
    const lp = this.rejPuente.get(celda);
    if (lp) for (let k = 0; k < lp.length; k++) {
      const p = lp[k], { d, t } = distSeg([x, zs], p.a, p.b); if (d > p.r) continue;
      const hd = p.ha + (p.hb - p.ha) * t + 0.12;
      if (y < hd - 1.8) continue;
      if (hd > h) { h = hd; puente = true; }
      /* (10‑dic) sobre el tablero, aunque algo a 1 m o menos por encima lo tape, se sigue en el puente. La punta redonda de una cinta
         que se acuesta en la orilla o llega al estribo se mete hasta 0,87 m por encima del tablero (722 puntos sobre el agua en
         Orbe). Ahí el agua de abajo frenaba en seco y, a pie, ponía a nadar. Así se quedaba el piloto de la racha al cruzar hacia el
         oeste el puente del Eje Editorial: la punta, de 13 m, va 13 cm por encima del tablero */
      else if (h - hd <= PUENTE_TAPADO) puente = true;
    }
    /* el piso de las piezas (8‑dic, V‑5): se pisa desde arriba o subiendo hasta SUBE_PIEZA m; cuenta como un puente (no es agua) */
    const lz = this.rejPiezas.get(celda);
    if (lz) for (let k = 0; k < lz.length; k++) {
      const p = lz[k], c = p.caja;
      if (p.piso <= h || y < p.piso - SUBE_PIEZA || x < c[0] || x > c[2] || zs < c[1] || zs > c[3] || !dentroXZ(x, zs, p.huella)) continue;
      h = p.piso; puente = true;
    }
    /* los techos se pisan (pedido del autor del 1‑dic: con el jetpack «quise aterrizar en un edificio para ver la ciudad»): si
       quien pisa viene por arriba (o está a 1 m o menos del techo), el suelo es la azotea o el alero. Solo cuando ya va por
       encima del terreno: el tráfico y la gente, a ras del piso, no pagan nada. Sin objetos por llamada */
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
  /* lo que suben las vías a nivel de la lista lv en [x, z] sobre el relieve h, para quien pisa a la altura y: la calzada más alta a
     0,7 m o menos por encima, o el andén alto (8‑dic, § 3.2). El andén no sube donde cae en otra calzada a su misma altura (la boca
     de otra calle, el lado de adentro de una curva): ahí queda a ras, como se dibuja (_anden) */
  _sobreVias(lv, x, zs, h, y) {
    /* (9‑dic) la punta de un segmento (el punto cae más allá de uno de sus extremos) da la altura de ese extremo en un disco de medio
       ancho. Donde la calle se empina después de un vértice, ese disco sostenía al jugador hasta 1,3 m sobre la cinta (la bajada del
       42 % de la Calle 56FE, bajo el cable de El Pinal), y la red de seguridad lo tomaba por fuera de la vía y le ponía una pared.
       La punta cuenta donde ningún segmento pasa de frente a menos de 2 m por debajo: el remate de una calle sin salida, la esquina
       de afuera de una curva o una vía de otro nivel */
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
    const frente = Math.max(hCal, base);   // lo que pasa de frente: la calzada o la base del andén
    if (pCal > hCal && !(frente > -Infinity && pCal - frente < 2)) hCal = pCal;
    if (pAnd > hAnd && !(frente > -Infinity && pBase - frente < 2)) { hAnd = pAnd; base = pBase; }
    if (hAnd > base && hCal > -Infinity && Math.abs(base - hCal) < 1) hAnd = base;
    return Math.max(h, hCal, hAnd);
  }
  /* la altura de la calle en [x, z] para lo que se pone en ella (el decorado, los postes, los semáforos y la utilería): el relieve,
     o la vía a nivel que pasa por ahí con su andén alto, si no queda a más de 3,7 m por encima; nunca un puente ni un techo */
  alturaCalle(x, zs) { const h = this.altura(x, zs), lv = this.rejVia.get(Math.floor(x / 40) * 100000 + Math.floor(zs / 40)); return lv ? this._sobreVias(lv, x, zs, h, h + 3) : h; }
  /* el suelo para la red de seguridad del motor (fisica/seguridad.js, 8‑dic, § 3.1 del pedido del autor): el relieve con los puentes
     (sin las cintas de las vías: su borde, de 0,2 a 0,5 m, no es una pendiente) y si el punto está en una vía, con su andén, o en un
     puente. null si su sector existe pero no ha llegado: ahí no se entra (el relieve de un sector sin cargar valía 0, y el jugador
     caía al vacío). Sin objetos de más: una sonda son cinco llamadas por paso */
  sueloSeguridad(x, zs, y = Infinity) {
    const id = this.idSector(x, zs); if (id && !this.datos.has(id)) return null;
    if (!id && this.sueloFuera && this.sueloFuera(x, zs) == null) return null;   /* fuera de los sectores, sin su tesela todavía: pared */
    const s = this.superficie(x, zs, y, false, false); let via = s.puente;
    const lv = via ? null : this.rejVia.get(Math.floor(x / 40) * 100000 + Math.floor(zs / 40));
    if (lv) for (let k = 0; k < lv.length && !via; k++) {
      const v = lv[k], dx = v.b[0] - v.a[0], dz = v.b[1] - v.a[1], l2 = dx * dx + dz * dz;
      let t = l2 ? ((x - v.a[0]) * dx + (zs - v.a[1]) * dz) / l2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - v.a[0] - t * dx, ez = zs - v.a[1] - t * dz; if (ex * ex + ez * ez > v.rs * v.rs || v.ha == null) continue;
      /* (8‑dic) la vía cuenta a su altura: debajo de su cinta (más de 1,5 m) no es la vía. Antes bastaba estar bajo ella en planta,
         y el scooter que se salió de la curva de 93° de la Comuna 13 bajó por la ladera del 70 % sin muro (los puntos «en la vía»
         no lo tienen), se atascó 2,6 m bajo la calle sin que la red lo devolviera (no empujaba «fuera de la vía») y anotaba ese
         hueco como su último punto seguro. Por encima cuenta a 1,5 m o, si la vía va enterrada (el relieve sobre su cinta: quedan
         385 en el valle), a cualquier altura: el que va por el relieve sobre ella va por la vía (sin esto, en Las Palmas el muro de
         pendiente frenaba al scooter sobre un tramo enterrado). Lo que va en alto (ha null) lo pisa el tablero, s.puente */
      const hv = v.ha + (v.hb - v.ha) * t;
      if (y === Infinity || (y > hv - 1.5 && (y < hv + 1.5 || s.h >= hv - 0.2))) via = true;
    }
    return { h: s.h, via };
  }
  /* la calle de carros a nivel más cercana a un punto, entre los sectores cargados: [x, z] sobre su eje, o null si no hay a menos
     de r metros (el viaje del mapa, «🚀 Ir aquí», deja ahí al repartidor) */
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
  /* nadar (pedido del autor del 30‑nov: «físicas del agua»): el nivel del agua (el mar a −0,05 m; un río o una laguna, sobre el relieve)
     y dónde se puede: en el agua de la tierra cargada, y en el mar cerca de la costa (no hasta el horizonte; el valle no tiene mar) */
  nivelAgua(x, zs) { if (this.indice?.tipo === 'embalse') return -0.05; return this.enIsla(x, zs) ? this.altura(x, zs) + 0.15 : -0.05; }
  puedeNadar(x, zs) {
    if (this.enIsla(x, zs)) return true;
    if (this.conMar === false) return false;
    for (const [dx, dz] of [[220, 0], [-220, 0], [0, 220], [0, -220]]) if (this.enIsla(x + dx, zs + dz)) return true;
    return false;
  }
  agua(x, zs) {
    /* (15‑dic) fuera de los sectores, donde ya está la tesela del relieve (sueloFuera, en el valle), hay tierra: el monte se camina
       (el autor, 14‑dic: «todo el mapa jugable»). Antes todo eso era mar y el jugador se quedaba quieto como en la orilla */
    if (!this.enIsla(x, zs)) return !(this.sueloFuera && this.sueloFuera(x, zs) != null);
    if (this.indice?.tipo === 'embalse') return this.altura(x, zs) < -0.15;
    const s = this.datos.get(this.idSector(x, zs)); if (!s) return false;
    for (const w of s.agua) {
      if (w.tipo === 'laguna' && dentro([x, zs], w.poligono)) return true;
      if (w.tipo === 'canal' || w.tipo === 'rio') for (let i = 1; i < w.puntos.length; i++) { const a = w.puntos[i - 1], b = w.puntos[i], { d, t } = distSeg([x, zs], a, b), an = w.tipo === 'rio' ? a[3] + (b[3] - a[3]) * t : w.ancho_m; if (d < an / 2) return true; }
    }
    return false;
  }
  /* la llave de una celda de 40 m de las rejillas (2‑dic: × 100 000; con × 1000, dos celdas chocaban al norte de los 40 km, donde
     llegaría el valle con Girardota y Barbosa). La misma que usa registro-sectorial.js */
  _celda(x, zs) { return Math.floor(x / 40) * 100000 + Math.floor(zs / 40); }
  /* si [x, z] cae en la huella de una pieza que se pisa, con 1,5 m de margen (el decorado y la utilería no van ahí) */
  enPieza(x, zs) { const L = this.rejPiezas.get(Math.floor(x / 40) * 100000 + Math.floor(zs / 40)); if (L) for (const o of L) if (x >= o.caja[0] && x <= o.caja[2] && zs >= o.caja[1] && zs <= o.caja[3] && dentroXZ(x, zs, o.libre)) return true; return false; }
  /* registra algo que tapa sin ser un edificio (su huella [x, z], de y0 a y1) en el sector que se arma: tapar() lo oculta entero */
  _tapaDe(id, huella, y0, y1) {
    const cj = [Math.min(...huella.map(q => q[0])), Math.min(...huella.map(q => q[1])), Math.max(...huella.map(q => q[0])), Math.max(...huella.map(q => q[1]))];
    this._agregar(this.rejTapa, { id, sector: this._sectorConstruyendo, huella, base: y0, alto: y1 - y0, caja: cj }, cj[0], cj[1], cj[2], cj[3]);
  }
  _agregar(rej, obj, x0, z0, x1, z1) { this.registro.agregar(this._sectorConstruyendo, rej, obj, x0, z0, x1, z1); }
  /* la red vial cargada como grafo: los nodos (id → [x, z]) y, por nodo, sus tramos hacia los vecinos con sus puntos */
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
  /* la ruta por las vías (A*) de [x, z] a [x, z]: los puntos a seguir, o null si no hay camino por lo cargado */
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
  /* los edificios ya armados, una vez cada uno (los obstáculos de la cámara del motor); nObs cambia cuando llegan más */
  /* el Parque de las Luces (pedido del autor del 1‑dic: lo reconocible): la plaza dura con su bosque de postes blancos de luz de
     24 m, en una retícula de 7,5 m dentro del polígono de OpenStreetMap (unos 300 en la plaza real), con su luz arriba que brilla de
     noche (aLiso.y). Dentro de la malla de los edificios: ninguna llamada de dibujo de más */
  _bosqueDeLuces(B, pol) {
    const poste = rgb('#e9edf0'), luz = rgb('#fff1c2'), xs = pol.map(p => p[0]), zs = pol.map(p => p[1]), PASO = 7.5, ALTO = 24, a = 0.2;
    /* una cara vertical del poste; el orden de los vértices sigue a la normal (en coordenadas de escena, con el norte en −z) */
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
      /* (6‑dic) la tapa de arriba: el volumen es de una cara y desde arriba el poste se veía hueco */
      const yt = y + ALTO, zc = Zs(z);
      for (const [p, q, r] of [[[x - a, yt, zc - a], [x - a, yt, zc + a], [x + a, yt, zc + a]], [[x - a, yt, zc - a], [x + a, yt, zc + a], [x + a, yt, zc - a]]])
        for (const v of [p, q, r]) { B.pos.push(v[0], v[1], v[2]); B.nor.push(0, 1, 0); B.col.push(luz[0], luz[1], luz[2]); B.uv.push(0, 0); B.liso.push(1, 0.9); }
    }
  }
  /* los cables del Transporte Público (2‑dic): en el cuadro [x0, x0 + T] × [z0, z0 + T], las torres y las estaciones que caen en él
     y el pedazo de los dos cables de cada vano. Las cotas vienen de cables.json (herramientas/cables-valle.mjs), así que no se
     consulta el relieve de otros sectores; como el viaducto, va dentro de la malla de los edificios, sin llamadas de dibujo de más */
  _cables(B, x0, z0, T) {
    const C = c => rgb(c), acero = C('#8d959c'), gris = C('#c9cdd1'), cable = C('#2b3035'), anden = C('#b7bcc1');
    /* un cuadrilátero (a, b, c, d) con su normal, en coordenadas de escena; el orden de los vértices sigue a la normal declarada,
       como en el viaducto (el material es de dos caras: una cara al revés se vería oscura) */
    const quad = (a, b, c, d, n, col) => {
      const S = p => [p[0], p[1], Zs(p[2])], ns = [n[0], n[1], -n[2]];
      for (let [p, q, r] of [[a, b, c], [a, c, d]]) { p = S(p); q = S(q); r = S(r);
        const ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2], vx = r[0] - p[0], vy = r[1] - p[1], vz = r[2] - p[2];
        if ((uy * vz - uz * vy) * ns[0] + (uz * vx - ux * vz) * ns[1] + (ux * vy - uy * vx) * ns[2] < 0) [q, r] = [r, q];
        for (const v of [p, q, r]) { B.pos.push(v[0], v[1], v[2]); B.nor.push(ns[0], ns[1], ns[2]); B.col.push(col[0], col[1], col[2]); B.uv.push(0, 0); B.liso.push(1, 0); } }
    };
    /* una caja orientada: centro (cx, cz), de y0 a y1, eje u a lo largo (ux, uz), medio largo a y medio ancho b (arriba a1 y b1,
       para un fuste que se adelgaza); con sus cuatro lados y el techo */
    const caja = (cx, cz, y0, y1, ux, uz, a, b, col, a1 = a, b1 = b) => {
      const vx = -uz, vz = ux, P = (s, t, y, ta, tb) => [cx + ux * s * ta + vx * t * tb, y, cz + uz * s * ta + vz * t * tb];
      for (const [s, t] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const n = s ? [ux * s, 0, uz * s] : [vx * t, 0, vz * t], [e0, e1] = s ? [[s, -1], [s, 1]] : [[-1, t], [1, t]];
        quad(P(e0[0], e0[1], y0, a, b), P(e1[0], e1[1], y0, a, b), P(e1[0], e1[1], y1, a1, b1), P(e0[0], e0[1], y1, a1, b1), n, col);
      }
      quad(P(-1, -1, y1, a1, b1), P(1, -1, y1, a1, b1), P(1, 1, y1, a1, b1), P(-1, 1, y1, a1, b1), [0, 1, 0], col);
      quad(P(-1, -1, y0, a, b), P(1, -1, y0, a, b), P(1, 1, y0, a, b), P(-1, 1, y0, a, b), [0, -1, 0], col);   // (6‑dic) el fondo: el volumen es de una cara
    };
    const adentro = (x, z) => x >= x0 && x < x0 + T && z >= z0 && z < z0 + T;
    for (const L of this.cables) {
      const A = L.apoyos, techo = C(L.color);
      for (let i = 0; i < A.length; i++) {
        const p = A[i], o = A[Math.max(0, i - 1)], q = A[Math.min(A.length - 1, i + 1)], l = Math.hypot(q.x - o.x, q.z - o.z) || 1, ux = (q.x - o.x) / l, uz = (q.z - o.z) / l;
        if (adentro(p.x, p.z)) {
          if (p.estacion) {   /* la estación: cuatro columnas, el andén a la altura de las cabinas y el techo del color de la línea */
            for (const [s, t] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) caja(p.x + ux * 10 * s - uz * 6 * t, p.z + uz * 10 * s + ux * 6 * t, p.suelo - 0.5, p.cable + 3, ux, uz, 0.5, 0.5, gris);
            caja(p.x, p.z, p.cable - 4.4, p.cable - 3.6, ux, uz, 11, 6.5, anden);
            caja(p.x, p.z, p.cable + 3, p.cable + 3.8, ux, uz, 12, 7.5, techo);
          } else {             /* la torre: un fuste que se adelgaza y la cruceta que lleva los dos cables */
            caja(p.x, p.z, p.suelo - 0.5, p.cable + 0.6, ux, uz, 1.3, 1.3, acero, 0.55, 0.55);
            caja(p.x, p.z, p.cable + 0.6, p.cable + 1.3, ux, uz, 0.5, 3.0, acero);
          }
        }
        if (i + 1 >= A.length) continue;
        /* los dos cables del vano (ida y vuelta, a 2,4 m del eje), en pedazos de 25 m como mucho: siguen la curva del mundo */
        const d = Math.hypot(q.x - p.x, q.z - p.z) || 1, vx = -(q.z - p.z) / d, vz = (q.x - p.x) / d, n = Math.max(1, Math.ceil(d / 25));
        for (const s of [-2.4, 2.4]) for (let k = 0; k < n; k++) {
          const a = [p.x + (q.x - p.x) * k / n + vx * s, p.z + (q.z - p.z) * k / n + vz * s], b = [p.x + (q.x - p.x) * (k + 1) / n + vx * s, p.z + (q.z - p.z) * (k + 1) / n + vz * s];
          const r = recorteCuadro(a, b, x0, z0, x0 + T, z0 + T); if (!r) continue;
          const ya = p.cable + (q.cable - p.cable) * (k + r[0]) / n, yb = p.cable + (q.cable - p.cable) * (k + r[1]) / n;
          const A2 = [a[0] + (b[0] - a[0]) * r[0], a[1] + (b[1] - a[1]) * r[0]], B2 = [a[0] + (b[0] - a[0]) * r[1], a[1] + (b[1] - a[1]) * r[1]];
          const w = 0.09;   /* un cable de 18 cm: se ve de arriba y de lado */
          for (const k of [1, -1]) {   /* (6‑dic) de las dos caras: el volumen es de una cara */
            quad([A2[0] - vx * w, ya, A2[1] - vz * w], [B2[0] - vx * w, yb, B2[1] - vz * w], [B2[0] + vx * w, yb, B2[1] + vz * w], [A2[0] + vx * w, ya, A2[1] + vz * w], [0, k, 0], cable);
            quad([A2[0], ya - w, A2[1]], [B2[0], yb - w, B2[1]], [B2[0], yb + w, B2[1]], [A2[0], ya + w, A2[1]], [k * vx, 0, k * vz], cable);
          }
        }
      }
    }
  }
  /* (29‑dic, H03 de la auditoría) la altura del suelo de la vía en su largo s, como la dibuja _viaducto: entre los dos cortes del tramo en el
     sector, una recta. El relieve de en medio puede quedar más alto o más bajo, y la vista de la cabina se metía en el tablero */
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
  /* el pedazo del viaducto (A y B) y de los rieles del tranvía (T) que cae en el cuadro [x0, x0 + T] × [z0, z0 + T] */
  _viaducto(B, x0, z0, T) {
    const C = c => rgb(c), losa = C('#b8bec4'), lado = C('#a3a9af'), baranda = C('#cfd4d8'), balasto = C('#5b5f63'), pila = C('#aeb4ba'), riel = C('#3b3f44');
    const adentro = (x, z) => [Math.min(x0 + T - 0.01, Math.max(x0 + 0.01, x)), Math.min(z0 + T - 0.01, Math.max(z0 + 0.01, z))];
    const suelo = (x, z) => this.altura(...adentro(x, z));
    /* un cuadrilátero (a, b, c, d) con su normal, en coordenadas de escena; el orden de los vértices sigue a la normal declarada (el
       material es de dos caras y Three.js voltea la normal de la cara de atrás: una cara al revés se vería oscura) */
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
      if (!L.elevada) {   /* el tranvía: dos rieles a 0,72 m del eje, un poco sobre la calle */
        const ya = suelo(...a) + 0.16, yb = suelo(...b) + 0.16;
        for (const s of [-0.72, 0.72]) quad(P(a, na, s - 0.06, ya), P(b, nb, s - 0.06, yb), P(b, nb, s + 0.06, yb), P(a, na, s + 0.06, ya), [0, 1, 0], riel);
        continue;
      }
      const ya = suelo(...a) + VIA_ALTO, yb = suelo(...b) + VIA_ALTO, w = VIA_ANCHO / 2, g = VIA_GRUESO;
      /* el tablero se pisa (el jetpack o el parapente pueden posarse en él), como el de un puente: solo para quien viene por arriba */
      this._agregar(this.rejPuente, { a, b, r: w - 0.3, ha: ya, hb: yb }, Math.min(a[0], b[0]) - w, Math.min(a[1], b[1]) - w, Math.max(a[0], b[0]) + w, Math.max(a[1], b[1]) + w);
      /* el tablero: arriba, abajo y los dos cantos */
      const v0 = B.pos.length / 3;
      quad(P(a, na, -w, ya), P(b, nb, -w, yb), P(b, nb, w, yb), P(a, na, w, ya), [0, 1, 0], losa);
      quad(P(a, na, -w, ya - g), P(a, na, w, ya - g), P(b, nb, w, yb - g), P(b, nb, -w, yb - g), [0, -1, 0], lado);
      for (const s of [-1, 1]) quad(P(a, na, s * w, ya), P(b, nb, s * w, yb), P(b, nb, s * w, yb - g), P(a, na, s * w, ya - g), [s * na[0], 0, s * na[1]], lado);
      /* el balasto de las dos vías y las barandas */
      for (const s of [-1.9, 1.9]) quad(P(a, na, s - 1.2, ya + 0.04), P(b, nb, s - 1.2, yb + 0.04), P(b, nb, s + 1.2, yb + 0.04), P(a, na, s + 1.2, ya + 0.04), [0, 1, 0], balasto);
      /* (29‑dic) los rieles de las dos vías, a 0,72 m de cada eje: desde la cabina, el tablero parecía una calle */
      for (const e of [-1.9, 1.9]) for (const s of [e - 0.72, e + 0.72]) quad(P(a, na, s - 0.06, ya + 0.16), P(b, nb, s - 0.06, yb + 0.16), P(b, nb, s + 0.06, yb + 0.16), P(a, na, s + 0.06, ya + 0.16), [0, 1, 0], riel);
      /* (6‑dic) las barandas, de las dos caras: el volumen es de una cara y se ven desde el tablero y desde el otro lado */
      for (const s of [-1, 1]) for (const k of [1, -1]) { const o = s * (w - 0.15); quad(P(a, na, o, ya), P(b, nb, o, yb), P(b, nb, o, yb + 1.1), P(a, na, o, ya + 1.1), [k * s * na[0], 0, k * s * na[1]], baranda); }
      /* (8‑dic, pedido del autor) cada tramo del tablero se oculta entero cuando tapa al jugador (tapar()), como un edificio */
      const idv = 'viaducto|' + this.rieles.indexOf(L) + '|' + i, hv = [P(a, na, -w, 0), P(b, nb, -w, 0), P(b, nb, w, 0), P(a, na, w, 0)].map(q => [q[0], q[2]]);
      marcarDueño(B, idv, v0); this._tapaDe(idv, hv, Math.min(ya, yb) - g, Math.max(ya, yb) + 1.1);
    }
    /* las pilas del cuadro (cada una en un solo sector: no se repiten) */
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
  /* la tipología de Medellín de un edificio genérico del valle (pedido del autor del 1‑dic: «20 tipos de diseños típicos, reconocibles
     dependiendo de los estilos de cada comuna»): por la familia de su barrio, sus pisos y su área (procedural.js). La huella y la
     altura son las del craqueo; la tipología decide el color, la azotea o la teja y, en las laderas, la plancha con varillas */
  /* el recinto de los aeropuertos (la pista ± 180 m, como en craquear.py): el suelo es pasto y ahí no anda la gente. Las pistas salen de
     los datos ya cargados (se rehace la lista cuando llegan sectores nuevos) */
  _pistasCargadas() {
    const rev = this.revisionDatos ?? this.datos.size;
    if (this._pistasN !== rev) { this._pistasN = rev; this._pistas = [];
      for (const s of this.datos.values()) for (const t of s.tramos) if (t.tipo === 'pista') for (let i = 1; i < t.puntos.length; i++) this._pistas.push([t.puntos[i - 1], t.puntos[i], t.ancho_m / 2 + 180]); }
    return this._pistas;
  }
  enRecintoAeropuerto(x, zs) { for (const [a, b, r] of this._pistasCargadas()) if (distSeg([x, zs], a, b).d < r) return true; return false; }
  /* la pista más cercana (para tomar la avioneta, 2‑dic): el jugador sobre ella o a menos de r m de su borde. Devuelve el rumbo de
     la pista hacia donde mira el jugador (rumbo: el de quien la pide) y cuánta pista le queda adelante */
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
  /* si ya llegaron los datos del sector en x, zs (fuera del mundo no hay sector: cuenta como cargado) */
  cargado(x, zs) { const id = this.idSector(x, zs); return !id || this.datos.has(id); }
  _aplicarTipologia(o) {
    if (o.destino === 'industria' && o.uso !== 'casa') o.uso = 'bodega';   /* (9‑dic, destinos.py) los lotes industriales: bodegas */
    const b0 = this.barrioEn(...o.huella[0]), arteB = b0 && this.arteBarrios ? this.arteBarrios[b0.nombre] : null;
    const fam = o.uso === 'bodega' ? 'bodega' : b0 && BARRIOS_VERDES.has(b0.nombre) ? 'torres' : (arteB && FAMILIA_MED[arteB.id]) || (b0 && b0.zona === 0 ? 'centro' : 'ladrillo');
    /* el relleno ya trae su tipología del craqueo (rellenar.py, ruta 2b): se respeta y solo se escoge el color de su fachada */
    /* (9‑dic) lo que es el edificio (destinos.py: el colegio, el templo, la clínica…) manda sobre la tipología: su paleta y su remate */
    const dada = (o.destino && (this.tipologias.destinos || []).find(t => t.id === o.destino)) || (typeof o.tipologia === 'string' ? this.tipologias.tipologias.find(t => t.id === o.tipologia) : null);
    const tp = dada ? { t: dada, fachada: dada.fachadas[hash(o.id) % dada.fachadas.length] } : tipologia(o, fam, this.tipologias, hash(o.id));
    o.tipologia = tp ? tp.t.id : null; o._fachada = tp ? tp.fachada : null; if (!tp) return;
    o._techo = tp.t.techo;
    const A = Math.abs(o.huella.reduce((s, p, i) => { const q = o.huella[(i + 1) % o.huella.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
    if (tp.t.remate === 'teja' && o.altura_m <= 9.5 && A <= 350 && o.uso !== 'bodega') o.uso = 'casa';
    else if (!dada && tp.t.remate === 'varillas' && o.altura_fuente === 'relleno' && !o.remate && (hash(o.id) & 3) === 0) o.remate = 'varillas';   // (las varillas del relleno ya las puso el craqueo)
  }
  edificios() { const vistos = new Set(), out = []; for (const l of this.rejObs.values()) for (const o of l) if (!vistos.has(o)) { vistos.add(o); out.push(o); } return out; }
  /* los edificios armados a menos de r m de [x, z] (para la cámara: solo los de cerca) */
  edificiosCerca(x, zs, r) { return [...this._cerca(this.rejObs, x, zs, r)]; }
  *_cerca(rej, x, zs, r = 0) { const vistos = new Set(); for (let i = Math.floor((x - r) / 40); i <= Math.floor((x + r) / 40); i++) for (let j = Math.floor((zs - r) / 40); j <= Math.floor((zs + r) / 40); j++) { const l = rej.get(i * 100000 + j); if (l) for (const o of l) if (!vistos.has(o)) { vistos.add(o); yield o; } } }
  /* empuja un círculo fuera de los edificios (deslizando contra la pared); devuelve la posición corregida.
     (12‑dic) Se repite hasta que ya no mueve, 4 pasadas a lo sumo. Cada pasa empuja una vez por cosa, y entre dos cosas juntas (dos
     fachadas en ángulo, una fachada y la reja de un cerramiento) la segunda podía devolverlo dentro de la primera: una sola pasada lo
     dejaba en la cuña, y en una calle angosta eso era quedar atrapado (D‑12). Se encontró en EnCicla 3D (fisica3d.js) */
  resolver(x, zs, r, y = 0) {
    if (this.interior && this.interior.cerca(x, zs)) return this.interior.encerrar(x, zs, r);   // (8‑dic) adentro, solo cuentan sus paredes y sus muebles
    let q = this._resolverUna(x, zs, r, y);
    for (let i = 1; i < 4 && Math.abs(q[0] - x) + Math.abs(q[1] - zs) > 0.004; i++) { x = q[0]; zs = q[1]; q = this._resolverUna(x, zs, r, y); }
    return q;
  }
  _resolverUna(x, zs, r, y) {
    let px = x, pz = zs;
    for (const o of this._cerca(this.rejObs, x, zs, r + 2)) {
      if (o.abierto || y > (o.techo ?? o.base + o.alto) - 0.3) continue;   // (9‑dic) bajo la cubierta se entra
      const pol = o.huella; let dentroP = dentro([px, pz], pol), mejor = null;
      for (let i = 0; i < pol.length; i++) { const a = pol[i], b = pol[(i + 1) % pol.length], { d, t } = distSeg([px, pz], a, b); if (!mejor || d < mejor.d) mejor = { d, a, b, t }; }
      if (!dentroP && mejor.d >= r) continue;
      const qx = mejor.a[0] + (mejor.b[0] - mejor.a[0]) * mejor.t, qz = mejor.a[1] + (mejor.b[1] - mejor.a[1]) * mejor.t;
      let nx = px - qx, nz = pz - qz, l = Math.hypot(nx, nz) || 1e-6; nx /= l; nz /= l;
      if (dentroP) { nx = -nx; nz = -nz; }
      px = qx + nx * (r + 0.01); pz = qz + nz * (r + 0.01);
    }
    /* el zócalo de las piezas (8‑dic, V‑5): una pared para quien va más de SUBE_PIEZA m por debajo de su piso (y no muy por debajo
       de su base: el que pasa por un túnel no choca) */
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
    /* las barandas de los bordes con caída: una pared baja (0,85 m) que empuja hacia la vía; por encima de ella, saltando o
       volando, no cuenta, ni para quien va muy por debajo */
    for (const b of this._cerca(this.rejBaranda, px, pz, r + 1)) {
      const q = distSeg([px, pz], b.a, b.b); if (q.d >= r + 0.06) continue;
      const hb = b.ha + (b.hb - b.ha) * q.t; if (y > hb + (b.alto || 0.85) || y < hb - 2.5) continue;   /* (9‑dic, noche) la reja de un cerramiento, de su alto */
      const qx = b.a[0] + (b.b[0] - b.a[0]) * q.t, qz = b.a[1] + (b.b[1] - b.a[1]) * q.t;
      let nx = px - qx, nz = pz - qz, l = Math.hypot(nx, nz);
      if (l < 1e-4) { nx = b.n[0]; nz = b.n[1]; l = 1; }
      px = qx + nx / l * (r + 0.06); pz = qz + nz / l * (r + 0.06);
    }
    return [px, pz];
  }
  /* lo que tapa la vista se oculta entero (pedido del autor, 8‑dic: «en vez de desvanecer una parte en el círculo, se vuelva todo el
     edificio o cosa que obstruya la vista en invisible»). Cuatro rayos van de la cámara al jugador (a la cabeza, a los pies y a los
     dos hombros), con una muestra cada 0,8 m; el edificio que corta alguno, por su huella y su altura, se oculta entero y deja una
     silueta tenue (aTapa, en conCorte). También el edificio donde está el jugador (un interior). cam y jug van en coordenadas de
     escena. Se recalcula cada dos cuadros */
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
  /* marca un edificio (de rejObs) en las geometrías de su sector: el volumen (y su fantasma, que la comparte) y sus fachadas */
  _marcarTapa(o, v) {
    const g = o.sector && this.sectores.get(o.sector); if (!g) return;
    for (const m of g.children) {
      const geo = m.geometry, r = geo?.userData?.dueños?.get(o.id), a = geo?.attributes?.aTapa; if (!r || !a || a.array[r[0][0]] === v) continue;
      for (const [v0, v1] of r) a.array.fill(v, v0, v1);
      a.needsUpdate = true;
    }
  }
  /* las barandas y los muros de contención de las vías a nivel (bordes.js, § 3.1 del pedido del autor del 7‑dic): una vez por
     sector, cuando se arma su detalle, con los vecinos ya cargados. Una sonda en un sector que no ha llegado deja ese lado abierto:
     nunca una baranda atravesada en la boca de una calle que todavía no se conoce. Quedan en el sector hasta que se suelta */
  _bordes(s, g) { const it = this._bordesPorPartes(s, g); let r; do r = it.next(); while (!r.done); }
  /* (14‑dic, A8) los bordes por partes: se detiene entre vía y vía cada ~6 ms de trabajo (en un sector denso del valle eran hasta
     110 ms de un tirón a CPU 4×). Mientras está detenido, _sectorConstruyendo queda en null, como en las demás obras */
  *_bordesPorPartes(s, g) {
    if (g.userData.bordes) return; g.userData.bordes = true;
    let tPaso = performance.now();
    /* (21‑dic, Fase 3) lo que se prepara antes también se detiene entre una parte y otra (juntas llegaban a 48 ms) */
    const R = this._calzadasDe(s); if (performance.now() - tPaso > 6) { const sc = this._sectorConstruyendo; this._sectorConstruyendo = null; yield; tPaso = performance.now(); this._sectorConstruyendo = sc; }
    const G = rejillaPisable(R), mm = new Malla(), mmLosa = new Malla(); if (performance.now() - tPaso > 6) { const sc = this._sectorConstruyendo; this._sectorConstruyendo = null; yield; tPaso = performance.now(); this._sectorConstruyendo = sc; }
    const pinta = this._pinturaCiclo(s); if (performance.now() - tPaso > 6) { const sc = this._sectorConstruyendo; this._sectorConstruyendo = null; yield; tPaso = performance.now(); this._sectorConstruyendo = sc; }
    const alt = (x, zs) => { const id = this.idSector(x, zs); if (id && !this.datos.has(id)) return null; return this._alturaEn(id ? this.datos.get(id) : s, x, zs); };
    let barandas = 0, muros = 0, andenes = 0;
    for (const t of s.tramos) {
      if (performance.now() - tPaso > 6) { const sc = this._sectorConstruyendo; this._sectorConstruyendo = null; yield; tPaso = performance.now(); this._sectorConstruyendo = sc; }
      if (t.red !== 'vial' || AEROPUERTO[t.tipo] || t.nivel || t.puntos.length < 2) continue;
      const n0 = this.nodos.get(t.desde); if (!n0) continue;
      /* (9‑dic, noche) sobre la misma cinta que se dibuja y se pisa: la de los datos o, donde el relieve sube, la que va encima */
      const p30 = alturasTramo(t, n0.altura_m), viva = this._aNivel(t, p30, s), p3t = viva ? viva.q : p30, sube = conAndenAlto(t) ? ANDEN_ALTO : 0;
      if (sube) andenes += this._anden(mm, t, p3t, R, pinta, mmLosa);
      const b = bordesDeVia(viva ? p3t.map(p => [p[0], p[2]]) : t.puntos, p3t, t.ancho_m / 2, alt, (x, zs, y) => enOtraPisable(G, x, zs, y, t));
      /* el muro: concreto, de la cinta de la vía al relieve (un poco enterrado) */
      for (const w of b.muros) for (let i = 1; i < w.puntos.length; i++) {
        const a = w.puntos[i - 1], c = w.puntos[i];
        mm.quad([a[0], a[1], -a[2]], [c[0], c[1], -c[2]], [c[0], c[3], -c[2]], [a[0], a[3], -a[2]], '#9d968b');
        muros += Math.hypot(c[0] - a[0], c[2] - a[2]);
      }
      /* la baranda: la defensa metálica, una banda de 0,3 m con su borde de arriba a 0,85 m del andén, y un poste cada 2,5 m */
      for (const { lado, puntos: q } of b.barandas) {
        const sobre = q.map(p => [p[0], p[1] + 0.07 + sube, p[2]]);   // sobre el andén alto, si lo hay
        tablero(mm, sobre, 0.08, 0.85, 0.3, '#c9cfd6');
        const L = largo(sobre);
        for (let d = 0; d <= L + 0.01; d += L / Math.max(1, Math.round(L / 2.5))) { const p = enS(sobre, d); mm.caja(p[0], p[1] + 0.4, -p[2], 0.09, 0.8, 0.09, '#7b838c'); }
        for (let i = 1; i < q.length; i++) {
          const A = [q[i - 1][0], q[i - 1][2]], B = [q[i][0], q[i][2]], dx = B[0] - A[0], dz = B[1] - A[1], l = Math.hypot(dx, dz); if (!l) continue;
          /* hacia la vía: al lado contrario de la baranda (lado 1 va a la izquierda de la marcha, en (−dz, dx)) */
          const n = [lado * dz / l, -lado * dx / l];
          this._agregar(this.rejBaranda, { a: A, b: B, ha: q[i - 1][1] + 0.07 + sube, hb: q[i][1] + 0.07 + sube, n }, Math.min(A[0], B[0]) - 1, Math.min(A[1], B[1]) - 1, Math.max(A[0], B[0]) + 1, Math.max(A[1], B[1]) + 1);
          barandas += l;
        }
      }
    }
    if (performance.now() - tPaso > 6) { const sc = this._sectorConstruyendo; this._sectorConstruyendo = null; yield; tPaso = performance.now(); this._sectorConstruyendo = sc; }
    this.stats.barandas_m = (this.stats.barandas_m || 0) + barandas; this.stats.muros_m = (this.stats.muros_m || 0) + muros; this.stats.andenes_m = (this.stats.andenes_m || 0) + andenes;
    if (mm.v.length) { const m = new THREE.Mesh(mm.geometria(), this.mat.plano); m.name = 'bordes'; m.receiveShadow = true; g.add(m); }
    /* las losas van en la malla de las vías, con la clase del andén: una llamada de dibujo menos por sector (el Centro tiene un
       presupuesto de 45) */
    if (mmLosa.v.length) {
      const gl = mmLosa.geometria(), vias = g.getObjectByName('vias');
      if (vias) { const viejo = vias.geometry; vias.geometry = unirGeometrias(viejo, gl, 2); viejo.dispose(); gl.dispose(); }
      else { const m = new THREE.Mesh(gl, this.mat.losa); m.name = 'losas'; m.receiveShadow = true; g.add(m); }
    }
    if (pinta) this._colgarPintura(g, pinta);
  }
  /* lo que hay que pintar sobre el andén alto del sector s (PinturaCiclo): las cintas de las ciclorrutas a nivel de s y de los
     vecinos que llegan a menos de 20 m de su cuadro, con la misma polilínea con que se dibujan (t._pv) */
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
  /* cuelga la pintura de la ciclorruta del sector (en vez de la anterior, si la había), con el material de las vías */
  _colgarPintura(g, P) {
    const viejo = g.userData.pinturaMalla; if (viejo) { g.remove(viejo); viejo.geometry.dispose(); g.userData.pinturaMalla = null; }
    const out = P.unir();
    if (out.pos.length) { const m = new THREE.Mesh(geometriaDe(out), this.mat.via); m.name = 'ciclo-anden'; m.receiveShadow = true; g.add(m); g.userData.pinturaMalla = m; }
    g.userData.pintura = P.losas && P.falta.size ? { losas: P.losas, falta: P.falta } : null;
  }
  /* el sector se armó antes de que llegaran los datos de un vecino: su ciclorruta pudo quedar debajo de la losa; se pinta otra vez */
  _repintarCiclo(s, g) {
    const v = g.userData.pintura; if (!v) return;
    const P = this._pinturaCiclo(s) || new PinturaCiclo([], new Set()), L = v.losas;
    for (let i = 0; i < L.length; i += 12) P.losa([L[i], L[i + 1], L[i + 2]], [L[i + 3], L[i + 4], L[i + 5]], [L[i + 6], L[i + 7], L[i + 8]], [L[i + 9], L[i + 10], L[i + 11]]);
    this._colgarPintura(g, P);
  }
  /* el andén alto de un tramo (8‑dic, § 3.2 y el plano primero): a cada lado de la calzada, la losa 15 cm por encima, su bordillo de
     concreto y su cara de afuera, con las rampas de los cruces. Donde la mitad del andén cae en otra calzada (la boca de otra calle, el
     lado de adentro de una curva) se corta, como en la física (_sobreVias). Va en la malla de los bordes, que solo se arma cerca: de
     lejos queda la cinta del andén de siempre. Devuelve los metros de andén armados */
  _anden(mm, t, p3, R, pinta = null, mmLosa = mm) {
    const c = this._cortesAnden(t), s0 = Math.max(0, c.s0), s1 = Math.min(c.L, c.s1); if (s1 - s0 < 0.5) return 0;
    const rc = t.calzada_m / 2, ro = t.ancho_m / 2, mitad = (rc + ro) / 2, fuera = new Set([t]);
    const m0 = t.puntos[Math.floor(t.puntos.length / 2)], losa = andenDe(this.zonaEn(m0[0], m0[1])), bordillo = '#d6d2c8', costado = '#a8a398';
    /* las muestras a lo largo del tramo: sus vértices, las puntas de las rampas y, cerca de otra calzada, una cada 1,2 m o menos */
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
      /* (20‑dic) el separador: si de este lado, a menos de SEPARADOR_MAX m, va la otra calzada de una avenida (paralela), el andén se
         vuelve el separador verde con su bordillo hasta la mitad del espacio entre las dos; la otra calzada pone la otra mitad. Antes,
         el andén de cada una caía sobre el asfalto de la otra y quedaban pedazos sueltos de baldosa en medio de la avenida */
      const sep = P.map((p, i) => { const ux = nor[i][1], uz = -nor[i][0];
        for (let d = rc + 0.5; d <= rc + SEPARADOR_MAX; d += 0.5) if (calzadaParalela(R, p[0] + nor[i][0] * sx * d, p[2] + nor[i][1] * sx * d, p[1] + 0.1, fuera, ux, uz)) return Math.max(rc + 0.2, (rc + d - 0.25) / 2);
        return 0; });
      const ok = P.map((p, i) => sep[i] > 0 || !enOtraCalzada(R, p[0] + nor[i][0] * sx * mitad, p[2] + nor[i][1] * sx * mitad, p[1] + 0.1, fuera));
      const fin = i => sep[i] || ro;
      /* a la escena (z = −zs), a «o» metros del eje hacia este lado y «dy» sobre el eje */
      const en = (i, o, dy) => [P[i][0] + nor[i][0] * sx * o, P[i][1] + dy, -(P[i][2] + nor[i][1] * sx * o)];
      const enMapa = (i, o, dy) => [P[i][0] + nor[i][0] * sx * o, P[i][1] + dy, P[i][2] + nor[i][1] * sx * o];
      const haciaEje = i => [-nor[i][0] * sx, 0, nor[i][1] * sx], haciaFuera = i => [nor[i][0] * sx, 0, -nor[i][1] * sx], adelante = i => [nor[i][1], 0, nor[i][0]];
      /* (21‑dic) el separador se pisa a la altura del bordillo, como se dibuja: el andén alto de la física llega solo a ro, y el verde
         sigue hasta la mitad entre las dos calzadas (fin). Cada corrida de separador va como el piso de una pieza (rejPiezas), partida
         donde su altura cambia más de 0,2 m; sin «libre», así los postes y la gente siguen poniéndose en él */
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
        /* las tapas donde el andén alto empieza o acaba de golpe (la boca de otra calle); en la rampa no hacen falta */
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
  /* las cajas de los edificios cercanos, en coordenadas de escena (para el brazo de la cámara del motor) */
  cajasCerca(x, zs, r = 70) {
    const out = [];
    for (const o of this._cerca(this.rejObs, x, zs, r)) out.push({ minX: o.caja[0], maxX: o.caja[2], minZ: Zs(o.caja[3]), maxZ: Zs(o.caja[1]), maxY: o.base + o.alto });
    return out;
  }
  /* la ciclovía más cercana (para el botón «➜ Seguir la ciclorruta» y la carrera) */
  ciclovíaCerca(x, zs, r = 6) {
    let mejor = null;
    for (const c of this._cerca(this.rejCiclo, x, zs, r)) { const { d, t } = distSeg([x, zs], c.a, c.b); if (d < r && (!mejor || d < mejor.d)) mejor = { d, t, tramo: c.tramo, i: c.i }; }
    return mejor;
  }
  /* ---- carga por cercanía: pide los sectores que están a menos de «radio» y arma uno por cuadro (el más cercano primero) ---- */
  actualizar(x, zs, presupuestoMs = 9) {
    const t0 = performance.now();
    /* qué sectores se quieren (y de cuáles dependen): se recalcula cuando el jugador se movió más de 8 m o cambió el radio.
       Antes se rehacía en cada cuadro recorriendo todo el índice (388 sectores en el valle) con un objeto por sector,
       basura que en un celular termina en tirones del recolector de memoria */
    if (!this._sel || this._sel.radio !== this.radio || Math.hypot(x - this._sel.x, zs - this._sel.z) > 8) {
      const quiero = this.idx.cerca(x, zs, this.radio + this.idx.tamano * 0.72).map(s => ({ s, d: Math.hypot(s.x - x, s.z - zs) })).filter(o => o.d < this.radio + this.idx.tamano * 0.72)   /* el margen es la media diagonal del sector: 360 m en Orbe (500 m), 180 m en el valle (250 m) */.sort((a, b) => a.d - b.d);
      // Primero el sector próximo y sus dependencias directas; sin cargar una cadena transitiva de toda la isla.
      this._sel = { x, z: zs, radio: this.radio, quiero, ids: new Set(quiero.map(o => o.s.id)), solicitados: dependenciasDirectas(this.idx.porId, quiero.map(o=>o.s.id)) };
    }
    const { quiero, solicitados } = this._sel;
    for (const id of solicitados) if (!this.datos.has(id) && !this.pendientes.has(id) && this.pendientes.size < 3 && (this._reintentos.get(id)||0) <= t0) this._pedir(id).catch(()=>{ this._reintentos.set(id,performance.now()+8000); });
    /* la obra a medias (2‑dic) sigue primero; si el jugador ya no la necesita, se suelta */
    let sigue = true;
    if (this._enObra) { if (!this._sel.ids.has(this._enObra.id)) this._abortarObra(); else sigue = this._avanzarObra(t0, presupuestoMs); }
    if (sigue) for (const { s, d } of quiero) {
      const conDecorado = d < this.idx.tamano * 0.72 + this.detalleExtra;   /* el alcance del detalle lo fija la calidad (5‑dic: memoria) */   /* el detalle hasta ~200 m del borde del sector (560 m en Orbe) */
      const hecho = this.sectores.get(s.id);
      if (this.datos.has(s.id) && nodosDisponibles(this.datos.get(s.id),this.nodos) && (!hecho || (conDecorado && !hecho.decorado))) {
        /* solo el detalle (el sector ya está armado): sus fachadas, su decorado y, si se armó de lejos, sus edificios completos; por partes */
        if (hecho && conDecorado && !hecho.decorado) { this._enObra = { id: s.id, g: hecho, gen: this._obraDetalle(s.id, hecho), detalle: true }; if (!this._avanzarObra(t0, presupuestoMs)) break; }
        else { this._iniciarObra(s.id, conDecorado); if (!this._avanzarObra(t0, presupuestoMs)) break; }   // se arma en varios cuadros
        if (performance.now() - t0 > presupuestoMs) break;
      }
    }
    /* (14‑dic) la ciclorruta sobre el andén de un sector que se armó antes de que llegara un vecino: se pinta otra vez con él */
    if (this._revPintura !== this._revNodos) {
      this._revPintura = this._revNodos;
      for (const [id, g] of this.sectores) { const v = g.userData.pintura; if (v && this.datos.has(id) && [...v.falta].some(k => this.datos.has(k))) this._repintarCiclo(this.datos.get(id), g); }
    }
    for (const [id, g] of this.sectores) { const e = this.idx.porId.get(id); if (!e || Math.hypot(e.x - x, e.z - zs) > this.radio + this.idx.tamano * 1.4) this._liberar(id); }
    /* la memoria (2‑dic): los datos de los sectores que quedaron lejos (a más de 1,5 km del radio, sin armar, sin pedir y sin obra) se
       sueltan, con sus nodos; sus vecinos están igual de lejos, así que ningún sector armado pierde un nodo. Antes se quedaban todos
       los visitados: tras 22 km de viaje por el valle, 542 sectores y 194 MB de memoria. Una vez cada 60 cuadros */
    if (++this._purga % 60 === 0) {
      const lejos = this.radio + 1500;
      for (const [id, d] of this.datos) {
        if (this.sectores.has(id) || this.pendientes.has(id) || this._enObra?.id === id || this._protegidos.has(id)) continue;
        const e = this.idx.porId.get(id); if (e && Math.hypot(e.x - x, e.z - zs) <= lejos) continue;
        this.datos.delete(id); this._indexar(d, false); this.revisionDatos++; for (const n of d.nodos) if (this.nodos.get(n.id) === n) this.nodos.delete(n.id);
      }
    }
    /* los detalles de las fachadas: solo en el sector del jugador y los que quedan a menos de 160 m de su borde. Los fantasmas
       (lo que tapa al jugador, a 0,28) solo en los sectores que toca la caja del tramo de la cámara al jugador, con el radio del
       corte y 12 m de margen (5‑dic): antes iban en todos los sectores a menos de 130 m del jugador */
    const cam = CORTE.uCam.value, jug = CORTE.uJug.value, rc = CORTE.uRad.value + 12, corteActivo = CORTE.uActivo.value > 0.5, mitad = this.idx.tamano / 2;
    const fx0 = Math.min(cam.x, jug.x) - rc, fx1 = Math.max(cam.x, jug.x) + rc, fz0 = Math.min(-cam.z, -jug.z) - rc, fz1 = Math.max(-cam.z, -jug.z) + rc;
    for (const [id, g] of this.sectores) {
      const d = this.idx.distanciaA(id, x, zs), e = this.idx.porId.get(id);
      this._verTrozos(g.userData.fachadas, x, zs, d, this.denso ? 100 : 160);
      const conFantasma = corteActivo && !!e && e.x + mitad > fx0 && e.x - mitad < fx1 && e.z + mitad > fz0 && e.z - mitad < fz1;
      for (const f of g.userData.fantasmas || []) f.visible = conFantasma;
      /* el descarte del corte, solo donde puede cortar (6‑dic): en los demás sectores, los materiales sin «discard». Con lo que
         sobresale del sector (su caja de verdad), porque un estadio o un campus grande en su borde también puede tapar al jugador */
      const cj = g.userData.caja, corta = conFantasma || (corteActivo && !!cj && cj[2] > fx0 && cj[0] < fx1 && cj[3] > fz0 && cj[1] < fz1);
      if (g.userData.cerca !== corta || g.userData.nHijos !== g.children.length) this._materialCorte(g, corta);
      /* rendimiento (pedido del autor del 30‑nov): el decorado (árboles, postes, bancas) se esconde lejos según la calidad, y solo
         los sectores cerca del jugador se dibujan en el mapa de sombras (la sombra cubre ±70 m: lo de más allá no la toca) */
      this._verTrozos(g.userData.decoradoMalla, x, zs, d, this.decoradoHasta);
      /* memoria (5‑dic): lejos, las fachadas de detalle y el decorado se sueltan (en Orbe II eran 58 de los 101 MB de mallas); si
         el repartidor vuelve, el sector se arma otra vez con ellos (actualizar lo pide al ver g.decorado en falso) */
      if (g.decorado && d > this.liberarDetalleHasta) {
        for (const m of [...(g.userData.fachadas || []), g.userData.decoradoMalla]) if (m) { g.remove(m); m.traverse(o => o.geometry?.dispose()); }
        g.userData.fachadas = null; g.userData.decoradoMalla = null; g.userData.proyectan = (g.userData.proyectan || []).filter(m => m.parent);
        g.decorado = false; g.userData.decorado = false; this._soltarSemaforos(id); this._soltarUtileria(id);   // sin su caja, el semáforo no enciende luces; sin su decorado, no hay utilería
      }
      const sombra = d < this.sombraHasta;
      if (g.userData.sombra !== sombra) { for (const m of g.userData.proyectan || []) m.castShadow = sombra; g.userData.sombra = sombra; }
    }
    this.stats.ms = performance.now() - t0;
  }
  /* los sectores alrededor de [x, z] (520 m), bajados y armados de una vez: al empezar y al llegar de un viaje, sin huecos. Con
     alAvanzar (2‑dic), dice cuánto va (de 0 a 1, bajar y armar) y deja pintar la barra de carga entre sector y sector */
  /* la visibilidad de una malla, una lista o un grupo de cuadrantes: cada cuadrante por su distancia (userData.caja), y una malla sin
     cuadrante por la del sector (d) */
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
    /* mientras tanto el jugador sigue donde estaba (en un salto de 10 km, el bus del aeropuerto): sin esto, actualizar() soltaría lo que
       se está bajando para el destino, por lejano, antes de armarlo */
    const deps = dependenciasDirectas(this.idx.porId,iniciales);
    for (const k of deps) this._protegidos.set(k, (this._protegidos.get(k) || 0) + 1);
    try {
      await Promise.all(deps.map(k=>this._pedir(k).then(r => { if (suyos.has(k)) { listos++; avisar(); } return r; })));
      for (const k of iniciales) {
        if (!this.sectores.has(k)) {
          if (!nodosDisponibles(this.datos.get(k),this.nodos)) throw Error('Sector con nodos viales faltantes: '+k);
          /* (5‑dic, segunda pasada) con la misma regla que actualizar(): con el detalle solo si queda al alcance; los de más lejos
             nacen con el volumen en dos bandas y reciben su detalle al acercarse (_obraDetalle). Antes, al cargar, los ~20 sectores
             a menos de 520 m se armaban todos con fachadas y decorado */
          const e = this.idx.porId.get(k), d = e ? Math.hypot(e.x - x, e.z - zs) : 0;
          this._construir(k, d < this.idx.tamano * 0.72 + this.detalleExtra);
          if (alAvanzar) await new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)));   // la barra se pinta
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
  /* ---- armar un sector ---- */
  /* ---- los edificios de un sector (5‑dic, segunda pasada de rendimiento) ---- */
  /* lo que quedaba debajo del viaducto (los ejes elevados que pasan por el sector, con 20 m de margen): no se arma */
  _bajoViaducto(s) {
    const T0 = s.tamano_m || this.idx.tamano, SX0 = s.origen[0], SZ0 = s.origen[1], ejes = [];
    for (const L of this.rieles || []) if (L.elevada) for (let i = 1; i < L.pts.length; i++) { const a = L.pts[i - 1], b = L.pts[i]; if (recorteCuadro(a, b, SX0 - 20, SZ0 - 20, SX0 + T0 + 20, SZ0 + T0 + 20)) ejes.push([a, b]); }
    return o => { if (!ejes.length || o.hito) return false; for (const [a, b] of ejes) { for (const p of o.huella) if (distSeg(p, a, b).d < VIA_ANCHO / 2 + 2) return true; const L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let d = 0; d <= L; d += 4) { const t = d / L; if (dentroXZ(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, o.huella)) return true; } } return false; };
  }
  /* los hitos con su propio modelo (y las piezas del valle): no se arman por bandas */
  _esEspecial(o) { return !!(this.piezasValle?.objetos[o.id] || (o.hito && (HITOS[o.id] || o.id.startsWith('molino') || o.id.startsWith('hangar')))); }
  /* los colores, el terreno y la semilla de un edificio (los mismos de cerca y de lejos) */
  _opcionesEdificio(o) {
    /* el deco tropical de Brisamar (Orbe II, O2‑B3): pañete en tonos pastel de mar y de fruta, con la azotea clara */
    const b0 = this.barrioEn(...o.huella[0]), zona = this.zonas.zonas[b0 ? b0.zona : 0], arteB = b0 && this.arteBarrios ? this.arteBarrios[b0.nombre] : null;
    const opciones = o.estilo === 'deco_tropical' ? PASTEL : arteB ? arteB.fachadas : [zona.escenario[3], zona.via[1], zona.escenario[2], zona.via[3]];
    let tinte = rgb(opciones[hash(o.id) % opciones.length]);
    let techo = o.estilo === 'deco_tropical' ? rgb('#efe9dc') : arteB ? rgb(arteB.techo) : mezclar(rgb(zona.escenario[1]), [0.5, 0.5, 0.5], 0.3);
    if (this.denso) {
      const fam = o.uso === 'bodega' ? 'bodega' : b0 && BARRIOS_VERDES.has(b0.nombre) ? 'torres' : (arteB && FAMILIA_MED[arteB.id]) || (b0 && b0.zona === 0 ? 'centro' : 'ladrillo');
      const P = MEDELLIN[fam], hh = hash(o.id); tinte = rgb(P[hh % P.length]); techo = rgb(AZOTEAS[(hh >>> 5) % AZOTEAS.length]);
      if (o._fachada) { tinte = rgb(o._fachada); techo = rgb(o._techo); }   /* la tipología de Medellín (procedural.js) */
    }
    const suelo = (x, z) => (this.datos.has(this.idSector(x, z)) ? this.altura(x, z) : o.base_m);
    return { tinte, techo, Zs, azar: azar(hash(o.id) ^ 0x5bd1e995), suelo, anden: mezclar(rgb(zona.via[1]), [0.45, 0.45, 0.45], 0.14) };
  }
  /* las medianeras: para cada edificio, los lados que van pegados a otro del mismo sector (paralelos, a menos de 0,4 m, de lados
     opuestos de la línea y cubiertos salvo 0,6 m), con la altura hasta donde los tapa el vecino más bajo (su techo, sin el pretil).
     Se calcula una vez por sector (en el valle, el 21,5 % del área de los muros) */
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
        if (Math.abs(L.tx * M.tx + L.tz * M.tz) < 0.985) continue;                         // paralelos
        const bx = M.a[0] + M.tx * M.l, bz = M.a[1] + M.tz * M.l;
        if (Math.abs(lado(M.a[0], M.a[1])) > 0.4 || Math.abs(lado(bx, bz)) > 0.4) continue;  // sobre la misma línea
        if (Math.sign(lado(M.cx, M.cz)) === propio) continue;                              // el vecino, del otro lado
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
  /* los detalles de las fachadas (vanos, toldos, cornisas, tanques): sin sombra propia y solo en los sectores cercanos; en los
     sectores grandes, por cuadrantes con su caja */
  _ponerFachadas(g, s, Ds, nT) {
    g.userData.fachadas = [];
    Ds.forEach((Dk, k) => {
      if (!Dk.pos.length) return;
      const m = new THREE.Mesh(geometriaArq(Dk), this.mat.edificio); m.name = 'fachadas'; m.receiveShadow = true; m.visible = false; g.add(m); g.userData.fachadas.push(m);
      if (nT > 1) { const T = s.tamano_m || this.idx.tamano, i = k % nT, j = Math.floor(k / nT); m.userData.caja = [s.origen[0] + i * T / nT, s.origen[1] + j * T / nT, s.origen[0] + (i + 1) * T / nT, s.origen[1] + (j + 1) * T / nT]; }
    });
  }
  /* el detalle de un sector ya armado, cuando el jugador se acerca (5‑dic): sus fachadas de detalle, su decorado (árboles, postes,
     bancas y vegetación) y, si se armó de lejos, sus edificios completos. Va por partes como la obra (se detiene cada ~6 ms), sin
     volver a armar el relieve ni las vías. Antes solo agregaba el decorado: un sector que se armó lejos se quedaba sin fachadas de
     detalle aunque el jugador llegara a él. Lo que registra el decorado queda con la marca del sector, y lo que proyecta sombra
     entra a la lista que la enciende por distancia */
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
    if (this.sectores.get(id) !== g) return;   // el sector se soltó mientras tanto
    if (lejano) {
      /* los edificios completos en lugar de los de lejos; lo demás de su malla (los modelos de los hitos, el viaducto y los cables) se copia */
      const m = g.children.find(c => c.name === 'edificios');
      if (m) {
        const viejo = m.geometry, n = viejo.attributes.position.count, ini = Math.min(n, g.userData.inicioExtras ?? n), inicio = B.pos.length / 3;
        const copiar = (nombre, k, A) => { const a = viejo.attributes[nombre].array; for (let i = ini * k; i < n * k; i++) A.push(a[i]); };
        copiar('position', 3, B.pos); copiar('normal', 3, B.nor); copiar('color', 3, B.col); copiar('uv', 2, B.uv); copiar('aLiso', 2, B.liso);
        /* los dueños de lo copiado (los modelos de los hitos), corridos a su nuevo lugar */
        for (const [dueño, rs] of viejo.userData.dueños || []) for (const [v0, v1] of rs) if (v0 >= ini) (B.dueños || (B.dueños = [])).push([v0 - ini + inicio, v1 - ini + inicio, dueño]);
        const nuevo = geometriaArq(B); for (const c of g.children) if (c.geometry === viejo) c.geometry = nuevo;
        viejo.dispose(); g.userData.inicioExtras = inicio;
      }
      g.userData.lejano = false;
    }
    /* (14‑dic, A8) el final va en tres partes, con una pausa entre cada una: las fachadas, los bordes (muros y barandas) y el
       decorado. Juntas eran el salto más largo al andar (hasta 170 ms a CPU 4× en El Poblado). Si la obra se suelta a medias y
       vuelve a empezar, nada se pone dos veces: las fachadas, si el sector ya tiene alguna (armado de lejos queda con la lista vacía,
       y al alejarse se sueltan y queda en null), y los bordes, con su propia marca (g.userData.bordes) */
    if (!g.userData.fachadas?.length) this._ponerFachadas(g, s, Ds, nT);
    this._tapaSucio = true;   // geometrías nuevas: lo que estaba oculto se vuelve a marcar
    yield;
    if (this.sectores.get(id) !== g) return;
    /* los bordes registran sus barandas mientras se arman: no se pueden dejar a medias en un sector que sigue armado. Si hay que
       soltar la obra en esta parte (_abortarObra), se termina en lugar de cortarse */
    if (this._enObra) this._enObra.critico = true;
    this._sectorConstruyendo = id;
    try { yield* this._bordesPorPartes(s, g); } finally { this._sectorConstruyendo = null; }
    if (this._enObra) this._enObra.critico = false;
    yield;
    if (this.sectores.get(id) !== g) return;
    this._sectorConstruyendo = id;
    try {
      if (this._enObra) this._enObra.critico = true;   // a medias no se suelta: se termina (registra las luces de los semáforos)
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
  /* armar un sector de una vez (asegurar, la llegada de un viaje o de un salto): si hay una obra a medias, primero se termina */
  _construir(id, conDecorado) {
    if (this._enObra) this._terminarObra();
    const it = this._obra(id, conDecorado); let r; do r = it.next(); while (!r.done); return r.value;
  }
  /* la obra de un sector (2‑dic): el mismo armado, pero se detiene (yield) cada ~6 ms de trabajo, entre edificios y entre sus
     partes, para que actualizar() lo reparta en varios cuadros dentro de su presupuesto. Antes un sector denso del valle se armaba
     de una vez: de 300 a 650 ms con la CPU 4× lenta, un tirón cada vez que entraba un sector. Mientras está detenida no deja
     puesta la marca del sector (lo que se registre en ese rato no es suyo) */
  _iniciarObra(id, conDecorado) { this._enObra = { id, g: null, gen: null }; this._enObra.gen = this._obra(id, conDecorado); }
  _terminarObra() { const o = this._enObra; this._enObra = null; if (!o) return; let r; do r = o.gen.next(); while (!r.done); }
  /* avanza la obra hasta terminarla (true) o hasta gastar el presupuesto del cuadro (false) */
  _avanzarObra(t0, presupuestoMs) {
    const o = this._enObra;
    for (;;) {
      let r; try { r = o.gen.next(); } catch (e) { this._enObra = null; throw e; }
      if (r.done) { this._enObra = null; return true; }
      if (performance.now() - t0 > presupuestoMs) return false;
    }
  }
  /* una obra que ya no hace falta (el jugador se fue lejos): se suelta lo que alcanzó a registrar y a armar */
  _abortarObra() {
    const o = this._enObra; this._enObra = null; if (!o) return;
    if (o.detalle) {   // el detalle solo registra al final sus bordes y su decorado, que se quedan con el sector (no se ponen dos veces)
      if (o.critico) { let r; do r = o.gen.next(); while (!r.done); return; }   // a mitad de los bordes: se terminan
      try { o.gen.return(); } catch { /* ya terminó */ } return;
    }
    try { o.gen.return(); } catch { /* la obra ya se limpió */ }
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
    /* 1. el relieve */
    {
      const r = s.relieve, paso = (s.tamano_m || this.idx?.tamano || 500) / Math.max(1, r.nx - 1), pos = new Float32Array(r.nx * r.nz * 3), col = new Float32Array(r.nx * r.nz * 3), idx = [];
      const arena = rgb('#f0d9a0'), fondo = rgb('#c8b68a'), roca = rgb('#8a8f96'), nieve = rgb('#f4f7fa'), monte = rgb('#4f6f42');
      const parquesS = this.denso ? (s.hitos || []).filter(h => h.tipo === 'parque' && h.poligono && !/luces/i.test(h.id)).map(h => h.poligono) : [];   /* el Parque de las Luces es plaza dura */
      /* (21‑dic, Fase 3) fila por fila, con pausa: el color de cada punto pregunta la zona, el barrio y el verde, y el relieve entero
         de un sector del valle era el primer pedazo largo de su obra */
      for (let j = 0; j < r.nz; j++) { if (performance.now() - tPaso > 6) { this._sectorConstruyendo = null; yield; tPaso = performance.now(); this._sectorConstruyendo = id; } for (let i = 0; i < r.nx; i++) {
        const k = j * r.nx + i, x = s.origen[0] + i * paso, zs = s.origen[1] + j * paso, h = r.alturas_m[k];
        pos.set([x, h, Zs(zs)], k * 3);
        const zona = zonaDe(x, zs), b = this.barrioEn(x, zs);
        let c = this.denso && parquesS.some(pol => dentroXZ(x, zs, pol)) ? mezclar(rgb(zona.escenario[0]), [0.36, 0.55, 0.3], 0.35) : this._colorSuelo(zona, b);
        if (this.denso) { const v = verdeEn(s, x, zs); if (v) c = mezclar(rgb(zona.escenario[0]), v.V.suelo, 0.45); }   /* el verde del valle, con el tono de su clase */
        if (this.denso && this.enRecintoAeropuerto(x, zs)) c = mezclar(rgb(zona.escenario[0]), [0.42, 0.58, 0.32], 0.55);   /* el pasto del aeropuerto */
        /* la pendiente, con el vecino de adentro en los bordes (13‑dic): antes el del borde oriental era el primero de la fila siguiente
           (al otro lado del sector) y el del norte, el último punto del sector, y cada borde de sector salía con una pendiente falsa: una
           rejilla gris cada 250 m en los cerros, que se veía desde arriba y en las fotos de lo lejano. En el valle, la ladera empinada
           con pasto es monte (verde oscuro, como las quebradas con su bosque); la de ciudad sigue gris, como el concreto */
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
    /* 2. el agua: el río (con su nivel y su ancho), los canales y las lagunas */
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
    /* 3. las vías */
    {
      const out = { ...nuevo(), cla: [] }, lineas = nuevo(), decks = [], cebrasCiclo = [];
      const R = this._calzadasDe(s), fueraDe = t => this._fueraDe(t);
      /* (14‑dic, A8) también se detiene entre vía y vía y entre cruce y cruce: un sector denso del valle se armaba aquí de un tirón
         (hasta 180 ms a CPU 4× en El Poblado, un salto al cruzar de sector) */
      for (const t of s.tramos) {
        if (performance.now() - tPaso > 6) { this._sectorConstruyendo = null; yield; tPaso = performance.now(); this._sectorConstruyendo = id; }
        const n0 = this.nodos.get(t.desde); if (!n0) continue;
        const p3 = alturasTramo(t, n0.altura_m), m0 = t.puntos[Math.floor(t.puntos.length / 2)], zona = zonaDe(m0[0], m0[1]);
        if (t.red === 'vial' && AEROPUERTO[t.tipo]) {
          for (let i = 1; i < t.puntos.length; i++) { const A = t.puntos[i - 1], Bv = t.puntos[i], rv = t.ancho_m / 2 + 0.5; this._agregar(this.rejVia, { a: A, b: Bv, r: rv, rs: t.ancho_m / 2, ha: p3[i - 1][1] + 0.1, hb: p3[i][1] + 0.1 }, Math.min(A[0], Bv[0]) - rv, Math.min(A[1], Bv[1]) - rv, Math.max(A[0], Bv[0]) + rv, Math.max(A[1], Bv[1]) + rv); }
          claseHasta(out, 1); losa(out, p3, t.calzada_m, AEROPUERTO[t.tipo], 0.1); claseHasta(out, 0);
          this._marcasAeropuerto(lineas, t, densa(p3, 10), s);
        } else if (t.red === 'vial') {
          /* un puente que en los datos va por debajo del relieve se dibuja y se pisa tendido sobre el suelo (_tendida) */
          /* (9‑dic, noche) a nivel, la cinta va sobre el relieve (_aNivel); un puente hundido, tendido (_tendida) */
          const asfalto = asfaltoDe(zona), anden = andenDe(zona), td = t.nivel >= 1 ? this._tendida(t, p3, s) : this._aNivel(t, p3, s), pv = td ? td.q : p3;
          if (t.nivel >= 1) decks.push({ t, p3 });
          /* el andén: una cinta de todo el ancho debajo del asfalto; junto a un cruce (_cruce), dos franjas, una a cada lado de la
             calzada, que empiezan donde dejan de pisar la calzada vecina (bandasCruce, 12‑dic): en una ladera, la cinta ancha de una
             calle quedaba más alta que el asfalto de la otra y asomaba en cuñas en medio del cruce */
          const b0 = this._cruce(t.desde)?.bandas.get(t), b1 = this._cruce(t.hasta)?.bandas.get(t);
          claseHasta(out, 2);
          if (!b0 && !b1) cinta(out, pv, t.ancho_m, anden, 0.07);
          else if (t.ancho_m - t.calzada_m > 0.1) {
            /* en el nodo «desde» la vía sale en su mismo rumbo (su izquierda es la del tramo); en «hasta», al revés */
            const Lb = largo(pv), fr = (t.ancho_m - t.calzada_m) / 2, o = (t.ancho_m + t.calzada_m) / 4;
            const franja = (a, b, lado) => { if (b - a > 0.05) cinta(out, recorte(pv, a, b), fr, anden, 0.07, lado * o); };
            franja(b0 ? b0.izq : 0, Lb - (b1 ? b1.der : 0), 1); franja(b0 ? b0.der : 0, Lb - (b1 ? b1.izq : 0), -1);
          }
          /* (8‑dic) con el andén alto: el medio ancho de la calzada (rc) y dónde va cada segmento a lo largo del tramo (sa, sb).
             A nivel y sobre el relieve se pisa la cinta densa, la misma que se dibuja (sus segmentos siguen el mismo trazo) */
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
          /* (12‑dic, el autor: «necesito que vuelvan a ser nuevamente de color verde») el verde de las ciclorrutas de EnCicla, el
             mismo de su mundo 3D (99o-mundo3d-camaras.js), con su borde blanco; antes era coral */
          /* (14‑dic) con el ancho de cada punto: donde la ciclorruta sigue en otra de otro ancho, cambia sin escalón (_trazoCiclo) */
          const cq = this._trazoCiclo(t, pv, s); cebrasCiclo.push(...cq.cebras);
          /* el borde, 4 cm bajo el verde (antes 1,5 cm): donde una ciclorruta llega a otra en pendiente, la punta de su borde ya no
             asoma sobre el verde de la otra (San Antonio, la de Maturín sobre el Paseo Bolívar) */
          claseHasta(out, 0); const cb = rgb(BORDE_CICLO); hilosBorde(cq, DY_BORDE_CICLO, (a, b, c) => triArriba(out, a, b, c, cb));
          claseHasta(out, 4); cinta(out, cq.pts, cq.anchos, CICLORRUTA, 0.125, 0, cq.guias, cq.salta); claseHasta(out, 0); if (!t.nivel) t._pv = pv;
          for (let i = 1; i < t.puntos.length; i++) { const A = t.puntos[i - 1], Bv = t.puntos[i], rv = t.ancho_m / 2 + 0.6; this._agregar(this.rejVia, { a: A, b: Bv, r: rv, rs: t.ancho_m / 2 + 0.25, ha: t.nivel ? null : p3[i - 1][1] + 0.125, hb: p3[i][1] + 0.125 }, Math.min(A[0], Bv[0]) - rv, Math.min(A[1], Bv[1]) - rv, Math.max(A[0], Bv[0]) + rv, Math.max(A[1], Bv[1]) + rv); }
          if (td) this._pisable(td, t.ancho_m / 2 + 0.6, t.ancho_m / 2 + 0.25, 0.125);
          for (const r of cq.rayas) this._discontinua(lineas, r, LINEA_CICLO, 0.13);
          for (let i = 1; i < t.puntos.length; i++) this._agregar(this.rejCiclo, { tramo: t, i, a: t.puntos[i - 1], b: t.puntos[i] }, Math.min(t.puntos[i - 1][0], t.puntos[i][0]) - 8, Math.min(t.puntos[i - 1][1], t.puntos[i][1]) - 8, Math.max(t.puntos[i - 1][0], t.puntos[i][0]) + 8, Math.max(t.puntos[i - 1][1], t.puntos[i][1]) + 8);
        }
      }
      /* los cruces (12‑dic): las calzadas enteras ya llegan justo a cada esquina (donde se cortan los bordillos de dos vías vecinas);
         falta la cuña de afuera donde dos vías se abren a más de 180° y las esquinas del andén entre las franjas de dos vías vecinas
         (_piezasCruce). Antes era un disco de asfalto que se comía las esquinas del andén, y el andén de cada vía, una cinta plana de
         todo su ancho que en las laderas asomaba por encima del asfalto de la otra. Luego las cebras y la línea de pare */
      /* (16‑dic) las cebras donde una ciclorruta cruza una calle, en su mismo paso (_quitarCiclo); una por paso */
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
      /* las vías y sus líneas (cebras, carriles) van en una sola malla: el mismo material y una llamada de dibujo menos por
         sector; las líneas quedan después en el búfer, así se dibujan encima como antes */
      claseHasta(out, 3);
      for (const k of Object.keys(out)) if (Array.isArray(lineas[k])) for (let i = 0; i < lineas[k].length; i++) out[k].push(lineas[k][i]);
      claseHasta(out, 0);
      if (out.pos.length) { const m = new THREE.Mesh(geometriaDe(out), this.mat.via); m.name = 'vias'; m.receiveShadow = true; g.add(m); }
      this._puentes(g, decks, s, R);
    }
    if (performance.now() - tPaso > 6) { this._sectorConstruyendo = null; yield; tPaso = performance.now(); this._sectorConstruyendo = id; }
    /* (9‑dic) la placa de cada cancha (canchas.py: cada una en su terraza) se pisa a su nivel, como el piso de una pieza: desde arriba
       o subiendo hasta SUBE_PIEZA m; su muro de contención es una pared para quien va por debajo. Su margen (libre) aparta el decorado */
    const pieza = (id, huella, libre, piso, abajo) => { const caja = [Math.min(...libre.map(q => q[0])), Math.min(...libre.map(q => q[1])), Math.max(...libre.map(q => q[0])), Math.max(...libre.map(q => q[1]))]; this._agregar(this.rejPiezas, { id, huella, libre, caja, piso, abajo }, caja[0], caja[1], caja[2], caja[3]); };
    for (const k of canchasDe(s)) {
      const h = k.h;
      if (h.tipo === 'uva') {   /* (9‑dic) el techo del tanque de la UVA, que es un mirador, y los escalones de su escalera */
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
    /* 4. los edificios (y sus fantasmas para cuando tapan al jugador) */
    {
      /* la arquitectura por bandas (comun/modelos/arquitectura.js): cimiento y zócalo hasta el terreno, planta baja sin
         ventanas, cornisa, pisos con ventanas, pretil o tejado; todo en una malla por sector */
      const B = { pos: [], nor: [], col: [], uv: [], liso: [] }, D = { pos: [], nor: [], col: [], uv: [], liso: [] };
      /* rendimiento (5‑dic): en los sectores grandes (Orbe II, 500 m) el detalle de fachadas va en cuatro cuadrantes, cada uno con
         su distancia, para no dibujarlo hasta 500 m lejos; en el valle (250 m) va entero, como antes */
      const nT = (s.tamano_m || this.idx.tamano) > 300 ? 2 : 1, Ds = nT > 1 ? Array.from({ length: nT * nT }, () => ({ pos: [], nor: [], col: [], uv: [], liso: [] })) : [D];
      const cuadrante = (x, zs) => { const T = s.tamano_m || this.idx.tamano; return Math.min(nT - 1, Math.max(0, Math.floor((x - s.origen[0]) / T * nT))) + nT * Math.min(nT - 1, Math.max(0, Math.floor((zs - s.origen[1]) / T * nT))); };
      const especiales = [];
      const T0 = s.tamano_m || this.idx.tamano, SX0 = s.origen[0], SZ0 = s.origen[1], bajoViaducto = this._bajoViaducto(s);
      /* las medianeras (5‑dic): los lados pegados a un vecino del mismo sector, que no se dibujan hasta su altura */
      const ciegas = this._medianeras(s, o => !bajoViaducto(o) && !this.despejes?.has(o.id) && !this._esEspecial(o));
      for (const o of s.objetos) {
        if (performance.now() - tPaso > 6) { this._sectorConstruyendo = null; yield; tPaso = performance.now(); this._sectorConstruyendo = id; }
        if (bajoViaducto(o) || this.despejes?.has(o.id)) continue;   /* los despejes de los cables: lo que ocupaba una estación o su llegada */
        if (this.denso && this.tipologias && !o.hito && o._fachada === undefined) this._aplicarTipologia(o);
        const caja = [Math.min(...o.huella.map(p => p[0])), Math.min(...o.huella.map(p => p[1])), Math.max(...o.huella.map(p => p[0])), Math.max(...o.huella.map(p => p[1]))];
        /* (9‑dic) la cubierta (la placa cubierta, la bomba de gasolina) es abierta: se entra por debajo; se pisa su placa (abajo) y su techo */
        const reg = { huella: o.huella, base: o.base_m, alto: o.altura_m, techo: techoPisable(o), caja, id: o.id, sector: id, obj: o, abierto: o.destino === 'cubierta' };
        this._agregar(this.rejObs, reg, caja[0], caja[1], caja[2], caja[3]);
        if (this._esEspecial(o)) { especiales.push(o); continue; }
        /* en la ciudad densa del valle (F3, hasta 1000 edificios por sector) los detalles (vanos, toldos, avisos, tanques) van
           solo en los edificios de 400 m² o más; los demás quedan con su volumen por bandas, que es lo que se ve de lejos */
        const ligero = this.denso && Math.abs(areaHuella(o.huella)) < 400, { soloLocales, conD } = detalleDe(o, ligero);   /* (9‑dic) con locales o tienda: su planta baja */
        /* de lejos (sin el detalle), el volumen va en dos bandas por lado; al acercarse, _obraDetalle lo arma completo */
        const Dq = !conD || !conDecorado ? NADA : Ds[cuadrante((caja[0] + caja[2]) / 2, (caja[1] + caja[3]) / 2)], b0 = B.pos.length / 3, d0 = Dq === NADA ? 0 : Dq.pos.length / 3;
        armarEdificio(B, o, { ...this._opcionesEdificio(o), ciegas: ciegas.get(o.id), lejano: !conDecorado, soloLocales }, Dq);
        marcarDueño(B, o.id, desde(o._libreB, b0)); marcarDueño(Dq, o.id, desde(o._libreD, d0));
        /* (9‑dic) lo que la arquitectura midió: el techo que se pisa (la cubierta, el tanque, la bodega de lámina) y la placa de la cubierta */
        if (Number.isFinite(o._techoPisable)) reg.techo = o._techoPisable;
        if (Number.isFinite(o._piso) && o._rect) {
          const { c, u, L, W } = o._rect, rect = m => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b2]) => [c[0] + u[0] * a * (L / 2 + m) - u[1] * b2 * (W / 2 + m), c[1] + u[1] * a * (L / 2 + m) + u[0] * b2 * (W / 2 + m)]);
          let abajo = o._piso; for (const [x, z] of rect(0)) abajo = Math.min(abajo, this._alturaEn(s, x, z));
          pieza(o.id + ':placa', rect(0), rect(0.5), o._piso, abajo);
        }
      }
      /* lo que sigue en B (los modelos de los hitos del valle, el viaducto y los cables) se copia tal cual si el sector se vuelve a armar de cerca */
      g.userData.inicioExtras = B.pos.length / 3; g.userData.lejano = !conDecorado;
      if (performance.now() - tPaso > 6) { this._sectorConstruyendo = null; yield; tPaso = performance.now(); this._sectorConstruyendo = id; }
      /* los hitos con su propio modelo */
      const geoms = [];
      /* en el valle (F3), los modelos van dentro de la malla de los edificios, como caras lisas (sin la textura de ventanas)
         y con su brillo de noche en aLiso.y: ninguna llamada de dibujo de más (el Centro tiene 45 de presupuesto), y el
         fantasma y la sombra de los edificios les sirven también. En Orbe siguen en su malla, con el material de Run Scooter */
      /* (6‑dic) el volumen es de una cara y los modelos se hicieron para dos (materialPlano). Lo cerrado (una caja, un cilindro con
         tapas: el 96 % de sus triángulos) nunca muestra la espalda por fuera; lo abierto (un aviso, un techo de una lámina) va
         también al revés, con la normal volteada, como hacía Three.js con la cara de atrás. Desde ningún lado se dibujan los dos a
         la vez. `ab` dice qué triángulos están abiertos (abiertosDe); sin él, todos llevan su cara de atrás */
      const anexarLiso = (A, g, ab = null) => {
        const P = g.attributes.position.array, N = g.attributes.normal.array, C = g.attributes.color.array, E = g.attributes.emisivo ? g.attributes.emisivo.array : null;
        const poner = (i, s) => { A.pos.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); A.nor.push(s * N[i * 3], s * N[i * 3 + 1], s * N[i * 3 + 2]); A.col.push(C[i * 3], C[i * 3 + 1], C[i * 3 + 2]); A.uv.push(0, 0); A.liso.push(1, E ? Math.min(1, E[i]) : 0); };
        if (ab && ab.length !== Math.floor(P.length / 9)) ab = null;   // otro modelo con la misma clave: todos con su cara de atrás
        for (let i = 0, t = 0, n = P.length / 3; i + 2 < n; i += 3, t++) { poner(i, 1); poner(i + 1, 1); poner(i + 2, 1); if (!ab || ab[t]) { poner(i, -1); poner(i + 2, -1); poner(i + 1, -1); } }
      };
      /* qué triángulos de un modelo están abiertos: el que comparte sus tres lados, al revés, con otros es de un sólido cerrado. Se
         mira en el modelo antes de girarlo, con los mismos bits de cada vértice (dos esquinas iguales salen de la misma cuenta en
         malla.js; si no coinciden, el triángulo cuenta como abierto y lleva su cara de atrás, que es lo seguro). Se guarda por
         modelo y medidas: las 133 estaciones de Las Bicis tienen dos */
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
      /* un modelo del #49 en su sitio: el frente F (hacia dónde mira la entrada) define el giro; si el modelo queda más bajo
         que el edificio real (la Torre de la Aguja mide 150 m en los datos y el modelo 125), se estira a lo alto */
      const ponerModelo = (clave, c, F, ex, ez, base, alto = 0, dueño = null) => {
        const geo = HITOS[clave](ex, ez).geometria({ paleta: zonaDe(c[0], c[1]).escenario }), H = geo.boundingBox ? geo.boundingBox.max.y : 0;
        const sy = alto && H > 0 && alto > H * 1.15 ? alto / H : 1;
        const mat = new THREE.Matrix4().makeRotationY(Math.atan2(-F[0], F[1])).scale(new THREE.Vector3(1, sy, 1)).setPosition(c[0], base, Zs(c[1]));
        const t = transformada(geo, mat);
        if (this.denso) { const b0 = B.pos.length / 3; anexarLiso(B, t, abiertosDe(clave + '|' + ex + '|' + ez, geo)); marcarDueño(B, dueño, b0); } else geoms.push(t);
        g.userData.hitos = (g.userData.hitos || 0) + 1;   // cuántos modelos propios tiene el sector (para las pruebas)
        return H * sy;
      };
      for (const o of especiales) {
        const pv = this.piezasValle?.objetos[o.id];
        if (pv && HITOS[pv.modelo]) { ponerModelo(pv.modelo, pv.centro, pv.frente, pv.ancho, pv.fondo, o.base_m, pv.fijo ? 0 : o.altura_m, o.id); continue; }
        const hp = o.huella, cx = hp.reduce((s2, p) => s2 + p[0], 0) / hp.length, cz = hp.reduce((s2, p) => s2 + p[1], 0) / hp.length;
        /* el frente del hito (hacia dónde mira su entrada) define el giro; ancho y fondo salen de la huella */
        const F = { sur: [0, -1], norte: [0, 1], este: [1, 0], oeste: [-1, 0] }[o.frente || 'sur'], P = [F[1], -F[0]];
        const proy = v => hp.map(p => p[0] * v[0] + p[1] * v[1]), ex = Math.max(...proy(P)) - Math.min(...proy(P)), ez = Math.max(...proy(F)) - Math.min(...proy(F));
        const clave = o.id.startsWith('molino') ? 'molino' : o.id.startsWith('hangar') ? 'hangar' : o.id;
        const modelo = clave === 'molino' ? HITOS.molino(o.altura_m) : HITOS[clave](ex, ez);
        const mat = new THREE.Matrix4().makeRotationY(Math.atan2(-F[0], F[1])).setPosition(cx, o.base_m, Zs(cz));
        geoms.push(transformada(modelo.geometria({ paleta: zonaDe(cx, cz).escenario }), mat));
        if (clave === 'molino') { const a = new THREE.Mesh(HITOS.aspas().geometria(), this.mat.plano); a.position.set(cx, o.base_m + o.altura_m + 0.6, Zs(cz) + 1.4); a.userData.gira = true; g.add(a); this.aspas.push(a); }
      }
      /* las piezas sueltas del sector: las esculturas de la Plaza Botero y las estaciones de Las Bicis y del Metro (sin
         choque: la plaza es plana, la estación de Las Bicis es un techo abierto y la del Metro va elevada sobre pilas) */
      for (const p of this.piezasValle ? this.piezasValle.piezas : []) if (p.sector === id && HITOS[p.modelo]) {
        /* las estaciones elevadas, sobre el viaducto (_asiento) */
        const { c, F } = this._asiento(p);
        /* (6‑dic) la base que trae la pieza (base_m): la tubería la toma del punto más bajo de su huella (los miradores en la ladera) o,
           desde el 7‑dic, de lo más alto, con su zócalo (el estadio, los campus y los skateparks de la fidelidad) */
        const base = Number.isFinite(p.base_m) ? p.base_m : this.altura(c[0], c[1]);
        const Hm = ponerModelo(p.modelo, c, F, p.ancho, p.fondo, base, 0, p.id);
        /* (8‑dic, pedido del autor) la pieza que tapa al jugador se oculta entera, como un edificio (la estación elevada del Metro en el
           Parque Berrío lo tapaba y abría el círculo de antes): su huella y su alto, con el zócalo */
        /* la que se pisa (la cancha, la terraza), solo su zócalo, bajo el piso: parada en ella, no se oculta */
        const yTapa = PISO_PIEZA[p.modelo] !== undefined ? base + PISO_PIEZA[p.modelo] - 0.6 : base + Hm, yPie = base - (p.zocalo_m || 0);
        if (this.denso && Hm > 0 && yTapa > yPie + 0.3 && !PIEZA_ABIERTA.has(p.modelo)) { const l = Math.hypot(F[0], F[1]) || 1, f = [F[0] / l, F[1] / l], e = [f[1], -f[0]];
          this._tapaDe(p.id, [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => [c[0] + e[0] * u * p.ancho / 2 + f[0] * v * p.fondo / 2, c[1] + e[1] * u * p.ancho / 2 + f[1] * v * p.fondo / 2]), yPie, yTapa); }
        /* (7‑dic) el zócalo: el estadio, los campus y los skateparks de la fidelidad se apoyan en lo más alto de su huella (el estadio
           es bajo y la ladera lo tapaba) y por el lado bajo los sostiene una base de piedra, que baja zocalo_m metros bajo la pieza */
        if (p.zocalo_m > 0) {
          const zm = new Malla(); zm.caja(0, -p.zocalo_m / 2, 0, p.ancho, p.zocalo_m, p.fondo, '#a8a294');
          const geo = zm.geometria(), t = transformada(geo, new THREE.Matrix4().makeRotationY(Math.atan2(-F[0], F[1])).setPosition(c[0], base, Zs(c[1])));
          if (this.denso) { const z0 = B.pos.length / 3; anexarLiso(B, t, abiertosDe('zocalo|' + p.ancho + '|' + p.fondo + '|' + p.zocalo_m, geo)); marcarDueño(B, p.id, z0); } else geoms.push(t);
        }
        /* el avión (ruta 2a) es sólido: su fuselaje choca y se pisa (se aterriza encima con el jetpack) */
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
    /* 5. lo genérico con semilla: árboles, postes, bancas, semáforos y la vegetación de cada barrio */
    if (conDecorado) {
      yield* this._bordesPorPartes(s, g);   // (14‑dic, A8) por partes; si la obra se suelta, _abortarObra borra todo lo del sector
      if (performance.now() - tPaso > 6) { this._sectorConstruyendo = null; yield; tPaso = performance.now(); this._sectorConstruyendo = id; }
      const d = yield* this._decoradoPorPartes(s); if (d) { g.add(d); g.userData.decoradoMalla = d; } g.userData.decorado = true;
    }
    g.decorado = conDecorado;
    /* los fantasmas (lo que tapa al jugador, a 0,28) solo hacen falta cerca: el corte está entre la cámara y el jugador */
    g.userData.fantasmas = g.children.filter(c => c.material === this.mat.fantasma || c.material === this.mat.planoFantasma);
    g.userData.proyectan = []; g.traverse(o => { if (o.isMesh && o.castShadow) g.userData.proyectan.push(o); }); g.userData.sombra = true;
    /* lo que ocupa el sector de verdad, en [x0, z0, x1, z1] del valle (la z al revés que en Three.js): con lo que sobresale */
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
  /* los tramos de cada nodo: un índice que se arma cuando llegan los datos de un sector y se suelta con ellos (3‑dic). Antes cada
     consulta recorría todos los tramos cargados (decenas de miles en el valle), una vez por cada nodo de cada sector que se armaba */
  _indexar(s, agregar) {
    this._revNodos = (this._revNodos || 0) + 1;
    if (!agregar && this._cruces) for (const n of s.nodos) this._cruces.delete(n.id);   // los cruces del sector que se suelta (12‑dic)
    for (const t of s.tramos) for (const id of t.desde === t.hasta ? [t.desde] : [t.desde, t.hasta]) {
      const P = this.porNodo || (this.porNodo = new Map()), l = P.get(id);
      if (agregar) { if (l) l.push(t); else P.set(id, [t]); }
      else if (l) { const i = l.indexOf(t); if (i >= 0) l.splice(i, 1); if (!l.length) P.delete(id); }
    }
  }
  _tramosDeNodo(id) { return this.porNodo?.get(id) || SIN_TRAMOS; }
  /* (14‑dic, el autor: «mucho cuidado con las ciclovías que se cortan en su dibujado») el ancho de una ciclorruta en uno de sus
     nodos: si ahí sigue derecho en otra ciclorruta (la más opuesta, a menos de 35°), el promedio de las dos; si no, el suyo. En San
     Antonio el Paseo Bolívar son tres tramos seguidos de 2,54, 3,1 y 2,56 m: cada cambio dejaba un escalón en el borde blanco, y
     solo el del medio llevaba la línea del centro */
  _anchoEnNodo(t, id) { const u = this._parCiclo(t, id); return u ? (t.ancho_m + u.ancho_m) / 2 : t.ancho_m; }
  /* la ciclorruta en que t sigue derecho en su nodo id (la más opuesta, a menos de 35°), o null */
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
  /* el primer trecho de un tramo desde su nodo id ([x, zs] unitario): el mismo que el de su cinta, que lo parte sin torcerlo */
  _primerTrecho(u, id) {
    const P = u.puntos, ini = id === u.desde, a = ini ? P[0] : P[P.length - 1];
    for (let k = 1; k < P.length; k++) { const b = ini ? P[k] : P[P.length - 1 - k], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); if (l > 0.05) return [dx / l, dz / l]; }
    return null;
  }
  /* hacia dónde sale un tramo de su nodo id ([x, zs] unitario), medido a 3 m o en su otra punta si es más corto */
  _saleCiclo(u, id) {
    const P = u.puntos, ini = id === u.desde, a = ini ? P[0] : P[P.length - 1];
    for (let k = 1; k < P.length; k++) {
      const b = ini ? P[k] : P[P.length - 1 - k], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz);
      if (l >= 3 || k === P.length - 1) return l > 1e-6 ? [dx / l, dz / l] : null;
    }
    return null;
  }
  /* (14‑dic) dónde se abre el borde blanco de una ciclorruta en uno de sus nodos, como en la calle: a cada lado (izq, el de la normal
     de bordesCinta; der, el otro), los pedazos [d0, d1], en metros desde el nodo, en que ese hilo queda bajo el verde de otra
     ciclorruta del nodo (la que sigue derecho no cuenta: con ella el borde sigue). Se mide sobre el hilo cada 25 cm hasta 16 m. Antes
     el borde de la que sigue derecho atravesaba la boca del cruce como una raya blanca, y el de la que llega asomaba dentro de la otra */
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
  /* si el punto [x, zs] cae bajo el verde de la ciclorruta u, que sale del nodo id (sin pasarse de su punta en ese nodo) */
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
  /* cómo se dibuja una ciclorruta: su polilínea (pv) con puntos de más donde cambia algo, el ancho de cada punto (del de su nodo,
     _anchoEnNodo, al suyo en TRANSICION_CICLO m; si es más corta que dos transiciones, de una punta a la otra), la distancia de cada
     punto (sv), qué pedazos del borde se abren en los cruces (omite, de _bocasCiclo) y los pedazos donde pasa de 3 m, que llevan la
     línea del centro (antes, todo el tramo o nada) */
  /* (16‑dic; el autor, 14‑dic: «todavía hay muchas que se montan unas sobre otras, también en Orbe; donde hay cruces de vías
     específicos, se usan esos cruces») lo que no se pinta de una ciclorruta, en metros desde su nodo «desde»:
     - donde atraviesa la calzada de una calle a nivel (a más de 30° de ella): la cinta verde para en el bordillo y se cruza por la
       cebra. Junto a un cruce de tres o más calles, por las cebras del cruce; en otra parte, por una cebra en su mismo paso
       (cebras: { u, i, tc, x, z, w }, que se pintan con _cebraCiclo), y no al lado, como antes;
     - donde va encima de otra ciclorruta paralela del mismo sector 8 m o más: se pinta solo la más ancha (o, si miden lo mismo,
       la de id menor).
     La física, el GPS, el sin fin y la gente siguen el trazo entero. Se rehace cuando llegan o se sueltan tramos (_revNodos) */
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
        /* un cruce de verdad atraviesa la calzada (entra por un lado y sale por el otro) o llega a su nodo en ella; una ciclorruta que
           va por dentro de la calzada, a lo largo de la calle, no se corta en sus curvas */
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
  /* (16‑dic) ¿el punto cae en un cruce de tres o más calles (su caja y sus cebras)? Ahí la ciclorruta se cruza por las del cruce */
  _cruceConCebras(x, z, s) {
    for (const n of s.nodos || []) {
      const dx = n.posicion[0] - x, dz = n.posicion[1] - z, d2 = dx * dx + dz * dz; if (d2 > 900) continue;
      const vs = this._tramosDeNodo(n.id).filter(u => u.red === 'vial' && !AEROPUERTO[u.tipo] && u.desde !== u.hasta);
      if (vs.length < 3) continue;
      const R = Math.max(...vs.map(u => u.calzada_m ?? u.ancho_m)) / 2 + 4; if (d2 < R * R) return true;
    }
    return false;
  }
  /* (16‑dic) la cebra donde una ciclorruta cruza una calle, centrada en su paso: las franjas de _cebras, a lo largo de la calle y
     tan largas como la ciclorruta es ancha (2,4 m o más), a la altura de la calle */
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

  /* dónde sube el andén alto de un tramo (8‑dic): { s0, s1, L } en metros desde su nodo «desde» (la rampa sube de s0 a s0 + 1,2 y baja
     de s1 − 1,2 a s1). Junto a un cruce de tres o más vías empieza en la cebra (_cebras: max(calzada)/2 + 2,4 m del nodo); junto a una
     vía sin andén alto, en el nodo; si no, ya va arriba. Se rehace cuando llegan o se sueltan tramos (_revNodos): el que faltaba de
     un sector vecino cambia el cruce */
  _cortesAnden(t) {
    const c = t._anden; if (c && c.rev === this._revNodos) return c;
    let L = 0; for (let i = 1; i < t.puntos.length; i++) L += Math.hypot(t.puntos[i][0] - t.puntos[i - 1][0], t.puntos[i][1] - t.puntos[i - 1][1]);
    /* (12‑dic) junto a un cruce, el andén sube después de la cebra de esa vía, que va en su punta recortada (_cruce): con cebra, a
       2,9 m de la punta; sin ella, a 0,5 m. Sin polígono de cruce, como antes */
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
  /* las marcas del aeropuerto (como las de verdad, en blanco en la pista y en amarillo en el rodaje y la plataforma): en la pista,
     los bordes, el eje discontinuo de 30 m con huecos de 20 m, las balizas de borde/umbral y, en cada cabecera (el extremo que
     no sigue en otro tramo), las 12 franjas del umbral, el número de pista (18/36 en Rionegro, 02/20 en el Olaya Herrera) y
     las dos barras de la zona de toma de contacto a 400 m */
  _marcasAeropuerto(out, t, p3, s = null) {
    const L = p3.slice(1).reduce((a, q, i) => a + Math.hypot(q[0] - p3[i][0], q[2] - p3[i][2]), 0);
    if (t.tipo !== 'pista') { if (L > 1) cinta(out, p3, t.tipo === 'rodaje' ? 0.3 : 0.25, '#f2c230', 0.12); return; }
    for (const sx of [-1, 1]) cinta(out, p3, 0.9, '#f2f0ea', 0.12, sx * (t.calzada_m / 2 - 1.2));
    /* balizas de borde de pista cada 60 m (blanco en pista principal, ámbar en los 300 m finales) */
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
    /* el eje discontinuo arranca después del umbral y del número de pista (nunca atraviesa los dígitos) */
    const eje = recorte(p3, cab0 ? margenEje : 0, cab1 ? Math.max(0, L - margenEje) : L);
    if (eje.length > 1) this._discontinua(out, eje, '#f2f0ea', 0.12, 30, 20, 0.9);
    const par = /(\d{2})\/(\d{2})/.exec(t.nombre || '');
    for (const [q, es] of [[p3, cab0], [inv, cab1]]) {
      if (!es) continue;
      /* luces verdes de umbral */
      if (L > 10) for (const sx of [-1, 1]) cinta(out, [enS(q, 1.5), enS(q, 3.2)], 2.2, '#4ade80', 0.138, sx * (t.calzada_m / 2 - 3.5));
      /* franjas del umbral (30 m estándar, o 12 m compactas si el sector de cabecera es corto como la cabecera 18) */
      const uIni = compacto ? 4 : 6, uFin = compacto ? 16 : 36;
      if (L > (compacto ? 28 : 40)) for (let k = 0; k < 6; k++) for (const sx of [-1, 1]) cinta(out, densa([enS(q, uIni), enS(q, uFin)], 10), 1.8, '#f2f0ea', 0.128, sx * (3.2 + k * 3.3));
      /* número de pista (2 dígitos según rumbo real: 18/36 en Rionegro, 02/20 en Olaya Herrera) */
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
  /* (12‑dic) las cebras de un cruce: en cada vía que llega, de través y justo después de su punta recortada (_cruce), así quedan en
     la calle de cada una y no se montan en la de al lado (en la Calle 77, en diagonal, se cruzaban). Siguen la cinta de la vía (su
     altura y su rumbo). Con el semáforo, la línea de pare va en la mitad por donde llegan los carros (por la derecha: a la izquierda
     del rumbo con que la vía sale del nodo); antes iba en la otra mitad. Donde la vía sigue derecho (una ciclorruta que la cruza), una
     sola cebra al lado del nodo */
  _cebras(out, n, cr, s, cebrasCiclo = null) {
    const viales = cr ? cr.brazos.map(b => b.t) : this._tramosDeNodo(n.id).filter(t => t.red === 'vial' && !AEROPUERTO[t.tipo] && t.desde !== t.hasta);
    const dos = viales.length < 3, sinPoligono = !cr && !dos ? Math.max(...viales.map(t => t.calzada_m ?? t.ancho_m)) / 2 + 1.2 : 0;
    /* (16‑dic) con dos vías y la cebra de la ciclorruta ya pintada en su paso (_cebraCiclo), no va otra al lado; con semáforo, la
       línea de pare queda justo antes de esa cebra */
    const enPaso = dos && cebrasCiclo ? cebrasCiclo.find(h => Math.hypot(h.x - n.posicion[0], h.z - n.posicion[1]) < 4) : null;
    if (enPaso) {
      if (n.cruce !== 'semaforo' || !viales.length) return;
      const t = viales[0], p = this._perfilFuera(t, n.id, s); if (!p) return;
      const wc = Math.max(2.4, ...this._tramosDeNodo(n.id).filter(u => u.red === 'ciclovia').map(u => u.ancho_m || 0)), h = Math.max(1.2, wc / 2 + 0.2), c = t.calzada_m ?? t.ancho_m;
      if (largo(p) >= h + 1) cinta(out, recorte(p, h + 0.3, h + 0.7), c / 2, '#f4f1e6', 0.12, c / 4);
      return;
    }
    viales.forEach((t, i) => {
      /* con dos vías (una ciclorruta que cruza la calle), una sola cebra, al lado; en un cruce, donde cabe sin montarse en la de al lado */
      if (dos ? i > 0 : cr && !cr.limpio[i]) return;
      const p = this._perfilFuera(t, n.id, s); if (!p) return;
      const d = dos ? (cr ? cr.d[i] : 0) + 2.2 : cr ? cr.d[i] : sinPoligono, L = largo(p), c = t.calzada_m ?? t.ancho_m; if (L < d + 3.4) return;
      const tira = recorte(p, d + 0.3, d + 2.7);
      for (let k = -3; k <= 3; k++) cinta(out, tira, c / 14, '#f4f1e6', 0.12, k * c / 7);
      if (n.cruce === 'semaforo') cinta(out, recorte(p, d + 2.95, d + 3.35), c / 2, '#f4f1e6', 0.12, c / 4);
    });
  }
  /* (12‑dic) el cruce de un nodo con dos o más vías de carros (recortesCruce, calzadas.js): lo que se recorta cada una y las esquinas,
     o null donde siguen derecho. Con dos vías que doblan, sin margen: el polígono solo llena la cuña de afuera y la de adentro. Se
     guarda por nodo y se rehace cuando llegan o se sueltan tramos (_revNodos), como los cortes del andén: el tramo que faltaba de un
     sector vecino cambia el cruce */
  _cruce(id) {
    const C = this._cruces || (this._cruces = new Map()), c = C.get(id); if (c && c.rev === this._revNodos) return c.v;
    let v = null; const n = this.nodos.get(id);
    if (n) {
      const vs = this._tramosDeNodo(id).filter(t => t.red === 'vial' && !AEROPUERTO[t.tipo] && t.desde !== t.hasta && t.puntos.length > 1);
      if (vs.length >= 2 && !(vs.length === 2 && vs.some(t => t.nivel))) {
        /* cada vía se puede recortar casi entera si en su otra punta no hay cruce (la vía sigue en otro tramo, como en el borde de un
           sector), y la mitad si lo hay */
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
  /* la cinta con que se dibuja el tramo t (sobre el relieve o tendida), mirando hacia afuera de su nodo id */
  _perfilFuera(t, id, s) {
    const n0 = this.nodos.get(t.desde); if (!n0) return null;
    const p3 = alturasTramo(t, n0.altura_m), td = t.nivel >= 1 ? this._tendida(t, p3, s) : this._aNivel(t, p3, s), pv = td ? td.q : p3;
    return t.hasta === id && t.desde !== id ? [...pv].reverse() : pv;
  }
  /* las piezas del cruce en 3D ([x, y, z] del mapa): las cuñas de asfalto y las esquinas del andén (piezasCruce, calzadas.js). Cada
     punto va sobre la cinta con que se dibuja su vía, con el rumbo de ese pedazo; la esquina, a la altura media de sus dos bordillos */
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
  /* los puentes (3‑dic, pedido del autor: «las calles se dibujan mal, cruzándose con otras cosas»): el tablero sigue el trazado
     del tramo y solo se arma donde la vía va de verdad en alto (más de 1,2 m sobre el relieve), con barandas que se cortan donde
     entra otra calzada y pilas hasta el suelo cada 24 m, nunca en medio de la calle de abajo. Antes era una caja recta del primer
     al último punto, con barandas desde el mismo cruce y pilas de 14 m, aunque el «puente» fuera a ras del suelo (367 de los 512
     del valle) o una rampa curva de un intercambio vial. El del Río Mundo (Orbe) sigue atirantado, con su pilón en A */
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
        /* un punto más a cada lado: el tablero entra en el estribo, donde la vía ya toca el suelo */
        this._tramoPuente(mm, q.slice(Math.max(0, i - 1), Math.min(q.length, j + 2)), t, R, fuera, suelo);
        i = j;
      }
    }
    if (mm.v.length) geoms.push(mm.geometria());
    /* el arco y los tirantes que tapan al jugador quedan a 0,28 de opacidad, como los edificios (G‑0 § 3.2) */
    const geo = unir(geoms); if (geo) { const m = new THREE.Mesh(geo, this.mat.plano); m.name = 'puentes'; m.castShadow = true; g.add(m); const f = new THREE.Mesh(geo, this.mat.planoFantasma); f.name = 'puentes-fantasma'; f.userData.compartida = true; f.renderOrder = 2; g.add(f); }
  }
  /* un pedazo en alto de un puente: el tablero con su canto bajo la cinta de la vía, las barandas a los dos lados y las pilas */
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
  /* el puente atirantado del Río Mundo en Orbe: recto, como siempre, con su pilón en A y sus tirantes */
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
  /* la altura del relieve, también cerca del borde de un sector cuyo vecino todavía no llegó (se toma la orilla del propio) */
  _suelo(s, x, z) {
    const id = this.idSector(x, z); if (id && this.datos.has(id)) return this.altura(x, z);
    const r = s.relieve, i = Math.max(0, Math.min(r.nx - 1, Math.round((x - s.origen[0]) / 10))), j = Math.max(0, Math.min(r.nz - 1, Math.round((z - s.origen[1]) / 10)));
    return r.alturas_m[j * r.nx + i];
  }
  /* un puente (nivel ≥ 1) que en los datos va por debajo del relieve, tendido sobre el suelo (3‑dic). En el valle, 10,9 de los
     30,5 km de puentes tienen partes más de 0,3 m bajo el relieve: el SRTM mide también los árboles y los techos, así que una
     quebrada o el río salen más altos que el tablero. La cinta quedaba enterrada y sus rayas se asomaban sobre el pasto donde el
     terreno bajaba (la Calle 4 Sur). Cada 5 m se mira el relieve en el eje y en los dos bordes de la calzada, y la cinta va por
     encima del más alto; donde el puente va en alto, sigue su rasante. Devuelve la polilínea densa y cuáles puntos subieron, o
     null si no se hunde en ninguna parte. El tablero, las barandas y las pilas siguen la rasante de los datos (_puentes) */
  _tendida(t, p3, s) {
    const q = densa(p3, 5), w = (t.calzada_m ?? t.ancho_m) / 2, sube = []; let alguno = false;
    for (let i = 0; i < q.length; i++) {
      const a = q[Math.max(0, i - 1)], b = q[Math.min(q.length - 1, i + 1)], dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, nx = -dz / l * w, nz = dx / l * w, p = q[i];
      const h = Math.max(this._suelo(s, p[0], p[2]), this._suelo(s, p[0] + nx, p[2] + nz), this._suelo(s, p[0] - nx, p[2] - nz)) + 0.06;
      sube.push(h > p[1]); if (h > p[1]) { q[i] = [p[0], h, p[2]]; alguno = true; }
    }
    return alguno ? { q, sube } : null;
  }
  /* (9‑dic, noche; el autor: «las ciclorrutas están cortadas») la cinta de una vía o una ciclovía a nivel (nivel 0: nunca un túnel,
     un deprimido ni un puente), sobre el relieve. Las cintas van rectas entre sus puntos y el relieve, con un vértice cada 10 m, sube
     entre ellos: en el valle tapaba el 28 % del largo de las ciclovías y el 17 % del de las vías (en el eje o en un borde), y se veían
     cortadas en serrucho. Cada 4 m (y en cada arista de la malla) se mira el relieve en el eje, a media cinta y en los dos bordes de
     lo que se dibuja (el andén, el borde crema de la ciclovía), y la cinta sube lo que haga falta para ir 3 cm por encima del más
     alto, con tres reglas (10‑dic: sin ellas, el túnel de la Conexión Aburrá‑Oriente subía 51 m, una carretera de Orbe 29 m, y en
     los cruces quedaban escalones de más de 0,7 m que el jugador no sube, y el piloto de la racha se atascaba):
     - nunca más de ALZA_MAX: donde el relieve pasa por encima más que eso, la vía va en un corte (sus muros los pone _bordes);
     - lo que sube entra y sale en rampa, de RAMPA_ALZA por metro como mucho;
     - cada punta llega a la altura de su cruce (_alzaNodo), la misma para todas las cintas que se encuentran ahí.
     Devuelve { q, sube } o null si no sube en ninguna parte. Se guarda en el tramo, salvo si alguna muestra cayó en un sector que
     todavía no ha llegado. (14‑dic) En la ciclorruta, el relieve queda al menos 1,5 cm bajo sus hilos de borde (DY_BORDE_CICLO), que
     es lo que deja herramientas/aplanar-valle.mjs (0,11 − 3 cm − 1 cm); con _soloRelieve (la comprobación de la herramienta) no sube
     sobre las calles */
  _aNivel(t, p3, s) {
    if (t._aNivel !== undefined) return t._aNivel;
    if (t.nivel) return (t._aNivel = null);
    const vial = t.red === 'vial', borde = vial ? t.ancho_m / 2 : t.ancho_m / 2 + 0.25, dyMin = vial ? 0.07 : DY_BORDE_CICLO + 0.015, ciclo = t.red === 'ciclovia';
    const q = enLaMalla(densa(p3, 4), s.relieve && s.tamano_m ? s.tamano_m / (s.relieve.nx - 1) : 10), n = q.length, L = new Array(n), S = [0];
    const V = ciclo && !this._soloRelieve ? new Array(n).fill(0) : null;   // lo que sube la ciclorruta para ir encima de una calle
    let falta = false;
    const alt = (x, z) => { const id = this.idSector(x, z); if (id && this.datos.has(id)) return this.altura(x, z); falta = true; return this._suelo(s, x, z); };
    for (let i = 1; i < n; i++) S.push(S[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][2] - q[i - 1][2]));
    for (let i = 0; i < n; i++) {
      /* de lado, con la dirección del tramo que llega, la del que sale y la de en medio: en una curva cerrada de ladera, el borde de la
         cinta de cada lado barre otra parte del relieve */
      const p = q[i]; let T = alt(p[0], p[2]);
      for (const [a, b] of [[q[Math.max(0, i - 1)], q[Math.min(n - 1, i + 1)]], [q[Math.max(0, i - 1)], p], [p, q[Math.min(n - 1, i + 1)]]]) {
        const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz); if (l < 1e-6) continue; const nx = -dz / l, nz = dx / l;
        for (const o of [-borde, borde, -borde / 2, borde / 2]) T = Math.max(T, alt(p[0] + nx * o, p[2] + nz * o));
      }
      /* (14‑dic; el autor: «mucho cuidado con las ciclovías que se cortan en su dibujado») la ciclorruta que pasa por la cinta de
         una calle va encima de ella, con su borde 1 cm sobre el asfalto. En Guayaquil la cinta de la Carrera 51, alzada 44 cm sobre la
         ladera, tapaba con su andén 32 m de la Ciclorruta Paseo Bolívar, que va por él (la sonda de rayos: 1 % de verde a la vista) */
      L[i] = Math.min(ALZA_MAX, Math.max(0, T - dyMin + 0.03 - p[1]));
      if (V) {
        /* (14‑dic, mañana) con su rumbo y su altura propia, para pasar por debajo del paso elevado que la cruza junto a un puente */
        const a = q[Math.max(0, i - 1)], b = q[Math.min(n - 1, i + 1)], ux = b[0] - a[0], uz = b[2] - a[2], lu = Math.hypot(ux, uz);
        const e = this._viaEncima(p[0], p[2], borde, () => { falta = true; }, p[1] + L[i], lu > 1e-6 ? [[ux / lu, uz / lu]] : null);
        if (e > -Infinity) V[i] = Math.max(0, Math.min(ALZA_VIA, e + 0.08 - dyMin + 0.03 - p[1]));
      }
    }
    /* en rampa: lo que sube se extiende a los lados, sin pasar de RAMPA_ALZA por metro */
    for (let i = 1; i < n; i++) L[i] = Math.max(L[i], L[i - 1] - RAMPA_ALZA * (S[i] - S[i - 1]));
    for (let i = n - 2; i >= 0; i--) L[i] = Math.max(L[i], L[i + 1] - RAMPA_ALZA * (S[i + 1] - S[i]));
    /* las puntas, a la altura de su cruce, y desde ahí en rampa (si el tramo es tan corto que no cabe, recto de una a la otra) */
    const na = this.nodos?.get(t.desde), nb = this.nodos?.get(t.hasta), St = S[n - 1];
    const A = na ? this._alzaNodo(s, na) : null, B = nb ? this._alzaNodo(s, nb) : null;
    if ((na && na._alza === undefined) || (nb && nb._alza === undefined)) falta = true;
    if (A !== null || B !== null) for (let i = 0; i < n; i++) {
      let lo = 0, hi = Infinity;
      if (A !== null) { lo = Math.max(lo, A - RAMPA_ALZA * S[i]); hi = Math.min(hi, A + RAMPA_ALZA * S[i]); }
      if (B !== null) { lo = Math.max(lo, B - RAMPA_ALZA * (St - S[i])); hi = Math.min(hi, B + RAMPA_ALZA * (St - S[i])); }
      L[i] = lo <= hi ? Math.min(hi, Math.max(lo, L[i])) : (A ?? B) + ((B ?? A) - (A ?? B)) * (St ? S[i] / St : 0);
    }
    /* (14‑dic, madrugada) encima de la calle: después de las puntas y en su propia rampa (RAMPA_VIA), para seguir la cinta de la calle donde
       la tapa; hacia las puntas baja a la altura de su cruce, con la misma rampa */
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
  /* (10‑dic) cuánto sube un cruce a nivel sobre la altura de sus datos: lo que pida el relieve en un disco de RADIO_CRUCE m (el centro
     y ocho rumbos, a medio radio y al radio), con el tope de las cintas. Es la misma para todas las cintas que llegan, que terminan a
     esa altura, y para el disco del cruce (_hNodo). Donde llega un túnel, un deprimido o un puente, no sube. Se guarda en el nodo,
     salvo si alguna muestra cayó en un sector que todavía no ha llegado */
  /* (14‑dic) la altura del eje de la cinta de la calle a nivel más alta que cubre [x, zs] con un margen «hw» a cada lado (el medio
     ancho de la ciclorruta con su borde), o −Infinity. Mira el sector del punto y los que caen a menos de 16 m; si alguno no ha
     llegado llama a falta(), para que quien pregunta no guarde la respuesta.
     (14‑dic, mañana) Con «base» (la altura propia de la ciclorruta) y «rumbos» (los de sus tramos, unitarios en [x, zs]): si hay un
     puente a menos de PUENTE_CERCA, no cuenta la calle que cruza todos los rumbos (más de 35°; las piezas de un cruce, siempre) más de
     PASO_BAJO por encima de base: es el paso elevado, y la ciclorruta va por debajo */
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
  /* las cintas de las calles a nivel de un sector, como se dibujan (_aNivel), en celdas de 20 m, para _viaEncima. Queda fija cuando
     la cinta de cada calle ya quedó guardada; si no, se rehace cuando llegan o se sueltan tramos (_revNodos): la cinta de una calle
     depende del relieve de sus vecinos */
  _vialesDe(d) {
    const c = d._viales; if (c && (c.fija || c.rev === this._revNodos)) return c.R;
    const R = new Map(), C = 20, M = 2.5;   // M: el medio ancho de la ciclorruta más ancha con su borde, de sobra
    let fija = true;
    for (const t of d.tramos) {
      if (t.red !== 'vial' || AEROPUERTO[t.tipo] || t.puntos.length < 2) continue;
      /* (14‑dic, mañana) los puentes, sin su altura: solo para saber si hay uno a menos de PUENTE_CERCA (_viaEncima) */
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
    /* las piezas de los cruces (las cuñas de asfalto y las esquinas del andén, _piezasCruce): en un cruce la ciclorruta va por encima */
    for (const n of d.nodos || []) {
      const cr = this._cruce(n.id); if (!cr) continue;
      const pz = this._piezasCruce(cr, d);
      for (const H of [...pz.cunas, ...pz.esquinas]) for (let i = 1; i < H.length - 1; i++) {
        const tri = [[H[0][0], H[0][2], H[0][1]], [H[i][0], H[i][2], H[i][1]], [H[i + 1][0], H[i + 1][2], H[i + 1][1]]], o = { tri };
        for (let gx = Math.floor((Math.min(tri[0][0], tri[1][0], tri[2][0]) - M) / C); gx <= Math.floor((Math.max(tri[0][0], tri[1][0], tri[2][0]) + M) / C); gx++)
          for (let gz = Math.floor((Math.min(tri[0][1], tri[1][1], tri[2][1]) - M) / C); gz <= Math.floor((Math.max(tri[0][1], tri[1][1], tri[2][1]) + M) / C); gz++) { const k = gx * 1e6 + gz, l = R.get(k); if (l) l.push(o); else R.set(k, [o]); }
      }
    }
    /* los cruces del borde cambian cuando llega un vecino: queda fija solo con todos ellos */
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
    /* (14‑dic) un nodo de solo ciclorrutas bajo la cinta de una calle: a la altura de ella, como sus ciclorrutas (_aNivel) */
    const ts = this._tramosDeNodo(n.id);
    if (!this._soloRelieve && ts.length && ts.every(u => u.red === 'ciclovia')) {
      /* (14‑dic, mañana) con el rumbo de cada ciclorruta al salir del nodo, como en _aNivel: bajo el paso elevado, el nodo no sube */
      const rumbos = [];
      for (const u of ts) { const P = u.puntos, k = u.desde === n.id ? 0 : P.length - 1, o = P[k === 0 ? 1 : k - 1], ux = o[0] - P[k][0], uz = o[1] - P[k][1], lu = Math.hypot(ux, uz); if (lu > 1e-6) rumbos.push([ux / lu, uz / lu]); }
      const e = this._viaEncima(x, z, Math.max(...ts.map(u => u.ancho_m / 2 + 0.25)), () => { falta = true; }, n.altura_m + v, rumbos.length ? rumbos : null);
      if (e > -Infinity) v = Math.max(v, Math.min(ALZA_VIA, e - n.altura_m));
    }
    if (!falta) n._alza = v;
    return v;
  }
  /* (9‑dic, noche; el autor: «colegios, universidades, zonas deportivas y demás no son del todo abiertos: hay vallas alrededor,
     puertas, zonas de seguridad y el perímetro en el que operan») el cerramiento de un lote (verde.py: el campus de un colegio o de
     una universidad, o un cementerio), como en Medellín: la reja de varillas pintada sobre su muro bajo (el cementerio, un muro
     entero con su corona), con un poste cada 3 m o menos, detrás del andén; el portón donde el lote da a la vía más ancha que pase
     cerca, entre dos pilares, con su hoja corrida por dentro; adentro, la caseta de la portería; en la universidad (o el hospital),
     la talanquera; en el colegio, la señal de zona escolar mirando a la calle. La reja se abre donde entra una vía o una ciclovía,
     donde hay agua o una pieza y donde está la fachada de un edificio (ahí el cerramiento es el edificio). Es una pared para la
     física (rejBaranda, de su alto), salvo en el portón. Devuelve la malla (o null si el lote no tiene por dónde cerrarse) */
  _cerramiento(s, v, libreDeVias, junto) {
    const pol = v.pol, h = v.h, cem = h.clase === 'cementerio', dep = !cem && h.clase !== 'campus', mm = new Malla();
    const PINTURA = [['#2f6f4f', '#e6e1d4'], ['#2b5d8a', '#e6e1d4'], ['#eeece4', '#b8b1a3'], ['#4d545b', '#d8d2c4'], ['#7a2e2e', '#e6e1d4']];
    const [cReja, cMuro] = cem ? ['#5b6168', '#d9d3c3'] : dep ? ['#2f6f4f', '#d8d2c4'] : PINTURA[hash(h.id) % PINTURA.length], alto = cem ? 2.6 : 2.4, muroH = cem ? 2.6 : 0.5;
    /* la universidad (o el hospital) lleva talanquera; el colegio, la señal de zona escolar. Por el nombre y, si no lo dice, por el
       tamaño del lote */
    const nom = h.nombre || '', U = !dep && /universi|polit[eé]cnic|tecnol[oó]gic|hospital|cl[ií]nica|\bsena\b|eafit|esumer/i.test(nom) || (!/colegio|escuela|liceo|educativ|jard[ií]n/i.test(nom) && (h.area_m2 || 0) > 20000);
    /* el perímetro, un punto cada 3 m o menos, y hacia adentro (por el sentido del polígono) */
    const pts = [];
    for (let i = 0; i < pol.length; i++) { const a = pol[i], b = pol[(i + 1) % pol.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.05) continue; const n = Math.max(1, Math.ceil(l / 3)); for (let k = 0; k < n; k++) pts.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); }
    const N = pts.length; if (N < 6) return null;
    let area = 0; for (let i = 0; i < N; i++) { const a = pts[i], b = pts[(i + 1) % N]; area += a[0] * b[1] - b[0] * a[1]; }
    const nAd = pts.map((_, i) => { const a = pts[(i - 1 + N) % N], b = pts[(i + 1) % N], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return area > 0 ? [-dz / l, dx / l] : [dz / l, -dx / l]; });
    /* los lotes vienen recortados por sector (verde.py): su lado sobre el borde del sector no es un lindero y no lleva reja */
    const T = s.tamano_m || this.idx.tamano, o = s.origen, lado = ([x, z]) => (Math.abs(x - o[0]) < 0.3 ? 1 : 0) | (Math.abs(x - o[0] - T) < 0.3 ? 2 : 0) | (Math.abs(z - o[1]) < 0.3 ? 4 : 0) | (Math.abs(z - o[1] - T) < 0.3 ? 8 : 0);
    const enBorde = pts.map(lado), corte = (i, j) => (enBorde[i] & enBorde[j]) !== 0;
    /* el lote suele llegar hasta el eje de la calle (así lo trazan los mapas): la reja se corre hacia adentro hasta detrás del andén.
       Donde una vía entra al lote, la reja no alcanza a salir de ella y ahí queda la abertura */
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
    /* el portón: el punto libre (con sus dos vecinos libres, donde van los pilares) más cerca del borde de una vía, mejor si es ancha */
    /* la abertura de un portón en g: a lo largo de la reja, 2 m a cada lado (3 m en la universidad), hasta donde haya dónde poner el
       pilar; sirve si entre los pilares quedan 2,5 m o más */
    const abre = U ? 3 : 2, hasta = (g, paso) => { let k = g, d = 0; for (let c = 0; c < N / 2 && d < abre; c++) { const q = (k + paso + N) % N; if (!libre[q] || enBorde[q]) break; d += Math.hypot(pts[q][0] - pts[k][0], pts[q][1] - pts[k][1]); k = q; } return k; };
    const cabe = i => { const a = hasta(i, -1), b = hasta(i, 1); return a === i || b === i ? 0 : Math.hypot(pts[b][0] - pts[a][0], pts[b][1] - pts[a][1]); };
    let g = -1, mejor = Infinity; const recortado = enBorde.some(Boolean);
    for (let i = 0; i < N; i++) { if (!libre[i] || enBorde[i]) continue; const w = cabe(i); if (w < 2.5) continue; const [x, z] = pts[i], angosto = w < 2 * abre - 0.1 ? 15 : 0;   // mejor donde cabe entero
      if (g < 0 && !recortado) g = i;   // si ninguna vía pasa cerca, el primero que sirva: ningún lote entero queda cerrado sin entrada (el recortado se abre a su vecino)
      for (const e of this._cerca(this.rejVia, x, z, 30)) { if (e.ha == null) continue; const d = distSeg([x, z], e.a, e.b).d - e.rs; if (d > 30) continue; const k = d - Math.min(e.rs, 12) * 0.6 + angosto; if (k < mejor) { mejor = k; g = i; } } }
    if (g < 0) return null;   // sin un tramo donde quepa el portón, el lote se deja abierto: nunca cerrado sin entrada
    const ia = hasta(g, -1), ib = hasta(g, 1), abierto = i => (i - ia + N) % N < (ib - ia + N) % N;
    const va = pts.map((_, i) => { const j = (i + 1) % N; if (!libre[i] || !libre[j] || abierto(i) || corte(i, j) || Math.abs(Y[i] - Y[j]) > 2.5) return false;   // un barranco: ahí no se cierra
      const mx = (pts[i][0] + pts[j][0]) / 2, mz = (pts[i][1] + pts[j][1]) / 2; return libreDeVias(mx, mz, 0.4) && !viaCerca(mx, mz) && !junto(mx, mz, 0.2); });   // y por la mitad, que no muerda una esquina
    /* una caja sin las caras que no se ven: nunca la de abajo; la de arriba, en lo largo y no en lo delgado; las puntas, en lo vertical
       y en el muro (la reja es larga: así pesa la mitad) */
    const prisma = (q, x, y, z, w, a, d, col, puntas, tapa) => { const ex = w / 2, ey = a / 2, ez = d / 2, p = [[x - ex, y - ey, z - ez], [x + ex, y - ey, z - ez], [x + ex, y + ey, z - ez], [x - ex, y + ey, z - ez], [x - ex, y - ey, z + ez], [x + ex, y - ey, z + ez], [x + ex, y + ey, z + ez], [x - ex, y + ey, z + ez]];
      q.quad(p[0], p[4], p[7], p[3], col); q.quad(p[5], p[1], p[2], p[6], col); if (puntas) { q.quad(p[4], p[5], p[6], p[7], col); q.quad(p[1], p[0], p[3], p[2], col); } if (tapa) q.quad(p[3], p[7], p[6], p[2], col); };
    const tramo = (p0, p1, dy, t, a, col, puntas = false) => { const dx = p1[0] - p0[0], dz = p1[2] - p0[2], d = p1[1] - p0[1], l = Math.hypot(dx, dz); if (l < 0.05) return; mm.en(p0[0] + dx / 2, p0[1] + dy + d / 2, p0[2] + dz / 2, Math.atan2(dx, dz), Math.atan2(-d, l), 0, 1, 1, 1, q => prisma(q, 0, 0, 0, t, a, Math.hypot(l, d), col, puntas, true)); };
    const poste = (x, y, z, w, a, col) => prisma(mm, x, y + a / 2, z, w, a, w, col, true, false);
    let metros = 0;
    for (let i = 0; i < N; i++) {
      if (!va[i]) continue; const j = (i + 1) % N, A = [pts[i][0], Y[i], Zs(pts[i][1])], B = [pts[j][0], Y[j], Zs(pts[j][1])];
      tramo(A, B, muroH / 2 - 0.15, 0.22, muroH + 0.3, cMuro, true);   // el muro (un poco enterrado)
      if (cem) tramo(A, B, muroH + 0.04, 0.3, 0.08, '#eeeae0');   // la corona del muro del cementerio
      else {
        poste(A[0], A[1], A[2], 0.09, alto, cReja); if (!va[j]) poste(B[0], B[1], B[2], 0.09, alto, cReja);   // los postes
        tramo(A, B, alto - 0.04, 0.05, 0.06, cReja); tramo(A, B, muroH + 0.12, 0.05, 0.05, cReja);   // los pasamanos
        for (const f of [1 / 3, 2 / 3]) poste(A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f + muroH, A[2] + (B[2] - A[2]) * f, 0.035, alto - muroH, cReja);   // las varillas
      }
      const a = pts[i], b = pts[j], n = nAd[i];
      this._agregar(this.rejBaranda, { a, b, ha: Y[i], hb: Y[j], n: [-n[0], -n[1]], alto }, Math.min(a[0], b[0]) - 1, Math.min(a[1], b[1]) - 1, Math.max(a[0], b[0]) + 1, Math.max(a[1], b[1]) + 1);
      metros += Math.hypot(b[0] - a[0], b[1] - a[1]);
    }
    if (metros < 5) return null;
    this.stats.cerramientos_m = (this.stats.cerramientos_m || 0) + metros;
    /* el portón, entre los dos pilares (donde termina la reja a cada lado): la hoja corrida por dentro detrás de uno, la caseta de la
       portería adentro junto al otro, y la talanquera o la señal */
    {
      const PA = pts[ia], PB = pts[ib], n = nAd[g], w = Math.hypot(PB[0] - PA[0], PB[1] - PA[1]) || 1, t = [(PB[0] - PA[0]) / w, (PB[1] - PA[1]) / w], ry = Math.atan2(t[0], -t[1]);
      const en = (P, u, k) => [P[0] + t[0] * u + n[0] * k, P[1] + t[1] * u + n[1] * k];
      s.portones.push({ c: pts[g], adentro: n, ancho: w, lote: h.id, nombre: nom, clase: cem ? 'cementerio' : dep ? 'deportiva' : U ? 'universidad' : 'colegio' });   // para la gente que entra y las pruebas
      for (const P of [PA, PB]) mm.en(P[0], alt(P[0], P[1]), Zs(P[1]), ry, 0, 0, 1, 1, 1, q => { prisma(q, 0, 1.45, 0, 0.5, 2.9, 0.5, cMuro, true, true); prisma(q, 0, 2.95, 0, 0.6, 0.1, 0.6, '#eeeae0', true, true); });
      { const L = w * 0.85, q0 = S(en(PB, 0.3, 0.35)), q1 = S(en(PB, 0.3 + L, 0.35)), nb = Math.max(2, Math.round(L / 0.3));   // la hoja, corrida: su marco y sus varillas
        tramo(q0, q1, alto - 0.12, 0.07, 0.1, cReja); tramo(q0, q1, 0.18, 0.07, 0.12, cReja);
        for (let k = 0; k <= nb; k++) { const f = k / nb; poste(q0[0] + (q1[0] - q0[0]) * f, q0[1] + (q1[1] - q0[1]) * f + 0.06, q0[2] + (q1[2] - q0[2]) * f, k % nb ? 0.035 : 0.08, alto - 0.12, cReja); } }
      const c = en(PA, -1.7, 2.5);
      if (!junto(c[0], c[1], 1.6) && libreDeVias(c[0], c[1], 1.5) && !this.enPieza(c[0], c[1]))   // la caseta: el muro, la ventana corrida, el techo que vuela
        mm.en(c[0], alt(c[0], c[1]), Zs(c[1]), ry, 0, 0, 1, 1, 1, q => { prisma(q, 0, 1.3, 0, 2.4, 2.6, 2.4, cMuro, true, true); prisma(q, 0, 1.55, 0, 2.46, 0.8, 2.46, '#36424d', true, false); prisma(q, 0, 2.68, 0, 3.0, 0.16, 3.0, '#8e8a80', true, true); });
      if (!cem && U) { const q0 = S(en(PA, 0.35, 1.0)), q1 = S(en(PB, -0.4, 1.0)); poste(q0[0], q0[1], q0[2], 0.3, 1.0, '#3d4650'); tramo(q0, q1, 0.95, 0.08, 0.08, '#e4572e'); }   // la talanquera
      if (!cem && !dep && !U) { const q = en(PB, 1.2, -1.2), yq = alt(q[0], q[1]); poste(q[0], yq, Zs(q[1]), 0.07, 2.2, '#8a9096'); mm.en(q[0], yq + 2.2, Zs(q[1]), Math.atan2(n[0], -n[1]), 0, Math.PI / 4, 1, 1, 1, k => k.caja(0, 0, -0.05, 0.6, 0.6, 0.03, '#f2c230')); }   // la señal de zona escolar
    }
    return mm;
  }
  /* (9‑dic, noche) a qué altura se dibuja un cruce: la del nodo más lo que sube (_alzaNodo, 10‑dic), la misma de las cintas que llegan */
  _hNodo(s, n) { return n.altura_m + this._alzaNodo(s, n); }
  /* lo tendido se pisa como una vía a nivel: en rejVia, con la altura de la cinta (lo que va en alto lo pisa el tablero, rejPuente) */
  _pisable({ q, sube }, r, rs, dy) {
    for (let i = 1; i < q.length; i++) {
      if (!sube[i - 1] && !sube[i]) continue;
      const A = [q[i - 1][0], q[i - 1][2]], B = [q[i][0], q[i][2]];
      this._agregar(this.rejVia, { a: A, b: B, r, rs, ha: q[i - 1][1] + dy, hb: q[i][1] + dy }, Math.min(A[0], B[0]) - r, Math.min(A[1], B[1]) - r, Math.max(A[0], B[0]) + r, Math.max(A[1], B[1]) + r);
    }
  }
  /* la rejilla de calzadas para cortar las marcas (3‑dic): las vías y ciclovías del sector y las de los vecinos cargados que lo
     tocan (las líneas cerca del borde se cortan también con las calles del sector de al lado), y los discos de los cruces de tres
     o más vías, con el mismo radio con que se dibujan */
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
    /* (12‑dic) el cruce corta las líneas con su polígono (_cruce), estirado en cada vía hasta después de su cebra: así ninguna línea
       entra al asfalto del cruce ni pasa por encima de una cebra. Sin polígono, el disco de antes */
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
    /* un puente hundido en los datos cuenta a la altura con que se dibuja, tendido sobre el suelo */
    const perfil = (t, h0) => { const p3 = alturasTramo(t, h0); const td = t.nivel >= 1 ? this._tendida(t, p3, s) : t.red === 'vial' && AEROPUERTO[t.tipo] ? null : this._aNivel(t, p3, s); return td ? td.q : p3; };
    return rejillaCalzadas(tramos, id => this.nodos.get(id)?.altura_m, discos, perfil);
  }
  /* el tramo y los que lo continúan en sus dos nodos: en un nodo de dos vías, la otra; en un cruce, la que sale más derecho hacia el
     lado contrario (a menos de 35° de seguir recto). Entre ellos las líneas no se cortan: una avenida partida en tramos sigue entera */
  _fueraDe(t) {
    const fuera = new Set([t]);
    for (const id of [t.desde, t.hasta]) {
      const otros = this._tramosDeNodo(id).filter(u => u !== t && u.red === t.red);
      if (otros.length === 1) { fuera.add(otros[0]); continue; }
      const [ax, az] = salidaDe(t, id); let mejor = null, cos = -0.819;   /* cos(145°) */
      for (const u of otros) { const [bx, bz] = salidaDe(u, id), d = ax * bx + az * bz; if (d < cos) { cos = d; mejor = u; } }
      if (mejor) fuera.add(mejor);
    }
    return fuera;
  }
  /* las marcas de una vía (3‑dic): el eje (amarillo en la carretera, blanco en las demás), los bordes, los carriles y el separador de
     las avenidas, cortados donde se meten en otra calzada o en el disco de un cruce. En una doble calzada (la otra mano va al lado)
     no hay separador ni eje en la mitad: van los carriles discontinuos y el borde del lado del separador en amarillo, como en
     Colombia. Antes una avenida de doble calzada llevaba su propio separador verde en la mitad del asfalto de cada mano */
  _marcasVia(out, lineas, t, p3, R, fuera) {
    const c = t.calzada_m, borde = c / 2 - 0.2, tipo = t.tipo, gemela = tipo === 'avenida' || tipo === 'carretera' ? ladoGemela(t, p3, R) : 0;
    const linea = (q, desplaz, ancho, color, dy) => { for (const r of corridas(R, q, desplaz, fuera)) cinta(lineas, r, ancho, color, dy, desplaz); };
    const discontinua = (q, desplaz, color, dy, ancho = 0.12) => { for (const r of corridas(R, q, desplaz, fuera)) this._discontinua(lineas, r, color, dy, 3, 4, ancho, desplaz); };
    for (const sx of [-1, 1]) linea(p3, sx * borde, 0.14, gemela === sx ? '#ffd23a' : '#f4f1e6', 0.115);
    /* (20‑dic, «pulir las calles») junto al bordillo del andén alto, la cuneta de concreto con un sumidero cada 30 m, y en la
       calzada una tapa de alcantarilla cada 45 m; nunca dentro de un cruce (corridas) */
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
      /* el separador: entero entre tramos de la misma avenida, y recortado antes de la cebra en los cruces y donde la avenida acaba */
      const L = largo(p3), corte = id => { const vs = this._tramosDeNodo(id).filter(u => u.red === 'vial'); if (vs.length >= 3) { const d = this._cruce(id)?.de.get(t); return d !== undefined && d !== null ? d + 4.4 : Math.max(...vs.map(u => u.calzada_m)) / 2 + 4.6; } const otra = vs.find(u => u !== t); return otra && otra.tipo === 'avenida' ? 0 : otra ? 6 : 3; };
      const sep = recorte(p3, corte(t.desde), L - corte(t.hasta));
      if (sep.length > 1) for (const r of corridas(R, sep, 0, fuera, 1.2, 4)) murete(out, r, 1.4, 0.15, 0.1, SEPARADOR, '#d6d2c8');   // (20‑dic) elevado, con su bordillo
      for (const s2 of [-1, 1]) discontinua(p3, s2 * c / 4, '#f4f1e6', 0.12);
    } else if (tipo !== 'glorieta' && tipo !== 'peatonal') discontinua(p3, 0, tipo === 'carretera' ? '#ffd23a' : '#f4f1e6', 0.118, 0.14);
  }
  /* el Kilómetro Cero, la Plaza de la Rotativa y la entrada de EMSAY, vestidos a mano (no al azar): faroles alrededor de la
     glorieta, flores y árboles en su isla, el quiosco de revistas, el buzón, las bancas que miran a la fuente y las materas
     de la puerta. Todo se calcula desde los hitos del sector (centro y radio de la glorieta, huella y frente de EMSAY,
     polígono de la plaza) y se salta lo que caería sobre una vía o una ciclovía. */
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
      /* los faroles, en el andén de afuera y entre los brazos de la glorieta */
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
      /* la fuente en el centro de lo que queda libre de la plaza (el Eje Editorial le corta la esquina norte) */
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
  /* (9‑dic) la plaza de una UVA, como son (las de EPM sobre los tanques de los barrios y las del INDER): el piso de concreto claro con
     su anillo de color, la fuente de chorros que salen del piso (donde juegan los niños), la sábana blanca sobre sus columnas, las
     tuberías pintadas del acueducto que son las luminarias (de noche alumbran), la banca larga que serpentea y, en las de EPM sin
     tanque en los datos, el tanque en la mitad con su franja de color, su escalera y su baranda: arriba es un mirador (uvaPlan) */
  _plazaUva(s, h, mm) {
    const alt = (x, z) => this._alturaEn(s, x, z), U = uvaPlan(h, alt), { r, cx, cz, g } = U, hh = hash(h.id), K = U.tanque;
    const paso = (s.tamano_m || this.idx?.tamano || 500) / Math.max(1, s.relieve.nx - 1), TUBOS = ['#e2553b', '#f0a030', '#3fa34d', '#2f86c6', '#9a55b4', '#e3c33a'];
    const capa = (pol, dy, col) => { for (const q of tendida(pol, s.origen[0], s.origen[1], paso)) { const V = q.map(([x, z]) => [x, alt(x, z) + dy, Zs(z)]); for (let i = 1; i + 1 < V.length; i++) { const A = V[0], B = V[i], C = V[i + 1], n = (B[2] - A[2]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[2] - A[2]); if (n >= 0) mm.tri(A, B, C, col); else mm.tri(A, C, B, col); } } };
    const P = (a, d) => [cx + Math.cos(a) * d, cz + Math.sin(a) * d], N = 28, arco = (a0, a1, d0, d1) => [P(a0, d0), P(a1, d0), P(a1, d1), P(a0, d1)];
    /* una caja girada: centro (x, z) en el plano, del suelo y0, de largo l a lo largo del ángulo a */
    const caja = (x, z, y0, a, l, alto, ancho, col, e = 0) => mm.en(x, y0 + alto / 2, Zs(z), a, 0, 0, 1, 1, 1, q => q.caja(0, 0, 0, l, alto, ancho, col, e));
    /* el piso: el concreto claro, el anillo de color de afuera (1 m) y, alrededor del tanque, la franja oscura de su sombra */
    const anillo = TUBOS[hh % TUBOS.length];
    for (let i = 0; i < N; i++) { const a0 = i / N * 2 * Math.PI, a1 = (i + 1) / N * 2 * Math.PI; capa(arco(a0, a1, K ? K.rt : 0.01, r - 1), 0.06, '#d8d2c4'); capa(arco(a0, a1, r - 1, r), 0.06, anillo); }
    /* la fuente de chorros: el piso mojado y los chorros (de 0,9 a 2 m), en la mitad o, con tanque, al frente de la escalera */
    const dF = K ? (K.rt + r) / 2 : 0, aF = g + Math.PI / 2, [fx, fz] = dF ? P(aF, dF) : [cx, cz], lF = Math.max(2.4, Math.min(5, (K ? r - K.rt : r) * 0.6));
    capa([[fx - lF / 2, fz - lF / 2], [fx + lF / 2, fz - lF / 2], [fx + lF / 2, fz + lF / 2], [fx - lF / 2, fz + lF / 2]], 0.08, '#7f97a0');
    const nF = lF > 3.5 ? 4 : 3;
    for (let i = 0; i < nF; i++) for (let j = 0; j < nF; j++) { const x = fx - lF / 2 + lF * (i + 0.5) / nF, z = fz - lF / 2 + lF * (j + 0.5) / nF, al = 0.9 + ((hh >>> (i * 3 + j)) % 5) * 0.27; mm.cilindro(x, alt(x, z) + 0.08, Zs(z), 0.07, al, 5, '#bfe6f2', 0.3, 0.03); }
    /* la sábana: la cubierta blanca, inclinada, sobre cuatro columnas (en el anillo, frente a la fuente) */
    const ancho = K ? r - K.rt - 1.4 : r * 0.42;
    if (ancho >= 3.2) {
      const aS = g + Math.PI, dS = K ? K.rt + 0.7 + ancho / 2 : r * 0.5, [sx, sz] = P(aS, dS), cw = Math.min(10, ancho * 1.7), ux = Math.cos(aS), uz = Math.sin(aS), vx = -uz, vz = ux;
      const Q = (a, b) => [sx + ux * a + vx * b, sz + uz * a + vz * b], y0 = alt(sx, sz), esq = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
      const top = esq.map(([a, b]) => { const [x, z] = Q(a * ancho / 2, b * cw / 2); return [x, y0 + 4.6 + (a > 0 ? 0.8 : 0), Zs(z)]; });
      mm.quad(top[0], top[1], top[2], top[3], '#f4f3ee');   // el decorado es de dos caras: una basta
      for (const [a, b] of esq) { const [x, z] = Q(a * (ancho / 2 - 0.3), b * (cw / 2 - 0.3)); mm.cilindro(x, alt(x, z), Zs(z), 0.1, y0 + 4.6 + (a > 0 ? 0.8 : 0) - alt(x, z), 6, '#e7e6e0', 0, 0.1, false); }
    }
    /* las tuberías del acueducto, pintadas, que son las luminarias: el tubo de 4,2 m, su codo hacia la plaza y la lámpara */
    const nT = r >= 12 ? 7 : 5, lejos = (a, b, m) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) < m;
    for (let k = 0; k < nT; k++) {
      const a = g + Math.PI / 5 + k * 2 * Math.PI / nT; if (K && lejos(a, g, 0.45)) continue; if (ancho >= 3.2 && lejos(a, g + Math.PI, 0.5)) continue;
      const [x, z] = P(a, r - 1.6), y = alt(x, z), col = TUBOS[(hh + k) % TUBOS.length], ry = a + Math.PI;   // el codo mira a la mitad de la plaza
      mm.cilindro(x, y, Zs(z), 0.22, 4.2, 6, col);
      mm.en(x, y + 4.0, Zs(z), ry, 0, 0, 1, 1, 1, q => { q.caja(0.65, 0, 0, 1.5, 0.42, 0.42, col); q.caja(1.2, -0.27, 0, 0.36, 0.12, 0.36, '#fff3cc', 1); });
    }
    /* la banca larga que serpentea (concreto con su tabla de madera encima), al otro lado de la fuente */
    const rb = K ? K.rt + (r - K.rt) * 0.72 : r * 0.72, aB = g - Math.PI / 2, nB = 12;
    for (let k = 0; k < nB; k++) {
      const t0 = -0.75 + 1.5 * k / nB, t1 = -0.75 + 1.5 * (k + 1) / nB, p0 = P(aB + t0, rb + 0.5 * Math.sin(t0 * 6)), p1 = P(aB + t1, rb + 0.5 * Math.sin(t1 * 6));
      const xm = (p0[0] + p1[0]) / 2, zm = (p0[1] + p1[1]) / 2, l = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) + 0.05, ry = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]), y = alt(xm, zm);
      caja(xm, zm, y, ry, l, 0.42, 0.55, '#c9c2b2'); caja(xm, zm, y + 0.42, ry, l, 0.06, 0.6, '#a5713f');
    }
    if (!K) return;
    /* el tanque: de su piso más bajo al mirador, de concreto claro con su franja de color arriba; el piso del mirador y su baranda,
       abierta donde llega la escalera */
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
    /* la escalera: cada escalón, un bloque de concreto desde el suelo, y sus pasamanos */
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
  /* el decorado de una vez (quien no puede esperar): el mismo de _decoradoPorPartes */
  _decorado(s) { const it = this._decoradoPorPartes(s); let r; do r = it.next(); while (!r.done); return r.value; }
  /* (21‑dic, Fase 3) el decorado por partes: se detiene cada ~6 ms entre calles, cruces, parques, canchas y zonas verdes. De una vez
     era el pedazo más largo de la obra de un sector (hasta 94 ms a CPU 4× en El Poblado) */
  *_decoradoPorPartes(s) {
    let tPaso = performance.now();
    const r = azar(hash(s.id) ^ 2811), geoms = [], cache = new Map();
    /* en los sectores grandes, el decorado en cuatro cuadrantes, cada uno con su distancia (5‑dic, rendimiento) */
    const T = s.tamano_m || this.idx.tamano, nT = T > 300 ? 2 : 1, trozos = Array.from({ length: nT * nT }, () => []);
    const cuadrante = (x, zs) => Math.min(nT - 1, Math.max(0, Math.floor((x - s.origen[0]) / T * nT))) + nT * Math.min(nT - 1, Math.max(0, Math.floor((zs - s.origen[1]) / T * nT)));
    const modelo = (nombre, zona, arg) => { const k = nombre + ':' + zona.id + ':' + (arg ?? ''); let gg = cache.get(k); if (!gg) { const f = CIUDAD[nombre]; if (!f) return null; gg = f(arg).geometria({ paleta: zona.escenario }); cache.set(k, gg); } return gg; };
    /* las vías anchas de los sectores vecinos que entran en este (la plataforma del aeropuerto mide 190 m y su eje cae en el sector
       de al lado): lo de este sector se revisa con ellas también, para que ningún árbol ni banca quede encima */
    const T1 = s.tamano_m || this.idx.tamano, anchas = [];
    for (const d of this.datos.values()) if (d !== s) for (const t of d.tramos) if (t.ancho_m > 20) { const r = t.ancho_m / 2 + 2;
      let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity; for (const q of t.puntos) { x0 = Math.min(x0, q[0]); z0 = Math.min(z0, q[1]); x1 = Math.max(x1, q[0]); z1 = Math.max(z1, q[1]); }
      if (x1 > s.origen[0] - r && x0 < s.origen[0] + T1 + r && z1 > s.origen[1] - r && z0 < s.origen[1] + T1 + r) anchas.push(t); }
    const propias = anchas.length ? [...s.tramos, ...anchas] : s.tramos;
    const libreDeVias = (x, zs, m) => { for (const t of propias) for (let i = 1; i < t.puntos.length; i++) if (distSeg([x, zs], t.puntos[i - 1], t.puntos[i]).d < t.ancho_m / 2 + m) return false; return true; };
    const libreDeCalzada = (x, zs, m) => { for (const t of propias) { const mitad = t.red === 'vial' && Number.isFinite(t.calzada_m) ? t.calzada_m / 2 : t.ancho_m / 2; for (let i = 1; i < t.puntos.length; i++) if (distSeg([x, zs], t.puntos[i - 1], t.puntos[i]).d < mitad + m) return false; } return true; };
    const puestos = [];   // dónde quedó cada mueble: la utilería no cae encima (0.28)
    const poner = (nombre, x, zs, ry, zona, arg, k = 1, y) => { if (y === undefined && this.enPieza(x, zs)) return; const gg = modelo(nombre, zona, arg); if (!gg) return; puestos.push([x, zs]); const h = y ?? this.alturaCalle(x, zs); if (nombre === 'poste') this.faroles.set(Math.round(x) + ',' + Math.round(zs), [x, h, zs, ry, s.id]); const M = new THREE.Matrix4().makeRotationY(ry).scale(new THREE.Vector3(k, k, k)).setPosition(x, h, Zs(zs)); trozos[cuadrante(x, zs)].push(transformada(gg, M)); };
    const elegir = lista => { let tot = 0; for (const it of lista) tot += it[1]; let v = r() * tot; for (const it of lista) { v -= it[1]; if (v <= 0) return it[0]; } return lista[0][0]; };
    /* a lo largo de las calles: árboles, postes y bancas del decorado del barrio, sobre el andén */
    for (const t of s.tramos) {
      if (performance.now() - tPaso > 6) { const sc = this._sectorConstruyendo; this._sectorConstruyendo = null; yield; tPaso = performance.now(); this._sectorConstruyendo = sc; }
      if (t.red !== 'vial' || t.nivel === 1 || t.tipo === 'glorieta' || AEROPUERTO[t.tipo]) continue;
      const pts = t.puntos, L = pts.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0); if (L < 24) continue;
      const m0 = pts[Math.floor(pts.length / 2)], zona = this.zonaEn(m0[0], m0[1]), b = this.barrioEn(m0[0], m0[1]);
      const cerca = (zona.decorado && zona.decorado.cerca || [['tree', 1]]).filter(([n]) => DECORADO[n]);
      const paso = b && b.rural ? 26 : this.denso ? 34 : 19;   // en el centro denso del valle (F3), el mobiliario más espaciado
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
    /* los semáforos de los cruces: uno por esquina, mirando al que llega. Cada uno lleva el eje de su vía (13‑dic): la avenida (0) o
       la calle que la cruza (1), que se turnan el verde (faseEje de trafico-principal.js) */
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
    /* parques y plazas: árboles, bancas y la fuente */
    for (const h of s.hitos) if (h.tipo === 'parque' && h.id !== 'playa' && h.id !== 'plaza_rotativa' && !/luces/i.test(h.id)) {
      if (performance.now() - tPaso > 6) { const sc = this._sectorConstruyendo; this._sectorConstruyendo = null; yield; tPaso = performance.now(); this._sectorConstruyendo = sc; }
      const pol = h.poligono, xs = pol.map(p => p[0]), zs2 = pol.map(p => p[1]), zona = this.zonaEn(h.posicion[0], h.posicion[1]);
      for (let x = Math.min(...xs) + 6; x < Math.max(...xs) - 4; x += 13) for (let z = Math.min(...zs2) + 6; z < Math.max(...zs2) - 4; z += 13) {
        const px = x + (r() - 0.5) * 6, pz = z + (r() - 0.5) * 6; if (!dentro([px, pz], pol) || !libreDeVias(px, pz, 1) || this.agua(px, pz)) continue;
        const k = r(); poner(k < 0.62 ? (zona.id === 'zona_08' ? 'palmera' : 'arbol') : k < 0.8 ? 'banca' : k < 0.9 ? 'flores' : 'arbusto', px, pz, r() * 6.28, zona);
      }
      if (h.id === 'plaza_rotativa' || h.id === 'mercado_pulgas') poner('fuente', h.posicion[0], h.posicion[1], 0, zona);
    }
    /* (9‑dic, canchas.py) las canchas y los juegos infantiles. En Medellín las canchas se construyen sobre la montaña, cada una en su
       terraza (pedido del autor del 9‑dic: «aquí sí construimos encima de las montañas», con las fotos de esos lugares: las placas de
       Betania Belencito, Enciso y La Divisa, y el tenis del Country): canchas.py le da a cada una su nivel y corta el terreno bajo
       ella, así que la placa va plana a su altura, con su muro de contención de concreto (sus juntas cada 1,5 m, la humedad abajo y,
       en el alto, un contrafuerte cada 4 m) hasta el terreno
       donde este queda abajo, y se pisa a su altura (rejPiezas, al armar el sector). Encima, lo de cada clase:
       - la placa polideportiva y el baloncesto de los barrios: el acrílico azul con su franja verde (o el cemento o la grama), el
         muro bajo pintado y la malla alta con sus postes y, en la mayoría, la de techo, para que el balón no se vaya loma abajo;
       - el tenis: el polvo de ladrillo (o el piso duro verde), la malla con su lona verde y los reflectores, como el Country;
       - el fútbol: la grama con franjas, las mallas altas detrás de los arcos, los reflectores y la baranda si hay muro.
       Sin nivel (un sector viejo), la losa va tendida sobre el terreno, como antes. Los juegos: el columpio y el rodadero */
    const CONCRETO = ['#a7a195', '#9d978b'], CORONA = '#bdb7aa', HUMEDAD = '#8b8579', PINTURA = ['#3f8f86', '#4c8f4f', '#4a74a8', '#c99a3c', '#b8553f'];
    for (const k of canchasDe(s)) {
      if (performance.now() - tPaso > 6) { const sc = this._sectorConstruyendo; this._sectorConstruyendo = null; yield; tPaso = performance.now(); this._sectorConstruyendo = sc; }
      const h = k.h, zona = this.zonaEn(k.c[0], k.c[1]);
      if (h.tipo === 'juegos') { poner('juegos', k.c[0], k.c[1], Math.atan2(k.u[0], -k.u[1]), zona); continue; }
      if (h.tipo === 'uva') { const mu = new Malla(); this._plazaUva(s, h, mu); trozos[cuadrante(k.c[0], k.c[1])].push(mu.geometria({ paleta: zona.escenario })); continue; }
      const L = h.largo, W = h.ancho, [ux, uz] = k.u, vx = -uz, vz = ux, cx = k.c[0], cz = k.c[1], hh = hash(h.id), piso = (CANCHA_PISO[h.clase] || CANCHA_PISO.micro)(hh);
      const alt = (x, z) => this._alturaEn(this.datos.get(this.idSector(x, z)) || s, x, z);   /* fuera de los sectores cargados, el borde del suyo */
      const nivel = Number.isFinite(h.nivel) ? h.nivel : null;
      const en = (a, b) => [cx + ux * a + vx * b, cz + uz * a + vz * b], P3 = (a, b, dy) => { const [x, z] = en(a, b); return [x, (nivel ?? alt(x, z)) + dy, Zs(z)]; };
      const R = s.relieve, paso = (s.tamano_m || this.idx?.tamano || 500) / Math.max(1, R.nx - 1), mm = new Malla();
      /* un polígono (en a, b) dy por encima de la placa (sin nivel, tendido sobre los triángulos del terreno), con la cara hacia arriba */
      const capa = (pol, dy, col) => {
        /* (9‑dic, noche; el autor: «la cancha no está bien construida») en la placa, cada cuadrilátero va en cuadros de 4 m o menos:
           el mundo redondeado dobla cada vértice por su distancia a la cámara y una franja de grama de 63 m (o una línea de 60 m)
           con vértices solo en sus puntas quedaba bajo el relieve en su mitad: la grama y las líneas se veían a pedazos */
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
      /* una pared de P0 a P1 (en x, z), de yT0/yT1 arriba a yB0/yB1 abajo, con la cara hacia (ox, oz) */
      const pared = (P0, P1, yT0, yT1, yB0, yB1, ox, oz, col) => {
        const A = [P0[0], yT0, Zs(P0[1])], B = [P1[0], yT1, Zs(P1[1])], C = [P1[0], yB1, Zs(P1[1])], D = [P0[0], yB0, Zs(P0[1])];
        const e1 = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], e2 = [C[0] - A[0], C[1] - A[1], C[2] - A[2]], nx = e1[1] * e2[2] - e1[2] * e2[1], nz = e1[0] * e2[1] - e1[1] * e2[0];
        if (nx * ox - nz * oz >= 0) mm.quad(A, B, C, D, col); else mm.quad(A, D, C, B, col);
      };
      /* una viga de p0 a p1 (en la escena), dy por encima, de t de ancho y alto de alto */
      const viga = (p0, p1, dy, t, alto, col) => { const dx = p1[0] - p0[0], dz = p1[2] - p0[2], d = p1[1] - p0[1], l = Math.hypot(dx, dz); if (l < 0.05) return; mm.en(p0[0] + dx / 2, p0[1] + dy + d / 2, p0[2] + dz / 2, Math.atan2(dx, dz), Math.atan2(-d, l), 0, 1, 1, 1, q2 => q2.caja(0, 0, 0, t, alto, Math.hypot(l, d), col)); };
      /* el perímetro de la placa, m adentro de su borde, en tramos de cerca de paso m: f(p0, p1) en la escena */
      const perimetro = (m, pasoP, f) => { const esq = rect(-L / 2 + m, -W / 2 + m, L / 2 - m, W / 2 - m); for (let e = 0; e < 4; e++) { const [a0, b0] = esq[e], [a1, b1] = esq[(e + 1) % 4], n = Math.max(1, Math.round(Math.hypot(a1 - a0, b1 - b0) / pasoP)); for (let q = 0; q < n; q++) f(P3(a0 + (a1 - a0) * q / n, b0 + (b1 - b0) * q / n, 0), P3(a0 + (a1 - a0) * (q + 1) / n, b0 + (b1 - b0) * (q + 1) / n, 0)); } };
      const reflector = (p, alto) => { mm.cilindro(p[0], p[1], p[2], 0.14, alto, 6, '#8a9096'); mm.caja(p[0], p[1] + alto + 0.2, p[2], 1.3, 0.45, 0.35, '#d8dcd8'); };
      /* el piso: con franjas (la grama), con su franja de otro color alrededor (el acrílico de las placas) o de un color */
      if (piso.franja) { const nL = Math.max(1, Math.ceil(L / 4)); for (let i = 0; i < nL; i++) capa(rect(-L / 2 + L * i / nL, -W / 2, -L / 2 + L * (i + 1) / nL, W / 2), 0.05, i % 2 ? piso.franja : piso.color); }
      else if (piso.borde) {
        const iL = Math.max(1, L / 2 - 1.3), iW = Math.max(1, W / 2 - 1.3);
        capa(rect(-iL, -iW, iL, iW), 0.05, piso.color);
        for (const q of [rect(-L / 2, -W / 2, L / 2, -iW), rect(-L / 2, iW, L / 2, W / 2), rect(-L / 2, -iW, -iL, iW), rect(iL, -iW, L / 2, iW)]) capa(q, 0.05, piso.borde);
      } else capa(rect(-L / 2, -W / 2, L / 2, W / 2), 0.05, piso.color);
      /* el muro de contención: de la placa al terreno, donde este queda abajo, con la corona clara y las juntas cada 1,5 m */
      let muro = 0;
      if (nivel !== null) {
        const yT = nivel + 0.05, esq = rect(-L / 2, -W / 2, L / 2, W / 2);
        for (let e = 0; e < 4; e++) {
          const [a0, b0] = esq[e], [a1, b1] = esq[(e + 1) % 4], l = Math.hypot(a1 - a0, b1 - b0), n = Math.max(1, Math.ceil(l / 2));
          const E0 = en(a0, b0), E1 = en(a1, b1), ox = (E1[1] - E0[1]) / l, oz = -(E1[0] - E0[0]) / l;   // hacia afuera: la esquina va contra las agujas del reloj en x, z
          for (let q = 0; q < n; q++) {
            const P0 = en(a0 + (a1 - a0) * q / n, b0 + (b1 - b0) * q / n), P1 = en(a0 + (a1 - a0) * (q + 1) / n, b0 + (b1 - b0) * (q + 1) / n), t0 = alt(P0[0], P0[1]), t1 = alt(P1[0], P1[1]);
            if (yT - t0 < 0.04 && yT - t1 < 0.04) continue;
            muro = Math.max(muro, yT - Math.min(t0, t1));
            for (let y = yT, j = 0; y > Math.min(t0, t1) - 0.3 + 0.01; j++) {
              const yb = y - (j ? 1.5 : 0.25), b0y = Math.max(yb, t0 - 0.3), b1y = Math.max(yb, t1 - 0.3), suelo = yb <= Math.max(t0, t1) - 0.3;   // la última franja, la que toca el suelo: la humedad
              if (y > b0y + 0.005 || y > b1y + 0.005) pared(P0, P1, y, y, Math.min(y, b0y), Math.min(y, b1y), ox, oz, !j ? CORONA : suelo ? HUMEDAD : CONCRETO[j % 2]);
              y = yb;
            }
            /* el contrafuerte del muro alto, cada 4 m: un pilar que sale 30 cm, de la corona al suelo */
            const tMin = Math.min(t0, t1);
            if (yT - tMin > 2.5 && Math.floor((q + 1) * l / n / 4) > Math.floor(q * l / n / 4)) {
              const xm = (P0[0] + P1[0]) / 2 + ox * 0.15, zm = (P0[1] + P1[1]) / 2 + oz * 0.15, alto = yT - 0.25 - (tMin - 0.3);
              mm.en(xm, tMin - 0.3 + alto / 2, Zs(zm), Math.atan2(E1[0] - E0[0], Zs(E1[1]) - Zs(E0[1])), 0, 0, 1, 1, 1, q2 => q2.caja(0, 0, 0, 0.3, alto, 0.4, CONCRETO[0]));
            }
          }
        }
      }
      /* las líneas: un trazo de 10 cm, 2 cm encima */
      const linea = (a0, b0, a1, b1) => { const l = Math.hypot(a1 - a0, b1 - b0), na = -(b1 - b0) / l * 0.05, nb = (a1 - a0) / l * 0.05; capa([[a0 + na, b0 + nb], [a1 + na, b1 + nb], [a1 - na, b1 - nb], [a0 - na, b0 - nb]], 0.07, '#f2f1ea'); };
      const mL = L / 2 - 1.6, mW = W / 2 - 1.6;
      linea(-mL, -mW, mL, -mW); linea(mL, -mW, mL, mW); linea(mL, mW, -mL, mW); linea(-mL, mW, -mL, -mW);
      if (h.clase !== 'tenis') linea(0, -mW, 0, mW); else linea(-mL, 0, mL, 0);
      if (h.clase === 'futbol' || h.clase === 'micro') { const rc = Math.min(9.15, mW * 0.3); for (let q = 0; q < 12; q++) { const g0 = q / 12 * Math.PI * 2, g1 = (q + 1) / 12 * Math.PI * 2; linea(Math.cos(g0) * rc, Math.sin(g0) * rc, Math.cos(g1) * rc, Math.sin(g1) * rc); } }
      if (h.clase === 'futbol') for (const sg of [-1, 1]) { const ap = Math.min(16.5, mL * 0.3), an = Math.min(20, mW * 0.6); linea(sg * mL, -an, sg * (mL - ap), -an); linea(sg * (mL - ap), -an, sg * (mL - ap), an); linea(sg * (mL - ap), an, sg * mL, an); }
      /* lo de cada clase, sobre la placa */
      if (h.clase === 'micro' || h.clase === 'baloncesto') {
        const pintura = PINTURA[(hh >>> 3) % PINTURA.length], poste = (hh >>> 6) & 1 ? '#2e5e46' : '#7d868d', alto = 6 + (hh >>> 7) % 3, techo = (hh >>> 9) % 10 < (h.clase === 'micro' ? 7 : 5);
        perimetro(0.1, 3, (p0, p1) => { viga(p0, p1, 0.45, 0.16, 0.9, pintura); mm.caja(p0[0], p0[1] + alto / 2, p0[2], 0.09, alto, 0.09, poste); viga(p0, p1, alto, 0.06, 0.06, poste); viga(p0, p1, 3.4, 0.04, 0.04, poste); });
        if (techo) {   /* la malla de techo: cables a lo ancho cada 3 m y dos a lo largo */
          const n = Math.max(2, Math.round(L / 3)); for (let q = 0; q <= n; q++) { const a = -L / 2 + 0.1 + (L - 0.2) * q / n; viga(P3(a, -W / 2 + 0.1, 0), P3(a, W / 2 - 0.1, 0), alto, 0.03, 0.03, poste); }
          for (const b of [-W / 6, W / 6]) viga(P3(-L / 2 + 0.1, b, 0), P3(L / 2 - 0.1, b, 0), alto, 0.03, 0.03, poste);
        }
      } else if (h.clase === 'tenis') {
        perimetro(0.15, 3, (p0, p1) => { mm.caja(p0[0], p0[1] + 1.75, p0[2], 0.07, 3.5, 0.07, '#2d4f3a'); viga(p0, p1, 3.5, 0.05, 0.05, '#2d4f3a'); viga(p0, p1, 1.35, 0.03, 2.2, '#24473a'); });
        for (const sg of [-1, 1]) reflector(P3(0, sg * (W / 2 - 0.4), 0), 8);
      } else if (h.clase === 'futbol') {
        for (const sg of [-1, 1]) {   /* las mallas altas detrás de los arcos */
          const a = sg * (L / 2 - 0.3), bw = Math.min(W / 2 - 0.3, 22), n = Math.max(2, Math.round(2 * bw / 5));
          for (let q = 0; q <= n; q++) { const p = P3(a, -bw + 2 * bw * q / n, 0); mm.caja(p[0], p[1] + 5, p[2], 0.12, 10, 0.12, '#7d868d'); }
          for (const y of [3, 6.5, 10]) viga(P3(a, -bw, 0), P3(a, bw, 0), y, 0.04, 0.04, '#7d868d');
        }
        if (muro > 1.2) perimetro(0.15, 2, (p0, p1) => { mm.caja(p0[0], p0[1] + 0.55, p0[2], 0.06, 1.1, 0.06, '#8a9096'); viga(p0, p1, 1.1, 0.06, 0.06, '#8a9096'); });
        if (L > 60) for (const [sa, sb] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) reflector(P3(sa * (L / 2 - 0.6), sb * (W / 2 - 0.6), 0), 12);
      }
      trozos[cuadrante(cx, cz)].push(mm.geometria({ paleta: zona.escenario }));
      /* los arcos y los tableros, en cada punta, mirando a la mitad: el frente del modelo (−Z) queda hacia (−sen ry, cos ry) en los
         datos (la escena va con z = −zs), y la mitad está hacia −sg·u. Sobre la placa (su nivel), aunque sea una pieza que se pisa */
      for (const sg of [-1, 1]) {
        const ry = Math.atan2(sg * ux, -sg * uz), y = nivel !== null ? nivel + 0.05 : undefined;
        if (h.clase === 'futbol' || h.clase === 'micro') { const [x, z] = en(sg * (mL - 0.1), 0); poner('arco', x, z, ry, zona, h.clase === 'futbol' ? 0 : 1, 1, y); }
        if (h.clase === 'baloncesto' || h.clase === 'micro') { const [x, z] = en(sg * (mL - 1.2), 0); poner('tablero', x, z, ry, zona, undefined, 1, y); }
      }
    }
    /* el verde del valle (9‑dic, verde.py): los cerros, los retiros de las quebradas, la ribera del río, el golf, los cementerios,
       los campus, los parques, los corredores y las zonas verdes, cada uno sembrado como es (VERDE). El polígono no descuenta los
       edificios: cada punto se salta si cae en uno o a menos de 1,5 m de su muro, en una vía o en el agua */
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
    /* (9‑dic, noche) el cerramiento de los colegios, las universidades, los cementerios y las unidades deportivas: su reja, su portón y su portería */
    s.portones = [];
    for (const v of verdesDe(s)) if (v.h.clase === 'campus' || v.h.clase === 'cementerio' || DEPORTIVA.test(v.h.nombre || '')) {
      if (performance.now() - tPaso > 6) { const sc = this._sectorConstruyendo; this._sectorConstruyendo = null; yield; tPaso = performance.now(); this._sectorConstruyendo = sc; }
      const zona = this.zonaEn(v.h.posicion[0], v.h.posicion[1]), mc = this._cerramiento(s, v, libreDeVias, junto);
      if (mc) trozos[cuadrante(v.h.posicion[0], v.h.posicion[1])].push(mc.geometria({ paleta: zona.escenario }));
    }
    /* el centro: donde arranca la aventura (G‑0 § 3.1 y la revisión G‑7, H‑2.3) */
    this._vestirCentro(s, poner, libreDeVias);
    /* la playa: palmeras y sombrillas entre el Paseo del Malecón y el mar (solo Orbe) */
    if (s.origen[1] === 0 && !this.denso && this.indice?.tipo !== 'embalse') for (let x = s.origen[0] + 8; x < s.origen[0] + (s.tamano_m || ANCHO_SECTOR); x += 16) for (const z of [175, 196]) {
      const px = x + (r() - 0.5) * 8, pz = z + (r() - 0.5) * 8; if (!this.enIsla(px, pz) || this.agua(px, pz) || !libreDeVias(px, pz, 1.2) || this.altura(px, pz) < 0.4) continue;
      const zona = this.zonas.zonas[7]; poner(r() < 0.55 ? 'palmera' : 'sombrilla', px, pz, r() * 6.28, zona);
    }
    /* las playas de Orbe II (hitos «playa» con su franja de arena, O2‑B3): atrás, donde la arena es más alta, las palmeras y
       unas duchas; en la arena, sombrillas con su silla, gente sentada y, a media playa, alguna torre de salvavidas; y unos
       botes en la orilla. Cada sector viste solo su pedazo de la playa */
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
    /* el campo y las lomas: pinos, árboles y cafetales sueltos (más densos en el Bosque nublado) */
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
  /* animaciones baratas del mundo: las aspas de los molinos */
  animar(dt) { for (const a of this.aspas) a.rotation.z += dt * 0.8; AGUA.uTiempo.value = (AGUA.uTiempo.value + dt) % 10000; }
  /* los semáforos de un sector que se suelta: sus luces se apagan con él (semaforos.js rehace sus instancias) */
  _soltarSemaforos(id) { for (const [k, f] of this.lucesSemaforo) if (f[4] === id) { this.lucesSemaforo.delete(k); this.revisionSemaforos++; } }
  /* la utilería liviana (0.28, con la del motor: fisica/utileria.js, A‑P5): conos, cajas y materas que salen volando cuando el
     jugador las golpea y vuelven a su lugar (utileria.js). Se reparte con su propio azar, para que el decorado de siempre no
     cambie, y se salta lo que caería en la calzada, en un edificio, en el agua o encima de un mueble:
     - en los andenes, a medio camino entre los muebles: una matera junto a la fachada, un par de cajas o dos o tres conos al
       borde de la calzada (no en el campo ni en el aeropuerto);
     - en la Plaza de la Rotativa, una fila de siete conos para pasar entre ellos (o tumbarlos), en el primer lado que esté libre.
     Por ahora solo en la isla de Orbe (y Orbe II): el Centro del valle va cerca de su tope de 45 llamadas de dibujo, y la
     utilería suma hasta 10 (licencia creativa, M‑10 de docs/PREGUNTAS-PENDIENTES.md). Sin piezas, sus mallas no se dibujan.
     Cada pieza: { id, tipo, x, z (el del juego, al norte), rumbo, sector }. Se suelta con el decorado del sector. */
  _ponerUtileria(s, puestos, libreDeCalzada) {
    if (this.denso || this.indice?.tipo === 'embalse') return;
    const r = azar(hash(s.id) ^ 0x7e57), lista = [];
    const enEdificio = (x, zs) => [...this._cerca(this.rejObs, x, zs, 2)].some(o => dentro([x, zs], o.huella));
    const libre = (x, zs, m = 0.6) => this.enIsla(x, zs) && !this.agua(x, zs) && libreDeCalzada(x, zs, m) && !enEdificio(x, zs) &&
      !puestos.some(p => Math.abs(p[0] - x) < 1.4 && Math.abs(p[1] - zs) < 1.4 && Math.hypot(p[0] - x, p[1] - zs) < 1.4) && !lista.some(q => Math.hypot(q.x - x, q.z - zs) < 0.9);
    const grupo = piezas => { if (!piezas.every(([, x, zs]) => libre(x, zs))) return 0; for (const [tipo, x, zs, rumbo] of piezas) lista.push({ id: s.id + ':u' + lista.length, tipo, x, z: zs, rumbo, sector: s.id }); return piezas.length; };
    const plaza = s.hitos.find(h => h.id === 'plaza_rotativa' && h.poligono);
    if (plaza) {
      /* la fila: siete conos cada 3,5 m, de sur a norte, en el primer carril libre de la plaza (de oriente a occidente) */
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
        /* el rumbo de la física (fisica/utileria.js): 0 mira a +z de Three.js, que es el sur del juego; la calle va por (dx, −dz) */
        const largo = Math.atan2(dx, -dz), k = r();
        if (k < 0.4) { const [x, zs] = en(mitad + Math.max(1.1, anden * 0.8)); grupo([['matera', x, zs, r() * 6.28]]); }
        else if (k < 0.72) { const [x, zs] = en(mitad + Math.max(1, anden * 0.7)); grupo([['caja', x, zs, largo + (r() - 0.5) * 0.4], ['caja', x + dx * 0.85, zs + dz * 0.85, largo + (r() - 0.5) * 0.6]]); }
        else { const [x, zs] = en(mitad + 0.75), n = r() < 0.5 ? 2 : 3; grupo(Array.from({ length: n }, (_, j) => ['cono', x + dx * j * 1.3, zs + dz * j * 1.3, 0])); }
      }
    }
    if (lista.length) { this.utileria.set(s.id, lista); this.revisionUtileria++; }
  }
  _soltarUtileria(id) { if (this.utileria.delete(id)) this.revisionUtileria++; }
  /* los faroles más cercanos a [x, z] (para las luces de verdad de la noche) */
  farolesCerca(x, zs, n = 3, r = 60) {
    const out = []; for (const f of this.faroles.values()) { const d = Math.hypot(f[0] - x, f[2] - zs); if (d < r) out.push([d, f]); }
    return out.sort((a, b) => a[0] - b[0]).slice(0, n).map(o => o[1]);
  }
  /* (6‑dic) los materiales de un sector, con o sin el descarte del corte. Con un «discard» en el sombreador, la GPU no puede
     descartar antes de pintar lo que queda tapado, y se paga el píxel entero; solo hace falta cerca del tramo de la cámara al
     jugador. Las mallas se cambian solo cuando el sector entra o sale de esa caja, o cuando le llegan mallas nuevas (las fachadas
     de detalle y el decorado se sueltan y se vuelven a armar) */
  _materialCorte(g, cerca) {
    const par = cerca ? this._cercaDe : this._lejosDe;
    g.traverse(o => { if (o.isMesh) { const m = par.get(o.material); if (m) o.material = m; } });
    g.userData.cerca = cerca; g.userData.nHijos = g.children.length;
  }
  /* el material del barrio: la luz emisiva de las ventanas (de noche en la Edición Neón). Sin destellos (A‑6 de la F7): al pasar de
     un barrio a otro, la ciudad entera cambia de luz despacio, con el paso del cielo (suave, de 0 a 1; con 1 cambia de una). Antes
     cambiaba de golpe, y andar por la raya entre dos barrios podía prenderla y apagarla varias veces por segundo */
  luzBarrio(zona, noche = 0, suave = 1) {
    const k = Math.max(0, Math.min(1, noche)), barrioNoche = zona.cielo.estrellas >= 0.9 ? 1 : 0, L = this._luz || (this._luz = {});
    const ir = (clave, meta) => (L[clave] = L[clave] === undefined || suave >= 1 ? meta : L[clave] + (meta - L[clave]) * suave);
    FACHADA.uVentana.value = ir('emisivo', Math.max(0, (zona.luz.emisivo - 0.2) * 0.9, k * 0.85));
    this.mat.plano.userData.uEmision.value = ir('plano', Math.max(zona.luz.emisivo * 0.6, k * 0.95));
    NOCHE.uNoche.value = ir('noche', Math.max(k, barrioNoche));
  }
  /* el cielo que reflejan los vidrios: el de arriba y el del horizonte de este cuadro (ambiente.js) */
  cieloVidrios(arriba, horizonte) { FACHADA.uCieloA.value.copy(arriba); FACHADA.uCieloH.value.copy(horizonte); }
}
