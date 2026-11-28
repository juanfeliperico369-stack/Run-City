# Relevo G-6 / G-7 · Eón — 28-nov-2026

Base de revisión: Claude B PR #17, f96456ce114a6f6bad5276429291a4b2b3e9aa09. Diseño original y guiones: Antigravity (Gemini), PR #16 y anteriores. Cambios de esta entrega: Eón (ChatGPT), en relevo autorizado por el autor.

- R5 y §7 del plan: hojas y créditos aparecen en el acto 1 del valle; Orbe entrega páginas. Catálogo M-01..M-05 alineado a prologo.json (40/60/70/90/120 páginas); se conservan las recompensas regionales M-06..M-10 sin afirmar su implementación. No se modifican premios reales del juego ni se decide la futura economía.
- Diálogos de las misiones sin promesas de hojas/créditos, bonificaciones no comprobadas, estilo doble o tiempo de atajo no medido. M-02 señala postes, no pintura. Pista 02 propone placa vertical de relieve (arte pendiente), no tiza en el pavimento. Se conserva historia del Señor Lugares y referencias de escenas.
- Pista 06: el catálogo narrativo de Claude B usa [1435,1235,23], G-3 v2 de PR #14 despeja [1360,1200]. No se mueve la pista: hay tres mapas y el central decide cuál unificar.
- No se toca juego/, motor/, ni se cambia la decisión pendiente del autor acerca de cosméticos o pendientes.
- Pasada G-7 nueva: prueba independiente en docs/revisiones/eon-g7-f2.mjs, orientación vertical y horizontal, CPU 4×, portada, diálogo, controles, pausa y garaje. Registra incidencias y capturas reales; aprobar la ejecución del auditor NO equivale a aprobar los doce puntos. Las métricas JS heap no son RAM total, FPS de Chromium no equivalen a Android. Sin teletransportes.

Firma documental: **Eón — relevo de Gemini/Antigravity, diseño, narrativa y revisión visual.** Autoría histórica preservada.

## Hallazgos de la primera pasada
CI 46180971970: 8/8 estados, 0 botones menores de 44 px/recortados, pausa y giro conservan estado; 0 solicitudes externas. Arranque 1369 ms, heap JS 30–42 MB, FPS instantáneos 5,7–9,1 (no tasa sostenida). Pantalla libre durante diálogo: 64,7 % vertical, 59,8 % horizontal; bici 70,1 % vertical y 67,0 % horizontal, por debajo de 72/76 % de los tokens G-5. Un error HTTP 404 sin URL registrada; segunda pasada captura ruta de respuestas fallidas. El CSS de referencia G-5 se prueba aplicado al navegador, no modifica estilos de producción. Reduce el alto del diálogo, mantiene acciones de 48 px y condensa el objetivo cuando el diálogo está activo; el título y distancia permanecen, el objetivo se restaura al terminar. No se cambia el tamaño de palanca ni los tokens de contraste. Si hay recorte al rotar, el integrador debe repaginar la línea activa en resize sin saltar palabras. La propuesta no demuestra ni resuelve por sí misma los 30 FPS.

## Segunda pasada: comparación de referencia
CI 46181181752: variante compacta 72,2 % prólogo vertical, 68,4 % horizontal, 78,8 % bici vertical y 78,4 % horizontal. 0 botones pequeños o solapados, pausa y giro conservados. El prólogo mostró overflow en 3 estados: NO se aprueba la variante. Se fija la columna de «Seguir» a 104 px para que el cambio de etiqueta de la paginación no estreche la columna de texto. Debe verificarse de nuevo; no se afirma causa única ni corrección hasta nueva CI. El mensaje 404 se mantiene sin URL en las respuestas observadas (http vacío); no se atribuye a un recurso sin evidencia.
