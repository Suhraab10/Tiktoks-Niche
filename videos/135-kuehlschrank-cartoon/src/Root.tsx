import React from "react";
import { Composition } from "remotion";
import { Film, TOTAL } from "./Film";
export const Root: React.FC = () => <Composition id="Kuehlschrank" component={Film} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />;
