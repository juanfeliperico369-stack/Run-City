# La F7 · Pulir y publicar (preparada el 5‑dic‑2026)

> La preparó Claude A, el central, por el § 2 del relevo del 5‑dic: «Preparar la F7 (pulir y publicar): la accesibilidad, la ficha de la tienda y el registro en la DNDA». El plan (§ 10) dice que la F7 trae **pruebas con personas, accesibilidad, tiendas y registro en la DNDA**, y que los *easter eggs* de Guatapé quedan para la secuela.
>
> Aquí está lo que hay, lo que falta y quién lo hace. Lo de Google Play se comprobó el 5‑dic‑2026 en las páginas oficiales, enlazadas al final. Esas reglas cambian cada año: vuelve a mirarlas antes de subir.
>
> **Datos personales:** donde dice `[TU NOMBRE COMPLETO]`, `[CÉDULA]` o `[CORREO DE CONTACTO]`, el autor los pone a mano el día del trámite. No van en el repositorio, que es público.
>
> **Hecho en la 0.26 «Puertas abiertas» (6‑dic, Claude A):**
> - **Android 16:** Capacitor 8.6.3, con `compileSdk` y `targetSdk` 36. El emulador de Android 16 la juega en la CI y revisa que ningún botón quede debajo de las barras del sistema.
> - **El `.aab`** se arma en la CI, sin firmar (artefacto «Run-City-aab-sin-firmar»), y se comprueba que no traiga librerías nativas.
> - **Un solo APK por versión** en la release de GitHub.
> - **A‑1, A‑2 y A‑5**, con su prueba `juego/pruebas/accesibilidad.mjs`.
> - **`privacidad.html`** en la raíz de la web. Le falta el correo de contacto.

## 0. Lo urgente, en orden

1. **Android 16 (API 36) para Google Play.**
   - Desde el **31‑ago‑2026**, Google Play no deja subir apps nuevas ni actualizaciones que apunten a menos de la API 36.
   - **Hecho en la 0.26:** Run City pasó a Capacitor 8.6.3 y apunta a la **36** (antes, Capacitor 7.6.11 y la 35).
   - Capacitor solo admite la API que trae cada versión: la 7 trae la 35 y **la 8 trae la 36** (§ 2.1).
2. **La verificación de desarrollador de Android, también para el APK por fuera de la tienda.**
   - Desde el 30‑sep‑2026, en Brasil, Indonesia, Singapur y Tailandia, un teléfono certificado solo instala apps registradas por un desarrollador verificado.
   - En **2027** llega al resto del mundo, Colombia incluida. Un medio dice que empieza en enero y se exige del todo el 1‑mar‑2027; esas dos fechas no salen de Google, compruébalas.
   - Cuando llegue, el `RunCity.apk` de GitHub dejará de instalarse en los celulares de los jugadores si el autor no se ha verificado ni ha registrado el nombre del paquete. Lo mismo pasa con EnCicla.apk y ElMetro.apk.
3. **Las decisiones del autor** antes de subir nada (§ 2.2): el nombre del paquete definitivo, el tipo de cuenta y el público.
4. **La prueba cerrada con personas.** Una cuenta personal nueva de Play Console necesita **12 personas durante 14 días seguidos** antes de pedir la publicación. Es la «prueba con personas» de la F7 (§ 4).
5. **La política de privacidad** con su enlace público, y el formulario de seguridad de los datos (§ 2.4 y § 2.5).
6. **El registro en la DNDA** de Run City y de Motor City 6 (§ 3).

## 1. La accesibilidad

### 1.1 Lo que ya tiene Run City (0.25)

- **Tres maneras de manejar:**
  - libre: la palanca apunta adonde vas;
  - manubrio;
  - avanza solo: se maneja con un toque a un lado, con una sola mano.
- **La palanca** fija o flotante, de 96 a 160 px, con su opacidad y el modo zurdo.
- **El tamaño de la interfaz:** compacta, normal, grande o muy grande (de 0,92 a 1,3).
- **La cámara:**
  - su sensibilidad y su giro invertido;
  - la perspectiva al empezar.
- **Menos movimiento:**
  - la cámara sin vaivén;
  - los mentores y las mascotas sin balanceo;
  - sin las motas del aire;
  - el choque sin la caída.
- **La hora y el tiempo fijos:** siempre de día y siempre despejado.
- **El avance automático** al subir a un vehículo.
- **El sonido:** se puede apagar, y al salir de la app el juego se pausa y se calla solo.
- **Todo con el teclado:** WASD o las flechas, Mayús, Q/E, Z/X, C, V, R y P.
- **Los botones** miden 48 px, y la CI cuida que ninguno mida menos de 44.
- **Para el lector de pantalla:**
  - `lang="es-CO"`;
  - los avisos con `aria-live`;
  - una etiqueta en cada botón de solo ícono, en el radar y en el mapa;
  - las pestañas del mapa con `role="tablist"`.
- **Créditos y datos:** van plegados al final de los ajustes, en un `<details>` nativo. Son nuevos en la 0.25 y los piden las licencias de los datos (§ 2.6).

### 1.2 Lo que falta, por impacto

| # | Qué | Por qué | Cómo se prueba |
|---|---|---|---|
| A‑1 ✓ 0.26 | **Los paneles como diálogo:** `role="dialog"` y `aria-modal`. Al abrir, el foco entra al panel; al cerrar, vuelve al botón que lo abrió; Escape lo cierra. | Hoy `abrirPanel()` (`juego/src/hud.js`) solo quita el `hidden`, y el foco del teclado o de TalkBack se queda en el juego, detrás. | Playwright: Tab recorre solo el panel; Escape lo cierra y el foco vuelve. |
| A‑2 ✓ 0.26 | **Menos movimiento de entrada** si el sistema pide movimiento reducido (`prefers-reduced-motion`). | Hoy solo la barra de carga respeta esa preferencia. | Playwright con `reducedMotion: 'reduce'` y el guardado vacío. |
| A‑3 ✓ 6‑dic | **El contraste del HUD translúcido**, de al menos 4,5 : 1 (WCAG AA), de día, de noche y con llovizna. | Desde la 0.9 la interfaz es translúcida, y el contraste depende de lo que haya detrás. | Contraste medido en capturas a 412 × 860 (skill `motor-city-diseno-ui`). |
| A‑4 ✓ 6‑dic | **Daltonismo:** la ruta, el radar, los marcadores y los semáforos se distinguen también por la forma. | Cerca de 1 de cada 12 hombres no distingue bien algunos colores. | `Emulation.setEmulatedVisionDeficiency` de Chromium (protanopia, deuteranopia y tritanopia), con revisión de capturas. |
| A‑5 ✓ 0.26 | **El vuelo sin sostener:** «saltar» como interruptor en el jetpack. | Sostener un botón cansa la mano. | Teclas y toques reales. |
| A‑6 ✓ 6‑dic | **Sin destellos:** nada parpadea más de 3 veces por segundo, ni el clima, ni las luces, ni los efectos. | Fotosensibilidad (WCAG 2.3.1). | Revisión de los efectos y una prueba de los que cambian de brillo. |
| A‑7 | **Los menús con TalkBack:** la portada, la pausa, los ajustes, el garaje y el mapa. | Que al menos los menús se recorran sin ver la pantalla. | A mano, en un teléfono. |
| A‑8 ✓ 0.27 | **Sin prisa:** un ajuste que quita el reloj de los encargos y de la carrera, o les da más tiempo. | Ayuda a quien tiene poca movilidad en las manos y a quien nunca ha jugado. | La prueba del encargo con el ajuste. **Cambia el juego: se le pregunta al autor** (P‑8 de `docs/PREGUNTAS-PENDIENTES.md`; mientras tanto, apagado por defecto). |
| A‑9 ✓ 0.27 | **«Leer en voz alta»** para las páginas perdidas y los diálogos, con la voz del teléfono (`speechSynthesis`, sin internet). | Ayuda a quien ve poco y a quien está aprendiendo a leer. | Se detecta la función y, si falta, el botón no aparece. **Se le pregunta al autor** (P‑9; mientras tanto, apagado por defecto). |
| A‑10 | **Remapear las teclas.** | Hay teclados distintos, y hay quien juega con una sola mano. | — |

**Quién:**
- A‑1, A‑2 y A‑5: Claude A. **Hechos en la 0.26** (`juego/pruebas/accesibilidad.mjs`):
  - **A‑1:** el panel es un diálogo modal. Lo de atrás queda inerte, el foco entra al panel y vuelve al botón que lo abrió, Tab da la vuelta dentro y Escape o P lo cierran. Arregla además que la barra espaciadora no activara los botones del panel.
  - **A‑2:** con el guardado vacío, «Menos movimiento» empieza como lo pida el sistema, y con «Menos movimiento» la cámara de la portada no gira.
  - **A‑5:** un ajuste nuevo, «Volar sin sostener», viene apagado. Encendido, un toque a saltar enciende el jetpack o la avioneta y otro lo apaga. Se apaga solo al acabarse el combustible.
- A‑3, A‑4 y A‑6: Claude B. **Hechos en código el 6‑dic** (PR #124, `juego/pruebas/contraste-y-formas.mjs`, sin navegador). Falta mirarlos en capturas a 412 × 860 y con la emulación de daltonismo de Chromium cuando el autor diga «probemos»:
  - **A‑3:** cada letra del HUD lleva un halo sólido, de tinta alrededor de la letra clara y de papel alrededor de la oscura. Así se lee contra su halo y no contra lo que pase detrás, de día, de noche o con llovizna. Con el peor fondo (negro o blanco) y la opacidad de 0,8 de los botones, la letra queda a 9,1 : 1 o más. Los colores de la marca se ajustan solos para llegar a 4,5 : 1: el azul de EnCicla pasa a `#186db7`, su verde a `#26824b` y el verde de El Metro a `#007c53`. El amarillo de El Metro no cambia y lleva la letra en tinta. El rojo del papel pasa a `#bc4229` (4,62 : 1). Las monedas de las otras ediciones ya no se apagan enteras: su número se lee igual, y se apaga solo el ícono, con el borde punteado.
  - **A‑4:** la ruta del radar y del mapa lleva flechas en el sentido de la marcha. El destino del radar es el alfiler rojo del mapa, y cada línea del transporte lleva en el mapa su letra en una placa. Los semáforos de las esquinas encienden por fin sus luces, con la misma regla de los carros (`faseCruce`). Cada luz tiene su forma: el rojo arriba y cuadrado, el ámbar en medio y en rombo, y el verde abajo, redondo y verde azulado (tono 163°).
  - **A‑6:** las luces de los faroles se quedan en su farol y, cuando cambian, se apagan y se encienden despacio (τ = 0,3 s). Antes saltaban de golpe cada 0,4 s. La farola del vehículo y las ventanas al pasar de un barrio a otro también cambian despacio. El peor caso medido da 1,5 cambios por segundo (el límite es 3), y los semáforos cambian 3 veces cada 12,4 s.
- A‑7: el autor, o quien tenga el teléfono.
- A‑8 y A‑9: Claude A, **hechos en la 0.27 como licencia creativa** mientras el autor contesta las preguntas P‑8 y P‑9 de `docs/PREGUNTAS-PENDIENTES.md`. Los dos vienen apagados, así que no cambian el juego de nadie que no los encienda (`juego/pruebas/sin-prisa-y-voz.mjs`):
  - **A‑8, «Sin prisa»:** el doble de tiempo en todos los relojes (los encargos, la racha, los mentores, el prólogo y los actos del valle), con un solo factor en `juego/src/tiempo.js`. Al encenderlo o apagarlo, el reloj que va corriendo se estira o se encoge. El reloj sigue mostrando segundos de verdad.
  - **A‑9, «Leer en voz alta»:** la voz del teléfono lee los diálogos, con quién habla, y las páginas perdidas (`juego/src/voz.js`). Escoge la voz de Colombia si la hay. El diálogo espera a que termine de leer; un panel abierto la calla, y al cerrarlo se lee otra vez la página. Cada página encontrada trae su botón «🔊 Leer». Si no hay voz en español, el ajuste y el botón no aparecen. La WebView de Android no trae voz, así que **en el APK no aparece**; leer allí pediría un complemento nativo.
- A‑10: para después.

## 2. La ficha de la tienda (Google Play)

### 2.1 Lo que exige Google Play hoy

| Requisito | Run City hoy | Qué hacer |
|---|---|---|
| **API 36 (Android 16)** para apps nuevas y actualizaciones, desde el 31‑ago‑2026 | **Cumple desde la 0.26:** Capacitor 8.6.3, `compileSdk` y `targetSdk` 36, plugin de Gradle 8.13.0 y JDK 21. El emulador de Android 16 la juega en la CI y revisa los bordes | Falta probar en un teléfono con Android 16: los bordes de la pantalla (allí ya no hay forma de salirse del modo de borde a borde), el gesto de «atrás» predictivo (que cierre los paneles o abra la pausa) y las tabletas (Android 16 ignora ahí el bloqueo de orientación). |
| **Android App Bundle** (`.aab`) firmado con la clave de subida; Google firma el APK (Play App Signing) | La CI arma el `.aab` sin firmar desde la 0.26 (artefacto «Run-City-aab-sin-firmar» de «Android · prueba de Orbe en emulador») | Falta firmarlo con la clave de subida: `construir-release.sh` (`herramientas/android/README.md`), con la clave en los secretos del entorno `android-release`. |
| **Páginas de memoria de 16 KB** en teléfonos de 64 bits | Cumple: ni el APK ni el `.aab` traen librerías nativas (`lib/*.so`). Desde la 0.26, la CI lo comprueba en cada `.aab` | — |
| **Cuenta personal nueva:** prueba cerrada con 12 personas durante 14 días seguidos | — | La prueba con personas (§ 4). |
| **Política de privacidad** con enlace público | `privacidad.html` desde la 0.26, en la raíz de la web (el texto del § 2.4) | Poner el correo de contacto donde dice `[CORREO DE CONTACTO]`. |
| **Seguridad de los datos** (formulario) | — | Las respuestas del § 2.5. |
| **Clasificación por edades** (cuestionario IARC) | — | Las respuestas del § 2.6. |
| **Correo de contacto público** | — | `[CORREO DE CONTACTO]`, uno que el autor quiera hacer público. |
| **Verificación de desarrollador**, también para los APK de GitHub | — | Verificarse y registrar los nombres de paquete de Run City, EnCicla y El Metro antes de 2027. |

### 2.2 Las decisiones del autor (antes de subir nada)

1. **El nombre del paquete definitivo.**
   - Hoy es `com.runcity.orbe`, y es provisional (`herramientas/android/README.md`).
   - En Google Play no se cambia después de publicar.
   - Propuesta: uno corto y propio, como `co.runcity.juego`. EnCicla y El Metro tendrían cada uno el suyo.
2. **El tipo de cuenta.**
   - La **personal** cuesta 25 USD una sola vez, pide la cédula y exige la prueba cerrada del § 4.
   - La de **organización** pide una empresa con número D‑U‑N‑S.
   - Una cuenta personal no se convierte después: habría que abrir otra.
3. **El público.**
   - «Todo público» con menores de 13 años obliga a cumplir la política de Familias de Google Play. Sin anuncios ni datos se puede cumplir, pero la revisión es más estricta. Con anuncios de una empresa, esa política limita qué redes y qué anuncios se usan.
   - La otra opción es declarar «13 años o más» y dejar el contenido apto para todos.
4. **El precio (decidido por el autor el 25‑dic):** gratis, con un aviso por nivel subido y compras opcionales. Hoy está apagado y se puede publicar así; lo que hay que hacer antes de prenderlo está en `docs/PLAN-DE-LANZAMIENTO.md` § 4.
5. **Los países:** Colombia primero, o toda Latinoamérica.

### 2.3 Los textos (español de Latinoamérica, `es-419`)

> **Desde la 0.58 los textos vigentes están en `arte/tienda/ficha-es-419.json`** (nombre, descripción corta y completa, novedades de la versión, categoría y etiquetas). `pruebas/arte-tienda.mjs` vigila los topes de Google Play, que no nombren marcas ajenas ni IA, y que las novedades sean de la versión de `VERSION.json`. Lo de abajo es el borrador del 5‑dic.

Sin marcas ajenas («Las Bicis» y «El Transporte Público») y sin nombres de IA. Google no deja usar palabras como «el mejor» o «n.º 1», ni testimonios inventados.

**Nombre** (30 caracteres como máximo):
```
Run City
```

**Descripción corta** (80 como máximo):
```
Reparte por el Valle de Aburrá en 3D: a pie, en bici, en jetpack o en lancha.
```

**Descripción completa** (4000 como máximo):
```
Eres cartero de la editorial EMSAY en Orbe, la isla donde caben todas las ciudades. Cuando EMSAY abre sede en el Valle de Aburrá, viajas, y allá el Señor Lugares te enseña la ciudad.

Un mundo abierto en 3D, de Caldas a Barbosa:
• El valle de verdad, con sus lomas, el río y sus barrios, armado con datos abiertos.
• Más de 20 maneras de moverte: a pie, en patines, en skate, en bicicleta, en moto, en jetpack, en lancha, en kayak, en parapente o en avioneta.
• El Transporte Público: el tren por el viaducto, el cable sobre las lomas y el tranvía.
• Guatapé: navega el embalse y conoce la Piedra del Peñol.
• Encargos de barrio, ocho mentores que te enseñan sus habilidades y un rival, El Relámpago de la Tinta.
• Logros, mascotas, estelas, postales y el vestuario de prestigio.

Juega a tu manera:
• Tres formas de manejar, la palanca donde pongas el pulgar y el modo zurdo.
• La interfaz más grande, menos movimiento, la hora y el tiempo fijos, y la calidad para celulares modestos.

Sin anuncios, sin compras y sin internet. Run City no recoge datos personales: tu avance se guarda solo en tu teléfono.
```

**Categoría:** Juegos › Aventura. **Etiquetas:** mundo abierto, conducción, exploración.

**Novedades de la versión** (500 como máximo): se escriben con cada versión, a partir del `nombre` de `VERSION.json`.

### 2.4 La política de privacidad (borrador)

> **Al día (25‑dic):** la que vale es `privacidad.html`, que ya habla de los avisos y las compras. Este borrador queda como historia.

Se publica como `privacidad.html` junto al juego, en `https://juanfeliperico369-stack.github.io/Run-City/privacidad.html`, y ese enlace va en la ficha. El texto:

```
Política de privacidad de Run City
Vigente desde: [FECHA]

Run City no recoge, no guarda y no comparte datos personales de nadie, tampoco de niñas, niños ni adolescentes.

• Tu partida (el avance, las monedas, los logros y los ajustes) se guarda solo en tu teléfono o en tu navegador. Nunca sale de ahí. Si desinstalas el juego o borras sus datos, se borra.
• No hay cuentas, ni anuncios, ni compras, ni herramientas de medición o de publicidad.
• El juego no pide tu ubicación, ni la cámara, ni el micrófono, ni tus contactos. El mapa del Valle de Aburrá viene dentro del juego.
• En la versión web, el juego se descarga desde GitHub Pages. GitHub puede guardar registros técnicos de las visitas según su propia política de privacidad.

Si esta política cambia, la nueva versión se publica en esta misma página, con su fecha.

Contacto: [CORREO DE CONTACTO]
```

Antes de publicarla, hay que comprobar que siga siendo cierta. Hoy lo es: el juego solo pide sus propios archivos, con rutas relativas (`fetch` en `juego/src/mundo.js`, `gps.js` y `principal.js`), y no tiene ninguna dirección de internet externa.

### 2.5 Seguridad de los datos (las respuestas del formulario)

- ¿La app recoge o comparte alguno de los tipos de datos del usuario? **No.**
- Con eso, el formulario no pide más.
- La ficha mostrará «No se recogen datos» y «No se comparten datos con terceros».
- **Si se prenden los anuncios de una empresa, estas respuestas cambian:** hay que declarar los datos que usa su herramienta.

### 2.6 La clasificación por edades (cuestionario IARC) y los créditos

| Pregunta | Respuesta | Nota |
|---|---|---|
| Violencia, sangre o miedo | No | El repartidor se cae al chocar y se levanta: no hay heridas. El rival es una competencia. |
| Sexo o desnudos | No | |
| Lenguaje grosero | No | |
| Drogas, alcohol o tabaco | **Revisar** | Una personalidad de la gente del valle tiene de pasatiempo «el aguardiente con los amigos» (`contenido/run-city/personalidades-valle.json`). Para la clasificación más baja, la propuesta es cambiarla por «el tinto con los amigos». Decide el autor. |
| Juegos de azar | No | |
| Interacción entre jugadores, chat o ubicación compartida | No | |
| Compras con dinero real | No, mientras estén apagadas | Al prenderlas se cambia a **Sí** antes de subir esa versión. |
| Anuncios | No, mientras solo salgan los clasificados del juego | Al prender los de una empresa se cambia a **Sí**. |

Lo esperado es la clasificación más baja: «Apto para todos» (PEGI 3, ESRB Everyone).

**Los créditos** («Créditos y datos», en los ajustes, nuevos en la 0.25) cumplen las licencias:
- OpenStreetMap: ODbL;
- Google Open Buildings: CC BY 4.0;
- Microsoft ML Building Footprints: ODbL;
- el relieve SRTM;
- los datos abiertos de Medellín, Itagüí, Envigado y Sabaneta;
- Three.js: MIT.

En la ficha basta con un renglón: «Mapa: © colaboradores de OpenStreetMap».

### 2.7 Los gráficos

| Pieza | Medida | Estado |
|---|---|---|
| Ícono | 512 × 512, PNG de 32 bits, 1 MB como máximo | **Listo para aprobación del autor** en `arte/tienda/icono-512.png` (6‑dic, Gemini, `421 KB`, sangrado completo, validado por `pruebas/arte-tienda.mjs`). El de `arte/logo/` sigue provisional hasta su OK. |
| Gráfico destacado | 1024 × 500, JPG o PNG de 24 bits, sin transparencia | **Listo** en `arte/tienda/grafico-destacado-1024x500.png` (6‑dic, Gemini, `866 KB`, RGB 24 bits sin alfa, validado por `pruebas/arte-tienda.mjs`). |
| Capturas del teléfono | De 2 a 8, de 320 a 3840 px por lado. Google recomienda 4 o más de 1080 px como mínimo. | **0.58: 5 capturas nuevas** del juego de hoy (la portada del valle, la bici en el Centro, el mapa, «Hoy en el valle» y Orbe), hechas con `node herramientas/capturas-tienda.mjs`. Antes, 4 capturas a `1080 × 1920` en `arte/tienda/capturas/01..04.png` (6‑dic, Playwright sin depuración, sin marcas ajenas ni nombres de IA, validadas por `pruebas/arte-tienda.mjs`). |
| Video | Un enlace de YouTube, opcional | Con HyperFrames (skill `motor-city-skills-externas`). |

### 2.8 La firma (ninguna llave en el repositorio)

- El autor crea **la clave de subida** en su computador con `keytool` y guarda dos copias fuera de línea.
- La sube codificada a los secretos del entorno `android-release` de GitHub: `RUN_CITY_KEYSTORE_B64`, `RUN_CITY_KEY_ALIAS`, `RUN_CITY_STORE_PASSWORD` y `RUN_CITY_KEY_PASSWORD`.
- Nunca va por chat, ni en un commit, ni en un archivo del repositorio.
- Google guarda la clave con la que firma la app (Play App Signing). Si la clave de subida se pierde, se pide otra a Google, sin perder la app.

## 3. El registro en la DNDA

La guía completa está en `motorcity/docs/propiedad-intelectual/`: el inventario, el paso a paso, los modelos y los negocios. Lo nuevo de la F7 se agregó allá:
- **Las obras nuevas del inventario:**
  - la 9, **Run City** (software);
  - la 10, **Motor City 6** (software, la versión rehecha desde cero);
  - la 11, **Run City: historia, personajes y mundo** (obra literaria);
  
  cada una con su descripción de 500 caracteres como máximo.
- **Los ZIP**, solo con lo del autor. Se comprobaron el 5‑dic sobre `main`:
  ```bash
  # desde Run-City/ (~1,2 MB, 393 archivos)
  git archive --format=zip -o "Run City.zip" HEAD -- juego comun mundo/tuberia herramientas pruebas contenido VERSION.json
  # desde motorcity/ (~0,25 MB, 118 archivos)
  git archive --format=zip -o "Motor City 6.zip" HEAD -- motor-v6/src motor-v6/tests motor-v6/README.md
  ```
- **Lo que no entra en el ZIP de Run City:**
  - `motor/`, la copia exportada de Motor City 6, que se registra aparte. Trae además Three.js (MIT) en `motor/vendor/`.
  - `mundo/valle/` y `mundo/guatape/`, los datos derivados de OpenStreetMap (ODbL).
  - `mundo/orbe/`, los datos de la isla, que salen de las herramientas que sí entran.
  - `docs/`, que va como obra literaria.
  - Las skills de terceros.
- **La corrección del ZIP de Motor City (obra 1):** ahora deja por fuera `js/vendor/`, donde está Three.js (MIT), que no es del autor.
- **Las huellas SHA‑256** de la versión publicada (el commit de `main` y el `RunCity.apk`) están en `huellas-2026-12-05.txt`.
- **Lo hecho con IA** (documento 1, § 1.5): se registra la parte del autor, que es la dirección, la selección y el orden. La prueba más fuerte son sus pedidos palabra por palabra y sus decisiones, en el § 1 y el § 2 de `docs/PLAN-RUN-CITY.md`.
- **La marca «Run City» en la SIC:** antes de pedirla, buscarla en la SIC. Son dos palabras comunes en inglés, y puede haber marcas parecidas.

## 4. Las pruebas con personas

La prueba cerrada de Google Play (12 personas, 14 días seguidos) es también la prueba con personas de la F7.
- **Quiénes:** de 12 a 20 personas de edades distintas: familia, amigos, estudiantes, alguien que nunca juega y alguien con un celular modesto.
- **Cómo entran:** con una lista de correos en la pista de **prueba cerrada** de Play Console. La prueba abierta no cuenta, y si alguien se sale antes de los 14 días, el conteo vuelve a empezar.
- **Qué se les pide:**
  - jugar los primeros 10 minutos sin ayuda;
  - después, el mapa, tres vehículos, un encargo y el viaje al valle.
- **Cómo se recoge lo que digan:**
  - con un formulario aparte, fuera del juego, que no pida nombres;
  - solo el modelo del teléfono, la versión de Android y sus respuestas.
  
  El juego sigue sin recoger datos. El autor no quiere sujetos de prueba en lo publicado (#90), así que no se agrega ningún informe dentro del juego.
- **Qué se mira:**
  - dónde se pierden;
  - qué manejo escogen;
  - si leen los textos;
  - el rendimiento en sus teléfonos.
- **Los fallos:** el panel *Android vitals* de Play Console da los cierres y los bloqueos sin que el juego mida nada. Google marca como malo un juego que pase del 1,09 % de cierres o del 0,47 % de bloqueos (ANR).
- **Al terminar:** un informe en `docs/` con lo que se encontró y lo que se cambió. Con eso se pide el acceso a producción, contando cómo se hizo la prueba.

## 5. Quién hace qué

| Quién | Qué |
|---|---|
| **El autor** | Las decisiones del § 2.2. Abrir la cuenta de Play Console y verificarse. Crear la clave de subida. La frase del aguardiente (§ 2.6). Contestar si A‑8 y A‑9 se quedan como están (P‑8 y P‑9 de `docs/PREGUNTAS-PENDIENTES.md`). Aprobar el ícono definitivo (`arte/tienda/icono-512.png`). |
| **Claude A** | Hecho en la 0.26 (6‑dic): Capacitor 8 y la API 36, con la CI armando el `.aab`; `privacidad.html` en la web; A‑1, A‑2 y A‑5. Hecho en la 0.27: A‑8 y A‑9, como licencia creativa. El inventario de la DNDA y las huellas (5‑dic y 6‑dic). |
| **Claude B** | Hecho en código el 6‑dic (PR #124): A‑3, A‑4 y A‑6 (revisados en capturas y daltonismo el 6‑dic por Gemini en `docs/revisiones/2026-12-06-gemini-f7-accesibilidad-y-tienda.md`). |
| **Eón** | Los 16 KB del `.aab` ya los comprueba la CI. La firma del `.aab` en `construir-release.sh` la hizo la sección de Run City en la 0.58 (jarsigner con la clave de subida). |
| **Gemini** | Hecho el 6‑dic (`arte/tienda/`, validado por `pruebas/arte-tienda.mjs`): ícono definitivo `512 × 512`, gráfico destacado `1024 × 500`, 4 capturas limpias `1080 × 1920` y revisión visual de A‑3/A‑4 (con corrección del solape `#lugar`/`#gps-mini`). Pendiente: el video opcional. |

**Lo que no entra en la F7:** los *easter eggs* de Guatapé, que quedan para la secuela (plan, § 10).

## Fuentes (consultadas el 5‑dic‑2026)

- Google Play, el nivel de API objetivo: https://developer.android.com/google/play/requirements/target-sdk y https://support.google.com/googleplay/android-developer/answer/11926878
- Google Play, la prueba de las cuentas personales nuevas: https://support.google.com/googleplay/android-developer/answer/14151465
- La verificación de desarrollador de Android:
  - https://support.google.com/android-developer-console/answer/16561738
  - https://android-developers.googleblog.com/2026/03/android-developer-verification-rolling-out-to-all-developers.html
  - las fechas de 2027: https://www.androidcentral.com/apps-software/google-play-store/androids-sideloading-freedom-is-about-to-get-a-lot-more-complicated-worldwide
- Capacitor 8 y la API 36: https://capacitorjs.com/docs/updating/8-0 y https://capacitorjs.com/docs/v8/android/setting-target-sdk
