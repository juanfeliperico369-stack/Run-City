/* Run City · la arquitectura de los edificios genéricos, armada por bandas como se construye de verdad (pedido del autor del
   28‑nov: «las bases de los edificios, una buena arquitectura de todo, nada de ventanas en el inicio de los edificios; el
   mundo creíble, bien construido y bien constituido»):
   - el cimiento y el zócalo: bajan hasta el punto más bajo del terreno bajo la huella (en las lomas ningún edificio flota) y
     suben 0,55 m sobre el piso de cada fachada, que en una loma es más alto arriba que abajo;
   - la planta baja (3 a 5,5 m), sin ventanas: locales con vitrina y toldo o con cortina metálica y su aviso, portones con su
     escalón y su aplique de luz, garajes, muros con jardinera o con un mural de colores (sin letras ni marcas);
   - la cornisa que separa la planta baja de los pisos;
   - los pisos con las ventanas de la textura de fachada, que empiezan encima de la cornisa;
   - el remate: pretil con su azotea (tanque de agua y cuarto de máquinas) o, en las casas, el tejado de barro a cuatro aguas
     con alero. Las bodegas tienen portones de carga y muros lisos.
   Todo va a una sola malla por sector (ninguna llamada de dibujo de más). Atributo aLiso: x = 1 si la cara es lisa (no toma
   la textura de ventanas), y = cuánto brilla de noche (vitrinas y apliques). Coordenadas: [x, z] del sector (z al norte);
   la escena pone el norte en −z. */

const mezclar = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const hex = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
const TOLDOS = ['#c0392b', '#1f7a5a', '#2d5fa8', '#e0a526', '#7b3f8c', '#d35d2c'].map(hex);
const MURALES = ['#e94e77', '#f2b134', '#2fa88a', '#3d7cc9', '#9b59b6', '#f06d2f'].map(hex);
const AVISOS = ['#f4f1e6', '#ffd166', '#e9eef2', '#ffe1c4'].map(hex);
/* (8‑dic, § 3.2 del pedido del 7‑dic) qué tan seguido lleva balcones o rejas cada tipología de Medellín (procedural.js) */
const BALCON = { apartamentos_ladrillo: 0.7, torre_ladrillo: 0.55, torre_blanca: 0.75, edificio_antejardin: 0.6, casa_de_colores: 0.5, casa_con_tienda: 0.6, bloque_interes_social: 0.2 };
const REJA = { casa_de_colores: 0.8, casa_con_tienda: 0.7, casa_ladrillo_ladera: 0.6, comercial_centro: 0.35, casona_republicana: 0.6 };
/* (9‑dic, mundo/tuberia/valle/destinos.py) el color de identidad de lo que es el edificio, en la cornisa y el pretil: el colegio,
   la universidad, la clínica, el coliseo, la biblioteca, el salón comunal, la sede institucional y el centro comercial, como los
   pintan en Medellín (sin letras ni escudos). Se ve de lejos, en la banda de arriba */
const ACENTO = { colegio: hex('#2f8f5b'), universidad: hex('#a33b3b'), salud: hex('#2a9d8f'), deporte: hex('#d35d2c'), cultura: hex('#7b3f8c'), comunitario: hex('#e0a526'), institucional: hex('#4f6d7a'), centro_comercial: hex('#c94f3d') };
const C = {
  piedra: hex('#6d6a63'), marco: hex('#2b2f33'), vidrio: hex('#35576a'), cortina: hex('#9aa1a8'), cortinaRaya: hex('#7a8189'),
  caja: hex('#7d848b'), madera: hex('#5a3b28'), metalOscuro: hex('#30393f'), garaje: hex('#b9bcc0'), luz: hex('#ffd98a'),
  tanque: hex('#2f3a42'), teja: hex('#b4532a'), tejaSombra: hex('#963f1f'), matera: hex('#8a5a3c'), verde: hex('#4f8a3c'), porton: hex('#8f969c')
};

/* B y D: { pos, nor, col, uv, liso } (arreglos planos). B recibe el volumen (zócalo, planta baja, pisos, pretil, azotea y
   tejado: proyecta sombra y tiene su fantasma); D, los detalles (cornisas, vanos, toldos, avisos, tanques: el juego los
   dibuja solo en los sectores cercanos, sin sombra propia). o: el objeto del sector (huella, base_m, altura_m, uso, id);
   op: { tinte, techo (colores 0–1), Zs (z del sector → z de la escena), azar (0–1), suelo(x, z) (altura del terreno) }.
   Rendimiento (5‑dic, segunda pasada), dos opciones más:
   - op.ciegas[i]: el lado i (de la esquina i a la i + 1) va pegado a un vecino del mismo sector, y hasta esa altura no se ve (la
     medianera): ahí no se dibujan el muro, los vanos ni el andén. En el valle es el 21,5 % del área de los muros;
   - op.lejano: el volumen de lejos, en dos bandas por lado (la planta baja con el zócalo, y los pisos con el pretil) en vez de
     cuatro. Lo pide el juego para los sectores lejanos, y al acercarse los vuelve a armar completos */
/* los triángulos de un polígono simple por recorte de orejas (sin librerías): una oreja es una esquina convexa cuyo triángulo
   no encierra otra esquina. Si el polígono viene degenerado (esquinas repetidas o en línea), lo que quede va en abanico */
export function orejas(pts) {
  const n = pts.length, idx = [...Array(n).keys()], out = [];
  let area = 0; for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
  const s = area >= 0 ? 1 : -1, cruz = (a, b, c) => s * ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
  const mismo = (p, q) => Math.abs(p[0] - q[0]) < 1e-9 && Math.abs(p[1] - q[1]) < 1e-9;
  const adentro = (p, a, b, c) => cruz(a, b, p) >= -1e-9 && cruz(b, c, p) >= -1e-9 && cruz(c, a, p) >= -1e-9;   // también en el borde: así no se monta
  while (idx.length > 3) {
    let hecho = false;
    for (let k = 0; k < idx.length && !hecho; k++) {
      const i0 = idx[(k + idx.length - 1) % idx.length], i1 = idx[k], i2 = idx[(k + 1) % idx.length], a = pts[i0], b = pts[i1], c = pts[i2];
      if (cruz(a, b, c) > 1e-9 && !idx.some(j => j !== i0 && j !== i1 && j !== i2 && !mismo(pts[j], a) && !mismo(pts[j], b) && !mismo(pts[j], c) && adentro(pts[j], a, b, c))) { out.push([i0, i1, i2]); idx.splice(k, 1); hecho = true; }
    }
    if (!hecho) break;   // ninguna oreja: degenerado
  }
  for (let k = 1; k + 1 < idx.length; k++) out.push([idx[0], idx[k], idx[k + 1]]);
  return out;
}

export function armarEdificio(B, o, op, D = B) {
  const { tinte, techo, Zs, azar, suelo } = op, ciegas = op.ciegas || [], lejano = !!op.lejano;
  const hp = o.huella, n = hp.length, b = o.base_m, H = o.altura_m, y1 = b + H, uso = o.uso || 'edificio';
  const cx = hp.reduce((s, p) => s + p[0], 0) / n, cz = hp.reduce((s, p) => s + p[1], 0) / n;
  /* el piso más bajo bajo la huella (esquinas y mitades de los lados): ahí llega el cimiento */
  let yMin = b - 0.5;
  for (let i = 0; i < n; i++) { const a = hp[i], c2 = hp[(i + 1) % n]; yMin = Math.min(yMin, suelo(a[0], a[1]) - 0.4, suelo((a[0] + c2[0]) / 2, (a[1] + c2[1]) / 2) - 0.4); }
  /* el tejado de barro a cuatro aguas es de las casas de verdad (de hasta 350 m²): un edificio bajo y grande (un local, un
     mercado, un colegio) lleva azotea plana; con tejado salía como una pirámide gigante (1‑dic) */
  const areaPlanta = Math.abs(hp.reduce((s, p, i) => { const q = hp[(i + 1) % n]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
  const casa = (uso === 'casa' || (uso !== 'bodega' && H < 6.5)) && areaPlanta <= 350, bodega = uso === 'bodega';
  /* el relleno de las manzanas del valle (mundo/tuberia/valle/rellenar.py, 30‑nov): bocetos simples, solo muros con la textura de
     ventanas y techo, sin vanos de planta baja ni andén (se les dará vida después). Las casas que crecen piso por piso dejan la
     plancha y las varillas al aire (remate: varillas) */
  const boceto = o.altura_fuente === 'relleno' && !o.locales && !o.destino, varillas = o.remate === 'varillas';
  let H0 = bodega ? Math.min(H - 0.6, 5.5) : casa ? 3.1 : H >= 10 ? 4.2 : 3.4;
  if (!bodega && H - H0 < 2.4) H0 = H;                    // sin espacio para otro piso: la planta baja es todo el muro
  const yP = b + H0, plano = !casa, pretil = plano ? (bodega ? 0.55 : 0.9) : 0, yT = y1 - pretil;
  const pared = mezclar(tinte, [1, 1, 1], 0.12), bajo = mezclar(pared, [0.96, 0.93, 0.86], 0.3), zocalo = mezclar(pared, C.piedra, 0.62);
  let cornisa = mezclar(pared, [0.97, 0.95, 0.9], 0.55), pretilC = mezclar(pared, [0, 0, 0], 0.08);
  const acento = ACENTO[o.destino];
  if (acento) { cornisa = mezclar(acento, cornisa, 0.2); pretilC = mezclar(acento, pretilC, 0.15); }
  /* (9‑dic) los locales del primer piso (destinos.py: los lugares de comercio de los datos, cada uno en su edificio): la planta baja
     se abre en vitrinas y cortinas, también en el relleno y en los edificios pequeños. De esos (op.soloLocales: los de menos de
     400 m² del valle denso, que antes iban sin detalle) solo se arma la fachada de la puerta, sin cornisa, andén ni tanques */
  const soloLocales = !!op.soloLocales, conLocales = (o.locales || 0) > 0 || o.destino === 'centro_comercial';
  const pLocal = o.destino === 'centro_comercial' ? 0.9 : Math.min(0.88, 0.45 + 0.12 * (o.locales || 0)), sobrio = !!ACENTO[o.destino] && o.destino !== 'centro_comercial';
  /* --- primitivas --- */
  const LISO = [1, 0];
  let T = B;
  /* el orden de los vértices sigue a la normal declarada: el material es de dos caras y Three.js voltea la normal de la
     cara de atrás (una cara al revés se veía oscura, iluminada desde abajo con el color de rebote del suelo) */
  /* (2‑dic) los tres vértices de una vez, sin arreglos de paso: antes cada triángulo armaba cuatro arreglos pequeños, y un sector
     denso del valle tiene más de cien mil triángulos (la basura que deja hace tirones en el celular). Sale lo mismo, en el mismo orden */
  const tri = (p, q, r, nn, col, l = LISO, uvs = null) => {
    const ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2], vx = r[0] - p[0], vy = r[1] - p[1], vz = r[2] - p[2];
    if ((uy * vz - uz * vy) * nn[0] + (uz * vx - ux * vz) * nn[1] + (ux * vy - uy * vx) * nn[2] < 0) { const t = q; q = r; r = t; if (uvs) uvs = [uvs[0], uvs[2], uvs[1]]; }
    T.pos.push(p[0], p[1], p[2], q[0], q[1], q[2], r[0], r[1], r[2]);
    T.nor.push(nn[0], nn[1], nn[2], nn[0], nn[1], nn[2], nn[0], nn[1], nn[2]);
    T.col.push(col[0], col[1], col[2], col[0], col[1], col[2], col[0], col[1], col[2]);
    if (uvs) T.uv.push(uvs[0][0], uvs[0][1], uvs[1][0], uvs[1][1], uvs[2][0], uvs[2][1]); else T.uv.push(0.01, 0.99, 0.01, 0.99, 0.01, 0.99);
    T.liso.push(l[0], l[1], l[0], l[1], l[0], l[1]);
  };
  const quad = (p0, p1, p2, p3, nn, col, l = LISO, uvs = null) => { tri(p0, p1, p2, nn, col, l, uvs && [uvs[0], uvs[1], uvs[2]]); tri(p0, p2, p3, nn, col, l, uvs && [uvs[0], uvs[2], uvs[3]]); };
  const normalDe = (p, q, r) => { const ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2], vx = r[0] - p[0], vy = r[1] - p[1], vz = r[2] - p[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const L = Math.hypot(nx, ny, nz) || 1; if (ny < 0) { nx = -nx; ny = -ny; nz = -nz; } return [nx / L, ny / L, nz / L]; };
  /* una tapa horizontal (techos, azoteas) a una altura: el rectángulo, como siempre; las huellas reales del valle (de 3 a
     decenas de esquinas), triangulada por orejas, para que el techo cubra toda la huella */
  const tapa = (pts, y, col) => {
    const P = pts.map(p => [p[0], y, Zs(p[1])]);
    if (P.length === 4) quad(P[0], P[1], P[2], P[3], [0, 1, 0], col);
    else for (const [i, j, k] of orejas(pts)) tri(P[i], P[j], P[k], [0, 1, 0], col);
  };
  /* --- las fachadas, una por lado --- */
  let per = 0, puertaPuesta = false;
  const lados = [];
  for (let i = 0; i < n; i++) {
    const a = hp[i], c2 = hp[(i + 1) % n], l = Math.hypot(c2[0] - a[0], c2[1] - a[1]); if (l < 0.5) continue;
    const tx = (c2[0] - a[0]) / l, tz = (c2[1] - a[1]) / l; let nx = tz, nz = -tx;
    if ((a[0] + c2[0]) / 2 * nx + (a[1] + c2[1]) / 2 * nz - (cx * nx + cz * nz) < 0) { nx = -nx; nz = -nz; }
    lados.push({ a, l, tx, tz, nx, nz, ciega: ciegas[i] ?? -Infinity });
  }
  /* la puerta va en el lado más largo de los que dan a la calle (no en una medianera) */
  const calle = lados.filter(s => s.ciega < yP - 0.3), mayor = (calle.length ? calle : lados).reduce((m, s) => (s.l > m.l ? s : m), (calle.length ? calle : lados)[0]);
  /* (8‑dic, § 3.2 del pedido del 7‑dic: «las fachadas, con ventanas, balcones, rejas y avisos sin marcas; los techos, con tanques y
     antenas») por la tipología: los edificios de vivienda llevan balcones frente a la ventana de su columna (las de la textura: cada
     3,2 m, con la ventana en el centro de su piso de 3,1 m), con baranda de reja o de muro; las casas de barrio y el comercio del
     Centro, rejas en las ventanas de los dos primeros pisos; y algunos techos, la antena. Solo en la fachada de la puerta, con los
     detalles (de cerca, sin sombra propia) y con tope por edificio: de cerca, el Centro tenía 16 mil triángulos de detalle y 132 mil
     de volumen. Su azar sale de la posición: el del edificio no se toca, y los vanos de siempre siguen iguales */
  let sem = 1 + Math.floor(Math.abs(cx * 92.821 + cz * 47.113) * 97) % 2147483645;
  const azar2 = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
  const tip = o.tipologia || '', conDetalle = !boceto && !lejano && !bodega && !soloLocales;
  const conBalcon = conDetalle && azar2() < (BALCON[tip] || 0), conReja = conDetalle && !conBalcon && azar2() < (REJA[tip] || 0);
  const deReja = azar2() < 0.45, cada = azar2() < 0.5 ? 1 : 2, metal = mezclar(C.metalOscuro, tinte, 0.12);
  let nBal = 0, nRej = 0;
  for (const s of lados) {
    const { a, l, tx, tz, nx, nz, ciega } = s, N = [nx, 0, -nz];
    const P = (u, y, d = 0) => [a[0] + tx * u + nx * d, y, Zs(a[1] + tz * u + nz * d)];
    const muro = (u0, u1, ya, yb, d, col, l2 = LISO) => quad(P(u0, ya, d), P(u1, ya, d), P(u1, yb, d), P(u0, yb, d), N, col, l2);
    /* una banda del volumen, sin lo que tapa el vecino pegado (de su techo para abajo) */
    const banda = (ya, yb, col) => { if (yb > ciega + 0.01) muro(0, l, Math.max(ya, ciega), yb, 0, col); };
    /* los pisos con la textura de ventanas (v = 0 en yP + 0,32), de ya a yb, sin lo tapado */
    const v = y => (y - (yP + 0.32)) / 12.4, u = x => (per + x) / 12.8;
    const pisos = (ya, yb) => {
      ya = Math.max(ya, ciega); if (yb - ya < 0.05) return;
      if (bodega) muro(0, l, ya, yb, 0, pared);
      else quad(P(0, ya), P(l, ya), P(l, yb), P(0, yb), N, pared, [0, 0], [[u(0), v(ya)], [u(l), v(ya)], [u(l), v(yb)], [u(0), v(yb)]]);
    };
    /* el piso de esta fachada: en una loma, el terreno más alto a lo largo del muro */
    let piso = b; for (const k of [0.1, 0.5, 0.9]) piso = Math.max(piso, suelo(a[0] + tx * l * k + nx * 0.6, a[1] + tz * l * k + nz * 0.6));
    const yZ = Math.min(piso + 0.55, yP - 0.3);
    T = B;
    if (lejano) {
      /* de lejos, dos bandas: la planta baja (con el zócalo) y los pisos hasta arriba (con el pretil) */
      banda(yMin, yP, bajo);
      if (y1 - yP > 0.4) pisos(yP, y1);
    } else {
      banda(yMin, yZ, zocalo);                                         // cimiento y zócalo
      banda(yZ, yP, bajo);                                             // la planta baja, lisa
      /* los pisos: la textura de ventanas empieza encima de la cornisa */
      if (yT - yP > 0.4) pisos(yP, yT);
      if (plano) banda(yT, y1, pretilC);                               // el pretil
    }
    /* (6‑dic) la cara de adentro del pretil, en el volumen: el material del volumen es de una cara y, sin ella, desde arriba se veía
       la calle por detrás del pretil del fondo (de cerca la tapa la de los detalles, 25 cm más adentro) */
    if (plano && y1 > ciega + 0.01) quad(P(0, Math.max(yT, ciega)), P(l, Math.max(yT, ciega)), P(l, y1), P(0, y1), [-N[0], 0, -N[2]], pretilC);
    /* la cornisa: sobresale 0,22 m, con su tapa y su vientre (se ve desde la calle) */
    if (H - H0 > 1.2 && yP + 0.32 > ciega && !soloLocales) {
      const d = 0.22, h = 0.32, u0 = -d, u1 = l + d;
      T = D;
      muro(u0, u1, yP, yP + h, d, cornisa);
      quad(P(u0, yP + h, 0), P(u1, yP + h, 0), P(u1, yP + h, d), P(u0, yP + h, d), [0, 1, 0], cornisa);
      T = B;
    }
    /* el remate del pretil (las azoteas planas): su tapa y su cara de adentro, que se ven desde la azotea */
    if (plano && !soloLocales) {
      T = D;
      const d = 0.08;
      quad(P(-d, y1, -0.25), P(l + d, y1, -0.25), P(l + d, y1, d), P(-d, y1, d), [0, 1, 0], cornisa);
      quad(P(0, y1 - pretil + 0.1, -0.25), P(l, y1 - pretil + 0.1, -0.25), P(l, y1, -0.25), P(0, y1, -0.25), [-N[0], 0, -N[2]], pretilC);
      T = B;
    }
    if ((conBalcon || conReja) && s === mayor && l >= 4 && ciega < yP - 0.3 && yT - yP > 2.8) {
      T = D;
      const off = (((1.6 - per) % 3.2) + 3.2) % 3.2;   // el centro de la primera columna de ventanas de esta fachada
      for (let uc = off, k = 0; uc <= l - 1.35; uc += 3.2, k++) {
        if (uc < 1.35 || k % cada) continue;
        for (let j = 0; ; j++) {
          const y = yP + 0.32 + 3.1 * j; if (y + 2.7 > yT) break;
          if (conBalcon) { if (nBal >= 8) break; balcon(uc, y); nBal++; } else { if (j > 1 || nRej >= 4) break; rejaVentana(uc, y); nRej++; }
        }
      }
      T = B;
    }
    /* el balcón: la losa de 0,9 m (su canto, su cara de arriba y la de abajo, que se ve desde la calle) y la baranda de 0,95 m,
       de reja (pasamanos y barrotes) o de muro (el antepecho con su remate) */
    function balcon(uc, y) {
      const w = 2.4, d = 0.9, u0 = uc - w / 2, u1 = uc + w / 2, ya = y + 0.1, al = y + 1.05, L0 = [-tx, 0, tz], L1 = [tx, 0, -tz];
      muro(u0, u1, y - 0.06, ya, d, cornisa);
      quad(P(u0, ya, 0), P(u1, ya, 0), P(u1, ya, d), P(u0, ya, d), [0, 1, 0], cornisa);
      quad(P(u0, y - 0.06, 0), P(u1, y - 0.06, 0), P(u1, y - 0.06, d), P(u0, y - 0.06, d), [0, -1, 0], mezclar(cornisa, [0, 0, 0], 0.3));
      if (deReja) {
        muro(u0, u1, al - 0.05, al, d, metal);
        for (let u = u0 + 0.05; u <= u1 - 0.03; u += 0.39) muro(u - 0.02, u + 0.02, ya, al, d, metal);
        quad(P(u0, al - 0.05, 0), P(u0, al - 0.05, d), P(u0, al, d), P(u0, al, 0), L0, metal); quad(P(u1, al - 0.05, 0), P(u1, al - 0.05, d), P(u1, al, d), P(u1, al, 0), L1, metal);
      } else {
        muro(u0, u1, ya, al, d, pared);
        quad(P(u0, ya, 0), P(u0, ya, d), P(u0, al, d), P(u0, al, 0), L0, pared); quad(P(u1, ya, 0), P(u1, ya, d), P(u1, al, d), P(u1, al, 0), L1, pared);
        quad(P(u0, al, d - 0.12), P(u1, al, d - 0.12), P(u1, al, d + 0.02), P(u0, al, d + 0.02), [0, 1, 0], cornisa);
      }
    }
    /* la reja de una ventana: tres travesaños y los barrotes, 7 cm afuera del muro */
    function rejaVentana(uc, y) {
      const u0 = uc - 0.95, u1 = uc + 0.95, y0 = y + 0.56, y2 = y + 2.54, d = 0.07;
      muro(u0, u1, y0, y0 + 0.05, d, metal); muro(u0, u1, y2 - 0.05, y2, d, metal); muro(u0, u1, (y0 + y2) / 2 - 0.025, (y0 + y2) / 2 + 0.025, d, metal);
      for (let u = u0 + 0.03; u <= u1; u += 0.38) muro(u - 0.02, u + 0.02, y0, y2, d, metal);
    }
    per += l;
    /* la planta baja: vanos por crujías de unos 5 m (ninguna ventana): locales, portones, garajes y muros */
    const alto = yP - piso; if (boceto || alto < 2.6 || l < 2.4 || ciega >= yP - 0.3 || (soloLocales && s !== mayor)) continue;   // ni vanos en la medianera
    const nb = Math.max(1, Math.round(l / (bodega ? 7 : 5.2))), w = l / nb;
    T = D;
    for (let k = 0; k < nb; k++) {
      const uc = (k + 0.5) * w, r = azar();
      let tipo;
      if (!puertaPuesta && s === mayor && k === Math.floor(nb / 2)) {
        tipo = bodega ? 'porton' : 'puerta';
        /* (8‑dic) dónde quedó la puerta principal (su centro en el muro, hacia dónde da y el piso): por ella se entra a los interiores */
        o._puerta = { x: a[0] + tx * uc, z: a[1] + tz * uc, nx, nz, y: piso, ancho: bodega ? Math.min(w * 0.7, 4.2) : 1.3 };
      }
      else if (bodega) tipo = r < 0.35 ? 'porton' : 'muro';
      else if (conLocales) tipo = r < pLocal * 0.55 ? 'vitrina' : r < pLocal ? 'cortina' : r < pLocal + 0.08 ? 'puerta' : casa ? 'garaje' : 'muro';
      else if (sobrio) tipo = r < 0.12 ? 'vitrina' : r < 0.62 ? 'muro' : r < 0.86 ? 'puerta' : 'garaje';   // el colegio, la clínica, el templo: casi sin locales
      else if (casa) tipo = r < 0.3 ? 'garaje' : r < 0.45 ? 'puerta' : 'muro';
      else tipo = r < 0.28 ? 'vitrina' : r < 0.56 ? 'cortina' : r < 0.68 ? 'puerta' : r < 0.76 ? 'garaje' : 'muro';
      if (tipo === 'puerta' || (tipo === 'porton' && bodega)) puertaPuesta = true;
      vano(tipo, uc, w, piso);
    }
    T = B;
    function vano(tipo, uc, w2, y0) {
      if (tipo === 'vitrina' || tipo === 'cortina') {
        const an = Math.min(w2 * 0.8, 4.4), u0 = uc - an / 2, u1 = uc + an / 2, ytop = yP - 0.8;
        muro(u0 - 0.1, u1 + 0.1, y0 + 0.02, ytop + 0.1, 0.03, C.marco);                       // el marco
        if (tipo === 'vitrina') {
          muro(u0 + 0.06, u1 - 0.06, y0 + 0.4, ytop - 0.06, 0.05, C.vidrio, [1, 1]);        // la vitrina (de noche se enciende)
          muro(uc - 0.05, uc + 0.05, y0 + 0.4, ytop - 0.06, 0.07, C.marco);                 // el parteluz
          /* el toldo: inclinado hacia la calle, con su faldón */
          const col = TOLDOS[Math.floor(azar() * TOLDOS.length)], yt = yP - 0.45, yb2 = yP - 1.05, sal = 1.1;
          quad(P(u0 - 0.15, yt, 0.06), P(u1 + 0.15, yt, 0.06), P(u1 + 0.15, yb2, sal), P(u0 - 0.15, yb2, sal), normalDe(P(u0, yt, 0.06), P(u1, yt, 0.06), P(u1, yb2, sal)), col);
          muro(u0 - 0.15, u1 + 0.15, yb2 - 0.25, yb2, sal, mezclar(col, [0, 0, 0], 0.15));
        } else {
          muro(u0 + 0.06, u1 - 0.06, y0 + 0.05, ytop - 0.06, 0.05, C.cortina);              // la cortina metálica
          for (let j = 1; j <= 3; j++) { const y = y0 + 0.05 + (ytop - y0 - 0.1) * j / 4; muro(u0 + 0.06, u1 - 0.06, y - 0.025, y + 0.025, 0.06, C.cortinaRaya); }
          muro(u0, u1, ytop, ytop + 0.28, 0.16, C.caja);                                     // la caja del rollo
          quad(P(u0, ytop + 0.28, 0), P(u1, ytop + 0.28, 0), P(u1, ytop + 0.28, 0.16), P(u0, ytop + 0.28, 0.16), [0, 1, 0], C.caja);
          muro(u0, u1, ytop + 0.36, yP - 0.08, 0.04, AVISOS[Math.floor(azar() * AVISOS.length)]); // el aviso (sin letras)
        }
      } else if (tipo === 'puerta') {
        const an = 1.3, al = 2.4, u0 = uc - an / 2, u1 = uc + an / 2;
        muro(u0 - 0.22, u1 + 0.22, y0, y0 + al + 0.3, 0.03, cornisa);                        // la portada de piedra clara
        muro(u0, u1, y0 + 0.15, y0 + al, 0.05, azar() < 0.5 ? C.madera : C.metalOscuro);
        quad(P(u0 - 0.3, y0 + 0.15, 0), P(u1 + 0.3, y0 + 0.15, 0), P(u1 + 0.3, y0 + 0.15, 0.45), P(u0 - 0.3, y0 + 0.15, 0.45), [0, 1, 0], zocalo); // el escalón
        muro(u0 - 0.3, u1 + 0.3, y0 - 0.2, y0 + 0.15, 0.45, zocalo);
        muro(uc - 0.11, uc + 0.11, y0 + al + 0.42, y0 + al + 0.66, 0.08, C.luz, [1, 1.4]);  // el aplique de luz
      } else if (tipo === 'garaje' || tipo === 'porton') {
        const an = tipo === 'porton' ? Math.min(w2 * 0.7, 4.2) : Math.min(w2 * 0.75, 2.7), al = Math.min(tipo === 'porton' ? 4.2 : 2.4, yP - y0 - 0.5), u0 = uc - an / 2, u1 = uc + an / 2;
        muro(u0 - 0.12, u1 + 0.12, y0, y0 + al + 0.12, 0.03, C.marco);
        muro(u0, u1, y0 + 0.02, y0 + al, 0.05, tipo === 'porton' ? C.porton : C.garaje);
        for (let j = 1; j <= (tipo === 'porton' ? 6 : 4); j++) { const y = y0 + al * j / (tipo === 'porton' ? 7 : 5); muro(u0, u1, y - 0.02, y + 0.02, 0.06, C.cortinaRaya); }
      } else if (!bodega) {
        const r = azar();
        if (r < 0.4) {                                                                          // la jardinera
          const an = w2 * 0.6, u0 = uc - an / 2, u1 = uc + an / 2;
          muro(u0, u1, y0, y0 + 0.55, 0.5, C.matera);
          quad(P(u0, y0 + 0.55, 0), P(u1, y0 + 0.55, 0), P(u1, y0 + 0.55, 0.5), P(u0, y0 + 0.55, 0.5), [0, 1, 0], C.verde);
        } else if (r < 0.62 && !casa) {                                                         // el mural (colores, sin letras)
          const an = w2 * 0.74, u0 = uc - an / 2, yb3 = y0 + 0.75, ya = yP - 0.5, c1 = MURALES[Math.floor(azar() * MURALES.length)], c2 = MURALES[Math.floor(azar() * MURALES.length)];
          muro(u0, uc, yb3, ya, 0.02, c1); muro(uc, u0 + an, yb3, ya, 0.02, c2);
          muro(u0 + an * 0.2, u0 + an * 0.8, yb3 + (ya - yb3) * 0.35, yb3 + (ya - yb3) * 0.65, 0.03, MURALES[Math.floor(azar() * MURALES.length)]);
        }
      }
    }
  }
  /* --- el andén alrededor (1,3 m y 12 cm de alto, con su sardinel), sobre el terreno: el edificio se asienta en la acera
     y no clavado en el pasto (pedido del autor del 29‑nov: «los terrenos más creíbles en la conexión con las casas y los
     edificios»). Va con los detalles: se dibuja de cerca y no proyecta sombra --- */
  if (op.anden && !boceto && !soloLocales) {
    T = D;
    const A = 1.3, alto = 0.12, col = op.anden, cara = mezclar(op.anden, [0, 0, 0], 0.2);
    const sc = p => [p[0], p[1], Zs(p[2])];
    const Pd = (x, z, dy = alto) => [x, suelo(x, z) + dy, z];
    for (let i = 0; i < lados.length; i++) {
      const { a, l, tx, tz, nx, nz } = lados[i], N = [nx, 0, -nz], n2 = Math.max(1, Math.ceil(l / 3));
      if (lados[i].ciega > -Infinity) continue;   // el andén de una medianera quedaría dentro del vecino
      const Pt = (u, d, dy = alto) => Pd(a[0] + tx * u + nx * d, a[1] + tz * u + nz * d, dy);
      for (let k = 0; k < n2; k++) {
        const u0 = l * k / n2, u1 = l * (k + 1) / n2, i0 = Pt(u0, -0.05), i1 = Pt(u1, -0.05), o0 = Pt(u0, A), o1 = Pt(u1, A);
        quad(sc(i0), sc(i1), sc(o1), sc(o0), [0, 1, 0], col);
        quad(sc(o0), sc(o1), sc([o1[0], o1[1] - alto - 0.08, o1[2]]), sc([o0[0], o0[1] - alto - 0.08, o0[2]]), N, cara);   // el sardinel
      }
      /* la esquina de afuera, entre este lado y el siguiente */
      const sig = lados[(i + 1) % lados.length], c = [a[0] + tx * l, a[1] + tz * l];
      const e1 = Pd(c[0] + nx * A, c[1] + nz * A), e2 = Pd(c[0] + sig.nx * A, c[1] + sig.nz * A), ef = Pd(c[0] + (nx + sig.nx) * A, c[1] + (nz + sig.nz) * A), e0 = Pd(c[0], c[1]);
      quad(sc(e0), sc(e1), sc(ef), sc(e2), [0, 1, 0], col);
    }
    T = B;
  }
  /* --- la cubierta --- */
  if (plano) {
    /* la azotea dentro del pretil, con su tanque de agua y, en los altos, el cuarto de máquinas */
    const dentro = hp.map(p => { const dx = p[0] - cx, dz = p[1] - cz, L = Math.hypot(dx, dz) || 1, k = Math.max(0, L - 0.2) / L; return [cx + dx * k, cz + dz * k]; });
    const yR = y1 - pretil + 0.1;
    T = B; tapa(dentro, yR, techo);
    T = D;
    if (!bodega && !soloLocales && azar() < 0.7) caja(cx + (azar() - 0.5) * 3, cz + (azar() - 0.5) * 3, 1.7, 1.7, yR, 1.4, C.tanque);
    if (!bodega && !soloLocales && H >= 15) caja(cx - 2, cz + 1.5, 3, 2.6, yR, 2.6, mezclar(pared, [0, 0, 0], 0.12));
    if (conDetalle && azar2() < 0.22) antena(cx + (azar2() - 0.5) * 4, cz + (azar2() - 0.5) * 4, yR, 2.4);
    T = B;
  } else if (varillas) { T = B; tapa(hp, y1, mezclar(C.piedra, [0.6, 0.6, 0.58], 0.5)); }   // la plancha, sin tejado
  else { T = B; tejado(); if (conDetalle && azar2() < 0.25) { T = D; antena(cx, cz, y1, 4.6); T = B; } }   // en la cumbrera
  /* las varillas al aire en las esquinas, esperando el siguiente piso (con los detalles: se dibujan de cerca) */
  if (varillas) {
    T = D; const yV = plano ? y1 - pretil + 0.1 : y1;
    for (const p of hp) { const dx = cx - p[0], dz = cz - p[1], L = Math.hypot(dx, dz) || 1, k = Math.min(0.35, L * 0.3) / L; caja(p[0] + dx * k, p[1] + dz * k, 0.07, 0.07, yV, 0.95, C.metalOscuro); }
    T = B;
  }

  /* (9‑dic, destinos.py) el templo: el campanario en la mitad del lado más corto que da a la calle (la fachada de la entrada de las
     iglesias de barrio), metido en la huella; con los vanos oscuros de las campanas, el chapitel de teja y la cruz. Va en el volumen:
     se ve de lejos y proyecta su sombra */
  if (o.destino === 'culto') {
    const cand = (calle.length ? calle : lados).filter(s => s.l >= 4), s = cand.length ? cand.reduce((m, q) => (q.l < m.l ? q : m), cand[0]) : null;
    if (s) {
      T = B;
      const w = Math.max(3, Math.min(6, s.l * 0.4)), m = [s.a[0] + s.tx * s.l / 2 - s.nx * w / 2, s.a[1] + s.tz * s.l / 2 - s.nz * w / 2];
      const yT = Math.max(y1 + 6, b + Math.max(14, H * 1.6)), esq = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [m[0] + (s.tx * i + s.nx * j) * w / 2, m[1] + (s.tz * i + s.nz * j) * w / 2]);
      const muroT = mezclar(pared, [1, 1, 1], 0.18), hueco = mezclar(C.marco, [0, 0, 0], 0.3);
      for (let i = 0; i < 4; i++) {
        const A = esq[i], Bq = esq[(i + 1) % 4], mx = (A[0] + Bq[0]) / 2 - m[0], mz = (A[1] + Bq[1]) / 2 - m[1], L = Math.hypot(mx, mz) || 1, nn = [mx / L, 0, -mz / L];
        quad([A[0], yMin, Zs(A[1])], [Bq[0], yMin, Zs(Bq[1])], [Bq[0], yT, Zs(Bq[1])], [A[0], yT, Zs(A[1])], nn, muroT);
        const k0 = 0.28, k1 = 0.72, ox = mx / L * 0.03, oz = mz / L * 0.03, P0 = [A[0] + (Bq[0] - A[0]) * k0 + ox, A[1] + (Bq[1] - A[1]) * k0 + oz], P1 = [A[0] + (Bq[0] - A[0]) * k1 + ox, A[1] + (Bq[1] - A[1]) * k1 + oz];
        quad([P0[0], yT - 3.4, Zs(P0[1])], [P1[0], yT - 3.4, Zs(P1[1])], [P1[0], yT - 1.1, Zs(P1[1])], [P0[0], yT - 1.1, Zs(P0[1])], nn, hueco);   // el vano de las campanas
        const cima = [m[0], yT + w * 1.25, Zs(m[1])], a3 = [A[0], yT, Zs(A[1])], b3 = [Bq[0], yT, Zs(Bq[1])];
        let nc = normalDe(a3, b3, cima); if (nc[0] * mx - nc[2] * mz < 0) nc = [-nc[0], -nc[1], -nc[2]];   // hacia afuera (el volumen es de una cara)
        tri(a3, b3, cima, nc, i % 2 ? C.teja : C.tejaSombra);   // el chapitel
      }
      const yc = yT + w * 1.25, cruz = hex('#ded8c9');
      caja(m[0], m[1], 0.14, 0.14, yc, 1.7, cruz); caja(m[0], m[1], s.tx ? Math.abs(s.tx) * 0.9 + 0.14 : 0.9, s.tz ? Math.abs(s.tz) * 0.9 + 0.14 : 0.14, yc + 1.05, 0.14, cruz);
    }
  }
  /* la antena de televisión (8‑dic): el mástil en dos láminas cruzadas (los detalles son de dos caras) y dos travesaños planos, que
     desde arriba se ven como dos rayas */
  function antena(x, z, y0, h) {
    const m = C.metalOscuro, a = 0.035, g = azar2() * Math.PI, ux = Math.cos(g), uz = Math.sin(g);
    quad([x - a, y0, Zs(z)], [x + a, y0, Zs(z)], [x + a, y0 + h, Zs(z)], [x - a, y0 + h, Zs(z)], [0, 0, 1], m);
    quad([x, y0, Zs(z - a)], [x, y0, Zs(z + a)], [x, y0 + h, Zs(z + a)], [x, y0 + h, Zs(z - a)], [1, 0, 0], m);
    for (const [yy, L] of [[y0 + h - 0.12, 1.3], [y0 + h - 0.5, 0.85]]) {
      const px = -uz * 0.03, pz = ux * 0.03;
      quad([x - ux * L / 2 - px, yy, Zs(z - uz * L / 2 - pz)], [x + ux * L / 2 - px, yy, Zs(z + uz * L / 2 - pz)], [x + ux * L / 2 + px, yy, Zs(z + uz * L / 2 + pz)], [x - ux * L / 2 + px, yy, Zs(z - uz * L / 2 + pz)], [0, 1, 0], m);
    }
  }
  /* una caja alineada con el norte (tanques y cuartos de máquinas) */
  function caja(x, z, ax, az, y0, al, col) {
    const p = [[x - ax / 2, z - az / 2], [x + ax / 2, z - az / 2], [x + ax / 2, z + az / 2], [x - ax / 2, z + az / 2]];
    for (let i = 0; i < 4; i++) {
      const A = p[i], Bq = p[(i + 1) % 4], mx = (A[0] + Bq[0]) / 2 - x, mz = (A[1] + Bq[1]) / 2 - z, L = Math.hypot(mx, mz) || 1;
      quad([A[0], y0, Zs(A[1])], [Bq[0], y0, Zs(Bq[1])], [Bq[0], y0 + al, Zs(Bq[1])], [A[0], y0 + al, Zs(A[1])], [mx / L, 0, -mz / L], col);
    }
    tapa(p, y0 + al, mezclar(col, [1, 1, 1], 0.1));
  }
  /* el tejado de barro a cuatro aguas, con alero de 0,45 m (las casas) */
  function tejado() {
    if (n !== 4 || lados.length !== 4) { tapa(hp, y1, techo); return; }
    const e = 0.45, ex = hp.map((p, i) => {
      const prev = lados[(i + lados.length - 1) % lados.length], next = lados[i % lados.length];
      return [p[0] + (prev.nx + next.nx) * e, p[1] + (prev.nz + next.nz) * e];
    });
    const l01 = Math.hypot(ex[1][0] - ex[0][0], ex[1][1] - ex[0][1]), l12 = Math.hypot(ex[2][0] - ex[1][0], ex[2][1] - ex[1][1]);
    const largo = Math.max(l01, l12), corto = Math.min(l01, l12);
    const ux = l01 >= l12 ? (ex[1][0] - ex[0][0]) / l01 : (ex[2][0] - ex[1][0]) / l12, uz = l01 >= l12 ? (ex[1][1] - ex[0][1]) / l01 : (ex[2][1] - ex[1][1]) / l12;
    const hr = Math.min(3, corto * 0.24), cumbre = Math.max(0, largo - corto) / 2;
    const R1 = [cx - ux * cumbre, y1 + hr, Zs(cz - uz * cumbre)], R2 = [cx + ux * cumbre, y1 + hr, Zs(cz + uz * cumbre)];
    const E = ex.map(p => [p[0], y1 - 0.15, Zs(p[1])]);
    for (let i = 0; i < 4; i++) {
      const A = E[i], Bq = E[(i + 1) % 4], dx = Bq[0] - A[0], dz = Bq[2] - A[2], L = Math.hypot(dx, dz) || 1;
      const paralelo = Math.abs((dx / L) * ux + (-dz / L) * uz) > 0.7;
      const col = i % 2 ? C.teja : C.tejaSombra;
      if (paralelo) {
        /* el faldón largo: un trapecio hasta la cumbrera (cada punta de la cumbrera, del lado de su esquina) */
        const dA = (r) => Math.hypot(r[0] - A[0], r[2] - A[2]), RA = dA(R1) < dA(R2) ? R1 : R2, RB = RA === R1 ? R2 : R1;
        const nn = normalDe(A, Bq, RB); quad(A, Bq, RB, RA, nn, col);
        quad(A, Bq, RB, RA, [-nn[0], -nn[1], -nn[2]], col);   // (6‑dic) por debajo: el alero se ve desde la calle y el volumen es de una cara
      } else {
        const dM = (r) => Math.hypot(r[0] - (A[0] + Bq[0]) / 2, r[2] - (A[2] + Bq[2]) / 2), R = dM(R1) < dM(R2) ? R1 : R2, nn = normalDe(A, Bq, R);
        tri(A, Bq, R, nn, col); tri(A, Bq, R, [-nn[0], -nn[1], -nn[2]], col);
      }
    }
  }
}
