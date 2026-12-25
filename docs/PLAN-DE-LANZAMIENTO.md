# El plan de lanzamiento de Run City

> 25‑dic‑2026. Junta el modelo que pidió el autor ese día (gratis, con todo ganable jugando), la simulación de `docs/negocio/` y las fechas investigadas el 15‑dic en `docs/MERCADO-FUTURO-Y-LANZAMIENTO.md` § 6. **Las fechas y las reglas de las tiendas cambian: se confirman en su página oficial antes de cada paso.**

## 1. El modelo, en una tabla
Es el mismo juego en todas partes; cambia cómo se paga (`juego/src/negocio/plan.js`).

| Edición | Precio | Avisos | Qué vende |
|---|---|---|---|
| Google Play y App Store | Gratis | Uno por nivel subido, nunca en medio de una carrera o una misión | Piezas sueltas (US$ 0,49 a 0,99), la versión desbloqueada (US$ 3) y el apoyo |
| Web (la Página Oficial) | Gratis | Los mismos | Nada. «Abrir todo» es un botón gratis |
| Descarga para PC desde la página | Gratis | Ninguno | Nada |
| Steam, Epic Games y Microsoft Store | US$ 3, una vez | Ninguno | Nada: todo abierto |

**Lo que no se negocia:** todo lo que se vende también se gana jugando; nada da ventaja; no hay cajas de premios al azar; todo público.

**Hoy está apagado.** `contenido/run-city/negocio.json` no tiene ningún identificador. Los avisos que salen son clasificados inventados del juego, y los botones de compra dicen que vienen pronto.

## 2. Lo que se puede esperar
De `docs/negocio/cifras-simulacion.md`, el primer año y sin contar el tiempo del autor:

| | Conservador | Probable | Optimista |
|---|---:|---:|---:|
| Ingresos, sin comisiones | US$ 181 | US$ 1.490 | US$ 39.022 |
| Lo que queda | −US$ 359 | US$ 250 | US$ 34.682 |

- En veinte mil años simulados, el **61 %** deja ganancia. La mitad deja US$ 1.195 o más.
- **Lo que más mueve el resultado es la gente que llega.** El doble de alcance suma US$ 3.045 a la mediana; el doble de pago por anuncio, US$ 809.
- Son supuestos, no promesas. Se corrigen con los datos de las primeras semanas (§ 7).

## 3. Las puertas: qué tiene que estar listo
Ninguna puerta se abre con la anterior a medias.

| Puerta | Qué se pide | Quién | Estado |
|---|---|---|---|
| **A. El juego aguanta** | Pruebas en verde; una hora de juego en un teléfono de gama media sin cerrarse; 30 cuadros por segundo medidos ahí | Run City mide; **el autor presta el teléfono** | 🔄 falta el teléfono |
| **B. Los papeles** | Registro en la DNDA y la marca en la SIC (`docs/propiedad-intelectual/` de motorcity); correo de contacto en `privacidad.html`; identidad de desarrollador de Android verificada | **El autor** | ⏳ |
| **C. La prueba cerrada** | Cuenta de Google Play (US$ 25). Con cuenta personal nueva: 12 probadores durante 14 días seguidos | **El autor** y la comunidad | ⏳ |
| **D. Google Play y la web** | Ficha, capturas, clasificación por edad y el `.aab` firmado con la clave de subida | Run City prepara; **el autor publica** | 🔄 |
| **E. Prender el negocio** | El § 4 completo | Los dos | ⏳ |
| **F. PC** | Steam (US$ 100), Epic (US$ 100) y Microsoft; las descargas probadas en Windows, Mac y Linux | Los dos | 🔄 sin probar |

**Se puede lanzar sin la puerta E.** Un juego gratis y sin anuncios de verdad entra más fácil a las tiendas y a la prensa, y el negocio se prende cuando haya gente.

## 4. Antes de prender anuncios, compras o donaciones
1. **Mudar la web.** GitHub Pages no está hecho para sitios comerciales. Hay que pasarla a otro servidor (por ejemplo, Cloudflare Pages) y cambiar `sitio` y `pagina` en `negocio.json`.
2. **Actualizar la privacidad.** `privacidad.html` tiene que decir qué empresa pone los anuncios y qué datos usa **antes** de prenderlos. También cambian el formulario de seguridad de los datos y la clasificación por edades (`docs/F7-PULIR-Y-PUBLICAR.md` § 2.5 y § 2.6).
3. **Decidir el público.** Si se incluye a menores de 13 años, la política de Familias de Google Play limita qué redes de anuncios y qué anuncios se pueden usar. Con «13 años o más» es más simple. Decide el autor.
4. **Abrir la política de contenido (CSP)** de `juego/index.html` solo a los dominios de esa empresa (`SECURITY.md` § 2).
5. **Instalar el cobro:** `herramientas/android/activar-tienda.mjs` y el catálogo de `herramientas/productos-tienda.mjs`.
6. **Probar** una compra, una restauración y un anuncio con las cuentas de prueba de cada tienda.

## 5. El calendario propuesto
| Cuándo | Qué |
|---|---|
| **Enero de 2027** | Puertas A y B. Empieza la comunidad (§ 6). La medición en un teléfono real |
| **Febrero y marzo** | Puerta C: la prueba cerrada. Se corrige lo que digan los probadores |
| **Febrero a abril** | Estar atentos a la convocatoria Crea Digital 2027 (en 2026 cerró el 20 de abril) |
| **22 al 25 de abril** | gamescom latam, en São Paulo: postular el juego a la muestra |
| **Mayo** | **Run City 1.0** en Google Play y en la web. Primero Colombia; después, Latinoamérica |
| **Junio** | La demo de PC en el Steam Next Fest (14 al 21) |
| **Segundo semestre** | PC de pago, App Store si las cuentas dan para los US$ 99 al año, y SOFA en Bogotá (octubre) |

## 6. La comunidad
Es lo que más pesa y lo único que no se puede dejar para el final.

**La idea:** «¿Reconoces esta calle?». Nadie más puede mostrarle a alguien del valle su propia esquina dentro de un juego.

| Qué | Cada cuánto | De dónde sale |
|---|---|---|
| **Video corto: ¿reconoces esta calle?** 10 a 15 segundos rodando por un barrio, y la respuesta en los comentarios | Uno por semana | Una captura de pantalla del juego en `?mundo=valle` |
| **Antes y después** de algo que mejoró | Con cada versión grande | Las capturas de la bitácora |
| **Pide tu barrio:** la gente vota qué zona se pule después | Una al mes | Un formulario sin datos personales, o los comentarios |
| **Los probadores:** un grupo de 20 a 30 personas para tener siempre 12 activas | Desde enero | Quienes comenten los videos |
| **Colegios y colectivos de bici** | Uno al mes | La versión sin conexión y sin anuncios |

**Reglas de la voz:** se habla como habla EMSAY, con humor y sin exagerar. Nada de comparaciones con otros juegos ni de sus nombres. No se promete una fecha hasta pasar la puerta C. Solo se muestra lo que ya funciona. Las cuentas las abre y las maneja el autor.

**El kit de prensa:** el logo, 6 capturas, un tráiler de 60 segundos, los datos del juego en una página y el contacto. Ya existen el ícono, el gráfico destacado y las capturas (`arte/tienda/`); faltan el tráiler y la página.

## 7. Lo que se mira después de lanzar
El juego no mide a nadie, y así se queda. Se usan solo los números que dan las tiendas:

| Señal | Si pasa esto | Se hace esto |
|---|---|---|
| Cierres inesperados en la consola de Google Play | Un mismo cierre se repite | Se corrige antes que cualquier otra cosa |
| Retención al día 1 | Menos de 22 % (la mediana de los juegos móviles, según la simulación) | Se rehacen los primeros cinco minutos |
| Reseñas | Tres personas dicen lo mismo | Entra al plan vivo |
| Instalaciones por semana | Suben con un video | Se repite ese tipo de video |

A los 30 días se cambian los supuestos de `herramientas/simular-negocio.py` por los números reales y se vuelve a correr.

## 8. Lo que solo puede hacer el autor
- [ ] Las cuentas: Google Play (US$ 25), y después Steam (US$ 100), Epic (US$ 100) y Apple (US$ 99 al año).
- [ ] La verificación de identidad de desarrollador de Android.
- [ ] El correo de contacto de `privacidad.html`.
- [ ] La clave de subida y los secretos de firma (`SECURITY.md` § 4).
- [ ] El registro en la DNDA y la marca en la SIC.
- [ ] Las redes del juego.
- [ ] Un teléfono de gama media para medir.
- [ ] La decisión del público: todos, o 13 años o más.
- [ ] La cuenta de anuncios y el medio de donación, cuando llegue la puerta E.
