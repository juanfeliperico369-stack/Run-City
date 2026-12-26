# Seguridad, privacidad y ley — 6/10 (confianza media). No soy abogado.

**Bien**
- No encontré llaves ni contraseñas en el árbol, ni archivos de firma en la historia por su nombre. No hice un barrido del contenido de toda la historia con una herramienta especializada.
- El APK solo pide internet. Apunta a Android 36.
- La firma usa secretos de GitHub.
- Organizaciones ajenas renombradas; datos de mapas y fuentes con aviso.

**Por arreglar**
- `privacidad.html:45`: **«[CORREO DE CONTACTO]»** publicado.
- El repositorio es **público**: el código, las skills, documentos con su nombre completo y correos personales en los autores de los cambios se pueden leer. No los copio aquí. Existe `docs/MUDANZA-A-PRIVADO.md`.
- «Todos los derechos reservados» con código público: protege en el papel, no impide copiar.
- La firma parece tener **dos juegos de nombres de secretos** (`RUN_CITY_FIRMA_*` y `RUN_CITY_KEYSTORE_*`); **sospecha** de duplicidad. Guarde la llave en dos lugares fuera de GitHub.
- La política de seguridad de la página permite `unsafe-eval` (`juego/index.html`).
- No audité dependencias con una base de vulnerabilidades.

**Novedades de la investigación**
- **Verificación de desarrolladores de Android:** según [Android](https://developer.android.com/developer-verification) ya se aplica en algunos países, y la investigación recogió que se extiende al resto desde enero de 2027, incluso para APK fuera de Play. Registre el paquete antes.
- **GitHub Pages** no sirve para vender ([límites](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)).
- **Menores:** si el público declarado incluye menores de 13, aplica la [política de Familias](https://support.google.com/googleplay/android-developer/answer/9867159?hl=en). Lo más simple es salir sin anuncios.
- **Google Play con cobros:** la dirección del desarrollador queda pública ([resumen de terceros](https://trystorewatch.com/blog/google-play-developer-account)). Téngalo presente.
- **Botero y marcas:** la ley colombiana permite reproducir obras en vía pública por pintura, dibujo, foto o cine, y no menciona modelos 3D ([Ley 23 de 1982, art. 39](https://forseti.defensoria.gov.co/gestor/compilacion/docs/ley_0023_1982.htm)). Revisé el juego: las esculturas de la plaza son **volúmenes genéricos**, no réplicas, y usa «Las Bicis» y «El Transporte Público» en vez de las marcas. El riesgo parece bajo; que lo confirme un abogado.
- **Registro de obra (DNDA):** gratis ([DNDA](https://www.derechodeautor.gov.co/es)). **Marca (SIC):** cerca de $ 1.347.500 por clase en 2026 ([resumen](https://adaletlegal.com/2026/06/06/cuanto-cuesta-registrar-una-marca-en-colombia/)).
- **Mapas:** dar crédito a OpenStreetMap basta para el juego ([guía](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines)); si modifica la base de datos, hay que ofrecerla.

**Para un abogado o contador**
1. Edad objetivo y reglas de Google Play para menores si hay anuncios.
2. Que GitHub Pages admita el uso comercial que se planea (el propio `docs/PLAN-DE-LANZAMIENTO.md:9` dice que no admite sitios comerciales: hay que mudar la web antes de anuncios o donaciones).
3. Registro de obra (DNDA) y marca (SIC).
4. Titularidad del arte y la música hechos con IA.
5. Lugares y obras reales (Botero y otros) representados en un juego que cobre.
6. Obligaciones de la licencia ODbL de los datos de mapa.
7. Impuestos sobre ingresos de tiendas extranjeras.

**Google Play, cuenta personal nueva:** exige una prueba cerrada con 12 personas durante 14 días seguidos ([ayuda de Google](https://support.google.com/googleplay/android-developer/answer/14151465)). Cuente tres semanas.
