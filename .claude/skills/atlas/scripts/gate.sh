#!/bin/bash
# Checks what lies committed in a worktree of its own and pushes it only if every check holds: types and unit tests beside the fingerprint of the world, then the out-of-order test in two halves.
#   GATE_TREE=<worktree> GATE_URL=http://127.0.0.1:5301/ GATE_BRANCH=<branch to push to> bash .claude/skills/atlas/scripts/gate.sh
# Its dev server has to run on that worktree (npx vite --port 5301 --strictPort). Nobody edits there meanwhile. Fifteen minutes, or two when no game code changed.
K="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; L=${GATE_LOGS:-${TMPDIR:-/tmp}/atlas-gate}; mkdir -p "$L"; U=${GATE_URL:-http://127.0.0.1:5301/}; B=${GATE_BRANCH:?name the branch to push to}; cd "${GATE_TREE:?name the worktree to check}" || exit 1; t0=$(date +%s)
stop() { echo "STOPPED at: $1 (nothing pushed)"; exit 1; }
[ -z "$(git status --porcelain)" ] || stop "uncommitted files"
if git diff --quiet "$(cat $L/checked 2>/dev/null || echo none)" HEAD -- src ':!src/spike' index.html vite.config.ts package.json package-lock.json 2>/dev/null; then G=; echo "no game code changed: world and out-of-order test left out"; else G=1; fi
npx tsc --noEmit -p . > $L/tsc.txt 2>&1 & a=$!
npm test > $L/test.txt 2>&1 & b=$!
if [ -n "$G" ]; then FIRST=1 LIMIT=280 $K/slot.sh node tools/world/golden.mjs $U > $L/golden.txt 2>&1 & c=$!; fi
wait $a || { head -5 $L/tsc.txt; stop typecheck; }
wait $b || { grep -E "^not ok|^# fail" $L/test.txt | head; stop tests; }
grep -E "^# pass" $L/test.txt
if [ -n "$G" ]; then
wait $c || { tail -5 $L/golden.txt | cut -c1-300; stop golden; }
if grep -v "^same" $L/golden.txt | grep -q .; then grep -v "^same" $L/golden.txt | head -5 | cut -c1-300; stop "golden differs"; fi
echo "golden: $(grep -c '^same' $L/golden.txt) same"
for k in 0 1; do FIRST=1 LIMIT=900 $K/slot.sh node tools/abuse.mjs $k/2 $U > $L/abuse$k.txt 2>&1 & p[$k]=$!; done
for k in 0 1; do wait ${p[$k]} || { tail -12 $L/abuse$k.txt | cut -c1-300; stop "abuse, half $k"; }
tail -1 $L/abuse$k.txt | grep -qE '^([0-9]+) of \1 pass \[\]$' || { tail -12 $L/abuse$k.txt | cut -c1-300; stop "abuse, half $k, or an error on the page"; }
echo "abuse, half $k: $(tail -1 $L/abuse$k.txt), no error on the page"; done
fi
git push -q origin HEAD:$B || stop push
git rev-parse HEAD > $L/checked # the last state all checks held for, whatever was backed up since
echo "pushed $(git log --oneline -1 | cat) after $(( $(date +%s) - t0 )) s"
