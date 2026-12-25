import { registerRoot, Composition } from "remotion";
import React from "react";
import { Profil } from "./Profil";
const Root: React.FC = () => React.createElement(Composition, { id: "Film", component: Profil, durationInFrames: 4, fps: 30, width: 1080, height: 1080 });
registerRoot(Root);
