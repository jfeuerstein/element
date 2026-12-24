#!/usr/bin/env bash
# Builds the hero from the base mesh to src/models/hero.data.ts. Stops at the first step that fails.
#   HERO_BUNDLE=/path/to/human_base_meshes_bundle.blend bash tools/blender/hero/build.sh          everything
#   bash tools/blender/hero/build.sh p_hair p_marks                                               only these steps, then pack
set -uo pipefail
D="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; export HERO_WORK="${HERO_WORK:-$D/work}"; export HERO_BASE="${HERO_BASE:-$HERO_WORK/base.blend}" HERO_OLD="${HERO_OLD:-$HERO_WORK/old.json}"; mkdir -p "$HERO_WORK"
B="${BLENDER:-blender}"; PARTS="skin hair trousers shinwrap shoes shirt collarR collarL coat frontL frontR sleeveL sleeveR capL capR sash cord ends skirtL skirtR skirtB scarf scarfends armwrap tube strap marks"
step() { local n="$1"; shift; if ! "$B" -b --factory-startup --python-exit-code 1 --python "$D/$n.py" -- "$@" > "$HERO_WORK/$n.log" 2>&1; then echo "$n failed, see $HERO_WORK/$n.log"; return 1; fi; echo "$n done"; }
together() { local pids=() bad=0; for n in "$@"; do step "$n" & pids+=($!); done; for p in "${pids[@]}"; do wait "$p" || bad=1; done; return $bad; }
if [ $# -gt 0 ]; then for n in "$@"; do step "$n" || exit 1; done
else
  [ -f "$HERO_BASE" ] || step s0_base || exit 1
  [ -f "$HERO_OLD" ] || { echo "run tools/blender/hero/dump.mjs first"; exit 1; }
  step s1_body && step s2_head && step s3_weights && together p_torso p_legs p_hair && together p_waist p_extra && step p_marks || exit 1
fi
step s9_export $PARTS && grep "^points" "$HERO_WORK/s9_export.log"
