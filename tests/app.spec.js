const { test, expect } = require('@playwright/test');
const { prepare, handwrite, acceptWord } = require('./helpers');

let errors;
test.beforeEach(async ({ page }) => {
  errors = await prepare(page);
  await page.goto('/');
  await page.waitForFunction(() => window.__qalam && window.__qalam.view, null, { timeout: 30000 });
});
test.afterEach(() => { expect(errors).toEqual([]); });

const inkPixels = page => page.evaluate(() => {
  const c = document.querySelector('#ink'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
  let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 128) n++; return n;
});

test('writes the opening word on in ink', async ({ page }) => {
  await page.waitForTimeout(3500);
  expect(await inkPixels(page)).toBeGreaterThan(5000);
  await expect(page.locator('#meaning')).toContainText('peace');
});

test('separates letter bodies, dots and vowels, in that order', async ({ page }) => {
  const cats = await page.evaluate(() => {
    const E = window.QalamEngine, f = { family: 'Amiri', weight: 400 };
    const plan = E.plan('بَيْت', f, { x: 40, y: 40, w: 520, h: 320 }, { lineGap: 0.3, maxLines: 1, align: 'center' });
    const sc = E.build({ text: 'بَيْت', font: f, W: 600, H: 400, plan, tashkil: true });
    return sc.units.map(u => u.cat).join('');
  });
  expect(cats).toMatch(/^1+2+3+$/);
});

test('finds an Arabic word from English', async ({ page }) => {
  await page.fill('#typed', 'patience');
  await page.press('#typed', 'Enter');
  await expect.poll(() => page.evaluate(() => window.__qalam.st.text)).toBe('صبر');
});

for (const [word, font] of [['سلام', 'IBM Plex Sans Arabic'], ['بيت', 'Lateef'], ['محمد', 'Noto Naskh Arabic']]) {
  test(`hand-written ${word} (${font}) is recognized and fixed into calligraphy`, async ({ page }) => {
    await page.waitForTimeout(4000); // templates warm up in the background
    await handwrite(page, word, font);
    expect(await acceptWord(page, word)).toBe(true);
    await page.waitForTimeout(1500);
    expect(await inkPixels(page)).toBeGreaterThan(3000);
  });
}

test('flags a word written left to right', async ({ page }) => {
  await page.waitForTimeout(4000);
  await handwrite(page, 'سلام', 'IBM Plex Sans Arabic', { reverse: true });
  await expect(page.locator('#feedback')).toContainText('left to right', { timeout: 8000 });
});

test('flags dots drawn before the letter body', async ({ page }) => {
  await page.waitForTimeout(4000);
  await handwrite(page, 'بيت', 'Lateef', { dotsFirst: true });
  expect(await acceptWord(page, 'بيت')).toBe(true);
  await expect(page.locator('#feedback')).toContainText('dots come after', { timeout: 8000 });
});

test('exports a practice sheet canvas', async ({ page }) => {
  const size = await page.evaluate(() => { const c = window.__qalam.practiceSheet('سلام'); return [c.width, c.height]; });
  expect(size).toEqual([1600, 2240]);
});
