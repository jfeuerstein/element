#!/usr/bin/env bash
# Clothes of the great city: bash tools/blender/cast/stair/body.sh eda, or an outfit: body.sh s_mill      The head must be packed first: collar and neck are fitted to it.
#   MEASURE=1  first writes rigs/ again from the figure built in code (after a change of build, age or size)
. "$(dirname "$0")/place.sh"; set -e; ids=(); for i in "$@"; do case $i in s_*) ids+=("$i"); worn=1;; *) ids+=("stair.$i");; esac; done; export TOWN_WORK="$D/../work/stair" TOWN_NAME=wear; mkdir -p "$TOWN_WORK"
[ -z "$MEASURE" ] || node "$D/../body/measure.mjs" "${ids[@]}"
for id in "${ids[@]}"; do "$BLENDER" -b --factory-startup --python-exit-code 1 --python "$D/body.py" -- "$id" > "$D/../work/body_$id.log" 2>&1 && grep -E "^(points|piece|done)" "$D/../work/body_$id.log" || { echo "$id failed"; grep -B4 -A3 "^[A-Za-z]*Error" "$D/../work/body_$id.log"; exit 1; }; done
[ -z "$worn" ] || STEP="${STEP:-5e-4}" SHADE="${SHADE:-2.5}" python3 -W ignore "$D/../body/town_pack.py"      # all outfits of the city in one file, wear_m.ts: what they share is in it once
