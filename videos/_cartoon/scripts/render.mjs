// im Videoordner: node ../_cartoon/scripts/render.mjs out.mp4  (1080x1920, 30 fps, ohne Ton; RANGE=a-b für Teile)
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import path from "node:path";
const out = process.argv[2];
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const browserExecutable = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell", chromiumOptions = { gl: "swangle" };
const composition = await selectComposition({ serveUrl, id: "Film", browserExecutable, chromiumOptions });
let last = 0;
await renderMedia({ composition, serveUrl, codec: "h264", crf: 18, outputLocation: out, browserExecutable, chromiumOptions, concurrency: Number(process.env.CONC || 3), muted: true,
  ...(process.env.RANGE ? { frameRange: process.env.RANGE.split("-").map(Number) } : {}),
  onProgress: ({ progress }) => { const p = Math.floor(progress * 100); if (p >= last + 10) { last = p; console.log("render", p, "%"); } } });
console.log("fertig", out);
