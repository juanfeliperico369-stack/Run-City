# X-2 · RCS1: paquete binario reversible (propuesta)

Fuente de verdad: JSON v1 editado y validado. RCS1 es un contenedor comprimido, no una malla GPU ni un nuevo contrato geométrico. Se conserva todo campo JSON, incluidos barrios, hitos, alturas y metadatos. Ningún dato geográfico se inventa.

| Offset | Bytes | Tipo | Valor |
|---|---:|---|---|
| 0 | 4 | ASCII | RCS1 |
| 4 | 4 | uint32 LE | Longitud UTF-8 JSON canónico |
| 8 | 4 | uint32 LE | Longitud gzip |
| 12 | 4 | uint32 LE | CRC32 del JSON sin comprimir |
| 16 | variable | gzip RFC 1952 | JSON canónico, sin fecha ni nombre |

Cada archivo comprimido y su JSON descomprimido <=200.000 bytes; se rechaza el exceso, truncado, CRC incorrecto y streams adicionales. La compresión no garantiza reducción para todos los datos; medir con sectores reales. CRC es integridad accidental, no autenticación criptográfica. La salida JSON sigue siendo la ruta url que acepta el motor actual; url_binaria es opcional; el motor reconciliado puede consumirla con preferirBinario:true. La publicación debe incluir ambos formatos hasta que el cargador binario y el respaldo Android estén probados. El empaquetador conserva las dependencias del índice generado por el editor; valida existencia, unicidad y centro, no recalcula geometría del índice. Exportación a un directorio nuevo, no ejecutar procesos concurrentes contra el mismo destino.

Relieve opcional: relieve={nx,nz,alturas_m,fuente}. Rejilla regular de 2 a 129 muestras por eje, fila z y columna x, incluido borde, con paso tamano_m/(nx-1) y tamano_m/(nz-1), origen del sector. Alturas en metros y fuente explícita. No hay datos reales. El empaquetador compara perfiles de bordes de celdas adyacentes, incluso con resoluciones distintas, en la unión de sus muestras y comprueba esquinas diagonales (tolerancia 1 mm). No rellena datos ausentes ni cambia alturas; --exigir-relieve rechaza una celda sin DEM. El adaptador 3D del motor consume esa rejilla. Pendiente política nodata de fuente real y comprobación de costuras visuales.

## Uso
Primero generar el índice con el editor y validar todo el mapa. Luego:
```sh
python3 mundo/tuberia/empaquetar.py sectores-editados sectores-publicados
python3 -B -m unittest discover -s pruebas -p 'test_empaquetar.py' -v
```
El comando único pruebas/todo.mjs ejecuta también estas pruebas. El lector Python está destinado a verificar el paquete durante construcción. Para el navegador integrar un decodificador en motorcity/motor-v6, con lectura acotada y fallback JSON si falta DecompressionStream o la plataforma no admite el binario. No editar motor/ de Run City. No afirmar compatibilidad Android 7 sin pruebas. No usar gzip servido con Content-Encoding automático para el archivo RCS1 completo.

Fuente normativa del contenedor gzip: RFC 1952 (https://www.rfc-editor.org/rfc/rfc1952). Propuesta técnica de Eón; las decisiones sobre formato final, cuantización, particionado, DEM y compatibilidad deben revisarse con Codex y el integrador.
