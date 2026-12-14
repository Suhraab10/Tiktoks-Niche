#!/bin/sh
# Rendert in Teilen (übersteht Container-Neustarts), fertige Teile werden übersprungen
cd "$(dirname "$0")/.." && mkdir -p renders/parts
for c in "0 11" "11 22" "22 32" "32 42" "42 52" "52 60.65"; do set -- $c; f=renders/parts/p$1.mp4
  [ -s $f ] && continue
  NODE_USE_ENV_PROXY=1 npx -y hyperframes@0.10.4 render --start $1 --end $2 -o $f.tmp.mp4 > renders/parts/p$1.log 2>&1 && mv $f.tmp.mp4 $f || { echo "FAIL $1"; exit 1; }
  echo "done $1"
done
echo ALLDONE
