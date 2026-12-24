import { registerRoot } from "remotion";
import React from "react";
import { Composition } from "remotion";
import { Film, TOTAL } from "./Film";
const Root: React.FC = () => React.createElement(Composition, { id: "Film", component: Film, durationInFrames: TOTAL, fps: 30, width: 1080, height: 1920 });
registerRoot(Root);
