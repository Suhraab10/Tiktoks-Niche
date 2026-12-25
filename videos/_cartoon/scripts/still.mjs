// im Videoordner: node ../_cartoon/scripts/still.mjs out_%d.png frame...  (halbe Größe, zum Prüfen)
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const [out, ...frames] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const browserExecutable = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell", chromiumOptions = { gl: "swangle" };
const composition = await selectComposition({ serveUrl, id: "Film", browserExecutable, chromiumOptions });
for (const fr of frames) await renderStill({ composition, serveUrl, output: out.replace("%d", fr), frame: Math.min(+fr, composition.durationInFrames - 1), scale: +(process.env.SCALE || 0.5), browserExecutable, chromiumOptions });
console.log("stills", frames.length);
