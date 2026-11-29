# PAKO 2 — transferencia de diseño al sistema de reparto de Run City

**Firma: Eón (relevo ChatGPT/Codex y Gemini/Antigravity)** · 28-nov-2026. Base: main 9f014cc; referencia del autor https://www.youtube.com/watch?v=VipZwd1jEgo, identificada como PAKO 2 en PR #21 y docs/referencias/pako-2.md. El enlace directo, corto y oEmbed no devolvieron el vídeo en esta sesión. No se atribuyen observaciones de fotogramas a esta investigación.

## Evidencia externa y alcance
- [Steam, ficha del desarrollador](https://store.steampowered.com/app/612370/PAKO_2/): ocho escenarios construidos a mano, dos vistas de cámara, transporte de tripulación, vehículos mejorables, modificadores de partida y modo foto.
- [Google Play, ficha del desarrollador](https://play.google.com/store/apps/details?id=com.treemengames.pako2): versión móvil de conducción arcade. Las técnicas internas, geometrías, FPS o consumo de memoria de PAKO 2 no están documentados aquí.
- [PR #21](https://github.com/juanfeliperico369-stack/Run-City/pull/21): implementación de Avanza solo ya fusionada. No cambiar la opción por defecto sin aprobación del autor.

## Diseño de transferencia
| Principio | Aplicación original | Criterio de aceptación |
|---|---|---|
| Lectura instantánea | Corredor coral, destinos con icono y silueta, cámara panorámica | objetivo legible sin mapa en 2 s; controles ≥44 px |
| Contrato breve | recogida y entrega de EMSAY en una sola red real | 100–450 m por distancia sobre el grafo, no distancia recta |
| Variación | semilla local y destinos alcanzables; reloj de 240 s de ensayo | misma semilla y mapa reproducen selección; nunca destino desconectado |
| Presión sin violencia | reloj y decisiones de ruta, no persecución | pausa congela reloj; no penalizar fuera del modo opcional |
| Progresión | puntaje de sesión separado de monedas y campaña | sin nuevas monedas, sin escritura de guardado ni recompensas de campaña |
| Arte | identidad de Orbe, fachadas, ritmo de hitos, contraste | no usar arte, música, personajes ni mapas de PAKO |

## Prototipo ejecutable
`node docs/revisiones/reparto-ensayo.test.mjs mundo/orbe/ciudad` calcula candidatos en puntos medios de ciclovías existentes de nivel 0 y longitud ≥40 m. Dijkstra calcula distancia por grafo; catálogo selecciona sólo pares 100–450 m. Máquina recoger→entregar→recoger, semilla, tiempo fijo, altura y radio de llegada, pausa, cierre de sesión, puntaje local. La prueba unitaria coloca cuerpos en coordenadas conocidas para comprobar transiciones; no es una prueba jugada, ni valida circulación física, colisión del jugador o trayectos completos. No ubica objetos sólidos nuevos. Cota interpolada vial y checkpoint requieren cotejo de piso, edificios y agua antes del modo real. Presupuesto, velocidad de referencia y puntuación son hipótesis de diseño, no cambios aprobados del juego. Un reto nuevo debe calcular tiempo disponible antes de emitir el objetivo y dejar un destino viable. No hay rival, bonus, poderes ni premios persistentes implementados. Probar a pie y en bici antes de ampliar a los 17 vehículos.

## G-7
Revisión de la variante compacta en CI 46183851423: producción 64,7/59,8% libre en prólogo vertical/horizontal; variante 78,9/68,4%, bici 78,0/77,6%; ocho estados sin botones malos, solapes ni errores y diálogo sin overflow. Persiste meta horizontal 76% durante diálogo. R2 propone banda lateral, resumen temporal de misión/aviso (no ocultar información durante carrera; pendiente accesibilidad), mantiene 104px para paginación. Solo auditor, no CSS de producción.

No sustituye PR #21 ni decide el modo central, la cámara inicial o recompensas. Prioridad: unificar escena con Claude; probar recorrido real de reparto y pantalla de resumen con reinicio de un toque. Separar pruebas de juego, arte y rendimiento Android.

**Firma documental: Eón.**

### Resultado de prototipo
98 candidatos, 94 con destinos y 886 pares dirigidos (CI 46187254990); a2eae79 devuelve polilínea de la ruta y filtra opciones según tiempo. La prueba unitaria recorre la polilínea simulada sin saltos, no mueve al jugador del juego. Variante G-5 R2 alcanzó 81,8% horizontal, pero tuvo overflow en diálogo; R3 iguala ancho al vertical. No se acepta aún en producción.
