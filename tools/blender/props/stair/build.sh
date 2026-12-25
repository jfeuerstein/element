#!/usr/bin/env bash
# Builds the building kit of the Stair Country and packs it into src/regions/stair/parts.data.ts. Needs Blender 5.2 or later as `blender`, or BLENDER=/path/to/blender. No outside model is used.
#   bash tools/blender/props/stair/build.sh            everything, about three minutes
#   bash tools/blender/props/stair/build.sh lock up    only the parts whose names begin so; the rest is taken from the last run
# The tools are ../kit.py, the packing ../pack.py (REGION=stair); m_*.py here are the models. What fits on what: docs/world/stair-kit.md. street.mjs photographs parts, houses and the street they make.
set -euo pipefail
D="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REGION=stair "${BLENDER:-blender}" -b --factory-startup --python-exit-code 1 --python "$D/../pack.py" -- "$@" | grep -E "points|triangles|corners|Error|line"
