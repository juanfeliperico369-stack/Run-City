/* Run City · el diseño de Orbe, la isla de EMSAY (plan § 4.0, R11 y R12). Este archivo es la fuente: lo que se dibuja a mano.
   - Se respeta el diseño de Gemini (docs/orbe/diseno.md, G‑0): los 6 × 4 sectores de 500 m, los 15 barrios en sus celdas,
     los 18 nodos de referencia, los hitos con sus huellas y las 7 pistas del Señor Lugares.
   - Se le suma la lógica de una ciudad real: el río con su cauce y sus puentes, las lomas con sus horquillas, avenidas,
     colectoras y calles locales con su ancho (calzada y andenes), y ciclovías con cruces, semáforos, bifurcaciones y ramales
     que se angostan. generar.mjs lo convierte en sectores (versión 1, el contrato de Codex en mundo/tuberia/README.md).
   Coordenadas en metros: x de 0 a 3000 (oeste → este), z de 0 a 2000 (sur → norte); alturas sobre el nivel del mar. */

export const SEMILLA = 2811;
export const TAMANO = { x: 3000, z: 2000, sector: 500 };

/* la costa (en sentido antihorario desde el suroeste): playas al sur, el puerto con sus muelles al oeste,
   acantilados al norte y al noreste, y el aeropuerto pegado al mar por el este */
export const COSTA = [
  [70, 170], [300, 140], [600, 125], [900, 118], [1150, 120], [1290, 150], [1335, 175], [1372, 214], [1440, 214], [1478, 168], [1530, 135], [1700, 120], [2000, 115], [2300, 130], [2450, 170],
  [2540, 250], [2600, 380], [2680, 500], [2800, 560], [2880, 640], [2910, 800], [2925, 1000], [2915, 1200], [2890, 1380], [2850, 1470],
  [2740, 1540], [2620, 1600], [2540, 1700], [2470, 1830], [2380, 1920], [2150, 1955], [1900, 1975], [1650, 1985], [1400, 1985], [1150, 1975], [900, 1965], [650, 1960], [420, 1940],
  [230, 1900], [110, 1820], [60, 1700], [45, 1550], [40, 1400], [55, 1250], [60, 1100], [120, 1000],
  [120, 960], [20, 960], [20, 920], [120, 920], [120, 860], [20, 860], [20, 820], [120, 820], [120, 760], [20, 760], [20, 720], [120, 720], [120, 660], [20, 660], [20, 620], [120, 620],
  [120, 520], [60, 450], [50, 300]
];

/* el Río Mundo: nace en la laguna de las lomas (C1), baja por el occidente del centro, pasa bajo el Puente del Río Mundo
   (que lo cruza de norte a sur) y desemboca en la bahía del sur. [x, z, nivel del agua en m, ancho en m] */
/* (el nivel del agua de esta tabla es una guía: generar.mjs lo recalcula del relieve, siempre bajando hacia el mar) */
export const RIO = [
  [1150, 1880, 55, 10], [1165, 1760, 48, 12], [1180, 1620, 38, 14], [1190, 1480, 26, 16], [1200, 1340, 15, 20], [1212, 1200, 9, 24], [1228, 1060, 6, 28],
  [1250, 930, 4.5, 32], [1280, 820, 3.8, 36], [1330, 765, 3.2, 40], [1390, 745, 2.8, 42], [1435, 715, 2.4, 44], [1455, 640, 2, 46], [1450, 520, 1.5, 50],
  [1435, 400, 1, 54], [1415, 290, 0.5, 58], [1400, 190, 0, 64], [1395, 60, 0, 80]
];
/* los canales de Pequeña Lagos (B3): agua quieta a 2 m, con puentes bajos */
export const CANALES = [
  { id: 'canal_norte', puntos: [[560, 860], [800, 860], [1000, 860], [1180, 860], [1262, 866]], ancho: 14, nivel: 2 },
  { id: 'canal_sur', puntos: [[560, 640], [800, 640], [1010, 640]], ancho: 14, nivel: 2 },
  { id: 'canal_oeste', puntos: [[560, 640], [560, 750], [560, 860]], ancho: 12, nivel: 2 }
];
/* las lagunas del Bosque de Lagos (A1) y la del nacimiento del río (C1) */
export const LAGUNAS = [
  { id: 'laguna_bosque_1', centro: [250, 1720], radio: 58 }, { id: 'laguna_bosque_2', centro: [440, 1590], radio: 42 },
  { id: 'laguna_bosque_3', centro: [330, 1840], radio: 32 }, { id: 'laguna_nacimiento', centro: [1150, 1895], radio: 38 }
];

/* el relieve: colinas (centro x, z, altura en m, radio σ en m) y zonas que se allanan (puerto, aeropuerto).
   Las lomas son más suaves que las cotas de G‑0 (68, 98 y 118 m): con σ ≥ 4 veces la altura, las vías no pasan del 10–15 %
   y las horquillas hacen el resto (nada se siente lento, R10). */
export const COLINAS = [
  [760, 1700, 38, 300], [380, 1700, 18, 260], [1380, 1760, 50, 300], [1790, 1800, 72, 280], [2250, 1720, 34, 340], [2250, 1250, 8, 320], [720, 1300, 4, 200]
];
export const LLANOS = [
  { id: 'aeropuerto', caja: [2510, 580, 2880, 1440], altura: 12, borde: 70 },
  { id: 'puerto', caja: [0, 480, 250, 1100], altura: 3, borde: 60 }
];

/* los anchos de cada clase de vía: calzada + andenes (el corredor completo es ancho_m) */
export const VIAS = {
  avenida: { calzada: 14, anden: 6, carriles: 4 },
  colectora: { calzada: 7, anden: 3, carriles: 2 },
  local: { calzada: 6, anden: 2.2, carriles: 2 },
  carretera: { calzada: 7, anden: 1.5, carriles: 2 },
  peatonal: { calzada: 4, anden: 0.5, carriles: 1 },
  glorieta: { calzada: 8, anden: 2, carriles: 2 }
};
export const CICLO = { troncal: 4.5, ramal: 3.0, angosto: 2.2 };

/* los 18 nodos de referencia de G‑0 (docs/orbe/diseno.md § 4.2). Las alturas salen del relieve diseñado;
   n_terminal_e pasa al lado tierra de la terminal (G‑0 lo ponía dentro de su huella). */
export const NODOS_G0 = {
  n_km0: [1350, 1110], n_puente_n: [1350, 830], n_puente_s: [1350, 670], n_malecon_o: [750, 220], n_malecon_c: [1350, 220], n_malecon_e: [1850, 220],
  n_puerto_v: [280, 750], n_astillero: [280, 1250], n_lagos_can: [750, 750], n_brujula: [750, 1250], n_loma_alta: [750, 1720], n_mirador: [1350, 1750],
  n_colina_v: [1750, 1750], n_tinta_sak: [1750, 1250], n_alameda_n: [1750, 750], n_parque_h: [2250, 1250], n_dist_pista: [2250, 750], n_terminal_e: [2525, 880]
};
const N = NODOS_G0;

/* las glorietas: el Kilómetro Cero frente a EMSAY, la de la Medina (Brújula) y la del Distrito Pista */
export const GLORIETAS = [
  { id: 'glorieta_km0', nombre: 'Glorieta del Kilómetro Cero', centro: N.n_km0, radio: 22 },
  { id: 'glorieta_brujula', nombre: 'Glorieta de la Brújula', centro: N.n_brujula, radio: 25 },
  { id: 'glorieta_pista', nombre: 'Glorieta del Distrito Pista', centro: N.n_dist_pista, radio: 25 }
];

/* las vías principales: avenidas, colectoras y carreteras con nombre. «curva» suaviza los puntos de control */
export const PRINCIPALES = [
  { id: 'av_malecon', nombre: 'Avenida del Malecón', tipo: 'avenida', puntos: [[150, 330], [400, 300], [750, 285], [1050, 280], [1340, 282], [1530, 282], [1850, 285], [2150, 290], [2350, 320], [2470, 390], [2560, 520]], curva: true },
  { id: 'av_puerto', nombre: 'Avenida del Puerto', tipo: 'avenida', puntos: [[150, 330], [280, 450], N.n_puerto_v, [280, 1000], N.n_astillero, [300, 1450], [350, 1650]], curva: true },
  { id: 'av_editorial_o', nombre: 'Eje Editorial', tipo: 'avenida', puntos: [N.n_astillero, N.n_brujula, [1000, 1232], [1180, 1185], [1265, 1135], [1328, 1110]], curva: true },
  { id: 'av_editorial_e', nombre: 'Eje Editorial', tipo: 'avenida', puntos: [[1372, 1110], [1500, 1150], [1650, 1215], N.n_tinta_sak, [2000, 1250], N.n_parque_h, [2400, 1200], [2525, 1100]], curva: true },
  { id: 'av_rio', nombre: 'Avenida del Río', tipo: 'avenida', puntos: [[1350, 1088], [1350, 950], N.n_puente_n, N.n_puente_s, [1350, 520], [1345, 400], [1340, 282]] },
  { id: 'av_neon', nombre: 'Avenida Neón', tipo: 'avenida', puntos: [N.n_puente_s, [1420, 668], [1520, 690], N.n_alameda_n, [2000, 752], N.n_dist_pista, [2400, 700], [2525, 640]], curva: true },
  { id: 'av_aeropuerto', nombre: 'Avenida del Aeropuerto', tipo: 'avenida', puntos: [[2560, 520], [2525, 640], N.n_terminal_e, [2525, 1100], [2525, 1300], [2560, 1450]], curva: true },
  { id: 'ca_lomas', nombre: 'Carretera de las Lomas', tipo: 'carretera', puntos: [[350, 1650], [560, 1720], N.n_loma_alta, [950, 1760], [1100, 1745], [1250, 1735], [1330, 1700], [1440, 1718], [1550, 1790], N.n_colina_v, [1950, 1760], [2250, 1750], [2420, 1620], [2560, 1450]], curva: true },
  { id: 'ca_mirador_ramal', nombre: 'Ramal del Mirador', tipo: 'carretera', puntos: [[1435, 1716], [1400, 1745], N.n_mirador], curva: true },
  { id: 'co_correo', nombre: 'Carrera del Correo', tipo: 'colectora', puntos: [N.n_tinta_sak, [1750, 1000], N.n_alameda_n, [1800, 500], [1850, 287]] },
  { id: 'co_canales', nombre: 'Carrera de los Canales', tipo: 'colectora', puntos: [N.n_brujula, [750, 1000], N.n_lagos_can, [750, 500], [750, 287]] },
  { id: 'co_canales_ew', nombre: 'Calle de los Canales', tipo: 'colectora', puntos: [N.n_puerto_v, N.n_lagos_can, [1000, 712], [1200, 690], N.n_puente_s], curva: true },
  { id: 'co_hojas', nombre: 'Carrera de las Hojas', tipo: 'colectora', puntos: [N.n_parque_h, [2250, 1000], N.n_dist_pista, [2250, 500], [2250, 292]] },
  { id: 'ca_loma', nombre: 'Carrera de la Loma', tipo: 'carretera', puntos: [N.n_brujula, [770, 1400], [700, 1500], [800, 1580], [720, 1650], N.n_loma_alta], curva: true },
  { id: 'ca_mirador', nombre: 'Subida del Mirador', tipo: 'carretera', puntos: [[1440, 1150], [1470, 1260], [1400, 1330], [1480, 1410], [1390, 1480], [1470, 1560], [1380, 1640], N.n_mirador], curva: true },
  { id: 'ca_colina', nombre: 'Horquillas de la Colina', tipo: 'carretera', puntos: [N.n_tinta_sak, [1860, 1340], [1700, 1410], [1870, 1480], [1700, 1550], [1860, 1620], [1730, 1690], N.n_colina_v], curva: true },
  { id: 'ca_sabana', nombre: 'Subida de la Sabana', tipo: 'carretera', puntos: [N.n_parque_h, [2310, 1440], [2230, 1600], [2250, 1750]], curva: true },
  { id: 'ca_bosque', nombre: 'Camino del Bosque de Lagos', tipo: 'carretera', puntos: [[350, 1650], [200, 1600], [150, 1450], [280, 1300]], curva: true }
];

/* los barrios: su polígono, su zona de Run Scooter (zonas.json), la rejilla de sus calles y el estilo de sus edificios.
   rejilla: ángulo en grados, separación de las calles (dx, dz) y un punto por donde pasa; null = sin calles nuevas.
   edificios: pisos [mín, máx], frente [mín, máx] y fondo [mín, máx] en metros, retiro desde el andén y hueco entre casas. */
export const BARRIOS = [
  { id: 'centro', nombre: 'Plaza de la Rotativa · Centro de Orbe', zona: 0, poligono: [[1262, 960], [1500, 960], [1500, 1400], [1240, 1400], [1232, 1100]], rejilla: { angulo: 0, dx: 90, dz: 90, origen: [1350, 1110], tipo: 'local' }, edificios: { pisos: [4, 14], frente: [14, 26], fondo: [14, 22], retiro: 0.5, hueco: 1.5 } },
  { id: 'medina', nombre: 'Barrio Brújula · La Medina', zona: 3, poligono: [[520, 1060], [1160, 1060], [1185, 1460], [520, 1460]], rejilla: { angulo: 12, dx: 62, dz: 68, origen: [750, 1250], tipo: 'local', torcer: 6 }, edificios: { pisos: [2, 4], frente: [9, 16], fondo: [10, 16], retiro: 0.3, hueco: 0.8 } },
  { id: 'astillero', nombre: 'Astillero Seco', zona: 11, poligono: [[130, 1060], [520, 1060], [520, 1500], [140, 1500]], rejilla: { angulo: 0, dx: 140, dz: 120, origen: [280, 1250], tipo: 'local' }, edificios: { pisos: [1, 2], frente: [24, 46], fondo: [20, 34], retiro: 2, hueco: 4, piso_m: 5 } },
  { id: 'puerto', nombre: 'Puerto Viejo · Puerto Nórdico', zona: 2, poligono: [[130, 470], [520, 470], [520, 1060], [130, 1060]], rejilla: { angulo: 0, dx: 150, dz: 110, origen: [280, 750], tipo: 'local' }, edificios: { pisos: [1, 3], frente: [20, 40], fondo: [18, 30], retiro: 2, hueco: 4, piso_m: 4.5 } },
  { id: 'muelles', nombre: 'Muelles y Ruta de la Costa', zona: 11, poligono: [[130, 310], [520, 310], [520, 470], [130, 470]], rejilla: { angulo: 0, dx: 120, dz: 90, origen: [280, 400], tipo: 'local' }, edificios: { pisos: [1, 3], frente: [16, 30], fondo: [14, 24], retiro: 1.5, hueco: 3, piso_m: 4 } },
  { id: 'lagos', nombre: 'Pequeña Lagos', zona: 4, poligono: [[520, 470], [1235, 470], [1240, 700], [1262, 880], [1250, 1060], [520, 1060]], rejilla: { angulo: 0, dx: 84, dz: 110, origen: [750, 750], tipo: 'local' }, edificios: { pisos: [2, 5], frente: [10, 18], fondo: [10, 16], retiro: 0.5, hueco: 1.2 } },
  { id: 'ribera', nombre: 'Ribera Central · Puente del Río Mundo', zona: 10, poligono: [[1000, 470], [1400, 470], [1420, 660], [1262, 700], [1000, 700]], rejilla: { angulo: 0, dx: 90, dz: 80, origen: [1350, 560], tipo: 'local' }, edificios: { pisos: [3, 8], frente: [12, 22], fondo: [12, 18], retiro: 0.6, hueco: 1.5 } },
  { id: 'malecon_o', nombre: 'Malecón Oeste', zona: 7, poligono: [[300, 300], [1340, 300], [1330, 470], [300, 470]], rejilla: { angulo: 0, dx: 100, dz: 85, origen: [750, 285], tipo: 'local' }, edificios: { pisos: [3, 9], frente: [14, 24], fondo: [12, 20], retiro: 1, hueco: 2 } },
  { id: 'malecon_e', nombre: 'Malecón Este · Playa', zona: 7, poligono: [[1475, 300], [2120, 300], [2120, 520], [1470, 520]], rejilla: { angulo: 0, dx: 100, dz: 75, origen: [1850, 285], tipo: 'local' }, edificios: { pisos: [3, 10], frente: [14, 26], fondo: [12, 20], retiro: 1, hueco: 2 } },
  { id: 'faro', nombre: 'Paseo Faro Este', zona: 11, poligono: [[2120, 300], [2420, 330], [2490, 470], [2120, 520]], rejilla: { angulo: 0, dx: 110, dz: 90, origen: [2250, 292], tipo: 'local' }, edificios: { pisos: [1, 3], frente: [10, 18], fondo: [10, 16], retiro: 2, hueco: 5 } },
  { id: 'neon', nombre: 'Alameda del Correo · Avenida Neón', zona: 6, poligono: [[1480, 520], [2010, 520], [2010, 1010], [1500, 1010], [1490, 720]], rejilla: { angulo: 0, dx: 82, dz: 82, origen: [1750, 750], tipo: 'local' }, edificios: { pisos: [6, 22], frente: [16, 28], fondo: [14, 24], retiro: 0.5, hueco: 1.5 } },
  { id: 'pista', nombre: 'Distrito Pista', zona: 12, poligono: [[2010, 520], [2490, 520], [2490, 1000], [2010, 1010]], rejilla: { angulo: 0, dx: 110, dz: 92, origen: [2250, 750], tipo: 'local' }, edificios: { pisos: [2, 7], frente: [16, 30], fondo: [14, 24], retiro: 1.5, hueco: 3 } },
  { id: 'tinta', nombre: 'Barrio Tinta · Barrio Sakura', zona: 1, poligono: [[1500, 1010], [2010, 1010], [2010, 1345], [1500, 1345]], rejilla: { angulo: -9, dx: 76, dz: 108, origen: [1750, 1250], tipo: 'local' }, edificios: { pisos: [3, 7], frente: [12, 20], fondo: [12, 18], retiro: 0.8, hueco: 1.5 } },
  { id: 'hojas', nombre: 'Parque de las Hojas · Sabana Dorada', zona: 5, poligono: [[2010, 1010], [2490, 1010], [2490, 1480], [2010, 1480]], rejilla: { angulo: 0, dx: 120, dz: 120, origen: [2250, 1250], tipo: 'local', solo: [[2010, 1010], [2190, 1010], [2190, 1480], [2010, 1480]] }, edificios: { pisos: [2, 5], frente: [12, 22], fondo: [12, 18], retiro: 2, hueco: 3 } },
  { id: 'sabana', nombre: 'Sabana Dorada Norte', zona: 5, poligono: [[2000, 1480], [2520, 1480], [2440, 1900], [2000, 1900]], rejilla: null, edificios: { rural: true, pisos: [1, 2], frente: [8, 12], fondo: [8, 11], cada: 90 } },
  { id: 'colina', nombre: 'Colina del Viento · Cumbre Nevado', zona: 13, poligono: [[1500, 1470], [2000, 1470], [2000, 1960], [1500, 1960]], rejilla: null, edificios: { rural: true, pisos: [1, 2], frente: [7, 11], fondo: [7, 10], cada: 120 } },
  { id: 'mirador', nombre: 'Mirador del Río · Alto Andino', zona: 9, poligono: [[1185, 1470], [1500, 1470], [1500, 1960], [1185, 1960]], rejilla: null, edificios: { rural: true, pisos: [1, 2], frente: [7, 11], fondo: [7, 10], cada: 70 } },
  { id: 'loma_alta', nombre: 'Loma Alta · Bosque Nublado', zona: 8, poligono: [[520, 1460], [1185, 1460], [1185, 1960], [520, 1960]], rejilla: null, edificios: { rural: true, pisos: [1, 2], frente: [7, 11], fondo: [7, 10], cada: 85 } },
  { id: 'bosque_lagos', nombre: 'Bosque de Lagos', zona: 14, poligono: [[40, 1500], [520, 1500], [520, 1960], [40, 1960]], rejilla: null, edificios: { rural: true, pisos: [1, 2], frente: [7, 10], fondo: [7, 9], cada: 130 } },
  { id: 'aeropuerto', nombre: 'Aeropuerto de Orbe · Terminal del Este', zona: 12, poligono: [[2490, 520], [2930, 560], [2930, 1480], [2490, 1480]], rejilla: null, edificios: null }
];

/* parques y plazas: aquí no se construye (los árboles y bancas los pone el juego) */
export const PARQUES = [
  { id: 'plaza_rotativa', nombre: 'Plaza de la Rotativa', poligono: [[1262, 1060], [1300, 1060], [1300, 1150], [1262, 1150]] },
  { id: 'parque_km0', nombre: 'Parque del Kilómetro Cero (skatepark de Ollie)', poligono: [[1405, 1020], [1490, 1020], [1490, 1085], [1405, 1085]] },
  { id: 'parque_hojas', nombre: 'Parque de las Hojas', poligono: [[2200, 1020], [2480, 1020], [2480, 1470], [2200, 1470]] },
  { id: 'parque_sakura', nombre: 'Parque de los Cerezos', poligono: [[1810, 1290], [1910, 1290], [1910, 1380], [1810, 1380]] },
  { id: 'ribera_parque', nombre: 'Parque de la Ribera', poligono: [[1270, 700], [1420, 700], [1420, 820], [1270, 820]] },
  { id: 'mercado_pulgas', nombre: 'Plaza del Mercado de las Pulgas', poligono: [[880, 1180], [960, 1180], [960, 1240], [880, 1240]] },
  { id: 'playa', nombre: 'La playa del Malecón', poligono: [[60, 100], [2480, 100], [2480, 262], [60, 262]] }
];

/* los hitos de Orbe: los que tienen huella son edificios u obras que no se pisan; los demás son puntos de interés */
export const HITOS = [
  { id: 'sede_emsay', frente: 'sur', nombre: 'Sede de EMSAY y la Rotativa', tipo: 'edificio', huella: [[1310, 1150], [1395, 1150], [1395, 1225], [1310, 1225]], altura_m: 28, torre_m: 38, nota: 'reloj adelantado 5 minutos (página «Reloj adelantado»); en el tercer piso, la puerta «S. L.»' },
  { id: 'kilometro_cero', frente: 'sur', nombre: 'Cruz del Kilómetro Cero', tipo: 'monumento', huella: [[1345, 1105], [1355, 1105], [1355, 1115], [1345, 1115]], altura_m: 6, nota: 'donde descansa la bicicleta antigua de Don Gustavo y arranca la aventura' },
  { id: 'puente_rio_mundo', nombre: 'Puente del Río Mundo', tipo: 'puente', posicion: [1350, 750], torre_m: 34, nota: 'atirantado; casetas de la Feria del Libro y el concierto del primer viernes' },
  { id: 'cine_aire', frente: 'norte', nombre: 'Cine al Aire del Malecón', tipo: 'edificio', huella: [[1620, 150], [1690, 150], [1690, 190], [1620, 190]], altura_m: 6 },
  { id: 'bodega_postal', frente: 'este', nombre: 'Bodega Postal del Puerto', tipo: 'edificio', huella: [[165, 580], [245, 580], [245, 670], [165, 670]], altura_m: 9 },
  { id: 'terminal_orbe', frente: 'oeste', nombre: 'Terminal del Aeropuerto de Orbe', tipo: 'edificio', huella: [[2560, 820], [2630, 820], [2630, 940], [2560, 940]], altura_m: 14 },
  { id: 'torre_control', frente: 'oeste', nombre: 'Torre de control', tipo: 'edificio', huella: [[2648, 996], [2664, 996], [2664, 1012], [2648, 1012]], altura_m: 32 },
  { id: 'hangar_1', frente: 'este', nombre: 'Hangar del correo aéreo', tipo: 'edificio', huella: [[2560, 1040], [2640, 1040], [2640, 1110], [2560, 1110]], altura_m: 14 },
  { id: 'hangar_2', frente: 'este', nombre: 'Hangar de mantenimiento', tipo: 'edificio', huella: [[2560, 1150], [2640, 1150], [2640, 1220], [2560, 1220]], altura_m: 14 },
  { id: 'pista_aeropuerto', nombre: 'Pista del Aeropuerto de Orbe', tipo: 'pista', puntos: [[2740, 620], [2740, 1380]], ancho_m: 45 },
  { id: 'faro_este', frente: 'sur', nombre: 'Faro del Este', tipo: 'edificio', huella: [[2414, 186], [2426, 186], [2426, 198], [2414, 198]], altura_m: 26 },
  { id: 'molino_1', frente: 'sur', nombre: 'Molino de viento', tipo: 'edificio', huella: [[1697, 1832], [1703, 1832], [1703, 1838], [1697, 1838]], altura_m: 24 },
  { id: 'molino_2', frente: 'sur', nombre: 'Molino de viento', tipo: 'edificio', huella: [[1777, 1862], [1783, 1862], [1783, 1868], [1777, 1868]], altura_m: 24 },
  { id: 'molino_3', frente: 'sur', nombre: 'Molino mayor de la Colina del Viento', tipo: 'edificio', huella: [[1856, 1822], [1864, 1822], [1864, 1830], [1856, 1830]], altura_m: 30 },
  { id: 'mirador_rio', frente: 'sur', nombre: 'Mirador del Río', tipo: 'edificio', huella: [[1330, 1772], [1352, 1772], [1352, 1790], [1330, 1790]], altura_m: 7 },
  { id: 'escuela_frenos', frente: 'sur', nombre: 'Escuela de frenos de la Maestra Freno', tipo: 'edificio', huella: [[640, 1752], [664, 1752], [664, 1768], [640, 1768]], altura_m: 6 },
  { id: 'teatro_neon', frente: 'sur', nombre: 'Teatro de la Avenida Neón', tipo: 'edificio', huella: [[1640, 780], [1700, 780], [1700, 830], [1640, 830]], altura_m: 18 },
  { id: 'heladeria_puerto', frente: 'este', nombre: 'Heladería del Puerto', tipo: 'edificio', huella: [[192, 820], [212, 820], [212, 836], [192, 836]], altura_m: 4 },
  { id: 'escuela_parkour', nombre: 'Andamios de Kiko Parkour', tipo: 'punto', posicion: [700, 700] },
  { id: 'skatepark_km0', nombre: 'Skatepark del Kilómetro Cero', tipo: 'punto', posicion: [1447, 1052] },
  { id: 'feria_libro', nombre: 'Casetas de la Feria del Libro', tipo: 'punto', posicion: [1350, 760] }
];

/* las 7 pistas del Señor Lugares (R12; G‑0 § 5): se anuncia desde Orbe como un mentor que aparece de verdad en el valle */
export const PISTAS = [
  { id: 'orbe_pista_01', posicion: [1350, 1140], objeto: 'Página doblada en ave de papel que apunta al este' },
  { id: 'orbe_pista_02', posicion: [1350, 655], objeto: 'Dibujo en tiza de un valle alargado con un río' },
  { id: 'orbe_pista_03', posicion: [255, 740], objeto: 'Recorte de crónica en una caja impermeable' },
  { id: 'orbe_pista_04', posicion: [1760, 1765], objeto: 'Poste de madera con la altitud 2.130 m → 1.500 m' },
  { id: 'orbe_pista_05', posicion: [2600, 885], objeto: 'Sobre sellado con lacre dorado' },
  { id: 'orbe_pista_06', posicion: [1360, 1200], objeto: 'Puerta con la placa «S. L.»' },
  { id: 'orbe_pista_07', posicion: [755, 760], objeto: 'Postal con una piedra gigante junto a un embalse' }
];

/* las ciclovías: los ejes de G‑0 (anillo, eje editorial y eje del río) con sus ramales.
   junto: va pegada a una vía principal, a un lado (+1 izquierda, −1 derecha del sentido de sus puntos) y a esa distancia del eje. */
export const CICLOVIAS = [
  { id: 'cv_malecon', nombre: 'Paseo del Malecón', ancho: 'troncal', puntos: [[230, 222], [500, 218], N.n_malecon_o, [1050, 221], [1300, 222], N.n_malecon_c, [1500, 222], N.n_malecon_e, [2100, 224], [2250, 226], [2380, 236], [2470, 300], [2545, 420]], curva: true },
  { id: 'cv_puerto', nombre: 'Ciclovía del Puerto', ancho: 'troncal', junto: { via: 'av_puerto', lado: -1, d: 9.5 } },
  { id: 'cv_lomas', nombre: 'Ciclovía de las Lomas', ancho: 'troncal', junto: { via: 'ca_lomas', lado: 1, d: 8 } },
  { id: 'cv_aeropuerto', nombre: 'Ciclovía del Aeropuerto', ancho: 'troncal', junto: { via: 'av_aeropuerto', lado: 1, d: 9.5 } },
  { id: 'cv_editorial_o', nombre: 'Ciclovía del Eje Editorial', ancho: 'troncal', junto: { via: 'av_editorial_o', lado: -1, d: 9.5, hasta: -30 } },
  { id: 'cv_editorial_e', nombre: 'Ciclovía del Eje Editorial', ancho: 'troncal', junto: { via: 'av_editorial_e', lado: -1, d: 9.5, desde: 30 } },
  { id: 'cv_km0', nombre: 'Rodeo del Kilómetro Cero', ancho: 'troncal', arco: { centro: N.n_km0, radio: 40, desde: 186, hasta: 354 } },
  { id: 'cv_rio', nombre: 'Ciclovía del Río', ancho: 'troncal', junto: { via: 'av_rio', lado: -1, d: 9.5, desde: 28 } },
  { id: 'cv_neon', nombre: 'Ciclovía Neón', ancho: 'troncal', junto: { via: 'av_neon', lado: -1, d: 9.5, desde: 20 } },
  { id: 'cv_ribera_n', nombre: 'Paseo de la Ribera', ancho: 'ramal', puntos: [[1188, 1450], [1172, 1300], [1170, 1180], [1192, 1060], [1215, 950], [1240, 870]], curva: true },
  { id: 'cv_ribera_s', nombre: 'Paseo de la Desembocadura', ancho: 'ramal', puntos: [[1395, 655], [1395, 540], [1385, 420], [1370, 300], [1360, 240]], curva: true },
  { id: 'cv_contenedores', nombre: 'Pasillo de los Contenedores', ancho: 'angosto', puntos: [[300, 770], [420, 790], [520, 800], [640, 790], [720, 770]], curva: true },
  { id: 'cv_canales', nombre: 'Puentes de los Canales', ancho: 'angosto', puntos: [[770, 780], [860, 800], [900, 900], [880, 1000], [790, 1060]], curva: true },
  { id: 'cv_medina', nombre: 'Arcos de la Medina', ancho: 'angosto', puntos: [[700, 1280], [640, 1330], [580, 1300], [560, 1230], [600, 1150], [700, 1110], [760, 1150]], curva: true },
  { id: 'cv_alameda', nombre: 'Alameda del Correo', ancho: 'angosto', puntos: [[1770, 760], [1850, 800], [1900, 880], [1880, 960], [1780, 990]], curva: true },
  { id: 'cv_hojas', nombre: 'Curvas de las Hojas', ancho: 'ramal', puntos: [[2230, 1240], [2290, 1180], [2370, 1240], [2440, 1170], [2400, 1080], [2300, 1060], [2240, 1020]], curva: true },
  { id: 'cv_sakura', nombre: 'Sendero de los Cerezos', ancho: 'ramal', puntos: [[1640, 1200], [1700, 1300], [1800, 1340], [1920, 1330], [1990, 1300]], curva: true }
];
