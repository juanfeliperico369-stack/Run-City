# Run City 0.69.0 «Hecho a mano»

- El diseño del juego es propio: letras (`juego/tipos/`), 110 íconos, 13 retratos y marcos (`juego/taller.css`). Un ícono nuevo se agrega en `herramientas/tipos/tallar.py`, no como emoji ni SVG de línea.
- Los menús, en los 12 idiomas. Lo que se agregue directo en `contenido/idiomas/` se conserva.
- `ValleLejano.malla` ahora es un grupo de 90 trozos con un material común (`ValleLejano.material`). Quien dibuje la escena por su cuenta llama antes a `recortar(camara)`; sin eso se ve igual, solo que dibuja todo.
- El tráfico vivo se mueve una vez por cuadro cuando el cuadro trae varios pasos de física.
- Va sobre la 0.68.0 (PR #218): primero esa, después esta (PR #217).
