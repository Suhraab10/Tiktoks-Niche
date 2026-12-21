// node capture.js CFG.json OUTDIR [t1 t2 …] → Frames (30 fps über CFG.dur, oder nur die angegebenen Zeiten) als PNG
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const [cfgF, out, ...ts] = process.argv.slice(2); const cfg = JSON.parse(fs.readFileSync(cfgF)); fs.mkdirSync(out, { recursive: true });
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => { console.log('ERR', e.message); process.exit(1); });
  await p.addInitScript((c) => { window.CFG = c; }, cfg);
  await p.goto('file://' + path.join(__dirname, 'intro.html')); await p.evaluate(() => window.READY);
  const times = ts.length ? ts.map(Number) : Array.from({ length: Math.round(cfg.dur * 30) }, (_, i) => i / 30);
  for (let i = 0; i < times.length; i++) { await p.evaluate((t) => window.seek(t), times[i]);
    await p.screenshot({ path: `${out}/f_${String(i).padStart(4, '0')}.png` }); }
  await b.close(); })();
