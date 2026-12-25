#!/usr/bin/env bash
# Heads of the great city: bash tools/blender/cast/stair/head.sh eda       (with the dev server running, PORT=5199)
#   DUMP=1   first writes down the figure built in code again: after any change of `own`, face, age or build in src/regions/stair/people/cast.ts
. "$(dirname "$0")/place.sh"; set -eo pipefail; ids=(); for i in "$@"; do ids+=("stair.$i"); done
[ -z "$DUMP" ] || { node "$D/../dump.mjs" "${ids[@]}"; "$BLENDER" -b --factory-startup --python-exit-code 1 --python "$D/../head.py" -- "${ids[@]}" 2>&1 | quiet; }
"$BLENDER" -b --factory-startup --python-exit-code 1 --python "$D/hair.py" -- "${ids[@]}" 2>&1 | quiet; python3 -W ignore "$D/../pack.py" "${ids[@]}"
