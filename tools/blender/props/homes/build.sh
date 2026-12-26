#!/usr/bin/env bash
# Builds what stands in the rooms of the delta, and the doors with leaves that turn, and packs them into src/models/home.data.ts. Needs Blender 5.2 or later as `blender`, or BLENDER=/path/to/blender. No outside model is used.
#   bash tools/blender/props/homes/build.sh            everything
#   bash tools/blender/props/homes/build.sh bowl cat   only the parts whose names begin so; the rest is taken from the last run
# The tools are ../kit.py, the packing ../pack.py; m_*.py here are the models. src/models/rooms.ts sets them down.
set -euo pipefail
D="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REGION=homes PARTS_OUT="$D/../../../../src/models/home.data.ts" "${BLENDER:-blender}" -b --factory-startup --python-exit-code 1 --python "$D/../pack.py" -- "$@" | grep -E "points|triangles|corners|Error|line"
