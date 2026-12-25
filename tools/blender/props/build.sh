#!/usr/bin/env bash
# Builds the props and packs them into src/models/parts.data.ts. Needs Blender 5.2 or later as `blender`, or BLENDER=/path/to/blender. No outside model is used.
#   bash tools/blender/props/build.sh            everything, about eight minutes
#   bash tools/blender/props/build.sh jar cart   only the parts whose names begin so; the rest is taken from the last run
# kit.py holds the tools, m_*.py the models (market, house, boats, nature, places, rock, falls, towers), pack.py the packing. src/models/parts.ts unpacks them; the table FAR there says what stands for a part from afar.
set -euo pipefail
D="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
"${BLENDER:-blender}" -b --factory-startup --python-exit-code 1 --python "$D/pack.py" -- "$@" | grep -E "points|triangles"
