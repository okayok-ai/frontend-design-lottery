---
name: frontend-design-lottery
description: Generate a multi-world frontend design lottery from one frozen brief — one interactive entrance hall plus several radically different, fully working zero-build websites — and score model runs for comparison. Use when the user asks for a “前端设计抽卡”, a design lottery, multi-art-direction web concepts, a model-vs-model design benchmark, a new edition, a comparison group, or an audit of an existing lottery.
---

# Frontend Design Lottery

**One brief → N radically different worlds + one entrance hall → the same ruler → a public result.**

This is a design benchmark disguised as a small exhibition. Every world must be a complete, usable website, not a mood board or a re-skin. The unit of comparison is not “how much did the model ship” but **how clearly and rigorously it can take a position**.

## Non-negotiables

1. **One frozen brief is the control variable.** Every model, edition and comparison group gets the same text, same scope, same constraints. Save it as `BRIEF.md`; do not change it after a run begins.
2. **Worlds differ by design thesis, not by hue shift.** Each world has its own type system, composition, material, motion and interaction logic. Two worlds must not share a CSS file or page skeleton.
3. **Every world is a real website.** All controls change real state; nothing is a fake button, a lorem paragraph, a `#` link or a “sent” message with no send. If it is local-only, say so in the UI.
4. **Zero build, no framework.** Native HTML5 / CSS3 / ES6+. Each site opens by double-clicking its `index.html`; also run over HTTP. No npm step for a visitor.
5. **The hall is the fifth design.** It is not a neutral wrapper or the average of the four worlds. It is where the rules of seeing are set.
6. **Evidence before adjectives.** A run is complete only after browser tests, screenshots and honest evidence. “Looks good” is not a QA result.
7. **Provenance is part of the work.** Original SVG / CSS / Canvas, licensed photos and fonts are labelled. Never silently reuse another person's folder, screenshot, or code.
8. **Do not let model comparison turn into leaderboard theatre.** A baseline may be marked provisional; unscored runs stay unscored. Never invent scores or competing runs.

## Load what you need

Read these files only when the task reaches that phase:

- [references/art-direction.md](references/art-direction.md) — before inventing worlds or judging visual work.
- [references/interaction-catalog.md](references/interaction-catalog.md) — when turning the brief into features and testable states.
- [references/quality-gate.md](references/quality-gate.md) — before you claim completion; includes the file/HTTP QA matrix.
- [references/comparison.md](references/comparison.md) — when scoring or comparing worlds, models, editions or comparison groups.
- [references/repository-layout.md](references/repository-layout.md) — when extending this arena or publishing a run.
- Fast local checks: [scripts/check-static.mjs](scripts/check-static.mjs), `scripts/validate-data.mjs` (in this repository).

## Pick the mode

- **New lottery** — make a hall + N worlds from a brief (default N = 4).
- **New edition** — same arena, new brief and new worlds. Add a new `editions/NNN-slug/`, never overwrite an old edition.
- **New model run** — one model answers a frozen edition brief. Store the artifact and a `runs` record; preserve its scores as given.
- **Comparison group / score** — judge at least two runs against the same rubric, with evidence. See `comparison.md`.
- **Audit / upgrade** — find the weakest world-system and strengthen it without erasing its identity. Record what changed and rerun the check.

If the user has not specified the subject, audience, language or must-have interactions, ask at most **three** high-leverage questions in one message. If a reasonable default exists, choose it, state the assumption in one line, and proceed. Do not stall on a long questionnaire.

## Workflow

### 0 · Freeze the brief

Write one canonical brief containing:

- the subject / brand / editorial premise and the language;
- the number of worlds and the hall's job;
- the mandatory interaction families for each world;
- technical limits (zero build, file://, viewport range, reduced motion, local-only data);
- evaluation rules and what “done” means.

Then append the run parameters separately: model, provider, harness, date, budget/tooling, and any exceptions. **Run parameters are evidence, not part of the creative brief.** Do not let the model write its own brief after seeing other runs.

### 1 · Cast the worlds before writing layout

Read `art-direction.md`. Write a short **design ledger** before code. One row per world:

```text
WORLD 01 — name
Thesis:     What is this world arguing about the brief? (one sentence)
Type:       display / text / mono — why these voices?
Palette:    dominant, ink, one accent — named material or mood
Composition: the signature move + the reading grid
Signature:  the one interaction/visual idea a visitor remembers
Avoid:      the local clichés this world refuses
```

Choose worlds that differ on **at least three axes**: light/dark, quiet/loud, ornament/reduction, editorial/interface, warm/technical, analog/digital. A spectral quartet is stronger than four flavours of premium card UI.

Do not decide the hall's look until at least two world theses exist. The hall should be designed *about the contrast*, not sampled from one world's palette.

### 2 · Build each world as an independent site

- Each world owns its folder, assets, CSS and JS. Short names, one entry file, relative links only.
- Start with a vertical slice of the most distinctive moment. A strong hero with true typography beats six generic sections.
- Design the interaction content, not the other way around. Use `interaction-catalog.md` to choose 2–4 substantial loops per world, not ten decorative widgets.
- Copy is content. Use specific names, dates, prices, risks, constraints, short histories and point-of-view prose. No lorem ipsum, no “elevate your brand”.
- Canvas only when it earns its place: DPR cap, resize, one rAF loop per canvas, pause off-screen/hidden, a static frame for `prefers-reduced-motion`.
- Native dialogs/drawers: `aria-expanded`, labelled close, Escape/backdrop/close button, focus return, scroll lock, background inert. Local state in `try/catch` around storage.
- Put a quiet route back to the hall in every world. Deep links must survive refresh.

When parallel agents work, give **one owner per world directory**. Never let two writers share a file. The integrator reviews the final tree and reruns the gate; a subagent's “passed” is not evidence.

### 3 · Build the hall

The hall turns a set of sites into one exhibition:

- four preview areas that expand smoothly on hover/focus, reveal a genuine introduction, and navigate by click;
- native anchor links to every world plus a purpose-built guide (not a dead button);
- keyboard preview (`←` `→`, Tab/Enter, Escape) and a touch / narrow-screen catalogue with direct links;
- an intentional wrapper design, responsive down to 320 px, with reduced-motion fallbacks;
- no autoplaying media, no external dependency required to navigate.

### 4 · Put it through the gate

Read `quality-gate.md` and run it before saying “done”.

Minimum sequence:

1. `node scripts/check-static.mjs` — links, anchors, IDs, placeholders, local files.
2. Browser-test each world and the hall over **file://** and HTTP.
3. Exercise every signature interaction, including invalid form → valid form → confirmation, empty/populated states, close/reopen, refresh persistence, back/forward.
4. Inspect screenshots at desktop and phone widths; assert no horizontal overflow and no clipped controls.
5. Confirm zero console errors / failed requests, reduced-motion fallback, and honest local-only language.

Record actual pass/fail counts and any known limits. A single real broken interaction blocks completion; never disguise it with “mostly works”.

### 5 · Score and compare (only when asked)

Use `comparison.md`. Freeze the rubric before viewing outputs where possible. Score independently first, then compare; anonymize model names for the first pass; keep a written reason for every score. Report uncertainty and ties. One task is not a universal measure of a model.

### 6 · Package and extend

- Write a README that explains the **idea**, not just a file listing. State what is original and what came from elsewhere.
- Publish a machine-readable ledger: editions, worlds, rubric, runs. In this repository that is `data/arena-data.js`.
- A new run should be data only — no fork of the site required. A new edition gets a new folder; old URLs stay alive.
- Add `LICENSE`, asset credits, a validation workflow and a Pages deploy workflow before announcing the URL.

## Interaction floor

Every world needs more than good typography. At minimum:

- keyboard reachable controls, visible focus, skip link, working anchors;
- a signature change-my-mind interaction (filter, 3D-ish preview, generative lab, live personalization, timeline, etc.);
- honest feedback, empty states and error states for every form;
- native-dialog semantics, Escape, backdrop and focus return;
- no page-level horizontal overflow at 1440 / 1024 / 768 / 390 / 320;
- a real fallback for motion and, where relevant, offline fonts.

See the catalog for eleven reusable interaction families and their edge cases.

## Hard rejects

- Reusing the same centred column, three-card row and gradient CTA across “worlds”.
- Fake browser chrome as the whole concept; fake metrics; fake clients; fake currency.
- Pill-shaped components everywhere, purple-gradient-on-white, glassmorphism by default, emoji as icon system.
- Unlabelled stock photos, copy lifted from other folders, hidden scrollbars to mask overflow.
- A “success” toast without a state change. A model name in the table without a real artifact. “100%” without a test log.
- Replacing the original edition when an arena needs a new one.

## Deliverable

Return:

1. the files and their entry points, with the hall linked first;
2. a 3–5 line thesis for each world and the signifying interaction;
3. evidence: browser method, viewport matrix, test counts, known limitations;
4. provenance: which assets are original, which are licensed third-party, which are model-generated (should be none unless the brief allows it);
5. when a run is scored: scores, weights, confidence and the exact rubric version.
