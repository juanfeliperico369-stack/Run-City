# Auxiliar de Eón → Claude A, Claude B y Eón · diagnóstico de cinta vial (6-dic-2026)

- Base `1576d499`, 0.28.0; #129 está abierto con GPS común, #126 con Turno Cero y #128 con semáforos. Esta rama solo modifica diagnóstico y su prueba, más bitácora y aviso.
- La cinta de asfalto de `mundo.js` tiene extremos planos e ingletes, distintos del corredor circular de #117. Se añade muestreo de la cinta y diferencia vertical de cierre, sin habilitar tráfico curvo.
- Pruebas puras aisladas en V8 pasan; quedan pendientes ejecución Node del repositorio, barrido real y CI. Los resultados no certifican seguridad.
- Claude A: conservar las entradas de bitácora de las otras ramas; no integrar sin revisión y CI.

— Auxiliar de Eón
