// Shared test helpers.
// Set QALAM_FONT_DIR to a folder of .woff2 files to run the tests offline (Google Fonts is routed to it).
const fs = require('fs');
const path = require('path');

const LOCAL = {
  'Amiri': 'amiri-arabic-400-normal.woff2',
  'Aref Ruqaa': 'aref-ruqaa-arabic-400-normal.woff2',
  'Reem Kufi': 'reem-kufi-arabic-500-normal.woff2',
  'Noto Nastaliq Urdu': 'noto-nastaliq-urdu-arabic-400-normal.woff2',
  'IBM Plex Sans Arabic': 'ibm-plex-sans-arabic-arabic-400-normal.woff2',
  'Noto Naskh Arabic': 'noto-naskh-arabic-arabic-400-normal.woff2',
  'Lateef': 'lateef-arabic-400-normal.woff2'
};

async function prepare(page) {
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  const dir = process.env.QALAM_FONT_DIR;
  if (dir) {
    const css = Object.entries(LOCAL).map(([fam, file]) =>
      `@font-face{font-family:"${fam}";font-weight:100 900;src:url(https://fonts.gstatic.com/local/${file})}`).join('\n');
    await page.route('https://fonts.googleapis.com/**', r => r.fulfill({ body: css, contentType: 'text/css' }));
    await page.route('https://fonts.gstatic.com/local/**', r => r.fulfill({ body: fs.readFileSync(path.join(dir, r.request().url().split('/local/')[1])), contentType: 'font/woff2' }));
  }
  return errors;
}

/* Hand-write a word with the mouse: pen paths come from the engine's skeleton of `font`, with wobble. */
async function handwrite(page, word, font, opts = {}) {
  const strokes = await page.evaluate(async ([w, fam, o]) => {
    const E = window.QalamEngine, f = { family: fam, weight: 400 };
    await document.fonts.load(E.fontStr(f, 64), w);
    const W = 700, H = 380;
    const plan = E.plan(w, f, { x: 60, y: 60, w: W - 120, h: H - 120 }, { lineGap: 0.3, maxLines: 1, align: 'center' });
    const sc = E.build({ text: w, font: f, W, H, plan, tashkil: false });
    const r = document.querySelector('#sheet').getBoundingClientRect();
    const k = r.width / 760;
    return sc.units.map(u => {
      const pts = [];
      u.order.forEach(od => {
        for (let j = 0; j < od.pts.length; j += 4) {
          const p = od.pts[j]; let x = p % W, y = (p / W) | 0;
          x = r.left + (30 + x + 6 * Math.sin(j * 0.05 + u.cx)) * k;
          y = r.top + (180 + y + 0.06 * (x / k - 400) + 5 * Math.cos(j * 0.04)) * k;
          pts.push([x, y]);
        }
      });
      return o.reverse ? pts.reverse() : pts;
    });
  }, [word, font, opts]);
  const order = opts.dotsFirst ? strokes.slice().sort((a, b) => (a.length < 6 ? 0 : 1) - (b.length < 6 ? 0 : 1)) : strokes;
  for (const s of order) {
    if (!s.length) continue;
    await page.mouse.move(s[0][0], s[0][1]); await page.mouse.down();
    for (const q of s.slice(1)) await page.mouse.move(q[0], q[1]);
    if (s.length === 1) await page.mouse.move(s[0][0] + 1, s[0][1] + 1);
    await page.mouse.up();
  }
}

/* Wait until the hand-written word is fixed; if Qalam asks "is it …", pick the word. */
async function acceptWord(page, word, timeout = 9000) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) {
    if (await page.evaluate(() => window.__qalam.st.text) === word) return true;
    const chip = page.locator('#feedback .choice', { hasText: word });
    if (await chip.count()) { await chip.first().click(); }
    await page.waitForTimeout(250);
  }
  return false;
}

module.exports = { prepare, handwrite, acceptWord };
