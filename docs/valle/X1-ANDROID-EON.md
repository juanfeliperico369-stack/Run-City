# E-F3-1/2/3 · Entrega Eón
Base de integración Claude A #50, no se modifica su rama. 
- E-F3-1: auditar el grafo ciclista real de los 88 sectores, con nivel, extremos, ancho y rasante, grado, componentes y longitud; se conserva la información descartada por el filtro del generador si se ejecuta con `--auditoria-ciclista /ruta/nueva.json`. No se modifica la red jugable ni se inventan enlaces entre fragmentos. Falta regenerar con las fuentes de Motor del Valle y validar los 6,37 km excluidos.
- E-F3-2: selección determinista de 20 puntos ciclistas y 20 controles de Centro (hitos y cruces), consulta Overpass con bbox y comparador de una instantánea OSM fechada, con hash. El artefacto no contiene una comprobación OSM externa hasta proporcionar la respuesta. Cercanía no certifica identidad ni topología.
- E-F3-3: API24 puede aprobar exclusivamente la prueba de aviso de incompatibilidad de capacidades, en modo avión y con reintento visible. API35 continúa exigiendo juego efectivo, pausa y reanudación. El error genérico de módulo/arranque sigue rojo. No se declara Android 7 jugable. 
- E-F3-4: pendiente medir la escena común de Centro una vez incorporada #48 o equivalente.
- #46 corredor de diseño ya validado en RCS1; es independiente de las coordenadas reales fijadas por Claude A. No mezclar directamente su índice de 500 m con los sectores reales de 250 m.

## Seguimiento
Se detectó que el índice de Centro declara dependencias vacías aunque las vías atraviesan sectores. El auditor calcula las dependencias exactas por propietario de nodo y el generador las emite en próximas reconstrucciones. Se prepara la actualización del índice existente a partir de la evidencia CI. El cotejo externo es un trabajo separado de disponibilidad no garantizada (una petición con timeout y artefacto, sin fingir éxito); distingue cruces por vértices de dos vías de igual nivel e hitos por atributos elegibles. La proximidad de 20 m sigue siendo sólo control geométrico.

## Corrección del índice ya publicado
La ejecución 46292916969 detectó 87 de 88 entradas sin dependencias necesarias. Se usa exclusivamente el mapa calculado de los extremos reales de cada tramo para actualizar el índice versionado; no se toca ningún sector ni huella. La CI ahora exige cero discrepancias. El primer servidor Overpass respondió HTTP 502; se agrega una alternativa acotada, sin afirmar cotejo externo completado.

## Relevo posterior
Run 46293084079: el mock usaba una flecha como constructor Function, de modo que `new` lanzaba TypeError, no SyntaxError. Se usa constructor real y se verifica además que un error genérico siga siendo arranque. Run 46293084084: API35 verde, API24 ni siquiera compiló por HTTP 429 de Maven Central. Un solo APK verificable SHA256 se distribuye a los dos emuladores; caché Gradle y reintento acotado sólo ante 429. No se modifica la exigencia jugable de API35 ni el contrato de aviso API24. Firma Eón.

## Cotejo externo: alternativa API cartográfica
Run 46294323144 aprobó la red local (cero dependencias ausentes, 20 + 20 controles), pero los dos servidores Overpass devolvieron 502 y timeout. Se agrega una consulta de respaldo a la API pública OSM 0.6 en cuatro teselas acotadas, secuenciales, sin reintentos; convierte XML a geometría del auditor y descarta etiquetas ajenas, usuarios y datos personales de edición. La fecha de adquisición se distingue de la fecha base Overpass. La CI prueba deduplicación y rechazo de geometría incompleta. El cotejo externo aún necesita respuesta efectiva.
