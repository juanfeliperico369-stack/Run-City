# Edición de sectores y catálogo de dependencias (X-0, apoyo a X-3)

Complemento del contrato JSON v1 de `mundo/tuberia/README.md`. No contiene la isla definitiva. Conserva coordenadas globales en metros, IDs, polilíneas y una sola copia de cada entidad. Es herramienta de desarrollo, no dependencia del juego.

## Editar sin destruir la fuente

Requiere Node 22 y Python 3.10+ (validador existente). Poner los sectores completos de un mundo en un directorio plano, no mezclar Orbe y Valle. Crear un JSON de operaciones, por ejemplo:

```json
[
  {"tipo":"mover-nodo","id":"a","posicion":[12,10],"altura_m":0},
  {"tipo":"ancho","id":"calle","ancho_m":7},
  {"tipo":"cruce","id":"b","cruce":"cebra"}
]
```

```sh
node mundo/tuberia/editar-orbe.mjs pruebas/fixtures/sectores operaciones.json salida-nueva
node pruebas/editor-sectores.mjs
node pruebas/editor-cli.mjs
node pruebas/todo.mjs
python3 -m unittest discover -s pruebas -p 'test_sectores.py' -v
```

La CLI valida la fuente y el resultado completo con orbe.py; si falla no publica la salida. No sobrescribe directorios existentes en uso ordinario. Ejecutar un solo editor por directorio destino (no es un mecanismo de bloqueo concurrente). La operación mover transfiere la propiedad del nodo al sector que contiene su nueva posición, ajusta los extremos de todos los tramos y recalcula la pendiente media; no mueve puntos interiores ni interpola relieve. No crea calles nuevas, no permite dividir tramos y no es un editor visual. Cruces, anchos y pendientes propuestos siguen sujetos a revisión.

## Catálogo para el motor

`indice.json` contiene version, tamano_m, sectores[{id,url,x,z,dependencias}]. URL relativa al índice. Cuadrícula uniforme de 250–500 m, alineada con un origen común. Los IDs son seguros para nombres de archivo. No usar indice.json como sector.

Un segmento largo almacenado en un sector remoto puede atravesar el campo visible; también una huella puede rebasar su sector. El catálogo agrega dependencias directas de los propietarios y de los nodos extremos para todas las celdas existentes cuya caja toca la caja conservadora de la entidad (incluido el semiancho). Evita omisiones de entidades por propiedad, pero puede pedir sectores adicionales por falsos positivos. No valida que existan todas las celdas atravesadas, ni sustituye el recorte o la carga por cercanía. El cargador debe deduplicar solicitudes por ID, resolver referencias globales y mantener los sectores visibles y sus dependencias directas mientras sean necesarios; no recorrer recursivamente todas las dependencias de un sector remoto por defecto (podría cargar todo el mapa). Renderizar únicamente entidades relevantes a las celdas visibles. El catálogo tiene costo O(S × (T+O)), aceptable como herramienta offline de Orbe; para el valle reemplazar el barrido por un índice espacial y medir. No se ha integrado al motor.

## Pruebas y aceptación

12 comprobaciones del núcleo: edición inmutable; mover a sector vecino; cruce explícito; rechaza hueco; rechaza degeneración; rechaza ancho inválido; tramo transfronterizo; huella cruza frontera; rechaza superposición; rechaza ID de archivo inseguro; rechaza nodo inexistente; orden determinista.

La prueba `editor-cli.mjs` ejecuta el validador Python real desde otro directorio con espacios: verifica la salida e índice, rechaza sobrescribir la entrada o una salida existente y rechaza operaciones inválidas o colisiones sin dejar archivos parciales. `pruebas/todo.mjs` ejecuta ambas pruebas y las 15 verificaciones Python; es el comando de CI. Falta convertir y medir el mapa aprobado G-0. No se midieron FPS ni memoria de juego. La herramienta no subsana los límites geométricos documentados del validador; no afirmar que X-0 esté terminado. No se tocó motor/, juego/ ni ediciones/.

Entrega técnica para el equipo de integración.

## Metadatos de atajo

Operación `{"tipo":"atajo","id":"calle","atajo":{"tipo":"pasillo","recompensa":2}}` añade/reemplaza metadatos; `atajo:null` los quita sin borrar el tramo. Se conserva al mover nodos o cambiar ancho; la CLI valida geometría al publicar. No concede pagos. Firma documental: Eón.
