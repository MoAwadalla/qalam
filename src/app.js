(function () {
'use strict';
const E = window.QalamEngine;
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ───────── data ───────── */
const SCRIPTS = {
  naskh: { family: 'Amiri', weight: 400, ar: 'نسخ', la: 'naskh', nib: 70, lineGap: 0.3 },
  ruqaa: { family: 'Aref Ruqaa', weight: 400, ar: 'رقعة', la: 'ruqʿa', nib: 62, lineGap: 0.28 },
  kufi: { family: 'Reem Kufi', weight: 500, ar: 'كوفي', la: 'kūfī', nib: 45, lineGap: 0.36 },
  nastaliq: { family: 'Noto Nastaliq Urdu', weight: 400, ar: 'نستعليق', la: 'nastaʿlīq', nib: 60, lineGap: 0.04 }
};
const DICT = [
  ['سَلَام', 'salām', 'peace'],
  ['بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', 'bismi llāhi r-raḥmāni r-raḥīm', 'in the name of God, the Most Gracious, the Most Merciful'],
  ['نُور', 'nūr', 'light'],
  ['حُبّ', 'ḥubb', 'love'],
  ['عِشْق', 'ʿishq', 'passionate love'],
  ['صَبْر', 'ṣabr', 'patience'],
  ['أَمَل', 'amal', 'hope'],
  ['جَمَال', 'jamāl', 'beauty'],
  ['الْخَطّ', 'al-khaṭṭ', 'calligraphy; the line'],
  ['خَطّ', 'khaṭṭ', 'line; handwriting'],
  ['قَلَم', 'qalam', 'pen, the reed pen'],
  ['حِبْر', 'ḥibr', 'ink'],
  ['كِتَاب', 'kitāb', 'book'],
  ['عِلْم', 'ʿilm', 'knowledge'],
  ['سَمَاء', 'samāʾ', 'sky'],
  ['بَحْر', 'baḥr', 'sea'],
  ['قَمَر', 'qamar', 'moon'],
  ['شَمْس', 'shams', 'sun'],
  ['وَرْد', 'ward', 'roses'],
  ['حُرِّيَّة', 'ḥurriyya', 'freedom'],
  ['رَحْمَة', 'raḥma', 'mercy'],
  ['شُكْرًا', 'shukran', 'thank you'],
  ['مَرْحَبًا', 'marḥaban', 'hello, welcome'],
  ['أَهْلًا وَسَهْلًا', 'ahlan wa-sahlan', 'welcome'],
  ['صَدِيق', 'ṣadīq', 'friend'],
  ['بَيْت', 'bayt', 'home, house'],
  ['وَطَن', 'waṭan', 'homeland'],
  ['فَرَح', 'faraḥ', 'joy'],
  ['حِكْمَة', 'ḥikma', 'wisdom'],
  ['سُكُون', 'sukūn', 'stillness'],
  ['قَلْب', 'qalb', 'heart'],
  ['رُوح', 'rūḥ', 'soul, spirit'],
  ['عَيْن', 'ʿayn', 'eye; spring'],
  ['زَمَن', 'zaman', 'time'],
  ['طَرِيق', 'ṭarīq', 'path, road'],
  ['اقْرَأْ', 'iqraʾ', 'read!'],
  ['الْحَمْدُ لِلَّهِ', 'al-ḥamdu lillāh', 'praise be to God'],
  ['إِنْ شَاءَ اللَّهُ', 'in shāʾa llāh', 'if God wills'],
  ['مَا شَاءَ اللَّهُ', 'mā shāʾa llāh', 'what God has willed'],
  ['يَا رَبّ', 'yā rabb', 'O Lord'],
  ['الصَّبْرُ مِفْتَاحُ الْفَرَجِ', 'aṣ-ṣabru miftāḥu l-faraj', 'patience is the key to relief (proverb)'],
  ['خَيْرُ الْكَلَامِ مَا قَلَّ وَدَلَّ', 'khayru l-kalāmi mā qalla wa-dall', 'the best speech is brief and to the point (proverb)'],
  ['وَالْقَلَمِ وَمَا يَسْطُرُونَ', 'wa-l-qalami wa-mā yasṭurūn', 'by the pen, and what they inscribe (Qurʾān 68:1)'],
  ['زندگی', 'zendegī', 'life (Persian)'],
  ['خوش آمدید', 'khosh āmadīd', 'welcome (Persian)']
];
const PRESETS = ['سلام', 'بسم الله الرحمن الرحيم', 'نور', 'الخط', 'عشق', 'صبر', 'جمال', 'الصبر مفتاح الفرج'];
const NAMES = { 'ا': 'alif', 'أ': 'alif + hamza', 'إ': 'alif + hamza', 'آ': 'alif madda', 'ٱ': 'alif waṣla', 'ء': 'hamza', 'ب': 'bāʾ', 'ت': 'tāʾ', 'ث': 'thāʾ', 'ج': 'jīm', 'ح': 'ḥāʾ', 'خ': 'khāʾ', 'د': 'dāl', 'ذ': 'dhāl', 'ر': 'rāʾ', 'ز': 'zāy', 'س': 'sīn', 'ش': 'shīn', 'ص': 'ṣād', 'ض': 'ḍād', 'ط': 'ṭāʾ', 'ظ': 'ẓāʾ', 'ع': 'ʿayn', 'غ': 'ghayn', 'ف': 'fāʾ', 'ق': 'qāf', 'ك': 'kāf', 'ل': 'lām', 'م': 'mīm', 'ن': 'nūn', 'ه': 'hāʾ', 'و': 'wāw', 'ؤ': 'wāw + hamza', 'ي': 'yāʾ', 'ى': 'alif maqṣūra', 'ئ': 'yāʾ + hamza', 'ة': 'tāʾ marbūṭa', 'پ': 'pe', 'چ': 'che', 'ژ': 'zhe', 'گ': 'gāf', 'ک': 'kāf', 'ی': 'ye', 'ـ': 'kashīda' };
const norm = s => E.stripMarks(s).replace(/[أإآٱ]/g, 'ا').replace(/ـ/g, '').replace(/\s+/g, ' ').trim();
const ALL = [...DICT, ...(window.QalamLexicon || []), ...(window.QalamLetters || []).map(([c, n]) => [c, n, 'the letter ' + n])];
const DMAP = new Map(); for (const d of ALL) if (!DMAP.has(norm(d[0]))) DMAP.set(norm(d[0]), d);
const VOCAB = [...new Set(ALL.map(d => E.stripMarks(d[0])).filter(w => w.split(' ').length <= 4))];
const lookup = t => DMAP.get(norm(t)) || null;
const plainLatin = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[ʿʾ'-]/g, '').toLowerCase();
function searchEnglish(q) {
  const k = plainLatin(q.trim());
  if (!k) return null;
  return ALL.find(d => d[2].toLowerCase().split(/[,;()\s]+/).includes(k)) || ALL.find(d => plainLatin(d[1]).replace(/\s/g, '') === k.replace(/\s/g, '')) || ALL.find(d => d[2].toLowerCase().includes(k)) || null;
}

/* ───────── state ───────── */
const st = {
  text: 'سلام', script: 'naskh', kashida: 0,
  P: { weight: 0.55, wetness: 0.42, speed: 0.38, formality: 0.88, seed: 7, nib: 70 },
  surface: 'plain', layout: 'line', mode: 'write', order: false, meaning: true, tashkil: 'off', byLayer: 'word',
  strokes: [], xCanvas: 'paper', xFmt: 'png', xSize: '2', xTab: 'image'
};
const SAVE_KEYS = ['text', 'script', 'kashida', 'P', 'surface', 'layout', 'mode', 'order', 'meaning', 'tashkil', 'byLayer'];
try { const s = JSON.parse(localStorage.getItem('qalam-v1') || 'null'); if (s) for (const k of SAVE_KEYS) if (k in s) st[k] = k === 'P' ? { ...st.P, ...s.P } : s[k]; } catch (e) { /* storage unavailable */ }
const persist = () => { try { const o = {}; for (const k of SAVE_KEYS) o[k] = st[k]; localStorage.setItem('qalam-v1', JSON.stringify(o)); } catch (e) { /* ignore */ } };

/* ───────── canvases ───────── */
const sheet = $('#sheet'), paperC = $('#paper'), inkC = $('#ink'), userC = $('#user'), guideC = $('#guides');
const pctx = paperC.getContext('2d'), ictx = inkC.getContext('2d'), uctx = userC.getContext('2d'), gctx = guideC.getContext('2d');
const mctx = E.makeCanvas(8, 8).getContext('2d');
let N = 900, view = null, inkImg = null, anim = null, committed = null, traceDone = false, userShown = true;

function measure() {
  const css = sheet.clientWidth || 600;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const cap = css < 520 ? 880 : 1100;
  N = Math.max(420, Math.min(cap, Math.round(css * dpr)));
  for (const c of [paperC, inkC, userC, guideC]) { c.width = N; c.height = N; }
  committed = E.makeCanvas(N, N);
  inkImg = ictx.createImageData(N, N);
}

const fontReady = new Map();
function ensureFont(f) {
  if (!fontReady.has(f.family)) fontReady.set(f.family, Promise.race([
    document.fonts.load(E.fontStr(f, 64), 'سلام بسم ٮڡٯں أؤئ').catch(() => null),
    new Promise(r => setTimeout(r, 7000))
  ]));
  return fontReady.get(f.family);
}

function renderText() {
  let t = st.text.trim(); if (!t) return '';
  if (st.tashkil !== 'off' && !E.hasMarks(t)) { const d = lookup(t); if (d) t = d[0]; }
  return E.kashida(t, st.kashida);
}
function contentBox(Nv) { const m = st.surface === 'levha' ? 0.17 : 0.1, r = st.surface === 'mashq' && st.layout !== 'circle' ? 0.06 : 0; return { x: Nv * m, y: Nv * m, w: Nv * (1 - 2 * m - r), h: Nv * (1 - 2 * m) }; }

/* ───────── view: build, map, shade ───────── */
function makeView(Nv, text, layout) {
  layout = layout || st.layout;
  const f = SCRIPTS[st.script];
  const box = contentBox(Nv);
  const base = { lineGap: f.lineGap, maxLines: 3 };
  let W = Nv, H = Nv, plan, polar = null, txt = text;
  if (layout === 'mirror') {
    const g = Nv * 0.004;
    plan = E.plan(txt, f, { x: Nv / 2 + g, y: box.y + box.h * 0.1, w: box.x + box.w - Nv / 2 - g, h: box.h * 0.8 }, { ...base, align: 'left', maxSize: Nv * 0.3 });
  } else if (layout === 'circle') {
    // choose size and repeats together: the biggest inscription that closes into a ring with a real hole
    const Rb = box.w / 2 * 0.98, pad = Math.round(Nv * 0.01);
    mctx.font = E.fontStr(f, 100); mctx.direction = 'rtl';
    const m = mctx.measureText(text), sp = mctx.measureText(' · ').width;
    const asc = m.actualBoundingBoxAscent || 80, desc = m.actualBoundingBoxDescent || 30;
    let n = 1, s = 100;
    for (n = 1; n <= 10; n++) {
      const per = n * (m.width + sp) / (2 * Math.PI * 100);
      s = Rb / (per + asc / 100);
      if (per * s - desc * s / 100 >= 0.36 * Rb || [...text].length > 40) break;
    }
    n = Math.min(n, 10);
    txt = n > 1 ? Array(n).fill(text).join(' · ') + ' ·' : text;
    W = Math.ceil(n * (m.width + sp) * s / 100 * 1.08) + 2 * pad;
    H = Math.ceil((asc + desc) * s / 100 * 1.12) + 2 * pad;
    plan = E.plan(txt, f, { x: pad, y: pad, w: W - 2 * pad, h: H - 2 * pad }, { ...base, maxLines: 1, align: 'center' });
    const x0 = Math.min(...plan.wordRanges.map(r => r.x0)), x1 = Math.max(...plan.wordRanges.map(r => r.x1));
    const gap = n > 1 ? sp * plan.size / 100 * 0.35 : Math.max(sp * plan.size / 100 * 1.3, Nv * 0.02), C = x1 - x0 + gap;
    polar = { R0: C / (2 * Math.PI), yb: plan.lines[0].y, cx: Nv / 2, cy: Nv / 2, xs: x1 + gap / 2, C };
  } else {
    plan = E.plan(txt, f, box, { ...base, align: 'center', maxSize: Nv * 0.34 });
  }
  const scene = E.build({ text: txt, font: f, W, H, plan, tashkil: st.tashkil !== 'off', byLayer: st.byLayer === 'layer' });
  E.time(scene, st.P.speed);
  const v = { Nv, W, H, scene, plan, polar, layout, text: txt, font: f };
  v.F = forwardMap(v);
  prepare(v);
  buildGuides(v);
  buildTargets(v);
  return v;
}
function forwardMap(v) {
  const Nv = v.Nv;
  if (v.layout === 'mirror') return (x, y) => [[x, y], [Nv - 1 - x, y]];
  if (v.layout === 'circle') {
    const { R0, yb, cx, cy, xs, C } = v.polar;
    return (x, y) => { const phi = ((xs - x) / C) * 2 * Math.PI, r = R0 + (yb - y), th = -Math.PI / 2 - phi; return [[cx + r * Math.cos(th), cy + r * Math.sin(th)]]; };
  }
  return (x, y) => [[x, y]];
}
function prepare(v) {
  const P = { ...st.P, redMarks: st.tashkil === 'red' };
  const sh = E.shade(v.scene, P);
  let o;
  if (v.layout === 'line') o = { idx: sh.cand, a: sh.a, r: sh.r, g: sh.g, b: sh.b, T: sh.T };
  else if (v.layout === 'mirror') {
    const n = sh.cand.length, Nv = v.Nv;
    o = { idx: new Int32Array(2 * n), a: new Uint8Array(2 * n), r: new Uint8Array(2 * n), g: new Uint8Array(2 * n), b: new Uint8Array(2 * n), T: new Float32Array(2 * n) };
    for (let k = 0; k < n; k++) {
      const i = sh.cand[k], x = i % Nv, y = (i / Nv) | 0;
      for (let c = 0; c < 2; c++) { const j = 2 * k + c; o.idx[j] = c ? y * Nv + (Nv - 1 - x) : i; o.a[j] = sh.a[k]; o.r[j] = sh.r[k]; o.g[j] = sh.g[k]; o.b[j] = sh.b[k]; o.T[j] = sh.T[k]; }
    }
  } else o = polarSample(v, sh);
  v.act = sortByT(o, v.scene.Tend);
}
function polarMap(v) {
  const { R0, yb, cx, cy, xs: xStart, C } = v.polar, W = v.W, H = v.H, Nv = v.Nv;
  const rMax = R0 + yb + 2, rMin = Math.max(0, R0 - (H - yb) - 2);
  const out = [], xs = [], ys = [];
  const y0 = Math.max(0, Math.floor(cy - rMax)), y1 = Math.min(Nv - 1, Math.ceil(cy + rMax));
  for (let y = y0; y <= y1; y++) for (let x = Math.max(0, Math.floor(cx - rMax)); x <= Math.min(Nv - 1, Math.ceil(cx + rMax)); x++) {
    const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy);
    if (r < rMin || r > rMax) continue;
    let phi = -Math.PI / 2 - Math.atan2(dy, dx); phi = ((phi % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    out.push(y * Nv + x); xs.push(xStart - C * phi / (2 * Math.PI)); ys.push(yb - (r - R0));
  }
  return { out: Int32Array.from(out), xs: Float32Array.from(xs), ys: Float32Array.from(ys) };
}
function polarSample(v, sh) {
  const W = v.W, H = v.H;
  const srcA = new Uint8Array(W * H), srcK = new Int32Array(W * H).fill(-1);
  for (let k = 0; k < sh.cand.length; k++) { srcA[sh.cand[k]] = sh.a[k]; srcK[sh.cand[k]] = k; }
  if (!v.pmap) v.pmap = polarMap(v);
  const m = v.pmap, n = m.out.length;
  const o = { idx: new Int32Array(n), a: new Uint8Array(n), r: new Uint8Array(n), g: new Uint8Array(n), b: new Uint8Array(n), T: new Float32Array(n) };
  let c = 0;
  for (let q = 0; q < n; q++) {
    const xs = m.xs[q], ys = m.ys[q];
    const x0 = Math.floor(xs), y0 = Math.floor(ys);
    if (y0 < 0 || y0 >= H - 1) continue;
    const fx = xs - x0, fy = ys - y0;
    const xa = ((x0 % W) + W) % W, xb = (xa + 1) % W;
    const i00 = y0 * W + xa, i10 = y0 * W + xb, i01 = i00 + W, i11 = i10 + W;
    const a = srcA[i00] * (1 - fx) * (1 - fy) + srcA[i10] * fx * (1 - fy) + srcA[i01] * (1 - fx) * fy + srcA[i11] * fx * fy;
    if (a < 1.5) continue;
    let k = srcK[fx < 0.5 ? (fy < 0.5 ? i00 : i01) : (fy < 0.5 ? i10 : i11)];
    if (k < 0) k = srcK[i00] >= 0 ? srcK[i00] : srcK[i10] >= 0 ? srcK[i10] : srcK[i01] >= 0 ? srcK[i01] : srcK[i11];
    if (k < 0) continue;
    o.idx[c] = m.out[q]; o.a[c] = a; o.r[c] = sh.r[k]; o.g[c] = sh.g[k]; o.b[c] = sh.b[k]; o.T[c] = sh.T[k]; c++;
  }
  return { idx: o.idx.subarray(0, c), a: o.a.subarray(0, c), r: o.r.subarray(0, c), g: o.g.subarray(0, c), b: o.b.subarray(0, c), T: o.T.subarray(0, c) };
}
function sortByT(o, Tend) {
  const n = o.T.length, B = 4096, cnt = new Int32Array(B + 1), key = new Int32Array(n);
  const s = B / Math.max(1, Tend * 1.0001);
  for (let k = 0; k < n; k++) { const b = Math.min(B - 1, Math.max(0, (o.T[k] * s) | 0)); key[k] = b; cnt[b + 1]++; }
  for (let b = 0; b < B; b++) cnt[b + 1] += cnt[b];
  const r = { idx: new Int32Array(n), a: new Uint8Array(n), r: new Uint8Array(n), g: new Uint8Array(n), b: new Uint8Array(n), T: new Float32Array(n) };
  for (let k = 0; k < n; k++) { const j = cnt[key[k]]++; r.idx[j] = o.idx[k]; r.a[j] = o.a[k]; r.r[j] = o.r[k]; r.g[j] = o.g[k]; r.b[j] = o.b[k]; r.T[j] = o.T[k]; }
  return r;
}

/* stroke-order guides: per pen stroke, polylines in sheet space + samples for the moving nib */
function buildGuides(v) {
  const sc = v.scene, W = v.W, S = sc.sites;
  v.ug = sc.units.map(u => {
    const paths = [], samp = { t: [], x: [], y: [] };
    let arrow = null, longest = 0;
    for (const o of u.order) {
      const lines = [];
      const pts = o.pts;
      for (let j = 0; j < pts.length; j += 2) {
        const jj = j + 2 >= pts.length ? pts.length - 1 : j;
        const p = pts[jj], M = v.F(p % W, (p / W) | 0);
        M.forEach((m, c) => { (lines[c] = lines[c] || []).push(m); });
        const sid = sc.siteId[p]; if (sid >= 0) { samp.t.push(S.T[sid]); samp.x.push(M[0][0]); samp.y.push(M[0][1]); }
        if (jj === pts.length - 1) break;
      }
      paths.push(lines);
      if (pts.length > longest && pts.length > sc.em * 0.3) {
        longest = pts.length;
        const a = pts[Math.floor(pts.length * 0.52)], b = pts[Math.min(pts.length - 1, Math.floor(pts.length * 0.52) + 6)];
        const A = v.F(a % W, (a / W) | 0)[0], B = v.F(b % W, (b / W) | 0)[0];
        arrow = { x: A[0], y: A[1], dx: B[0] - A[0], dy: B[1] - A[1] };
      }
    }
    const f0 = u.order[0].pts[0];
    return { paths, samp, start: v.F(f0 % W, (f0 / W) | 0)[0], arrow, cat: u.cat, t0: u.t0, t1: u.t0 + u.D };
  });
}

/* trace targets in sheet space */
function buildTargets(v) {
  const sc = v.scene, W = v.W;
  const X = [], Y = [], DX = [], DY = [], U = [], C = [], WD = [], CP = [];
  sc.units.forEach((u, ui) => {
    for (const o of u.order) {
      const pts = o.pts;
      for (let j = 0; j < pts.length; j += 3) {
        const p = pts[j], q = pts[Math.min(pts.length - 1, j + 4)];
        const A = v.F(p % W, (p / W) | 0), B = v.F(q % W, (q / W) | 0);
        A.forEach((a, c) => {
          let dx = B[c][0] - a[0], dy = B[c][1] - a[1]; const l = Math.hypot(dx, dy) || 1;
          X.push(a[0]); Y.push(a[1]); DX.push(dx / l); DY.push(dy / l); U.push(ui); C.push(u.cat); WD.push(u.word); CP.push(c);
        });
      }
    }
  });
  const cell = 18, gw = Math.ceil(v.Nv / cell) + 1, grid = new Map();
  X.forEach((x, k) => { const key = Math.floor(Y[k] / cell) * gw + Math.floor(x / cell); if (!grid.has(key)) grid.set(key, []); grid.get(key).push(k); });
  v.tg = { X, Y, DX, DY, U, C, WD, CP, grid, cell, gw, covered: new Uint8Array(X.length) };
}

/* ───────── painting ───────── */
function inkReset() { inkImg = ictx.createImageData(N, N); ictx.putImageData(inkImg, 0, 0); }
function paint(act, k0, k1, mode) {
  const d = inkImg.data; let x0 = N, y0 = N, x1 = -1, y1 = -1;
  const faint = mode === 'faint';
  for (let k = k0; k < k1; k++) {
    const i = act.idx[k], o = i * 4;
    if (faint) { d[o] = 128; d[o + 1] = 116; d[o + 2] = 104; d[o + 3] = act.a[k] * 0.2; }
    else { d[o] = act.r[k]; d[o + 1] = act.g[k]; d[o + 2] = act.b[k]; d[o + 3] = act.a[k]; }
    const x = i % N, y = (i / N) | 0;
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  if (x1 >= 0) ictx.putImageData(inkImg, 0, 0, x0, y0, x1 - x0 + 1, y1 - y0 + 1);
}
function showStatic() {
  inkReset();
  if (view) paint(view.act, 0, view.act.T.length, st.mode === 'trace' && !traceDone ? 'faint' : 'full');
  drawGuides(Infinity);
}

/* ───────── playback ───────── */
function play(guides, opts = {}) {
  stop();
  if (!view && !st.strokes.length) return;
  inkReset();
  const user = opts.user !== false && st.strokes.length > 0 && st.mode === 'draw';
  if (opts.demo) userC.style.opacity = '0.12';
  anim = { t0: performance.now(), k: 0, guides, user, demo: !!opts.demo, rec: opts.rec || null, sched: user ? scheduleUser() : null };
  if (user) uctx.clearRect(0, 0, N, N);
  updateTag();
  requestAnimationFrame(tick);
}
function tick(now) {
  if (!anim) return;
  const t = now - anim.t0;
  if (view) {
    const act = view.act, n = act.T.length; let e = anim.k;
    while (e < n && act.T[e] <= t) e++;
    if (e > anim.k) { paint(act, anim.k, e, 'full'); anim.k = e; }
  }
  if (anim.guides || st.order) drawGuides(t);
  const textEnd = view ? view.scene.Tend : 0;
  if (anim.user) drawUserReplay(t - textEnd - (view ? 250 : 0));
  if (anim.rec) anim.rec.frame();
  const end = textEnd + (anim.user ? anim.sched.total + 250 : 0) + (anim.demo ? 1100 : 0) + (anim.rec ? 900 : 0);
  if (t > end) { finish(); return; }
  requestAnimationFrame(tick);
}
function finish() {
  const a = anim; anim = null;
  if (!a) return;
  if (a.demo) { userC.style.opacity = userShown ? '1' : '0'; showStatic(); }
  else { if (view && a.k < view.act.T.length) paint(view.act, a.k, view.act.T.length, 'full'); drawGuides(Infinity); }
  if (a.user) drawUserAll();
  if (a.rec) a.rec.stop();
  updateTag();
}
function stop() { endMorph(); if (anim) { const a = anim; anim = null; if (a.demo) userC.style.opacity = userShown ? '1' : '0'; if (a.rec) a.rec.stop(); } }

/* ───────── the qalam: hand-drawn strokes ───────── */
function nibW() {
  if (st.mode === 'trace' && view) return Math.max(3, view.scene.hwMax * 2.05 * (0.6 + 0.75 * st.P.weight)) * (view.layout === 'circle' ? 1 : 1);
  return N * (0.011 + 0.034 * st.P.weight);
}
const toPx = (s, k) => ({ seed: s.seed, pts: s.pts.map(p => ({ x: p.u * k, y: p.v * k, t: p.t, p: p.p, a: p.a })) });
function drawStroke(ctx, s, k, upto) { return E.drawNib(ctx, toPx(s, k), st.P, nibW() * (k / N), upto); }
function commitAll(except) {
  const c = committed.getContext('2d'); c.clearRect(0, 0, N, N);
  for (const s of st.strokes) if (s !== except) drawStroke(c, s, N, Infinity);
}
function drawUserAll() { commitAll(); uctx.clearRect(0, 0, N, N); uctx.drawImage(committed, 0, 0); }
function scheduleUser() {
  let t = 0; const offs = [];
  for (const s of st.strokes) { offs.push(t); const d = Math.min(5000, s.pts[s.pts.length - 1].t - s.pts[0].t); t += d + 260; }
  return { offs, total: t };
}
function drawUserReplay(t) {
  uctx.clearRect(0, 0, N, N);
  if (t < 0) return;
  st.strokes.forEach((s, i) => { const o = anim.sched.offs[i]; if (t >= o) drawStroke(uctx, s, N, t - o); });
}
let cur = null, liveQueued = false;
function ptOf(e) {
  const r = sheet.getBoundingClientRect();
  const tilt = e.pointerType === 'pen' && typeof e.azimuthAngle === 'number' && typeof e.altitudeAngle === 'number' && e.altitudeAngle < 1.45;
  return { u: (e.clientX - r.left) / r.width, v: (e.clientY - r.top) / r.height, t: window.__qalamClock ? window.__qalamClock() : e.timeStamp, p: e.pointerType === 'pen' ? (e.pressure || 0.5) : 0.5, a: tilt ? e.azimuthAngle : undefined };
}
sheet.addEventListener('pointerdown', e => {
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  closePop();
  stop();
  if (st.mode === 'trace' && traceDone) { traceDone = false; st.strokes = []; userShown = true; userC.style.opacity = '1'; if (view) view.tg.covered.fill(0); showStatic(); setFeedback(''); }
  else if (st.mode === 'write') beginWriting();
  try { sheet.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  cur = { pts: [ptOf(e)], seed: (Math.random() * 1e6) | 0 };
  st.strokes.push(cur);
  commitAll(cur);
  live();
  e.preventDefault();
});
sheet.addEventListener('pointermove', e => {
  if (!cur) return;
  const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
  for (const ev of (evs.length ? evs : [e])) cur.pts.push(ptOf(ev));
  if (!liveQueued) { liveQueued = true; requestAnimationFrame(() => { liveQueued = false; live(); }); }
});
const endStroke = e => {
  if (!cur) return;
  if (e && e.type === 'pointerup') cur.pts.push(ptOf(e));
  const s = cur; cur = null;
  commitAll(); uctx.clearRect(0, 0, N, N); uctx.drawImage(committed, 0, 0);
  updateCount(); updateUndo();
  if (st.mode === 'trace' && view) evaluate(s);
  if (st.mode === 'write') { liveGuess(); scheduleFix(); }
};
sheet.addEventListener('pointerup', endStroke);
sheet.addEventListener('pointercancel', endStroke);
function live() { if (!cur) return; uctx.clearRect(0, 0, N, N); uctx.drawImage(committed, 0, 0); drawStroke(uctx, cur, N, Infinity); }

/* ───────── trace feedback ───────── */
const covC = E.makeCanvas(8, 8);
function evaluate(stroke, quiet) {
  const tg = view.tg, n = tg.X.length; if (!n) return;
  const w = nibW(), tol = Math.max(6, N * 0.013) + w * 0.3;
  const q = 4, cw = Math.ceil(N / q);
  if (covC.width !== cw) { covC.width = cw; covC.height = cw; }
  const cc = covC.getContext('2d', { willReadFrequently: true });
  const strokes = stroke ? [stroke] : st.strokes;
  if (!stroke) { cc.clearRect(0, 0, cw, cw); tg.covered.fill(0); }
  cc.lineCap = 'round'; cc.lineJoin = 'round'; cc.strokeStyle = '#000'; cc.lineWidth = (w * 0.8 + 2 * tol) / q;
  for (const s of strokes) { cc.beginPath(); s.pts.forEach((p, i) => { const x = p.u * N / q, y = p.v * N / q; i ? cc.lineTo(x, y) : cc.moveTo(x, y); }); if (s.pts.length === 1) cc.lineTo(s.pts[0].u * N / q + 0.1, s.pts[0].v * N / q); cc.stroke(); }
  const data = cc.getImageData(0, 0, cw, cw).data;
  for (let k = 0; k < n; k++) { if (tg.covered[k]) continue; const x = Math.min(cw - 1, Math.max(0, Math.floor(tg.X[k] / q))), y = Math.min(cw - 1, Math.max(0, Math.floor(tg.Y[k] / q))); if (data[(y * cw + x) * 4 + 3] > 20) tg.covered[k] = 1; }
  const want = k => tg.C[k] !== 3 || st.tashkil !== 'off';
  let tot = 0, cov = 0; const wordRasm = new Map();
  for (let k = 0; k < n; k++) {
    if (!want(k)) continue; tot++; if (tg.covered[k]) cov++;
    if (tg.C[k] === 1) { const r = wordRasm.get(tg.WD[k]) || [0, 0]; r[0]++; if (tg.covered[k]) r[1]++; wordRasm.set(tg.WD[k], r); }
  }
  const frac = tot ? cov / tot : 0;
  if (quiet || !stroke) { if (frac > 0) setFeedback(`traced ${Math.round(frac * 100)}%`); return; }
  // this stroke: direction and what it touched
  let agree = 0, dis = 0; const hits = new Map();
  const pts = stroke.pts.map(p => ({ x: p.u * N, y: p.v * N }));
  for (let i = 0; i < pts.length; i += 2) {
    const p = pts[i], r = pts[Math.min(pts.length - 1, i + 3)];
    const mdx = r.x - p.x, mdy = r.y - p.y, ml = Math.hypot(mdx, mdy);
    const gx = Math.floor(p.x / tg.cell), gy = Math.floor(p.y / tg.cell);
    let best = -1, bd = tol * tol;
    for (let yy = gy - 1; yy <= gy + 1; yy++) for (let xx = gx - 1; xx <= gx + 1; xx++) {
      const list = tg.grid.get(yy * tg.gw + xx); if (!list) continue;
      for (const k of list) { const dx = tg.X[k] - p.x, dy = tg.Y[k] - p.y, d = dx * dx + dy * dy; if (d < bd) { bd = d; best = k; } }
    }
    if (best < 0) continue;
    hits.set(tg.U[best], (hits.get(tg.U[best]) || 0) + 1);
    if (ml > 1.5 && tg.CP[best] === 0 && Math.abs(tg.DX[best]) > 0.65 && tg.C[best] === 1) {
      const c = (mdx * tg.DX[best] + mdy * tg.DY[best]) / ml;
      if (c > 0.3) agree++; else if (c < -0.3) dis++;
    }
  }
  let main = -1, mc = 0; hits.forEach((c, u) => { if (c > mc) { mc = c; main = u; } });
  const units = view.scene.units;
  if (dis > 6 && dis > agree * 2) return setFeedback('written left to right · Arabic runs right to left', true);
  if (main >= 0) {
    const u = units[main];
    const wr = wordRasm.get(u.word);
    if (u.cat > 1 && wr && wr[1] / wr[0] < 0.45) return setFeedback('dots before the letter body · the nuqaṭ come after the rasm', true);
    if (u.cat === 1 && st.layout !== 'mirror') {
      for (const [wd, r] of wordRasm) if (wd < u.word && r[1] / r[0] < 0.2 && view.plan.wordRanges[wd] && view.plan.wordRanges[wd].line === view.plan.wordRanges[u.word].line)
        return setFeedback('started on the left · the first word sits on the right', true);
    }
  }
  if (frac >= 0.86) return success();
  setFeedback(`traced ${Math.round(frac * 100)}%`);
}
function success() {
  traceDone = true;
  setFeedback('<span class="ar" style="font-size:18px">أحسنت</span> · well written');
  inkC.style.transition = 'none'; inkC.style.opacity = '0';
  inkReset(); paint(view.act, 0, view.act.T.length, 'full'); drawGuides(Infinity);
  requestAnimationFrame(() => requestAnimationFrame(() => { inkC.style.transition = ''; inkC.style.opacity = '1'; userShown = false; userC.style.opacity = '0'; }));
}
function setFeedback(msg, warn) {
  const el = $('#feedback');
  if (!msg) { el.innerHTML = ''; return; }
  el.innerHTML = (warn ? `<span class="warn">${msg}</span>` : msg) + (warn || (st.mode === 'trace' && view && !traceDone) ? ' · <button class="link" id="showMe">show me</button>' : '');
  const b = $('#showMe'); if (b) b.onclick = () => play(true, { demo: st.mode === 'trace', user: false });
}

/* ───────── write → recognize → fix into calligraphy ───────── */
const RZ = window.QalamRecognizer;
const REC_FONTS = [{ family: 'Amiri', weight: 400 }, { family: 'Aref Ruqaa', weight: 400 }, { family: 'IBM Plex Sans Arabic', weight: 400 }];
const AUTO_MARGIN = 1.0, FIX_IDLE = 1100;
let writing = false, idleT = null, recReady = false, morphing = null, lastFix = null;
RZ.alpha = 12;
(async () => { await Promise.all(REC_FONTS.map(ensureFont)); RZ.setVocab(VOCAB, REC_FONTS); setTimeout(() => { RZ.warm(); recReady = true; }, 1200); })();
const pxStrokes = (strokes, k = N) => strokes.map(s => ({ seed: s.seed, pts: s.pts.map(p => ({ x: p.u * k, y: p.v * k, t: p.t, p: p.p, a: p.a })) }));
function beginWriting() {
  endMorph(); clearTimeout(idleT);
  if (writing) return;
  writing = true; st.strokes = [];
  if (view) { inkC.style.transition = 'opacity .25s'; inkC.style.opacity = '0'; gctx.clearRect(0, 0, N, N); }
  setFeedback(''); setCorner('');
}
function setCorner(t, guess) { const c = $('#corner'); c.textContent = t; c.classList.toggle('guess', !!guess); }
function liveGuess() {
  if (!recReady || !st.strokes.length) return;
  const r = RZ.recognize(pxStrokes(st.strokes), 2);
  if (r.length) setCorner(r[0].word + ' ?', true);
}
function scheduleFix() { clearTimeout(idleT); idleT = setTimeout(autoFix, FIX_IDLE); }
function autoFix() {
  if (cur || st.mode !== 'write' || !st.strokes.length || !writing) return;
  if (!recReady) { idleT = setTimeout(autoFix, 400); return; }
  const r = RZ.recognize(pxStrokes(st.strokes), 4);
  if (!r.length) return;
  const margin = r[1] ? r[1].score - r[0].score : 9;
  if (margin >= AUTO_MARGIN) fixInto(r[0].word, r, st.strokes.slice());
  else offerChoices(r, st.strokes.slice());
}
function wordChip(w, i) { return `<button class="choice" data-i="${i}" style="font-family:'${SCRIPTS[st.script].family}',serif">${esc(w)}</button>`; }
function offerChoices(r, strokes) {
  const el = $('#feedback');
  el.innerHTML = 'is it ' + r.slice(0, 3).map((c, i) => wordChip(c.word, i)).join(' ') + ' · <button class="link" id="keepW">keep writing</button>';
  el.querySelectorAll('.choice').forEach(b => { b.onclick = () => fixInto(r[+b.dataset.i].word, r, strokes); });
  $('#keepW').onclick = () => setFeedback('');
}
async function fixInto(word, cands, strokes) {
  clearTimeout(idleT); writing = false;
  const issue = analyzeOrder(strokes);
  lastFix = { cands, strokes };
  st.text = word; st.strokes = []; $('#typed').value = word; traceDone = false;
  await rebuild({ morph: strokes });
  const alts = (cands || []).filter(c => c.word !== word).slice(0, 2);
  const el = $('#feedback');
  el.innerHTML = (issue ? `<span class="warn">${issue}</span> · <button class="link" id="showMe">show me</button>` : '<span class="ar" style="font-size:18px">أحسنت</span> · well written')
    + (alts.length ? ' · not it? ' + alts.map(c => wordChip(c.word, cands.indexOf(c))).join(' ') : '');
  const b = $('#showMe'); if (b) b.onclick = () => play(true, { user: false });
  el.querySelectorAll('.choice').forEach(c => { c.onclick = () => fixInto(cands[+c.dataset.i].word, cands, strokes); });
}
/* stroke-order feedback that needs no target: direction, dots-first, starting side */
function analyzeOrder(strokes) {
  const px = pxStrokes(strokes); if (!px.length) return null;
  const { isDot, info, box } = RZ.split(px);
  const W = Math.max(1, box.x1 - box.x0);
  let lr = 0, rl = 0;
  px.forEach((s, i) => {
    if (isDot[i]) return;
    const a = s.pts[0], b = s.pts[s.pts.length - 1], dx = b.x - a.x, dy = b.y - a.y;
    if (Math.abs(dx) > 1.3 * Math.abs(dy) && Math.abs(dx) > 0.18 * W) { if (dx > 0) lr++; else rl++; }
  });
  if (lr > 0 && lr >= rl) return 'written left to right · Arabic runs right to left';
  for (let i = 0; i < px.length; i++) {
    if (!isDot[i]) continue;
    const cx = (info[i].x0 + info[i].x1) / 2;
    for (let j = i + 1; j < px.length; j++) if (!isDot[j] && cx >= info[j].x0 - 0.03 * W && cx <= info[j].x1 + 0.03 * W) return 'written in a different stroke order · dots come after the letter body';
  }
  const rs = px.map((s, i) => i).filter(i => !isDot[i]);
  if (rs.length >= 2) {
    const c0 = (info[rs[0]].x0 + info[rs[0]].x1) / 2;
    if (c0 < box.x0 + 0.45 * W && rs.slice(1).some(i => (info[i].x0 + info[i].x1) / 2 > c0 + 0.25 * W)) return 'written in a different stroke order · Arabic begins on the right';
  }
  return null;
}
/* every point of the hand-drawn strokes slides to where the calligraphy wants it */
function morphPlan(strokes) {
  const px = pxStrokes(strokes);
  const { isDot } = RZ.split(px);
  const tg = view.tg, R1 = [], R2 = [];
  for (let k = 0; k < tg.X.length; k++) { if (tg.CP[k] !== 0) continue; (tg.C[k] === 1 ? R1 : R2).push(k); }
  const T1 = R1.length ? R1 : R2;
  const bb = (list, fx, fy) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const k of list) { const x = fx(k), y = fy(k); if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } return { x0, y0, x1, y1, w: Math.max(1, x1 - x0), h: Math.max(1, y1 - y0) }; };
  const upts = []; px.forEach((s, i) => { if (!isDot[i] || px.every((_, j) => isDot[j])) for (const p of s.pts) upts.push(p); });
  const ub = bb(upts.map((_, i) => i), i => upts[i].x, i => upts[i].y), tb = bb(T1, k => tg.X[k], k => tg.Y[k]);
  const near = (set, x, y) => { let best = set[0], bd = 1e18; for (const k of set) { const dx = tg.X[k] - x, dy = tg.Y[k] - y, d = dx * dx + dy * dy; if (d < bd) { bd = d; best = k; } } return best; };
  return px.map((s, i) => {
    const step = Math.max(1, Math.floor(s.pts.length / 140));
    const src = s.pts.filter((_, j) => j % step === 0 || j === s.pts.length - 1);
    const set = isDot[i] && R2.length ? R2 : T1;
    const q = src.map(p => {
      const x1 = tb.x0 + (p.x - ub.x0) * tb.w / ub.w, y1 = tb.y0 + (p.y - ub.y0) * tb.h / ub.h;
      const k = near(set, x1, y1);
      return { x0: p.x, y0: p.y, x1, y1, x2: tg.X[k], y2: tg.Y[k], t: p.t, p: p.p, a: p.a };
    });
    const sm = q.map((o, j) => { let sx = 0, sy = 0, n = 0; for (let d = -3; d <= 3; d++) { const r = q[j + d]; if (r) { sx += r.x2; sy += r.y2; n++; } } return { ...o, x2: sx / n, y2: sy / n }; });
    return { seed: s.seed, pts: sm };
  });
}
function runMorph(strokes) {
  const plan = morphPlan(strokes);
  inkReset(); paint(view.act, 0, view.act.T.length, 'full'); drawGuides(Infinity);
  inkC.style.transition = 'none'; userC.style.transition = 'none'; inkC.style.opacity = '0'; userC.style.opacity = '1';
  const t0 = performance.now(), D = 1050, w0 = N * (0.011 + 0.034 * st.P.weight), w1 = Math.max(3, view.scene.hwMax * 1.5);
  const ease = x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const frame = now => {
    if (!morphing) return;
    const f = Math.min(1, (now - t0) / D);
    const a = ease(Math.min(1, f / 0.42)), b = ease(Math.max(0, Math.min(1, (f - 0.3) / 0.7)));
    uctx.clearRect(0, 0, N, N);
    for (const s of plan) {
      const pts = s.pts.map(q => { const xa = q.x0 + (q.x1 - q.x0) * a, ya = q.y0 + (q.y1 - q.y0) * a; return { x: xa + (q.x2 - xa) * b, y: ya + (q.y2 - ya) * b, t: q.t, p: q.p, a: q.a }; });
      E.drawNib(uctx, { seed: s.seed, pts }, st.P, w0 + (w1 - w0) * b, Infinity);
    }
    inkC.style.opacity = String(E.smooth(0.42, 0.9, f));
    userC.style.opacity = String(1 - E.smooth(0.6, 1, f));
    if (f < 1) morphing.raf = requestAnimationFrame(frame); else endMorph();
  };
  morphing = { raf: requestAnimationFrame(frame) };
}
function endMorph() {
  if (!morphing) return;
  cancelAnimationFrame(morphing.raf); morphing = null;
  uctx.clearRect(0, 0, N, N); inkC.style.opacity = '1'; userC.style.opacity = '1';
  requestAnimationFrame(() => { inkC.style.transition = ''; userC.style.transition = ''; });
}

/* ───────── guides overlay ───────── */
function drawGuides(t) {
  gctx.clearRect(0, 0, N, N);
  const on = st.order || (anim && anim.guides);
  if (!view || !on) return;
  const lw = Math.max(1, N / 720), R = Math.max(7, N * 0.0125), red = '178,58,37';
  gctx.lineCap = 'round'; gctx.lineJoin = 'round';
  view.ug.forEach(g => {
    const up = t < g.t0;
    gctx.lineWidth = lw; gctx.strokeStyle = `rgba(${red},${up ? 0.3 : 0.55})`;
    gctx.setLineDash(up ? [lw * 2.5, lw * 3] : []);
    for (const lines of g.paths) for (const line of lines) {
      if (!line || line.length < 2) continue;
      gctx.beginPath(); gctx.moveTo(line[0][0], line[0][1]); for (let i = 1; i < line.length; i++) gctx.lineTo(line[i][0], line[i][1]); gctx.stroke();
    }
  });
  gctx.setLineDash([]);
  if (t === Infinity) view.ug.forEach(g => {
    if (!g.arrow) return; const { x, y } = g.arrow; let { dx, dy } = g.arrow; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    const s = R * 0.75; gctx.strokeStyle = `rgba(${red},0.85)`; gctx.lineWidth = lw * 1.4;
    gctx.beginPath(); gctx.moveTo(x - dx * s - dy * s * 0.6, y - dy * s + dx * s * 0.6); gctx.lineTo(x, y); gctx.lineTo(x - dx * s + dy * s * 0.6, y - dy * s - dx * s * 0.6); gctx.stroke();
  });
  gctx.textAlign = 'center'; gctx.textBaseline = 'middle';
  view.ug.forEach((g, i) => {
    const up = t < g.t0, r = g.cat === 1 ? R : R * 0.72;
    gctx.fillStyle = `rgba(${red},${up ? 0.32 : 0.92})`;
    gctx.beginPath(); gctx.arc(g.start[0], g.start[1], r, 0, Math.PI * 2); gctx.fill();
    gctx.fillStyle = `rgba(255,248,240,${up ? 0.8 : 1})`; gctx.font = `500 ${Math.round(r * 1.1)}px "IBM Plex Sans Arabic", sans-serif`;
    gctx.fillText(String(i + 1), g.start[0], g.start[1] + r * 0.05);
  });
  if (anim && t < view.scene.Tend) {
    const g = view.ug.find(g => t >= g.t0 && t <= g.t1);
    if (g && g.samp.t.length) {
      let lo = 0, hi = g.samp.t.length - 1;
      while (lo < hi) { const m = (lo + hi + 1) >> 1; if (g.samp.t[m] <= t) lo = m; else hi = m - 1; }
      const x = g.samp.x[lo], y = g.samp.y[lo], a = -st.P.nib * Math.PI / 180, w = Math.max(10, view.scene.hwMax * 2.2);
      gctx.save(); gctx.translate(x, y); gctx.rotate(a); gctx.fillStyle = 'rgba(150,40,24,0.9)'; gctx.fillRect(-w / 2, -lw * 1.8, w, lw * 3.6); gctx.restore();
    }
  }
}

/* ───────── paper ───────── */
let fiberTex = null, ebruTex = null;
function makeFibers() {
  const S = 512, c = E.makeCanvas(S, S), x = c.getContext('2d'), r = E.rng(42);
  for (let i = 0; i < 2600; i++) {
    const px = r() * S, py = r() * S, a = r() * Math.PI, l = 2 + r() * 9;
    x.strokeStyle = r() < 0.55 ? `rgba(120,92,58,${0.04 + r() * 0.06})` : `rgba(255,255,255,${0.08 + r() * 0.1})`;
    x.lineWidth = 0.5 + r() * 0.6; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke();
  }
  const img = x.getImageData(0, 0, S, S), d = img.data;
  for (let i = 0; i < S * S; i++) { const nv = E.noise((i % S) * 0.5, ((i / S) | 0) * 0.5); const v = (nv - 0.5) * 26; if (d[i * 4 + 3] === 0) { d[i * 4] = v < 0 ? 110 : 255; d[i * 4 + 1] = v < 0 ? 88 : 255; d[i * 4 + 2] = v < 0 ? 60 : 250; d[i * 4 + 3] = Math.abs(v); } }
  x.putImageData(img, 0, 0);
  return c;
}
function makeEbru() {
  const S = 384, c = E.makeCanvas(S, S), x = c.getContext('2d'), img = x.createImageData(S, S), d = img.data;
  const pal = [[34, 64, 110], [59, 95, 147], [239, 229, 204], [201, 157, 82], [185, 106, 92], [231, 220, 195], [40, 52, 74]];
  for (let y = 0; y < S; y++) for (let xx = 0; xx < S; xx++) {
    const w1 = E.noise(xx * 0.55, y * 0.55), w2 = E.noise(xx * 0.55 + 77, y * 0.55 + 33), w3 = E.noise(xx * 1.7 + 11, y * 1.7 + 5);
    const p = xx / S * 7 + 2.4 * w1 + 0.32 * Math.sin(y / S * 46 + w2 * 5);
    const val = (Math.sin(p * Math.PI * 2) * 0.5 + 0.5) * 0.66 + w2 * 0.26 + w3 * 0.08;
    const k = val < 0.2 ? 0 : val < 0.33 ? 1 : val < 0.47 ? 2 : val < 0.58 ? 3 : val < 0.7 ? 4 : val < 0.8 ? 5 : 6;
    const o = (y * S + xx) * 4; d[o] = pal[k][0]; d[o + 1] = pal[k][1]; d[o + 2] = pal[k][2]; d[o + 3] = 255;
  }
  x.putImageData(img, 0, 0); return c;
}
function drawPaper(ctx, Nv, v) {
  const s = st.surface;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, Nv, Nv);
  ctx.fillStyle = s === 'ahar' ? '#ead8b2' : s === 'levha' ? '#f3ead6' : '#f2ecdf'; ctx.fillRect(0, 0, Nv, Nv);
  if (s === 'ahar') {
    const r = E.rng(7);
    for (let i = 0; i < 14; i++) { const x = r() * Nv, y = r() * Nv, rad = Nv * (0.08 + r() * 0.25); const g = ctx.createRadialGradient(x, y, 0, x, y, rad); g.addColorStop(0, `rgba(160,118,62,${0.05 + r() * 0.06})`); g.addColorStop(1, 'rgba(160,118,62,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, Nv, Nv); }
    const g = ctx.createLinearGradient(0, 0, Nv, Nv); g.addColorStop(0, 'rgba(255,250,235,.28)'); g.addColorStop(0.45, 'rgba(255,250,235,0)'); g.addColorStop(0.7, 'rgba(255,250,235,.16)'); g.addColorStop(1, 'rgba(120,80,30,.08)'); ctx.fillStyle = g; ctx.fillRect(0, 0, Nv, Nv);
  }
  if (!fiberTex) fiberTex = makeFibers();
  ctx.globalAlpha = s === 'ahar' ? 0.7 : 0.5; ctx.drawImage(fiberTex, 0, 0, Nv, Nv); ctx.globalAlpha = 1;
  if (s === 'levha') {
    if (!ebruTex) ebruTex = makeEbru();
    const bw = Nv * 0.085;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, Nv, Nv); ctx.rect(bw, bw, Nv - 2 * bw, Nv - 2 * bw); ctx.clip('evenodd');
    ctx.drawImage(ebruTex, 0, 0, Nv, Nv); ctx.fillStyle = 'rgba(255,250,240,.06)'; ctx.fillRect(0, 0, Nv, Nv); ctx.restore();
    const gold = ctx.createLinearGradient(0, 0, Nv, Nv); gold.addColorStop(0, '#9c7a35'); gold.addColorStop(0.3, '#e3c983'); gold.addColorStop(0.55, '#a8843c'); gold.addColorStop(0.8, '#e8d293'); gold.addColorStop(1, '#8f6f2f');
    ctx.strokeStyle = gold; ctx.lineWidth = Nv * 0.007; ctx.strokeRect(bw + Nv * 0.0035, bw + Nv * 0.0035, Nv - 2 * bw - Nv * 0.007, Nv - 2 * bw - Nv * 0.007);
    ctx.lineWidth = Math.max(1, Nv * 0.0016); const i2 = bw + Nv * 0.018; ctx.strokeRect(i2, i2, Nv - 2 * i2, Nv - 2 * i2);
    ctx.strokeStyle = 'rgba(40,30,20,.35)'; ctx.lineWidth = Math.max(1, Nv * 0.001); ctx.strokeRect(bw, bw, Nv - 2 * bw, Nv - 2 * bw);
  }
  if (s === 'mashq' && v) drawMashq(ctx, Nv, v);
  ctx.restore();
}
function rhomb(ctx, x, y, w, h) { ctx.beginPath(); ctx.moveTo(x, y - h / 2); ctx.lineTo(x + w / 2, y); ctx.lineTo(x, y + h / 2); ctx.lineTo(x - w / 2, y); ctx.closePath(); ctx.fill(); }
function ladder(ctx, x, base, m, alpha) {
  const n = Math.max(1, Math.round(m.ratio * 2) / 2);
  ctx.fillStyle = `rgba(178,58,37,${alpha})`;
  for (let k = 0; k < Math.ceil(n); k++) { const off = (k % 2 ? 1 : -1) * m.dotW * 0.22; const h = k + 1 > n ? m.dotH * (n - k) : m.dotH; rhomb(ctx, x + off, base - m.dotH * k - h / 2, m.dotW * 0.92, h * 0.98); }
  return n;
}
function drawMashq(ctx, Nv, v) {
  const m = E.metrics(v.font, v.plan.size), lw = Math.max(1, Nv / 800), box = contentBox(Nv);
  ctx.lineWidth = lw;
  const red = a => `rgba(178,58,37,${a})`;
  if (v.layout === 'circle') {
    const { R0, cx, cy } = v.polar, desc = v.plan.lines[0].desc;
    ctx.strokeStyle = red(0.55); ctx.beginPath(); ctx.arc(cx, cy, R0, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([lw * 4, lw * 4]); ctx.strokeStyle = red(0.35);
    ctx.beginPath(); ctx.arc(cx, cy, R0 + m.alif, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, Math.max(4, R0 - desc), 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    ladder(ctx, cx, cy + m.alif / 2, m, 0.5);
    return;
  }
  const x0 = Nv * 0.05, x1 = Nv * 0.95;
  for (const ln of v.plan.lines) {
    ctx.strokeStyle = red(0.55); ctx.beginPath(); ctx.moveTo(x0, ln.y); ctx.lineTo(x1, ln.y); ctx.stroke();
    ctx.setLineDash([lw * 4, lw * 4]); ctx.strokeStyle = red(0.33);
    ctx.beginPath(); ctx.moveTo(x0, ln.y - m.alif); ctx.lineTo(x1, ln.y - m.alif); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x0, ln.y + ln.desc); ctx.lineTo(x1, ln.y + ln.desc); ctx.stroke(); ctx.setLineDash([]);
    ladder(ctx, Math.min(Nv * 0.955, box.x + box.w + m.dotW * 0.9), ln.y, m, 0.55);
  }
  if (v.layout === 'mirror') { ctx.setLineDash([lw * 3, lw * 5]); ctx.strokeStyle = red(0.35); ctx.beginPath(); ctx.moveTo(Nv / 2, Nv * 0.05); ctx.lineTo(Nv / 2, Nv * 0.95); ctx.stroke(); ctx.setLineDash([]); }
}

/* ───────── DOM: panel, labels, meaning ───────── */
const INK = [['weight', 'weight', 0, 1, 0.01], ['wetness', 'wetness', 0, 1, 0.01], ['speed', 'speed', 0, 1, 0.01], ['formality', 'formality', 0, 1, 0.01], ['seed', 'seed', 1, 99, 1], ['nib', 'nib angle', 0, 90, 1]];
$('#inkSec').insertAdjacentHTML('beforeend', INK.map(([k, l, a, b, s]) => `<div class="slider"><label for="s-${k}">${l}</label><output id="o-${k}"></output><input type="range" id="s-${k}" min="${a}" max="${b}" step="${s}"></div>`).join(''));
$('#scripts').innerHTML = Object.entries(SCRIPTS).map(([k, f]) => `<button class="opt script" data-v="${k}" style="font-family:'${f.family}',serif">${f.ar}<small>${f.la}</small></button>`).join('');
$('#chips').innerHTML = PRESETS.map(p => `<button class="chip" data-w="${esc(p)}">${esc(p)}</button>`).join('');
const fmtV = (k, v) => k === 'seed' ? String(v) : k === 'nib' ? v + '°' : Number(v).toFixed(2);
function syncControls() {
  for (const [k] of INK) { const el = $('#s-' + k); el.value = st.P[k]; $('#o-' + k).textContent = fmtV(k, st.P[k]); }
  $('#kashida').value = st.kashida; $('#o-kashida').textContent = st.kashida;
  document.querySelectorAll('.opts[data-k]').forEach(g => { const k = g.dataset.k; g.querySelectorAll('.opt').forEach(b => b.setAttribute('aria-pressed', String(String(st[k]) === b.dataset.v))); });
  $('#tOrder').setAttribute('aria-pressed', String(st.order));
  $('#tMeaning').setAttribute('aria-pressed', String(st.meaning));
  const scale = +st.xSize; $('#xDims').textContent = `${800 * scale} × ${800 * scale}`;
  $('#goImage').textContent = 'export ' + st.xFmt;
  document.querySelectorAll('#tabs button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.t === st.xTab)));
  document.querySelectorAll('.pane').forEach(p => { p.hidden = p.dataset.p !== st.xTab; });
}
function updateCount() {
  const t = view ? view.scene.units.length : 0, u = st.strokes.length;
  const n = t + u;
  $('#count').textContent = n ? `${n} stroke${n === 1 ? '' : 's'}` : '';
  $('#popInfo').textContent = st.text ? `\u2068${[...st.text].slice(0, 18).join('')}\u2069 · ${n} strokes` : `${n} strokes`;
}
function updateUndo() { $('#undo').disabled = !st.strokes.length; }
function updateTag() {
  const parts = [];
  if (st.surface === 'mashq' && view) { const m = E.metrics(view.font, view.plan.size); parts.push(`<span><span class="ar">مشق</span> · alif ≈ ${Math.round(m.ratio * 2) / 2} nuqṭa</span>`); }
  if (st.order || (anim && anim.guides)) parts.push('<span><span class="ar">ترتيب</span> · stroke order</span>');
  if (st.mode === 'trace') parts.push('<span><span class="ar">تتبّع</span> · trace over the faint letters</span>');
  $('#tag').innerHTML = parts.join('');
  $('#tag').style.left = st.surface === 'levha' ? '10.5%' : '14px';
  $('#tag').style.bottom = st.surface === 'levha' ? '10.5%' : '10px';
}
function updateMeaning() {
  const t = st.text.trim(), mEl = $('#meaning'), fEl = $('#forms');
  setCorner(t ? E.stripMarks(t) : '');
  $('#corner').style.top = st.surface === 'levha' ? '10.5%' : '12px'; $('#corner').style.right = st.surface === 'levha' ? '10.5%' : '14px';
  if (!st.meaning || !t) { mEl.innerHTML = ''; fEl.innerHTML = ''; return; }
  const f = SCRIPTS[st.script], d = lookup(t);
  const shown = d && st.tashkil !== 'off' && !E.hasMarks(t) ? d[0] : t;
  mEl.innerHTML = `<span class="w" style="font-family:'${f.family}',serif" dir="rtl">${esc(shown)}</span>` + (d ? `<span class="tr">${esc(d[1])}</span><span>· ${esc(d[2])}</span>` : '<span class="tr">not in the little dictionary · here are its letters</span>');
  const { chars, formAt } = E.forms(E.stripMarks(t));
  const Z = '‍';
  const cells = [];
  chars.forEach((c, i) => {
    const fm = formAt[i]; if (!fm || c === 'ـ') return;
    const g = fm === 'initial' ? c + Z : fm === 'medial' ? Z + c + Z : fm === 'final' ? Z + c : c;
    cells.push(`<div class="form" style="--ff:'${f.family}'"><b>${esc(g)}</b><i>${esc(NAMES[c] || c)}</i><br><i>${fm}</i></div>`);
  });
  fEl.innerHTML = cells.join('');
}
function updateDom() { updateCount(); updateUndo(); updateTag(); updateMeaning(); }

/* ───────── rebuild orchestration ───────── */
let buildSeq = 0;
async function rebuild(o = {}) {
  const seq = ++buildSeq;
  stop();
  const f = SCRIPTS[st.script];
  const txt = renderText();
  const busyT = setTimeout(() => $('#busy').classList.add('on'), 160);
  await ensureFont(f);
  await new Promise(r => setTimeout(r, 0));
  if (seq !== buildSeq) { clearTimeout(busyT); return; }
  try { view = txt ? makeView(N, txt) : null; } catch (err) { console.error(err); view = null; setFeedback('could not lay out that text'); }
  clearTimeout(busyT); $('#busy').classList.remove('on');
  traceDone = false; userShown = true; if (!o.morph) { userC.style.opacity = '1'; inkC.style.opacity = '1'; }
  drawPaper(pctx, N, view);
  updateDom();
  if (o.morph && view) runMorph(o.morph);
  else if (o.animate && view && st.mode !== 'trace') play(false, { user: false });
  else showStatic();
  drawUserAll();
  if (st.mode === 'trace' && view && st.strokes.length) evaluate(null, true);
  persist();
}
let reshadeQ = false, retime = false;
function reshade(timeToo) {
  retime = retime || timeToo;
  if (reshadeQ) return; reshadeQ = true;
  requestAnimationFrame(() => {
    reshadeQ = false;
    stop();
    if (view) { if (retime) { E.time(view.scene, st.P.speed); retime = false; } prepare(view); buildGuides(view); showStatic(); }
    drawUserAll(); persist();
  });
}
function setText(t) {
  st.text = t; st.strokes = []; traceDone = false; writing = false; clearTimeout(idleT); setFeedback('');
  rebuild({ animate: true });
}

/* ───────── events ───────── */
for (const [k] of INK) {
  $('#s-' + k).addEventListener('input', e => {
    st.P[k] = k === 'seed' || k === 'nib' ? parseInt(e.target.value, 10) : parseFloat(e.target.value);
    $('#o-' + k).textContent = fmtV(k, st.P[k]);
    if (k === 'nib') { drawUserAll(); persist(); return; }
    reshade(k === 'speed');
  });
}
$('#kashida').addEventListener('input', e => { st.kashida = parseInt(e.target.value, 10); $('#o-kashida').textContent = st.kashida; rebuild({}); });
document.querySelectorAll('.opts[data-k]').forEach(g => g.addEventListener('click', e => {
  const b = e.target.closest('.opt'); if (!b) return;
  const k = g.dataset.k, val = b.dataset.v;
  if (String(st[k]) === val) return;
  st[k] = val;
  syncControls();
  if (k.startsWith('x')) { return; }
  if (k === 'script') { st.P.nib = SCRIPTS[val].nib; syncControls(); return rebuild({ animate: true }); }
  if (k === 'mode') { st.strokes = []; writing = false; clearTimeout(idleT); setFeedback(HINTS[val] || ''); return rebuild({}); }
  if (k === 'layout' || k === 'byLayer') return rebuild({ animate: true });
  rebuild({});
}));
$('#tOrder').addEventListener('click', () => { st.order = !st.order; syncControls(); updateTag(); drawGuides(Infinity); persist(); });
$('#tMeaning').addEventListener('click', () => { st.meaning = !st.meaning; syncControls(); updateMeaning(); persist(); });
$('#playBtn').addEventListener('click', () => play(false, { demo: st.mode === 'trace', user: st.mode === 'draw' }));
$('#guideBtn').addEventListener('click', () => play(true, { demo: st.mode === 'trace', user: false }));
$('#undo').addEventListener('click', undo);
function undo() {
  if (!st.strokes.length) return;
  stop(); st.strokes.pop();
  if (st.mode === 'write') { clearTimeout(idleT); if (!st.strokes.length) { writing = false; inkC.style.opacity = '1'; setCorner(st.text ? E.stripMarks(st.text) : ''); drawGuides(Infinity); setFeedback(''); } else { liveGuess(); scheduleFix(); } }
  if (st.mode === 'trace' && view) { if (traceDone) { traceDone = false; userShown = true; userC.style.opacity = '1'; showStatic(); } evaluate(null, true); if (!st.strokes.length) setFeedback(''); }
  drawUserAll(); updateCount(); updateUndo();
}
$('#clear').addEventListener('click', () => {
  stop(); st.text = ''; st.strokes = []; $('#typed').value = ''; view = null; traceDone = false; writing = false; clearTimeout(idleT); inkC.style.opacity = '1'; setFeedback(HINTS[st.mode] || '');
  inkReset(); drawGuides(Infinity); drawUserAll(); drawPaper(pctx, N, null); updateDom(); persist();
});
document.addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && document.activeElement !== $('#typed')) { e.preventDefault(); undo(); } if (e.key === 'Escape') closePop(); });
$('#chips').addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; $('#typed').value = b.dataset.w; setText(b.dataset.w); });
let typeT = null;
function applyTyped(immediate) {
  clearTimeout(typeT);
  const go = () => {
    const v = $('#typed').value.trim(); if (!v) return;
    if (E.hasArabic(v)) { if (v !== st.text) setText(v); return; }
    const d = searchEnglish(v);
    if (d) { const w = E.stripMarks(d[0]); if (w !== st.text) setText(w); setFeedback(`${esc(v)} → <span class="ar" style="font-size:18px">${esc(d[0])}</span>`); }
    else setFeedback('type in Arabic, or an English word like peace, light, love, patience');
  };
  immediate ? go() : (typeT = setTimeout(go, 450));
}
$('#typed').addEventListener('input', () => applyTyped(false));
$('#typed').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); applyTyped(true); } });

/* ───────── export ───────── */
let downloads = null;
(async () => { try { if (window.claude && typeof window.claude.use === 'function') downloads = await window.claude.use('downloads'); } catch (e) { downloads = null; } })();
const pop = $('#pop');
function closePop() { pop.classList.remove('on'); $('#exportBtn').setAttribute('aria-expanded', 'false'); }
$('#exportBtn').addEventListener('click', () => { const on = !pop.classList.contains('on'); pop.classList.toggle('on', on); $('#exportBtn').setAttribute('aria-expanded', String(on)); $('#xNote').textContent = ''; syncControls(); updateCount(); });
$('#tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; st.xTab = b.dataset.t; syncControls(); });
const note = m => { $('#xNote').textContent = m; };
const fileBase = () => { const d = st.text && lookup(st.text); return 'qalam-' + (d ? plainLatin(d[1]).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) : 'khatt') + '-' + SCRIPTS[st.script].la.replace(/[^a-z]/g, ''); };
async function save(name, blob) {
  if (!downloads) { note('Saving files works when this page is open in Claude.'); return; }
  try { const r = await downloads.save({ filename: name, data: blob }); note(r && r.status === 'delivered' ? 'sent' : 'saved ' + name); }
  catch (e) { note(e && e.code === 'declined' ? 'save cancelled' : e && e.code === 'host_unavailable' ? 'this app cannot save files; open the page in a browser' : 'could not save (' + ((e && (e.code || e.message)) || 'error') + ')'); }
}
function inkCanvas(v, Nv, mode) {
  const c = E.makeCanvas(Nv, Nv), x = c.getContext('2d'), img = x.createImageData(Nv, Nv), d = img.data, a = v.act;
  for (let k = 0; k < a.T.length; k++) { const o = a.idx[k] * 4; d[o] = a.r[k]; d[o + 1] = a.g[k]; d[o + 2] = a.b[k]; d[o + 3] = mode === 'faint' ? a.a[k] * 0.16 : a.a[k]; }
  x.putImageData(img, 0, 0); return c;
}
function composite(Ne, withPaper) {
  const c = E.makeCanvas(Ne, Ne), x = c.getContext('2d');
  const txt = renderText();
  const v = txt ? (Ne === N ? view : makeView(Ne, txt)) : null;
  if (withPaper) drawPaper(x, Ne, v);
  if (v) x.drawImage(inkCanvas(v, Ne), 0, 0);
  if (userShown) for (const s of st.strokes) drawStroke(x, s, Ne, Infinity);
  return c;
}
const toBlob = (c, type, q) => new Promise(r => c.toBlob(r, type, q));
$('#goImage').addEventListener('click', async () => {
  const b = $('#goImage'); b.disabled = true; note('rendering…');
  await new Promise(r => setTimeout(r, 30));
  try {
    const Ne = 800 * +st.xSize, jpg = st.xFmt === 'jpg';
    const c = composite(Ne, st.xCanvas === 'paper' || jpg);
    const blob = await toBlob(c, jpg ? 'image/jpeg' : 'image/png', 0.93);
    note(''); await save(fileBase() + '.' + st.xFmt, blob);
  } catch (e) { console.error(e); note('could not render the image'); }
  b.disabled = false;
});
$('#goVideo').addEventListener('click', async () => {
  if (!view && !st.strokes.length) return note('write or type something first');
  const types = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'];
  const mime = window.MediaRecorder && types.find(t => MediaRecorder.isTypeSupported(t));
  if (!mime) return note('this browser cannot record video');
  const b = $('#goVideo'); b.disabled = true; note('recording…');
  const rc = E.makeCanvas(N, N), rx = rc.getContext('2d');
  const frame = () => { rx.drawImage(paperC, 0, 0); rx.drawImage(inkC, 0, 0); if (anim && anim.user) rx.drawImage(userC, 0, 0); else if (userShown) rx.drawImage(userC, 0, 0); };
  frame();
  const rec = new MediaRecorder(rc.captureStream(60), { mimeType: mime, videoBitsPerSecond: 8e6 });
  const chunks = []; rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
  const done = new Promise(r => { rec.onstop = r; });
  rec.start();
  let stopped = false;
  play(false, { user: st.mode === 'draw', rec: { frame, stop: () => { if (stopped) return; stopped = true; frame(); setTimeout(() => rec.state !== 'inactive' && rec.stop(), 150); } } });
  await done;
  b.disabled = false;
  if (!chunks.length) return note('nothing was recorded');
  await save(fileBase() + (mime.includes('mp4') ? '.mp4' : '.webm'), new Blob(chunks, { type: mime.split(';')[0] }));
});
$('#goSheet').addEventListener('click', async () => {
  const txt = renderText(); if (!txt) return note('type a word first');
  const b = $('#goSheet'); b.disabled = true; note('rendering…');
  await new Promise(r => setTimeout(r, 30));
  try { const c = practiceSheet(txt); await save(fileBase() + '-mashq.png', await toBlob(c, 'image/png')); }
  catch (e) { console.error(e); note('could not render the sheet'); }
  b.disabled = false;
});
function practiceSheet(txt) {
  const Wp = 1600, Hp = 2240, c = E.makeCanvas(Wp, Hp), x = c.getContext('2d'), f = SCRIPTS[st.script];
  x.fillStyle = '#f3ede0'; x.fillRect(0, 0, Wp, Hp);
  if (!fiberTex) fiberTex = makeFibers();
  x.globalAlpha = 0.5; for (let yy = 0; yy < Hp; yy += Wp) x.drawImage(fiberTex, 0, yy, Wp, Wp); x.globalAlpha = 1;
  const d = lookup(st.text);
  x.fillStyle = '#1d1915'; x.textBaseline = 'alphabetic';
  x.font = '64px Amiri, serif'; x.direction = 'rtl'; x.textAlign = 'right'; x.fillText('مشق', Wp - 110, 150);
  x.direction = 'ltr'; x.textAlign = 'left'; x.font = '30px "IBM Plex Sans Arabic", sans-serif'; x.fillStyle = '#857b6e';
  x.fillText(`practice sheet · ${f.la}`, 110, 118);
  if (d) { x.font = '24px "IBM Plex Sans Arabic", sans-serif'; let line = `${d[1]} · ${d[2]}`; while (x.measureText(line).width > Wp - 420 && line.length > 10) line = line.slice(0, -2); if (line !== `${d[1]} · ${d[2]}`) line += '…'; x.fillText(line, 110, 160); }
  const rowH = 250, top = 230, RW = Wp - 200;
  const plan = E.plan(txt, f, { x: 60, y: 34, w: RW - 160, h: rowH - 70 }, { lineGap: f.lineGap, maxLines: 1, align: 'center', maxSize: rowH * 0.62 });
  const scene = E.build({ text: txt, font: f, W: RW, H: rowH, plan, tashkil: st.tashkil !== 'off', byLayer: st.byLayer === 'layer' });
  E.time(scene, st.P.speed);
  const sh = E.shade(scene, { ...st.P, redMarks: st.tashkil === 'red' });
  const rc = E.makeCanvas(RW, rowH), rx = rc.getContext('2d'), img = rx.createImageData(RW, rowH);
  const faint = E.makeCanvas(RW, rowH), fx = faint.getContext('2d'), fimg = fx.createImageData(RW, rowH);
  for (let k = 0; k < sh.cand.length; k++) { const o = sh.cand[k] * 4; img.data[o] = sh.r[k]; img.data[o + 1] = sh.g[k]; img.data[o + 2] = sh.b[k]; img.data[o + 3] = sh.a[k]; fimg.data[o] = 120; fimg.data[o + 1] = 110; fimg.data[o + 2] = 100; fimg.data[o + 3] = sh.a[k] * 0.17; }
  rx.putImageData(img, 0, 0); fx.putImageData(fimg, 0, 0);
  const m = E.metrics(f, plan.size), base = plan.lines[0].y;
  for (let r = 0; r < 7; r++) {
    const y0 = top + r * rowH;
    x.strokeStyle = 'rgba(178,58,37,.55)'; x.lineWidth = 2; x.beginPath(); x.moveTo(100, y0 + base); x.lineTo(Wp - 100, y0 + base); x.stroke();
    x.setLineDash([8, 8]); x.strokeStyle = 'rgba(178,58,37,.3)'; x.beginPath(); x.moveTo(100, y0 + base - m.alif); x.lineTo(Wp - 100, y0 + base - m.alif); x.stroke(); x.setLineDash([]);
    ladder(x, Wp - 130, y0 + base, m, 0.55);
    if (r === 0) x.drawImage(rc, 100, y0); else if (r < 5) x.drawImage(faint, 100, y0);
  }
  const { chars, formAt } = E.forms(E.stripMarks(st.text));
  const Z = '‍'; let fxp = Wp - 110; const fy = top + 7 * rowH + 70;
  x.direction = 'rtl'; x.textAlign = 'right';
  let fyy = fy, rowsUsed = 0;
  chars.forEach((ch, i) => { const fm = formAt[i]; if (!fm || ch === 'ـ' || ch === ' ' || rowsUsed > 1) return;
    if (fxp < 220) { fxp = Wp - 110; fyy += 120; rowsUsed++; if (rowsUsed > 1) return; }
    const fy = fyy; const g = fm === 'initial' ? ch + Z : fm === 'medial' ? Z + ch + Z : fm === 'final' ? Z + ch : ch; x.font = `54px "${f.family}", serif`; x.fillStyle = '#1d1915'; x.fillText(g, fxp, fy); const w = Math.max(60, x.measureText(g).width); x.font = '20px "IBM Plex Sans Arabic", sans-serif'; x.fillStyle = '#857b6e'; x.fillText(`${NAMES[ch] || ''} · ${fm}`, fxp, fy + 44); fxp -= Math.max(w, x.measureText(`${NAMES[ch] || ''} · ${fm}`).width) + 34; });
  x.direction = 'ltr'; x.textAlign = 'left'; x.font = '22px "IBM Plex Sans Arabic", sans-serif'; x.fillStyle = '#857b6e';
  x.fillText(`write right to left · letter bodies first, then the dots · in ${f.la}, alif ≈ ${Math.round(m.ratio * 2) / 2} nuqṭa tall`, 110, Hp - 70);
  return c;
}

/* ───────── start ───────── */
syncControls();
measure();
$('#typed').value = st.text;
const HINTS = { write: 'write a word by hand on the sheet · it turns into calligraphy', trace: 'trace the faint letters with the qalam, right to left', draw: 'draw freely with the qalam · nib angle sets thick and thin' };
setFeedback(HINTS[st.mode] || '');
let lastW = sheet.clientWidth;
new ResizeObserver(() => {
  const w = sheet.clientWidth; if (Math.abs(w - lastW) / Math.max(1, lastW) < 0.08) return; lastW = w;
  clearTimeout(window.__qrz); window.__qrz = setTimeout(() => { measure(); rebuild({}); }, 200);
}).observe(sheet);
rebuild({ animate: true });
window.__qalam = { st, get view() { return view; }, rebuild, play, setText, practiceSheet: t => practiceSheet(t), composite: (n, p) => composite(n, p) };
})();
