#!/usr/bin/env bash
set -euo pipefail
# Ejecutar desde cualquier directorio: construir-debug.sh RUTA_MOTORCITY
raiz="$(cd "$(dirname "$0")/../.." && pwd)"
aqui="$raiz/herramientas/android"
motor="${1:?Indica la ruta al checkout de motorcity}"
test -d "$motor/motor-v6/src" || { echo 'No se encontró motorcity' >&2; exit 1; }
test -d "$aqui/node_modules/@capacitor/android" || { echo 'Ejecuta npm ci en herramientas/android' >&2; exit 1; }
test -n "${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}" || { echo 'Configura ANDROID_HOME o ANDROID_SDK_ROOT' >&2; exit 1; }
# www es una salida temporal reservada para este comando.
if [[ -e "$aqui/www" ]]; then
  test -f "$aqui/www/.run-city-generado" || { echo "www no es una salida creada por este script" >&2; exit 1; }
  rm -rf "$aqui/www"
fi
cd "$raiz"
bash herramientas/paquete-orbe.sh "$motor" "$aqui/www"
touch "$aqui/www/.run-city-generado"
cd "$aqui"
./node_modules/.bin/cap sync android
cd android
./gradlew --no-daemon assembleDebug
printf 'APK debug: %s\n' "$aqui/android/app/build/outputs/apk/debug/app-debug.apk"
