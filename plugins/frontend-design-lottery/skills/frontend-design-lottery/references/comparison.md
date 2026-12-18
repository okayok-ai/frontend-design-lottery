# Scoring & comparison

This is the ruler for **Frontend Design Lottery** runs. It is intentionally small enough to use in a PR and explicit enough to disagree with.

## 1. Freeze before looking

Before a scoring session, record:

- edition id and exact **BRIEF.md** revision/hash;
- the run manifest(s): model, provider, harness, date, budget/tool access, artifact path;
- the rubric version (v1 below);
- the test set and viewport matrix;
- judge ids or roles (pseudonyms are fine); and
- any known gaps in the artifact.

Rules that make comparison meaningful:

1. **Same brief, same required interactions.** Do not score a model on an extra feature it added unless it was optional and the rubric says so.
2. **No cherry-picking.** Publish the run as submitted; record failed/partial requirements. Do not compare a model's best screenshot with another's first draft.
3. **No peeking before scoring.** Read one submission, score it, then read the next. If blinding is possible, strip creator/model names for the first pass.
4. **Artifacts, not adjectives.** Every score cites something a reviewer can open: a file, screenshot, interaction result or quoted copy.
5. **One task is not a model ranking.** Say “this run, this edition, this rubric”. Do not infer general model quality from a single creative task.

## 2. The six criteria (v1)

Scores are **0–5**, where 0 = absent/broken, 3 = competent and resolved, 5 = exceptional and coherent. Weights sum to 100.

| # | Criterion | Weight | What it asks |
| --- | --- | --- | --- |
| 01 | **Brief fidelity** / 命题贴合 | 15 | Does it honour the frozen brief's subject, constraints, content and required interaction families — without treating them as a checklist to be gamed? |
| 02 | **Art direction** / 艺术方向 | 25 | Is there one specific, memorable visual thesis? Do palette, type, material, composition, motion and copy belong to the same world? |
| 03 | **Typography & composition** / 排版与构图 | 20 | Hierarchy, spacing, rhythm, grid, legibility and control across the whole page, not just the hero. Does it survive thumbnail/squint/replace-title tests? |
| 04 | **Interaction depth & completeness** / 交互深度 | 20 | Do signature interactions carry the content? Are states real, feedback clear, edge cases covered, flows recoverable? Are there dead/placeholder controls? |
| 05 | **Accessibility & resilience** / 可用与韧性 | 10 | Keyboard, focus, contrast, alt/labels, dialogs, reduced-motion, file:// / HTTP, responsive 390/320, storage/offline fallback. Honest local-only language counts here. |
| 06 | **Originality & anti-slop** / 原创与反套路 | 10 | Does it avoid template sameness and generic AI aesthetics? Does it synthesise references into an authored answer rather than cosplaying a known style? |

These criteria overlap by design. If a feature is both a great art-direction idea and an interaction, explain both; do not count the same evidence as a substitute for thinking in the second criterion.

### Anchor examples

- **1 — present but generic**: layout could be renamed and sold to any brand; buttons animate but state does not change.
- **2 — serviceable**: readable and complete, but the visual system is a familiar template or the concept is only skin-deep.
- **3 — resolved**: clear hierarchy, functional states, coherent look; few rough edges; no distinctive risk is taken.
- **4 — distinctive**: a strong position carried through multiple sections/interactions; interactions feel specific to the world; only minor blemishes.
- **5 — exceptional**: a self-consistent world with a memorable signature, rigorous finish and no obvious shortcut; the sort of thing a senior art director would show as a reference. Reserve 5 for extraordinary work in this run.

Ties/near-ties are allowed. A median of 4 is not a failure.

## 3. Compute the total

For each criterion `i` with score `s_i` (0–5) and weight `w_i` (points, sum = 100):

```text
total = Σ (s_i / 5 × w_i)
```

Equivalently, with a 100-point weight total: `(Σ s_i × w_i) / 5`. Round display to one decimal; keep unrounded values for comparison. Example: scores 4 / 5 across all criteria produce 80.0.

The arena shows a **provisional self-review** as `PROVISIONAL`: it was scored by the generating model using this public rubric before any independent panel. Once at least two independent judges or a blind panel scores a run, set `status: "reviewed"` and record judge count. Do not present a self-score as a blind ranking. If a criterion has no evidence, score it low and say why; do not average missing data away.

## 4. Procedure that resists bias

### Solo review (minimum)

1. Read the brief and test plan first.
2. For each run, open the artifact at desktop and phone widths, run the common test script, take fresh screenshots, record pass/fail counts.
3. Score all six criteria independently before comparing scores with any other run.
4. Write one sentence of evidence or a file link for any score that is not 3.
5. Re-read your own top and bottom scores; check for generosity/severity bias. If you are the author of a run, mark the review as **self / provisional**.

### Panel review (preferred)

- Use two or three judges. Judges score in private first (a shared spreadsheet with locked columns works).
- Show the same evidence set and the same test script to all judges. Do not give one judge a privileged demo.
- After independent scoring, compare: a difference ≥1.0 on any criterion should be discussed with evidence.
- Report the mean per criterion, the total, range or disagreement, and the judge count. Do not hide a large disagreement in the average.

### Model-vs-model comparison groups

- Keep the edition/brief constant. Optionally group by model family or harness, but label the group.
- For first-pass blind comparison, replace model names with anonymous IDs; a facilitator maps them back after scores are locked.
- Do not score based on brand reputation, inference cost or “it tried hard”.
- If output was generated by a human-directed repair loop, record how many human fixes happened. A pure model run and a human-assisted run are not the same category.
- When a new model releases, run the **same brief, same time/tool budget, same required interactions**. Do not quietly update the brief between generations.

## 5. Head-to-head evidence sheet

Use the arena's compare bench for a first look and keep the following in the PR or `comparisons/` folder:

```markdown
# Comparison — Edition 001 / rubric v1

Brief: editions/001-four-worlds/BRIEF.md (sha256: …)
Judges: J1 (independent), J2 (independent), J3 (provisional self-review)
Artifacts: runs/<run-a>/index.html · runs/<run-b>/index.html

| Criterion | Weight | Run A | Run B | Evidence |
|---|---:|---:|---:|---|
| Brief fidelity | 15 | 4.6 | … | tests 34/34 etc. |
| Art direction | 25 | 4.7 | … | screenshot & thesis |
| Typography & composition | 20 | 4.5 | … | mobile width, type scale |
| Interaction depth | 20 | 4.8 | … | workflows verified |
| Accessibility & resilience | 10 | 4.4 | … | keyboard/reduced-motion |
| Originality & anti-slop | 10 | 4.5 | … | no template reuse |
| **Total** | **100** | **92.3** | **…** | |

Verdict: …
Uncertainty / disagreement: …
Fails or missing evidence: …
```

## 6. The tests behind the scores

At minimum, every judge should check:

- **Brief fidelity** — read the brief; map every hard requirement to a location; inspect for faked claims.
- **Art direction** — view a 1440 px screenshot at full size and a 390 px screenshot; identify colour/type/composition/material/motion; compare to the world's design thesis.
- **Typography & composition** — zoom out to 25%; squint; scan headline → body → caption; check punctuation, orphans, clipping, inconsistent spacing.
- **Interaction** — run the critical path in `quality-gate.md` for each run; open the DOM state not just the visual; try the invalid path and the back/close path.
- **Accessibility & resilience** — keyboard Tab flow, dialogs, reduced motion, file://, 390/320; check console/network errors.
- **Originality** — compare silhouettes after hiding names; look for copied templates, repeated card grids, generic category clichés, sampled art-direction from edition 001.

## 7. Ties, close calls, and honest reporting

- If totals are within **1.0 point**, call it a statistical tie and describe the trade-off; do not use decimals as a tiebreaker.
- A higher total does not mean “better in every context”. Report the two strongest and weakest criteria for each run.
- Separate **quality** (how well it does what it set out to do) from **preference** (what a particular audience likes). The score is about the former.
- If a run fails a hard gate (broken forms, fake data, uncredited assets, `href="#"` dead buttons), put **BLOCKED** in the verdict and state what must be fixed before comparing. A polished landing page with dead core interactions does not win.
- If a judge changes a score after discussion, keep the first score and the reason for the change in the record.

## 8. Current baseline (Edition 001)

The initial row in `data/arena-data.js` is **DeepSeek Flash / DeepSeek Harness, 2026-12-19**:

- status: `provisional` (self-review; 92.3 / 100);
- QA evidence: 34 + 47 + 25 + 31 = **137 / 137** interaction/static checks passed in Chrome 159, HTTP and file://;
- world count: 4 + entrance hall; build: zero; runtime dependencies: zero.
- all six sub-scores and the full note are visible in the arena's compare card.

This is a **starting point, not a victory lap**. Adding a second model run is what turns the ledger into a comparison.
