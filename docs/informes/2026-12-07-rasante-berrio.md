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

## Intersección continua con el relieve y cobertura física en planta

Se recorta el triángulo de empalme por los semiplanos de cada triángulo de relieve, usando la diagonal exacta del renderizador. En cada pieza, la diferencia de alturas es afín; extremos en vértices y área bajo el terreno por recorte con la línea de diferencia cero. La suma de áreas debe coincidir con el área del empalme dentro de tolerancia. No es muestreo de puntos ni se usan alturas bilineales. La aritmética es de coma flotante, no predicados exactos simbólicos.

| Magnitud | Resultado |
|---|---:|
| Área cubierta | 0,0159006305 m² |
| Área bajo terreno | 0,0044964857 m² |
| Fracción enterrada | 28.2787 % |
| Margen vertical mínimo | −0,018318872 m |
| Margen vertical máximo | +0,097819799 m |
| Piezas de relieve | 1 (V57_102, celda 15/24) |

En `Mundo.superficie`, los segmentos viales usan distancia al segmento con proyección acotada al extremo y radio `rs=t.ancho_m/2` (no el ancho de calzada). Las dos vías del nodo tienen radio 3,52 m; los tres vértices del empalme están a ≤3,50 m del extremo compartido. Por convexidad de cada disco, todo el triángulo está dentro de ambos discos de extremo, con margen radial de 0,02 m. Es solo cobertura XZ geométrica, condicionada a que los segmentos estén cargados e indexados. La altura de física depende además del máximo terreno/vía y del umbral de 0,7 m del actor; no se afirma coincidencia de altura, ni ausencia de obstáculos. Por tanto no hay justificación aquí para ensanchar la cápsula física: primero resolver la visualización y coordinar la rasante. Un parche aislado elevado para sobresalir crearía una diferencia con las tapas originales; no se adopta. No cambiar datos del mapa, motor ni producción.

17 pruebas puras (11 anteriores y 6 nuevas) y ejecución exacta territorial aprobadas en V8. La regresión territorial del comando --pruebas ahora comprueba cobertura y contraejemplo de enterramiento; ya estaba incorporada en pruebas/todo.mjs. CI del nuevo SHA pendiente. Próximo: auditar la superficie de apoyo efectiva y proponer empalme visual coherente, limitado y reversible.

## Generalización del diagnóstico a un sector con halo

Se carga V57_103 y los ocho vecinos inmediatos (V56_102–V58_104); 183 nodos únicos y 258 tramos únicos, sin duplicados incompatibles. Se cuentan solo los nodos cuyas coordenadas están dentro del sector central, con límites inferiores inclusivos y superiores exclusivos. Se construye índice de incidencia de los tramos cargados (no prueba exhaustiva de incidencia de todo el mapa). Filtro conservador: dos vías y ninguna otra red incidente, cruce ninguno, nivel 0, tipo local/avenida/carretera, igual ancho de calzada, extremos cargados y coincidentes, desviación ≤15°. Se comprueba relieve, huellas de objetos, cobertura física XZ y desnivel nodal ≤1 mm (umbral diagnóstico elegido). Se clasifica por primera incidencia encontrada; no es autorización.

| Clasificación | Nodos |
|---|---:|
| Grado vial distinto de 2 | 7 |
| Otras redes | 2 |
| Tipo o nivel excluido | 2 |
| Bajo relieve | 1 |
| Candidato pendiente | 4 |
| Total | 16 |

| Nodo | Abertura (mm) | Área (m²) | Margen mínimo de relieve (cm) | Estado |
|---|---:|---:|---:|---|
| n2ix6ikqmf | 0,812 | 0,001927 | 9,737 | candidato pendiente |
| n2ix6ikskk | 6,593 | 0,011537 | 8,779 | candidato pendiente |
| n2ix6il0qu | 0,147 | 0,000405 | 7,040 | candidato pendiente |
| n2jwqnicbc | 9,086 | 0,015901 | −1,832 | bajo relieve |
| n2k4segqu0 | 27,596 | 0,068990 | 9,819 | candidato pendiente |

Los cuatro candidatos no presentan huellas intersectadas en los sectores cargados, enterramiento ni falta de cobertura física en planta en el ensayo. No se evalúan obstáculos procedurales, altura efectiva de física, visibilidad, líneas/andenes ni tráfico. No extrapolar a sectores sin halo o con dependencias territoriales no cargadas. La herramienta exige nueve archivos y no omite sectores ausentes; sectores periféricos necesitan política de cobertura explícita. Ejecutar `node herramientas/auditar-empalmes-valle.mjs V57_103` o `--pruebas`. Se ejecutó el cálculo de la auditoría sobre datos reales de `49269990ee0214e725621f80f9164af385e47978` en V8; la nueva regresión Node queda añadida al runner. CI nueva pendiente. No se modifica mapa ni motor.

## Auditoría de las tres puertas del índice territorial

Se usaron las posiciones reales de `indice.json`: parada_berrio V57_103, alto_palmas V71_61 y aeropuerto_rionegro V120_68. Nueve sectores por zona; los halos son disjuntos. Se ejecutó el cálculo de `cb630c919df7bf7a5a25036be8627debcec5a149` sobre cada conjunto en V8 (Berrío en la intervención previa), con comprobación de consistencia. Los números de nodos/tramos se suman por zona, sin deduplicación global. Solo se clasifican nodos interiores de los tres sectores centrales, no de los 27 sectores completos.

| Zona | Nodos de contexto | Tramos de contexto | Nodos centrales | Empalmes | Candidatos pendientes | Bajo relieve | Fuera de filtro |
|---|---:|---:|---:|---:|---:|---:|---:|
| Berrío | 183 | 258 | 16 | 5 | 4 | 1 | 11 |
| Alto de Las Palmas | 70 | 84 | 10 | 4 | 2 | 2 | 6 |
| Aeropuerto Rionegro | 22 | 24 | 2 | 1 | 1 | 0 | 1 |
| Total | 275 | 366 | 28 | 10 | 7 | 3 | 18 |

| Nodo adicional | Área (m²) | Margen mínimo (cm) | Fracción enterrada | Estado |
|---|---:|---:|---:|---|
| n3594argq4 | 0,088212 | +1,619 | 0% | candidato pendiente |
| n3594arkza | 0,000658 | −13,039 | 95,977% | bajo relieve |
| n35bcfcls8 | 0,062517 | +10,102 | 0% | candidato pendiente |
| n35lsl4w3s | 0,551626 | −63,494 | 98,708% | bajo relieve |
| n5bewlqfvd | 0,060098 | +10,219 | 0% | candidato pendiente |

Los dos contraejemplos de Palmas muestran que una elevación uniforme de unos centímetros no resuelve todos los casos. No se deduce que la carretera completa tenga ese desnivel: es la diferencia en el triángulo hipotético. Se amplía `node herramientas/auditar-empalmes-valle.mjs --pruebas` a las tres zonas y se añade `--zonas` para obtener JSON sin imponer los recuentos de regresión. Se exige halo completo y sin sectores duplicados también al llamar a la función. Cuatro comprobaciones puras de agregación, ausencia y alteración de contraejemplo aprobadas en V8 con fixtures; ejecución Node multizona del nuevo SHA pendiente. No incluye Bello, que no es puerta del índice, ni inventario total del valle. No se aplica reparación alguna, ni se cambia motor/mundo.
