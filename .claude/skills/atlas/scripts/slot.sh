#!/bin/bash
# slot.sh command...  Runs one heavy command (browser, Blender, build) when one of SLOTS places is free, first come first served.
# Several software renderers side by side do not get slower one by one: they all run into their time limits at once, or the kernel kills one.
#   SLOTS=3        places (about cores - 1)      LIMIT=300   seconds before the command is stopped
#   LOCKS=dir      where the locks lie, the same for every worker      FIRST=1   do not queue (the check before a push)
# Variables for the command itself go after it:  slot.sh env W=960 node shot.mjs   (never W=960 slot.sh ...)
L=${LOCKS:-${TMPDIR:-/tmp}/slots}; N=${SLOTS:-3}; mkdir -p "$L"
exec 8>"$L/gate"
if [ -z "$FIRST" ]; then flock -w 1500 8 || { echo "no free slot after 25 minutes"; exit 75; }; fi
for _t in $(seq 1 18000); do
  for _i in $(seq 1 "$N"); do
    exec 9>"$L/$_i"
    if flock -n 9; then exec 8>&-; timeout "${LIMIT:-300}" "$@" 9>&-; exit $?; fi
    exec 9>&-
  done
  sleep 0.2
done
echo "no free slot"; exit 75
