# X-0 · complemento de edición e índice de sectores

Rama independiente `ia/codex/editor-sectores-orbe`, basada en el commit 53427567c25688aece993a178c23514659137f43 de `ia/codex/sectores-orbe`. No sustituye esa rama. PR apilado hacia ella para que el integrador pueda revisar el diff aislado; integrar la rama padre por su PR a main, o reorientar la hija después, evitando duplicados.

Se agregan un editor no destructivo (mover nodos, ancho, cruce), catálogo de dependencias transfronterizas y 12 comprobaciones de lógica ejecutadas en JavaScript. La CLI y Python siguen pendientes de ejecución integrada. No hay diseño G-0 en la base inspeccionada: Claude B/Antigravity deben entregar sectores reales, con barrios, cruces, pendientes e hitos. El cargador del motor deberá consumir dependencias directas y medir su costo; no se modificó motorcity. Ver `mundo/tuberia/EDITOR-SECTORES.md`.
