# Edition 001 · 四境 / FOUR WORLDS
### Canonical brief · version 1.0 · frozen 2026-12-19

> This is the control variable. Every model run and every future comparison of Edition 001 must use this brief unchanged. Do not rewrite it after seeing a submission.
>
> **Run rules.** Work in your own directory, e.g. `runs/<run-id>/`. Do not read, copy or restyle any existing Edition 001 output before your own run is finished. Use only original code and assets you can license. Save your run parameters separately (model, provider, harness, date, budget/retries, human edits). The public homepage at `index.html`, the arena data and the existing `editions/001-four-worlds/` files are the organiser's layer — leave them untouched.
>
> Evaluation: see `references/comparison.md` v1. Finish with the QA evidence described in `references/quality-gate.md`.

---

## Role & Goal

You are a top creative frontend architect and visual director. Run **one “frontend design lottery”**: build one total entrance hall plus four independent websites with radically different aesthetics. Each world must be a complete interactive system, not a static mood board.

Deliver exactly this structure inside your run directory:

```text
<run-dir>/
├── index.html          # 四境总入口展厅 — the interactive entrance hall
├── 01-tea/index.html   # 山屿茶事 — 东方静奢茶事
├── 02-axiom/index.html # AXIOM — 暗黑未来主义数字工作室
├── 03-orelia/index.html# ORÉLIA — 装饰艺术高级香氛
└── 04-kern/index.html  # KERN — 瑞士编辑风格独立杂志
```

Split CSS / JS / assets into folders as you like. Entry files must remain `index.html`; every site must work by double-clicking its own `index.html`.

---

## Total entrance hall · 四境

- Divide the viewport into four visual previews of the four worlds. Hovering / focusing any world smoothly expands a live preview and its introduction; clicking enters that site.
- Include a clear **观展说明** and direct links to all four sites. Touch and narrow screens must have a usable non-hover catalogue.
- Keyboard: Tab to each world, `←` `→` preview, `Enter` opens, `Esc` collapses; guide dialog closes by button / Escape / backdrop and returns focus.
- The hall is its own designed object, not a plain link list or a clone of one of the worlds. Use native links; no dead `#` hrefs.
- Give each sub-site a way back to the hall.

---

## 01 · 山屿茶事 — 东方静奢茶事

**Visual thesis.** Xuan-paper warm beige × pine-soot ink green, with a small cinnabar seal accent. High-quality Song-style Chinese serif display type, vertical title slips / seal stamps, generous negative space and literati-painting restraint. No emoji, no generic SaaS cards, no purple gradients, no glassmorphism. Use original SVG / CSS / Canvas art (layered ink mountains, a tea bowl, tea ware). No hotlinked imagery is required.

**Required systems & real interactions**

1. **Hero:** large vertical / serif 山屿茶事 identity, seal, fine coordinates. Canvas steam rising from a tea bowl, concentric ripples, drifting tea leaves, layered far-mountain parallax reacting to pointer / scroll, title characters rising one by one. A static composition must remain under `prefers-reduced-motion`.
2. **Five-tea scroll-linked menu:** at least five named teas (e.g. 明前龙井 / 福鼎白毫 / 武夷肉桂 / 凤凰单丛 / 云南古树熟普) with region, altitude / roast, tasting notes, liquor colour. As the reader scrolls a sticky tea-bowl visual changes colour and the active tea metadata updates. Accessible name controls jump between teas. Mobile must still read cleanly.
3. **Five craft steps** (e.g. 采青 → 萎凋 → 摇青 → 焙火 → 藏养): one active stage with an auto-advancing progress timer (~5 s), manual step buttons, next / previous, and genuine pause (explicit button, hover / focus, tab hidden or out of view). Each step has substantive copy and its own visual symbol. State is exposed via `aria-current`.
4. **Tea ware:** at least four original SVG / CSS utensil cards (teapot, cup, fairness cup, tray, etc.) with name, material and price. “加入茶席清单” adds to a real cart drawer with quantity +/−, remove, clear, subtotal and count. Persist via `localStorage` with `try/catch`. Drawer = labelled dialog: close button, backdrop, Escape, focus return, background inert, body lock.
5. **Journal:** three original mountain-life essays with title, date, excerpt and a reader modal containing substantive prose. Next / previous within the reader; close by button / backdrop / Escape; focus returns. No lorem ipsum.
6. **Reservation:** validated form for name, phone, date, time, party size, tea / experience, notes. Inline Chinese errors, `aria-invalid`, focus first invalid, valid mainland mobile after stripping spaces/hyphens, date today or later, reasonable party size. On valid submit generate an elegant dynamic 茶帖 confirmation with unique code `SY-XXXXXX` and all fields; copy / print actions works or degrade honestly. Say it is recorded locally / needs phone confirmation — never claim a real backend transmission.
7. Footer with real anchors, opening hours, phone / contact and a route back to the hall. All anchors resolve.

**QA examples:** scroll each of 5 teas (name + swatch + aria-current), craft auto-advance + hover pause + manual reset, cart math / reload persistence / empty state, reader wrap + focus return, empty + invalid + valid booking → confirmation, 390 / 320 widths, file://.

---

## 02 · AXIOM — 暗黑未来主义数字工作室

**Visual thesis.** Pure black / graphite base with acid-lime fluorescent signal, mono technical captions and a commanding modern grotesk display. Hairline technical grid, film grain, enormous kinetic type, asymmetric editorial breaks, project numbering, technical annotations. Make it an avant-garde studio portfolio, not a dashboard or generic neon landing page. No emoji, no purple-gradient soup.

**Required systems & real interactions**

1. **Header / hero:** AXIOM logotype, working anchors, mobile navigation, live running clock `SHANGHAI / HH:MM:SS` updating every second. Full-viewport hero with bold typographic statement. A full-window Canvas 2D behind it renders flowing fluorescent silk / ribbon particles in real time; pointer movement influences flow direction / attraction and scrolling changes the field. DPR-aware, capped work, resize handling, pause when hidden, reduced-motion fallback. It must not block the UI.
2. **Selected work:** exactly six distinct projects with credible name, client, sector, year, scope tags and unique inline SVG / CSS art visuals. Filter by **two independent dimensions** (discipline × year or market) with AND logic, All buttons, reset, count, real empty state, accessible pressed states. Detail dialog / drawer for each: context, challenge, approach, numeric outcomes, scope, credits, prev / next, close button, backdrop, Escape, focus management, body lock. Filtering really hides non-matches.
3. **LAB:** real Canvas 2D generative art with three genuinely different modes `Wave` / `Orbit` / `Grid`. Live sliders `Density`, `Speed`, `Flow` update the rendering and numeric read-outs. Randomize sets new parameters; Play / Pause works; Export downloads a real PNG. DPR / resize / offscreen pause / reduced-motion still frame.
4. **Project brief:** actual multi-step form (3 steps, visible progress): project / company, service(s), budget, timeline, contact name, email, description. Next / Back; inline Chinese validation per step; required, valid email, description ≥ 20 chars. Live summary updates as you type. Valid submit produces a real `BRIEF RECEIVED` receipt with reference and all selections; state clearly it is recorded locally (no fake email). Restart works.
5. Approach / capabilities strip, contact and footer with real links. No dead `#` links.

**QA examples:** both filter axes combine to 1 and 0 results, reset; detail next / prev / close / focus return; lab mode + slider + randomize + pause + downloaded PNG bytes; invalid / valid multi-step brief → receipt; clock ticks; 390 / 320.

---

## 03 · ORÉLIA — 装饰艺术高级香氛

**Visual thesis.** Obsidian / lacquer black, champagne gold and warm ivory with a restrained wine ember accent. High-contrast elegant serif headline, wide-tracked uppercase microtype, Art Deco stepped arches / fans / sunbursts / star points and engraved monograms. A 1920s Maison relocated into a contemporary flagship — not generic beige luxury or black-gold card splurge. Original inline SVG for perfume bottles, fans, gift boxes and ornaments.

**Required systems & real interactions**

1. **Navigation + hero:** ORÉLIA logotype, anchors, responsive menu, architectural stage, perfume-bottle art centrepiece, strong title and CTA. Slow gold line motion / shimmer; reduced-motion safe.
2. **Collection + olfactory pyramid explorer:** three fragrances (e.g. SOLEIL NOIR, VELOURS ROUGE, LUNE D’ENCENS) with credible scent copy, family, concentration and distinct liquid colours. Selecting a fragrance updates the bottle and pyramid. Clicking **前调 / 中调 / 后调** reveals that tier's notes, impression and mood copy via a real ARIA tab pattern. Note chips reveal real detail.
3. **Atmosphere filter:** ≥ 3 named presets tied to the fragrance (e.g. Aube Dorée / Heure Bleue / Minuit). Switching changes the actual stage gradient / ornament motion / copy via CSS variables or data attributes with pressed states, while contrast stays readable.
4. **Atelier engraving:** user types name / date / initials (≤ 12 graphemes); SVG or DOM bottle preview displays engraving live; strip `< >`, show count, wrap / scale safely; handle Unicode, diacritics and emoji at the limit. Choose 50 / 100 ml and font styles; price changes honestly. Empty shows a tasteful default. Add the exact configuration to the gift bag.
5. **Gift-box configurator (3 steps):** fragrance → coffret finish and ribbon → optional message, with step indicator, validation, Back / Next, live box preview and price summary. Options change the box's colour / pattern / ribbon. Add the configured coffret to the **Votre Coffret** drawer: quantity +/−, remove, subtotal, empty state, persistence.
6. **Reservation / checkout:** validated contact and address form (name, email or phone, street, city, postal, optional note). Inline errors, valid submit → confirmation screen with unique reservation reference, items, contact, address and an explicit **offline local draft / no payment** notice. “Continue” closes and resets appropriately. No fake charge.
7. Heritage / ingredients / atelier notes and a footer with real anchors. No placeholder.

**QA examples:** tab + note content, scent switch resets dependent text, atmosphere data attribute changes, live engraving / count / fee / add to bag, configurator steps + preview attributes + price, cart math / reload, invalid + valid checkout, all 390 / 320.

---

## 04 · KERN — 瑞士编辑风格独立杂志

**Visual thesis.** Strict Swiss international grid, warm paper white / ink black / greys with high-saturation industrial vermilion-orange as the strong accent. Huge tight heavy grotesk display, giant whitespace, hairline rules, monumental numerals, captions, asymmetric columns. No rounded-card template. Chinese primary with English / Swiss labels. Photography is allowed for an editorial world, but must be stored locally, cropped / graded deliberately and credited (image license + source).

**Required systems & real interactions**

1. Navigation / masthead, cover hero and editorial letter. Invent an issue theme, e.g. `KERN Nº 07 — TEMPO / 节奏`, about work, city, body, design and speed. The cover should feel like a collector's print issue.
2. **Eight distinct stories:** number, section, Chinese title, English title, standfirst, author, date, read time and local image or original graphic. Real non-lorem copy; at least four long-form feature articles. 
3. **Grid / List view toggle** that genuinely reflows the story index, with accessible pressed state and persistence. A sort select (issue order, reading time) is optional but preferred.
4. **Reading overlay / page:** open any story into a serious reader with its real body (several paragraphs, subheads, pull quote, numbered footnotes), byline and reading time. Close button, Escape, backdrop, focus return, scroll lock, next / previous. Readable at 390 px.
5. **Floating article TOC:** active story tracks scroll (use reliable viewport position checks and a row-aware grid policy), shows page progress; clicks scroll and can keep the chosen story highlighted while it is in view. Respond accessibly on mobile as a sheet dialog with links.
6. **Live typography controls inside reader:** at least two font choices (sans / serif / mono), font size 15–26 px, line height 1.6–2.2, live numeric outputs, reset, persistence via `try/catch`. Change computed body styles immediately and avoid overflow at max values.
7. **Film gallery + lightbox:** ≥ 6 curated local black-and-white photos in a 35 mm-style set. Grid opens a labelled lightbox with large image, caption / meta, count, thumbnail strip, prev / next buttons, ArrowLeft / ArrowRight, Escape, backdrop, focus return. Images have real alt and intrinsic size.
8. Colophon, contributors, field notes and footer. Copy-citation and print are good functional extras. No dead links.

**QA examples:** grid / list widths change and persist; sort order; reader opened from card; font / size / leading computed style changes and persists; TOC click and scroll highlight; lightbox next / prev / thumb / keys / close; all images load; file:// fonts; 390 / 320.

---

## Cross-site requirements

- Use Simplified Chinese as primary language for 01 / 03 (French + Chinese tasteful) and 04 (Chinese + English labels); 02 is Chinese + English technical labels. The brief itself does not prescribe every wording.
- **No external JS frameworks, CSS libraries or build tools.** Optional Google Fonts are allowed only as progressive enhancement with system fallback. A site must still look intentional with fonts blocked.
- **Canvas / motion must be hand-written** and must respect DPR, perf and `prefers-reduced-motion`.
- All interactive components above must be **actually usable** — no placeholder links, fake buttons, lorem ipsum or blank categories.
- All form, cart and checkout flows must be honest: local-only confirmation, no false “sent/payment” claim.
- All pages must work via `file://` AND local HTTP. Local data must not rely on `fetch`. Test fonts: if the browser blocks local WOFF2 under `file://`, embed them as data URIs.
- No page-level horizontal overflow at 1440 / 1024 / 768 / 390 / 320 px. No console errors or failed requests. Focus states, labels, ARIA, reduced-motion and touch targets handled.
- Photos: only licensed sources, downloaded locally, with source/license credits. Do not use unlicensed stock or other participants' images. All vector / CSS / Canvas art must be authored for this run. Screenshots for any preview must be real.
- Keep the runs directory self-contained; no absolute machine paths or private files.

---

## Definition of done

- [ ] total hall + four sites exist and each opens via file://
- [ ] every required interaction above is real and has evidence
- [ ] QA gate from the skill passes in Chrome / Chromium at 1440, 1024, 768, 390, 320
- [ ] no console errors; no dead links; no placeholder copy; no unlicensed assets
- [ ] reduced-motion, keyboard and local-only wording are present
- [ ] README / credits explain what was built and sources
- [ ] run metadata reports model, provider, harness, date, time / tool budget, retries and human edits honestly

Build the four worlds. Put them behind one door. Let the work argue for itself.
