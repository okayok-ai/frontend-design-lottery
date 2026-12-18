# Collection log / 抽卡档案

The public list of lottery editions. Append new rounds; never overwrite a published one. The machine-readable source for the homepage is [`data/arena-data.js`](data/arena-data.js).

| # | Edition | Worlds | Brief | Model runs | Live |
| --- | --- | ---: | --- | --- | --- |
| 001 | **四境 / FOUR WORLDS** | 4 + hall | [v1.0](editions/001-four-worlds/BRIEF.md) | 1 baseline — DeepSeek Flash (provisional 92.3) | [Open](https://okayok-ai.github.io/frontend-design-lottery/editions/001-four-worlds/) |

**Comparisons published:** none yet — the first ledger row is a provisional self-review. See [`comparisons/`](comparisons/) for the report format and [`references/comparison.md`](references/comparison.md) for the rubric.

When adding an edition:

1. Create `editions/<NNN-slug>/` with its own frozen `BRIEF.md`, hall and worlds.
2. Add an edition record to `data/arena-data.js` (the homepage reads this; `editions[0]` is featured).
3. Add preview images under `assets/previews/` and append a row to this table.
4. Run `node scripts/validate-data.mjs && node scripts/check-static.mjs && node scripts/build-site.mjs`.
5. Verify the Pages action on `main` and open the deployed hall before announcing it.
