#!/usr/bin/env bash
# Builds the outfits of the crowd and packs them: bash tools/blender/cast/body/town.sh [o_tunic ...]   (MEASURE=1 as in build.sh; without names only packs what is in ../work)
D="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; if [ $# -gt 0 ]; then bash "$D/build.sh" "$@" || exit 1; fi; python3 -W ignore "$D/town_pack.py"
