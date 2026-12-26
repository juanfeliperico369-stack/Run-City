# Rendimiento — 6/10 (confianza baja)

> ## ⚠️ Sin teléfono Android real. Era la prioridad y no se pudo hacer.

**Método:** Chromium sin tarjeta gráfica (SwiftShader), 412×860, web publicada servida localmente sin compresión, mundo Orbe. Una sola medida de fotogramas y memoria; **no** las tres de 60 segundos pedidas.

| Medida | Valor |
|---|---|
| Descarga hasta la portada | 3,6 MB, 193 peticiones |
| Tiempo hasta jugable, sin límite de red | 5,8 s |
| Tiempo hasta jugable, 4 Mbps y 150 ms (3 veces) | 9,8 / 8,8 / 8,6 s (mediana 8,8) |
| Triángulos / llamadas de dibujo | 324.000 / 57 |
| Memoria de JavaScript tras unos 30 s | 225 MB |
| Fotogramas por segundo | unos 7 (**no vale** para un teléfono) |
| APK | 77 MB; Linux 186, Windows 220, Mac 285 MB |

No medí memoria a los 30 minutos, el peor 1 %, batería ni temperatura.

**Diez mejoras, de mayor a menor ganancia por esfuerzo (hipótesis hasta medir en un teléfono):**
1. Medir en un Android de gama media (medio día) antes de tocar nada.
2. Vigilar la memoria de 225 MB en equipos de 3 GB.
3. Bajar triángulos a distancia en calidad baja.
4. Revisar qué hace pesar 77 MB el APK y quitar lo que no use.
5. Agrupar archivos para bajar las 193 peticiones.
6. Cargar los idiomas y contenidos solo cuando se usen (verificar si ya es así).
7. Limitar a 30 cuadros en modo ahorro.
8. Quitar el antiguo mundo o los sectores que no se publiquen.
9. Presupuesto de peso en la integración continua.
10. Prueba automática de 30 minutos que mida memoria.
