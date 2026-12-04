// quick framing check for the demo recording
const { chromium } = require('@playwright/test');
const { prepare } = require('../tests/helpers');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ['--no-sandbox'] });
  const page = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5 });
  await prepare(page);
  await page.addInitScript(z => { document.addEventListener('DOMContentLoaded', () => { document.documentElement.style.zoom = z; }); }, process.env.ZOOM || '0.7');
  await page.goto('file://' + require('path').resolve(__dirname, '../index.html'));
  await page.waitForTimeout(4500);
  await page.screenshot({ path: process.argv[2] || '/tmp/frame.png' });
  await b.close();
})();
