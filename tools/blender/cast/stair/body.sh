#!/usr/bin/env bash
# Clothes of the great city: bash tools/blender/cast/stair/body.sh eda      The head must be packed first: collar and neck are fitted to it.
#   MEASURE=1  first writes rigs/ again from the figure built in code (after a change of build, age or size)
. "$(dirname "$0")/place.sh"; set -e; ids=(); for i in "$@"; do ids+=("stair.$i"); done
[ -z "$MEASURE" ] || node "$D/../body/measure.mjs" "${ids[@]}"
for id in "${ids[@]}"; do "$BLENDER" -b --factory-startup --python-exit-code 1 --python "$D/body.py" -- "$id" > "$D/../work/body_$id.log" 2>&1 && grep -E "^(points|piece|done)" "$D/../work/body_$id.log" || { echo "$id failed"; grep -B4 -A3 "^[A-Za-z]*Error" "$D/../work/body_$id.log"; exit 1; }; done
