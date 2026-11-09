const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch(); const res = {};
  for (const [name, vp, scheme] of [['desktop', { width: 1440, height: 900 }, 'dark'], ['phone', { width: 390, height: 844 }, 'light']]) {
    const p = await (await b.newContext({ viewport: vp, colorScheme: scheme, deviceScaleFactor: 2 })).newPage();
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.route('**fonts.g*/**', r => r.abort());
    await p.setContent('<!doctype html><meta name=viewport content="width=device-width, initial-scale=1">' + fs.readFileSync('artifact/out/solve-copilot.html', 'utf8'));
    await p.evaluate(() => { window.__SOLVE_THINK_MS = 2500; });
    await p.locator('textarea').fill('Does fasting lower blood pressure?'); await p.keyboard.press('Enter');
    // label position: sample "Reading" and "Checked"
    await p.waitForFunction(() => document.querySelector('.srn-activity-label')?.innerText.includes('Reading'));
    const yReading = await p.locator('.srn-activity-label > span').last().evaluate(e => e.getBoundingClientRect().top);
    await p.waitForTimeout(11000); // streaming well under way, the answer overflows
    const r = res[name] = { errs };
    r.followsWhileAtBottom = await p.locator('.srn-thread').evaluate(t => Math.round(t.scrollHeight - t.scrollTop - t.clientHeight));
    const tb = await p.locator('.srn-thread').boundingBox(); await p.mouse.move(tb.x + tb.width / 2, tb.y + 200); await p.mouse.wheel(0, -2000); await p.waitForTimeout(600);
    r.stayedUpWhileStreaming = await p.locator('.srn-thread').evaluate(t => t.scrollTop);
    r.buttonShown = await p.locator('.srn-scroll-latest button').count();
    r.buttonHasLoader = await p.locator('.srn-scroll-latest .srn-loader-dots').count();
    r.buttonLabel = await p.locator('.srn-scroll-latest button').getAttribute('aria-label');
    r.buttonSize = await p.locator('.srn-scroll-latest button').evaluate(e => [e.offsetWidth, e.offsetHeight]);
    await p.screenshot({ path: `artifact/out/sc-${name}-working.png` });
    await p.waitForSelector('.srn-toolbar-message', { timeout: 60000 });
    await p.waitForTimeout(200);
    const lab = p.locator('.srn-activity-label > span').last();
    r.labelDone = await lab.innerText();
    r.arrowWhenDone = await p.locator('.srn-scroll-latest [data-motion-part], .srn-scroll-latest svg').count() > 0 && await p.locator('.srn-scroll-latest .srn-loader-dots').count() === 0;
    await p.screenshot({ path: `artifact/out/sc-${name}-done.png` });
    await p.locator('.srn-scroll-latest button').click(); await p.waitForTimeout(1200);
    r.backAtBottom = await p.locator('.srn-thread').evaluate(t => Math.round(t.scrollHeight - t.scrollTop - t.clientHeight));
    r.buttonGone = await p.locator('.srn-scroll-latest').count() === 0;
    // label height check after scroll back: compare Checked vs Reading in viewport-independent terms
    r.labelOffsetFromTrigger = await p.evaluate(() => { const t = document.querySelector('.srn-activity-trigger').getBoundingClientRect().top; return Math.round((document.querySelector('.srn-activity-label > span:last-child').getBoundingClientRect().top - t) * 10) / 10; });
    r.readingOffsetFromTrigger = null;
  }
  console.log(JSON.stringify(res, null, 1)); await b.close(); })();
