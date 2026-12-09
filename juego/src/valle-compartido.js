/* Run City · el valle compartido (9‑dic): lo que Run City y las ediciones 3D (EnCicla y El Metro, `ediciones/puente/`) le ponen
   igual al mundo del valle: los colores de fachada de cada barrio y los edificios emblemáticos con modelo propio. Antes vivía en
   principal.js; aquí lo usan los dos sin repetirlo */

/* los colores de fachada de cada barrio (arte-barrios-valle.json): su familia arquitectónica, con su id */
export function arteDeBarrios(arteValle) {
  if (!arteValle) return null;
  const barrios = { ...(arteValle.barrios_centro || {}), ...(arteValle.barrios_llegada_las_palmas || {}) }, F = arteValle.familias_arquitectonicas || {};
  return Object.fromEntries(Object.entries(barrios).map(([n, b]) => [n, F[b.familia] && { ...F[b.familia], id: b.familia }]).filter(([, f]) => f && Array.isArray(f.fachadas) && f.fachadas.length));
}

/* los emblemáticos que no trae hitos-valle.json: por el id del edificio de los datos (lo reemplaza su modelo) o como pieza suelta */
const OBJETOS = {

      ed96af110902048: { modelo: 'parque_ciencia', nombre: 'Parque de la Ciencia', sector: 'V59_113', centro: [14866.2, 28314.7], frente: [0, -1], ancho: 36, fondo: 36, alto: 19 },
      ed310e8ea3c4f4b: { modelo: 'edificio_rio', nombre: 'Edificio Inteligente del Río', sector: 'V54_101', centro: [13516.6, 25463.3], frente: [0, -1], ancho: 82, fondo: 106, alto: 49 },
      e23410bbd5bfd4e: { modelo: 'estadio_atanasio', nombre: 'Estadio Atanasio Girardot', sector: 'V48_106', centro: [12156.5, 26736.4], frente: [0, -1], ancho: 158, fondo: 196, alto: 32 },
      e393bfb66c53d44: { modelo: 'pueblito_paisa', nombre: 'Pueblito Paisa · Cerro Nutibara', sector: 'V53_97', centro: [13290.2, 24448.1], frente: [0, -1], ancho: 32, fondo: 32, alto: 21 },
      e3111dfec278a4a: { modelo: 'terminal_olaya_artdeco', nombre: 'Terminal Aérea Olaya Herrera', sector: 'V49_90', centro: [12379.8, 22599.6], frente: [0, -1], ancho: 176, fondo: 42, alto: 28 }
};
const PIEZAS = [

      { id: 'orquideorama_botanico', modelo: 'orquideorama', nombre: 'Orquideorama del Jardín Botánico', sector: 'V60_113', centro: [15103, 28258], frente: [0, -1], ancho: 46, fondo: 46 },
      { id: 'skatepark_4sur', modelo: 'skatepark_4sur', nombre: 'Skatepark de la 4 Sur', sector: 'V53_85', centro: [13320, 21390], frente: [0, -1], ancho: 38, fondo: 28 }
];
export function conEmblematicos(piezasValle) {
  if (!piezasValle) return piezasValle;
  return { ...piezasValle, objetos: { ...(piezasValle.objetos || {}), ...OBJETOS }, piezas: [...(piezasValle.piezas || []), ...PIEZAS] };
}
