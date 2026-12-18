# Repository layout & extension guide

This repository is an arena, not a single-shot demo. Edition 001 lives at the root so `https://okayok-ai.github.io/frontend-design-lottery/` opens the public homepage immediately. New editions and model runs are additive: never overwrite a published edition or URL.

## Current layout

```text
/
├── index.html, arena.css, arena.js   # public homepage: model league + featured edition
├── data/arena-data.js                # single source of truth: editions, worlds, rubric, runs
├── assets/                            # previews, arena fonts (base64), favicon, og.jpg
├── editions/001-four-worlds/         # one frozen edition = its hall + four independent worlds
│   ├── index.html, hall.css, hall.js
│   ├── 01-tea/  02-axiom/  03-orelia/  04-kern/
│   ├── BRIEF.md                      # frozen brief for reproductions
│   ├── README.md                     # edition notes and baseline record
│   └── README.md
├── runs/README.md                    # where new model submissions go (future)
├── references/                       # skill references: art direction, interaction, quality, comparison
├── plugins/frontend-design-lottery/  # Claude Code plugin packaging (synced copies)
├── .claude-plugin/marketplace.json
├── scripts/                          # static check, data validation, sync, build, fonts
├── .github/workflows/                # validation + GitHub Pages
├── deploy.json                       # allow-list of files copied into the Pages artifact
├── SKILL.md, README.md, README.zh-CN.md, LICENSE, THIRD_PARTY_NOTICES.md
```

The homepage and the edition hall are two different levels. The root arena compares **models and runs**; the edition hall compares **four worlds inside one run**. Do not collapse them into one page.

## Add a model run (the common case)

1. **Run the same brief.** For Edition 001 use `editions/001-four-worlds/BRIEF.md` unchanged, with the same time/tool budget you will report.
2. Put the artifact under `runs/<run-id>/` (recommended) or use an external HTTPS URL if the artifact is too large. Keep its own `index.html`; it should work from a static path and should not import edition 001's CSS or JS. A run can also be an additional execution of the same model in a new attempt — give it a new id.
   - `<run-id>` should be lowercase, e.g. `001-claude-opus-4.6` or `001-gpt-6-2026-12-20`. Do not include private personal data.
   - Add a local `CREDITS.md` beside the artifact for any photos/fonts. Do not copy from another run or folder.
3. Add a run object to `runs` in `data/arena-data.js`:

```js
{
  id: "run-001-claude-opus-4.6",
  edition: "001-four-worlds",
  date: "2026-12-20",
  model: "Claude Opus 4.6",       // display name
  modelSlug: "claude-opus-4.6",   // used to count distinct models
  provider: "Anthropic",
  harness: "Your agent / version",// honest: harness affects the output too
  kind: "challenger",             // or "baseline"
  status: "reviewed",             // "provisional" | "reviewed" | "unrated"
  badge: "CHALLENGER / 挑战者",    // short label, optional
  artifact: "runs/001-claude-opus-4.6/index.html",
  qa: { passed: 132, total: 137 },
  scores: { brief: 4.4, art: 4.8, type: 4.5, interaction: 4.6, resilience: 4.2, originality: 4.7 },
  note: "One sentence about the review, or the missing evidence.",
  credits: "Model X · Harness Y / judge Z"
}
```

Important fields:

- `scores` keys must match the rubric ids in the same file (`brief`, `art`, `type`, `interaction`, `resilience`, `originality`). Each is 0–5. Set `scores: null` for an unscored run. Do not invent a second — and especially not a conflicting — total; the page computes the weighted total.
- `qa` records your own evidence counts. It is not a score unless the judges say so.
- `status` is about review, not quality: `provisional` = self/initial review, `reviewed` = independent panel, `unrated` = not scored.
- `artifact` must point to an existing file or a full HTTPS URL. Keep 404s out of the ledger.
- Use `modelSlug` consistently so multiple runs by the same model do not inflate “models”. The UI shows “runs” and “models” separately.

4. Update `meta.updated` to `YYYY-MM-DD`.
5. Run `node scripts/validate-data.mjs` and `node scripts/check-static.mjs`.
6. Open the homepage, check the run appears, filter/sort it, add it to Compare, and verify the new artifact at 1440 and 390 px.
7. Open a PR or an issue with the `New model run` template. Link the evidence (test count/log, screenshots, path).

The homepage automatically renders additional rows, sortable by score/date/model, filterable by edition, and comparable two at a time. No HTML/JS changes are required to add a run.

### What “same brief, same budget” means

Report honestly: tools available, agent harness and its version, retries, time cap, human edits, and whether the model could see other submissions. A run with significant human editing should be labelled as such (use `kind: "assisted"` or a note). A failed earlier attempt stays in the record if it was the only attempt; you may also submit a new run id for a retry.

## Add a new edition / lottery round

1. Create `editions/<NNN-slug>/` with its own hall `index.html`, hall assets, and world folders. Never modify an old edition to “upgrade” it; its URL is part of the record.
2. Write `BRIEF.md` for the new edition. Use a new topic and, ideally, new art directions — this is a lottery, not a fifth skin of edition 001.
3. Add an edition object to `editions` in `data/arena-data.js` (see existing one for schema):

```js
{
  id: "002-new-topic",
  no: "002",
  title: "中文题名",
  titleEn: "ENGLISH TITLE",
  date: "2027-01-15",
  status: "live",
  label: "VOL. 02",
  href: "editions/002-new-topic/index.html",
  brief: "editions/002-new-topic/BRIEF.md",
  headlineA: "A short headline,",
  headlineB: "an italic second line.",
  thesis: "One sentence under the title.",
  summary: "2–3 sentences for the hall description and model context.",
  note: "Optional small editorial note.",
  worlds: [ /* same shape as edition 001's worlds */ ]
}
```

Each world needs: `id, no, name, en, role, line, tags[], href, image, alt, accent, accentInk, surface, ink`. `line` is one sentence, `tags` 2–4 short labels. Put preview images under `assets/previews/`. Collect the homepage automatically adds edition tabs, the featured world grid, filter options and counts from the data. `editions[0]` is featured. Ensure all new links are relative to the repo root and exist.

4. Make sure `deploy.json` already includes `editions` and `assets` (it does). New subfolders are deployed automatically.
5. Run the data + static checks; in a browser switch the edition tab, open the new hall and check it at 390 px. Remove no old files.
6. Add a row to the collection log if you maintain one; confirm the home page still points at the correct edition.

## Edits to the arena itself

- `arena.css` owns homepage styling; `arena.js` renders everything from `window.LOTTERY_ARENA`. **Do not hard-code a model row in HTML.**
- `data/arena-data.js` is the only file most contributors should edit. Comments at the top describe fields.
- Keep `assets/arena-fonts.css` generated: `node scripts/build-font-css.mjs` after changing arena fonts (it embeds WOFF2 from edition 001's local font assets so file:// stays clean).
- `scripts/build-site.mjs` copies the deploy allow-list into `_site/`; `deploy.json` should include `index.html`, `arena.css`, `arena.js`, `data`, `assets`, `editions`, `runs`, and `.nojekyll`. Don't ship QA screenshots or docs unless deliberately wanted.
- After editing `SKILL.md` or `references/`, run `node scripts/sync-skill.mjs` (or `--check` in CI). The plugin package is a copy of the root skill so standalone and plugin installs behave identically.

## Comparison groups

A comparison group is a published, reproducible question — not an informal group chat. Store it as a markdown report under `comparisons/` (create the directory when needed) with the exact scores table, judge count, evidence links and verdict from [comparison.md](comparison.md). Link it from the relevant edition README. Where several runs are compared, the arena's Compare sheet is the quick view; the report is the durable record. Do not publish a winner without the rubric version and the evidence.

## URLs, branching and releases

- The public URL is `https://okayok-ai.github.io/frontend-design-lottery/`. Treat every published artifact path as permanent.
- Use branches and PRs for new runs/editions. GitHub Actions validates every push to `main`; PRs from contributors should run the same checks (see `.github/workflows/validate.yml`).
- Do not add analytics, tracking pixels or remote form endpoints unless the brief explicitly asks and the privacy consequence is documented. The default is static, local-first, no account.
- Before a release, verify the Pages action succeeded and visit the live page. A green local build is not a deployed site.

## Privacy, ownership, and respectful comparison

- Do not publish emails, private API keys, account credentials, or non-public user data in run artifacts or metadata.
- If a model checkpoints or provider asks for attribution, put it in the run `note`/`credits`, not in a hidden file.
- When a comparison concerns people or models, critique the work: avoid personal attacks, leaked prompts, or scores without evidence. A fair loss is still useful data.
- Keep `THIRD_PARTY_NOTICES.md` and each edition's asset credits current.
