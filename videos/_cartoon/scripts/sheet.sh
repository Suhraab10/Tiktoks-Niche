# bash ../_cartoon/scripts/sheet.sh <out_dir> [frames...]  (im Videoordner): Stills (Satzmitten) + Kontaktbogen
set -e; C=$(cd "$(dirname "$0")" && pwd); O=$1; shift; mkdir -p $O; rm -f $O/f*.png
FR="$*"; [ -n "$FR" ] || FR=$(python3 -c "
import json;W=json.load(open('assets/voice/words.json'));n=max(w['seg'] for w in W)+1
S=[min(w['s'] for w in W if w['seg']==k) for k in range(n)]+[W[-1]['e']+0.6]
print(' '.join(str(int((S[k]+S[k+1])/2*30)) for k in range(n)))")
node $C/still.mjs $O/f%d.png $FR 2>&1 | grep -iv "memory\|docker" | tail -3
python3 -c "
from PIL import Image; import glob
fs=sorted(glob.glob('$O/f*.png'),key=lambda x:int(x.split('/f')[-1][:-4])); ims=[Image.open(f).resize((180,320)) for f in fs]
c=6; r=(len(ims)+c-1)//c; S=Image.new('RGB',(180*c,320*r),'black')
for i,im in enumerate(ims): S.paste(im,((i%c)*180,(i//c)*320))
S.save('$O/sheet.png')"
