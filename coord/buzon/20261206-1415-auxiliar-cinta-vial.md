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
