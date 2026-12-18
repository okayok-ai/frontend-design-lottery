# Edition 001 · 四境 / FOUR WORLDS

**Frozen brief:** [`BRIEF.md`](BRIEF.md) · version 1.0 · 2026-12-19  
**Hall:** [`index.html`](index.html) · **Preview images:** [`assets/previews`](../../assets/previews)  
**Run parameters:** DeepSeek Flash · DeepSeek Harness · baseline; provisional self-review 92.3 / 100.

This is the reference implementation of the first Frontend Design Lottery. The brief, not this implementation, is what future models receive. Do not copy this edition's CSS, layouts or art direction when you run the brief; use your own design ledger.

## The four worlds

- **01 山屿茶事** — Rice paper, pine-soot ink green and cinnabar; Song serif, vertical title slips, layered mountains. Scroll-linked five-tea liquor colours, a timed five-step tea craft, a tea-ware list drawer, three essay readers and a validated 茶帖 booking. →
  [`01-tea/`](01-tea/index.html)
- **02 AXIOM** — Graphite, acid-lime signal, mono annotation and huge grotesk; live silk-ribbon Canvas, six two-axis-filtered cases, a Wave / Orbit / Grid generative LAB and a three-step brief with a local receipt. →
  [`02-axiom/`](02-axiom/index.html)
- **03 ORÉLIA** — Obsidian lacquer, champagne gold and ivory; three fragrances, interactive olfactory pyramid, three atmosphere presets, live bottle engraving, a three-step coffret configurator and local-only reservation checkout. →
  [`03-orelia/`](03-orelia/index.html)
- **04 KERN** — Swiss twelve-column grid, paper/ink/vermilion-orange; eight original stories, grid/list index, floating scroll TOC, type-controlled reader and six-frame film lightbox. →
  [`04-kern/`](04-kern/index.html)

## Why this counts as a baseline

- The hall is a fifth design: hover/focus expands each world, keyboard previews with arrows, every world has a direct link and a route back, and a real guide dialog exists.
- All interaction families in the frozen brief are implemented; forms use local-only confirmation language; no external framework or build is needed.
- The baseline run's evidence is recorded in the arena: **137 / 137** interaction/static checks in Chrome 159 across file:// and HTTP, five viewport widths, zero console errors. The arena self-score (92.3) is **provisional**; a blind review should update or replace it.

## How to use this folder

Open [`index.html`](index.html) by double-clicking (file://), or serve the repository with `python3 -m http.server 4173` and visit `/editions/001-four-worlds/`. The hall brand links back to the root arena; each world's footer links back to this hall.

For a new run of this brief, put your artifact under `runs/<run-id>/`, not here, and register it in `data/arena-data.js`. For a new edition, create `editions/002-<slug>/`. See [`references/repository-layout.md`](../../references/repository-layout.md).

## Credits

- Code, art and original copy: Okayok / DeepSeek Flash · DeepSeek Harness baseline.
- KERN photography: 17 Unsplash photographs, locally graded; mapping and photo ids in [`04-kern/assets/CREDITS.md`](04-kern/assets/CREDITS.md).
- Fonts: SIL OFL 1.1 — see [`licenses/`](../../licenses) and [`THIRD_PARTY_NOTICES.md`](../../THIRD_PARTY_NOTICES.md).
- All other visuals are original SVG / CSS / Canvas. No image-generation model was used.
