#!/usr/bin/env node
/* Run City · prueba honesta del Estudio de Postales EMSAY (Modo Postal):
   - 4 filtros editoriales con IDs únicos, etiquetas en español y rotación circular;
   - nombres de ciudad/archivo limpios (sin tildes, espacios ni rutas raras);
   - composición de postal en papel crema editorial con cabecera EMSAY, foto con filtro,
     pie con barrio + ciudad + fecha y cero marcas ajenas ni nombres de IA;
   - controles de Modo Postal presentes en HTML y protegidos con [hidden] en CSS. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  FILTROS_POSTAL,
  filtroPorId,
  siguienteFiltro,
  nombreMundoPostal,
  nombreArchivoPostal,
  componerPostal
} from '../src/postal.js';

const raiz = fileURLToPath(new URL('../..', import.meta.url));
const PROHIBIDOS = /\b(claude|gemini|codex|chatgpt|openai|anthropic|antigravity|encicla|metro\s+de\s+medell[ií]n|uber|rappi)\b/i;

/* 1. Catálogo y ciclo de filtros */
assert.equal(FILTROS_POSTAL.length, 4, 'Debe haber 4 filtros editoriales de postal');
const ids = new Set(FILTROS_POSTAL.map(f => f.id));
assert.equal(ids.size, 4, 'Los IDs de filtros deben ser únicos');
assert.equal(filtroPorId('desconocido').id, 'natural', 'Un filtro inválido cae en Natural');

let actual = FILTROS_POSTAL[0];
const recorridos = [actual.id];
for (let i = 0; i < FILTROS_POSTAL.length; i++) {
  actual = siguienteFiltro(actual.id);
  recorridos.push(actual.id);
}
assert.equal(recorridos[recorridos.length - 1], FILTROS_POSTAL[0].id, 'El ciclo de filtros regresa al inicio');
assert.equal(new Set(recorridos.slice(0, 4)).size, 4, 'El ciclo recorre los 4 filtros');

/* 2. Nombres de mundo y archivo */
assert.equal(nombreMundoPostal('orbe'), 'Orbe');
assert.equal(nombreMundoPostal('valle'), 'Valle de Aburrá');
assert.equal(nombreMundoPostal('guatape'), 'Guatapé');
assert.equal(nombreArchivoPostal('Plaza del Obelisco', 'orbe'), 'postal-emsay-plaza-del-obelisco.png');
assert.equal(nombreArchivoPostal('El Peñol · Malecón', 'guatape'), 'postal-emsay-el-penol-malecon.png');
assert.equal(nombreArchivoPostal('', 'valle'), 'postal-emsay-valle-de-aburra.png');

/* 3. Composición de postal con lienzo 2D simulado */
const llamadas = { fillRect: [], strokeRect: [], fillText: [], drawImage: [], filtrosUsados: [] };
function crearCanvasFalso(width, height) {
  const ctx = {
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    font: '',
    textAlign: 'left',
    textBaseline: 'alphabetic',
    filter: 'none',
    save() {},
    restore() { this.filter = 'none'; },
    fillRect(x, y, w, h) { llamadas.fillRect.push({ x, y, w, h, color: this.fillStyle }); },
    strokeRect(x, y, w, h) { llamadas.strokeRect.push({ x, y, w, h, color: this.strokeStyle, lw: this.lineWidth }); },
    fillText(texto, x, y, maxW) { llamadas.fillText.push({ texto, x, y, maxW, color: this.fillStyle }); },
    drawImage(img, x, y, w, h) {
      llamadas.filtrosUsados.push(this.filter);
      llamadas.drawImage.push({ img, x, y, w, h });
    }
  };
  return { width, height, getContext: () => ctx };
}

const origen = { width: 412, height: 860, tag: 'webgl' };
const res = componerPostal({
  origen,
  barrio: 'Plaza Mayor',
  mundoId: 'orbe',
  filtroId: 'prensa',
  fecha: '4 de diciembre de 2026',
  crearCanvas: crearCanvasFalso
});

assert.ok(res.lienzo.width > origen.width, 'La postal añade marco lateral');
assert.ok(res.lienzo.height > origen.height, 'La postal añade cabecera y pie');
assert.equal(res.nombre, 'postal-emsay-plaza-mayor.png');
assert.equal(res.filtro.id, 'prensa');
assert.equal(res.titulo, 'Plaza Mayor · Orbe');

assert.equal(llamadas.drawImage.length, 1, 'Dibuja exactamente una vez el lienzo 3D origen');
assert.equal(llamadas.filtrosUsados[0], filtroPorId('prensa').css, 'Aplica el filtro editorial activo al dibujar');
assert.ok(llamadas.fillRect.some(r => r.color === '#f6f1e3'), 'Usa papel crema editorial #f6f1e3');
assert.ok(llamadas.fillRect.some(r => r.color === '#0e6378'), 'Usa sello turquesa editorial EMSAY');
assert.ok(llamadas.strokeRect.some(r => r.color === '#1a212b'), 'Enmarca la postal con tinta de imprenta');

const textos = llamadas.fillText.map(t => t.texto);
assert.ok(textos.includes('EMSAY'), 'Incluye cabecera EMSAY');
assert.ok(textos.includes('POSTAL ILUSTRADA · RUN CITY'), 'Incluye cintillo POSTAL ILUSTRADA · RUN CITY');
assert.ok(textos.includes('Plaza Mayor · Orbe'), 'Incluye barrio y ciudad en el pie');
assert.ok(textos.some(t => t.includes('4 de diciembre de 2026') && t.includes('Prensa cálida')), 'Incluye fecha y nombre del filtro');
for (const t of textos) {
  assert.ok(!PROHIBIDOS.test(t), `Texto prohibido en postal: ${t}`);
}

const resCentro = componerPostal({
  origen,
  barrio: 'Plaza de la Rotativa · Centro de Orbe',
  mundoId: 'orbe',
  filtroId: 'natural',
  fecha: '5 de diciembre de 2026',
  crearCanvas: crearCanvasFalso
});
assert.equal(resCentro.titulo, 'Plaza de la Rotativa · Centro de Orbe', 'No repite la ciudad si el barrio ya la incluye');

/* 4. Verificación en HTML y CSS */
const html = fs.readFileSync(raiz + '/juego/index.html', 'utf8');
const css = fs.readFileSync(raiz + '/juego/estilos.css', 'utf8');
assert.ok(html.includes('id="postal-barra"') && html.includes('id="postal-filtro"') && html.includes('id="postal-foto"'), 'index.html expone la barra y botones del Estudio de Postales');
assert.ok(css.includes('#postal-barra[hidden]'), 'estilos.css oculta #postal-barra cuando tiene [hidden]');

console.log('✓ postal (4 filtros editoriales, composición EMSAY, cero marcas ajenas y controles HTML/CSS)');
