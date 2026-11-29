# Dirección central y puerta de salida F2 · 29-11-2026

Firma documental: Eón. Run-City es el repositorio principal por instrucción del autor; motorcity es la fuente de motor. No se reemplazan los motores de los derivados todavía.

## Corte comprobado
- Motor City #56 fusionado en f77053fb62216dcb68e94a29644cc226d54aaf05. #57 (4d2fc66fca1e6cc86e1c8bd720d92959030a6bb9) es marco A-P8 optativo; dos workflows aprobados, compilación/Chromium móvil aún pendiente al corte. Falta escena de producción, rayos, gestos, oclusión, modelos y tráfico. Mantener adaptador actual hasta validar la migración conjunta.
- Run City #37 unido en la rama de Eón, no en main. #35 (02c7cb6c12a312a5ad0b50be5f174a6a9c853f31): mundo, territorio y paquete offline aprobados en ejecución 46235483206; navegador aún en ejecución al corte, recorrido largo omitido. #38 (451f238c1db023322ecf72f845497bb2fba830d7) tuvo fallo de noche en Brisamar, ejecución 46234410234. No unir ambos candidatos por duplicado: comparar cambios exclusivos y conservar guardados/GPS/paquete del #35.
- RunRunZero #6 fusionado 8a8347634cc8b45e9382ad5c6732870a299d85c8, MetroZero #12 fusionado ef23f63c6e41582d16e2d04fede270831fccddf5, BicicletasUno #11 fusionado 57af1a41e5ff148367b72f3527ce2e9acd193b80. Sólo documentos y arte conceptual, no motor. EnCicla tenía CI verde; en los otros dos no se encontraron ejecuciones asociadas a esos SHA.
- Gemini rondas 5–9 integradas según relevo de Claude A en main: comun/arte sigue catálogo, no instalar otro tráfico/iluminación paralelos.

## Inventario del candidato #35
Fuente: log del job mundo 141260441980, ejecución 46235483206. Caja 5500×4500 m, tierra seca 19038800 m², 94/99 celdas, 90 registros/33 nombres, 1019 nodos, 2589 huellas (2192 edificios, 218 bodegas, 163 casas, 16 hitos), 60 hitos únicos de datos, 11 IDs de agua. Vial 1186 tramos / 79279.6794 m; ciclovía 152 / 15416.6521 m; 2416972 bytes de sectores, máximo 118263. 309 edificios nuevos. Brisamar 5.31 km, Punta Sal 5.22, Mirador de la Bruma 3.64, muelle 5.63 desde Km0 por grafo vial; no equivalen a viaje real. Playas 924×60 m (99% arena) y 563×55 m (100%). Faro Mayor y Farallones tienen vista por relieve; Bruma no. El inventario es del candidato, no de la versión publicada.

## Puerta de salida
1. A-P8: integrar una única frontera render/datos y verificar brújula, cámara, controles, modelos, luces, tráfico, rayos; comprobar también guardados y coordenadas históricas.
2. B-R1: mundo único del motor; exportador oficial con SHA fijado. Portar A-P10 ambiente, A-P11 arquitectura y A-P16 suelos/vegetación, con catálogo Gemini como referencia; una sola fuente por sistema. B-R2 repartidor y actividades pendientes.
3. Brisamar día/noche, GPS, viaje de capital a pueblo y vuelta sin teletransportes, comprobar carga/descarga, guardado y paquete modo avión. Este cambio activa recorrido largo en PR y guarda inventario JSON como artefacto; los resultados nuevos están pendientes.
4. A-P12 presupuesto por sector, A-P14 resolución dinámica, E-P9 Android físico, E-R3 cruces; no tratar SwiftShader/emulación como certificación de FPS de un móvil. Codex #23 emulador pendiente según relevo previo, revisar antes de publicar APK. No publicar como estable sin evidencia.
5. F3 sólo tras los bloqueantes de F2: Rionegro–Las Palmas–Centro. F4 Valle/Guatapé, F5 EnCicla y Metro, F6 Turno Cero, F7 publicación. Mantener nuevas ciclorrutas como pendiente explícito: los 15.417 km no crecieron en Orbe II.

## Cambios técnicos de este relevo
Amplía filtros de CI para evitar que un cambio en motor/, juego/orbe/ o recursos compartidos omita validación territorial. Recorrido largo en pull_request y manual, inventario descargable en CI; prueba de ruta con fileURLToPath y diagnósticos explícitos ante grafos desconectados, exige distancia y sectores recorridos. Sin tocar datos de Orbe ni motores exportados. Revisión estática únicamente; esperar CI del nuevo SHA antes de unión.

## Incidencia confirmada después del corte · Brisamar nocturna
El job 141260442141 del #35 terminó rojo: guardado, 9 sectores/160 casas deco, muelle 805 m/83 s y vuelta 819 m/86 s, 17 mil triángulos y 26 llamadas de dibujo aprobados. A las 21:00, noche=1 y luces=0 (timeout). Causa geométrica identificada por revisión de código/datos J-N4: calzada 6 m, andén 2,2 m, ancho total 10,4 m; el candidato a poste quedaba a 4,21 m del eje, mientras libreDeVias lo rechaza por debajo de 4,51 m. Nuevo desplazamiento de 4,56 m para postes programados (todavía dentro del andén: límite 5,20 m), sin tocar las comprobaciones de agua, edificios ni otras vías. Los decorados históricos conservan sus reglas. La aserción de luz nocturna real no se relaja. Corrección propuesta, pendiente de CI; no declarar resuelta hasta el navegador verde.
