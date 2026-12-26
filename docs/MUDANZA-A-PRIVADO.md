# La mudanza: el trabajo a privado, lo público público

> **Pedido del autor (26‑dic‑2026):** «mudamos todo a un repositorio privado y dejamos lo público público». **Estado:** ⏳ todo listo de nuestra parte; falta lo que solo puede hacer el autor. Se hace **después** de publicar la 0.71.0.

## Cómo queda
| | Repositorio | Qué tiene |
|---|---|---|
| **Privado** | `Run-City-Taller` (es el de hoy, con otro nombre) | El código, **toda la historia de commits**, los PR, los documentos, el arte y las llaves de firma |
| **Público** | `Run-City` (uno nuevo que toma el nombre) | La web, los APK, los de Windows, Mac y Linux, la portada y el aviso legal |

**Por qué así y no copiando el código a uno nuevo:**
- la historia es la prueba de autoría: se queda donde está, sin tocarla;
- las llaves con que se firman los APK viven en el repositorio de hoy: si el código se fuera a otro, el APK nuevo no se instalaría encima del anterior;
- el público toma el nombre `Run-City`, así que **ningún enlace cambia** y los jugadores no pierden la partida (se guarda por dirección).

## Lo que hay que saber antes
- **Lo que ya fue público pudo copiarse.** GitHub muestra 0 copias (*forks*), pero nadie puede asegurar que no exista otra. Privado protege lo que sigue.
- **El juego de la web se puede leer.** Todo juego de navegador le entrega su código a quien juega. Lo que queda oculto es la historia, los documentos, los planes, el arte original, las herramientas y las pruebas.
- **Las pruebas automáticas dejan de ser ilimitadas.** En el plan gratis, GitHub incluye US$ 12 al mes para repositorios privados, que a US$ 0,006 el minuto de Linux son unos 2.000 minutos. Medido del 25 al 26 de diciembre: 609 minutos para las versiones de esos dos días. Alcanza si se publica con calma. Windows y Mac cuestan más. Si se acaba, las pruebas se detienen hasta el mes siguiente; no se cobra nada si no hay tarjeta puesta.
- **La web no puede vivir en el privado** con el plan gratis: por eso va en el público.
- **Las otras sesiones:** una prueba de `motorcity` (`motor-v6-trafico-orbe.yml`) y la edición 3D de El Metro leen el código de `Run-City`. Después de la mudanza hay que apuntarlas a `Run-City-Taller`, con permiso.

## Los pasos
**A. Antes (sin apagar nada)**
1. **Autor:** guardar los dos secretos de firma en `Run-City` → Settings → Secrets and variables → Actions: `RUN_CITY_FIRMA_CLAVE` y `RUN_CITY_DIRECTO_FIRMA_CLAVE`, cada uno con una frase larga distinta, anotada también fuera de GitHub.
2. **Autor:** crear el repositorio **público** `Run-City-Publico`, con un README cualquiera.
3. **Autor:** crear un token en GitHub → Settings → Developer settings → Fine‑grained tokens. Solo para `Run-City-Publico`, con el permiso *Contents: Read and write* y nada más.
4. **Autor:** guardarlo en `Run-City` como secreto `PUBLICO_TOKEN`, y crear la **variable** `REPO_PUBLICO` con `juanfeliperico369-stack/Run-City-Publico`. El token nunca se pega en un chat.
5. **La IA:** correr el flujo «Mudanza · copiar lo público al otro repositorio» y comprobar los archivos y sus huellas.

**B. El cambio (unos minutos sin web)**
6. **Autor:** `Run-City` → Settings → cambiar el nombre a `Run-City-Taller`.
7. **Autor:** `Run-City-Publico` → Settings → cambiar el nombre a `Run-City`; después, Settings → Pages → *Deploy from a branch* → `gh-pages`, `/ (root)`.
8. **Autor:** en `Run-City-Taller`, la variable `REPO_PUBLICO` pasa a ser `juanfeliperico369-stack/Run-City`.
9. **La IA:** comprobar la web, la edición Directo, la página oficial y las cinco descargas.
10. **Autor:** solo si el 9 salió bien, `Run-City-Taller` → Settings → *Danger Zone* → *Change visibility* → privado.
11. **Autor:** dar acceso a la app de Claude a los dos repositorios, y abrir una sesión nueva con `Run-City-Taller`.

**C. Después**
12. **La IA:** los enlaces de los documentos, la prueba de `motorcity`, las instrucciones de cada sesión y publicar la versión siguiente por el camino nuevo.

**Si algo sale mal antes del paso 10,** se devuelven los nombres y todo queda como estaba. No se borra nada en ningún paso.
