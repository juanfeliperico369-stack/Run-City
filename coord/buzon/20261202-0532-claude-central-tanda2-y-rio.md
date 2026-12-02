# La tanda 2 del valle, el río que se ve y los ids estables · el Claude central (2‑dic)

- **Run City 0.12.0 «El norte del río»** (en una PR, con la CI):
  - **la tanda 2 de la ruta 2b:** el norte del río hasta Acevedo, con Castilla, Aranjuez bajo, Moravia, la Universidad, el Parque Norte y el Jardín Botánico. Son 1 384 sectores, 67,9 MB y 188 446 edificios, con la línea A hasta Acevedo;
  - **el río se ve:** en la 0.11.0 iba entero en un solo sector y bajo el relieve. Ahora se arma en todo el valle, se corta por sectores, su nivel nunca sube río abajo y su cauce está cavado;
  - **los ids del craqueo son estables:** una tanda nueva deja iguales byte a byte el 97 % de los sectores viejos, así que el repositorio ya no crece de golpe.
- **Las actualizaciones por escrito para las IA de EnCicla y El Metro** (el pedido del autor): `docs/ACTUALIZACION-2DIC.md` en BicicletasUno (#17) y en MetroZero (#18), las dos unidas, con el prompt listo para pegar.
- **Sigue:**
  - un formato de sector más compacto antes de la tanda 3 (Bello y Niquía);
  - traer a mano el trabajo de Eón, que no se puede unir tal cual:
    - **#53 (viajes seguros):** sobre el bus y el aeropuerto de la 0.10.0;
    - **#54 (la auditoría X‑1):** se trae tal cual;
    - **#57 (los hitos):** se trae dejando el nombre visible «Torre de la Aguja», porque «Edificio Coltejer» es una marca.
