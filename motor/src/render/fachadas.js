/* Motor City 6 · render/fachadas.js — las fachadas de los edificios, sin texturas, con arquitectura que se cree:
   - el zócalo: de la base (que en ladera queda enterrada) hasta el suelo de la planta baja, en concreto o piedra; en la
     ladera de abajo se ve alto, como en las lomas de Medellín;
   - la planta baja (4 m): locales con cortina metálica, puertas, vitrinas o portones según el estilo, con su dintel;
   - los pisos (3 m): ventanas con marco y alféizar, centradas en cada pared (nunca cortadas en una esquina), la losa a la
     vista en el ladrillo y balcones en algunos;
   - el remate: la cornisa y el antepecho, con su línea de sombra;
   - el ladrillo a la vista (hiladas con su mortero), el revoque, el vidrio de las oficinas, las casas y las bodegas;
   - los techos: teja en las casas a dos aguas y concreto en las terrazas;
   - una sombra de contacto falsa al pie de los muros (oclusión ambiental barata).
   De lejos, cuando un detalle ocupa pocos píxeles, se promedia a su tono: no hay moiré ni parpadeo.
   Se hace en el sombreador con la posición del mundo, así que sirve para los edificios fusionados por sector y no pesa en
   la memoria. Atributos (los pone mundo/sectores-3d.js):
     aFachada = (base, tope, suelo de la planta baja, estilo + semilla en la fracción)
     aPared   = (distancia a lo largo de la pared desde su esquina, largo de la pared); en el techo, (0, 0)
   Estilos: 0 revoque · 1 ladrillo · 2 vidrio (oficinas) · 3 casa · 4 bodega.
   Convive con render/oclusion.js (que encadena este onBeforeCompile) y se vuelve a aplicar en su copia fantasma. */

export const ESTILOS_FACHADA = Object.freeze({ revoque: 0, ladrillo: 1, vidrio: 2, casa: 3, bodega: 4 });

/* lo de cada edificio y cada pared va sin interpolar («flat»): interpolado llega con un error de una millonésima, y el azar
   de las bahías (cortina o vidrio, local o puerta) lo vuelve un valor distinto en cada píxel: un granulado */
const VERTICE = /* glsl */`
attribute vec4 aFachada; attribute vec2 aPared;
varying vec3 vFachMundo; varying vec3 vFachNormal; flat varying vec4 vFachada; varying float vParedU; flat varying float vParedL;`;
const FRAGMENTO = /* glsl */`
varying vec3 vFachMundo; varying vec3 vFachNormal; flat varying vec4 vFachada; varying float vParedU; flat varying float vParedL;
float fachBanda(float f, float a, float b, float w) { return smoothstep(a - w, a + w, f) * (1.0 - smoothstep(b - w, b + w, f)); }
float fachHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
/* una caja de marco: 1 dentro del vano, con su borde suave al tamaño de un píxel */
float fachVano(vec2 q, vec2 a, vec2 b, vec2 w) { return fachBanda(q.x, a.x, b.x, w.x) * fachBanda(q.y, a.y, b.y, w.y); }`;
const PATRON = /* glsl */`
  if (vFachada.y > vFachada.x + 0.5) {
    vec3 nrm = normalize(vFachNormal);
    float estilo = floor(vFachada.w + 0.01), semilla = floor(fract(vFachada.w) * 64.0 + 0.5) / 64.0;
    vec3 muro = diffuseColor.rgb;
    float y = vFachMundo.y, tope = vFachada.y, suelo = vFachada.z;
    if (abs(nrm.y) < 0.5) {
      /* ---- la pared ---- */
      float largo = max(vParedL, 0.01), u = vParedU;
      float px = max(fwidth(u), 1e-4), py = max(fwidth(y), 1e-4);
      /* de lejos o de canto (cuando una ventana ocupa pocos píxeles en cualquier dirección) el detalle se vuelve su tono
         promedio, estable: como una textura con mipmaps. Sin esto, lo que varía por bahía titila y se ve granulado */
      float lejos = clamp(max((px - 0.1) / 0.22, (py - 0.1) / 0.22), 0.0, 1.0);
      vec3 color = muro;
      /* el ladrillo a la vista: hiladas de 7,5 cm y piezas de 25 cm, trabadas; el mortero un poco más claro */
      if (estilo > 0.5 && estilo < 1.5) {
        float fila = floor(y / 0.075), bx = u / 0.25 + 0.5 * mod(fila, 2.0);
        float pieza = fachHash(vec2(floor(bx), fila));
        float mortero = 1.0 - fachBanda(fract(y / 0.075), 0.12, 1.0, py / 0.075) * fachBanda(fract(bx), 0.05, 1.0, px / 0.25);
        vec3 ladrillo = muro * (0.88 + 0.22 * pieza);
        float cerca = 1.0 - clamp((max(px, py) - 0.008) / 0.016, 0.0, 1.0);   /* las hiladas solo se dibujan si caben en pantalla */
        color = mix(muro, mix(ladrillo, muro * 1.18 + 0.04, mortero * 0.8), cerca);
      }
      vec3 concreto = mix(muro, vec3(0.55, 0.54, 0.51), 0.72);
      vec3 vidrio = vec3(0.13, 0.17, 0.21), cielo = vec3(0.36, 0.45, 0.53);
      vec3 marco = mix(muro, vec3(0.93, 0.92, 0.88), 0.55), alfeizar = vec3(0.80, 0.78, 0.74);
      float h = y - suelo;
      if (y > tope + 0.05) {
        /* el piñón de una casa a dos aguas: muro liso */
      } else if (h < 0.45) {
        /* el zócalo: concreto, con la junta de las placas */
        color = concreto * (0.9 + 0.08 * fachBanda(fract(u / 1.2), 0.0, 0.97, px / 1.2));
      } else {
        /* las bahías: centradas en la pared, con 0,7 m libres en cada esquina */
        float baseBahia = estilo > 1.5 && estilo < 2.5 ? 2.0 : estilo > 3.5 ? 6.0 : 2.9 + 0.5 * semilla;
        float util = max(largo - 1.4, 0.0), nb = max(1.0, floor(util / baseBahia));
        float ancho = util / nb, qb = (u - 0.7) / max(ancho, 0.01), bahia = floor(qb), fx = fract(qb);
        float dentro = step(0.0, qb) * step(qb, nb) * step(1.0, util);
        float wx = px / max(ancho, 0.01);
        float r = fachHash(vec2(bahia + 17.0 * semilla, floor(h / 3.0)));
        if (h < 4.0) {
          /* la planta baja */
          float fy = (h - 0.45) / 3.55, wy = py / 3.55;
          float dintel = fachBanda(h, 3.55, 4.0, py);
          if (estilo > 1.5 && estilo < 2.5) {
            /* vitrinas de oficina: vidrio de piso a dintel, montantes cada bahía */
            float v = fachVano(vec2(fx, fy), vec2(0.04, 0.03), vec2(0.96, 0.92), vec2(wx, wy)) * dentro;
            color = mix(color, mix(vidrio, cielo, fy * 0.6), v);
          } else if (estilo > 3.5) {
            /* bodega: un portón grande cada bahía y una ventana alta */
            float porton = fachVano(vec2(fx, fy), vec2(0.12, 0.0), vec2(0.88, 0.78), vec2(wx, wy)) * dentro;
            float lamas = 0.9 + 0.1 * fachBanda(fract(h / 0.18), 0.0, 0.6, py / 0.18);
            color = mix(color, vec3(0.52, 0.55, 0.56) * lamas, porton);
          } else if (estilo > 2.5) {
            /* casa: la puerta en la primera bahía, ventanas en las demás */
            float puerta = fachVano(vec2(fx, fy), vec2(0.32, 0.0), vec2(0.68, 0.66), vec2(wx, wy)) * dentro * (1.0 - step(0.5, bahia));
            float ventana = fachVano(vec2(fx, fy), vec2(0.22, 0.3), vec2(0.78, 0.72), vec2(wx, wy)) * dentro * step(0.5, bahia);
            color = mix(color, vec3(0.30, 0.20, 0.14), puerta);
            color = mix(color, marco, fachVano(vec2(fx, fy), vec2(0.18, 0.26), vec2(0.82, 0.76), vec2(wx, wy)) * dentro * step(0.5, bahia));
            color = mix(color, mix(vidrio, cielo, (fy - 0.3) * 1.4), ventana);
          } else {
            /* local de barrio: cortina metálica o puerta con ventana, según la bahía */
            float local = step(0.45, r);
            float cortina = fachVano(vec2(fx, fy), vec2(0.08, 0.0), vec2(0.92, 0.8), vec2(wx, wy)) * dentro * local;
            float lamas = 0.86 + 0.14 * fachBanda(fract(h / 0.11), 0.0, 0.55, py / 0.11);
            color = mix(color, vec3(0.66, 0.67, 0.66) * lamas, cortina);
            float puerta = fachVano(vec2(fx, fy), vec2(0.1, 0.0), vec2(0.38, 0.66), vec2(wx, wy)) * dentro * (1.0 - local);
            float ventana = fachVano(vec2(fx, fy), vec2(0.5, 0.28), vec2(0.9, 0.7), vec2(wx, wy)) * dentro * (1.0 - local);
            color = mix(color, vec3(0.28, 0.19, 0.13), puerta);
            color = mix(color, mix(vidrio, cielo, 0.3), ventana);
          }
          color = mix(color, concreto * 1.05, dintel);
        } else if (h > tope - suelo - 0.9) {
          /* el remate: el antepecho y la cornisa con su línea de sombra */
          float cornisa = fachBanda(y, tope - 0.9, tope - 0.72, py);
          color = mix(color * 1.04, concreto * 0.7, cornisa);
        } else {
          /* los pisos: ventanas con marco y alféizar; la losa a la vista en el ladrillo; balcones en algunos */
          float k = floor((h - 4.0) / 3.0), fy = fract((h - 4.0) / 3.0), wy = py / 3.0;
          float an = 0.5 + 0.18 * semilla;                                   /* el ancho de la ventana en su bahía */
          vec2 a = vec2(0.5 - an * 0.5, 0.3), b = vec2(0.5 + an * 0.5, 0.86);
          float hueco = fachVano(vec2(fx, fy), a, b, vec2(wx, wy)) * dentro;
          float conMarco = fachVano(vec2(fx, fy), a - vec2(0.045, 0.03), b + vec2(0.045, 0.03), vec2(wx, wy)) * dentro;
          float alf = fachVano(vec2(fx, fy), vec2(a.x - 0.07, 0.24), vec2(b.x + 0.07, 0.29), vec2(wx, wy)) * dentro;
          float rk = fachHash(vec2(bahia, k + 31.0 * semilla));
          vec3 cristal = rk > 0.82 ? mix(muro, vec3(0.86, 0.80, 0.66), 0.7) : mix(vidrio, cielo, clamp((fy - 0.3) * 1.6, 0.0, 1.0));   /* algunas con cortina */
          if (estilo > 1.5 && estilo < 2.5) { hueco = fachVano(vec2(fx, fy), vec2(0.03, 0.12), vec2(0.97, 0.96), vec2(wx, wy)) * dentro; conMarco = hueco; alf = 0.0; cristal = mix(vidrio, cielo, fy * 0.8); }
          color = mix(color, marco, conMarco);
          color = mix(color, alfeizar, alf);
          color = mix(color, cristal, hueco);
          if (estilo > 0.5 && estilo < 1.5) color = mix(color, concreto * 1.08, fachBanda(fy, 0.0, 0.07, wy));   /* la losa */
          float balcon = step(0.62, fachHash(vec2(bahia * 3.1 + semilla, 7.0))) * dentro * step(estilo, 1.5);
          if (balcon > 0.5) {
            color = mix(color, concreto * 1.12, fachBanda(fy, 0.04, 0.1, wy) * fachBanda(fx, 0.06, 0.94, wx));
            float baranda = fachBanda(fy, 0.1, 0.36, wy) * fachBanda(fx, 0.06, 0.94, wx);
            float barrotes = 0.55 + 0.45 * fachBanda(fract(u / 0.14), 0.0, 0.3, px / 0.14);
            color = mix(color, vec3(0.16, 0.17, 0.18), baranda * mix(barrotes * 0.6, 0.35, lejos));
          }
        }
      }
      /* la sombra de contacto al pie del muro y bajo la cornisa */
      /* el tono promedio de una pared con sus ventanas (y el zócalo, que no tiene) */
      vec3 promedio = h < 0.45 ? concreto * 0.92 : y > tope - 0.9 ? muro : (estilo > 1.5 && estilo < 2.5 ? mix(muro, vidrio, 0.62) : mix(muro, vidrio, 0.26));
      color = mix(color, promedio, lejos);
      color *= mix(0.7, 1.0, smoothstep(0.0, 2.2, y - vFachada.x));
      diffuseColor.rgb = color;
    } else if (nrm.y > 0.5) {
      /* ---- el techo ---- */
      if (estilo > 2.5 && estilo < 3.5 && nrm.y < 0.97) {
        /* la teja de la casa a dos aguas: hileras con su sombra */
        float fila = fract(y / 0.16), pf = max(fwidth(y / 0.16), 1e-4);
        float teja = 0.84 + 0.16 * fachBanda(fila, 0.18, 1.0, pf);
        diffuseColor.rgb *= teja * (0.94 + 0.12 * fachHash(vec2(floor(y / 0.16), floor(dot(vFachMundo.xz, vec2(0.7, 0.7)) / 0.24))));
      } else {
        /* la terraza: concreto con manchas suaves */
        float n = fachHash(floor(vFachMundo.xz / 1.7));
        diffuseColor.rgb *= 0.92 + 0.1 * n;
      }
    }
  }`;

/** Pone las fachadas en un material estándar (MeshStandardMaterial o MeshLambertMaterial). Devuelve el mismo material. */
export function aplicarFachadas(material) {
  if (!material || material.userData.fachadas) return material;
  material.userData.fachadas = true;
  const previo = material.onBeforeCompile;
  material.onBeforeCompile = (sh, r) => {
    previo?.call(material, sh, r);
    sh.vertexShader = VERTICE + '\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      #ifdef USE_INSTANCING
        vFachMundo = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;
      #else
        vFachMundo = (modelMatrix * vec4(transformed, 1.0)).xyz;
      #endif
      vFachNormal = normalize(mat3(modelMatrix) * objectNormal);
      vFachada = aFachada; vParedU = aPared.x; vParedL = aPared.y;`);
    sh.fragmentShader = FRAGMENTO + '\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + PATRON);
  };
  const clave = material.customProgramCacheKey?.bind(material);
  material.customProgramCacheKey = () => (clave ? clave() : '') + '|fachadas3';
  material.userData.alClonar = m => aplicarFachadas(m);   /* la copia fantasma de render/oclusion.js la vuelve a pedir */
  material.needsUpdate = true;
  return material;
}
