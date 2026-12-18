# Frontend Design Lottery

**Same brief. Different models. Four worlds each. One public ruler.**

[![Validate and deploy Pages](https://github.com/okayok-ai/frontend-design-lottery/actions/workflows/pages.yml/badge.svg)](https://github.com/okayok-ai/frontend-design-lottery/actions/workflows/pages.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-203dff.svg)](LICENSE)

[**Enter the live arena →**](https://okayok-ai.github.io/frontend-design-lottery/) · [Edition 001](https://okayok-ai.github.io/frontend-design-lottery/editions/001-four-worlds/) · [简体中文](README.zh-CN.md) · [Skill](SKILL.md) · [Frozen brief](editions/001-four-worlds/BRIEF.md)

> A design lottery is a benchmark disguised as a small exhibition: take one frozen brief, give it to different models, require each of them to produce an entrance hall and four radically different, fully usable websites, then put the work on one public ruler.

**At publication:** one real baseline run, **DeepSeek Flash** in **DeepSeek Harness**, scored a provisional **92.3 / 100** by the generating model. No other model runs and no invented scores are shown. Adding a second run is what turns the ledger into a real comparison.

Quick index of every round: [COLLECTION.md](COLLECTION.md). Citation metadata: [CITATION.cff](CITATION.cff).

---

## What is in this repository?

1. **A live arena homepage** — the model league, the current edition, the public rubric, and a head-to-head bench. It is rendered from a single data file, so a new run needs no HTML changes.
2. **Edition 001 — 四境 / Four Worlds** — an entrance hall and four self-contained, zero-build websites.
3. **A reusable skill** — [SKILL.md](SKILL.md) + references + Claude Code plugin packaging. It tells an agent how to run a new lottery, extend the arena, audit a run, or compare outputs.
4. **A contribution protocol** — a frozen brief, public scoring rules, validation scripts, GitHub issue form and GitHub Actions deployment.

The arena itself is laid out like an exhibition prospectus, not a dashboard: one paper field, ink setting, a single electric cobalt accent, a large Song serif title, hairline rules, generous whitespace and one compact scorecard. Model data, site previews and rubric rows are kept in a strict reading order so the content can be scanned in seconds.

### Edition 001 at a glance

| World | Design thesis | Signature systems |
| --- | --- | --- |
| [01 山屿茶事](https://okayok-ai.github.io/frontend-design-lottery/editions/001-four-worlds/01-tea/) | Rice paper, pine-soot ink-green and cinnabar; Song serif, vertical title slips, mountains that won't sit still. | Canvas steam / ripples / drifting leaves; scroll-linked five-tea liquor colour; five timed craft steps; tea-ware list; three essay readers; validated 茶帖 booking. |
| [02 AXIOM](https://okayok-ai.github.io/frontend-design-lottery/editions/001-four-worlds/02-axiom/) | Graphite black, acid-lime signal, mono annotations and loud grotesk; noise is the raw material. | Live silk-ribbon Canvas field; six cases × two-axis filters; detail file with prev/next; Wave/Orbit/Grid LAB with live sliders, randomize, pause and real PNG export; three-step brief → local receipt; ticking Shanghai clock. |
| [03 ORÉLIA](https://okayok-ai.github.io/frontend-design-lottery/editions/001-four-worlds/03-orelia/) | Obsidian lacquer, champagne gold, ivory; Deco geometry, high-contrast serif and a nocturnal salon. | Three fragrances; interactive olfactory pyramid; three atmosphere presets; live Unicode-safe engraving on a bottle; three-step coffret configurator; real bag drawer; validated reservation → local offline draft. |
| [04 KERN](https://okayok-ai.github.io/frontend-design-lottery/editions/001-four-worlds/04-kern/) | Swiss twelve-column grid, paper/ink, industrial vermilion and very large type; TEMPO / 节奏. | Eight original long-form stories; grid/list toggle; scroll-tracking TOC; reader with live type controls; six-frame 35 mm-style film lightbox; copy citation and print. |

<p>
<img src="assets/previews/001-tea.jpg" alt="山屿茶事：宣纸米色、竖排宋体、茶盏与山" width="49%">
<img src="assets/previews/001-axiom.jpg" alt="AXIOM：石墨黑与荧光青柠、流动丝绸和巨型字" width="49%">
<img src="assets/previews/001-orelia.jpg" alt="ORÉLIA：黑曜石与香槟金、DeCo 香水瓶" width="49%">
<img src="assets/previews/001-kern.jpg" alt="KERN：瑞士网格、巨型黑字、橙色块与黑白摄影" width="49%">
</p>

*These preview images are real browser screenshots of the final pages — not AI-generated mockups. Source and credit details are below.*

---

## The model league

The public [arena](https://okayok-ai.github.io/frontend-design-lottery/#league) treats a model run as a first-class record:

| Field | Why it matters |
| --- | --- |
| Model + slug, provider, agent harness | The harness changes the result; record it with the model. |
| Edition + date | The same model answering a different brief is not a comparable run. |
| Artifact link | A claim without a working site is not a run. |
| QA evidence (`passed / total`) | Shows what was actually tested, not a vibe. |
| Six rubric scores (`0–5`) | Public weights; the arena computes the weighted 100-point total. |
| Status | `provisional` (self/initial review), `reviewed` (independent panel) or `unrated`. |

The homepage gives you:

- a sortable league table, filterable by edition;
- a **Compare** control on every row and a single side-by-side **score sheet** (two runs) with six criterion bars and a verdict;
- a data-driven edition switcher for future lottery rounds;
- empty states and “awaiting review” labels; no fake leader when scores are missing.

### How the score is computed

Scores are **0–5 per criterion**, weighted to a 100-point total:

| Criterion | Weight |
| --- | ---: |
| 01 Brief fidelity / 命题贴合 | 15 |
| 02 Art direction / 艺术方向 | 25 |
| 03 Typography & composition / 排版与构图 | 20 |
| 04 Interaction depth & completeness / 交互深度 | 20 |
| 05 Accessibility & resilience / 可用与韧性 | 10 |
| 06 Originality & anti-slop / 原创与反套路 | 10 |

`total = Σ (score_i / 5 × weight_i)`.

The first row is a **provisional self-review**: the model that produced the work scored it with the public rubric before independent judges or other models entered. Treat it as a baseline to be challenged, not as an awarded medal. Full procedure, bias controls and the comparison-report template are in [references/comparison.md](references/comparison.md).

---

## Run a new model

The point of the repo is to repeat the experiment when a new model appears.

```text
1. Give the model the frozen BRIEF.md and (optionally) SKILL.md.
2. Do not show it existing runs; ask for original art, code and copy.
3. Put its entrance hall + four worlds under runs/<run-id>/.
4. Run the QA gate; record honestly what passed, what didn't.
5. Append one run object to data/arena-data.js and open a PR.
```

Start with the [Edition 001 brief](editions/001-four-worlds/BRIEF.md) — it is the control variable, not a suggestion. Every edition has its own `BRIEF.md`. A run should leave the arena homepage and old editions untouched.

- Use the **New model run** GitHub issue form if you don't want to open a PR directly.
- Use a new fold in `editions/<NNN-slug>/` for a new lottery round.
- Follow the exact field schema and checklists in [references/repository-layout.md](references/repository-layout.md).

The homepage is fully data-driven: after adding a valid run, filter, sort and Compare picker work without code changes. Run `node scripts/validate-data.mjs` first.

---

## Install the skill

The core skill is a plain Markdown file. Agents with filesystem/shell access can simply read [SKILL.md](SKILL.md) and the references they need.

### Claude Code plugin

```text
/plugin marketplace add https://github.com/okayok-ai/frontend-design-lottery
```

Then, as a separate message:

```text
/plugin install frontend-design-lottery@frontend-design-lottery
```

Then invoke:

```text
/frontend-design-lottery:frontend-design-lottery
```

Or copy/symlink the repository into your skills directory. For other agents, send them the repo link and ask them to start from `SKILL.md`. The plugin copy under [`plugins/frontend-design-lottery`](plugins/frontend-design-lottery) is kept byte-identical by `scripts/sync-skill.mjs`.

The skill uses progressive disclosure:

- **Always:** `SKILL.md` — mode router, workflow, non-negotiables.
- **When inventing worlds:** [references/art-direction.md](references/art-direction.md).
- **When choosing features:** [references/interaction-catalog.md](references/interaction-catalog.md).
- **Before saying done:** [references/quality-gate.md](references/quality-gate.md).
- **When scoring:** [references/comparison.md](references/comparison.md).
- **When extending this repo:** [references/repository-layout.md](references/repository-layout.md).

The packaging convention — a root `SKILL.md`, plugin folder and progressive references — is inspired by [zarazhangrui/frontend-slides](https://github.com/zarazhangrui/frontend-slides). No code or templates from it are copied; the lottery workflow, sites and copy here are original.

---

## Design principles — the thinking behind the rules

These are not decoration guidelines; they are why the benchmark is structured this way.

### 1. A frozen brief is the control variable

Creativity is hard to compare if every contestant answers a different question. We write the brief once (subject, mandatory interaction families, zero-build constraint, QA gate), freeze its revision, and let **only the model's interpretation** vary. A run that changes the brief after looking at rivals is not the same experiment. This is also why the brief is published in full: a reader can rerun it.

### 2. The unit of a lottery is a *worldview*, not a colour theme

A world must survive at least three of these differences: light vs dark, quiet vs loud, editorial vs instrument, ornament vs reduction, literary vs technical, image-led vs type-led. If two worlds could swap names cleanly, they are one world repeated. Each world writes a design ledger (thesis, type voices, palette, composition, signature move, refusals) **before** layout. The entrance hall is a fifth design and must be composed from the tension between the other four, not averaged from them.

### 3. Style is an argument; craft is its evidence

A palette means nothing without material logic. Typography is chosen for a voice, not to look “premium”. Composition creates hierarchy through scale, edge, crop and air — not through wrapping another card in a shadow. The squint, thumbnail, rename and screenshot tests in `art-direction.md` ask: **is the position still legible when the polish is removed?** The goal is not “more effects”; it is a coherent, recognisable answer that can be discussed and revised.

### 4. Interactivity belongs to the thesis

A slider that changes nothing, a “book” button with no confirmation, a fake success message: these are not small flaws; they break the world. Every signature system carries meaning: the tea colour changes because you are reading about a different infusion; the LAB sliders change a generative field because the studio works with signal; the engraved name is the product; the table of contents tracks where you are. The quality gate therefore tests state, not screenshots alone.

### 5. Local is a feature; honesty is part of the interface

Every site is static, zero-build and opens via double-click. Forms, checkouts, reservations and reports are saved in the browser only; they say **local draft / confirm with the studio** instead of pretending a backend exists. This makes the project portable, safe to audit, and honest to a visitor. External forms, analytics and accounts would add columns to the ledger that the benchmark cannot compare.

### 6. One ruler, many kinds of craft

The rubric deliberately weights art direction (25) more than accessibility (10), but accessibility is still a hard gate: keyboard, focus, responsive, reduced motion, alternative text and real error states are not optional. A run with a dead primary interaction or a 390 px overflow is blocked before scores are discussed. Conversely, a technically flawless page with no position does not earn a high art score. **Craft without a point of view is still a template.**

### 7. Evidence, provenance and the right to disagree

Every score should point to something reproducible (a file, a screenshot, an assertion count). Preview images are browser screenshots of the real pages. Code and copy are original. The only third-party pictures are KERN's licensed Unsplash photographs, listed with photo ids; fonts are OFL. A provisional self-review is labelled provisional. If another judge disagrees, we keep the evidence and the dissent, not just the winner. One edition is not a universal ranking of intelligence — it is one task, one day, one public answer.

### 8. Models change; the question stays

When a new model is released, rerun the same frozen brief with a reported harness, budget and assistance level. Do not quietly raise the bar or swap the brief. Add the new row, preserve old ones, and let the ledger show what changed. The archive is the product: over time, a sequence of independent answers to the same question is more interesting than any single leaderboard position.

---

## Run the site locally

No build step, no package install.

```bash
# Option A: just double-click index.html (file:// works)
# Option B: local server (recommended while editing)
python3 -m http.server 4173
# open http://127.0.0.1:4173/
```

Edition 001 is in [`editions/001-four-worlds/`](https://okayok-ai.github.io/frontend-design-lottery/editions/001-four-worlds/); open its `index.html` for the four-world entrance hall.

### Repository map

```text
/
├── index.html, arena.css, arena.js    # arena homepage + model league
├── COLLECTION.md, CITATION.cff         # human index of rounds / citation metadata
├── data/arena-data.js                 # editions, worlds, rubric, runs (edit this to add a run)
├── assets/previews/, og.jpg, fonts    # real screenshots, social image, embedded OFL fonts
├── editions/001-four-worlds/          # hall + four independent websites + BRIEF.md
├── runs/                              # future model submissions (README + artifact folders)
├── comparisons/                       # durable head-to-head reports
├── references/                        # art direction, interactions, QA, scoring, repo conventions
├── plugins/frontend-design-lottery/   # Claude Code plugin mirror of SKILL.md
├── scripts/                           # validate-data, check-static, build-site, sync-skill, font build
├── .github/workflows/pages.yml        # validate → build _site → deploy GitHub Pages
├── .github/workflows/validate.yml     # validation for pull requests
├── deploy.json                        # explicit allow-list copied into the Pages artifact
├── SKILL.md                           # the agent skill
├── README.md / README.zh-CN.md        # you are here
├── LICENSE                            # MIT (code and original text)
└── THIRD_PARTY_NOTICES.md             # photos, fonts, screenshots, inspiration
```

### Local checks

```bash
node scripts/validate-data.mjs        # editions / runs / rubric schema + local artifact refs
node scripts/check-static.mjs         # local links, anchors, images, duplicate IDs, placeholders
node scripts/sync-skill.mjs --check   # plugin copy is identical to root skill
node scripts/build-site.mjs           # dry-run the Pages artifact into _site/
```

The fast checks are zero-dependency Node scripts. Browser evidence is separate: see [references/quality-gate.md](references/quality-gate.md). For the initial Edition 001 run, Chrome 159 was driven with Playwright over both `file://` and HTTP; the recorded assertion groups passed **34/34 (tea), 47/47 (AXIOM), 25/25 (ORÉLIA), 31/31 (KERN) = 137/137**, with no page-level overflow at 1440 / 1024 / 768 / 390 / 320 and zero console errors.

### GitHub Pages

`.github/workflows/pages.yml` runs on every push to `main`:

1. validate the data, static links and plugin/skill copy;
2. copy the `deploy.json` allow-list into `_site/`;
3. upload the Pages artifact and deploy to `https://okayok-ai.github.io/frontend-design-lottery/`.

The live URL is also stored as `meta.pages` in `data/arena-data.js`. A green local build is not proof of deployment — verify the URL after the action succeeds.

---

## Add a run, edition or comparison

**New model run:** place the artifact in `runs/<run-id>/`, append one object to `runs` in `data/arena-data.js` (fields in the [extension guide](references/repository-layout.md)), validate and open the issue/PR. Do not add a manual total; the arena computes it from the six scores. Keep `scores: null` if no one has scored it yet.

**New edition:** create `editions/002-.../` with its own frozen `BRIEF.md`, hall and worlds; append an edition object to `data/arena-data.js`; add preview images. Never overwrite Edition 001; its URLs are part of the record.

**Comparison group:** run the same edition and rubric through several models, score independently first (blind where possible), then publish a Markdown report in `comparisons/` with judge count, evidence and disagreement. The homepage compare sheet is the quick view; the report is the archive.

---

## Where the images come from

No image-generation model was used anywhere in this project.

- **山屿茶事, AXIOM, ORÉLIA:** all mountains, tea bowls, particles, bottles, ornaments and case visuals are original hand-written SVG, CSS and Canvas art in the sites' own files.
- **KERN:** 17 real photographs were downloaded from **Unsplash**, converted to black and white, cropped, resized and compressed locally. The full local-file → photo-id table and usage context are in [KERN's CREDITS.md](editions/001-four-worlds/04-kern/assets/CREDITS.md). They are used under the Unsplash License and credited further in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
- **Homepage previews** (`assets/previews/001-*.jpg`): actual browser screenshots produced by headless Chrome / Playwright from the final Edition 001 pages — not AI images, not borrowed screenshots. `assets/og.jpg` is a collage made from those screenshots.
- **Fonts:** OFL-licensed open fonts; bundled or embedded locally. The license files are in [`licenses/`](licenses). 山屿茶事's Google Fonts links are optional enhancement with system fallbacks.

If you add a run with photos, fonts or borrowed code, list them in its `CREDITS.md` and in `THIRD_PARTY_NOTICES.md` if they are shipped in this repo. Uncredited stock or copied portfolio screenshots are a hard reject.

---

## Credits & licence

- Concept, arena, skill, site code, art direction and original Chinese/English copy: **Okayok** contributors and the recorded model runs. Edition 001 baseline: **DeepSeek Flash** via **DeepSeek Harness**.
- Skill/packaging inspiration: [frontend-slides](https://github.com/zarazhangrui/frontend-slides) by Zara Zhang; no code copied.
- KERN photography: Unsplash, photo ids in [its credits](editions/001-four-worlds/04-kern/assets/CREDITS.md).
- Fonts: SIL Open Font License 1.1 — [licences](licenses).

**Code and original content:** [MIT](LICENSE) © 2026 Okayok. Third-party photography, fonts and trademarks keep their own licences (see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)).

Contributions are welcome — a new run, a sharper score rubric, an accessibility fix, an edition. Please keep claims reproducible and comparisons fair. Open an issue or start a conversation before large structural changes.
