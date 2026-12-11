#!/bin/sh
# Rendert in Teilen (übersteht Container-Neustarts), fertige Teile werden übersprungen
cd "$(dirname "$0")/.." && mkdir -p renders/parts
for c in "0 16" "16 32" "32 48" "48 60" "60 71.68"; do set -- $c; f=renders/parts/p$1.mp4
  [ -s $f ] && continue
  NODE_USE_ENV_PROXY=1 npx -y hyperframes@0.10.4 render --start $1 --end $2 -o $f.tmp.mp4 > renders/parts/p$1.log 2>&1 && mv $f.tmp.mp4 $f || { echo "FAIL $1"; exit 1; }
  echo "done $1"
done
echo ALLDONE
