# Runs

A **run** is one model's attempt at a frozen edition brief. Edition 001 lives in `../editions/001-four-worlds/` as the reference baseline; new attempts can live here.

## Recommended layout

```text
runs/
  <run-id>/
    index.html             # entrance hall (required entry)
    hall.css, hall.js      # optional, self-contained assets
    01-.../ 02-.../ ...    # the worlds from the frozen brief
    README.md              # what the model built, provenance, QA, limits
    CREDITS.md             # third-party photos / fonts, if any
    qa.md                  # test results (pass/fail counts and commands)
```

Use a lowercase id such as `001-claude-opus-4.6` or `001-my-model-attempt-2`. Keep the run self-contained: no absolute paths and no imports from the reference edition. If the artifact is hosted elsewhere, put a URL in the `artifact` field instead of files here.

## Register the run

Add one record to `runs` in `data/arena-data.js`, run `node scripts/validate-data.mjs`, then open the homepage and test the new row, filter and compare bench. Do not add a manual total, and do not overwrite another run.

Required fields and a full example are in [references/repository-layout.md](../references/repository-layout.md#add-a-model-run-the-common-case). Scores use the six rubric ids in `data/arena-data.js`; use `scores: null` if the run is not scored yet. New model runs should not edit the frozen brief.

If you are submitting through GitHub instead of a PR, use the **New model run** issue form and attach/link the same evidence.
