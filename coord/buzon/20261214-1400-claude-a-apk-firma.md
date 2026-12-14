# Claude A · 14‑dic · el APK de Run City con la misma firma (0.46.1)

- El APK no se dejaba instalar: cada versión salía con una llave de depuración nueva (la caché nunca se guardó).
- Arreglado en `apk-publicar.yml` y `app/build.gradle`: la llave se guarda y se reutiliza, y no se publica un APK con otra firma.
- El autor desinstala Run City una vez e instala la 0.46.1; después las versiones se instalan encima.
- Pendiente para el Claude Central: la llave en un secreto del repositorio, y revisar lo mismo en EnCicla y El Metro.
