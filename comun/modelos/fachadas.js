/* Run City · las fachadas y las cubiertas de Medellín, dibujadas en datos (25‑dic; pedido del autor: «un diseño más original, moderno y
   fiel a la realidad»). Antes toda la ciudad compartía una sola textura de 4 × 4 ventanas iguales y los techos eran lisos.
   - Es un arreglo de texturas: una capa por clase de fachada (CAPA). Todas van en la misma llamada de dibujo: la capa viaja en el
     atributo aLiso.x de cada vértice (1 = cara lisa; 0, −1, −2… = la capa 0, 1, 2…).
   - Cada baldosa mide 12,8 × 12,4 m: 4 columnas de 3,2 m y 4 pisos de 3,1 m. En el centro de cada celda siempre hay vidrio, así los
     balcones y las rejas de arquitectura.js quedan frente a su ventana.
   - Los cuatro canales son datos lineales, no un color (así el promedio de lejos sigue siendo correcto):
       R: cuánta luz (200 = 1); G: cuánto toma del color de la fachada (en un vidrio, cuánto es espejo); B: cuánto es de madera u óxido; A: cuánto es vidrio.
     El sombreador (conCorte, en juego/src/mundo.js) pinta con ellos: el vidrio refleja el cielo y el sol, y de noche cada ventana se
     enciende por su cuenta. Sin lienzo ni archivos: también corre en Node (juego/pruebas/fachadas.mjs). */

export const CAPA = Object.freeze({ clasica: 0, ladrillo: 1, blanca: 2, vidrio: 3, bandas: 4, hueco: 5, pintada: 6, casona: 7, parasol: 8, bloque: 9, teja: 10, terraza: 11, zinc: 12 });
export const CAPAS = 13, ANCHO_M = 12.8, ALTO_M = 12.4, COL_M = 3.2, PISO_M = 3.1;
export const esCubierta = capa => capa >= CAPA.teja;
/* la fachada de cada tipología de Medellín (contenido/run-city/tipologias-medellin.json) y de cada destino (destinos.py) */
const POR_TIPO = {
  comercial_centro: 'bandas', casona_republicana: 'casona', art_deco: 'clasica', pasaje_comercial: 'pintada', casa_ladrillo_ladera: 'hueco', casa_de_colores: 'pintada', bloque_interes_social: 'bloque',
  casa_bahareque: 'casona', casa_con_tienda: 'pintada', apartamentos_ladrillo: 'ladrillo', torre_ladrillo: 'ladrillo', torre_blanca: 'blanca', edificio_antejardin: 'ladrillo', casa_quinta: 'casona',
  institucional: 'parasol', bloque_grande: 'parasol', oficinas_vidrio: 'vidrio', taller_porton: 'hueco', parqueadero: 'bandas',
  colegio: 'clasica', universidad: 'parasol', culto: 'casona', salud: 'bandas', cultura: 'parasol', comunitario: 'pintada', oficina: 'vidrio', deporte: 'parasol'
};
/* la capa de un edificio: por lo que es, por su tipología o, si no hay (Orbe), por su alto; s es un número fijo del edificio */
export function capaDe(o, casa, s) {
  const c = POR_TIPO[o.destino] || POR_TIPO[o.tipologia]; if (c) return CAPA[c];
  if (casa) return s % 3 ? CAPA.pintada : CAPA.casona;
  const H = o.altura_m || 3, L = H >= 24 ? ['blanca', 'vidrio', 'ladrillo', 'blanca'] : H >= 12 ? ['clasica', 'ladrillo', 'bandas', 'parasol'] : ['clasica', 'pintada', 'bandas', 'clasica'];
  return CAPA[L[s % 4]];
}

export function dibujarFachadas(N = 512) {
  const datos = new Uint8Array(N * N * 4 * CAPAS), kx = N / ANCHO_M, ky = N / ALTO_M;
  let sem = 7; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
  let base = 0;
  /* un rectángulo en metros (y hacia arriba), con sus bordes suaves; da la vuelta en la orilla de la baldosa. m: [R, G, B, A] o, si es
     un número, cuánto oscurece (o aclara) lo que ya está */
  const rect = (x0, y0, x1, y1, m) => {
    const a = x0 * kx, b = x1 * kx, c = y0 * ky, d = y1 * ky, num = typeof m === 'number';
    for (let j = Math.floor(c); j < d; j++) {
      const cy = Math.min(d, j + 1) - Math.max(c, j), fila = ((j % N) + N) % N * N;
      for (let i = Math.floor(a); i < b; i++) {
        const k = cy * (Math.min(b, i + 1) - Math.max(a, i)), p = base + (fila + ((i % N) + N) % N) * 4;
        if (num) datos[p] = Math.min(255, datos[p] * (1 + (m - 1) * k)); else for (let q = 0; q < 4; q++) datos[p + q] += (m[q] - datos[p + q]) * k;
      }
    }
  };
  const MURO = [200, 255, 0, 0], CLARO = [208, 0, 0, 0], GRIS = [128, 0, 0, 0], BLANCO = [236, 0, 0, 0], MARCO = [38, 0, 0, 0], VIDRIO = [128, 0, 0, 255], MADERA = [190, 0, 255, 0];
  /* ruido suave que empalma en las orillas: n celdas por baldosa */
  const ruido = (nx, ny, k) => {
    const g = Float32Array.from({ length: nx * ny }, () => azar() - 0.5), en = (i, j) => g[(j % ny) * nx + (i % nx)];
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const u = i * nx / N, v = j * ny / N, a = Math.floor(u), b = Math.floor(v); let f = u - a, h = v - b; f = f * f * (3 - 2 * f); h = h * h * (3 - 2 * h);
      const r = (en(a, b) * (1 - f) + en(a + 1, b) * f) * (1 - h) + (en(a, b + 1) * (1 - f) + en(a + 1, b + 1) * f) * h, p = base + (j * N + i) * 4;
      datos[p] = Math.max(0, Math.min(255, datos[p] * (1 + r * k)));
    }
  };
  /* el aparejo: hiladas trabadas de alto h y pieza de largo l, con su junta; h nunca baja de 3 píxeles */
  const aparejo = (l, h, junta, vario) => {
    const filas = Math.max(1, Math.min(Math.floor(N / 3), Math.round(ALTO_M / h))), cols = Math.max(1, Math.min(Math.floor(N / 5), Math.round(ANCHO_M / l)));
    const tono = Float32Array.from({ length: filas * cols }, () => 1 + (azar() - 0.5) * vario);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const v = j * filas / N, f = Math.floor(v), u = (i * cols / N + (f % 2) * 0.5) % cols, c = Math.floor(u), p = base + (j * N + i) * 4;
      const enJunta = (v - f) * N / filas < 1 || (u - c) * N / cols < 1;
      datos[p] = Math.min(255, datos[p] * (enJunta ? junta : tono[f * cols + c]));
    }
  };
  /* la ventana: la sombra del dintel, el marco, el vidrio, sus divisiones y el alféizar */
  const ventana = (x0, y0, x1, y1, { marco = BLANCO, g = 0.07, partes = 2, travesano = 0, alfeizar = CLARO } = {}) => {
    rect(x0 - g, y0 - g, x1 + g, y1 + g, marco); rect(x0, y0, x1, y1, VIDRIO); rect(x0, y1 - 0.22, x1, y1, 0.55); rect(x0, y0, x0 + 0.1, y1, 0.7);
    for (let k = 1; k < partes; k++) { const x = x0 + (x1 - x0) * k / partes; rect(x - g / 2, y0, x + g / 2, y1, marco); }
    if (travesano) rect(x0, y0 + travesano - g / 2, x1, y0 + travesano + g / 2, marco);
    if (alfeizar) { rect(x0 - 0.15, y0 - g - 0.1, x1 + 0.15, y0 - g, alfeizar); rect(x0 - 0.1, y0 - g - 0.24, x1 + 0.1, y0 - g - 0.1, 0.78); }
  };
  const celdas = f => { for (let p = 0; p < 4; p++) for (let c = 0; c < 4; c++) f(c * COL_M, p * PISO_M, c, p); };
  const losas = (h, m = CLARO, sombra = 0.3) => { for (let p = 0; p < 4; p++) { rect(0, p * PISO_M, ANCHO_M, p * PISO_M + h, m); rect(0, p * PISO_M - sombra, ANCHO_M, p * PISO_M, 0.74); } };
  const capa = (id, f, fondo = MURO) => { base = CAPA[id] * N * N * 4; for (let p = base; p < base + N * N * 4; p += 4) for (let q = 0; q < 4; q++) datos[p + q] = fondo[q]; f(); };

  /* 0. el pañete con ventana corrida, su marco blanco y la dilatación de cada losa */
  capa('clasica', () => {
    ruido(6, 9, 0.12); ruido(40, 3, 0.05);
    celdas((x, y, c) => { rect(x, y, x + COL_M, y + 0.05, 0.72); if (c % 2 === 0) rect(x + 0.02, y + 0.05, x + 0.1, y + PISO_M, 0.9); ventana(x + 0.75, y + 0.95, x + 2.45, y + 2.5, { partes: 3 }); rect(x + 0.6, y + 2.58, x + 2.6, y + 2.7, CLARO); });
  });
  /* 1. los apartamentos y las torres de ladrillo a la vista: la losa clara, la puerta del balcón y su baranda de hierro */
  capa('ladrillo', () => {
    aparejo(0.25, 0.075, 0.8, 0.22); ruido(5, 7, 0.14); losas(0.2);
    celdas((x, y, c) => {
      if (c === 3) { ventana(x + 0.8, y + 1.0, x + 2.4, y + 2.45, { partes: 2, marco: MARCO }); return; }
      ventana(x + 0.55, y + 0.24, x + 2.65, y + 2.5, { partes: 3, marco: c === 1 ? BLANCO : MARCO, alfeizar: null });
      rect(x + 0.45, y + 1.12, x + 2.75, y + 1.18, MARCO); for (let u = x + 0.5; u < x + 2.74; u += 0.18) rect(u, y + 0.2, u + 0.03, y + 1.12, MARCO);
    });
  });
  /* 2. la torre blanca de El Poblado: la losa ancha, el vidrio de piso a techo, el antepecho de vidrio y un paño de muro */
  capa('blanca', () => {
    ruido(5, 6, 0.06);
    celdas((x, y, c) => {
      rect(x, y + 0.34, x + COL_M, y + PISO_M, VIDRIO); rect(x, y + 2.75, x + COL_M, y + PISO_M, 0.5);
      for (const u of [0, 1.07, 2.13]) rect(x + u - 0.03, y + 0.34, x + u + 0.03, y + PISO_M, MARCO);
      rect(x, y + 0.34, x + COL_M, y + 1.3, [176, 0, 0, 190]); rect(x, y + 1.28, x + COL_M, y + 1.34, BLANCO);
      if (c === 3) { rect(x + 2.3, y, x + COL_M, y + PISO_M, MURO); rect(x + 2.14, y, x + 2.3, y + PISO_M, 0.6); }
    });
    for (let p = 0; p < 4; p++) { rect(0, p * PISO_M, ANCHO_M, p * PISO_M + 0.34, [226, 90, 0, 0]); rect(0, p * PISO_M, ANCHO_M, p * PISO_M + 0.05, 0.7); }
  });
  /* 3. la cortina de vidrio de las oficinas (la Milla de Oro): el vidrio opaco de cada losa y los parales */
  capa('vidrio', () => {
    for (let p = 0; p < 4; p++) { const y = p * PISO_M; rect(0, y, ANCHO_M, y + 0.72, [92, 255, 0, 215]); rect(0, y + 0.7, ANCHO_M, y + 0.76, GRIS); rect(0, y, ANCHO_M, y + 0.05, GRIS); }
    for (let k = 0; k < 8; k++) rect(k * 1.6 - 0.035, 0, k * 1.6 + 0.035, ALTO_M, k % 2 ? [96, 60, 0, 0] : [150, 90, 0, 0]);
  }, [128, 255, 0, 255]);
  /* 4. el Centro de los 60 y 70: las bandas de concreto, la ventana corrida, los aires y la mugre que escurre */
  capa('bandas', () => {
    ruido(7, 5, 0.16); ruido(56, 2, 0.2);
    celdas((x, y, c, p) => {
      rect(x, y + 1.0, x + COL_M, y + 2.6, VIDRIO); rect(x, y + 2.32, x + COL_M, y + 2.6, 0.5);
      for (let k = 0; k < 4; k++) rect(x + k * 0.8 - 0.03, y + 1.0, x + k * 0.8 + 0.03, y + 2.6, GRIS);
      rect(x, y + 0.9, x + COL_M, y + 1.02, CLARO); rect(x, y + 0.72, x + COL_M, y + 0.9, 0.78); rect(x, y, x + COL_M, y + 0.05, 0.8);
      if (c % 2 === 0) { rect(x - 0.28, y, x + 0.28, y + PISO_M, MURO); rect(x + 0.28, y + 1.02, x + 0.4, y + 2.6, 0.6); }
      if ((c * 3 + p * 5) % 7 === 1) { rect(x + 1.9, y + 0.42, x + 2.7, y + 0.95, CLARO); rect(x + 1.98, y + 0.5, x + 2.4, y + 0.87, 0.6); rect(x + 1.95, y + 0.05, x + 2.6, y + 0.42, 0.86); }
    });
  });
  /* 5. la casa de ladera: el ladrillo hueco sin revocar, las vigas y las columnas de concreto, y ventanas de distinto tamaño */
  capa('hueco', () => {
    aparejo(0.33, 0.23, 0.68, 0.24); ruido(6, 6, 0.2);
    rect(3.3, PISO_M + 0.25, 6.3, 2 * PISO_M, [214, 150, 0, 0]);   // un cuarto ya revocado
    for (let p = 0; p < 4; p++) { rect(0, p * PISO_M, ANCHO_M, p * PISO_M + 0.24, [158, 0, 0, 0]); rect(0, p * PISO_M - 0.12, ANCHO_M, p * PISO_M, 0.75); }
    for (const x of [0, 6.4]) rect(x - 0.14, 0, x + 0.14, ALTO_M, [150, 0, 0, 0]);
    celdas((x, y, c, p) => {
      const t = (c + p * 3) % 4;
      if (t === 1) { ventana(x + 1.05, y + 0.3, x + 2.05, y + 2.3, { partes: 1, marco: MARCO, travesano: 1.5, alfeizar: null }); for (let u = x + 0.7; u < x + 2.45; u += 0.16) rect(u, y + 0.25, u + 0.03, y + 1.15, MARCO); rect(x + 0.7, y + 1.12, x + 2.45, y + 1.18, MARCO); }
      else ventana(x + (t === 2 ? 1.0 : 0.9), y + 1.05, x + (t === 2 ? 2.2 : 2.3), y + (t === 3 ? 2.1 : 2.3), { partes: 2, marco: t === 3 ? BLANCO : MARCO });
    });
  });
  /* 6. la casa pintada: el pañete de color, la faja y el marco blancos, y la reja */
  capa('pintada', () => {
    ruido(5, 5, 0.08); losas(0.16, BLANCO, 0.14);
    celdas((x, y, c, p) => {
      rect(x + 0.6, y + 0.72, x + 2.6, y + 2.5, BLANCO); ventana(x + 0.78, y + 0.9, x + 2.42, y + 2.32, { partes: 2, marco: (c + p) % 3 ? CLARO : MADERA });
      if ((c + p) % 2 === 0) { for (let u = x + 0.86; u < x + 2.4; u += 0.2) rect(u, y + 0.9, u + 0.03, y + 2.32, BLANCO); rect(x + 0.78, y + 1.58, x + 2.42, y + 1.63, BLANCO); }
    });
  });
  /* 7. la casona: la ventana alta con sus postigos de madera, la moldura y el zócalo */
  capa('casona', () => {
    ruido(6, 6, 0.09); losas(0.1, CLARO, 0.1);
    celdas((x, y) => {
      ventana(x + 1.1, y + 0.4, x + 2.1, y + 2.5, { partes: 2, marco: MADERA, travesano: 1.5, alfeizar: BLANCO });
      for (const [a, b] of [[0.52, 1.0], [2.2, 2.68]]) { rect(x + a, y + 0.35, x + b, y + 2.55, MADERA); for (let v = y + 0.45; v < y + 2.5; v += 0.13) rect(x + a + 0.05, v, x + b - 0.05, v + 0.05, 0.66); }
      rect(x + 0.45, y + 2.62, x + 2.75, y + 2.78, BLANCO); rect(x + 0.45, y + 2.56, x + 2.75, y + 2.62, 0.7);
    });
  });
  /* 8. el concreto con parasoles de lo institucional: la losa, las aletas cada 0,8 m y el vidrio en sombra */
  capa('parasol', () => {
    ruido(6, 6, 0.12);
    celdas((x, y) => {
      rect(x, y + 0.55, x + COL_M, y + 2.85, VIDRIO); rect(x, y + 2.2, x + COL_M, y + 2.85, 0.45);
      for (let k = 0; k < 4; k++) { const u = x + k * 0.8; rect(u - 0.07, y + 0.5, u + 0.07, y + 2.9, [222, 170, 0, 0]); rect(u + 0.07, y + 0.55, u + 0.26, y + 2.85, 0.5); }
      rect(x, y + 0.42, x + COL_M, y + 0.55, CLARO); rect(x, y + 0.28, x + COL_M, y + 0.42, 0.8);
    });
  });
  /* 9. el bloque de vivienda de interés social: el ladrillo, la ventana pequeña, la de la ropa y las bajantes */
  capa('bloque', () => {
    aparejo(0.3, 0.1, 0.82, 0.16); ruido(5, 6, 0.13); losas(0.18, [184, 0, 0, 0], 0.16);
    celdas((x, y, c) => {
      ventana(x + 0.95, y + 1.0, x + 2.25, y + 2.25, { partes: 2, marco: BLANCO });
      if (c % 2) ventana(x + 2.6, y + 1.55, x + 3.05, y + 2.25, { partes: 1, marco: BLANCO }); else rect(x + 0.1, y, x + 0.2, y + PISO_M, BLANCO);
    });
  });
  /* 10. la teja de barro: u a lo largo del alero y v por la pendiente; cada teja con su canal, su lomo y su traslapo */
  capa('teja', () => {
    const nu = 48, nv = 32, tono = Float32Array.from({ length: nu * nv }, () => 0.86 + azar() * 0.3);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const u = i * nu / N, v = j * nv / N, a = Math.floor(u), b = Math.floor(v), f = u - a, h = v - b;
      datos[base + (j * N + i) * 4] = Math.min(255, 200 * tono[b * nu + a] * (0.62 + 0.5 * Math.sin(Math.PI * f)) * (h < 0.16 ? 0.66 : 0.96 + 0.1 * h));
    }
    ruido(7, 7, 0.2);
  });
  /* 11. la terraza: el manto en paños, las juntas, los parches y el agua que se secó */
  capa('terraza', () => {
    ruido(5, 5, 0.22); ruido(17, 17, 0.12);
    celdas((x, y) => { rect(x, y, x + 0.06, y + PISO_M, 0.78); rect(x, y, x + COL_M, y + 0.06, 0.78); });
    for (let k = 0; k < 9; k++) { const x = azar() * 12, y = azar() * 12, a = 0.5 + azar() * 1.6, b = 0.5 + azar() * 1.4; rect(x, y, x + a, y + b, 0.84 + azar() * 0.3); }
  });
  /* 12. la lámina de zinc: las ondas, el traslapo de cada hoja y el óxido */
  capa('zinc', () => {
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) datos[base + (j * N + i) * 4] = 200 * (0.9 + 0.13 * Math.sin(2 * Math.PI * i * 64 / N));
    for (let k = 0; k < 16; k++) rect(k * 0.8, 0, k * 0.8 + 0.04, ALTO_M, 0.75);
    for (let p = 0; p < 4; p++) rect(0, p * PISO_M, ANCHO_M, p * PISO_M + 0.05, 0.7);
    for (let k = 0; k < 14; k++) { const x = Math.floor(azar() * 16) * 0.8, y = azar() * 12, a = 0.5 + azar() * 1.8; rect(x + 0.05, y, x + 0.75, y + a, [168, 150, 60 + azar() * 90, 0]); }
    ruido(6, 6, 0.16);
  });
  return { datos, N, capas: CAPAS };
}
