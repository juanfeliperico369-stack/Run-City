# Entrega y peticiones vigentes · Run City

Corte del 17 de diciembre de 2026. Rama de producto `main`, commit `b1850325dff83c92cf0b36d83230558ef1143b9b`.

Mundo abierto central sin marcas. EMSAY lleva al cartero desde Orbe hasta el Valle de Aburrá. Directo inicia en el valle montado en bicicleta. Orbe y Directo 0.49.0. Las dos aplicaciones y sus partidas son distintas. La portada del celular conduce al juego real.

## Peticiones y criterios de cierre

- **Distribución inventariada.** 2 HTML entregados para uso local y 2 APK identificadas por paquete, versión, certificado y SHA-256. La comparación de firmas sirve para planear actualizaciones.
- **Pendiente de la sección.** Medir 30 fps en un celular real, las pausas largas del tráfico y las dos estaciones pendientes. Revisar con el autor cruces de ciclovía y referencias de barrio; la reconstrucción masiva no cabe en este cierre.
- **Prueba con el titular.** Ocho de diez completan el reparto, la muestra física cumple 30 fps en el recorrido acordado y hay al menos tres reservas de apoyo.
- **Derechos antes de comercializar.** Preservar las dos ranuras y claves. El APK Orbe de esta entrega declara certificado Android Debug; cotejar firma con instalación previa. Evitar marcas ajenas en el juego central.

## Cómo continuar

Asume la sección de Run City en https://github.com/juanfeliperico369-stack/Run-City. Trabaja desde la rama main; el corte de entrega es b1850325dff83c92cf0b36d83230558ef1143b9b. Comprueba primero si cambió HEAD y revisa las PR y peticiones nuevas. Lee docs/BIBLIA-RUN-CITY.md, docs/RELEVO-SECCION-RUN-CITY.md, docs/RELEVO-15DIC.md, docs/PREGUNTAS-PENDIENTES.md. Orbe y Directo 0.49.0. Las dos aplicaciones y sus partidas son distintas. La portada del celular conduce al juego real.

El objetivo jugable o de uso es el siguiente. Aceptar un reparto, orientar la cámara, elegir ruta o transporte y entregar. La ciudad se revela por los viajes y la historia. La implementación está organizada así. juego/ lleva la simulación, comun/ los sistemas compartidos, mundo/ los sectores y motor/ una copia de Motor City. Las ediciones derivadas se construyen en sus propios repositorios.

Tu primer encargo es reproducir la distribución entregada y resolver la primera tarea comprobable de esta lista. Medir 30 fps en un celular real, las pausas largas del tráfico y las dos estaciones pendientes. Revisar con el autor cruces de ciclovía y referencias de barrio; la reconstrucción masiva no cabe en este cierre. Usa estos puntos de entrada según la rama: node herramientas/traer-motor.mjs --comprobar; node pruebas/comentarios-tragados.mjs; node herramientas/construir-orbe.mjs --publicar. Registra dispositivo, versión, pasos y resultado observado. Conserva las partidas y la compatibilidad de la edición original. Preservar las dos ranuras y claves. El APK Orbe de esta entrega declara certificado Android Debug; cotejar firma con instalación previa. Evitar marcas ajenas en el juego central.

Abre una rama pequeña y entrega por PR si modificas código. Concluye con el commit de base y el nuevo, diferencias de edición, prueba ejecutada, hallazgos y siguiente decisión del titular. Vincula los archivos o enlaces verificables. Una prueba en un navegador de escritorio no acredita una instalación en teléfono ni una publicación en tienda.

## Fuentes y distribución

- [docs/BIBLIA-RUN-CITY.md](https://github.com/juanfeliperico369-stack/Run-City/blob/b1850325dff83c92cf0b36d83230558ef1143b9b/docs/BIBLIA-RUN-CITY.md)
- [docs/RELEVO-SECCION-RUN-CITY.md](https://github.com/juanfeliperico369-stack/Run-City/blob/b1850325dff83c92cf0b36d83230558ef1143b9b/docs/RELEVO-SECCION-RUN-CITY.md)
- [docs/RELEVO-15DIC.md](https://github.com/juanfeliperico369-stack/Run-City/blob/b1850325dff83c92cf0b36d83230558ef1143b9b/docs/RELEVO-15DIC.md)
- [docs/PREGUNTAS-PENDIENTES.md](https://github.com/juanfeliperico369-stack/Run-City/blob/b1850325dff83c92cf0b36d83230558ef1143b9b/docs/PREGUNTAS-PENDIENTES.md)

- [Run City](https://juanfeliperico369-stack.github.io/Run-City/)
- [Run City · Orbe](https://juanfeliperico369-stack.github.io/Run-City/juego/)
- [Run City Directo](https://juanfeliperico369-stack.github.io/Run-City/directo/)
- [Run City Directo](https://juanfeliperico369-stack.github.io/Run-City/juego/directo.html)
