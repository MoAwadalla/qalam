// Records docs/demo.mp4 frame by frame on a virtual clock, so the video is smooth and identical every run.
//   CHROME_PATH=/path/to/chrome node tools/record-demo.js
// Needs ffmpeg on PATH. Set QALAM_FONT_DIR to run offline (see tests/helpers.js).
const { chromium } = require('@playwright/test');
const { prepare } = require('../tests/helpers');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const FRAMES = path.join(ROOT, 'frames');
const FPS = 30, ZOOM = 0.68;

const CLOCK = () => {
  let now = 0, id = 0;
  const raf = new Map(), timers = [];
  performance.now = () => now;
  window.__qalamClock = () => now;
  window.requestAnimationFrame = cb => { raf.set(++id, cb); return id; };
  window.cancelAnimationFrame = i => raf.delete(i);
  window.setTimeout = (fn, ms = 0, ...args) => { timers.push({ at: now + Math.max(0, ms), fn, args, id: ++id }); return id; };
  window.clearTimeout = i => { const k = timers.findIndex(t => t.id === i); if (k >= 0) timers.splice(k, 1); };
  window.__advance = ms => {
    const end = now + ms;
    for (;;) {
      timers.sort((a, b) => a.at - b.at);
      const t = timers[0]; if (!t || t.at > end) break;
      timers.shift(); now = t.at;
      try { t.fn(...t.args); } catch (e) { console.error(e); }
    }
    now = end;
    const list = [...raf.values()]; raf.clear();
    for (const cb of list) { try { cb(now); } catch (e) { console.error(e); } }
  };
  document.addEventListener('DOMContentLoaded', () => {
    const s = document.createElement('style');
    s.textContent = '*{transition:none!important} #democursor{position:fixed;left:0;top:0;width:26px;height:26px;z-index:99999;pointer-events:none}';
    document.head.appendChild(s);
    const c = document.createElement('div'); c.id = 'democursor';
    c.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26"><path d="M4 2 L4 19 L8.4 15 L11.4 21.6 L14 20.4 L11 13.9 L17 13.9 Z" fill="#111" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg>';
    document.body.appendChild(c);
  });
};

(async () => {
  fs.rmSync(FRAMES, { recursive: true, force: true }); fs.mkdirSync(FRAMES);
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5 });
  await prepare(page);
  await page.addInitScript(CLOCK);
  await page.addInitScript(z => { document.addEventListener('DOMContentLoaded', () => { document.documentElement.style.zoom = z; }); }, String(ZOOM));
  await page.goto('file://' + path.join(ROOT, 'index.html'));
  await page.waitForTimeout(3000);
  for (let i = 0; i < 120; i++) await page.evaluate(() => window.__advance(50)); // settle fonts, first write-on, template warm-up
  await page.waitForTimeout(500);
  for (let i = 0; i < 40; i++) await page.evaluate(() => window.__advance(50));

  let vt = 0, nextFrame = 0, n = 0, cx = 1180, cy = 640;
  const shot = async () => { await page.screenshot({ path: path.join(FRAMES, `f${String(n++).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 92 }); };
  const advance = async ms => {
    const target = vt + ms;
    while (nextFrame <= target) { await page.evaluate(d => window.__advance(d), nextFrame - vt); vt = nextFrame; await shot(); nextFrame += 1000 / FPS; }
    if (target > vt) { await page.evaluate(d => window.__advance(d), target - vt); vt = target; }
  };
  const cursor = async (x, y) => { cx = x; cy = y; await page.evaluate(([x, y, z]) => { const c = document.getElementById('democursor'); c.style.left = (x / z - 3) + 'px'; c.style.top = (y / z - 2) + 'px'; }, [x, y, ZOOM]); };
  const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const moveTo = async (x, y, ms = 500) => {
    const x0 = cx, y0 = cy, steps = Math.max(1, Math.round(ms / 16));
    for (let i = 1; i <= steps; i++) { const e = ease(i / steps); const px = x0 + (x - x0) * e, py = y0 + (y - y0) * e; await page.mouse.move(px, py); await cursor(px, py); await advance(ms / steps); }
  };
  const box = async sel => page.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, l: r.left, r: r.right, w: r.width, t: r.top }; }, sel);
  const click = async (sel, ms = 450) => { const b = await box(sel); await moveTo(b.x, b.y, ms); await page.mouse.down(); await advance(70); await page.mouse.up(); await advance(90); };
  const slide = async (key, to, ms = 700) => {
    const b = await box('#s-' + key);
    const [mn, mx, v] = await page.evaluate(k => { const e = document.querySelector('#s-' + k); return [+e.min, +e.max, +e.value]; }, key);
    const fx = v => b.l + 6 + (b.w - 12) * (v - mn) / (mx - mn);
    await moveTo(fx(v), b.y, 420);
    await page.mouse.down(); await advance(60);
    const steps = Math.round(ms / 16);
    for (let i = 1; i <= steps; i++) { const x = fx(v + (to - v) * ease(i / steps)); await page.mouse.move(x, b.y); await cursor(x, b.y); await advance(ms / steps); }
    await page.mouse.up(); await advance(60);
  };
  const scrollTo = async (y, ms = 600) => {
    const y0 = await page.evaluate(() => window.scrollY), steps = Math.round(ms / 16);
    for (let i = 1; i <= steps; i++) { await page.evaluate(v => window.scrollTo(0, v), y0 + (y - y0) * ease(i / steps)); await advance(ms / steps); }
  };
  // a human-looking hand: the engine's pen path of a plain monoline font, with wobble and speed changes
  const handPaths = async word => page.evaluate(([w]) => {
    const E = window.QalamEngine, f = { family: 'IBM Plex Sans Arabic', weight: 400 };
    const W = 700, H = 380;
    const plan = E.plan(w, f, { x: 60, y: 60, w: W - 120, h: H - 120 }, { lineGap: 0.3, maxLines: 1, align: 'center' });
    const sc = E.build({ text: w, font: f, W, H, plan, tashkil: false });
    const r = document.querySelector('#sheet').getBoundingClientRect(), k = r.width / 760;
    return sc.units.map(u => {
      const pts = [];
      u.order.forEach(o => { for (let j = 0; j < o.pts.length; j += 3) { const p = o.pts[j]; const x = p % W, y = (p / W) | 0; pts.push([r.left + (40 + x + 5 * Math.sin(j * 0.045 + u.cx)) * k, r.top + (190 + y + 0.05 * (x - 350) + 4 * Math.cos(j * 0.035)) * k]); } });
      return pts;
    });
  }, [word]);
  const write = async word => {
    const strokes = await handPaths(word);
    for (const s of strokes) {
      await moveTo(s[0][0], s[0][1], 380);
      await page.mouse.down();
      for (let i = 1; i < s.length; i++) {
        const d = Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]);
        const turn = i > 1 && i < s.length - 1 ? Math.abs(Math.atan2(s[i + 1][1] - s[i][1], s[i + 1][0] - s[i][0]) - Math.atan2(s[i][1] - s[i - 1][1], s[i][0] - s[i - 1][0])) : 0;
        const speed = 0.62 / (1 + 1.6 * Math.min(1.5, turn)); // px per ms, slower in curves
        await page.mouse.move(s[i][0], s[i][1]); await cursor(s[i][0], s[i][1]);
        await advance(Math.max(4, d / speed));
      }
      await page.mouse.up(); await advance(230);
    }
  };

  // ── storyboard ──
  const tend = () => page.evaluate(() => (window.__qalam.view ? window.__qalam.view.scene.Tend : 0));
  const writeOn = async extra => { await advance(160); await advance(await tend() + extra); };
  await page.evaluate(() => { document.querySelector('#clear').click(); });
  await cursor(cx, cy); await advance(800);
  await write('سلام');                                   // write by hand…
  await moveTo(1110, 600, 800); await advance(2000);      // …recognized, fixed into calligraphy
  await slide('wetness', 0.06, 800); await advance(800);  // a dry qalam
  await slide('weight', 0.8, 600); await advance(600);
  await slide('wetness', 0.42, 400); await slide('weight', 0.55, 380);
  await slide('speed', 0.72, 380);
  await click('#scripts [data-v=ruqaa]'); await writeOn(500);
  await click('#scripts [data-v=nastaliq]'); await writeOn(600);
  await click('#scripts [data-v=naskh]'); await advance(250);
  await click('#tOrder', 450);
  await scrollTo(330, 600);
  await click('#chips [data-w="بسم الله الرحمن الرحيم"]', 550);
  await advance(100);
  const t0 = vt;
  await scrollTo(0, 550);
  await advance(Math.max(0, (await tend()) - (vt - t0) + 900));   // write-on with stroke order
  await click('#tOrder', 450);
  await slide('speed', 1, 380);
  await click('[data-k=surface] [data-v=levha]', 420);
  await click('[data-k=layout] [data-v=circle]', 420);
  await moveTo(1240, 690, 600);
  await writeOn(1800);                                    // the roundel writes itself
  await browser.close();

  const out = path.join(ROOT, 'docs', 'demo.mp4');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(FRAMES, 'f%05d.jpg'), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out]);
  console.log('frames:', n, '→', out);
})();
