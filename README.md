# قلم Qalam

**Arabic calligraphy in ink.** Write a word by hand and watch it turn into calligraphy, or type one and watch a reed pen write it on, stroke by stroke, right to left.

<p align="center"><img src="docs/write-to-calligraphy.gif" width="640" alt="A hand-written سلام is recognized and turns into naskh calligraphy"></p>

Inspired by Ben Lau's [墨 Ink](https://ink-inky.vercel.app/) for Chinese. Arabic needed something different: a reed pen (qalam) instead of a brush, cursive words instead of separate characters, and dots and vowel marks layered on top of the letter bodies.

**[Try it live →](https://moawadalla.github.io/qalam/)** · [demo video (41 s, 1080p)](docs/demo.mp4)

## What it does

- **Write → calligraphy.** Hand-write a word with a mouse, finger or Apple Pencil. Qalam reads it, tells you if the stroke order was off ("written left to right", "dots come after the letter body"), then slides your strokes into real calligraphy. If it isn't sure, it asks: *is it بيت or بنت?*
- **Type → write-on.** Type Arabic, or an English word like *peace*, and watch it written in pen order. Each connected group of letters is one pen movement, written right to left; then come the dots (iʿjām), then the vowel marks (tashkīl), optionally in red as in teaching manuscripts.
- **Ink you can tune.** Weight, wetness, speed, formality and seed re-ink the word live. A dry pen leaves split-nib streaks at the ends of long strokes.
- **Four scripts.** Naskh, ruqʿa, kūfī, nastaʿlīq.
- **Learn.** Numbered stroke order with direction arrows, a trace mode with feedback, the meaning of the word, every letter in its initial/medial/final/isolated form, and a mashq guide sheet with the nuqṭa ladder (alif ≈ 5½ dots in naskh).
- **Compose.** Line, mirror (muthannā) and circle layouts, on plain, mashq, burnished ahar paper or a levha with a marbled ebru border.
- **Export.** PNG/JPG up to 2400 px, a video of the write-on, and a printable practice sheet.
- **Draw.** A free broad-nib qalam, where the nib angle decides thick and thin; Apple Pencil azimuth steers the nib.

Everything runs in the browser. No server, no model download, no build step.

## How it works

```
text ──► three renders of the same word with a real font
         ├─ full            (letters + dots + vowels)
         ├─ no vowels       → diff = tashkīl
         └─ dotless letters (ٮ ڡ ٯ ں ى …) → diff = iʿjām; what's left is the rasm
     ──► signed distance field + Zhang–Suen skeleton per layer
     ──► skeleton graph → depth-first pen path: starts at the first letter's stem top,
         writes right to left, goes up teeth and ascenders on the way
     ──► per-pixel ink: distance-field weight, wet edges and bleed, dry streaks along the
         stroke tangent, a formality warp; every pixel gets a reveal time for the write-on
```

**Recognition** (`src/recognizer.js`) has no neural network. Every word in a 238-entry vocabulary (everyday words, names, places, phrases and the 28 letters) is rendered in three fonts (Amiri, Aref Ruqaa and IBM Plex Sans Arabic). Each rendering is reduced to a skeleton of the letter bodies plus the positions of its dots. Your strokes are split the same way: long strokes are bodies, small ones (or a quick dash) are dots. The score combines:

- **directional chamfer matching**: a distance map per stroke orientation, so a horizontal stroke can't match a vertical one;
- **column-profile DTW**, from handwritten word spotting (Rath & Manmatha), which absorbs letters written wider or narrower than the font;
- dot placement, the number of letter groups, and aspect ratio.

It takes about 100 ms per guess. When the best word leads the runner-up clearly, the fix is automatic; otherwise you get a choice.

| Benchmark (`npm run bench`) | top-1 | top-3 |
|---|---|---|
| Handwriting synthesized from **Noto Naskh Arabic** (never used as a template) | 85% | 97% |
| Handwriting synthesized from **Lateef** (never used as a template) | 77% | 94% |

The synthetic handwriting adds random slant, stretch, rotation and jitter, and drops 20% of dots. On that set, automatic fixing triggers about 77% of the time and is right about 97% of the time. Real handwriting hasn't been measured yet, so treat these numbers as a ceiling, not a promise.

## Run it

```bash
npm install
npm start            # http://localhost:4173
npm test             # Playwright: write-on, layers, handwriting → calligraphy, feedback
npm run bench        # recognition accuracy on held-out fonts
```

To run the tests offline, set `QALAM_FONT_DIR` to a folder of `.woff2` files (see `tests/helpers.js`). To use a system Chrome, set `CHROME_PATH`.

`node tools/record-demo.js` re-records `docs/demo.mp4` frame by frame on a virtual clock (needs ffmpeg).

**Deploy:** push to GitHub and set *Settings → Pages → Source* to *GitHub Actions*. `.github/workflows/pages.yml` publishes the site, and `.github/workflows/ci.yml` runs the tests on every push.

## Honest limits

- Letterforms come from fonts, not from a calligrapher's pen. The stroke order is derived automatically from each glyph's skeleton, so it is usually right but not authoritative (lām-alif and the head of kāf can surprise you).
- No thuluth or dīwānī yet; no freely licensed fonts were good enough.
- Recognition only knows its vocabulary. Words outside it come back as the closest known word, or as a choice.

## Next

- Move the ink shading into a WebGL2 shader for 60 fps sliders at 2× resolution (WebGPU is in Safari 26, but older iPhones still need WebGL).
- Fit a real broad-nib model (nib width and angle along each stroke) to every glyph, so weight changes the pen instead of fattening the outline.
- Verify the stroke order for every letter form in naskh and ruqʿa with a calligrapher.
- Add thuluth (Layla Thuluth, OFL) and Kano (Alkalami, OFL).

## Credits

- Fonts are served by Google Fonts under the SIL Open Font License: Amiri, Aref Ruqaa, Reem Kufi, Noto Nastaliq Urdu and IBM Plex Sans Arabic.
- Techniques:
  - Zhang & Suen, *A fast parallel algorithm for thinning digital patterns* (1984)
  - Felzenszwalb & Huttenlocher, *Distance transforms of sampled functions* (2012)
  - Rath & Manmatha, *Word image matching using dynamic time warping* (2003)
  - Liu et al., *Fast directional chamfer matching* (2010)
- Inspired by Ben Lau's 墨 Ink.

MIT licensed.
