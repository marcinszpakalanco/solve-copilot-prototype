// Typography check (Marcin, Nov 12, 2026; rules in src/typography.js, after Typograf): every text on every screen
// uses curly quotes and apostrophes, one ellipsis character, and non-breaking spaces between a number and its unit,
// in "n = 116" and inside dates. Code blocks, fields and the paragraph still streaming (typeset once complete) are
// left out. Dashes are not checked: they stay as written.
const { chromium } = require('playwright');
const fs = require('fs');
const file = 'file://' + require('path').resolve('artifact/out/solve-copilot.html');
const app = fs.readFileSync('src/App.jsx', 'utf8');
const screens = [...app.slice(app.indexOf('const SCREENS = {'), app.indexOf('};', app.indexOf('const SCREENS = {'))).matchAll(/^\s+'?([a-z-]+)'?: \{/gm)].map((m) => m[1]);
const UNITS = ['mmol/L', 'µmol/L', 'nmol/L', 'pmol/L', 'g/L', 'mg/L', 'mmHg', 'mL/min', 'kg', 'mg', 'mL', 'ms', 's', 'min', 'h', 'KB', 'MB', 'GB'];
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
const CHECKS = [
  ['straight quote', /["']/],
  ['three dots', /\.\.\./],
  ['number and unit', new RegExp(`\\d (${UNITS.map(esc).join('|')})(?![\\p{L}\\d])`, 'u')],
  ['n = x', /\bn = \d/],
  ['date', /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{1,2}(, \d{4})?\b/],
  ['space before %', /\d %/],
];
(async () => { const b = await chromium.launch(); const found = []; 
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.route('**fonts.g*/**', (r) => r.abort());
    for (const s of screens) {
      await p.goto(`${file}?screen=${s}&bar=0`); await p.waitForTimeout(500);
      const texts = await p.evaluate(() => {
        const out = []; const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        while (tw.nextNode()) { const n = tw.currentNode; if (!n.nodeValue.trim() || n.parentElement.closest('pre, code, textarea, input, svg, style, script, .srn-code, .srn-response[aria-busy] .srn-response-text')) continue; out.push(n.nodeValue); }
        // the words of a streamed answer sit in separate spans: check each paragraph as a whole too
        document.querySelectorAll('.srn-response:not([aria-busy]) .srn-response-text').forEach((e) => out.push(e.textContent));
        return out;
      });
      for (const t of texts) for (const [name, re] of CHECKS) { const m = t.match(re); if (m) found.push(`${s} @${w}: ${name}: …${t.slice(Math.max(0, m.index - 20), m.index + 25)}…`); }
    }
    await p.close();
  }
  const uniq = [...new Set(found)];
  console.log(uniq.length ? uniq.join('\n') : `typography ok on ${screens.length} screens`); await b.close(); if (uniq.length) process.exit(1);
})();
