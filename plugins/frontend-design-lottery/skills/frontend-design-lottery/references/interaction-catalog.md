# Interaction catalog

Use this to turn a brief's requirements into **stateful, testable interactions**. Choose 2–4 substantial loops per world, plus the hall. Do not tick every row at once. A signature interaction should be meaningful to that world's thesis, not a dashboard widget.

For each interaction, make four things explicit in the design ledger:

1. the state that changes and the visual feedback that proves it;
2. every way back (close, reset, empty, error);
3. keyboard/focus/ARIA behaviour;
4. how the test will prove it in a real browser.

## Global floor (every page)

- Native `<a href>` for navigation; in-page anchors resolve to real IDs; current section is marked when appropriate. No `href="#"`, no `javascript:void(0)`.
- Visible `:focus-visible`, logical tab order, skip link, semantic headings, language attribute(s). Mobile menu closes on Escape and on selection.
- Images have meaningful alt or are decorative (`alt=""`, `aria-hidden`); decorative canvas is hidden from AT.
- Blur/opacity-only reveals must not hide content to assistive tech. Respect `prefers-reduced-motion`; motion is never the only path to content.
- No page-level horizontal scroll at 1440, 1024, 768, 390 and 320 px. Decorative overflow lives inside an `overflow:hidden` ancestor.
- External font loading cannot be required for layout. Test with the font request blocked; fallback stacks must work.
- No console/page errors or failed requests. `file://` must work: avoid fetch/XHR for local data, embed fonts as data URIs when local font URLs are blocked by CORS, and wrap storage in `try/catch`.
- If the page claims something is saved/sent, the destination and truth must match. Local-only is fine; say so.

## 1 · Entrance hall (the portal)

**Must actually change:** hover/focus expands a world (layout transition), preview copy and rich artwork appear, click navigates, direct links remain always available.

- Use real `<a>` cards and a clear “进入 / enter” affordance. Do not make a card with a button inside an anchor.
- On desktop, let flex/grid tracks grow and reveal copy. On touch/narrow screens switch to a catalogue where copy is already visible; do not require hover.
- Keyboard: Tab focuses each world, `←`/`→` preview while focus is inside the gallery, Escape collapses, Enter navigates. Preserve native Tab order.
- Guide dialog: `showModal()`, close button, backdrop and Escape; restore focus to opener; lock background scroll.
- Show the rule (how to read/enter), all four direct links, and a way back from every sub-site (footer link).

**Test:** hover each world → measure active/layout; Tab + arrows; click both a card and a header direct link; open/close guide; resize through 1440/768/390; verify every href exists.

## 2 · Scroll-linked narrative

**Used for:** tea menus, chapter colour, sticky specimen, data sections.

- A sticky visual updates as real content sections pass a defined focal line. Use `requestAnimationFrame` for scroll reads, avoid layout thrash, keep the active index in sync with `aria-current` and anchor links.
- If a visual changes colour, change the actual CSS variable/canvas palette, not just a caption.
- Provide a click/name control that jumps to each section. The page must still read linearly if JS or sticky fails.
- Make the mobile layout a single column; don't trap the visual in half a viewport.

**Test:** programmatically scroll each section to the focal line and assert info, swatch, active item; click every jump; reload at a hash.

## 3 · Timed sequence / auto-advance

**Used for:** craft steps, guided tours, slides.

- Show a visible timer and progress; the next state must not arrive before the displayed duration.
- Pause on explicit pause button, hover/focus, tab hidden, out of view. Resume must be explicit or clearly signalled. Manual selection resets the timer.
- Use real buttons for steps. Don't use `setInterval` with overlapping state; a single timestamp-based loop is easier to pause and test.
- Announce changes politely; don't steal focus.

**Test:** wait for auto-advance, hover/focus to freeze, press Next/Prev, hide the tab. Use whichever selector represents state in code (e.g. `aria-current="step"`), not an old class name.

## 4 · Collection drawer / cart

**Used for:** tea ware, coffret bag, saved objects.

- Buttons add real items, update a visible count, open a drawer, announce addition. Empty, one-item and many-item states exist.
- Quantity +/−, remove, clear, subtotal recomputed from a single source of truth. Provide a disabled reason for impossible actions (e.g. quantity 1 can't decrease).
- Save to `localStorage` inside `try/catch`; reload restores. Never store secrets.
- The drawer is a labelled dialog: close button, Escape, backdrop, focus return, background inert, body scroll lock. On close-by-removing-last, move focus to a logical control.
- Do not promise payment/shipping if not implemented. Show local-only wording.

**Test:** add 2 kinds, increment, decrease, remove all, reload, clear; close by every path; verify focus returns; assert subtotal math.

## 5 · Reader modal / book

**Used for:** essays, journal, magazine article.

- Use a real `dialog` or equivalent focus-trapped layer. Title/standfirst/author/date and body are populated from data; next/previous work and wrap.
- Reset scroll to top when switching. Update the label (“01 / 03”), previous/next titles and a live announcement.
- Escape and backdrop close; X has an accessible name; focus returns to the exact triggering button. Lock background scroll; background is inert or inaccessible.
- Body must be substantive, not three lorem paragraphs. Footnotes link to targets (and back) if present.

**Test:** open each entry, next/prev wrap, switch scroll reset, Escape/backdrop/X; verify focus return; check mobile width.

## 6 · Validated form → confirmation artifact

**Used for:** tea booking, project brief.

- Fields have `<label for>`, hints, required state and inline error elements linked with `aria-describedby`. Validate on submit; afterward validate live. Errors must not rely on red alone.
- Validate realistic formats: phone (allow spaces/dashes, then test strict pattern), date today-or-later, party 1–12, email, required select, min description length. Empty submit should show every relevant error and focus the first invalid field.
- On success, produce a real artifact: a dynamic ticket/receipt with a unique reference, all inputs echoed, and a copy/print or reset action. Do not fake a backend. Say “saved locally / contact us to confirm” and include the actual phone/email.
- Handle repeated submits: disable during handling; new reference each time; no duplicate IDs. If storage fails, still show the receipt and explain storage is unavailable.
- Reset returns to the form and clears state; history is bounded (`slice(-N)`) if persisted.

**Test:** empty → errors count; fix one field at a time; invalid formats; valid submit → receipt data; copy/clipboard (or fallback); new/reset; reload persistence; assert no fake “sent” copy.

## 7 · Multi-axis filter matrix

**Used for:** six case studies, taxonomy archives.

- Offer two independent dimensions (discipline × market/year) with All in each and AND logic. Show result count, current logic summary, empty state and working reset.
- Buttons use `aria-pressed`; updates are synchronous with the DOM. Do not hide filters behind hover.
- Preserve focus after filtering. Consider keeping a visible card layout aligned (masonry can jump) and use `hidden`/`display:none` consistently with ARIA.
- Empty-state link/button must actually clear the filters.

**Test:** one dimension; combine dimensions to a single result; construct a zero-result intersection; reset; assert visible card count and count label, not only an internal array.

## 8 · Case detail dialog / drawer

- Click, Enter or Space opens; cloned art in the dialog must not duplicate IDs/aria controls. Populate title, context, challenge, approach, outcomes (numbers), scope and credits.
- Next/previous moves through the **unfiltered** or current context (state your choice); close X; Escape; backdrop; focus return; body scroll lock.
- Long dialog content scrolls inside itself, never the page behind. At phone sizes the dialog uses full available width.

**Test:** open, change detail, next/prev, close every way, scroll inside, check background lock and focus return.

## 9 · Generative Canvas lab

**Used for:** AXIOM LAB, data art, live pattern.

- Canvas sizes to its CSS box × DPR (capped ≤2); listens to ResizeObserver/window resize; one rAF loop. Pause when off-screen/hidden.
- **Wave / Orbit / Grid** (or analogous) use different algorithms, not the same particles rotated. Sliders (Density, Speed, Flow) update the actual generator and a visible numeric output.
- Randomize sets all parameters coherently; Pause toggles `aria-pressed` and actually stops the frame; Export downloads a real PNG (with current parameters) via `toBlob`/`toDataURL`.
- In reduced-motion, present a designed still frame; an explicit Play button may animate it.
- Put controls in DOM, not painted into canvas; every input has a label.

**Test:** canvas pixels change while playing; switching mode changes pixels/state; slider values reflected in stage data; randomize changes state; pause stops frame; export triggers a non-empty PNG; resize.

## 10 · Multi-step brief / configurator

**Used for:** project brief, gift box, custom bottle.

- Steps show progress (labels + fill/percentage). Current step has a heading and submits only its panel. Back works without losing previous values.
- Required fields per step with real checks. Next does not advance on error; focus first error. Final submit validates all steps; success shows a receipt with reference and all selections and clearly states local-only/no payment.
- Provide a live summary that updates on input (text, services, chips, prices). A summary is not a substitute for validation.
- Keyboard focus moves to step heading on change (if appropriate) and not via scroll only. Avoid hidden required controls with `display:none` preventing screen readers; use `hidden` per step.

**Test:** empty next at each step; fix; back/next; select chips/radios; totals; submit valid; receipt values; restart clears.

## 11 · Tabs, pyramid, note explorer

**Used for:** fragrance pyramid, categories, references.

- Proper tab pattern: `role=tablist`, `role=tab`, `aria-selected`, `aria-controls`; arrow keys optional if you also keep Tab access; panel labelled by active tab.
- Clicking a note/chip displays real detail in a live region. If there is a default, it exists on first load too.
- Changing the main object (fragrance, item) must reset dependent note detail safely; don't leave stale labels.

**Test:** click each tab/note; read aria-selected and changed panel content; keyboard arrow; switch parent object and ensure panel resets.

## 12 · Atmosphere / theme switch

- Three presets change CSS variables and a `data-*` attribute on a real ancestor; the visible scene, copy and decorative motion change, not a toast.
- Keep contrast in every theme. A no-JS/default default should still be readable. Persist only if it is worth remembering.
- Use `aria-pressed`; don't call it a theme switch if it only changes a small card.

## 13 · Live personalization / engraving preview

- Input has a grapheme-aware limit; strip `< >` or other unsafe characters; show count and empty/default state. Live preview uses text content, not unsafe `innerHTML`.
- Long names wrap or scale inside the object; test CJK, Latin diacritics, emoji at the limit. Letter spacing may need per-line adjustments; keep the preview inside its silhouette.
- Options such as font/size update both preview and price. “Add to bag” stores the exact configuration and the displayed price recomputes from the same source.
- Clear button resets preview, count and fee; its disabled state is true when empty.

**Test:** empty, Unicode/emoji, 12 graphemes, clearing, size/font changes, add-to-bag summary and price.

## 14 · Shopping bag and reservation checkout

- Bag rows include name, configuration, unit price, quantity, remove; subtotal recomputes; persistence. Local-only footnote visible.
- Checkout is a real form with inline errors (name, email or phone, street, city, postal, optional note). Validate on submit and live. Success view shows a reservation reference, full line items, contact/address, and a clear offline/no-charge disclaimer.
- After success, “continue” closes and resets; no duplicate background scroll; state remains consistent if reopened. Copy reference uses Clipboard API with fallback/feedback.
- If money is involved, never pretend a card was charged. This is not a real shop.

**Test:** add from atelier and from configurator; qty/remove; empty bag; invalid checkout; valid; confirm data; continue; reload persistence.

## 15 · Reading index: view, sort, typography

- Grid/list toggle uses actual CSS layout changes (not just a class no visual change). Keep articles in DOM in sorted order if sorting; preserve state in storage; expose `aria-pressed`.
- Floating TOC tracks the current story from viewport position, shows progress; clicking scrolls smoothly and can keep the chosen story highlighted while its card stays in view. On mobile, the TOC can become a sheet dialog; link closes it and lands correctly.
- Reader type controls: at least 2 fonts, 15–26 px size, line-height 1.6–2.2, reset, numeric outputs. Apply to body text via CSS variables; persist in `try/catch`. Verify **computed** style changes and no overflow at max size.
- Long article bodies need subheads, pull quotes and real content; footnotes should resolve.

**Test:** toggle view (measure width/columns), sort ordering, reload memory; click TOC and check scroll/highlight; type controls; next/prev resets; close returns focus.

## 16 · Film gallery + lightbox

- At least six locally stored images with descriptive alt/captions; the lightbox is a labelled dialog with count, caption, credit/meta, prev/next buttons, arrow keys and thumbnail strip.
- Preload neighbors; guard against rapid clicks; Escape/backdrop/close button; focus returns to the triggering frame. Body is scroll-locked.
- Images have intrinsic width/height or aspect-ratio to avoid layout shift. On mobile let the image fit and allow caption to scroll if necessary.

**Test:** open every frame via grid; ArrowRight/Left; thumbnail; close by Escape/backdrop/X; check image naturalWidth > 0; verify focus return.

## Interaction QA heuristics

- Use the DOM property/state the implementation really uses (`aria-current`, `data-view`) when asserting, not a decorative class that never changes.
- Wait for transitions by state, not blind sleep where possible. Use real mouse/keyboard events for interactions; `evaluate` only for data setup/verification.
- Check both directions: empty → populated and populated → empty. If you only test the happy path, you have not tested the component.
- Do not “fix” a test assertion to match a bug. Fix the implementation or document the limitation.
