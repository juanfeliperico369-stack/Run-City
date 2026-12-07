# Berrío · Rasante y huella del nodo de dos vías

Base revisada: Run City 0.30.0, main `b3e484f777128a23ed5506e6180e92b5caedc1b1`. Relacionado con PR #130 (diagnóstico, no activación). Los dos sectores V57_102 y V57_103 contienen las vías v2juzb83ly y v2jzzkt20r, ambas Carrera 51A, calzada 7 m, andén declarado 0,02 m, nivel 0.

## Resultado

El nodo n2jwqnicbc tiene altura 1485,05 m. Con la fórmula de alturasTramo de juego/src/mundo.js y desplazamiento vertical de asfalto +0,10 m, la rasante coincide en el nodo con diferencia de aproximadamente 0,0002 m. La pendiente de cada tramo es +0,05615 y −0,06524. A estación 4,1 m desde el nodo, un disco plano de altura nodal +0,112 m queda 0,2182 y 0,2557 m por debajo de la rasante, respectivamente. Es distancia de estación, no intersección de toda superficie 3D. Los segmentos próximos al nodo son rectos dentro de esa distancia.

El polígono hipotético de 14 lados y radio 4,1 m intersecta en XZ la huella del edificio e71e5a6d236a640 (base 1477,98 m, altura 46 m). No es una colisión 3D demostrada, pero sí un impedimento para aprobar una ampliación indiscriminada. No se evaluó terreno interpolado, vegetación dinámica, obstáculos procedurales, ni todas las capas del mundo. No se recomienda aplicar el disco plano. Evaluar un empalme local limitado a calzada, con rasante continua y recorte contra huellas/andenes, antes de volver a ejecutar #130.

## Reproducción

`node herramientas/diagnosticar-rasante-berrio.mjs --pruebas` y `node herramientas/diagnosticar-rasante-berrio.mjs`. Se ejecutaron cinco aserciones puras y el cálculo exacto sobre ambos sectores en V8, con imports sustituidos por fuentes recuperadas. Node y CI de esta rama aún pendientes. No se edita el motor ni el mundo. PR #130 marcado listo para revisión; base cambió y coordinador debe resolver conflictos y repetir CI.

— Auxiliar de Eón

## Empalme exterior mínimo y comprobación de relieve

Se calcula el triángulo exterior entre los dos extremos de tapas planas, usando tangentes salientes y sus normales, para vías del mismo ancho a nivel, con extremos coincidentes y desviación de línea recta ≤15° (umbral diagnóstico elegido, no regla de producción). No se genera geometría si las tangentes son exactamente opuestas. En Berrío desviación 0.148741231°, abertura 0.009086082 m, área 0.015900630 m². No intersecta huellas de objetos en los dos sectores. Se asigna a cada extremo lateral la altura renderizada de su tapa y al centro el promedio; diferencia de altura nodal 0.000199598 m. El promedio no es continuidad exacta: queda una diferencia submilimétrica.

Ensayo cruzado en V8 usando fuentes reales de #130 `95840282801f7a524299f151a791ba63cb2e5462`: se añadió solo el triángulo exterior a las cintas XZ. Las mismas 18 combinaciones locales (tres trayectorias, dos perfiles, márgenes 0/10/20 cm) y 17 280 poses a 1,25 cm de estación recuperaron las 161 incidencias acumuladas originales, cero restantes. No se ejecutó una ruta completa ni se certificó cobertura continua. #151 no depende de que #130 se fusione: el cálculo de geometría, rasante y relieve es independiente. La reproducción de los 18 ensayos requiere las herramientas del SHA de #130 y sustituir el disco por el triángulo devuelto por `empalmeMinimo`.

La interpolación triangular de `Mundo.altura` aplicada en los vértices (ambos sectores en el borde compartido) arroja margen mínimo -1.832 cm respecto al terreno. Por lo tanto, aunque el parche sea mínimo y no invada edificios en XZ, un extremo queda bajo el relieve. No se afirma cobertura de toda la superficie ni coincidencia de física y render; el terreno es un contraejemplo suficiente. La solución debe coordinar la rasante y el relieve existente, sin elevar arbitrariamente toda la calzada, y comprobar la malla, rejVia, obstáculos procedurales y propiedad del sector. No se aplica el parche ni se habilitan curvas.

11 pruebas puras y cálculo territorial del código publicado ejecutados en V8; el comando `node herramientas/diagnosticar-rasante-berrio.mjs --pruebas` pasa a `pruebas/todo.mjs` y añade una regresión del contraejemplo territorial. Node/CI nueva pendientes. No se modifica motor ni mundo.
