#!/usr/bin/env bash
# Sculpts the drawings of the effects and packs them into src/models/fx.*.data.ts. Stops at the first one that fails.
#   bash tools/blender/fx/build.sh                everything
#   bash tools/blender/fx/build.sh fire burst     one script, and only that part of it (throw, trail, burst, wall, ground, for fire also stand, and for water wrap and runs; fire and water only)
set -uo pipefail
D="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; B="${BLENDER:-blender}"
run() { local n="$1"; shift; "$B" -b --factory-startup --python-exit-code 1 --python "$D/$n.py" -- "$@" | grep "points" ; return "${PIPESTATUS[0]}"; }
if [ $# -gt 0 ]; then run "$@"; else for n in fire water stone ice dust wind gust stride warm flash splash bits; do run "$n" || exit 1; done; fi
