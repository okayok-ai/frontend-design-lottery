# Quality gate

Run this before saying “done”. A design lottery has to survive both an art director and a QA engineer. The goal is not a green check-list for its own sake; it is to make sure the concept actually works for a visitor.

## A. Structural pass (fast)

From the project root:

```bash
node scripts/validate-data.mjs    # only in the arena repo; validates editions/runs/rubric
node scripts/check-static.mjs     # links, anchors, local files, duplicates, placeholders
node scripts/sync-skill.mjs --check
```

`check-static` is a regex-based **triage** tool, not a browser. It must report:

- every local `href` / `src` / CSS `url(...)` resolves (including directory → index.html);
- no dead same-page anchors; no duplicate `id`s;
- no `href="#"`, `javascript:void(0)`, empty srcs or unfinished template markers;
- no `lorem ipsum`, `@@NEXT@@`, TODO copy in visible HTML.

Fix failures before moving on. If a false positive is unavoidable, document the reason in the PR/commit rather than silently deleting the check.

## B. Browser evidence (the real gate)

Use a real browser automation stack (Playwright with installed Chrome/Chromium, or equivalent). Run against **both** `file:///.../index.html` and a local HTTP server (`python3 -m http.server 4173`). Opening only via localhost hides file-protocol bugs.

For every HTML surface:

1. Collect `pageerror`, console errors, failed requests and HTTP ≥ 400 responses. Required: zero unexpected errors. Missing favicon is a real 404; add one rather than ignore the console.
2. Load at 1440×900, 1024×768, 768×1024, 390×844 and 320×700. Assert `scrollWidth <= clientWidth` (allow the browser scrollbar difference, not overflow). Check `html` and `body`.
3. Take at least one screenshot per surface at desktop and mobile widths and **look at it**. Layout bugs are often invisible to selectors.
4. Click every working loop you claimed. Use real clicks/keyboard where possible. Check empty, invalid, partial, populated and closed states.
5. Keyboard pass: Tab through header/nav/main controls, visible focus, Enter/Space actions, arrow keys where advertised, Escape closes top layer, focus returns to opener.
6. Check that all dialogs are `showModal` or otherwise focus-trapped; background cannot be scrolled or clicked while open.
7. Reload after localStorage writes and confirm expected persistence. Simulate storage unavailable (`Object.defineProperty(window,'localStorage',{get(){throw Error('blocked')}})` or context override) and confirm page still works honestly.
8. Re-test with `prefers-reduced-motion: reduce`: no content may stay hidden; no essential motion; no endless ticker/canvas.
9. Inspect images after scrolling: `complete && naturalWidth > 0`; hidden lazy images inside closed dialogs are fine, but the image must load when that dialog opens.
10. Check `innerText` and screenshots for invented API/data claims, dead external links, missing credits and instructions without a context.

### Minimum viewport matrix

| Viewport | Why |
| --- | --- |
| 1440×900 | exhibition desktop / final composition |
| 1024×768 | small laptop, tablet landscape; menu/navigation transitions |
| 768×1024 | tablet; two-column or condensed layout must remain legible |
| 390×844 | modern phone; touch targets, dialogs, 1-col layouts |
| 320×700 | minimum supported width; text and controls must not clip |

If the product claims “works on mobile”, 390 and 320 are non-negotiable. Use real scroll to bottom; some bugs appear only after flex/grid items expand.

## C. Visual review (still objective)

For each world:

- **Squint test**: hierarchy and one memorable shape remain when blurred?
- **Thumbnail test**: does it survive at 320 px wide?
- **No-font test**: block Google Fonts / remote fonts; does the fallback stack preserve layout and tone?
- **Swap test**: replace the brand name with a generic one. If the design still fits everything equally, the art direction is generic.
- **Copy test**: any lorem, invented statistic without a fiction label, or English used as decoration where it hurts understanding?
- **Crop test**: inspect screenshots at desktop and phone for overlapping type, clipped cards, one-word widows, nav wrapped under controls.
- **Provenance test**: can you point to the source/licence of every photo/font? Are original SVG/Canvas clearly authored for this project?

Screenshots must be generated from the actual final pages (browser screenshot), not manually mocked or AI-generated.

## D. Interaction acceptance map

For each item claimed in the brief, the run needs a test record like:

| Promise | Test (observable) | Evidence |
| --- | --- | --- |
| scroll-linked tea colours | scroll each section, read name, swatch, `aria-current` | 5/5 states |
| booking form rejects bad phone | submit invalid phone, inline error visible, card not shown | pass |
| Canvas lab Export | click export, download event, non-empty `.png` | 665,902 bytes |

Record counts from actual assertions. `137/137 checks` must mean 137 assertions that can fail, not 137 clicks. Keep known gaps explicit.

Useful failure-mode checks:

- first invalid focus after a failed form; re-submit after fixing; code uniqueness on two bookings;
- quantity decrement disabled at 1; remove last item lands focus on a sensible control;
- reader next/prev wrapping; scroll resets to top; modal can be closed twice without throwing;
- clicking the backdrop closes only when the event target is the backdrop, not a child;
- filter to zero results then reset; count, DOM rows and visible state agree;
- page reload after changes (cart/typography/view) restores state; file:// storage exceptions handled;
- hidden tab/visibilitychange pauses timers/canvases; resumed correctly;
- `prefers-reduced-motion` still exposes every section.

## E. Accessibility / resilience checks

- One H1 per page; logical H2/H3 order; landmark elements (`header`, `nav`, `main`, `footer` names where several exist).
- Accessible names for icon buttons, links and inputs. Placeholder is not a label.
- Errors tied with `aria-describedby`; invalid fields get `aria-invalid`; status via polite aria-live (not every keystroke).
- Native dialogs have `aria-modal`/labelled-title; focus trap and return. Keep background `inert` where supported.
- Touch targets ≥ roughly 40px, focus outline never clipped by overflow. User-scalable viewport (never `maximum-scale=1`).
- Images: width/height or aspect ratio to avoid CLS; meaningful alt text for content images; decorative SVG aria-hidden/focusable=false.
- `<html lang>` and language switches. No keyboard traps; no scroll hijacking.
- Performance: one rAF per canvas; DPR cap; Canvas off-screen pause; total transferred bytes sensible (photo assets compressed). No external JS frameworks required for core content.
- If local font URLs throw CORS errors under `file://`, embed the WOFF2 as a data URI in CSS. If a form works only with a server, do not present it as local.

## F. Open-source release checklist

- README explains concept, quick start, structure, comparison model, asset provenance and licence.
- MIT/other licence present. Third-party photos/fonts have notices or source lists.
- No API keys, credentials, private email, machine-specific absolute paths or `.env` in tracked files.
- `.gitignore` excludes builds, local QA scratch, dependency folders. Do not ignore source assets.
- Page loads from GitHub Pages: deploy workflow exists and actually succeeded; check the deployed URL (not only Actions logs).
- No invented comparison rows or scores. Mark provisional self-review clearly.
- Actual `file://` run tested after the final copy, not only before the last change.

## G. Definition of done

A run is done when:

- [ ] static + data + sync checks pass;
- [ ] zero runtime/console errors on file:// and HTTP;
- [ ] every claimed interaction has a real observable test;
- [ ] 320 px viewport holds without horizontal overflow; dialogs fit at 390 px;
- [ ] keyboard-only and reduced-motion sessions complete the primary task;
- [ ] provenance, licences and local-only disclaimers are visible;
- [ ] a new run can be added by editing data only (if arena);
- [ ] an independent reviewer can reproduce the evidence.

If a row fails: fix it, not the story. If a limitation is intentional, put it in the report and in the README next to the claim.
