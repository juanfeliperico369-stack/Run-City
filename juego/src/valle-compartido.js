export function arteDeBarrios(arteValle) {
if (!arteValle) return null;
const barrios = { ...(arteValle.barrios_centro || {}), ...(arteValle.barrios_llegada_las_palmas || {}) }, F = arteValle.familias_arquitectonicas || {};
return Object.fromEntries(Object.entries(barrios).map(([n, b]) => [n, F[b.familia] && { ...F[b.familia], id: b.familia }]).filter(([, f]) => f && Array.isArray(f.fachadas) && f.fachadas.length));
}
const OBJETOS = {
ed96af110902048: { modelo: 'parque_ciencia', nombre: 'Parque de la Ciencia', sector: 'V59_113', centro: [14866.2, 28314.7], frente: [0, -1], ancho: 36, fondo: 36, alto: 19 },
ed310e8ea3c4f4b: { modelo: 'edificio_rio', nombre: 'Edificio Inteligente del Río', sector: 'V54_101', centro: [13516.6, 25463.3], frente: [0, -1], ancho: 82, fondo: 106, alto: 49 },
e23410bbd5bfd4e: { modelo: 'estadio_atanasio', nombre: 'Estadio Atanasio Girardot', sector: 'V48_106', centro: [12156.5, 26736.4], frente: [0, -1], ancho: 158, fondo: 196, alto: 32 },
e393bfb66c53d44: { modelo: 'pueblito_paisa', nombre: 'Pueblito Paisa · Cerro Nutibara', sector: 'V53_97', centro: [13290.2, 24448.1], frente: [0, -1], ancho: 32, fondo: 32, alto: 21 },
e3111dfec278a4a: { modelo: 'terminal_olaya_artdeco', nombre: 'Terminal Aérea Olaya Herrera', sector: 'V49_90', centro: [12379.8, 22599.6], frente: [0, -1], ancho: 176, fondo: 42, alto: 28 },
e48cfbfcfe37c4a: { modelo: 'planetario', nombre: 'Planetario', sector: 'V59_112', centro: [14812.6, 28083.3], frente: [0, -1], ancho: 28, fondo: 58, alto: 22 },
e45bfdd8d255e40: { modelo: 'teatro_metropolitano', nombre: 'Teatro Metropolitano', sector: 'V54_100', centro: [13724.2, 25018.0], frente: [0, -1], ancho: 60, fondo: 80, alto: 34, fijo: true }
};
const PIEZAS = [
{ id: 'orquideorama_botanico', modelo: 'orquideorama', nombre: 'Orquideorama del Jardín Botánico', sector: 'V60_113', centro: [15103, 28258], frente: [0, -1], ancho: 46, fondo: 46 },
{ id: 'skatepark_4sur', modelo: 'skatepark_4sur', nombre: 'Skatepark de la 4 Sur', sector: 'V53_85', centro: [13320, 21390], frente: [0, -1], ancho: 38, fondo: 28 },
{ id: 'parque_luces', modelo: 'parque_luces', nombre: 'Parque de las Luces', sector: 'V56_102', centro: [14135, 25547.9], frente: [0, -1], ancho: 64, fondo: 50, base_m: 1469.7 },
{ id: 'biblioteca_piramide', modelo: 'biblioteca_piramide', nombre: 'Biblioteca de la Plaza de las Luces', sector: 'V56_102', centro: [14074, 25535], frente: [0, -1], ancho: 40, fondo: 40, base_m: 1472.9, zocalo_m: 4.6 },
{ id: 'monumento_raza', modelo: 'monumento_raza', nombre: 'Monumento a la Raza', sector: 'V56_101', centro: [14030, 25378], frente: [0, -1], ancho: 18, fondo: 18, base_m: 1473.2, zocalo_m: 3.2 },
{ id: 'biblioteca_espana', modelo: 'biblioteca_espana', nombre: 'Parque Biblioteca España', sector: 'V69_123', centro: [17316, 30880], frente: [-1, 0], ancho: 46, fondo: 30, base_m: 1839.6, zocalo_m: 6.3 }
];
export function conEmblematicos(piezasValle) {
if (!piezasValle) return piezasValle;
return { ...piezasValle, objetos: { ...(piezasValle.objetos || {}), ...OBJETOS }, piezas: [...(piezasValle.piezas || []), ...PIEZAS] };
}
