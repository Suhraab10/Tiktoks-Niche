// node scripts/still.mjs out.png frame [frame...]  -> renders stills (half size) for quick checks
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const [out, ...frames] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const browserExecutable = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const chromiumOptions = { gl: "swangle" };
const composition = await selectComposition({ serveUrl, id: "Kuehlschrank", browserExecutable, chromiumOptions });
for (const fr of frames) { const t = Date.now(); await renderStill({ composition, serveUrl, output: out.replace("%d", fr), frame: +fr, scale: 0.5, browserExecutable, chromiumOptions }); console.log(fr, Date.now() - t, "ms"); }
