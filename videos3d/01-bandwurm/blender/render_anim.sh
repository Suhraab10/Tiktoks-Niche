#!/bin/bash
# Alle Einstellungen als Kamerafahrten rendern (shots/<shot>.mp4). Dauer/Bewegung aus plan.json + words.json.
# Aufruf: bash render_anim.sh [breite höhe samples]   (vorhandene mp4 werden übersprungen)
V=/home/user/Tiktoks-Niche/videos3d/01-bandwurm; B=$V/blender; P=/root/blender-venv/bin/python; R="${1:-720} ${2:-1280} ${3:-8}"
export ANIM=$(cd $V && python3 ../anim_durations.py)
cd /tmp
todo() { for s in "$@"; do [ -f $V/shots/$s.mp4 ] || { echo -n "$s,"; }; done | sed 's/,$//'; }
r() { echo "== $(date +%H:%M) $*"; "$@" 2>&1 | grep --line-buffered "anim s\|render s\|Error:\|Traceback\|Fra:.*Rendering 1 /" | grep -v "EGL\|velocity"; }
for v in "essen_room ROOM=1 CAM=weit LIFT=1" "essen ROOM=1 CAM=nah LIFT=1" "alltag NOFORK=1" "bauch NOFORK=1 POSE=bauch CURL=15 THUMB=20" "alt NOFORK=1 POSE=locker AGE=0.95"; do
  set -- $v; n=$1; shift; [ -f $V/shots/$n.mp4 ] && continue
  r env OUT=$n "$@" $P $B/essen.py $R
done
t=$(todo teller larve nadel magen weide wc wiese mass pfanne); [ -n "$t" ] && r $P $B/extra.py $t $R
t=$(todo x_speise x_woche x_monat x_hook x_glied x_jahre); [ -n "$t" ] && r $P $B/xray.py $R $t
[ -f $V/shots/blase.mp4 ] || L=0.25 VY="-0.5,1.5" r $P $B/darm.py blase $R
[ -f $V/shots/woche.mp4 ] || L=0.8 VY="-0.5,2.5" r $P $B/darm.py woche $R
[ -f $V/shots/m_nahrung.mp4 ] || L=6 VY="-0.5,4.5" TAG=m_ r $P $B/darm.py nahrung $R
t=$(todo kopf glieder eier abloesen); [ -n "$t" ] && L=20 VY="-0.5,4.5;8,9.5;19.5,21.5" r $P $B/darm.py $t $R
echo ANIM_FERTIG
