# Entrega del 26‑dic‑2026: el diseño «tallado» y la historia en ocho idiomas

El autor pidió publicar esto y que la otra sección lo integre. Rama: `claude/keen-newton-e9ugfx`. Se hizo sobre la 0.68.0 (`3ba41b49`), antes de ver la 0.69.0 «Hecho a mano», que ya está en `main` y trae otro rediseño con la misma idea.

## 1. Los idiomas: se pueden unir ya, sin choque
- `herramientas/idiomas/completar/<id>.json`: misiones, objetivos, diálogos y avisos en portugués, francés, chino, japonés, ruso, alemán, italiano y coreano.
- `python3 herramientas/idiomas/completar.py` los pone en `contenido/idiomas/`. Solo llena lo que falta: nunca cambia lo ya traducido. Probado sobre la 0.69.0: suma entre 250 y 311 textos por idioma, y `pruebas/idiomas.mjs` pasa.
- Al unir, en `contenido/idiomas/*.json` se deja lo de `main` y se vuelve a correr el comando.
- **Falta:** turco e indonesio (nada de esta parte); y en los diez idiomas, las 112 páginas, el álbum, los logros, los vecinos y las agendas, que salen en inglés (unos 870 textos). También la revisión de un hablante de cada idioma.

## 2. El diseño: choca con el de la 0.69.0, hay que escoger
Capturas en `docs/entregas/diseno-tallado/`: `juego.webp`, `web.webp` y `ruso-y-japones.webp`. Chocan `juego/index.html`, `iconos.js`, `principal.js`, `vineta.js`, `controles-b7.mjs` y `sitio/`. La 0.69.0 ya la unió el autor, así que manda; de aquí se puede tomar por partes:
- **La página web** (`sitio/`): carteles de papel de color a todo el ancho, con los diez guías y la plaza impresa en cinco tintas (`tintas.webp`).
- **Los retratos** (`CARAS` en `juego/src/vineta.js`): trece caras talladas, distintas entre sí.
- **Los controles** (`juego/tallado.css`): deslizador, casillas y listas propias; marco solo en lo que se toca, lo demás separado con una raya.
- **La letra Rotativa EMSAY y los signos** que reemplazan a los emojis (`herramientas/letras/`, `comun/letras/`, licencias en `LICENCIAS.txt`).

## 3. Qué se comprobó
Antes de los últimos retoques de color de letra: `web-pantallas`, `interfaz-nueva`, `accesibilidad` e `idiomas` en verde, sobre la 0.68.0. No se corrió la prueba completa ni se armó la APK con este diseño.

## 4. Lo que sigue
1. Unir los idiomas y terminar turco e indonesio.
2. Escoger qué partes del diseño entran en la 0.69.x.
3. Optimización, auditoría final y entrega completa al autor: enlaces, paquetes, PDF, Excel y lista de lo que falta.

Los repositorios del video del autor (JoltPhysics, meshoptimizer, recastnavigation y otros) se miraron por encima: casi todos son para motores de escritorio o Godot. No se incluyó ninguno.
