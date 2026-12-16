const { chromium } = require('playwright');
(async () => { const b = await chromium.launch();
  for (const [m, w, h] of [["pb", 1080, 1080], ["banner", 2560, 1440]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', e => console.log('ERR', e.message));
    await p.goto(`http://localhost:8811/index.html?m=${m}&w=${w}&h=${h}`); await p.waitForFunction(() => window.READY || window.ERR, null, { timeout: 30000 });
    const err = await p.evaluate(() => window.ERR); if (err) console.log(err);
    await p.locator('#film-canvas').screenshot({ path: `${__dirname}/${m}.png` }); }
  await b.close(); })();
