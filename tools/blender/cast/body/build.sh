#!/usr/bin/env bash
# Builds, packs and draws the clothes of one or more people:  bash tools/blender/cast/body/build.sh pao dao
#   HERO_BASE  the CC0 base bodies cut down by tools/blender/hero/build.sh (its work/base.blend)
#   MEASURE=1  first writes rigs/<id>.json again from the figure the game builds in code (after a change of build, age or size in cast.ts)
#   SHOW=body  a sheet of pictures when it is done (needs `npm run dev`; PORT, OUT, see sheet.mjs)
D="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; export HERO_BASE="${HERO_BASE:-$D/../../hero/work/base.blend}"; B="${BLENDER:-/root/.local/opt/blender-5.2.6/blender}"; [ -x "$B" ] || B=blender; mkdir -p "$D/../work"
[ -n "$MEASURE" ] && { node "$D/measure.mjs" "$@" || exit 1; }
for id in "$@"; do "$B" -b --factory-startup --python-exit-code 1 --python "$D/build.py" -- "$id" > "$D/../work/body_$id.log" 2>&1 && grep -E "^(points|done)" "$D/../work/body_$id.log" || { echo "$id failed"; grep -B4 -A3 "^[A-Za-z]*Error" "$D/../work/body_$id.log"; exit 1; }; done
[ -z "$SHOW" ] || node "$D/sheet.mjs" "body_$1.png" "$SHOW" "$@"
