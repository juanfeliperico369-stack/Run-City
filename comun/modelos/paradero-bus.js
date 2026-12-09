/* Run City · El Metro · Paraderos 3D para buses alimentadores y estación de corredor (Relevo 8-dic)
   Módulo independiente (cero conflictos con hitos.js / vehiculos.js) sobre comun/modelos/malla.js.
   - Eje local: largo a lo largo de Z (calzada paralela a Z, acera hacia -X, calzada de abordaje hacia +X).
   - Todas las piezas son cajas cerradas apoyadas en y >= 0 para que funcionen intactas con el
     render de una cara (M-16) y sin marcas ni logotipos ajenos (R11). */
import { Malla } from './malla.js';

const PAL = Object.freeze({
  concreto: '#b9bec2',
  acera: '#cfd4d8',
  tactil: '#d6a419',
  acero: '#2d3b46',
  aceroClaro: '#5d6e7b',
  techo: '#e4e9ed',
  vidrio: '#5a8ea6',
  madera: '#9e6c3d',
  verdeMetro: '#1b7a4c',
  azulCorredor: '#195f94',
  luzCalida: '#fff0c2',
  luzTotem: '#c7f5df'
});

/**
 * Paradero cubierto de bus alimentador de barrio (7,2 m de largo × 2,8 m de fondo × 3,15 m de alto).
 * Pensado para emparejar con busAlimentador({ variante: 'alimentador' }).
 */
export function paraderoAlimentador() {
  const m = new Malla();

  // Plataforma de andén a ras de acera (y = 0..0.18) + franja podotáctil amarilla en el borde de calzada (+X)
  m.caja(0, 0.09, 0, 2.8, 0.18, 7.2, PAL.acera);
  m.caja(1.18, 0.19, 0, 0.24, 0.02, 7.0, PAL.tactil);

  // Tres columnas estructurales en el lado de acera (-X) + viga longitudinal superior
  for (const z of [-2.5, 0, 2.5]) {
    m.caja(-0.85, 1.54, z, 0.16, 2.72, 0.16, PAL.acero);
    // Brazo en voladizo hacia la calzada (+X)
    m.caja(0.05, 2.84, z, 2.05, 0.14, 0.14, PAL.acero);
  }
  m.caja(-0.85, 2.84, 0, 0.18, 0.16, 5.4, PAL.acero);

  // Cubierta protectora contra lluvia con franja verde cívica de identificación (sin marcas)
  m.caja(0.08, 2.98, 0, 2.35, 0.12, 5.8, PAL.techo);
  m.caja(1.24, 2.98, 0, 0.08, 0.16, 5.8, PAL.verdeMetro);
  // Luminaria LED nocturna bajo el alero
  m.caja(0.15, 2.90, 0, 0.28, 0.04, 4.4, PAL.luzCalida, 0.85);

  // Cerramiento trasero acristalado con marco metálico
  m.caja(-0.92, 1.48, 0, 0.08, 2.15, 4.85, PAL.vidrio);
  m.caja(-0.92, 0.36, 0, 0.12, 0.12, 4.95, PAL.acero);
  m.caja(-0.92, 2.58, 0, 0.12, 0.12, 4.95, PAL.acero);

  // Banca de espera en listones de madera y soportes metálicos
  for (const z of [-1.45, 0, 1.45]) {
    m.caja(-0.42, 0.36, z, 0.42, 0.36, 0.1, PAL.acero);
  }
  m.caja(-0.42, 0.56, 0, 0.5, 0.08, 3.3, PAL.madera);
  m.caja(-0.66, 0.86, 0, 0.08, 0.42, 3.3, PAL.madera);

  // Tótem vertical de ruta (extremo sur z = +3.1) con mapa esquemático iluminado de noche
  m.caja(0.35, 1.56, 3.12, 0.58, 2.76, 0.18, PAL.acero);
  m.caja(0.35, 2.74, 3.12, 0.62, 0.34, 0.22, PAL.verdeMetro);
  m.caja(0.35, 1.85, 3.22, 0.44, 0.96, 0.04, PAL.luzTotem, 0.72);
  m.caja(0.35, 1.85, 3.02, 0.44, 0.96, 0.04, PAL.luzTotem, 0.72);

  return m;
}

/**
 * Estación elevada de corredor de bus (16,0 m de largo × 4,4 m de ancho × 4,15 m de alto).
 * Andén a 0,90 m con rampa accesible y 2 bahías de puertas que calzan con busAlimentador({ variante: 'corredor' }).
 */
export function estacionCorredor() {
  const m = new Malla();

  // Base de plataforma elevada (y = 0..0.90) en el cuerpo central (z = -5.6..+5.6)
  m.caja(0, 0.45, 0, 4.4, 0.9, 11.2, PAL.concreto);
  // Losa superior de andén + franja táctil de abordaje en el borde de calzada (+X)
  m.caja(0, 0.93, 0, 4.42, 0.06, 11.24, PAL.acera);
  m.caja(1.96, 0.97, 0, 0.28, 0.02, 10.8, PAL.tactil);

  // Rampa de acceso peatonal escalonada en el extremo norte (z = -5.6..-8.0) sin ángulos raros
  const escalones = 4;
  for (let i = 0; i < escalones; i++) {
    const h = 0.9 * (1 - (i + 0.5) / escalones);
    const z = -5.6 - (i + 0.5) * 0.6;
    m.caja(0, h * 0.5, z, 3.2, h, 0.62, PAL.concreto);
  }
  // Antepechos laterales de la escalera apoyados hasta y = 0 (cero bordes flotantes) + pasamanos superior
  for (const x of [-1.54, 1.54]) {
    m.caja(x, 0.58, -6.8, 0.14, 1.16, 2.42, PAL.concreto);
    m.caja(x, 1.22, -6.8, 0.16, 0.12, 2.46, PAL.acero);
  }

  // Cuatro pórticos estructurales de acero (dos columnas + viga transversal)
  for (const z of [-5.1, -1.7, 1.7, 5.1]) {
    m.caja(-1.95, 2.38, z, 0.2, 2.9, 0.2, PAL.acero);
    m.caja(1.95, 2.38, z, 0.2, 2.9, 0.2, PAL.acero);
    m.caja(0, 3.78, z, 4.3, 0.2, 0.2, PAL.acero);
  }

  // Cubierta elevada en dos niveles ligeros con banda azul de corredor (sin marcas)
  m.caja(0, 3.96, 0, 4.75, 0.16, 11.8, PAL.techo);
  m.caja(0, 4.10, 0, 3.2, 0.12, 11.4, PAL.aceroClaro);
  for (const x of [-2.36, 2.36]) {
    m.caja(x, 3.96, 0, 0.08, 0.22, 11.8, PAL.azulCorredor);
  }
  // Dos líneas de luminaria interior bajo cubierta
  for (const x of [-0.95, 0.95]) {
    m.caja(x, 3.86, 0, 0.24, 0.04, 10.0, PAL.luzCalida, 0.85);
  }

  // Protección lateral de vidrio en lado posterior (-X)
  for (const z of [-3.4, 0, 3.4]) {
    m.caja(-2.02, 2.15, z, 0.08, 2.2, 3.15, PAL.vidrio);
  }
  m.caja(-2.02, 1.06, 0, 0.14, 0.16, 10.6, PAL.acero);

  // Dos bahías de puertas de andén en lado de abordaje (+X) dejando 2 vanos limpios (z = -2.4 y +2.4)
  for (const z of [-4.45, 0, 4.45]) {
    const largo = z === 0 ? 2.4 : 1.3;
    m.caja(2.04, 2.02, z, 0.1, 2.12, largo, PAL.vidrio);
    m.caja(2.04, 1.04, z, 0.14, 0.14, largo + 0.08, PAL.acero);
    m.caja(2.04, 3.12, z, 0.14, 0.14, largo + 0.08, PAL.azulCorredor);
  }
  // Cabecera superior de los vanos de puertas con señal luminosa
  for (const z of [-2.4, 2.4]) {
    m.caja(2.04, 3.16, z, 0.14, 0.2, 2.35, PAL.acero);
    m.caja(2.12, 3.16, z, 0.04, 0.1, 1.5, PAL.luzTotem, 0.8);
  }

  // Tótem de estación en el extremo sur (z = +5.95)
  m.caja(0, 2.1, 5.95, 0.72, 4.2, 0.24, PAL.acero);
  m.caja(0, 3.85, 5.95, 0.78, 0.42, 0.28, PAL.azulCorredor);
  m.caja(0, 2.55, 6.08, 0.54, 1.15, 0.04, PAL.luzTotem, 0.75);

  return m;
}

export const PARADEROS_BUS = Object.freeze({
  paradero_alimentador: paraderoAlimentador,
  estacion_corredor: estacionCorredor
});
