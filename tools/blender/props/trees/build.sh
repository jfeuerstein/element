#!/usr/bin/env bash
# Builds the wood of the trees that do not grow in the delta and packs it into src/models/trees.data.ts. Needs Blender 5.2 or later as `blender`, or BLENDER=/path/to/blender. No outside model is used.
#   bash tools/blender/props/trees/build.sh          everything, under a minute
#   bash tools/blender/props/trees/build.sh willow   only the parts whose names begin so; the rest is taken from the last run
# The tools are ../kit.py and ../m_nature.py, the packing ../pack.py (REGION=trees). Their crowns are `MODELS` in src/render/flora.ts; who grows where is `wild` in the ground of a sheet (src/world/growth.ts).
set -euo pipefail
D="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REGION=trees PARTS_OUT="$D/../../../../src/models/trees.data.ts" "${BLENDER:-blender}" -b --factory-startup --python-exit-code 1 --python "$D/../pack.py" -- "$@" | grep -E "points|triangles|corners|Error|line"
