# Entrega final de la sección de apoyo de Run City

> **Para la IA central del proyecto.** El autor pidió juntar aquí todo lo que hizo esta sección, para que la IA central lo verifique y agregue lo que falte. Esta sección cierra: no deja trabajo en marcha ni tareas programadas.
>
> **Alcance:** lo hecho entre el 22 y el 26 de diciembre de 2026, versiones 0.65.0 a 0.68.0, y la entrega del 26. Contrastado con `main` en `9eeeaf71` (0.72.0): los archivos de la tabla están ahí, salvo los del § 2. No se volvió a jugar ni a probar sobre la 0.72.0.

## 1. Lo que hizo y ya está en `main`

| Qué | Dónde | Commit | Cómo se comprueba |
|---|---|---|---|
| La verificación del valle por zonas: 492 barrios con prioridad y 3.736 puntos para cotejar con fotos | `mundo/tuberia/valle/verificar_zonas.py`, `docs/VERIFICACION-VALLE.md` | `1f0b7f4e` | Leer el informe |
| Los pisos reales de 16.058 edificios, del catastro abierto de Medellín | `mundo/tuberia/valle/alturas_catastro.py`, `mundo/valle/ciudad/` | `8932df6e` | `docs/VERIFICACION-VALLE.md` |
| Los 100 niveles, las 10 temporadas y el vestuario en 3D | `juego/src/progreso/`, `contenido/run-city/temporadas.json` y `vestuario-temporadas.json`, `herramientas/hacer-temporadas.py` | `9b554acc`, `56c77da8` | `node pruebas/progreso.mjs` |
| El modelo gratis: todo se gana jugando, tienda, donación y un anuncio por nivel | `juego/src/negocio/`, `contenido/run-city/negocio.json` | `56c77da8` | Está **apagado** hasta tener las cuentas del autor |
| La estética de novela gráfica: viñetas, retratos y una tinta por temporada | `juego/src/vineta.js`, `juego/comic.css`, `juego/src/acabado.js` | `56c77da8` | La 0.69.0 cambió después los retratos y las letras |
| El sistema de 12 idiomas | `juego/src/idioma.js`, `herramientas/idiomas/`, `contenido/idiomas/` | `aae59066` | `node pruebas/idiomas.mjs` |
| Misiones, objetivos, diálogos y avisos en 8 idiomas: pt, fr, zh, ja, ru, de, it y ko | `herramientas/idiomas/completar/` y `completar.py` | `c2119636` | La otra sección completó después el resto: hoy no falta ningún texto en `main` |
| La Página Oficial y las ediciones web, móvil, de descarga y completa | `sitio/`, `herramientas/construir-orbe.mjs` | `1f7f783a` | `node pruebas/publicado.mjs` |
| Los paquetes de Windows, Mac y Linux | `herramientas/escritorio/`, `.github/workflows/escritorio.yml` | `1f7f783a`, `a8491142`, `c8437c97` | El release `v0.72.0-9eeeaf7` trae los tres |
| La banda sonora original: 13 temas con ritmos de Colombia | `juego/src/musica.js` y `musica-taller.js`, `herramientas/hacer-musica.py` | `00359a17` | `node pruebas/musica.mjs` |
| La misión M‑15 de Guatapé | `juego/src/guatape-mision.js`, `contenido/run-city/mision-guatape.json` | `00359a17` | `node pruebas/mision-guatape.mjs` |
| La simulación del negocio | `docs/negocio/`, `herramientas/simular-negocio.py` | `00359a17` | Son supuestos, no ventas reales |
| La historia para leer y los planes de lanzamiento y de comunidad | `docs/HISTORIA-RUN-CITY.md`, `docs/PLAN-DE-LANZAMIENTO.md`, `docs/PLAN-DE-COMUNIDAD.md` | 0.67 y 0.68 | Leerlos: puede que no cuenten lo nuevo de la 0.69 en adelante |
| La portada en pantallas cortas y la preparación de los sombreadores de a pocos por cuadro | `juego/estilos.css`, `juego/src/acabado.js` | `3ee3db24` y la 0.68.0 | La 0.72.0 volvió a tocar ambas cosas |

La ciudad moderna de la 0.68.0 (fachadas, vidrios y techos) **no es de esta sección**: la hizo la otra, en el PR #217. Aquí solo se unió.

## 2. Lo que hizo y NO está en el juego

**El diseño «tallado» (26‑dic).** No entró porque la 0.69.0 ya traía su propio rediseño. Es una decisión tomada, no un pendiente. Se guarda por si algo sirve:

| Pieza | Archivos |
|---|---|
| La letra «Rotativa EMSAY» y los signos que reemplazan emojis | `comun/letras/`, `herramientas/letras/signos.py` y `tallar.py` |
| Los marcos, el deslizador, las casillas y las listas propias | `juego/tallado.css` |
| Los trece retratos de esta versión | `CARAS` en `juego/src/vineta.js` |
| La página web en carteles de papel de color | `sitio/`, con `tintas.webp` y `valle.webp` |

- **Capturas:** `docs/entregas/diseno-tallado/` (`juego.webp`, `web.webp` y `ruso-y-japones.webp`).
- **Cómo se recupera:** el commit `c2119636` está en la historia de `main`. Un archivo: `git show c2119636:juego/tallado.css`. Varios: `git checkout c2119636 -- comun/letras herramientas/letras juego/tallado.css`.
- **Cuidado:** `index.html`, `iconos.js`, `principal.js`, `vineta.js`, `controles-b7.mjs` y `sitio/` chocan con los de `main`. No se copian enteros.
- **Qué se probó:** la interfaz, los controles, los idiomas y la accesibilidad, sobre la 0.68.0. Nunca se corrió la prueba completa ni se armó una APK con este diseño.

**La bajada en moto por Las Palmas (0.67.0).** El autor la descartó el 25‑dic («Nada de palmas»). Se quitó antes de publicarse, en `3ba41b49`. No se debe volver a proponer.

## 3. Decisiones del autor que conviene tener a la mano
- **La misión M‑06**, la llegada en bici por Las Palmas: el 25‑dic se le contó que seguía en el juego y contestó «Así está bien». **Eso responde el hallazgo H17** de la auditoría, que sigue marcado como pendiente en `RESPUESTA.md`.
- **El diseño:** que no parezca hecho por una IA, con letras nuevas y dibujos más originales, detallando algunas cosas y sin cambiarlo todo.
- **El negocio:** gratis y con todo ganable jugando; la versión sin anuncios y desbloqueada, a 3 dólares; las descargas para computador, gratis.

## 4. Lo que falta verificar o agregar

**La IA central:**
1. La revisión de los idiomas por hablantes nativos. Las traducciones de esta sección las hizo una IA y ningún hablante las ha leído.
2. Medir el juego en un celular modesto de verdad. Aquí solo se probó en un navegador de escritorio, sin tarjeta gráfica.
3. Abrir los paquetes de Windows y Mac en un equipo real. Aquí solo se comprobó que se arman.
4. Poner al día la historia y los dos planes con lo que cambió desde la 0.69.0, y sacar de nuevo los PDF. Los que recibió el autor el 25‑dic todavía nombran la bajada en moto.
5. La entrega completa que pidió el autor el 25‑dic: enlaces, paquetes, PDF, Excel y la lista de lo que falta. Esta sección no la hizo.

**Solo el autor:**
1. El correo de contacto de `privacidad.html` (H01). Sin él no se puede subir a Google Play.
2. Las cuentas de las tiendas, los anuncios y las donaciones.
3. Guardar la llave de firma en dos sitios.
4. Si la web gratis abre todo desde el comienzo (H11, la N‑1 de `docs/PREGUNTAS-PENDIENTES.md`).
5. Si el repositorio pasa a privado (H22, `docs/MUDANZA-A-PRIVADO.md`).

## 5. Estado al cerrar
- La rama `claude/keen-newton-e9ugfx` está unida a `main`; encima solo lleva este documento.
- En los once repositorios del ecosistema no quedó nada de esta sección sin subir.
- No hay tareas programadas activas ni solicitudes abiertas de esta sección.
