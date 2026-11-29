/* Motor City 6 · render/vias.js — el asfalto de las vías y las ciclorrutas, sin texturas: el grano del asfalto, el bordillo
   de concreto a cada lado, las líneas (la del centro discontinua, las de borde continuas) y las cebras antes de los cruces
   con semáforo o paso de cebra. Las líneas se apagan en los cruces (los primeros y últimos metros de cada tramo), como en
   una calle de verdad. Es la señalización horizontal de una vía real (no es arte pintado en el suelo).
   Atributo (lo pone mundo/sectores-3d.js): aVia = (metros a lo largo, lado de −1 a 1, largo del tramo, cebras: 1 al
   empezar, 2 al terminar, 3 las dos). Opciones: { ciclovia } para la ciclorruta (líneas blancas, sin amarilla). */

/* el largo del tramo y sus cebras van sin interpolar («flat»): son del tramo, no del punto */
const VERTICE = /* glsl */`
attribute vec4 aVia;
varying vec2 vVia; flat varying vec2 vViaTramo; varying vec3 vViaMundo;`;
const FRAGMENTO = /* glsl */`
varying vec2 vVia; flat varying vec2 vViaTramo; varying vec3 vViaMundo;
float viaBanda(float f, float a, float b, float w) { return smoothstep(a - w, a + w, f) * (1.0 - smoothstep(b - w, b + w, f)); }
float viaHash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float viaRuido(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(viaHash(i), viaHash(i + vec2(1.0, 0.0)), f.x), mix(viaHash(i + vec2(0.0, 1.0)), viaHash(i + vec2(1.0, 1.0)), f.x), f.y); }`;
const PATRON = (ciclovia) => /* glsl */`
  {
    float s = vVia.x, t = vVia.y, largo = max(vViaTramo.x, 0.01), cebras = vViaTramo.y;
    float ps = max(fwidth(s), 1e-4), pt = max(fwidth(t), 1e-4);
    float lejos = clamp(max(ps * 3.0, pt * 8.0) - 0.4, 0.0, 1.0);
    /* el grano y las manchas del asfalto */
    float grano = viaRuido(vViaMundo.xz * 1.3) * 0.6 + viaRuido(vViaMundo.xz * 0.21) * 0.4;
    vec3 color = diffuseColor.rgb * (0.9 + 0.16 * grano);
    /* el desgaste por donde pasan las ruedas */
    color *= 1.0 - 0.06 * (viaBanda(abs(t), 0.22, 0.42, pt) );
    float cruce = 1.0 - step(7.0, s) * step(s, largo - 7.0);        /* cerca de los extremos: el cruce, sin líneas */
    vec3 blanco = vec3(0.86, 0.86, 0.82), amarillo = vec3(0.86, 0.68, 0.22);
    ${ciclovia ? `
    /* la ciclorruta: líneas blancas de borde y la del centro discontinua (2 m de 4) */
    float borde = viaBanda(abs(t), 0.84, 0.9, pt) * (1.0 - cruce);
    float centro = viaBanda(t, -0.025, 0.025, pt) * step(fract(s / 4.0), 0.5) * (1.0 - cruce);
    color = mix(color, blanco, max(borde, centro) * (1.0 - lejos * 0.6));` : `
    /* la vía: bordillo de concreto, líneas blancas de borde, la amarilla discontinua del centro (3 m de 8) y las cebras */
    float bordillo = viaBanda(abs(t), 0.955, 1.01, pt);
    float borde = viaBanda(abs(t), 0.86, 0.885, pt) * (1.0 - cruce);
    float centro = viaBanda(t, -0.018, 0.018, pt) * step(fract(s / 8.0), 0.375) * (1.0 - cruce);
    float zona = (mod(cebras, 2.0) > 0.5 ? viaBanda(s, 2.5, 6.0, ps) : 0.0) + (cebras > 1.5 ? viaBanda(largo - s, 2.5, 6.0, ps) : 0.0);
    float cebra = zona * viaBanda(fract(t * 4.2), 0.0, 0.55, pt * 4.2) * step(abs(t), 0.86);
    color = mix(color, amarillo, centro * (1.0 - lejos * 0.5));
    color = mix(color, blanco, max(borde, cebra) * (1.0 - lejos * 0.5));
    color = mix(color, vec3(0.62, 0.61, 0.58), bordillo);`}
    diffuseColor.rgb = color;
  }`;

/** Pone el asfalto y la señalización en un material estándar. Devuelve el mismo material. */
export function aplicarVias(material, { ciclovia = false } = {}) {
  if (!material || material.userData.vias) return material;
  material.userData.vias = true;
  const previo = material.onBeforeCompile;
  material.onBeforeCompile = (sh, r) => {
    previo?.call(material, sh, r);
    sh.vertexShader = VERTICE + '\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      vVia = aVia.xy; vViaTramo = aVia.zw; vViaMundo = (modelMatrix * vec4(transformed, 1.0)).xyz;`);
    sh.fragmentShader = FRAGMENTO + '\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + PATRON(ciclovia));
  };
  const clave = material.customProgramCacheKey?.bind(material);
  material.customProgramCacheKey = () => (clave ? clave() : '') + (ciclovia ? '|ciclovia' : '|via');
  material.needsUpdate = true;
  return material;
}

/** El suelo natural: el pasto o la tierra con manchas suaves (más claro y más oscuro), para que no se vea de un solo color. */
export function aplicarSuelo(material) {
  if (!material || material.userData.suelo) return material;
  material.userData.suelo = true;
  const previo = material.onBeforeCompile;
  material.onBeforeCompile = (sh, r) => {
    previo?.call(material, sh, r);
    sh.vertexShader = 'varying vec3 vSueloMundo;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      vSueloMundo = (modelMatrix * vec4(transformed, 1.0)).xyz;`);
    sh.fragmentShader = `varying vec3 vSueloMundo;
float sueloHash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float sueloRuido(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(sueloHash(i), sueloHash(i + vec2(1.0, 0.0)), f.x), mix(sueloHash(i + vec2(0.0, 1.0)), sueloHash(i + vec2(1.0, 1.0)), f.x), f.y); }
` + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      {
        float n = sueloRuido(vSueloMundo.xz * 0.09) * 0.55 + sueloRuido(vSueloMundo.xz * 0.6) * 0.3 + sueloRuido(vSueloMundo.xz * 3.1) * 0.15;
        diffuseColor.rgb *= 0.84 + 0.3 * n;
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.06, 1.0, 0.86), smoothstep(0.55, 0.8, sueloRuido(vSueloMundo.xz * 0.04)));   /* parches más secos */
      }`);
  };
  const clave = material.customProgramCacheKey?.bind(material);
  material.customProgramCacheKey = () => (clave ? clave() : '') + '|suelo';
  material.needsUpdate = true;
  return material;
}
