# Where the people of the great city are kept: read by the scripts here, before they call the ones for everybody (../ and ../body).
D="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; R="$D/../../../.."
export CAST_RIGS="$D/rigs" CAST_KIND=CITY HEAD_OUT="$R/src/regions/stair/people/heads" BODY_OUT="$R/src/regions/stair/people/bodies" HERO_BASE="${HERO_BASE:-$D/../../hero/work/base.blend}" BLENDER="${BLENDER:-/root/.local/opt/blender-5.2.6/blender}"
mkdir -p "$D/rigs" "$D/../work"; quiet() { grep -v "^Blender\|^$\|^Read\|^Info"; }
