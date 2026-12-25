// Kiro-Profilbild (1080×1080, rund zuschneidbar): Kiro als Brustbild, gleiche Zeichnung wie in den Videos
import React, { useLayoutEffect, useRef } from "react";
import { useCurrentFrame } from "remotion";
import { Pen, bodyFront, KIRO } from "../../_cartoon/toon";
const VAR: [string, string][] = [["delighted", "up"], ["delighted", "hips"], ["joy", "point"], ["wink", "hips"]];
export const Profil: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null), [EXPR, ARM] = VAR[useCurrentFrame()] as any;
  useLayoutEffect(() => {
    const g = ref.current!.getContext("2d")!, W = 1080;
    const bg = g.createRadialGradient(W / 2, W * 0.42, 60, W / 2, W / 2, W * 0.72); bg.addColorStop(0, "#fff3b0"); bg.addColorStop(0.45, "#ffb347"); bg.addColorStop(1, "#ff5e62");
    g.fillStyle = bg; g.fillRect(0, 0, W, W);
    g.globalAlpha = 0.16; g.fillStyle = "#ffffff"; // Sonnenstrahlen
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; g.beginPath(); g.moveTo(W / 2, W * 0.45); g.arc(W / 2, W * 0.45, W, a, a + Math.PI / 16); g.closePath(); g.fill(); }
    g.globalAlpha = 1;
    const cv = document.createElement("canvas"); cv.width = 1800; cv.height = 3000; const c = cv.getContext("2d")!; c.setTransform(3, 0, 0, 3, 0, 0);
    bodyFront(new Pen(c), KIRO, { mode: "stand", expr: EXPR, arm: ARM, armK: 1, seed: 4, light: -0.6, blink: false } as any);
    // Brustbild: Kopf + Oberkörper füllen das Bild (Quelle in 3×: Kopfmitte bei x≈900)
    g.drawImage(cv, 900 - 650, 700, 1300, 1300, 0, 0, W, W);
  }, [EXPR, ARM]);
  return <canvas ref={ref} width={1080} height={1080} style={{ width: 1080, height: 1080 }} />;
};
