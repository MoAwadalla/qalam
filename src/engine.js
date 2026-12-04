/* Qalam ink engine
   font glyphs → rasm / iʿjām (dots) / tashkīl (vowels) → skeleton → right-to-left pen order → ink
   All work happens on plain typed arrays so it runs in any browser without libraries. */
(function () {
'use strict';
const E = {};

/* ───────────── Arabic text utilities ───────────── */
const MARK_RE = /[ؐ-ًؚ-ٰٟۖ-ۜ۟-۪ۤۧۨ-ۭ]/;
const isMark = ch => MARK_RE.test(ch);
const RJ = new Set([...'اأإآٱدذرزوؤةژڈڑۀےۓۃ']);
function isLetter(ch) {
  if (!ch) return false;
  const c = ch.codePointAt(0);
  return (c >= 0x0620 && c <= 0x064A) || (c >= 0x066E && c <= 0x06D3) || c === 0x06D5 || (c >= 0x06EE && c <= 0x06FF) || c === 0x0640;
}
function joinType(ch) { if (!isLetter(ch) || ch === 'ء') return 'U'; return RJ.has(ch) ? 'R' : 'D'; }
E.isMark = isMark;
E.isLetter = isLetter;
E.hasArabic = s => /[ؠ-يٮ-ۓ]/.test(s);
E.hasMarks = s => [...s].some(isMark);
E.stripMarks = s => [...s].filter(c => !isMark(c)).join('');

E.forms = function (text) {
  const chars = [...text];
  const li = [];
  chars.forEach((c, i) => { if (!isMark(c)) li.push(i); });
  const formAt = new Array(chars.length).fill(null);
  for (let k = 0; k < li.length; k++) {
    const i = li[k], ch = chars[i];
    if (!isLetter(ch)) continue;
    const t = joinType(ch);
    const prev = k > 0 ? chars[li[k - 1]] : null, next = k < li.length - 1 ? chars[li[k + 1]] : null;
    const jp = t !== 'U' && joinType(prev) === 'D';
    const jn = t === 'D' && (joinType(next) === 'D' || joinType(next) === 'R');
    formAt[i] = jp && jn ? 'medial' : jp ? 'final' : jn ? 'initial' : 'isolated';
  }
  return { chars, formAt };
};

const DL = { 'ب': 'ٮ', 'ت': 'ٮ', 'ث': 'ٮ', 'پ': 'ٮ', 'ٹ': 'ٮ', 'ج': 'ح', 'خ': 'ح', 'چ': 'ح', 'ذ': 'د', 'ڈ': 'د', 'ز': 'ر', 'ژ': 'ر', 'ڑ': 'ر',
  'ش': 'س', 'ض': 'ص', 'ظ': 'ط', 'غ': 'ع', 'ف': 'ڡ', 'ڤ': 'ڡ', 'ة': 'ه', 'ۃ': 'ه', 'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ٱ': 'ا', 'ؤ': 'و' };
const DLP = { 'ن': ['ٮ', 'ں'], 'ي': ['ٮ', 'ى'], 'ی': ['ٮ', 'ی'], 'ق': ['ڡ', 'ٯ'], 'ئ': ['ٮ', 'ى'] };
E.dotless = function (text) {
  const { chars, formAt } = E.forms(text);
  return chars.map((c, i) => {
    if (DL[c]) return DL[c];
    if (DLP[c]) { const f = formAt[i]; return (f === 'initial' || f === 'medial') ? DLP[c][0] : DLP[c][1]; }
    return c;
  }).join('');
};

/* Kashīda: stretch the connection into the last letter of the longest word. */
E.kashida = function (text, k) {
  if (!k) return text;
  const words = text.split(' ');
  let best = -1, bestLen = 2;
  words.forEach((w, i) => { const n = [...E.stripMarks(w)].length; if (n > bestLen) { bestLen = n; best = i; } });
  if (best < 0) return text;
  const w = words[best];
  const { chars, formAt } = E.forms(w);
  let pos = -1;
  for (let i = 0; i < chars.length; i++) {
    const f = formAt[i];
    if (f !== 'initial' && f !== 'medial') continue;
    let j = i + 1; while (j < chars.length && isMark(chars[j])) j++;
    if (j >= chars.length) continue;
    const nxt = chars[j];
    if (chars[i] === 'ل' && 'اأإآٱ'.includes(nxt)) continue; // keep lām-alif whole
    if (chars[i] === 'ـ' || nxt === 'ـ') continue;
    pos = j; // insert before the next letter (after this letter's marks)
  }
  if (pos < 0) return text;
  chars.splice(pos, 0, 'ـ'.repeat(k));
  words[best] = chars.join('');
  return words.join(' ');
};

/* ───────────── small helpers ───────────── */
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
E.rng = mulberry32;
const NT = 256;
const NOISE = (function () {
  const tab = new Float32Array(NT * NT), r = mulberry32(1337);
  let amp = 1, tot = 0;
  for (const cells of [4, 8, 16, 32, 64]) {
    const g = new Float32Array(cells * cells); for (let i = 0; i < g.length; i++) g[i] = r();
    const step = NT / cells;
    for (let y = 0; y < NT; y++) {
      const gy = y / step, y0 = Math.floor(gy), fy = gy - y0, sy = fy * fy * (3 - 2 * fy), y1 = (y0 + 1) % cells;
      for (let x = 0; x < NT; x++) {
        const gx = x / step, x0 = Math.floor(gx), fx = gx - x0, sx = fx * fx * (3 - 2 * fx), x1 = (x0 + 1) % cells;
        const a = g[y0 * cells + x0], b = g[y0 * cells + x1], c = g[y1 * cells + x0], d = g[y1 * cells + x1];
        tab[y * NT + x] += amp * (a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy);
      }
    }
    tot += amp; amp *= 0.55;
  }
  let mn = 1e9, mx = -1e9; for (let i = 0; i < tab.length; i++) { tab[i] /= tot; mn = Math.min(mn, tab[i]); mx = Math.max(mx, tab[i]); }
  for (let i = 0; i < tab.length; i++) tab[i] = (tab[i] - mn) / (mx - mn);
  return tab;
})();
const H1 = (function () { const r = mulberry32(2024), t = new Float32Array(1024); for (let i = 0; i < 1024; i++) t[i] = r(); return t; })();
/* 1D value noise with one feature per unit: used for the split-nib streaks */
function n1(u) { const i = Math.floor(u), f = u - i, a = H1[i & 1023], b = H1[(i + 1) & 1023]; return a + (b - a) * f * f * (3 - 2 * f); }
function n2(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const x0 = xi & 255, y0 = yi & 255, x1 = (x0 + 1) & 255, y1 = (y0 + 1) & 255;
  const a = NOISE[y0 * NT + x0], b = NOISE[y0 * NT + x1], c = NOISE[y1 * NT + x0], d = NOISE[y1 * NT + x1];
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
E.noise = n2;
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
E.smooth = smooth;

function makeCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
E.makeCanvas = makeCanvas;

/* ───────────── distance transforms ───────────── */
const BIG = 1e20;
function edt1d(f, d, v, z, n, arg) {
  let k = 0; v[0] = 0; z[0] = -BIG; z[1] = BIG;
  for (let q = 1; q < n; q++) {
    let s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
    while (s <= z[k]) { k--; s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); }
    k++; v[k] = q; z[k] = s; z[k + 1] = BIG;
  }
  k = 0;
  for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; const dq = q - v[k]; d[q] = dq * dq + f[v[k]]; if (arg) arg[q] = v[k]; }
}
/* squared distance to nearest site (site[i] truthy). If wantIdx, also nearest site pixel index. */
function edt2d(site, W, H, wantIdx) {
  const n = Math.max(W, H);
  const f = new Float64Array(n), d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1), arg = new Int32Array(n);
  const g = new Float64Array(W * H);
  const rowOf = wantIdx ? new Int32Array(W * H) : null;
  for (let x = 0; x < W; x++) {
    for (let y = 0; y < H; y++) f[y] = site[y * W + x] ? 0 : BIG;
    edt1d(f, d, v, z, H, wantIdx ? arg : null);
    for (let y = 0; y < H; y++) { g[y * W + x] = d[y]; if (wantIdx) rowOf[y * W + x] = arg[y]; }
  }
  const out = new Float32Array(W * H);
  const idx = wantIdx ? new Int32Array(W * H) : null;
  for (let y = 0; y < H; y++) {
    const o = y * W;
    for (let x = 0; x < W; x++) f[x] = g[o + x];
    edt1d(f, d, v, z, W, wantIdx ? arg : null);
    for (let x = 0; x < W; x++) {
      out[o + x] = d[x];
      if (wantIdx) { const sx = arg[x]; idx[o + x] = rowOf[o + sx] * W + sx; }
    }
  }
  return { d2: out, idx };
}

function dilate(mask, W, H, r) {
  if (r <= 0) return mask;
  const { d2 } = edt2d(mask, W, H, false);
  const out = new Uint8Array(W * H), rr = r * r + 0.01;
  for (let i = 0; i < out.length; i++) out[i] = d2[i] <= rr ? 1 : 0;
  return out;
}

function components(mask, W, H) {
  const lab = new Int32Array(W * H).fill(-1);
  const comps = [];
  const stack = new Int32Array(W * H);
  for (let i = 0; i < W * H; i++) {
    if (!mask[i] || lab[i] >= 0) continue;
    const id = comps.length; let sp = 0; stack[sp++] = i; lab[i] = id;
    let area = 0, x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1, sx = 0, sy = 0;
    while (sp) {
      const p = stack[--sp]; area++;
      const x = p % W, y = (p / W) | 0; sx += x; sy += y;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
        const q = yy * W + xx; if (mask[q] && lab[q] < 0) { lab[q] = id; stack[sp++] = q; }
      }
    }
    comps.push({ id, area, x0, y0, x1, y1, cx: sx / area, cy: sy / area });
  }
  return { lab, comps };
}

/* ───────────── thinning (Zhang–Suen + staircase cleanup) ───────────── */
function thin(img, W, H) {
  let list = [];
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (img[i]) list.push(i); }
  for (let x = 0; x < W; x++) { img[x] = 0; img[(H - 1) * W + x] = 0; }
  for (let y = 0; y < H; y++) { img[y * W] = 0; img[y * W + W - 1] = 0; }
  const del = [];
  let changed = true, iter = 0;
  while (changed && iter < 300) {
    changed = false; iter++;
    for (let sub = 0; sub < 2; sub++) {
      del.length = 0;
      for (let k = 0; k < list.length; k++) {
        const p = list[k]; if (!img[p]) continue;
        const p2 = img[p - W], p3 = img[p - W + 1], p4 = img[p + 1], p5 = img[p + W + 1], p6 = img[p + W], p7 = img[p + W - 1], p8 = img[p - 1], p9 = img[p - W - 1];
        const B = p2 + p3 + p4 + p5 + p6 + p7 + p8 + p9; if (B < 2 || B > 6) continue;
        const A = (p2 === 0 && p3 === 1) + (p3 === 0 && p4 === 1) + (p4 === 0 && p5 === 1) + (p5 === 0 && p6 === 1) + (p6 === 0 && p7 === 1) + (p7 === 0 && p8 === 1) + (p8 === 0 && p9 === 1) + (p9 === 0 && p2 === 1);
        if (A !== 1) continue;
        if (sub === 0) { if (p2 * p4 * p6 || p4 * p6 * p8) continue; }
        else { if (p2 * p4 * p8 || p2 * p6 * p8) continue; }
        del.push(p);
      }
      for (let k = 0; k < del.length; k++) img[del[k]] = 0;
      if (del.length) changed = true;
    }
    if (iter % 2 === 0) list = list.filter(p => img[p]);
  }
  list = list.filter(p => img[p]);
  // remove staircase corners (simple points with an orthogonal neighbour pair)
  for (let k = 0; k < list.length; k++) {
    const p = list[k]; if (!img[p]) continue;
    const N = img[p - W], NE = img[p - W + 1], Ee = img[p + 1], SE = img[p + W + 1], S = img[p + W], SW = img[p + W - 1], Wn = img[p - 1], NW = img[p - W - 1];
    const B = N + NE + Ee + SE + S + SW + Wn + NW; if (B < 2) continue;
    if (!((N && Ee) || (Ee && S) || (S && Wn) || (Wn && N))) continue;
    const x = [Ee, NE, N, NW, Wn, SW, S, SE].map(v => 1 - v); x.push(x[0], x[1]);
    let nc = 0; for (const j of [0, 2, 4, 6]) nc += x[j] - x[j] * x[j + 1] * x[j + 2];
    if (nc === 1) img[p] = 0;
  }
  return list.filter(p => img[p]);
}

/* ───────────── skeleton → graph ───────────── */
const NB8 = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]];
function skelGraph(sk, pix, W, H) {
  const nb = (p) => { const out = []; const x = p % W, y = (p / W) | 0; for (const [dx, dy] of NB8) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; const q = yy * W + xx; if (sk[q]) out.push(q); } return out; };
  const deg = new Map();
  for (const p of pix) deg.set(p, nb(p).length);
  const nodeOf = new Map();
  const nodes = [];
  // cluster junctions; endpoints are single nodes
  for (const p of pix) {
    if (nodeOf.has(p)) continue;
    const dg = deg.get(p);
    if (dg === 2) continue;
    const id = nodes.length; const members = [p]; nodeOf.set(p, id);
    if (dg >= 3) {
      const st = [p];
      while (st.length) { const q = st.pop(); for (const r of nb(q)) if (!nodeOf.has(r) && deg.get(r) >= 3) { nodeOf.set(r, id); members.push(r); st.push(r); } }
    }
    nodes.push({ id, pix: members, p: members[0] });
  }
  const edges = []; const visited = new Set(); const seenPair = new Set();
  for (const nd of nodes) {
    for (const p of nd.pix) {
      for (const q of nb(p)) {
        const qn = nodeOf.get(q);
        if (qn === nd.id) continue;
        if (qn !== undefined) { const key = Math.min(p, q) + ':' + Math.max(p, q); if (!seenPair.has(key)) { seenPair.add(key); edges.push({ a: nd.id, b: qn, pts: [p, q] }); } continue; }
        if (visited.has(q)) continue;
        const pts = [p, q]; visited.add(q);
        let prev = p, cur = q, ok = false;
        for (let guard = 0; guard < 200000; guard++) {
          let next = -1;
          for (const r of nb(cur)) { if (r === prev) continue; if (nodeOf.has(r)) { if (nodeOf.get(r) === nd.id && pts.length <= 3) continue; next = r; break; } if (!visited.has(r)) next = r; }
          if (next < 0) break;
          if (nodeOf.has(next)) { pts.push(next); edges.push({ a: nd.id, b: nodeOf.get(next), pts }); ok = true; break; }
          visited.add(next); pts.push(next); prev = cur; cur = next;
        }
        if (!ok && pts.length > 2) { // dangling chain (should be rare): end it as an endpoint node
          const id = nodes.length; nodes.push({ id, pix: [pts[pts.length - 1]], p: pts[pts.length - 1] }); nodeOf.set(pts[pts.length - 1], id);
          edges.push({ a: nd.id, b: id, pts });
        }
      }
    }
  }
  // single-pixel skeletons (tiny dots)
  for (const nd of nodes) if (nd.pix.length === 1 && deg.get(nd.p) === 0) edges.push({ a: nd.id, b: nd.id, pts: [nd.p] });
  // node-less cycles
  for (const p of pix) {
    if (nodeOf.has(p) || visited.has(p)) continue;
    const id = nodes.length; nodes.push({ id, pix: [p], p }); nodeOf.set(p, id);
    const pts = [p]; let prev = -1, cur = p;
    for (let guard = 0; guard < 200000; guard++) {
      let next = -1; for (const r of nb(cur)) { if (r === prev) continue; if (r === p && pts.length > 3) { next = p; break; } if (!visited.has(r) && !nodeOf.has(r)) { next = r; break; } }
      if (next < 0) break;
      if (next === p) { pts.push(p); break; }
      visited.add(next); pts.push(next); prev = cur; cur = next;
    }
    if (pts[pts.length - 1] !== p) { const end = pts[pts.length - 1]; const id2 = nodes.length; nodes.push({ id: id2, pix: [end], p: end }); nodeOf.set(end, id2); edges.push({ a: id, b: id2, pts }); }
    else edges.push({ a: id, b: id, pts });
  }
  return { nodes, edges };
}

function pruneSpurs(g, hwAt, minLen) {
  for (let pass = 0; pass < 2; pass++) {
    const deg = new Array(g.nodes.length).fill(0);
    for (const e of g.edges) { if (e.dead) continue; deg[e.a]++; deg[e.b]++; }
    for (const e of g.edges) {
      if (e.dead || e.a === e.b) continue;
      const da = deg[e.a], db = deg[e.b];
      if (!((da === 1 && db >= 3) || (db === 1 && da >= 3))) continue;
      const j = da >= 3 ? g.nodes[e.a].p : g.nodes[e.b].p;
      if (e.pts.length < Math.max(minLen, hwAt(j) * 1.05)) { e.dead = true; deg[e.a]--; deg[e.b]--; }
    }
  }
  g.edges = g.edges.filter(e => !e.dead);
}

/* order one connected skeleton component as a pen path (DFS that writes right→left, teeth on the way) */
function traverse(g, compEdges, W, em, firstLetter) {
  const X = p => p % W, Y = p => (p / W) | 0;
  // choose start pixel: the rightmost-top point, unless the first letter has a clearly higher stem top (lām, alif, kāf…)
  let best = -1, bs = -1e18, xmax = -1;
  for (const ei of compEdges) for (const p of g.edges[ei].pts) { const s = X(p) - 0.35 * Y(p); if (s > bs) { bs = s; best = p; } if (X(p) > xmax) xmax = X(p); }
  const edges = compEdges.map(ei => g.edges[ei]);
  {
    const dg = new Map(); for (const e of edges) { dg.set(e.a, (dg.get(e.a) || 0) + 1); dg.set(e.b, (dg.get(e.b) || 0) + 1); }
    let ep = -1;
    const lo = firstLetter ? firstLetter.x0 - 0.06 * em : xmax - 0.35 * em, hi = firstLetter ? firstLetter.x1 + 0.06 * em : xmax + 1;
    for (const [n, d] of dg) { if (d !== 1) continue; const p = g.nodes[n].p; if (X(p) < lo || X(p) > hi) continue; if (ep < 0 || Y(p) < Y(ep)) ep = p; }
    if (ep >= 0 && Y(best) - Y(ep) > 0.3 * em) best = ep;
  }
  let startNode = -1;
  for (const e of edges) { if (g.nodes[e.a].pix.includes(best)) { startNode = e.a; break; } if (g.nodes[e.b].pix.includes(best)) { startNode = e.b; break; } }
  if (startNode < 0) {
    for (let k = 0; k < edges.length; k++) {
      const e = edges[k]; const j = e.pts.indexOf(best); if (j <= 0 || j >= e.pts.length - 1) continue;
      const id = g.nodes.length; g.nodes.push({ id, pix: [best], p: best });
      const e1 = { a: e.a, b: id, pts: e.pts.slice(0, j + 1) }, e2 = { a: id, b: e.b, pts: e.pts.slice(j) };
      edges.splice(k, 1, e1, e2); startNode = id; break;
    }
  }
  if (startNode < 0) startNode = edges[0].a;
  const adj = new Map(); const deg = new Map();
  edges.forEach((e, i) => { for (const n of [e.a, e.b]) { if (!adj.has(n)) adj.set(n, []); adj.get(n).push(i); deg.set(n, (deg.get(n) || 0) + 1); } });
  const used = new Uint8Array(edges.length);
  const order = [];
  let jump = false;
  const dirOf = (pts, fromEnd) => {
    const k = Math.min(pts.length - 1, 9);
    let ax, ay, bx, by;
    if (!fromEnd) { ax = X(pts[0]); ay = Y(pts[0]); bx = X(pts[k]); by = Y(pts[k]); }
    else { ax = X(pts[pts.length - 1 - k]); ay = Y(pts[pts.length - 1 - k]); bx = X(pts[pts.length - 1]); by = Y(pts[pts.length - 1]); }
    const dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l];
  };
  const visit = (n, din, depth) => {
    for (;;) {
      let bi = -1, bsc = -1e9, bpts = null, bend = -1;
      for (const ei of adj.get(n) || []) {
        if (used[ei]) continue;
        const e = edges[ei];
        const cands = e.a === e.b ? [e.pts, e.pts.slice().reverse()] : [e.a === n ? e.pts : e.pts.slice().reverse()];
        for (const pts of cands) {
          const other = e.a === n ? e.b : e.a;
          const d = dirOf(pts, false);
          const dead = e.a !== e.b && deg.get(other) === 1;
          let sc;
          if (dead && pts.length < 0.75 * em && d[1] < -0.45) sc = 10 - pts.length / em;
          else sc = 1.0 * (din[0] * d[0] + din[1] * d[1]) + 0.7 * (-d[0]) + 0.25 * d[1];
          if (sc > bsc) { bsc = sc; bi = ei; bpts = pts; bend = other; }
        }
      }
      if (bi < 0) return;
      used[bi] = 1;
      order.push({ pts: bpts, jump });
      jump = false;
      if (depth < 4000) visit(bend, dirOf(bpts, true), depth + 1);
      jump = true;
    }
  };
  visit(startNode, [-0.93, 0.37], 0);
  return order;
}

/* ───────────── layout ───────────── */
function fontStr(f, size) { return `${f.weight || 400} ${size}px "${f.family}"`; }
E.fontStr = fontStr;

function splitLines(words, L, wOf, spW) {
  const n = words.length;
  if (L === 1) return [words];
  const ww = words.map(wOf);
  const lineW = (a, b) => { let s = 0; for (let i = a; i < b; i++) s += ww[i]; return s + spW * (b - a - 1); };
  let best = null, bw = 1e18;
  if (L === 2) { for (let i = 1; i < n; i++) { const m = Math.max(lineW(0, i), lineW(i, n)); if (m < bw) { bw = m; best = [words.slice(0, i), words.slice(i)]; } } }
  else { for (let i = 1; i < n - 1; i++) for (let j = i + 1; j < n; j++) { const m = Math.max(lineW(0, i), lineW(i, j), lineW(j, n)); if (m < bw) { bw = m; best = [words.slice(0, i), words.slice(i, j), words.slice(j)]; } } }
  return best;
}

/* Plan where every word sits. Returns {size, draws:[{text, x(right edge), y(baseline), line, word}], lines:[{y, asc, desc}], wordRanges} */
E.plan = function (text, font, box, opts) {
  const c = makeCanvas(8, 8).getContext('2d');
  c.font = fontStr(font, 100); c.direction = 'rtl';
  const words = text.trim().split(/\s+/).filter(Boolean);
  const spW = c.measureText(' ').width || 25;
  const wOf = w => c.measureText(w).width;
  const maxL = Math.min(opts.maxLines || 3, words.length);
  let best = null;
  for (let L = 1; L <= maxL; L++) {
    const lines = splitLines(words, L, wOf, spW);
    if (!lines) continue;
    const ms = lines.map(ws => { const s = ws.join(' '); const m = c.measureText(s); return { ws, w: m.width, asc: m.actualBoundingBoxAscent, desc: m.actualBoundingBoxDescent }; });
    const gap = opts.lineGap * 100;
    let h = 0; ms.forEach((m, i) => { h += m.asc + m.desc + (i ? gap : 0); });
    const mw = Math.max(...ms.map(m => m.w));
    const sc = Math.min(box.w / mw, box.h / h);
    const score = sc * (1 - 0.07 * (L - 1));
    if (!best || score > best.score) best = { score, sc, ms, h, L };
  }
  const size = Math.max(8, Math.min(100 * best.sc, opts.maxSize || 1e9));
  const k = size / 100;
  const draws = [], lines = [], wordRanges = [];
  const blockH = best.h * k;
  let y = box.y + (box.h - blockH) / 2;
  let wi = 0;
  best.ms.forEach((m, li) => {
    if (li) y += opts.lineGap * size;
    const base = y + m.asc * k;
    lines.push({ y: base, asc: m.asc * k, desc: m.desc * k });
    const lw = m.w * k;
    let xr = opts.align === 'left' ? box.x + lw : opts.align === 'right' ? box.x + box.w : box.x + box.w / 2 + lw / 2;
    for (const w of m.ws) {
      const ww = wOf(w) * k;
      const letters = [];
      { const { chars, formAt } = E.forms(w); let prev = 0;
        for (let i = 0; i < chars.length; i++) {
          if (isMark(chars[i])) continue;
          let j = i + 1; while (j < chars.length && isMark(chars[j])) j++;
          const pre = chars.slice(0, j).join('') + ((formAt[i] === 'initial' || formAt[i] === 'medial') ? '\u200D' : '');
          const wd = c.measureText(pre).width * k;
          letters.push({ x0: xr - wd, x1: xr - prev, ch: chars[i] }); prev = wd;
        } }
      draws.push({ text: w, x: xr, y: base, line: li, word: wi, letters });
      wordRanges.push({ x0: xr - ww, x1: xr, line: li });
      xr -= ww + spW * k; wi++;
    }
    y = base + m.desc * k;
  });
  return { size, draws, lines, wordRanges };
};

function renderMask(W, H, draws, font, size, xform) {
  const cv = makeCanvas(W, H), c = cv.getContext('2d', { willReadFrequently: true });
  c.fillStyle = '#fff'; c.font = fontStr(font, size); c.direction = 'rtl'; c.textAlign = 'right'; c.textBaseline = 'alphabetic';
  for (const d of draws) c.fillText(d.text, d.x, d.y);
  const data = c.getImageData(0, 0, W, H).data;
  const a = new Uint8Array(W * H);
  for (let i = 0; i < a.length; i++) a[i] = data[i * 4 + 3];
  return a;
}

/* dot (nuqṭa) size and alif height for a font at a size: used by the mashq grid */
const metricCache = new Map();
E.metrics = function (font, size) {
  const key = font.family + font.weight;
  if (!metricCache.has(key)) {
    const S = 200, W = 400, H = 400;
    const d1 = [{ text: 'ب', x: 300, y: 260 }];
    const full = renderMask(W, H, d1, font, S), bare = renderMask(W, H, [{ text: 'ٮ', x: 300, y: 260 }], font, S);
    const bd = dilate(bin(bare), W, H, 2);
    let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1, cnt = 0;
    for (let i = 0; i < full.length; i++) if (full[i] > 127 && !bd[i]) { const x = i % W, y = (i / W) | 0; cnt++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const c = makeCanvas(8, 8).getContext('2d'); c.font = fontStr(font, S);
    const alif = c.measureText('ا').actualBoundingBoxAscent;
    const dotH = cnt > 20 ? (y1 - y0 + 1) : S * 0.12, dotW = cnt > 20 ? (x1 - x0 + 1) : S * 0.12;
    metricCache.set(key, { dotH: dotH / S, dotW: dotW / S, alif: alif / S });
  }
  const m = metricCache.get(key);
  return { dotH: m.dotH * size, dotW: m.dotW * size, alif: m.alif * size, ratio: m.alif / m.dotH };
};
function bin(a) { const b = new Uint8Array(a.length); for (let i = 0; i < a.length; i++) b[i] = a[i] > 127 ? 1 : 0; return b; }

/* ───────────── scene build: masks → layers → skeleton → order ───────────── */
/* spec: {text, font, W, H, plan:{draws,...,size}, tashkil:bool} */
E.build = function (spec) {
  const { W, H, font } = spec;
  const plan = spec.plan, size = plan.size;
  const text = spec.text;
  const withMarks = spec.tashkil && E.hasMarks(text);
  const mapDraws = fn => plan.draws.map(d => ({ ...d, text: fn(d.text) }));
  const noH = mapDraws(E.stripMarks);
  const aFull = renderMask(W, H, withMarks ? plan.draws : noH, font, size);
  const aNoH = withMarks ? renderMask(W, H, noH, font, size) : aFull;
  const aBare = renderMask(W, H, mapDraws(t => E.dotless(E.stripMarks(t))), font, size);
  const mFull = bin(aFull), mNoH = withMarks ? bin(aNoH) : mFull, mBare = bin(aBare);
  const r = Math.max(1, Math.round(size * 0.008));
  const cat = new Uint8Array(W * H);
  for (let i = 0; i < cat.length; i++) if (mFull[i]) cat[i] = 1;
  const minArea = Math.max(6, size * size * 0.00012);
  const maxDim = size * 0.42;
  // tashkīl layer
  if (withMarks) {
    const dn = dilate(mNoH, W, H, r);
    const hm = new Uint8Array(W * H); for (let i = 0; i < hm.length; i++) hm[i] = mFull[i] && !dn[i] ? 1 : 0;
    const { lab, comps } = components(hm, W, H);
    const ok = comps.map(c => c.area >= minArea && Math.max(c.x1 - c.x0, c.y1 - c.y0) < maxDim);
    for (let i = 0; i < hm.length; i++) if (hm[i] && ok[lab[i]]) cat[i] = 3;
  }
  // iʿjām layer (dots, hamza, madda)
  let bareCover = 0, bareCnt = 0, noHCnt = 0;
  const dnFull = dilate(mNoH, W, H, r);
  for (let i = 0; i < mBare.length; i++) { if (mBare[i]) { bareCnt++; if (dnFull[i]) bareCover++; } if (mNoH[i]) noHCnt++; }
  const trusted = bareCnt > 0 && bareCover / bareCnt > 0.975 && bareCnt > 0.6 * noHCnt;
  if (trusted) {
    const db = dilate(mBare, W, H, r);
    const dm = new Uint8Array(W * H); for (let i = 0; i < dm.length; i++) dm[i] = mNoH[i] && !db[i] && cat[i] === 1 ? 1 : 0;
    const { lab, comps } = components(dm, W, H);
    const ok = comps.map(c => c.area >= minArea && Math.max(c.x1 - c.x0, c.y1 - c.y0) < maxDim);
    for (let i = 0; i < dm.length; i++) if (dm[i] && ok[lab[i]]) cat[i] = 2;
  } else {
    // heuristic: small pieces that stay off the baseline are dots
    const rm = new Uint8Array(W * H); for (let i = 0; i < rm.length; i++) rm[i] = cat[i] === 1 ? 1 : 0;
    const { lab, comps } = components(rm, W, H);
    const bands = plan.lines.map(l => [l.y - size * 0.06, l.y + size * 0.03]);
    const ok = comps.map(c => {
      const md = Math.max(c.x1 - c.x0, c.y1 - c.y0); if (md > size * 0.26 || c.area < minArea * 0.5) return false;
      return !bands.some(([a, b]) => c.y1 >= a && c.y0 <= b);
    });
    for (let i = 0; i < rm.length; i++) if (rm[i] && ok[lab[i]]) cat[i] = 2;
  }
  // a little speck cleanup: tiny leftover rasm specks become part of nothing special
  // signed distance on the full glyph
  const din = edt2d(mFull.map(v => 1 - v), W, H, false).d2;
  const dout = edt2d(mFull, W, H, false).d2;
  const sdf = new Float32Array(W * H);
  for (let i = 0; i < sdf.length; i++) sdf[i] = mFull[i] ? Math.sqrt(din[i]) - 0.5 : -(Math.sqrt(dout[i]) - 0.5);
  // sub-pixel edge from the font's own anti-aliasing
  for (let i = 0; i < sdf.length; i++) { const a = aFull[i]; if (a > 0 && a < 255 && sdf[i] > -1.3 && sdf[i] < 1.3) sdf[i] = a / 255 - 0.5; }
  const hwAt = p => Math.max(0.8, sdf[p] + 0.5);

  // skeleton per layer → units (pen strokes)
  const units = [];
  const em = size;
  for (const C of [1, 2, 3]) {
    const img = new Uint8Array(W * H); let any = false;
    for (let i = 0; i < img.length; i++) if (cat[i] === C) { img[i] = 1; any = true; }
    if (!any) continue;
    const before = img.slice();
    const pix = thin(img, W, H);
    // thinning can erase small round dots entirely: give every piece of ink at least one skeleton pixel
    const cc = components(before, W, H);
    const has = new Uint8Array(cc.comps.length);
    for (const p of pix) has[cc.lab[p]] = 1;
    const bestP = new Int32Array(cc.comps.length).fill(-1);
    for (let i = 0; i < before.length; i++) { if (!before[i]) continue; const l = cc.lab[i]; if (has[l]) continue; if (bestP[l] < 0 || sdf[i] > sdf[bestP[l]]) bestP[l] = i; }
    for (let l = 0; l < bestP.length; l++) if (bestP[l] >= 0) { img[bestP[l]] = 1; pix.push(bestP[l]); }
    if (!pix.length) continue;
    const g = skelGraph(img, pix, W, H);
    pruneSpurs(g, hwAt, 3);
    // connected components of the graph
    const parent = g.nodes.map((_, i) => i);
    const find = a => { while (parent[a] !== a) a = parent[a] = parent[parent[a]]; return a; };
    g.edges.forEach(e => { const ra = find(e.a), rb = find(e.b); if (ra !== rb) parent[ra] = rb; });
    const groups = new Map();
    g.edges.forEach((e, i) => { const r0 = find(e.a); if (!groups.has(r0)) groups.set(r0, []); groups.get(r0).push(i); });
    for (const list of groups.values()) {
      let len = 0; for (const ei of list) len += g.edges[ei].pts.length;
      let fl = null;
      if (C === 1 && plan.draws[0] && plan.draws[0].letters) {
        let cx0 = 1e9, cx1 = -1, cy0 = 1e9, cy1 = -1;
        for (const ei of list) for (const p of g.edges[ei].pts) { const x = p % W, y = (p / W) | 0; if (x < cx0) cx0 = x; if (x > cx1) cx1 = x; if (y < cy0) cy0 = y; if (y > cy1) cy1 = y; }
        for (const d of plan.draws) {
          if (d.y < cy0 - 0.25 * em || d.y > cy1 + 0.6 * em) continue;
          for (const L of d.letters) { if (L.x1 < cx0 || L.x0 > cx1) continue; const ov = Math.min(L.x1, cx1) - Math.max(L.x0, cx0); if (ov < 0.25 * (L.x1 - L.x0)) continue; if (!fl || L.x1 > fl.x1) fl = L; }
        }
      }
      const order = traverse(g, list, W, em, fl);
      let xmax = -1, sx = 0, sy = 0, n = 0, ymin = 1e9;
      for (const o of order) for (const p of o.pts) { const x = p % W, y = (p / W) | 0; if (x > xmax) xmax = x; if (y < ymin) ymin = y; sx += x; sy += y; n++; }
      units.push({ cat: C, order, xmax, ymin, cx: sx / n, cy: sy / n, len: n });
    }
  }
  // assign line & word
  const wr = plan.wordRanges;
  for (const u of units) {
    let bw = 0, bd = 1e18;
    wr.forEach((w, i) => {
      const ln = plan.lines[w.line];
      const dy = u.cy < ln.y - ln.asc * 1.15 ? (ln.y - ln.asc * 1.15 - u.cy) : u.cy > ln.y + ln.desc * 1.3 ? (u.cy - ln.y - ln.desc * 1.3) : 0;
      const dx = u.cx < w.x0 ? w.x0 - u.cx : u.cx > w.x1 ? u.cx - w.x1 : 0;
      const dd = dx * dx + dy * dy * 4;
      if (dd < bd) { bd = dd; bw = i; }
    });
    u.word = bw; u.line = wr[bw] ? wr[bw].line : 0;
  }
  // global sites table (compact)
  const scene = { W, H, size, em, plan, units, sdf, cat, font, text, withMarks, dotsTrusted: trusted };
  scene.siteOf = null;
  E.order(scene, spec.byLayer);
  buildSites(scene);
  return scene;
};

E.order = function (scene, byLayer) {
  const u = scene.units;
  const key = byLayer
    ? (a, b) => (a.cat - b.cat) || (a.line - b.line) || (a.word - b.word) || (b.xmax - a.xmax) || (a.ymin - b.ymin)
    : (a, b) => (a.line - b.line) || (a.word - b.word) || (a.cat - b.cat) || (b.xmax - a.xmax) || (a.ymin - b.ymin);
  u.sort(key);
  scene.byLayer = !!byLayer;
};

function buildSites(scene) {
  const { W, H, units } = scene;
  const siteId = new Int32Array(W * H).fill(-1);
  const arrs = { x: [], y: [], tx: [], ty: [], unit: [], s: [], hw: [], cat: [], seed: [], oi: [] };
  units.forEach((u, ui) => {
    let s = 0;
    const rng = mulberry32(ui * 7919 + 17);
    u.order.forEach((o, oi) => {
      const pts = o.pts; const es = rng();
      o.s0 = s;
      for (let j = 0; j < pts.length; j++) {
        const p = pts[j];
        if (j > 0) { const a = pts[j - 1]; s += Math.hypot(p % W - a % W, ((p / W) | 0) - ((a / W) | 0)); }
        if (siteId[p] >= 0) continue;
        const ja = Math.max(0, j - 3), jb = Math.min(pts.length - 1, j + 3);
        let tx = (pts[jb] % W) - (pts[ja] % W), ty = ((pts[jb] / W) | 0) - ((pts[ja] / W) | 0);
        const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
        siteId[p] = arrs.x.length;
        arrs.x.push(p % W); arrs.y.push((p / W) | 0); arrs.tx.push(tx); arrs.ty.push(ty); arrs.unit.push(ui); arrs.s.push(s);
        arrs.hw.push(Math.max(0.8, scene.sdf[p] + 0.5)); arrs.cat.push(u.cat); arrs.seed.push(es); arrs.oi.push(oi);
      }
      o.s1 = s;
    });
    u.L = Math.max(1, s);
  });
  const n = arrs.x.length;
  scene.sites = {
    n, x: Int32Array.from(arrs.x), y: Int32Array.from(arrs.y), tx: Float32Array.from(arrs.tx), ty: Float32Array.from(arrs.ty),
    unit: Int32Array.from(arrs.unit), s: Float32Array.from(arrs.s), hw: Float32Array.from(arrs.hw), cat: Uint8Array.from(arrs.cat),
    seed: Float32Array.from(arrs.seed), oi: Int32Array.from(arrs.oi), T: new Float32Array(n)
  };
  scene.siteId = siteId;
  const mask = new Uint8Array(W * H); for (let i = 0; i < mask.length; i++) mask[i] = siteId[i] >= 0 ? 1 : 0;
  const nearestPix = edt2d(mask, W, H, true).idx;
  const near = new Int32Array(W * H);
  for (let i = 0; i < near.length; i++) near[i] = siteId[nearestPix[i]];
  scene.near = near;
  let hs = Array.from(scene.sites.hw).filter((_, i) => scene.sites.cat[i] === 1).sort((a, b) => a - b);
  scene.hwMed = hs.length ? hs[hs.length >> 1] : 4;
  scene.hwMax = hs.length ? hs[Math.floor(hs.length * 0.98)] : 8;
}

/* timing: pen speed → T for every site; returns total duration (ms) */
E.time = function (scene, speed) {
  const S = scene.sites, units = scene.units;
  const v = scene.em * (0.8 + 4.4 * speed) / 1000; // px per ms
  const pause = 1.25 - speed, jp = 45 * pause;
  let t = 0, lastWord = -1, lastCat = 0;
  units.forEach((u, ui) => {
    if (ui > 0) {
      if (u.word !== lastWord) t += 260 * pause;
      else if (u.cat !== lastCat) t += 170 * pause;
      else t += (u.cat === 1 ? 110 : 70) * pause;
    }
    lastWord = u.word; lastCat = u.cat;
    let jb = 0; for (const o of u.order) { if (o.jump) jb++; o.tOff = jb * jp; }
    const draw = Math.max(u.cat === 1 ? 60 : 80, u.L / v * (u.cat === 1 ? 1 : 1.5));
    u.t0 = t; u.Dd = draw; u.D = draw + jb * jp;
    t += u.D;
  });
  const ease = x => x - 0.35 * Math.sin(2 * Math.PI * x) / (2 * Math.PI);
  for (let k = 0; k < S.n; k++) {
    const u = units[S.unit[k]];
    const x = Math.min(1, S.s[k] / u.L);
    S.T[k] = u.t0 + u.order[S.oi[k]].tOff + u.Dd * ease(x);
  }
  scene.Tend = t;
  return t;
};

/* ───────────── shading: params → per-pixel ink ───────────── */
/* returns {cand:Int32Array (source idx), a:Uint8, r,g,b:Uint8, T:Float32} */
E.shade = function (scene, P) {
  const { W, H, sdf, near, em } = scene;
  const S = scene.sites;
  const px = Math.max(0.6, em / 260);
  const wet = P.wetness, form = P.formality, wgt = P.weight, spd = P.speed;
  const feather = (0.55 + 1.3 * wet * wet) * Math.max(1, px * 0.8);
  const bleedR = (0.6 + 4.5 * wet * wet) * px, bleedA = 0.32 * wet * wet;
  const warpA = Math.pow(1 - form, 1.4) * 0.05 * em;
  const warpF = 256 / (1.6 * em), fineF = 256 / (0.12 * em), toneF = 256 / (0.5 * em);
  const ox = P.seed * 31.7, oy = P.seed * 57.3;
  const dryBase = Math.pow(1 - wet, 2) * (0.25 + 0.95 * spd);
  const margin = warpA + 0.75 * scene.hwMax + 3 * bleedR + 3;
  const red = P.redMarks;
  const out = { cand: [], a: [], r: [], g: [], b: [], T: [] };
  const units = scene.units;
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      if (sdf[i] < -margin) continue;
      // warp (formality)
      let xs = x, ys = y;
      if (warpA > 0.05) {
        xs = x + warpA * (n2(x * warpF + ox, y * warpF + oy) - 0.5) * 2;
        ys = y + warpA * (n2(x * warpF + oy + 91, y * warpF + ox + 47) - 0.5) * 2;
      }
      const x0 = Math.min(W - 2, Math.max(0, Math.floor(xs))), y0 = Math.min(H - 2, Math.max(0, Math.floor(ys)));
      const fx = Math.min(1, Math.max(0, xs - x0)), fy = Math.min(1, Math.max(0, ys - y0));
      const j0 = y0 * W + x0;
      const d = sdf[j0] * (1 - fx) * (1 - fy) + sdf[j0 + 1] * fx * (1 - fy) + sdf[j0 + W] * (1 - fx) * fy + sdf[j0 + W + 1] * fx * fy;
      const k = near[j0 + (fy < 0.5 ? 0 : W) + (fx < 0.5 ? 0 : 1)]; if (k < 0) continue;
      const hw = S.hw[k];
      const u = units[S.unit[k]];
      const sArc = S.s[k], frac = sArc / u.L;
      const nf = n2(x * fineF + ox, y * fineF + oy);
      let delta = (wgt - 0.55) * 1.3 * hw + (1 - form) * 0.5 * hw * (nf - 0.5) * 2;
      // dryness (qalam running out of ink along a pen stroke)
      const cat = S.cat[k];
      let dry = cat === 1 ? dryBase * smooth(0.08, 1.0, frac) * 1.2 - 0.1 : dryBase * 0.25 - 0.1;
      if (dry < 0) dry = 0; if (dry > 0.46) dry = 0.46;
      delta -= dry * 0.18 * hw * nf;
      const xv = d + delta;
      let a = smooth(-feather, feather, xv);
      if (xv < 0 && bleedA > 0.002) {
        const h = bleedA * Math.exp(xv / bleedR) * (0.45 + 0.55 * n2(x * fineF * 0.5 + 13, y * fineF * 0.5 + 29));
        if (h > a) a = h;
      }
      if (a < 0.004) continue;
      // streaks from the split nib, aligned to the stroke
      const nxv = -S.ty[k], nyv = S.tx[k];
      const cross = ((xs - S.x[k]) * nxv + (ys - S.y[k]) * nyv) / (hw + 0.5);
      let dryLocal = 0;
      if (dry > 0.01) {
        // fine streaks across the nib (the split of the reed), broken up along the stroke
        const st = 0.72 * n1(cross * 7 + S.seed[k] * 97 + P.seed * 13) + 0.28 * n1(cross * 16 + 311 + sArc * 0.004);
        const along = n2(sArc * 256 / (1.4 * em) + ox, cross * 14 + 120);
        const v = 0.78 * st + 0.22 * along;
        if (v < dry) { const m = 0.02 + 0.12 * along * (v / dry); a *= m; dryLocal = 0.6; }
        else dryLocal = Math.max(0, 0.08 - (v - dry)) * 2;
      }
      // tone: 0 = deepest black
      const tn = n2(x * toneF + ox * 0.3, y * toneF + oy * 0.3);
      let tone = 0.08 + 0.14 * (tn - 0.5) + 0.3 * dryLocal;
      if (wet > 0.2 && xv > 0) tone -= 0.12 * wet * Math.exp(-xv / (1.4 * px));
      if (cat === 1) tone -= 0.1 * wet * Math.exp(-sArc / (0.09 * em));
      if (tone < 0) tone = 0; if (tone > 1) tone = 1;
      let r, g, b;
      if (cat === 3 && red) { r = 150 + 60 * tone; g = 36 + 70 * tone; b = 24 + 55 * tone; }
      else { r = 17 + 92 * tone; g = 14 + 86 * tone; b = 12 + 78 * tone; }
      out.cand.push(i); out.a.push(Math.min(250, a * 250) | 0); out.r.push(r | 0); out.g.push(g | 0); out.b.push(b | 0); out.T.push(S.T[k]);
    }
  }
  return {
    cand: Int32Array.from(out.cand), a: Uint8Array.from(out.a), r: Uint8Array.from(out.r), g: Uint8Array.from(out.g), b: Uint8Array.from(out.b), T: Float32Array.from(out.T)
  };
};

/* ───────────── qalam (broad nib) renderer for hand-drawn strokes ───────────── */
/* stroke: {pts:[{x,y,t,p}], seed}. P: params. nibW px. upto: ms cutoff relative to stroke start or Infinity */
E.drawNib = function (ctx, stroke, P, nibW, upto, colorMode) {
  const raw = stroke.pts; if (!raw.length) return;
  const ang = (P.nib || 70) * Math.PI / 180;
  const ex = Math.cos(ang), ey = -Math.sin(ang);
  const nx = -ey, ny = ex;
  const W0 = nibW;
  // smoothing (formality)
  const al = 0.18 + 0.6 * (1 - P.formality);
  const sm = []; let sx = raw[0].x, sy = raw[0].y;
  for (const p of raw) { sx += (p.x - sx) * Math.min(1, al + 0.25); sy += (p.y - sy) * Math.min(1, al + 0.25); sm.push({ x: sx, y: sy, t: p.t, p: p.p }); }
  sm[sm.length - 1] = { ...raw[raw.length - 1] };
  // tap → nuqṭa: a short sweep perpendicular to the nib edge, the classic rhombic dot
  let len = 0; for (let i = 1; i < sm.length; i++) len += Math.hypot(sm[i].x - sm[i - 1].x, sm[i].y - sm[i - 1].y);
  let pts = sm;
  if (len < W0 * 0.35) {
    const c0 = sm[0];
    pts = []; for (let i = 0; i <= 8; i++) pts.push({ x: c0.x - nx * W0 * 0.45 + nx * W0 * 0.9 * i / 8, y: c0.y - ny * W0 * 0.45 + ny * W0 * 0.9 * i / 8, t: c0.t + i * 12, p: c0.p });
  }
  // resample
  const tau = Math.max(1, W0 * 0.11);
  const step = Math.max(0.6, Math.min(tau * 0.6, 2));
  const rs = [pts[0]]; let carry = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i]; const dl = Math.hypot(b.x - a.x, b.y - a.y); if (dl < 1e-6) continue;
    let d = step - carry;
    while (d <= dl) { const f = d / dl; rs.push({ x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, t: a.t + (b.t - a.t) * f, p: a.p + (b.p - a.p) * f, a: a.a !== undefined && b.a !== undefined ? a.a + (b.a - a.a) * f : a.a }); d += step; }
    carry = dl - (d - step);
  }
  if (rs.length < 2) rs.push({ ...pts[pts.length - 1], x: pts[pts.length - 1].x + 0.01 });
  const B = 12; const rng = mulberry32((stroke.seed || 1) * 977 + (P.seed | 0) * 131);
  const thr = []; for (let b = 0; b < B; b++) thr.push(0.15 + 0.85 * rng());
  const wet = P.wetness, spd = P.speed;
  const reach = W0 * 8 * (1.5 + 10 * wet * wet);
  const paths = [new Path2D(), new Path2D(), new Path2D()];
  const tones = colorMode === 'faint' ? ['rgba(40,34,30,.9)', 'rgba(60,52,46,.8)', 'rgba(90,80,70,.6)'] : ['#15120f', '#2c2723', '#5a524a'];
  const t0 = rs[0].t;
  let s = 0;
  const quad = (path, A, Bq, C, D) => {
    const ar = (Bq[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (Bq[1] - A[1]) + (C[0] - A[0]) * (D[1] - A[1]) - (D[0] - A[0]) * (C[1] - A[1]);
    const P4 = ar >= 0 ? [A, Bq, C, D] : [A, D, C, Bq];
    path.moveTo(P4[0][0], P4[0][1]); path.lineTo(P4[1][0], P4[1][1]); path.lineTo(P4[2][0], P4[2][1]); path.lineTo(P4[3][0], P4[3][1]); path.closePath();
  };
  let pex = ex, pey = ey;
  for (let i = 0; i < rs.length - 1; i++) {
    const a = rs[i], b = rs[i + 1];
    if (b.t - t0 > upto) break;
    // Apple Pencil: the nib edge sits across the pen's azimuth (smoothed)
    let ex = pex, ey = pey, nx = -ey, ny = ex;
    if (a.a !== undefined) { const tx = -Math.sin(a.a), ty = Math.cos(a.a); const sx = pex * 0.8 + tx * 0.2, sy = pey * 0.8 + ty * 0.2, l = Math.hypot(sx, sy) || 1; ex = sx / l; ey = sy / l; nx = -ey; ny = ex; pex = ex; pey = ey; }
    const dl = Math.hypot(b.x - a.x, b.y - a.y); s += dl;
    const dt = Math.max(1, b.t - a.t);
    const vel = dl / dt * (300 / Math.max(10, W0 * 8));
    const pw = (a.p && a.p > 0 && a.p !== 0.5) ? (0.7 + 0.6 * a.p) : 1;
    const Wd = W0 * pw;
    const ink = Math.exp(-s / reach);
    const dry = Math.max(0, Math.min(0.95, (1 - ink) * (0.35 + 0.8 * spd) + 0.18 * Math.max(0, Math.min(2, vel - 1.4)) * (1 - wet) - 0.06));
    let b0 = -1, tsum = 0;
    for (let k = 0; k <= B; k++) {
      let inked = false, margin = 0;
      if (k < B) { margin = thr[k] + 0.25 * (n2(s * 0.08 + k * 17, k * 5.3) - 0.5) - dry; inked = margin > 0; }
      if (inked) { if (b0 < 0) { b0 = k; tsum = 0; } tsum += margin; continue; }
      if (b0 >= 0) {
        const u0 = b0 / B - 0.5, u1 = k / B - 0.5;
        const m = tsum / (k - b0);
        const bucket = m > 0.3 ? 0 : m > 0.12 ? 1 : 2;
        const pa0 = [a.x + ex * Wd * u0, a.y + ey * Wd * u0], pa1 = [a.x + ex * Wd * u1, a.y + ey * Wd * u1];
        const pb0 = [b.x + ex * Wd * u0, b.y + ey * Wd * u0], pb1 = [b.x + ex * Wd * u1, b.y + ey * Wd * u1];
        quad(paths[bucket], pa0, pa1, pb1, pb0);
        const h = tau / 2;
        quad(paths[bucket], [pb0[0] - nx * h, pb0[1] - ny * h], [pb1[0] - nx * h, pb1[1] - ny * h], [pb1[0] + nx * h, pb1[1] + ny * h], [pb0[0] + nx * h, pb0[1] + ny * h]);
        b0 = -1;
      }
    }
    if (i === 0) { // nib set down: a slightly heavier mark
      const h = tau * (1 + 1.6 * wet);
      quad(paths[0], [a.x - ex * Wd / 2 - nx * h, a.y - ey * Wd / 2 - ny * h], [a.x + ex * Wd / 2 - nx * h, a.y + ey * Wd / 2 - ny * h], [a.x + ex * Wd / 2 + nx * h, a.y + ey * Wd / 2 + ny * h], [a.x - ex * Wd / 2 + nx * h, a.y - ey * Wd / 2 + ny * h]);
    }
  }
  ctx.save();
  for (let k = 2; k >= 0; k--) { ctx.fillStyle = tones[k]; ctx.fill(paths[k]); }
  ctx.restore();
  return rs[rs.length - 1].t - t0;
};

E._thin = thin; E._components = components; E._dilate = dilate; E._edt = edt2d; E._renderMask = renderMask; E._bin = bin;
window.QalamEngine = E;
})();
