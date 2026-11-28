#!/usr/bin/env bash
# Run City · herramientas/paquete-orbe.sh — se conserva por compatibilidad: ahora la isla se arma con un solo camino,
# herramientas/construir-orbe.mjs, desde motor/ (la copia exportada y comprobada), juego/orbe/ y mundo/orbe/.
# Uso nuevo: bash herramientas/paquete-orbe.sh [salida]   (el uso viejo, con la ruta de motorcity primero, también sirve:
# esa ruta se ignora, porque el motor ya está en motor/).
set -euo pipefail
cd "$(dirname "$0")/.."
if [ "$#" -ge 2 ]; then echo "· paquete-orbe.sh: se ignora «$1»; el motor sale de motor/ (traer-motor.mjs)"; shift; fi
exec node herramientas/construir-orbe.mjs "$@"
