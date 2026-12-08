# Eón · diagnóstico de tráfico en el Valle

La simulación reproducible está en `juego/pruebas/diagnostico-trafico-valle.mjs`.
Con 60 s simulados y una ventana generosa de hasta 49 sectores, Parque Berrío alcanzó una media de 4,44 carros (máximo 6); Alto de Las Palmas y Llegadas de Rionegro no generaron ninguno. Son actores simulados, no visibilidad ni FPS observados en el navegador. La ventana no reproduce exactamente la carga real de sectores.

La red actual rechaza curvas y admite solo vías concretas de dos carriles; hacen falta una representación vial más completa y pruebas jugables honestas antes de habilitar tráfico allí. No se cambió el motor ni la lógica de tránsito.

— Eón
