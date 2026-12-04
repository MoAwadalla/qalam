// Recognition benchmark: synthetic handwriting from fonts the recognizer never sees as templates,
// with random slant, stretch, rotation, jitter and dropped dots. Run with `npm run bench`.
const { test, expect } = require('@playwright/test');
const { prepare } = require('./helpers');

const BENCH = async ({ font, seed, every, jit, dropDots }) => {
  const E = window.QalamEngine, R = window.QalamRecognizer;
  const fam = n => ({ family: n, weight: 400 });
  await document.fonts.load(E.fontStr(fam(font), 64), 'سلام ٮڡٯں');
  while (R.warmed < 1) await new Promise(r => setTimeout(r, 200));
  const vocab = R.vocab.filter((_, i) => i % every === 0);
  const rng = E.rng(seed), f = fam(font);
  const key = s => E.stripMarks(s).replace(/[أإآ]/g, 'ا');
  let top1 = 0, top3 = 0;
  for (const w of vocab) {
    const W = 700, H = 360;
    const plan = E.plan(w, f, { x: 40, y: 40, w: W - 80, h: H - 80 }, { lineGap: 0.3, maxLines: 1, align: 'center' });
    const sc = E.build({ text: w, font: f, W, H, plan, tashkil: false });
    const sh = (rng() - 0.5) * 0.3, sx = 1 + (rng() - 0.5) * 0.4, rot = (rng() - 0.5) * 0.15;
    const strokes = [];
    for (const u of sc.units) {
      if (u.cat === 2 && rng() < dropDots) continue;
      const pts = []; let t = 0;
      for (const o of u.order) for (let j = 0; j < o.pts.length; j += 3) {
        const p = o.pts[j]; let x = p % W; const y = (p / W) | 0;
        x = (x + sh * (y - H / 2) - W / 2) * sx;
        pts.push({ x: x * Math.cos(rot) - (y - H / 2) * Math.sin(rot) + jit * (E.noise(j * 0.07 + u.cx, 3) - 0.5) * 20,
                   y: x * Math.sin(rot) + (y - H / 2) * Math.cos(rot) + jit * (E.noise(5, j * 0.07 + u.cy) - 0.5) * 20, t: t += 8, p: 0.5 });
      }
      if (pts.length) strokes.push({ pts });
    }
    const r = R.recognize(strokes, 3).map(c => key(c.word));
    if (r[0] === key(w)) top1++;
    if (r.includes(key(w))) top3++;
  }
  return { n: vocab.length, top1: top1 / vocab.length, top3: top3 / vocab.length };
};

for (const font of ['Noto Naskh Arabic', 'Lateef']) {
  test(`recognition on held-out font ${font}`, async ({ page }) => {
    await prepare(page);
    await page.goto('/');
    await page.waitForFunction(() => window.QalamRecognizer && window.QalamRecognizer.vocab.length > 0, null, { timeout: 30000 });
    const res = await page.evaluate(BENCH, { font, seed: 11, every: 2, jit: 1.3, dropDots: 0.2 });
    console.log(font, JSON.stringify(res));
    expect(res.top1).toBeGreaterThan(0.75);
    expect(res.top3).toBeGreaterThan(0.88);
  });
}
