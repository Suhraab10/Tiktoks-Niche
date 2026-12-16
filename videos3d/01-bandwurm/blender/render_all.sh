#!/bin/bash
# Alle Shots für Video 01 rendern (1080×1920). Aufruf: bash render_all.sh
cd /tmp; B=/home/user/Tiktoks-Niche/videos3d/01-bandwurm/blender; P=/root/blender-venv/bin/python
r() { echo "== $*"; "$@" 2>&1 | grep "render s\|Error:\|Traceback" | grep -v "EGL\|velocity"; }
r $P $B/essen.py 1080 1920 32
NOFORK=1 OUT=alltag r $P $B/essen.py 1080 1920 32
r $P $B/xray.py 1080 1920 32
r $P $B/extra.py teller,larve,nadel,magen,pfanne,mass 1080 1920 32
L=0.25 VY="-0.5,1.5" r $P $B/darm.py blase 1080 1920 32
L=0.8 VY="-0.5,2.5" r $P $B/darm.py woche 1080 1920 32
L=6 VY="-0.5,4.5" TAG=m_ r $P $B/darm.py tunnel,nahrung 1080 1920 32
L=20 VY="-0.5,4.5;8,9.5;19.5,21.5" r $P $B/darm.py kopf,napf,front,tunnel,glieder,eier,eier2,abloesen,kriechen 1080 1920 32
echo FERTIG
