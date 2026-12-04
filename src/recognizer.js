/* Qalam recognizer: hand-drawn strokes → the closest word in a known vocabulary.
   Each word becomes a template rendered from real fonts: the rasm (letter bodies) is thinned to a skeleton,
   and the iʿjām (dots) is found by diffing against a dotless rendering. The user's strokes are split the
   same way (long strokes = letter bodies, small ones = dots), both are normalized to the same box, and the
   score is a two-way chamfer distance on the skeletons, plus dot placement and aspect ratio. No model, no
   server: it runs in a few milliseconds per word. */
(function () {
'use strict';
const E = window.QalamEngine;
const GW = 100, GH = 40, PAD = 3, NB = 4, LAMBDA = 5;
const R = { vocab: [], fonts: [], cache: new Map(), warmed: 0 };
const mc = E.makeCanvas(8, 8).getContext('2d');

function groupDots(D, thr) {
  const groups = [];
  for (const d of D) {
    const g = groups.find(g => Math.hypot(g[0] - d[0], g[1] - d[1]) < thr);
    if (g) { g[0] = (g[0] * g[2] + d[0]) / (g[2] + 1); g[1] = (g[1] * g[2] + d[1]) / (g[2] + 1); g[2]++; }
    else groups.push([d[0], d[1], 1]);
  }
  return groups.map(g => [g[0], g[1]]);
}
/* pts: [[x, y, angle mod π]], dots: [[x, y]] */
function normalize(pts, dots) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const p of pts) { const x = p[0], y = p[1]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
  const s = Math.min((GW - 2 * PAD) / w, (GH - 2 * PAD) / h);
  const ox = (GW - w * s) / 2 - x0 * s, oy = (GH - h * s) / 2 - y0 * s;
  const P = pts.map(p => [p[0] * s + ox, p[1] * s + oy, p[2]]);
  const D = groupDots(dots.map(([x, y]) => [x * s + ox, y * s + oy]), GH * 0.16);
  // one distance map per orientation bin (directional chamfer)
  const dts = [];
  for (let b = 0; b < NB; b++) {
    const c = b * Math.PI / NB, grid = new Uint8Array(GW * GH); let any = false;
    for (const p of P) {
      let d = Math.abs(p[2] - c) % Math.PI; d = Math.min(d, Math.PI - d);
      if (d > Math.PI / NB * 0.75) continue;
      const xi = Math.round(p[0]), yi = Math.round(p[1]); if (xi >= 0 && yi >= 0 && xi < GW && yi < GH) { grid[yi * GW + xi] = 1; any = true; }
    }
    const dt = new Uint8Array(GW * GH);
    if (!any) dt.fill(255);
    else { const d2 = E._edt(grid, GW, GH, false).d2; for (let i = 0; i < dt.length; i++) dt[i] = Math.min(255, Math.round(Math.sqrt(d2[i]) * 8)); }
    dts.push(dt);
  }
  const step = Math.max(1, Math.floor(P.length / 300));
  const Ps = []; for (let i = 0; i < P.length; i += step) Ps.push(P[i]);
  return { P: Ps, D, dts, aspect: w / h, prof: profile(pts, x0, y0, w, h) };
}
/* column profile for word-spotting DTW: per column, upper and lower contour, ink amount, stroke directions */
const CH = 32;
function profile(pts, x0, y0, w, h) {
  const Wc = Math.max(4, Math.min(110, Math.round(CH * w / h)));
  const sx = (Wc - 1) / w, sy = (CH - 1) / h;
  const up = new Float32Array(Wc).fill(9), lo = new Float32Array(Wc).fill(-9), cnt = new Float32Array(Wc), hb = new Float32Array(Wc * NB);
  const seen = new Uint8Array(Wc * CH);
  for (const p of pts) {
    const c = Math.round((p[0] - x0) * sx), yy = Math.round((p[1] - y0) * sy);
    const y = yy / (CH - 1);
    if (y < up[c]) up[c] = y; if (y > lo[c]) lo[c] = y;
    const k = c * CH + yy; if (!seen[k]) { seen[k] = 1; cnt[c]++; }
    const b = Math.round(p[2] / (Math.PI / NB)) % NB; hb[c * NB + b]++;
  }
  const F = [];
  for (let c = 0; c < Wc; c++) {
    const n = hb[c * NB] + hb[c * NB + 1] + hb[c * NB + 2] + hb[c * NB + 3];
    F.push(n ? [up[c], lo[c], Math.min(1, cnt[c] / 6), hb[c * NB] / n, hb[c * NB + 1] / n, hb[c * NB + 2] / n, hb[c * NB + 3] / n] : null);
  }
  return F;
}
function colDist(a, b) {
  if (!a && !b) return 0;
  if (!a || !b) return 0.9;
  return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + 0.6 * Math.abs(a[2] - b[2]) + 0.35 * (Math.abs(a[3] - b[3]) + Math.abs(a[4] - b[4]) + Math.abs(a[5] - b[5]) + Math.abs(a[6] - b[6]));
}
function dtw(A, B) {
  const n = A.length, m = B.length, band = Math.max(4, Math.ceil(0.25 * Math.max(n, m)) + Math.abs(n - m));
  let prev = new Float32Array(m + 1).fill(1e9), cur = new Float32Array(m + 1);
  prev[0] = 0;
  for (let i = 1; i <= n; i++) {
    cur.fill(1e9);
    const jc = Math.round(i * m / n), j0 = Math.max(1, jc - band), j1 = Math.min(m, jc + band);
    for (let j = j0; j <= j1; j++) cur[j] = colDist(A[i - 1], B[j - 1]) + Math.min(prev[j - 1], prev[j] + 0.05, cur[j - 1] + 0.05);
    const t = prev; prev = cur; cur = t;
  }
  return prev[m] / Math.max(n, m);
}
function dtAt(dt, x, y) {
  const cx = Math.min(GW - 1.001, Math.max(0, x)), cy = Math.min(GH - 1.001, Math.max(0, y));
  const out = Math.hypot(x - cx, y - cy);
  const xi = Math.floor(cx), yi = Math.floor(cy), fx = cx - xi, fy = cy - yi, i = yi * GW + xi;
  return out + (dt[i] * (1 - fx) * (1 - fy) + dt[i + 1] * fx * (1 - fy) + dt[i + GW] * (1 - fx) * fy + dt[i + GW + 1] * fx * fy) / 8;
}
function dirDist(T, x, y, a) {
  let best = 1e9;
  for (let b = 0; b < NB; b++) {
    let d = Math.abs(a - b * Math.PI / NB) % Math.PI; d = Math.min(d, Math.PI - d);
    const v = dtAt(T.dts[b], x, y) + LAMBDA * d;
    if (v < best) best = v;
  }
  return best;
}
/* principal direction of skeleton pixels around each pixel */
function skelAngles(pix, W, img) {
  return pix.map(p => {
    const x = p % W, y = (p / W) | 0; let n = 0, sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0;
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const q = p + dy * W + dx; if (q < 0 || q >= img.length || !img[q]) continue; n++; sx += dx; sy += dy; sxx += dx * dx; syy += dy * dy; sxy += dx * dy; }
    if (n < 2) return 0;
    const mx = sx / n, my = sy / n; const cxx = sxx / n - mx * mx, cyy = syy / n - my * my, cxy = sxy / n - mx * my;
    let a = 0.5 * Math.atan2(2 * cxy, cxx - cyy); if (a < 0) a += Math.PI; return a;
  });
}

function buildTemplate(word, font) {
  const S = 64;
  mc.font = E.fontStr(font, S); mc.direction = 'rtl';
  const m = mc.measureText(word);
  const asc = m.actualBoundingBoxAscent || S * 0.8, desc = m.actualBoundingBoxDescent || S * 0.3;
  const W = Math.ceil(m.width + S * 0.9), H = Math.ceil(asc + desc + S * 0.7);
  const d0 = { text: word, x: W - S * 0.45, y: S * 0.35 + asc };
  const full = E._bin(E._renderMask(W, H, [d0], font, S));
  const bare = E._bin(E._renderMask(W, H, [{ ...d0, text: E.dotless(E.stripMarks(word)) }], font, S));
  let bareN = 0, cover = 0;
  const df = E._dilate(full, W, H, 2);
  for (let i = 0; i < bare.length; i++) if (bare[i]) { bareN++; if (df[i]) cover++; }
  let rasm = full, dots = [];
  if (bareN > 0 && cover / bareN > 0.97) {
    rasm = bare;
    const db = E._dilate(bare, W, H, 2), dm = new Uint8Array(W * H);
    for (let i = 0; i < dm.length; i++) dm[i] = full[i] && !db[i] ? 1 : 0;
    dots = E._components(dm, W, H).comps.filter(c => c.area >= 4).map(c => [c.cx, c.cy]);
  }
  const parts = E._components(rasm, W, H).comps.filter(c => c.area >= 25).length;
  const img = rasm.slice();
  const pix = E._thin(img, W, H);
  if (pix.length < 2) return null;
  const ang = skelAngles(pix, W, img);
  const t = normalize(pix.map((p, i) => [p % W, (p / W) | 0, ang[i]]), dots);
  t.parts = parts;
  return t;
}
function get(word, font) {
  const key = font.family + '|' + word;
  if (!R.cache.has(key)) R.cache.set(key, buildTemplate(word, font));
  return R.cache.get(key);
}

/* split strokes into letter bodies and dots */
R.split = function (strokes) {
  const info = strokes.map(s => {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, len = 0;
    s.pts.forEach((p, i) => { if (p.x < x0) x0 = p.x; if (p.x > x1) x1 = p.x; if (p.y < y0) y0 = p.y; if (p.y > y1) y1 = p.y; if (i) len += Math.hypot(p.x - s.pts[i - 1].x, p.y - s.pts[i - 1].y); });
    return { x0, y0, x1, y1, len, md: Math.max(x1 - x0, y1 - y0) };
  });
  let X0 = 1e9, Y0 = 1e9, X1 = -1e9, Y1 = -1e9;
  for (const b of info) { X0 = Math.min(X0, b.x0); Y0 = Math.min(Y0, b.y0); X1 = Math.max(X1, b.x1); Y1 = Math.max(Y1, b.y1); }
  const ref = Math.max(X1 - X0, Y1 - Y0, 1);
  const biggest = Math.max(...info.map(b => b.md));
  let isDot = info.map(b => b.md < 0.15 * ref && b.md < 0.45 * biggest && (b.len < 0.32 * ref || b.len < 3.2 * b.md));
  if (isDot.every(Boolean)) isDot = isDot.map(() => false);
  // short straight dashes are often two or three dots written in one go: ambiguous
  const amb = info.map((b, i) => !isDot[i] && b.md < 0.26 * ref && b.md < 0.5 * biggest && b.len < 1.45 * b.md + 2);
  return { isDot, amb, info, box: { x0: X0, y0: Y0, x1: X1, y1: Y1, ref } };
};
function sample(strokes, asDots) {
  if (!strokes.length) return null;
  const sp0 = R.split(strokes), box = sp0.box;
  const isDot = asDots ? sp0.isDot.map((d, i) => d || sp0.amb[i]) : sp0.isDot;
  const sp = box.ref / 240;
  const pts = [], dots = [];
  let parts = 0;
  strokes.forEach((s, i) => {
    if (isDot[i]) { let sx = 0, sy = 0; for (const p of s.pts) { sx += p.x; sy += p.y; } dots.push([sx / s.pts.length, sy / s.pts.length]); return; }
    parts++;
    const P = s.pts, rs = [[P[0].x, P[0].y]];
    for (let k = 1; k < P.length; k++) {
      const a = P[k - 1], b = P[k], d = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(1, Math.ceil(d / sp));
      if (d < 1e-6) continue;
      for (let j = 1; j <= n; j++) rs.push([a.x + (b.x - a.x) * j / n, a.y + (b.y - a.y) * j / n]);
    }
    for (let k = 0; k < rs.length; k++) {
      const a = rs[Math.max(0, k - 3)], b = rs[Math.min(rs.length - 1, k + 3)];
      let ang = Math.atan2(b[1] - a[1], b[0] - a[0]); if (ang < 0) ang += Math.PI; if (ang >= Math.PI) ang -= Math.PI;
      pts.push([rs[k][0], rs[k][1], ang]);
    }
  });
  if (pts.length < 2) return null;
  const u = normalize(pts, dots);
  u.parts = parts;
  return u;
}
function score(u, t) {
  let a = 0; for (const p of u.P) a += Math.min(14, dirDist(t, p[0], p[1], p[2])); a /= u.P.length;
  let b = 0; for (const p of t.P) b += Math.min(14, dirDist(u, p[0], p[1], p[2])); b /= t.P.length;
  const ch = 0.45 * a + 0.55 * b + 0.4 * Math.max(0, (t.parts || 1) - u.parts);
  const asp = 2.2 * Math.abs(Math.log(u.aspect / t.aspect));
  let dd = 0;
  if (u.D.length || t.D.length) {
    const near = (p, set) => set.length ? Math.min(...set.map(q => Math.hypot(p[0] - q[0], p[1] - q[1]))) : 9;
    const m1 = u.D.length ? u.D.reduce((s, p) => s + Math.min(12, near(p, t.D)), 0) / u.D.length : 9;
    const m2 = t.D.length ? t.D.reduce((s, p) => s + Math.min(12, near(p, u.D)), 0) / t.D.length : 9;
    dd = 0.12 * (m1 + m2) + 0.45 * Math.min(3, Math.abs(u.D.length - t.D.length));
  }
  return ch + asp + dd + R.alpha * dtw(u.prof, t.prof);
}
R.alpha = 6;

R.setVocab = function (words, fonts) { R.vocab = [...new Set(words)]; R.fonts = fonts; R.warmed = 0; };
/* build templates in the background, a slice at a time */
R.warm = function () {
  const jobs = [];
  for (const w of R.vocab) for (const f of R.fonts) jobs.push([w, f]);
  let i = 0;
  const slice = () => {
    const t0 = performance.now();
    while (i < jobs.length && performance.now() - t0 < 10) { get(jobs[i][0], jobs[i][1]); i++; }
    R.warmed = i / jobs.length;
    if (i < jobs.length) setTimeout(slice, 16);
  };
  slice();
};
/* returns [{word, score}] best first */
R.recognize = function (strokes, k) {
  const u = sample(strokes);
  if (!u) return [];
  const us = [u];
  if (R.split(strokes).amb.some(Boolean)) { const u2 = sample(strokes, true); if (u2) us.push(u2); }
  const best = new Map();
  for (const w of R.vocab) for (const f of R.fonts) {
    const t = get(w, f); if (!t) continue;
    let s = 1e9;
    for (const v of us) { if (Math.abs(Math.log(v.aspect / t.aspect)) > 1.9) continue; const sv = score(v, t); if (sv < s) s = sv; }
    if (s >= 1e9) continue;
    const b = best.get(w); if (!b || s < b.score) best.set(w, { word: w, score: s, font: f.family });
  }
  return [...best.values()].sort((a, b) => a.score - b.score).slice(0, k || 5);
};
R._sample = sample; R._template = get; R._score = score;
window.QalamRecognizer = R;
})();
