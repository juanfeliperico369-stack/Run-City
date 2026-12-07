# Berrío · Rasante y huella del nodo de dos vías

Base revisada: Run City 0.30.0, main `b3e484f777128a23ed5506e6180e92b5caedc1b1`. Relacionado con PR #130 (diagnóstico, no activación). Los dos sectores V57_102 y V57_103 contienen las vías v2juzb83ly y v2jzzkt20r, ambas Carrera 51A, calzada 7 m, andén declarado 0,02 m, nivel 0.

## Resultado

El nodo n2jwqnicbc tiene altura 1485,05 m. Con la fórmula de alturasTramo de juego/src/mundo.js y desplazamiento vertical de asfalto +0,10 m, la rasante coincide en el nodo con diferencia de aproximadamente 0,0002 m. La pendiente de cada tramo es +0,05615 y −0,06524. A estación 4,1 m desde el nodo, un disco plano de altura nodal +0,112 m queda 0,2182 y 0,2557 m por debajo de la rasante, respectivamente. Es distancia de estación, no intersección de toda superficie 3D. Los segmentos próximos al nodo son rectos dentro de esa distancia.

El polígono hipotético de 14 lados y radio 4,1 m intersecta en XZ la huella del edificio e71e5a6d236a640 (base 1477,98 m, altura 46 m). No es una colisión 3D demostrada, pero sí un impedimento para aprobar una ampliación indiscriminada. No se evaluó terreno interpolado, vegetación dinámica, obstáculos procedurales, ni todas las capas del mundo. No se recomienda aplicar el disco plano. Evaluar un empalme local limitado a calzada, con rasante continua y recorte contra huellas/andenes, antes de volver a ejecutar #130.

## Reproducción

`node herramientas/diagnosticar-rasante-berrio.mjs --pruebas` y `node herramientas/diagnosticar-rasante-berrio.mjs`. Se ejecutaron cinco aserciones puras y el cálculo exacto sobre ambos sectores en V8, con imports sustituidos por fuentes recuperadas. Node y CI de esta rama aún pendientes. No se edita el motor ni el mundo. PR #130 marcado listo para revisión; base cambió y coordinador debe resolver conflictos y repetir CI.

— Auxiliar de Eón
