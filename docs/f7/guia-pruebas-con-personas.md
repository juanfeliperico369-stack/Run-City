# F7 § 4 · Kit de pruebas con personas (12 a 20 probadores, 14 días seguidos)

> **Propósito:** dejar listo todo el material que necesita el autor para ejecutar la **prueba cerrada de Google Play** y la **prueba con personas de la F7** (`docs/F7-PULIR-Y-PUBLICAR.md`, § 4) **sin recoger datos personales dentro del juego** (el juego sigue 100 % sin telemetría ni informes internos, decisión `#90`).

---

## 1. Mensaje de invitación listo para enviar (WhatsApp o correo)

```
¡Hola! Te quiero invitar a probar antes que nadie Run City, un videojuego colombiano en 3D que estoy publicando en Google Play (sin anuncios, sin compras y sin recoger datos personales).

Google Play nos pide probarlo con un grupo cerrado durante 14 días seguidos antes de abrirlo al público. Solo te pido dos favores muy sencillos:
1. Aceptar el enlace de prueba cerrada e instalar el juego en tu celular Android (y no desinstalarlo ni salirte del grupo durante esos 14 días).
2. Jugarlo unos 15 minutos cuando puedas y llenar este formulario corto y anónimo (no pide tu nombre ni tu correo): [ENLACE AL FORMULARIO]

¡Muchas gracias por ayudar a que Run City salga bien pulido!
```

---

## 2. Composición recomendada del grupo (12 a 20 personas)
Apunta a **15 a 18 personas** (margen por si alguien se sale antes del día 14 y no se reinicie el conteo de Play Console):
- **4 a 5** personas que juegan en celular con frecuencia;
- **4 a 5** personas que casi nunca juegan videojuegos (clave para medir claridad de controles y menús);
- **3 a 4** celulares modestos o de gama de entrada (para verificar calidad baja/media y temperatura);
- **2 a 3** celulares con **Android 15 o Android 16** (para validar bordes de pantalla, gesto de «atrás» predictivo y orientación horizontal);
- **1 a 2** pruebas con **TalkBack** encendido en los menús (`A‑7`).

---

## 3. Guion de sesión de 15 minutos (para enviar junto al enlace)
1. **Primeros 10 minutos — juego libre sin ayuda:**
   - Abre Run City, lee (o sáltate) lo que quieras y entra a jugar.
   - Anota mentalmente en qué momento dudaste o no supiste qué botón tocar.
2. **Últimos 5 minutos — cuatro comprobaciones concretas:**
   - Abre el **Mapa** y márcate una ruta con **«🚀 Ir aquí»**.
   - Abre el **Garaje** y prueba **3 vehículos distintos** (por ejemplo: bicicleta, motoneta y jetpack o lancha).
   - Completa **un encargo** (o una carrera / racha) y prueba girar el celular en **horizontal** (`apaisado`).
   - Viaja al **Valle de Aburrá** (o prueba el **Estudio de Postales** desde Pausa).
3. **Opcional (accesibilidad A‑7 y Android 16):**
   - Si usas TalkBack, recorre la portada, Pausa, Ajustes y el Mapa.
   - Prueba el gesto de «atrás» del teléfono con un panel abierto y en la calle.

---

## 4. Cuestionario externo anónimo (para copiar a Google Forms)

> **Regla de privacidad:** desactivar «Recopilar direcciones de correo electrónico» en Google Forms y **no pedir nombre, cédula ni teléfono**.

1. **Modelo aproximado del celular** *(texto corto, ej. «Moto G54», «Samsung A15»)*
2. **Versión de Android** *(selección: Android 10 o menos / 11–12 / 13–14 / 15 / 16 / No sé)*
3. **¿Cómo te fue en los primeros 10 minutos sin ayuda?** *(escala 1 = Me perdí mucho · 5 = Entendí todo al instante)*
4. **¿En qué parte te perdiste o dudaste?** *(párrafo corto, opcional)*
5. **¿Qué modo de manejo te gustó más?** *(Palanca libre / Manubrio / Avanza solo / No lo cambié)*
6. **¿Leíste los diálogos y textos de misión?** *(Sí, todos / Solo algunos / Casi ninguno — ¿por qué?)*
7. **¿Cómo se vio la pantalla de día, de noche o en horizontal?** *(Todo claro / Algún botón se encimó o se vio pequeño / Me costó leer algo)*
8. **¿Cómo corrió el juego en tu celular?** *(Fluido / Un poco lento a ratos / Se trabó o se cerró solo)*
9. **¿Qué fue lo que más te gustó de Run City?** *(párrafo corto)*
10. **Si pudieras cambiar o arreglar una sola cosa antes de publicarlo, ¿cuál sería?** *(párrafo corto)*

---

## 5. Plantilla de informe de cierre (para `docs/` y solicitud de acceso a producción en Play Console)

```markdown
# Informe de prueba cerrada F7 · Run City [VERSIÓN]

- **Fechas de la prueba cerrada:** [DÍA INICIO] a [DÍA FIN] (14 días consecutivos)
- **Probadores activos:** [N] personas (sin recolección de datos personales en el juego)
- **Dispositivos cubiertos:** [modelos y versiones de Android, incluyendo Android 16 y gama de entrada]
- **Android vitals (Play Console):** tasa de cierres [X %] (tope Google: 1,09 %) · tasa de bloqueos ANR [Y %] (tope Google: 0,47 %)

## Hallazgos principales (agrupados)
1. **Controles y primeros 10 minutos:** [resumen]
2. **Interfaz, lectura y accesibilidad (incl. TalkBack A‑7):** [resumen]
3. **Rendimiento y estabilidad:** [resumen]

## Cambios aplicados antes de pedir producción
- [Cambio 1 + commit/PR]
- [Cambio 2 + commit/PR]

## Respuesta corta para el formulario de Google Play Console
Se realizó una prueba cerrada de 14 días consecutivos con [N] probadores de distintos perfiles y dispositivos Android (gama de entrada hasta Android 16). Recogimos comentarios mediante un formulario externo anónimo sobre los primeros 10 minutos de juego, controles, mapa, vehículos, legibilidad y estabilidad, y verificamos Android vitals sin incidentes críticos. Con base en las respuestas aplicamos [resumen de mejoras] antes de solicitar acceso a producción.
```

— **Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual)**
