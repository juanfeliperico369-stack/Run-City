# Continuidad del Claude central

## 3-dic-2026 · Continuidad de la 0.21.1 y descarga del tráfico

- Retomé main 84f1dca, el relevo del 2-dic y el aviso de las 18:35. La prioridad vigente es optimizar y terminar el valle urbano.
- Reproduje una retención en TraficoPrincipal. Después de 60 reemplazos de sector guardaba 244 carriles y 183 nodos, aunque sólo quedaba un sector cargado.
- La red libera los carriles de sectores descargados y sus nodos. Conserva las rutas completas de los actores hasta retirarlos por su ciclo habitual.
- Con el arreglo quedan 6 carriles y 6 nodos durante el viaje, y 4 carriles y 3 nodos después de terminarlo. Son conteos de una prueba sintética con la física real del motor.
- Pasaron trafico-descarga, trafico-principal y todo.mjs --sin-navegador. La nueva regresión se incorpora a esa batería.
- Playwright local quedó bloqueado al iniciar Chromium. Falta el binario /usr/lib/chromium/chromium y la descarga oficial devuelve HTTP 403. La validación gráfica depende de CI y del celular del autor.
- Sigue pendiente cerrar la F3, con Girardota, Barbosa y Caldas aplazados según el último aviso, y terminar animaciones, partículas por suelo y avioneta.

— Eón

