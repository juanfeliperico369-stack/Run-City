# Auditoría de Racha editorial tras #25 (E-P3/E-P4)

**Firma documental: Eón.** Fuente [racha.js, c0b9096](https://github.com/juanfeliperico369-stack/Run-City/blob/c0b9096bff599a61acfd2f3d98e915cf205d80a9/juego/src/racha.js). Revisión estática, no reproducción ejecutada del navegador. Riesgos para Claude B:

| Caso de regresión | Resultado esperado |
|---|---|
| _punto devuelve null al llegar a A (red parcial o candidatos inválidos); _aro('entregar', null) llama a _altura(null). | Esperar datos o cancelar con mensaje, sin excepción ni castigo por carga. |
| Dos callbacks de la misma tarjeta; _despues no valida fase ni ID ofrecido. | Una sola concesión, ID ajeno rechazado. |
| _fin invocado dos veces tras asegurar; no comprueba activa. | Saldo y récord se actualizan una vez. |
| Sin buzón ni próxima A tras entregar. | Reintentar o decisión segura, no quedar sin destino. |
| Cruzar debajo de un puente: llega usa distancia horizontal. | Exigir nivel compatible o tolerancia vertical razonada. |

Propuesta: elegir B antes de consumir A, verificar posición finita y nivel; mantener estado mientras faltan sectores y dar salida segura. En _despues exigir activa y fase elegir, permitir null sólo por cierre voluntario, validar ofrecidas, pasar a fase transitoria y limpiar ofrecidas antes de aplicar efectos. En _fin verificar activa y desactivarla antes de mutar saldo o callbacks. Probar doble toque, pérdida de foco, abandono, segunda entrega, caducidad, reentrada y saldo previo. No cambiar economía ni tocar juego/ en esta rama. Los aros, columnas y flechas 3D ya están en código de Claude B; faltan pruebas visuales de oclusión, contraste y perspectivas. Los SVG de mejoras siguen siendo recursos de diseño.

CI anterior de #26 (8db76e3): seis ejecuciones verdes, incluida [G-7](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46204680928), [pruebas](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46204680922), [juego](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46204680921) y [Orbe](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46204680925). No acredita Android físico. Reconciliado main con #22 y #25. Nueva CI pendiente.
