#!/usr/bin/env bash
set -euo pipefail
# Ejecutar desde cualquier directorio; usa la copia verificada en motor/.
raiz="$(cd "$(dirname "$0")/../.." && pwd)"
aqui="$raiz/herramientas/android"
test -d "$aqui/node_modules/@capacitor/android" || { echo 'Ejecuta npm ci en herramientas/android' >&2; exit 1; }
test -n "${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}" || { echo 'Configura ANDROID_HOME o ANDROID_SDK_ROOT' >&2; exit 1; }
# www es una salida temporal reservada para este comando.
if [[ -e "$aqui/www" ]]; then
  test -f "$aqui/www/.run-city-generado" || { echo "www no es una salida creada por este script" >&2; exit 1; }
  rm -rf "$aqui/www"
fi
cd "$raiz"
RUN_CITY_NEGOCIO=movil node herramientas/construir-orbe.mjs "$aqui/www" --publicar
# (15-dic) RUN_CITY_VARIANTE=directo arma la segunda versión (juego/src/variante.js): otra app (com.runcity.directo), con su
# nombre y su entrada. La firma la pone la CI con RUN_CITY_LLAVE_DEPURACION (otra llave, apk-publicar.yml)
variante="${RUN_CITY_VARIANTE:-}"
extra=()
if [[ -n "$variante" ]]; then
  [[ "$variante" == directo ]] || { echo "Variante desconocida: $variante" >&2; exit 1; }
  python3 -B "$aqui/preparar-entrada.py" "$aqui/www" --variante "$variante"
  extra=(-PrunCityAppId=com.runcity.directo "-PrunCityAppName=Run City Directo")
else
  python3 -B "$aqui/preparar-entrada.py" "$aqui/www"
fi
touch "$aqui/www/.run-city-generado"
cd "$aqui"
./node_modules/.bin/cap sync android
cd android
./gradlew --no-daemon "${extra[@]}" assembleDebug
printf 'APK debug: %s\n' "$aqui/android/app/build/outputs/apk/debug/app-debug.apk"
