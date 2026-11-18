// The page itself never scrolls: only the thread, a page's own content and the Sidebar list (Marcin, Nov 12, 2026).
// Wheels over a long answer, dictates, types, then forces window.scrollTo: the document must stay at 0 and its height
// must equal the window. A visually hidden element left at its static place at the end of the thread broke this once.
const { chromium } = require('playwright');
const file = 'file://' + require('path').resolve('artifact/out/solve-copilot.html');
(async () => { const b = await chromium.launch(); const res = {}; let bad = 0;
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.route('**fonts.g*/**', r => r.abort());
    await p.goto(`${file}?screen=answered`); await p.waitForTimeout(1200);
    const at = async (tag) => { const r = await p.evaluate(() => ({ y: Math.max(window.scrollY, document.documentElement.scrollTop, document.body.scrollTop), tall: document.documentElement.scrollHeight - innerHeight })); res[`${w} ${tag}`] = r; if (r.y || r.tall > 0) bad = 1; };
    await p.mouse.move(w / 2, h / 2); for (let i = 0; i < 12; i++) await p.mouse.wheel(0, 600); await p.waitForTimeout(300); await at('wheel');
    await p.getByRole('button', { name: 'Dictate' }).click(); await p.waitForTimeout(600); await p.keyboard.press('End'); await at('dictate');
    await p.evaluate(() => window.scrollTo(0, 600)); await p.mouse.move(w / 2, h - 20); await p.mouse.wheel(0, 800); await p.waitForTimeout(200); await at('forced');
    await p.close();
  }
  console.log(JSON.stringify(res, null, 1)); await b.close(); if (bad) { console.error('The page scrolled'); process.exit(1); }
})();
