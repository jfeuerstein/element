#!/usr/bin/env bash
# Builds animals and packs them into src/models/beasts.data.ts:  BLENDER=/path/to/blender bash tools/blender/beasts/build.sh geckogoat foxhen     (no name: all of them)
set -uo pipefail
D="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; [ $# -gt 0 ] || set -- geckogoat foxhen crane tidehare heronseal lanterncrab paddyox mosstortoise mothdeer bellowl
"${BLENDER:-blender}" -b --factory-startup --python-exit-code 1 --python "$D/build.py" -- "$@" 2>&1 | grep -v '^Blender\|^$'
