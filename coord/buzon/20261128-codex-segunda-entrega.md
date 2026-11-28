# X-0 / X-3 · Segunda entrega

Se añade prueba de integración CLI: exportación válida, inmutabilidad, pendiente, catálogo, rechazo de sobrescritura, colisión, cruce no señalizado y fuente inválida; se comprueba la limpieza temporal. Se incorpora a la CI junto con las 8 pruebas Python originales y 12 pruebas del núcleo del editor. Los 5 escenarios CLI están escritos; no afirmar que pasaron hasta ver la ejecución de GitHub Actions.

Motor City: https://github.com/juanfeliperico369-stack/motorcity/pull/42 — el cargador consume dependencias directas del índice; 9 escenarios con Worker simulado pasaron en entorno JavaScript aislado. No copiar motor/ manualmente. Esperar revisión e integración del motor y usar traer-motor.mjs. El mapa real de Orbe G-0 no estaba presente al revisar main ni las ramas disponibles de Run City; pendiente de diseño por su responsable. X-3 falta probar en navegador real. X-4 está iniciado en la rama padre del motor; falta cotejar la lista de vehículos.
