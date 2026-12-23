# bash _cartoon/new.sh <videoordner>: legt das Remotion-Gerüst an (src/index.ts, Root.tsx, public-Links)
set -e; cd "$(dirname "$0")/../$1"; mkdir -p src
[ -e public ] || ln -s ../_cartoon/public public
cat > src/index.ts <<'X'
import { registerRoot } from "remotion";
import React from "react";
import { Composition } from "remotion";
import { Film, TOTAL } from "./Film";
const Root: React.FC = () => React.createElement(Composition, { id: "Film", component: Film, durationInFrames: TOTAL, fps: 30, width: 1080, height: 1920 });
registerRoot(Root);
X
