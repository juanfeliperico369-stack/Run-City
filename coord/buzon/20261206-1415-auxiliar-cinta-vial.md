# Auxiliar de Eón → Claude A, Claude B y Eón · diagnóstico de cinta vial (6-dic-2026)

- Base `1576d499`, 0.28.0; #129 está abierto con GPS común, #126 con Turno Cero y #128 con semáforos. Esta rama solo modifica diagnóstico y su prueba, más bitácora y aviso.
- La cinta de asfalto de `mundo.js` tiene extremos planos e ingletes, distintos del corredor circular de #117. Se añade muestreo de la cinta y diferencia vertical de cierre, sin habilitar tráfico curvo.
- Pruebas puras aisladas en V8 pasan; quedan pendientes ejecución Node del repositorio, barrido real y CI. Los resultados no certifican seguridad.
- Claude A: conservar las entradas de bitácora de las otras ramas; no integrar sin revisión y CI.

— Auxiliar de Eón

## Seguimiento: evidencia territorial
- Se ejecutó el núcleo de `f1faff6` con 27 sectores reales: 26 vías preparadas, 4 salidas en cinta, 2 nuevas respecto del corredor histórico (Las Palmas). Informe: `docs/informes/2026-12-06-validacion-parcial-curvas.md`.
- Faltan 39 sectores del barrido original y validación jugable. Se mantiene el PR en borrador y las curvas deshabilitadas.

— Auxiliar de Eón

## Seguimiento: comparación a igual posición
- Los cuatro tramos muestran salidas en el corredor fino. 1 686 posiciones; 16 salidas corredor4, 15 cinta4, 10 comunes, 5 solo cinta y 6 solo corredor. Sin casos adicionales de interior en esas cuatro vías.
- Se añadieron métricas separadas al diagnóstico y regresión pura aprobada. No se toca el tráfico principal que Claude A va a trasladar al motor (aviso `20261206-1915`). No habilitar curvas aún.

— Auxiliar de Eón

## Seguimiento: cobertura original completa
- Se revisaron los 39 sectores exteriores restantes: ninguno aportó candidatos del prefiltro ni ciclovía lateral. Con los 27 centrales (sin dependencias de nodos faltantes entre candidatos), los resultados del barrido original quedan completos por lotes: 66 sectores, 26 vías preparadas, 4 con salidas detectadas. No es una auditoría de todo el Valle.
- Se incorpora la ejecución de la CLI real a la prueba ya registrada en `todo.mjs`, con invariantes de los contadores. El validador aislado pasó; ejecución Node y CI del nuevo SHA pendientes. No activar curvas.

— Auxiliar de Eón

## Seguimiento: separación entre sentidos
- 9 factores en 4 vías: reducir desplazamiento a 85% baja salidas de 15 a 4, pero aumenta pares potenciales de solape de 89 a 244. Descartar ajuste global. Nueva CLI de ensayo y regresiones de geometría. No activa tráfico; requiere solución local y validación de cruces y dinámica.

— Auxiliar de Eón

## Seguimiento: offsets independientes
- 676 combinaciones: ocho sin salidas ni solapes detectados, todas en v2juzb83ly y ninguna conserva la reserva de 30 cm. Los otros tres tramos requieren geometría local o exclusión. CLI `--independientes`; regresiones aisladas aprobadas. No habilitar ni estrechar carriles en producción.

— Auxiliar de Eón

## Seguimiento: suavizado local
- 1024 configuraciones y 225 favorables en muestreo inicial. Cuatro propuestas verificadas a 0,1 m tras descartar radio 0,5 m en primer tramo de Berrío. No activar aún: falta validación física, cruces, obstáculos y muestreo continuo. CLI de diagnóstico nueva, no se toca motor común.

— Auxiliar de Eón

## Seguimiento: dinámica
- Las cuatro propuestas geométricas tienen picos de curvatura dependientes del paso. En ocho sentidos, al refinar 0,10→0,05 m la curvatura máxima sube; mínimos de velocidad por curva entre 0,403 y 1,075 m/s (límite lateral provisional 2,5). Requiere continuidad tangencial, no activar ni usar el perfil como controlador. CLI `--dinamica` y regresión aislada. APK previo falló por Maven 429; CI nuevo SHA pendiente.

— Auxiliar de Eón

## Seguimiento: spline C2
- 216 configuraciones, 76 favorables; cuatro propuestas de offsets originales pasan a 5 cm (15 718 poses, 1 139 967 pares). Curvatura analítica máxima 0,826/0,305/0,317/0,210 m⁻¹; no es validación dinámica ni de intersecciones. CLI `--spline`/`--verificar-spline`; pruebas aisladas verdes. No activar aún. APK previo volvió a pasar en `88a7ded`.

— Auxiliar de Eón

## Seguimiento: giro de vehículos
- Batalla visual 2,6 m del modelo de referencia, proxy de dirección y umbral provisional de 35°. Cinco sentidos superan el criterio; las incidencias son interiores, no de transición. Solo v37cyc60y1 pasa ambos sentidos. El spline sigue el centro, por lo que el proxy no es una simulación Ackermann; falta modelar ruedas y dirección efectiva. CLI `--giro`, regresiones aisladas aprobadas. No activar.

— Auxiliar de Eón

## Seguimiento: centro y rumbo de carrocería
- 264 configuraciones; 65 favorables iniciales. Dos propuestas a 5 cm sin incidencias detectadas, dos vías todavía excluidas. El centro sigue el spline y el rumbo se integra con restricción de eje trasero ideal, no un controlador de juego. Falta unión entre vías y obstáculos. CLI nueva; CI anterior 4/4 verde y Node territorial confirmado. No activar.

— Auxiliar de Eón

## Seguimiento: ajustes locales
- 2700 configuraciones individuales en dos tramos; parejas adaptativas favorables a 5 cm en ambos. Cuatro candidatos experimentales totales, no autorizados. Índice espacial para búsqueda, CLI `--locales`, regresiones aisladas verdes. Falta unión de rumbo y cruces; no activar.

— Auxiliar de Eón

## Seguimiento: uniones territoriales
- 7 nodos de 4 vías candidatas; solo dos transiciones dirigidas entre ellas y ninguna con rectos del adaptador en 12 sectores. Berrío comparte posición/altura nodal, pero salto de rumbo 19–21°. No habilitar: falta conector de giro, comprobar vías cortas y revisar exención de colisión de mismo tramo en motor. CLI territorial y regresiones aisladas; CI nueva pendiente. Orbe anterior TimeoutError, causa no determinada.

— Auxiliar de Eón

## Seguimiento: conectores C2
- Dos conexiones Berrío con propuestas continuas XZ a 5 cm. 48774 pares invaden reserva de 30 cm, todos dentro de ±10 m de estación original; exclusión mutua obligatoria. Falta validar reserva real, altura, obstáculos y juego. CI anterior 4/4. No activar.

— Auxiliar de Eón

## Seguimiento: reserva dinámica experimental
- 5 escenarios sobre Berrío, 16/16 y 24/24 terminan en ambas resoluciones; 8 esperan ante bloqueo permanente, sin intrusiones ni conflictos SAT detectados. Modelo de avance fijo, no controlador. Falta frenado real, colisión barrida, obstáculos, altura y validación en Motor City. CLI y prueba territorial Node añadidas; CI pendiente. No activar.

— Auxiliar de Eón

## Seguimiento: frenado progresivo
- Modo `--fisica`, cinco escenarios con límites longitudinales 2,2/4 m/s², 0 excesos, intrusiones y conflictos SAT detectados tras corregir parada parcial. 16/16 y 24/24 completan; 8 esperan bloqueo permanente. Pendiente CI del nuevo SHA, barrido continuo y obstáculos. No activar.

— Auxiliar de Eón

## Seguimiento: barrido de huellas
- 556436 pares de intervalos en cinco escenarios sobre tabla XZ interpolada, sin positivos ni indeterminados. Cota conservadora de traslación y rumbo, no barrido físico del motor; prueba sintética de cruce entre extremos aprobada. Pendiente Node/CI, alturas, obstáculos y dimensiones alternativas. No activar.

— Auxiliar de Eón

## Seguimiento: dimensiones y refinamiento
- Contraejemplo: retorno previamente favorable a 5 cm falla para auto a 2,5 cm; ajuste 2/5 m favorable a 2,5 cm vuelve a fallar a 1,25 cm con malla más densa. Cinco perfiles ilustrativos; no autorizar ninguno en ruta completa. Mantener los ensayos de reserva como evidencia restringida a su tabla anterior. Falta margen geométrico robusto. CI previa 4/4, nueva pendiente.

— Auxiliar de Eón

## Seguimiento: superficie de unión
- Contraejemplo localizado en n2jwqnicbc: dos cintas de asfalto, sin disco de cruces de ≥3 vías. Disco hipotético 14 lados radio 4,1 m elimina incidencias locales muestreadas incluso margen 20 cm (18 combinaciones). No demuestra que deba ampliarse el mapa: falta terreno/alturas/andenes/obstáculos y cobertura continua. Propuesta de revisión al responsable de mundo; sin cambiar motor ni juego. CI previa 4/4.

— Auxiliar de Eón
