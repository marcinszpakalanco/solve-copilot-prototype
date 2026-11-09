// Clicks through the new states (Figma 2.3 to 2.11) on the phone page, at 1440 and 390.
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch(); const res = {}; let bad = 0;
  const html = '<!doctype html><meta name=viewport content="width=device-width, initial-scale=1">' + fs.readFileSync('artifact/out/solve-copilot.html', 'utf8');
  for (const [name, vp, scheme] of [['desktop', { width: 1440, height: 900 }, 'dark'], ['phone', { width: 390, height: 844 }, 'light']]) {
    const p = await (await b.newContext({ viewport: vp, colorScheme: scheme, deviceScaleFactor: 1 })).newPage();
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.route('**fonts.g*/**', r => r.abort());
    const fresh = async () => { await p.setContent(html); await p.evaluate(() => { window.__SOLVE_THINK_MS = 800; }); };
    const r = res[name] = {};
    const sendText = async (t) => { await p.locator('textarea').fill(t); await p.keyboard.press('Enter'); };
    // voice
    await fresh(); await p.getByRole('button', { name: 'Dictate' }).click(); await p.waitForTimeout(1300);
    r.recordingRow = await p.locator('.srn-recording').count(); r.timer = await p.locator('.srn-recording-time').innerText();
    await p.screenshot({ path: `artifact/out/st-${name}-voice.png` });
    await p.getByRole('button', { name: 'Send recording' }).click(); await p.waitForTimeout(400);
    r.voiceSent = await p.locator('.srn-message').first().innerText();
    // files: Analyze a document starter attaches, send
    await fresh(); await p.getByRole('button', { name: 'Analyze a document' }).click(); await p.waitForTimeout(300);
    r.tiles = await p.locator('.srn-file-tile').count(); r.promptAfterAttach = await p.locator('textarea').inputValue();
    await p.screenshot({ path: `artifact/out/st-${name}-attached.png` });
    await p.getByRole('button', { name: 'Send' }).click(); await p.waitForTimeout(600);
    r.fileMessages = await p.locator('.srn-file-message').count(); r.filesLabel = await p.locator('.srn-activity-label').last().innerText();
    await p.waitForSelector('.srn-toolbar-message', { timeout: 15000 }); r.filesDone = await p.locator('.srn-activity-label').last().innerText();
    // code
    await fresh(); await sendText('Write a script that averages my sleep diary'); await p.waitForSelector('.srn-codeblock', { timeout: 15000 });
    r.code = await p.locator('.srn-codeblock-code').innerText(); r.codeDone = await p.locator('.srn-activity-label').last().innerText();
    await p.getByRole('button', { name: 'Copy code' }).click(); await p.waitForTimeout(300); r.codeCopied = await p.getByRole('button', { name: 'Copied' }).count();
    await p.screenshot({ path: `artifact/out/st-${name}-code.png` });
    // image
    await fresh(); await sendText('Show me the blood pressure chart from Lee et al.'); await p.waitForSelector('.srn-skeleton', { timeout: 15000 });
    r.imageLoading = await p.locator('.srn-figure [role=status]').innerText(); await p.screenshot({ path: `artifact/out/st-${name}-image-loading.png` });
    await p.waitForSelector('.srn-chart', { timeout: 8000 }); r.chart = 1; await p.screenshot({ path: `artifact/out/st-${name}-image.png` });
    // sources: citation press, preview on hover (desktop)
    await fresh(); await sendText('Does intermittent fasting lower blood pressure?'); await p.waitForSelector('.srn-response-citations .srn-citation', { timeout: 30000 });
    if (name === 'desktop') { await p.locator('.srn-response-citations .srn-citation').last().hover(); await p.waitForTimeout(500); r.preview = await p.locator('.srn-source-card').count(); await p.screenshot({ path: `artifact/out/st-${name}-preview.png` }); }
    await p.locator('.srn-response-citations .srn-citation').last().click(); await p.waitForTimeout(500);
    r.sourcesPane = await p.locator('.srn-sources-pane').count(); r.sourcesSheet = await p.locator('.srn-sheet[data-motion-edge=end]').count(); r.sourceRows = await p.locator('.srn-source').count();
    await p.screenshot({ path: `artifact/out/st-${name}-sources.png` });
    await p.getByRole('button', { name: 'Close sources' }).click(); await p.waitForTimeout(500);
    // share
    await p.getByRole('button', { name: 'Share chat' }).click(); await p.waitForTimeout(400);
    r.share = await p.locator('.srn-modal').count(); r.shareWidth = await p.locator('.srn-modal').evaluate(e => Math.round(e.getBoundingClientRect().width));
    await p.screenshot({ path: `artifact/out/st-${name}-share.png` });
    await p.getByRole('button', { name: 'Copy link' }).click(); await p.waitForTimeout(500); r.copiedToast = await p.locator('.srn-toast--neutral').count();
    // fail
    await fresh(); await sendText('Why couldn’t you answer?'); await p.waitForSelector('.srn-toast--danger', { timeout: 10000 });
    r.failToastTop = await p.locator('.srn-toast--danger').evaluate(e => Math.round(e.getBoundingClientRect().top)); r.responsesAfterFail = await p.locator('.srn-response').count();
    await p.screenshot({ path: `artifact/out/st-${name}-fail.png` });
    await p.getByRole('button', { name: 'Try again' }).click(); await p.waitForTimeout(300); r.retried = await p.locator('.srn-response').count();
    r.errs = errs; if (errs.length) bad = 1;
  }
  console.log(JSON.stringify(res, null, 1)); await b.close(); process.exitCode = bad; })();
