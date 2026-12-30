# Respuesta a la auditoría del 26‑dic‑2026 · Run City 0.72.0

Qué se hizo con cada hallazgo. ✅ corregido · 🔄 en parte · ⏳ lo decide o lo hace el autor.

| # | Hallazgo | Estado | Qué quedó |
|---|---|---|---|
| H01 | Privacidad sin correo | ⏳ | Falta que el autor diga qué correo se publica. **Sin él no se puede subir a Google Play** |
| H02 | Carrera no arranca | ✅ | Busca la ciclorruta más cercana y lleva hasta ella, en Orbe y en el valle. Si no hay ninguna, deja al jugador donde estaba. Nadie habla encima de la carrera: el diálogo espera |
| H03 | Diálogo tapado en el Maquinista | ✅ | El diálogo va arriba y los controles de caminar se esconden. Además, la cabina sigue el viaducto y las vías tienen rieles |
| H04 | Personaje diminuto | ✅ | La cámara inicial es la «justa», y quedó más cerca |
| H05 | Demasiados modos | ✅ | La portada muestra lo principal; el resto, en «Más modos» |
| H06 | Las funciones crecen más rápido que la revisión | 🔄 | Esta versión arregla y prueba; no suma modos. Faltan personas probándolo |
| H07 | «Carrera» mal traducida | ✅ | Corregida en los idiomas señalados. Falta la lectura de hablantes nativos |
| H08 | Partida dañada se reemplaza | ✅ | Se guarda la última buena, se recupera y se avisa |
| H09 | Dos pestañas se pisan | ✅ | Solo guarda la última que se abrió; la otra avisa y ofrece «Jugar aquí» |
| H10 | No hay respaldo | ✅ | Ajustes → Tu partida: copiar, descargar o traer una copia |
| H11 | La web gratis abre todo | ⏳ | Es la N‑1 de `docs/PREGUNTAS-PENDIENTES.md`. Queda como estaba |
| H12 | Dos simulaciones | ✅ | Vale `docs/negocio/cifras-simulacion.md`; la del 15‑dic quedó marcada como historia |
| H13 | Archivos gigantes | 🔄 | Lo nuevo va en archivos propios (`cielo.js`, `espejo.js`, `aire-vivo.js`). Partir `mundo.js` y `principal.js` no se hizo: es riesgoso justo antes de publicar y no cambia nada para quien juega |
| H14 | Sin prueba de Carrera desde el inicio | ✅ | `juego/pruebas/entradas.mjs`, también en la CI |
| H15 | Cabecera rusa ilegible | ✅ | Letra propia y tamaño ajustado |
| H16 | El «×» como cuadro | ✅ | Sale de la letra que sí lo trae |
| H17 | Sigue la misión de Las Palmas | ⏳ | El «Nada de palmas» del autor se aplicó a la moto que abría el juego. La misión en bici (M‑06) sigue, a la espera de que confirme |
| H18 | Año de La Gorda | ✅ | 1986, en los 12 idiomas |
| H19 | Torres de la Catedral | ✅ | Unos 52 m |
| H20 | La raíz pierde los parámetros | ✅ | Se conservan |
| H21 | README viejo | ✅ | Al día |
| H22 | Repositorio público con datos del autor | ⏳ | La guía está lista: `docs/MUDANZA-A-PRIVADO.md` |
| H23 | El reloj de la Racha corre con un panel abierto | ✅ | Se detiene, y también el de los encargos |
| H24 | El encargo al paso no se ve | ✅ | Ocupa la tarjeta de la misión mientras dura |

**De los comentarios sueltos:** los diálogos que avanzan solos ahora duran más. Quedan por hacer la flecha de la Racha, que es pequeña, y los dos contadores que se llaman «páginas» (los de la misión y los guardados).

**Lo que sigue sin comprobar:** nada se ha medido en un teléfono real. Es lo más importante que falta, y solo lo puede hacer una persona.
