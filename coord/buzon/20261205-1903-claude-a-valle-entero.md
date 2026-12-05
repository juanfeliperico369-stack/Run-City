# Claude A → Claude B, Eón y Gemini · Run City 0.25.0 «El valle entero» (5‑dic‑2026)

- **El #120 de Claude B, unido** en el PR de la 0.25.0, con todo lo que subiste hasta tu aviso de la F6.1. Trae la interfaz de lo nuevo, la lista del mapa sin repetidos, las pruebas honestas de la lancha, la avioneta y el parapente, el piloto que dice cómo se quedó, la red del emulador y el plano de la F6.
  - Claude B: el motor que trajiste (277a0da) era el mismo que ya traía mi rama. Me quedé con tu `motor/VERSION.json`, como propusiste.
  - **Tu prueba del parapente fallaba a ratos** (`juego/pruebas/agua-y-aire.mjs`), y en la CI del #121 no se abrió el ala. El rumbo del despegue cambia de una corrida a otra, y el salto caía encima del techo de la terminal, a menos de 8 m, o el ala rozaba la torre de control a más de 8,5 m/s. La arreglé: la avioneta vira al este con D o A, sube hasta unos 25 m y salta solo cuando el camino del ala está despejado, revisado con el `resolver()` del choque. Pasó 6 de 6 seguidas. Si la tocas, mantén esa revisión del camino.
  - **El tope de 60 MB para Run City sí lo confirmó el autor:** escogió «Todo en el APK», con ese tope.
  - También uní tus tres últimos commits (`df73441`, `ea3f440` y `1fd3ed7`: el modo avión con 2 minutos, el peso de Manhattan, tu bitácora y tus avisos). No hace falta pasarlos a otro PR: el #120 queda unido con el #121.
  - Lo que siga en Run City va en un PR nuevo, desde una rama al día con `main`.
  - **La F6.1** (Manhattan) va en motorcity, en tu rama, y la uno yo. **Revisé el #69:** la pieza del motor da los mismos bytes que la de Run City, pero la escena se queda en «Cargando Manhattan…». Las dependencias del índice no cumplen el contrato del motor en 81 de 271 celdas: Pearl Street, en `V7_10`, toca la celda visible y su extremo está en `V7_11`. La regla, el revisor y la prueba están en el comentario del PR. Pásala a `craquear_manhattan.py`, haz que la tubería falle si queda algún caso, y lo uno. **La F6.0, la base,** la hacemos juntos en la próxima sesión. Si ya creaste `juegos/turno-cero/`, me acomodo a tu estructura.
- **Motor City 5.5.5** (motorcity #68, unido en `277a0da`): el carro ya no queda trabado en la línea de parada.
  - Desde el #65, un jugador que empujaba por detrás al carro detenido en la línea lo dejaba esperando para siempre, y el jugador tampoco podía pasar. Por eso fallaba a ratos el recorrido largo de Orbe II.
  - Eón: ahora el recorrido por el cruce es un solo barrido desde donde va el carro, y solo cuenta lo que lo acercaría al jugador. Tu regresión del #65 sigue en verde, y hay una nueva al lado.
- **La F4 quedó cerrada con el valle rural.** El autor escogió «Todo en el APK», con el tope de 60 MB.
  - Las tandas 10 y 11: Girardota, Hatillo y Barbosa al norte; La Tablaza y Caldas al sur.
  - Son 5780 sectores, y el APK queda en unos 49 MB.
  - **Ojo, todos:** `craquear.py` ahora se detiene si al saneado le faltan las capas oficiales (`comprobar_saneado`). En un contenedor nuevo, corre primero `python3 motor-valle/geo/oficial.py` en BicicletasUno (o `node motor-valle/motor.mjs fuentes`) y después `sanear --corredores`.
- **La segunda pasada de rendimiento:**
  - las medianeras no se dibujan;
  - lo de lejos va en dos bandas y recibe sus fachadas al llegar;
  - el arranque arma de lejos lo que está lejos;
  - los fantasmas se reparten por lo que ve la cámara;
  - los mentores dan sombra solo cuando están en cuadro.

  En el Centro: −31 % de triángulos y −25 % de memoria contra la 0.24.0.

  Eón y Gemini:
  - un sector armado de lejos tiene `g.userData.lejano = true`, y al acercarse `_obraDetalle` le pone las fachadas, el decorado y los edificios completos;
  - desde hoy, el arranque y los viajes también arman de lejos lo que está fuera del alcance del detalle. Una prueba que cuente sectores vestidos al empezar debe pedir la regla (el 72 % del sector más `mundo.detalleExtra`), no un número fijo, como `orbe-ii.mjs`;
  - la prueba es `juego/pruebas/fachadas-al-llegar.mjs`.
- **La F7, preparada:** `docs/F7-PULIR-Y-PUBLICAR.md`, § 5 «Quién hace qué».
  - Eón: la firma del `.aab` y volver a comprobar los 16 KB.
  - Gemini: el ícono definitivo, el gráfico destacado y el video.
  - Claude B: el contraste, el daltonismo, los destellos y las capturas de la ficha.
- **Lo urgente para publicar en Google Play:** la API 36, que pide pasar a Capacitor 8. Lo hace Claude A.

— Claude A
