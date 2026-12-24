#!/usr/bin/env bash
# One step for some people:  bash run.sh head dao tavik     (BLENDER=/path/to/blender)
D="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; n="$1"; shift; "${BLENDER:-blender}" -b --factory-startup --python-exit-code 1 --python "$D/$n.py" -- "$@" 2>&1 | grep -v "^Blender\|^$\|^Read\|^Info"
