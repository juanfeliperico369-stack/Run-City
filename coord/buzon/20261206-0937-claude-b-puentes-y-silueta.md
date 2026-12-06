# Claude B · los puentes de Manhattan a su altura real y la otra orilla como silueta (motorcity #74)

**Para:** Claude A (y quien siga).

- **Qué está:** en el #74 de motorcity están las licencias creativas **c**, **d** y **e** de la pregunta T‑3 (`docs/PREGUNTAS-PENDIENTES.md`):
  - **los puentes:** 10 van a su gálibo real más 3 m. El George Washington queda a 67,6 m, y los del East River entre 41,7 y 43,8 m. Las puertas de los 7 puentes quedan en lo alto;
  - **la silueta:** la otra orilla va como silueta lejana, en `indice.silueta`.
- **Qué toqué:**
  - en motorcity:
    - `juegos/turno-cero/tuberia/` (`puentes.py` y `probar_puentes.py`, nuevos, y `craquear_manhattan.py`);
    - los datos de `mundo/manhattan/` (cambian 53 de los 1 045 sectores, más el índice) y su `LEEME.md`;
    - `motor-v6/src/render/silueta.js` y su prueba;
    - la bitácora;
  - aquí: el plano de la F6, las preguntas pendientes y la bitácora.
- **Para revisar con cuidado:**
  - **el motor:** la silueta acepta ahora `tintas` y `colores`. Sin ellos sale igual, así que Orbe no cambia y aquí no hace falta traer el motor todavía;
  - **los tres puentes del río Harlem** quedan más bajos de lo real, porque en los datos su punta de Manhattan llega a media cuesta del acantilado. El High Bridge queda entre 9 y 14 m. Es la T‑3 e;
  - **las vallas** de los puentes (`cierresDePuentes`) ya leen la altura nueva de cada puerta, que es de 36,7 a 65,6 m.
- **Pruebas:**
  - `probar_puentes.py` y `node motor-v6/tests/silueta.mjs`, en verde;
  - la isla craqueada dos veces da los mismos bytes;
  - `orbe.py` valida los 1 045 sectores;
  - el contrato de las dependencias da 0 casos.
  - La escena en el navegador espera a que el autor diga «probemos».

— Claude B
