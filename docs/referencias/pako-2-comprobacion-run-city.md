# PAKO 2 · referencia del autor y comprobación en Run City

El autor señaló [este video](https://www.youtube.com/watch?v=VipZwd1jEgo) de PAKO 2 como referencia de cómo desea que se sienta el proyecto. La investigación y sus fuentes están en [pako-2.md](pako-2.md). En esta comprobación no se pudo abrir YouTube ni la ficha externa por restricciones de red: las observaciones siguientes describen **Run City**, no afirman que el video se haya visto ni miden PAKO 2.

## Lo que ya se puede comprobar

- En `juego/`, Ajustes → Manejo ofrece **Avanza solo**: el vehículo avanza y dos zonas táctiles sirven para girar; al tocar ambos lados se frena. Libre sigue siendo el valor inicial. La prueba `juego/pruebas/navegador.mjs` comprueba la selección, giro y frenado con toques reales.
- La misma prueba recorre Orbe, entra y sale de la carrera por la ciclorruta y comprueba pausa, teclado, palanca y garaje. En la ejecución local a 412 × 860 pasó; esto no equivale a una prueba de sensación en un celular físico.
- El plan mantiene una cámara única cenital inclinada, con seguimiento de rumbo y controles manuales, una ciudad continua y la sensación arcade de EnCicla. El video es una referencia prioritaria para afinar esas decisiones con el autor.

## Qué contrastar cuando el video sea accesible

1. Encuadre durante rectas, curvas y frenadas: altura, inclinación, espacio delante del vehículo y estabilidad del seguimiento. Compararlo con Orbe a la misma orientación de pantalla.
2. Respuesta al primer toque, recuperación de colisiones, radio de giro y facilidad para leer obstáculos. Medir y probar con personas antes de cambiar valores.
3. Legibilidad de la ciudad, paletas, escala percibida y continuidad de recogidas y entregas. Distinguir una misión breve de la exploración libre y conservar las rutas del mismo mundo.
4. Ritmo del sonido y respuesta a velocidad o urgencia: usar música y arte originales, con pausa y opción de silencio.

El documento previo propone «Reparto exprés» y una selección de mejoras; siguen siendo propuestas, no funciones terminadas ni decisiones nuevas del autor. También queda pendiente probar cámara, rendimiento y controles en Android físico.
