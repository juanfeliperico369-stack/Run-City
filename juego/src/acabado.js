/* Run City · el acabado (pedido del autor del 9‑dic: «un diseño uniforme de estilos híbridos, conviviendo juntos en cada
   fotograma, sin necesidad de cambiar opciones», con filtros nuevos). Un solo pase sobre la imagen 3D, siempre encendido:
   - la tinta: una línea oscura donde cambia la profundidad (los bordes y los pliegues), como un dibujo a mano encima del 3D, que se
     apaga con la distancia para que el horizonte quede limpio;
   - el color de la tarde de Medellín: un poco más de saturación y de contraste, las sombras un poco frías y las luces cálidas;
   - una viñeta suave.
   Lo usaban Run City y las ediciones 3D por el puente de ediciones/, retirado en A7 (14‑dic); así las tres se ven de la misma familia. Con la calidad baja,
   o sin WebGL 2, se dibuja directo, como antes. Sin opciones en Ajustes: es el estilo del juego, no un filtro que se escoge. En un
   teléfono que no da (el cuadro típico de más de 45 ms) se acomoda solo: suelta el antialias y, si no alcanza, se apaga (_medir).
   (14‑dic; el autor: «hay que mejorar la identidad visual de EnCicla, El Metro y Run City por una estética más única y original»)
   Cada juego trae su firma (FIRMAS), en el mismo pase y sin tocar el suelo:
   - la tinta, del color de su interfaz y con algo del color de lo que bordea, como el dibujo con línea de color de la ilustración;
   - su color: la saturación, el contraste, la luz y la sombra;
   - la bruma en capas: más allá de lo que rodea al jugador, el aire toma el color del juego y, más lejos, el del horizonte. Es la
     perspectiva aérea de los pintores (los cerros lejanos se ven más claros y de otro color), en franjas como un afiche serigrafiado.
     De noche se apaga;
   - El Metro, además, deja con todo su color lo que tiene color fuerte (sus líneas, sus trenes y sus avisos) y calma lo demás, como
     su plano. */
import { THREE } from './motor.js';
import { NUBES, GLSL_NUBES, ruido } from './cielo.js';

/* 25‑dic · la oclusión ambiental: el rincón (el pie de un muro, debajo de un carro, entre dos casas) recibe menos cielo. Es lo único que
   se calcula aparte, en una imagen pequeña (la mitad de ancho y de alto: gasta menos que en el pase y queda suave). Se miran puntos
   opuestos, a la mitad y al radio entero: en un plano, el inverso de la profundidad del medio es el promedio de los otros dos, así que
   lo que sobra es lo hundido. Un muro sube seguido (del medio al borde sigue subiendo); un cuerpo que pasa por delante sube de golpe y
   no cuenta, que dejaba su silueta repetida en el piso */
const LIN = `float lin(float d) { return uOrto > 0.5 ? uNear + d * (uFar - uNear) : uNear * uFar / (uFar - d * (uFar - uNear)); }`;
const FRAG_OCLUSION = `
uniform sampler2D tColor; uniform sampler2D tDepth; uniform vec2 uTexel; uniform float uNear; uniform float uFar; uniform float uOrto; uniform vec4 uOjo; varying vec2 vUv;
${LIN}
float hondo(vec2 v, float d0) { float a = lin(texture2D(tDepth, vUv + v).r), b = lin(texture2D(tDepth, vUv - v).r); return d0 - (uOrto > 0.5 ? (a + b) * 0.5 : 2.0 * a * b / max(a + b, 0.001)); }
void main() {
  float d0 = lin(texture2D(tDepth, vUv).r), ao = 0.0, m = 1.7;   /* m: el radio, en metros */
  float cerca = 1.0 - smoothstep(90.0, 320.0, uOrto > 0.5 ? 0.0 : d0);
  if (cerca > 0.0 && d0 < 0.98 * uFar) {
    vec2 q = mod(floor(gl_FragCoord.xy), 4.0); float giro = (q.x + mod(q.y * 2.0 + floor(q.y * 0.5), 4.0) * 4.0) / 16.0;
    float R = clamp(m * uOjo.z / (uOrto > 0.5 ? 1.0 : max(d0, 1.0)), uTexel.y * 4.0, 0.09);
    for (int k = 0; k < 3; k++) {
      float g = (float(k) + giro) * 1.0472, f = 0.45 + 0.55 * fract(giro * 5.0 + float(k) * 0.37);
      vec2 v = vec2(cos(g) * uTexel.x / uTexel.y, sin(g)) * R * f; float medio = hondo(v * 0.5, d0), todo = hondo(v, d0);
      ao += smoothstep(0.05, 0.4, min(medio, todo - medio) / (m * f)) * (1.0 - smoothstep(0.9, 1.6, todo / (m * f)));
    }
  }
  /* de paso, en los otros tres colores, lo que brilla más que lo blanco: el resplandor sale de los niveles chicos de esta imagen */
  gl_FragColor = vec4(min(ao * 0.62, 1.0) * cerca, clamp((min(texture2D(tColor, vUv).rgb, 4.0) - 0.3) * 0.6, 0.0, 1.0));
}`;
/* 29‑dic · la luz con volumen, en una imagen pequeña (la cuarta parte del ancho y del alto):
   - los haces: se camina por el rayo de cada píxel dentro del aire bajo y en cada paso se pregunta al mapa de sombras si ahí llega el sol;
     entre los edificios, la mañana y la tarde se ven en franjas de luz y de sombra. Mirando al sol, además, los rayos que se cuelan por
     entre las siluetas (la marcha hacia el sol sobre la imagen);
   - el halo de los faroles y de la farola: la luz que se riega en el aire alrededor de una lámpara, con su integral exacta */
const FRAG_VOLUMEN = `
#include <packing>
uniform sampler2D tDepth; uniform float uNear; uniform float uFar; uniform float uOrto; uniform vec4 uOjo; uniform mat4 uVista; uniform sampler2D uSolMapa; uniform mat4 uSolM; uniform vec3 uSolW; uniform vec3 uSolP;
uniform vec4 uVol; uniform vec3 uSolC; uniform vec4 uLam[4]; uniform float uPasosV; varying vec2 vUv;
${LIN}
void main() {
  float prof = lin(texture2D(tDepth, vUv).r); vec3 r = mat3(uVista) * vec3((vUv - 0.5) * 2.0 * uOjo.xy, -1.0), o = uVista[3].xyz; float L = length(r), d = min(prof, 520.0) * L; r /= L;
  vec3 luz = vec3(0.0); float azar = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  /* uVol: cuánta luz del sol, el suelo del jugador, qué tan alto llega el aire cargado, y cuánto los rayos de la pantalla */
  if (uVol.x > 0.001) {
    float techo = uVol.y + uVol.z * 2.2, a = o.y > techo ? (r.y < -0.001 ? (o.y - techo) / -r.y : d) : 0.0, b = min(d, a + 170.0), s = 0.0, paso = max(b - a, 0.0) / uPasosV;
    for (int i = 0; i < 14; i++) {
      if (float(i) >= uPasosV || paso <= 0.0) break;
      vec3 p = o + r * (a + (float(i) + azar) * paso); vec4 q = uSolM * vec4(p, 1.0); vec3 m = q.xyz / q.w; float l = 1.0;
      if (all(greaterThan(m, vec3(0.0))) && all(lessThan(m, vec3(1.0)))) l = step(m.z - 0.002, unpackRGBAToDepth(texture2D(uSolMapa, m.xy)));
      s += l * exp(-max(p.y - uVol.y, 0.0) / uVol.z);
    }
    float mu = max(dot(r, uSolW), 0.0); luz += uSolC * uVol.x * (1.0 - exp(-s * paso * 0.03)) * (0.55 + 1.6 * mu * mu * mu * mu);
  }
  if (uVol.w > 0.001 && uSolP.z > 0.0) {
    vec2 v = (uSolP.xy - vUv) / 14.0; float s = 0.0, w = 1.0, t = 0.0;
    for (int i = 0; i < 14; i++) { vec2 q = vUv + v * (float(i) + azar); s += w * step(0.985 * uFar, lin(texture2D(tDepth, clamp(q, 0.002, 0.998)).r)); t += w; w *= 0.93; }
    luz += uSolC * uVol.w * s / t * exp(-2.6 * length((uSolP.xy - vUv) * vec2(uOjo.x / uOjo.y, 1.0)) * 1.5);
  }
  for (int i = 0; i < 4; i++) {
    if (uLam[i].w < 0.001) continue;
    vec3 q = o - uLam[i].xyz; float b = dot(r, q), h = 1.0 / sqrt(max(dot(q, q) - b * b, 0.12)); luz += vec3(1.0, 0.76, 0.42) * uLam[i].w * h * (atan((d + b) * h) - atan(b * h));
  }
  gl_FragColor = vec4(min(luz, vec3(1.2)), 1.0);
}`;
const FRAG = `
uniform sampler2D tVolumen; uniform float uHayVol; uniform mat4 uVista; uniform mat4 uAntes; uniform vec4 uMov; uniform vec4 uSolG; uniform vec3 uHoraC;
${GLSL_NUBES}
uniform sampler2D tOclusion; uniform sampler2D tColor; uniform sampler2D tDepth; uniform vec2 uTexel; uniform float uNear; uniform float uFar; uniform float uTinta; uniform float uOrto; uniform float uEsc;
uniform vec3 uTintaC; uniform vec3 uTintaF; uniform vec4 uColor; uniform vec3 uLuz; uniform vec3 uSombra; uniform vec3 uBrumaA; uniform vec3 uBrumaB; uniform vec3 uBrumaD; uniform vec3 uSel; uniform float uDia;
uniform vec3 uSombraC; uniform vec3 uLuzC; uniform vec3 uPapel; uniform vec3 uNegro; uniform vec3 uTono;
uniform vec3 uG0; uniform vec3 uG1; uniform vec3 uG2; uniform vec3 uG3; uniform vec2 uGrad; uniform vec2 uPoster; uniform vec4 uCom;
uniform vec4 uDet; uniform vec4 uOjo; uniform vec3 uArriba; uniform vec3 uSolV; uniform vec4 uAire; uniform vec3 uAireC;
varying vec2 vUv;
${LIN}
vec3 aSRGB(vec3 c) { c = max(c, 0.0); return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
/* 25‑dic · el tono fílmico (ACES, la curva de Narkowicz): las luces fuertes se redondean en vez de quemarse */
vec3 aces(vec3 x) { return clamp(x * (2.51 * x + 0.03) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
void main() {
  vec3 c = texture2D(tColor, vUv).rgb;
  vec2 o = uTexel * uTintaF.z;
  float d0 = lin(texture2D(tDepth, vUv).r);
  if (uOrto < 0.5) {
    vec3 pV = vec3((vUv - 0.5) * 2.0 * uOjo.xy, -1.0) * d0;
    /* el desenfoque de movimiento: dónde estaba este punto en el cuadro anterior. uMov: el jugador en la vista (no se emborrona, ni lo
       que lo rodea) y cuánto. La tinta se saca después de la profundidad, así que el dibujo sigue nítido */
    if (uMov.w > 0.0) {
      vec4 q = uAntes * vec4(pV, 1.0); vec2 v = (vUv - (q.xy / q.w * 0.5 + 0.5)) * uMov.w * smoothstep(6.0, 22.0, length(pV - uMov.xyz)); float lv = length(v);
      if (lv > 0.0012) { v *= min(1.0, 0.016 / lv); c = (c * 2.0 + texture2D(tColor, vUv - v * 0.5).rgb + texture2D(tColor, vUv - v * 0.25).rgb + texture2D(tColor, vUv + v * 0.25).rgb + texture2D(tColor, vUv + v * 0.5).rgb) / 6.0; }
    }
    /* la sombra de las nubes, que pasa despacio por las calles: la misma capa del cielo */
    if (uNube.w > 0.01 && d0 < 0.98 * uFar) { vec3 pW = (uVista * vec4(pV, 1.0)).xyz; pW.xz += uSolG.xy * (180.0 - pW.y); c *= 1.0 - uNube.w * smoothstep(uNube.z - 0.06, uNube.z + 0.2, cubreNube(pW.xz * 0.00085)); }
  }
  float dl = lin(texture2D(tDepth, vUv - vec2(o.x, 0.0)).r), dr = lin(texture2D(tDepth, vUv + vec2(o.x, 0.0)).r);
  float du = lin(texture2D(tDepth, vUv + vec2(0.0, o.y)).r), dd = lin(texture2D(tDepth, vUv - vec2(0.0, o.y)).r);
  /* en perspectiva el salto se mide contra la distancia; en la vista paralela (las ediciones), contra una escala fija en metros */
  float e = (abs(dl + dr - 2.0 * d0) + abs(du + dd - 2.0 * d0)) / max(uOrto > 0.5 ? uEsc : d0, 0.001);
  float lejos = uOrto > 0.5 ? 1.0 : (1.0 - smoothstep(0.55 * uFar, 0.85 * uFar, d0)) * (1.0 - smoothstep(420.0, 1500.0, d0));
  float tinta = smoothstep(0.018, 0.07, e) * uTinta * lejos;
  float cielo = step(0.985 * uFar, d0);
  if (uDet.x > 0.0 && cielo < 0.5) {
    vec2 n = vec2(textureSize(tOclusion, 0)), a = 1.0 / n, w = (floor(vUv * n - 0.5) + 1.0) * a;   /* cuatro lecturas en las esquinas: el promedio justo de 4 × 4, que borra el dibujo de FRAG_OCLUSION */
    float ao = (textureLod(tOclusion, w + a, 0.0).r + textureLod(tOclusion, w - a, 0.0).r + textureLod(tOclusion, w + vec2(a.x, -a.y), 0.0).r + textureLod(tOclusion, w + vec2(-a.x, a.y), 0.0).r) * 0.25;
    c *= mix(vec3(1.0), vec3(0.34, 0.4, 0.46), ao * uDet.x);
  }
  if (uHayVol > 0.0) { vec2 a = 0.75 / vec2(textureSize(tVolumen, 0)); c += (texture2D(tVolumen, vUv + a).rgb + texture2D(tVolumen, vUv - a).rgb + texture2D(tVolumen, vUv + vec2(a.x, -a.y)).rgb + texture2D(tVolumen, vUv + vec2(-a.x, a.y)).rgb) * 0.25 * uHayVol; }
  /* el resplandor: lo que brilla más que lo blanco se riega alrededor (los niveles chicos de la imagen de la oclusión) */
  float br = uDet.y * (1.0 - uDia);   /* de día no hace falta, y ni se calcula */
  if (br > 0.02) {
    vec3 g = textureLod(tOclusion, vUv, 2.5).gba * 0.55 + (textureLod(tOclusion, vUv + uTexel * 7.0, 4.5).gba + textureLod(tOclusion, vUv - uTexel * 7.0, 4.5).gba) * 0.6;
    c += min(g, vec3(0.6)) * br;
  }
  c *= uHoraC;   /* el etalonaje de la hora: la tarde más cálida, la noche más azul */
  if (uDet.z > 0.0) c = mix(c, aces(c * 0.92), uDet.z);
  vec3 s = aSRGB(c);
  float l = dot(s, vec3(0.299, 0.587, 0.114));
  /* el color de la firma: lo de color fuerte guarda su saturación y lo demás toma uSel.z (en 1, todo igual) */
  float cro = max(s.r, max(s.g, s.b)) - min(s.r, min(s.g, s.b));
  s = mix(vec3(l), s, uColor.x * mix(uSel.z, 1.0, smoothstep(uSel.x, uSel.y, cro)));
  s += (s - 0.5) * uColor.y;
  s = pow(max(s, 0.0), vec3(uColor.z));
  /* la luz en bandas (EnCicla: como su mapa vectorial): uPoster.x niveles, con el borde suave, y uPoster.y cuánto; solo en lo
     construido, no en el cielo */
  float lp = dot(s, vec3(0.299, 0.587, 0.114)), fq = fract(lp * uPoster.x);
  float lq = (floor(lp * uPoster.x) + smoothstep(0.3, 0.7, fq)) / max(uPoster.x, 1.0);
  s = mix(s, s * (lq / max(lp, 0.02)), uPoster.y * step(0.5, uPoster.x) * (1.0 - step(0.985 * uFar, d0)));
  s += uLuz * smoothstep(0.45, 0.95, l) + uSombra * (1.0 - smoothstep(0.05, 0.45, l));
  /* las sombras toman el color de sombra del juego y las luces, el de su luz, sin cambiar cuánta luz tienen (el pintor no pinta la
     sombra gris); y el juego se imprime en su papel con su tinta: el blanco va a uPapel y el negro a uNegro */
  vec3 W = vec3(0.299, 0.587, 0.114); float l2 = dot(s, W);
  s = mix(s, min(uSombraC * (l2 / max(dot(uSombraC, W), 0.05)), 1.0), uTono.x * (1.0 - smoothstep(0.08, 0.5, l2)));
  s = mix(s, min(uLuzC * (l2 / max(dot(uLuzC, W), 0.05)), 1.0), uTono.y * smoothstep(0.5, 0.98, l2));
  s = mix(s, mix(uNegro, uPapel, clamp(s, 0.0, 1.0)), uTono.z);
  /* el mapa de degradado del juego (como el del colorista): cada luz toma el color de su paleta (uG0 la sombra, uG3 la luz), mezclado
     con el suyo; lo de color fuerte se salva en uGrad.y (El Metro: sus líneas) */
  l2 = clamp(dot(s, W), 0.0, 1.0);
  vec3 g = l2 < 0.3333 ? mix(uG0, uG1, l2 * 3.0) : l2 < 0.6667 ? mix(uG1, uG2, l2 * 3.0 - 1.0) : mix(uG2, uG3, l2 * 3.0 - 2.0);
  s = mix(s, g, uGrad.x * (1.0 - uGrad.y * smoothstep(uSel.x, uSel.y, cro)));
  /* la bruma en capas, desde donde está el foco (el centro de la imagen): de uBrumaD.x a uBrumaD.y metros más allá llega a
     uBrumaD.z, y su color va de uBrumaA a uBrumaB. El cielo no la lleva, y de noche se apaga (uDia) */
  float dc = min(lin(texture2D(tDepth, vec2(0.5)).r), 400.0), dist = max(d0 - dc, 0.0);
  float b = smoothstep(uBrumaD.x, uBrumaD.y, dist) * uBrumaD.z * uDia * (1.0 - step(0.985 * uFar, d0));
  s = mix(s, mix(uBrumaA, uBrumaB, smoothstep(uBrumaD.x, uBrumaD.y * 1.8, dist)), b);
  /* 25‑dic · el aire con volumen: la neblina se queda en lo bajo (la altura de cada punto sale de su profundidad) y toma el color del sol
     al mirar hacia él. uAire: la altura del suelo del jugador, cuánta, cuánto sol y qué tan alta */
  if (uAire.y > 0.001 && uOrto < 0.5) {
    vec3 ray = vec3((vUv - 0.5) * 2.0 * uOjo.xy, -1.0), v3 = ray * d0;
    float alto = uOjo.w + dot(uArriba, v3) - uAire.x, baja = exp(-max(alto, 0.0) / uAire.w), sol = pow(max(dot(normalize(ray), uSolV), 0.0), 6.0);
    float n = (1.0 - exp(-max(d0 - dc * 0.7, 0.0) * 0.0042)) * mix(baja, 0.6 * exp(-max(dot(uArriba, normalize(ray)), 0.0) * 9.0), cielo) * uAire.y;   /* en el cielo, solo junto al horizonte */
    s = mix(s, mix(uAireC, vec3(1.0, 0.86, 0.62), sol * uAire.z), clamp(n + sol * uAire.z * 0.16, 0.0, 0.75));
  }
  /* 25‑dic, la novela gráfica: en las sombras, la trama de puntos (uCom.x) y el rayado a plumilla (uCom.y) de la edición, del tamaño
     uCom.z en píxeles. Va solo en lo construido y cercano: ni el cielo ni el horizonte, para que no moleste al leer la calle */
  if (uCom.x + uCom.y > 0.001) {
    float l3 = clamp(dot(s, W), 0.0, 1.0), osc = 1.0 - smoothstep(0.16, 0.6, l3), cer = 1.0 - smoothstep(90.0, 420.0, d0 - dc * 0.6);
    vec2 pc = gl_FragCoord.xy / uCom.z, pr = vec2(pc.x + pc.y, pc.y - pc.x) * 0.7071;
    float r = sqrt(osc) * 0.5, punto = 1.0 - smoothstep(r - 0.14, r + 0.14, length(fract(pr) - 0.5));
    float raya = 1.0 - smoothstep(osc * 0.46 - 0.12, osc * 0.46 + 0.12, abs(fract(pr.x * 0.82 + sin(pr.y * 0.35) * 0.12) - 0.5));
    s = mix(s, mix(uTintaC, s * s, 0.35), clamp(punto * uCom.x + raya * uCom.y, 0.0, 0.8) * smoothstep(0.02, 0.3, osc) * cer * mix(0.28, 1.0, smoothstep(0.05, 0.16, cro)));   /* el asfalto, gris, casi no la lleva: la calle se lee limpia */
  }
  /* la tinta: su color, con algo del de lo que bordea (más oscuro y más saturado) */
  s = mix(s, mix(uTintaC, s * s * 0.55, uTintaF.y), tinta * uTintaF.x);
  vec2 q = vUv - 0.5; s *= 1.0 - dot(q, q) * uColor.w;
  gl_FragColor = vec4(clamp(s, 0.0, 1.0), 1.0);
}`;

/* las firmas (14‑dic). tinta: su color, fuerza (0,5 era la de antes), propia (cuánto toma del color de lo que bordea) y grosor (en
   píxeles); sat, con, gamma, luz y sombra: el color; tono: [el color de las sombras, el de las luces] y tonoF, cuánto; papel: [el
   blanco, el negro] y papelF, cuánto; bruma: [cerca, lejos], brumaD: [empieza, llena] en metros más allá del foco, y brumaF,
   cuánta; sel: [croma desde, croma hasta, la saturación de lo demás]; vin: la viñeta. La clásica es la de antes, igualita */
const hex = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
const NADA = { grad: ['#000000', '#555555', '#aaaaaa', '#ffffff'], gradF: 0, gradSalva: 0, tono: ['#000000', '#ffffff'], tonoF: [0, 0], papel: ['#ffffff', '#000000'], papelF: 0, bruma: ['#000000', '#000000'], brumaD: [100, 600], brumaF: 0, sel: [0, 0.01, 1] };
export const FIRMAS = {
  clasica: { ...NADA, tinta: '#000000', fuerza: 0.5, propia: 0, grosor: 1, sat: 1.12, con: 0.06, gamma: 1, luz: [0.024, 0.012, -0.018], sombra: [-0.014, 0, 0.026], vin: 0.3 },
  /* Run City, la tarde del valle en flor (docs/DIRECCION-VISUAL.md § 4): la tinta verde casi negra, las sombras del verde azulado
     del cerro, las luces del guayacán, el papel de niebla y, a lo lejos, el rosado de la tarde que se vuelve niebla */
  'run-city': { tinta: '#12201b', fuerza: 0.66, propia: 0.45, grosor: 1.15, sat: 1.16, con: 0.09, gamma: 1, luz: [0, 0, 0], sombra: [0, 0, 0], grad: ['#12201b', '#2c5a63', '#d2bb93', '#f6ecd8'], gradF: 0.4, gradSalva: 0.55, tono: ['#1f5a5c', '#ffd49a'], tonoF: [0.32, 0.2], papel: ['#eef1e8', '#12201b'], papelF: 0, bruma: ['#e9879f', '#eef1e8'], brumaD: [60, 620], brumaF: 0.24, sel: [0, 0.01, 1], vin: 0.26 },
  /* EnCicla, el domingo de ciclovía: el azul de noche de su interfaz en la tinta, más gruesa como el trazo de su mapa 2D; colores
     vivos y claros, las sombras azules y las luces de ámbar y, a lo lejos, el cielo de la mañana */
  encicla: { tinta: '#0a2342', fuerza: 0.78, propia: 0.2, grosor: 1.6, sat: 1.34, con: 0.1, gamma: 0.94, poster: [5, 0.7], luz: [0, 0, 0], sombra: [0, 0, 0], grad: ['#0a2342', '#2a5a92', '#f0d9a0', '#fff8e6'], gradF: 0.34, gradSalva: 0.6, tono: ['#3a4fa0', '#ffd25a'], tonoF: [0.4, 0.16], papel: ['#f4efd8', '#0a2342'], papelF: 0, bruma: ['#8fd6f5', '#dfe9f5'], brumaD: [80, 760], brumaF: 0.2, sel: [0, 0.01, 1], vin: 0.2 },
  /* El Metro, su plano: la tinta del azul de su interfaz, fina como un dibujo técnico; las sombras en ese azul, la ciudad en calma y
     con todo su color lo que lo tiene fuerte (las líneas, los trenes); a lo lejos, la cordillera azul de su panorámica */
  metro: { tinta: '#13253a', fuerza: 0.58, propia: 0.15, grosor: 1, sat: 1.1, con: 0.12, gamma: 1, luz: [0, 0, 0], sombra: [0, 0, 0], grad: ['#13253a', '#566676', '#c3ccd3', '#f1ece0'], gradF: 0.38, gradSalva: 0.85, tono: ['#28466a', '#f1ece0'], tonoF: [0.15, 0.05], papel: ['#e8ecef', '#13253a'], papelF: 0, bruma: ['#7f9fbf', '#d6ecf3'], brumaD: [50, 560], brumaF: 0.3, sel: [0.14, 0.38, 0.6], vin: 0.14 }
};

export class Acabado {
  constructor(render, { calidad = 'media', activo = true, firma = 'run-city' } = {}) {
    this.extra = 0;   /* cuánto hay del cielo abierto (_medir): empieza en 0 y sube solo si al equipo le sobra */
    this.r = render; this.activo = !!(activo && calidad !== 'baja' && render.capabilities.isWebGL2); this.tinta = 1;
    if (!this.activo) return;
    const flotante = render.extensions.has('EXT_color_buffer_half_float') || render.extensions.has('EXT_color_buffer_float');
    const dt = new THREE.DepthTexture(2, 2); dt.type = THREE.UnsignedIntType;
    this.rt = new THREE.WebGLRenderTarget(2, 2, { type: flotante ? THREE.HalfFloatType : THREE.UnsignedByteType, samples: calidad === 'alta' ? 4 : 2, depthTexture: dt });
    this.mat = new THREE.ShaderMaterial({
      uniforms: { tColor: { value: this.rt.texture }, tDepth: { value: dt }, uTexel: { value: new THREE.Vector2(0.5, 0.5) }, uNear: { value: 0.5 }, uFar: { value: 2000 }, uTinta: { value: 1 }, uOrto: { value: 0 }, uEsc: { value: 140 }, uDia: { value: 1 },
        uTintaC: { value: new THREE.Vector3() }, uTintaF: { value: new THREE.Vector3() }, uColor: { value: new THREE.Vector4() }, uLuz: { value: new THREE.Vector3() }, uSombra: { value: new THREE.Vector3() },
        uBrumaA: { value: new THREE.Vector3() }, uBrumaB: { value: new THREE.Vector3() }, uBrumaD: { value: new THREE.Vector3() }, uSel: { value: new THREE.Vector3() },
        uSombraC: { value: new THREE.Vector3() }, uLuzC: { value: new THREE.Vector3() }, uPapel: { value: new THREE.Vector3() }, uNegro: { value: new THREE.Vector3() }, uTono: { value: new THREE.Vector3() },
        uG0: { value: new THREE.Vector3() }, uG1: { value: new THREE.Vector3() }, uG2: { value: new THREE.Vector3() }, uG3: { value: new THREE.Vector3() }, uGrad: { value: new THREE.Vector2() }, uPoster: { value: new THREE.Vector2() }, uCom: { value: new THREE.Vector4(0, 0, 4, 0) },
        uDet: { value: new THREE.Vector4(0.9, 0.8, 0.45, 0) }, uOjo: { value: new THREE.Vector4(1, 1, 1, 0) }, uArriba: { value: new THREE.Vector3(0, 1, 0) }, uSolV: { value: new THREE.Vector3(0, 1, 0) }, uAire: { value: new THREE.Vector4(0, 0, 0, 14) }, uAireC: { value: new THREE.Vector3(1, 1, 1) },
        tVolumen: { value: null }, uHayVol: { value: 0 }, uVista: { value: new THREE.Matrix4() }, uAntes: { value: new THREE.Matrix4() }, uMov: { value: new THREE.Vector4() }, uSolG: { value: new THREE.Vector4() }, uHoraC: { value: new THREE.Vector3(1, 1, 1) }, ...NUBES },
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: FRAG, depthTest: false, depthWrite: false
    });
    this.rtO = new THREE.WebGLRenderTarget(2, 2, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); this.mat.uniforms.tOclusion = { value: this.rtO.texture };
    this.matO = new THREE.ShaderMaterial({ uniforms: Object.fromEntries(['tColor', 'tDepth', 'uTexel', 'uNear', 'uFar', 'uOrto', 'uOjo'].map(k => [k, this.mat.uniforms[k]])), vertexShader: this.mat.vertexShader, fragmentShader: FRAG_OCLUSION, depthTest: false, depthWrite: false });
    /* la luz con volumen */
    ruido(); const u = this.mat.uniforms;
    this.rtV = new THREE.WebGLRenderTarget(2, 2, { depthBuffer: false, type: this.rt.texture.type }); u.tVolumen.value = this.rtV.texture;
    this.matV = new THREE.ShaderMaterial({ uniforms: { ...Object.fromEntries(['tDepth', 'uNear', 'uFar', 'uOrto', 'uOjo', 'uVista'].map(k => [k, u[k]])), uSolMapa: { value: null }, uSolM: { value: new THREE.Matrix4() }, uSolW: { value: new THREE.Vector3(0, 1, 0) }, uSolP: { value: new THREE.Vector3() }, uVol: { value: new THREE.Vector4() }, uSolC: { value: new THREE.Color() },
      uLam: { value: [0, 1, 2, 3].map(() => new THREE.Vector4()) }, uPasosV: { value: calidad === 'alta' ? 14 : 9 } }, vertexShader: this.mat.vertexShader, fragmentShader: FRAG_VOLUMEN, depthTest: false, depthWrite: false });
    this._vp = new THREE.Matrix4(); this._ivp = new THREE.Matrix4(); this._hayAntes = false; this._foco = new THREE.Vector3(); this._w = new THREE.Vector3();
    const q = this.cuadro = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mat); q.frustumCulled = false;
    this.escena = new THREE.Scene(); this.escena.add(q); this.cam = new THREE.Camera();
    this.ponerFirma(firma);
  }
  /* la firma del juego (FIRMAS); una que no existe deja la de Run City */
  ponerFirma(nombre) {
    const f = FIRMAS[nombre] || FIRMAS['run-city']; this.firma = FIRMAS[nombre] ? nombre : 'run-city';
    if (!this.mat) return;
    const u = this.mat.uniforms;
    u.uTintaC.value.set(...hex(f.tinta)); u.uTintaF.value.set(f.fuerza, f.propia, f.grosor);
    u.uColor.value.set(f.sat, f.con, f.gamma, f.vin); u.uLuz.value.set(...f.luz); u.uSombra.value.set(...f.sombra);
    u.uBrumaA.value.set(...hex(f.bruma[0])); u.uBrumaB.value.set(...hex(f.bruma[1])); u.uBrumaD.value.set(f.brumaD[0], f.brumaD[1], f.brumaF);
    u.uSel.value.set(...f.sel); u.uSombraC.value.set(...hex(f.tono[0])); u.uLuzC.value.set(...hex(f.tono[1])); u.uPapel.value.set(...hex(f.papel[0])); u.uNegro.value.set(...hex(f.papel[1]));
    u.uTono.value.set(f.tonoF[0], f.tonoF[1], f.papelF);
    for (let k = 0; k < 4; k++) u['uG' + k].value.set(...hex(f.grad[k])); u.uGrad.value.set(f.gradF, f.gradSalva); u.uPoster.value.set(...(f.poster || [0, 0]));
  }
  /* 25‑dic: la edición de la temporada (contenido/run-city/temporadas.json): la tinta, la mezcla de color, la trama y los cortes de
     luz. Va encima de la firma de Run City y cambia con la historia o con lo que elija el jugador */
  ponerEdicion(e) {
    this.edicion = e?.id || null; if (!this.mat || !e) return;
    const u = this.mat.uniforms, T = hex(e.tinta), L = hex(e.luz), G = hex(e.golpe), P = hex(e.papel), mez = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
    u.uTintaC.value.set(...T); u.uTintaF.value.set(0.82, 0.25, 1.45);
    u.uG0.value.set(...T); u.uG1.value.set(...mez(T, G, 0.5)); u.uG2.value.set(...mez(P, L, 0.4)); u.uG3.value.set(...P); u.uGrad.value.set(0.42, 0.5);
    u.uCom.value.set(e.trama || 0, e.raya || 0, (e.talla || 4) * this.r.getPixelRatio() * 1.25, 0); u.uPoster.value.set(e.corte ? e.corte + 2 : 0, e.corte ? 0.3 : 0); this._talla = e.talla || 4;
  }
  /* 25‑dic: el aire de este cuadro (ambiente.js): hacia dónde está el sol, el color del horizonte y cuánta neblina baja hay. y: el suelo
     del jugador. De mañana y de tarde se nota; a mediodía casi no */
  aire(a, y = 0) {
    if (!this.mat || !a) return;
    const u = this.mat.uniforms, crep = Math.exp(-Math.pow((a.altura ?? 1) / 0.3, 2)), dia = a.dia ?? 1;
    this._sol = a.dir; u.uAireC.value.set(...[a.hor.r, a.hor.g, a.hor.b].map(v => Math.pow(Math.min(1, Math.max(0, v)), 1 / 2.2)));
    u.uAire.value.set(y, 0.16 + 0.3 * crep * dia + 0.4 * (a.neblina || 0), dia * (0.15 + 0.75 * crep) * (1 - 0.8 * Math.max(a.nubes || 0, a.neblina || 0)), 12 + 14 * (a.neblina || 0));
  }
  _ojo(camara) {
    const u = this.mat.uniforms, e = camara.matrixWorldInverse.elements;
    if (camara.isPerspectiveCamera) { const t = Math.tan(camara.fov * Math.PI / 360) / (camara.zoom || 1); u.uOjo.value.set(t * camara.aspect, t, 0.5 / t, camara.position.y); }
    else u.uOjo.value.set(1, 1, (camara.zoom || 1) / Math.max(1, camara.top - camara.bottom), camara.position.y);
    u.uArriba.value.set(e[4], e[5], e[6]);
    if (this._sol) u.uSolV.value.set(this._sol.x, this._sol.y, -this._sol.z).transformDirection(camara.matrixWorldInverse);
  }
  /* 29‑dic · lo que necesita la luz con volumen, el desenfoque de movimiento y la sombra de las nubes, una vez por cuadro. amb: el ambiente;
     foco: el jugador en la escena; movimiento: cuánto desenfoque (0 con «menos movimiento», en la pausa y en la portada); dt: el cuadro */
  escenario(amb, foco, { movimiento = 0, dt = 1 / 60 } = {}) {
    if (!this.mat || !this.activo) return;
    const u = this.mat.uniforms, v = this.matV.uniforms, dia = amb.dia, crep = Math.exp(-Math.pow(amb.altura / 0.34, 2)), libre = (1 - 0.85 * amb.nubes), S = amb.sol;
    this._foco.copy(foco); this._mov = movimiento * Math.min(1, (1 / 60) / Math.max(dt, 1 / 120));
    const sombras = S.castShadow && S.shadow.map && this.r.shadowMap.enabled;
    v.uSolMapa.value = sombras ? S.shadow.map.texture : null; v.uSolM.value = S.shadow.matrix; v.uSolW.value.set(amb.dir.x, amb.dir.y, -amb.dir.z); v.uSolC.value.copy(S.color);
    v.uVol.value.set(sombras ? dia * libre * (0.03 + 0.15 * crep) + 0.08 * amb.neblina * dia : 0, foco.y, 9 + 8 * amb.neblina, dia * libre * (0.05 + 0.11 * crep));
    const n = amb.noche, L = v.uLam.value;
    for (let i = 0; i < 4; i++) { const l = i < 3 ? amb.faroles[i] : amb.farola; if (l) L[i].set(l.position.x, l.position.y, l.position.z, l.intensity * n * (i < 3 ? 0.0016 : 0.0006) * (1 + 1.6 * amb.neblina + 0.8 * amb.lluvia)); else L[i].w = 0; }
    this._vol = v.uVol.value.x > 0.004 || v.uVol.value.w > 0.004 || L.some(l => l.w > 0.002);
    u.uHoraC.value.set(1 + 0.05 * crep * dia - 0.07 * n, 1 - 0.012 * crep * dia - 0.015 * n, 1 - 0.07 * crep * dia + 0.09 * n);
    const y = Math.max(0.25, amb.dir.y); u.uSolG.value.set(amb.dir.x / y, -amb.dir.z / y, 0, 0);
  }
  tam() { }   /* el tamaño sale del lienzo en cada cuadro */
  /* dibuja la escena con el acabado (la tinta usa el cerca y el lejos de la cámara; en una cámara paralela, la profundidad es lineal).
     tinta: cuánta tinta en este cuadro (por omisión, this.tinta) */
  dibujar(escena, camara, tinta = this.tinta) {
    const r = this.r;
    if (this._pre && this._avanzar(this._pre, escena, camara, this.activo && this.rt ? this.rt : null)) this._pre = null;
    if (!this.activo || !(camara.isPerspectiveCamera || camara.isOrthographicCamera)) { r.render(escena, camara); return; }
    const W = r.domElement.width, H = r.domElement.height;
    if (this.rt.width !== W || this.rt.height !== H) { this.rt.setSize(W, H); this.rtO.setSize(W >> 1, H >> 1); this.rtV.setSize(Math.max(1, W >> 2), Math.max(1, H >> 2)); this.mat.uniforms.uTexel.value.set(1 / W, 1 / H); }
    if (this._talla) this.mat.uniforms.uCom.value.z = this._talla * r.getPixelRatio() * 1.25;   /* la resolución dinámica no cambia el tamaño del punto */
    const u = this.mat.uniforms; u.uNear.value = camara.near; u.uFar.value = camara.far; u.uTinta.value = tinta; u.uOrto.value = camara.isOrthographicCamera ? 1 : 0;
    /* cuánto es de día, por el color del horizonte (la bruma de la escena, que sigue la hora en los tres juegos): de noche, la bruma
       de la firma se apaga */
    const h = escena.fog?.color; u.uDia.value = h ? Math.min(1, Math.max(0, (0.2126 * h.r + 0.7152 * h.g + 0.0722 * h.b - 0.03) / 0.27)) : 1;
    /* las cuentas del cuadro (render.info: llamadas de dibujo y triángulos, que leen el diagnóstico y las pruebas): las de la escena,
       como las cuenta three.js (reinicia después del pase de las sombras, que no entra), más la del pase. Sin esto, el render() del
       pase las reiniciaba y quedaban en una llamada */
    const prev = r.getRenderTarget(), info = r.info, auto = info.autoReset;
    r.setRenderTarget(this.rt); r.render(escena, camara); r.setRenderTarget(prev); this._ojo(camara);
    /* el cuadro anterior, visto desde este: la matriz lleva un punto de la vista de ahora a la imagen de antes */
    const V = camara.matrixWorld, m = this._vp.multiplyMatrices(camara.projectionMatrix, camara.matrixWorldInverse), detalle = u.uDet.value.x > 0;
    u.uVista.value.copy(V); this._w.copy(this._foco).applyMatrix4(camara.matrixWorldInverse);
    const salto = this._ojoAntes ? this._ojoAntes.distanceTo(camara.position) : 99; (this._ojoAntes ||= new THREE.Vector3()).copy(camara.position);
    u.uMov.value.set(this._w.x, this._w.y, this._w.z, detalle && this._hayAntes && salto < 6 && !u.uOrto.value ? (this._mov || 0) * this.extra : 0);
    u.uAntes.value.multiplyMatrices(this._ivp, V); this._ivp.copy(m); this._hayAntes = true;
    this._subir(); const vol = detalle && this.extra > 0 && this._vol && !u.uOrto.value; u.uHayVol.value = vol ? this.extra : 0;
    if (vol) { const P = this.matV.uniforms; this._w.copy(P.uSolW.value).multiplyScalar(1000).add(camara.position); const w = this._w.applyMatrix4(camara.matrixWorldInverse); const frente = w.z < 0; this._w.applyMatrix4(camara.projectionMatrix); P.uSolP.value.set(this._w.x * 0.5 + 0.5, this._w.y * 0.5 + 0.5, frente && Math.abs(this._w.x) < 1.8 && Math.abs(this._w.y) < 1.8 ? 1 : 0); }
    info.autoReset = false;
    try {
      if (vol) { this.cuadro.material = this.matV; r.setRenderTarget(this.rtV); r.render(this.escena, this.cam); r.setRenderTarget(prev); this.cuadro.material = this.mat; }
      if (u.uDet.value.x > 0) { this.cuadro.material = this.matO; r.setRenderTarget(this.rtO); r.render(this.escena, this.cam); r.setRenderTarget(prev); this.cuadro.material = this.mat; }
      r.render(this.escena, this.cam);
    } finally { info.autoReset = auto; }
    this._medir();
    if (this._aDirecto) this._prepararDirecto(escena, camara);
  }
  /* (22‑dic, Fase 3) lo que la portada no muestra (la gente, la calle viva, la lluvia, las estrellas, la utilería…) armaba su programa
     de sombreado el primer cuadro en que aparecía, ya jugando: un tirón por cada cosa nueva. Desde la portada se van pidiendo todos,
     con el mismo lienzo con que se dibujan (el del acabado o la pantalla) y sin dibujar nada.
     (25‑dic) De a uno por cuadro: pedidos de una sola vez, en un equipo lento eran un cuadro de 15 s (medido en el emulador) y el
     botón no respondía. Devuelve cuántos materiales quedan en la cola */
  precalentar(escena) { this._pre = { cola: this._cola(escena), va: null }; return this._pre.cola.length; }
  /* un objeto por cada material y forma de dibujarse (suelto, en serie, con color por copia): los demás usan el mismo programa */
  _cola(escena) {
    const vistos = new Set(), cola = [];
    escena.traverse(o => {
      if (!(o.isMesh || o.isPoints || o.isLine || o.isSprite) || !o.material) return;
      const k = [].concat(o.material).map(m => m.uuid).join() + (o.isInstancedMesh ? 'i' : '') + (o.instanceColor ? 'c' : '') + (o.receiveShadow ? 's' : '');
      if (!vistos.has(k)) { vistos.add(k); cola.push(o); }
    });
    return cola;
  }
  /* un paso de la cola: espera a que el último programa esté listo y pide el siguiente. Verdadero cuando ya no queda ninguno */
  _avanzar(p, escena, camara, destino) {
    const r = this.r, t = performance.now();
    if (p.va) {
      if (r.extensions.has('KHR_parallel_shader_compile')) { if (!p.va.isReady() && t - p.t < 5000) return false; }
      else p.va.getUniforms();   /* sin esa extensión se arma aquí, pero uno solo */
      p.va = null;
    }
    const prev = r.getRenderTarget(), n = r.info.programs.length;
    r.setRenderTarget(destino);
    try {
      while (p.cola.length && performance.now() - t < 6) {
        const o = p.cola.shift(); r.compile(o, camara, escena);
        if (r.info.programs.length > n) { p.va = r.info.programs[r.info.programs.length - 1]; p.t = t; break; }
      }
    } catch { p.cola.length = 0; p.va = null; /* lo que falte se arma al aparecer */ }
    finally { r.setRenderTarget(prev); }
    return !p.cola.length && !p.va;
  }
  /* (14‑dic, A8) dibujar directo cambia el programa de sombreado de cada material (la pantalla va en sRGB y el lienzo del acabado en
     lineal), y armarlos todos en el cuadro del cambio era el tirón más largo de la sesión (unos 600 ms a CPU 4×, 22 programas). Se
     piden antes, de a uno por cuadro (_avanzar), y se sigue con el acabado hasta que estén todos */
  _prepararDirecto(escena, camara) {
    this._pre = null;
    this._dir ||= { cola: this._cola(escena), va: null };
    if (!this._avanzar(this._dir, escena, camara, null)) return;
    this.activo = false; this.rt.dispose(); this.rtO.dispose(); this.rtV.dispose(); this.paso = 'directo'; this._aDirecto = false; this._dir = null;
  }
  /* (9‑dic, la flexibilidad y la R10 del plan: «nada se siente lento») el acabado se acomoda al teléfono. Si el cuadro típico (la
     mediana de una ventana de 2 s) pasa de 45 ms, primero suelta la oclusión y el resplandor, después el antialias y, si sigue lento, se apaga y se dibuja directo, como en
     la calidad baja. No vuelve en la sesión (así no titila). La carga (los primeros 3 s) y las pausas largas (la pestaña oculta) no
     cuentan. this.paso dice en qué va: 'completo', 'sin detalle', 'sin antialias' o 'directo' */
  /* (29‑dic) el cielo abierto entra por etapas: la luz con volumen, el desenfoque, el espejo, las nubes con todos sus pasos y el mapa de
     entorno no están al arrancar. En el Android simulado, todo junto en los primeros cuadros dejaba el teléfono sin responder. Cuando la
     mediana de una ventana es de 30 ms o menos, se pide el programa que falta y, al segundo y medio, suben en otro segundo y medio sin que
     se note el cambio. Si con ellos pasa de 45 ms, son lo primero que se suelta, y no vuelven */
  _subir() {
    if (!this._sube) { if (this.extra > 0) this.extra = 0; return; }
    const t = performance.now();
    if (!this._tSube) { this._tSube = t; this.cuadro.material = this.matV; try { this.r.compile(this.escena, this.cam); } catch { /* se arma al dibujar */ } this.cuadro.material = this.mat; }
    this.extra = Math.min(1, Math.max(0, (t - this._tSube - 1500) / 1500));
  }
  /* un cuadro que no se dibujó (FondoQuieto): no cuenta como lento */
  saltado() { if (this._t0 !== undefined) this._t = performance.now(); }
  _medir() {
    const t = performance.now();
    if (this._t0 === undefined) { this._t0 = this._t = t; this._v = []; this.paso = 'completo'; return; }
    const dt = t - this._t; this._t = t;
    /* (26‑dic) un cuadro de más de 1 s suelto es un tropiezo (otra pestaña, una carga) y no cuenta; cuatro seguidos son el equipo: antes
       tampoco contaban, y justo el más lento nunca soltaba nada */
    this._largos = dt > 1000 ? (this._largos || 0) + 1 : 0;
    if (!this.activo || (dt > 1000 && this._largos < 4) || t - this._t0 < 3000) return;
    const v = this._v; v.push(dt); let suma = 0; for (const x of v) suma += x;
    if (suma < 2000 || v.length < (this._largos ? 2 : 12)) return;
    v.sort((x, y) => x - y); const mediana = v[v.length >> 1]; v.length = 0;
    if (mediana <= 30 && !this._sube && !this._noSube && this.paso === 'completo') this._sube = true;
    if (mediana <= 45) return;
    if (this._sube) { this._sube = false; this._noSube = true; this.extra = 0; return; }
    this._noSube = true;
    if (this.paso === 'completo') { this.paso = 'sin detalle'; this.mat.uniforms.uDet.value.set(0, 0, 0.45, 0); NUBES.uNube.value.w = 0; this.rtO.dispose(); this.rtV.dispose();   /* 25‑dic: primero se sueltan la oclusión, el resplandor y el relieve */
      if (mediana > 120 && this.rt.samples > 0) { this.rt.samples = 0; this.rt.dispose(); this.paso = 'sin antialias'; } }   /* muy lejos de dar: también el antialias, de una vez */
    else if (this.rt.samples > 0) { this.rt.samples = 0; this.rt.dispose(); this.paso = 'sin antialias'; }
    else this._aDirecto = true;   // (14‑dic, A8) se apaga cuando sus sombreadores para la pantalla estén listos (_prepararDirecto)
  }
}
/* 25‑dic: cuándo se redibuja un fondo quieto, el de la pausa detrás de un panel. A lo sumo cada 200 ms, y nunca más de la quinta parte
   del tiempo: si el último dibujo atascó el teléfono 400 ms, espera 1,6 s (con un tope de 2 s). Si el lienzo cambió de tamaño se dibuja
   de una vez, porque el navegador lo borra. Con quieto = false siempre se dibuja */
export class FondoQuieto {
  constructor() { this.t = -Infinity; this.costo = 0; this.dibujado = false; this.talla = ''; }
  dibuja(ahora, quieto, talla = '') {
    if (this.dibujado) { this.costo = ahora - this.t; this.dibujado = false; }   /* de ese dibujo al cuadro siguiente: lo que costó */
    if (quieto && talla === this.talla && ahora - this.t < Math.min(2000, Math.max(200, this.costo * 5))) return false;
    this.t = ahora; this.dibujado = true; this.talla = talla; return true;
  }
}
