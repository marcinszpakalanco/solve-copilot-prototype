// Checks the micro-interactions on the phone page: each step reads the state the motion pattern depends on.
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const b = await chromium.launch();
  const res = {}; const errs = [];
  const html = '<!doctype html><meta name=viewport content="width=device-width, initial-scale=1">' + fs.readFileSync('artifact/out/solve-copilot.html', 'utf8');
  for (const [name, vp, scheme] of [['desktop', { width: 1440, height: 900 }, 'dark'], ['phone', { width: 390, height: 844 }, 'light']]) {
    const p = await (await b.newContext({ viewport: vp, colorScheme: scheme, deviceScaleFactor: 1 })).newPage();
    p.on('pageerror', e => errs.push(name + ': ' + e.message));
    await p.route('**fonts.g*/**', r => r.abort());
    await p.setContent(html); await p.waitForTimeout(150);
    await p.evaluate(() => { window.__SOLVE_THINK_MS = 2600; }); // the real prototype thinks for two loader runs (51.2 s)
    const r = res[name] = {};
    r.loadFade = await p.locator('.motion-load-fade').count();
    await p.screenshot({ path: `artifact/out/m-${name}-0-load.png` });
    await p.locator('textarea').fill('Does fasting lower blood pressure?');
    r.sendShown = await p.getByRole('button', { name: 'Send' }).count();
    await p.getByRole('button', { name: 'Send' }).click();
    await p.waitForTimeout(300);
    if (name === 'desktop') r.newRowEnters = await p.locator('.srn-sidebar-slot li.motion-enter-item').count();
    await p.waitForTimeout(200);
    r.loaderWhileWorking = await p.locator('.srn-loader-dots').count();
    const box = await p.locator('.srn-loader-dots').boundingBox();
    const f1 = await p.screenshot({ clip: box }); await p.waitForTimeout(700); const f2 = await p.screenshot({ clip: box });
    r.loaderMoves = !f1.equals(f2);
    r.stopIconOn = await p.locator('button[aria-label="Stop"] .motion-feedback-icon.is-on').count();
    await p.screenshot({ path: `artifact/out/m-${name}-1-thinking.png` });
    await p.waitForTimeout(3200);
    r.loaderWhileWriting = await p.locator('.srn-loader-dots').count();
    await p.waitForTimeout(4500);
    r.loaderGoneWhenDone = (await p.locator('.srn-loader-dots').count()) === 0;
    r.collapsedPanelHeight = await p.locator('.srn-activity-panel').first().evaluate(e => e.getBoundingClientRect().height);
    r.backToSend = await p.getByRole('button', { name: 'Send' }).count() + ':' + await p.getByRole('button', { name: 'Stop' }).count();
    await p.locator('.srn-activity-trigger').first().click(); await p.waitForTimeout(300);
    r.chevron = await p.locator('.srn-activity-chevron').first().evaluate(e => getComputedStyle(e).transform);
    await p.getByRole('button', { name: 'Good response' }).click(); await p.waitForTimeout(400);
    r.thumbFilled = await p.locator('button[aria-label="Good response"] [data-motion-part="on"]').evaluate(e => getComputedStyle(e).opacity);
    await p.screenshot({ path: `artifact/out/m-${name}-2-done.png` });
    // a second question makes the first answer an older one
    await p.locator('textarea').fill('And for people over 60?');
    await p.getByRole('button', { name: 'Send' }).click(); await p.waitForTimeout(8500);
    await p.mouse.move(5, 5);
    r.olderToolbarOpacity = await p.locator('.srn-response:not(.is-latest) .srn-toolbar-message').first().evaluate(e => getComputedStyle(e).opacity);
    await p.locator('.srn-thread').evaluate(e => { e.scrollTop = 0; e.dispatchEvent(new Event('scroll')); }); await p.waitForTimeout(200);
    r.headerAtTop = await p.locator('.srn-header').getAttribute('data-scrolled');
    await p.locator('.srn-thread').evaluate(e => { e.scrollTop = 200; e.dispatchEvent(new Event('scroll')); }); await p.waitForTimeout(200);
    r.headerScrolled = await p.locator('.srn-header').getAttribute('data-scrolled');
    await p.screenshot({ path: `artifact/out/m-${name}-3-scrolled.png` });
    if (name === 'desktop') {
      r.currentNavClass = await p.locator('.srn-nav-item.is-current').first().getAttribute('class');
      r.currentNavWeight = await p.locator('.srn-nav-item.is-current').first().evaluate(e => getComputedStyle(e).fontWeight);
    }
  }
  console.log(JSON.stringify(res, null, 1)); console.log('errors', errs);
  await b.close();
})();
