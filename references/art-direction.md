# Art direction for a design lottery

Use this before inventing a world, assigning subagents, or scoring visual craft. The goal is not “more style”. It is a **specific, coherent position** that a viewer could recognise with the logo removed.

## 1. Position before palette

Write the design thesis as an argument about the brief, not a mood adjective:

- Weak: “calm, premium, minimal”.
- Strong: “A tea house is a place where time is measured in infusions, not hours; the interface should read like an annotated mountain scroll and reveal one steeping at a time.”
- Weak: “dark, futuristic, high-tech”.
- Strong: “A digital studio takes noise as its raw material; the page is a signal-processing instrument whose grid bends into silk under the cursor.”

A useful thesis has a **tension** (quiet vs alive, ornamental vs systematic, archival vs immediate). Tension makes hierarchy and motion choices decidable.

Template:

```text
WORLD:
For whom / what situation:
Thesis in one sentence:
Type voices:      display / text / micro
Material:         paper, screen, lacquer, ink, light, metal...
Signature move:   one interaction or visual moment
Structure:        what stays stable; what breaks
What it refuses:  the clichés this world must not use
```

Keep the ledger to one page for four worlds. If two rows swap names cleanly, they are not different enough.

## 2. Compose the quartet

Default to four worlds. Make them differ on at least three axes:

| Axis | One end | Other end |
| --- | --- | --- |
| Light | rice paper, ink, shadow | pure black, emitted light |
| Pace | slow, breath, scroll | fast, cursor-reactive, live |
| Structure | editorial text, narrative | interface, instrument, tool |
| Ornament | hand-drawn, ornamental, mythical | reduction, grid, industrial type |
| Culture | local, literary, historic | technical, global, contemporary |
| Image | SVG, ink, geometry, canvas | licensed photography, typography-only |

Do not choose four versions of “luxury”. Do not choose two dark neon portfolios and call them different. Do not allocate one world per colour and stop.

The entrance hall is a **fifth** thesis. It must be designed about the contrast among worlds — e.g. a printed exhibition catalogue, a stage curtain, a library index, a deck of plates. It must not average the sub-sites into a dashboard.

## 3. Type

- Pick at most three voices per world: display, text, micro/mono. Make them argue with each other by scale and contrast, not by collecting fonts.
- Use a real type scale and deliberately different roles. A huge display word can be 8–12× the body size. Microtype must still be readable (≈9–12 px minimum for essential labels).
- Chinese and Latin need independent stacks. Prefer real CJK families on the user's platform (`Songti SC`, `PingFang SC`, `Noto Serif SC`), and open Latin fonts for character. Always test fallback with the webfont blocked.
- Treat punctuation as design material: full-width commas, em dashes, slashes, numbering, hanging quotes. Avoid title-case English used as wallpaper.
- Use `writing-mode: vertical-rl`, oversized folios, hanging notes or marginalia only when they improve reading order. Hidden decorative type must not be the only clue to what a page is.
- Fine typography is spacing: measure, leading, optical corrections (`letter-spacing` for Chinese display, `text-wrap: pretty`, controlled line breaks). Never let a giant headline clip at the viewport.

## 4. Colour and material

Commit to a 60 / 30 / 10 balance: surface, ink/text, accent. One accent is usually enough; let the accent mean something (focus, action, live state, error). Avoid evenly distributed palettes and decorative gradient blobs.

- Pick a material metaphor: sizing, rice paper grain, lacquered wood, newsprint, terminal phosphor, brushed brass, photographic silver. Use it consistently in borders, halftones, line weights and texture.
- Make backgrounds an atmosphere, not a flat default: layered gradients, procedural grain, ruled grids, soft parallax, genuinely motivated imagery. Keep contrast readable.
- Do not use glassmorphism, purple-lilac gradients, or a generic neon grid unless the thesis specifically demands it. “Dark mode + neon” is not a design thesis.
- Light themes need a real ink, not `#888`; dark themes need a real surface hierarchy, not a single black.
- Check contrast for normal text; decorative low-contrast labels may carry a `title`/visible companion but must not be the only instruction.

## 5. Composition

- Choose a skeleton before components: editorial columns, poster stack, catalogue spread, instrument panel, scroll painting. Layout tension comes from scale, edge alignment, cropping, and unusual whitespace.
- Avoid the default pattern: centred hero, three equal feature cards, logo strip, CTA band. If a row of cards is right, vary card weights and crop intentionally.
- Let sections differ in rhythm. A dense typographic section should be followed by air or a single image, not another boxed grid.
- Break the grid once or twice, not everywhere. Reserve full-bleed for the moment that earns it.
- Use rules, numbering, captions, folios and coordinates as architecture. Decorative elements should answer “why here?”.
- Test at 320 px before adding more. If the layout needs a horizontal scrollbar, it is not finished.

## 6. Image, curve, canvas

**Original by default.** Hand-written SVG, CSS shapes, procedural Canvas, type-as-image, and data-driven art are the core palette. Prefer them over stock photos in this skill.

When photos help (magazine spreads, retrospective, documentary world):
- use only licensed sources; download to the repo, optimise, and list every source in `CREDITS.md`;
- crop and grade them to the world's material logic, do not place them like a stock moodboard;
- alt text describes the actual image, not the marketing aspiration.

When Canvas is used:
- make the algorithm part of the concept (field, orbit, grid, flow). Let parameters change the real visual;
- DPR cap (≤2), capped particle count, one rAF, pause off-screen/hidden, reduced-motion still frame;
- ensure interactive controls remain DOM elements with labels and keyboard access.

For screenshots/previews for the homepage, capture the actual pages with a real browser. Do not generate fake portfolio mockups.

## 7. Motion

Motion is choreography, not decoration. Pick one or two high-impact moments:

1. a considered page arrival (staggered type, line reveal, generated atmosphere);
2. a response to the user (cursor field, hover transform, scroll-linked state);
3. an ambient system (steam, breathing lines, ticker) that stays subtle and can be switched off.

Rules: ease with intention; no nonstop distracting motion near reading; `prefers-reduced-motion` yields a static but still-designed composition; animation must never be the only path to content.

## 8. Copy and content design

Generic copy makes a distinctive layout feel like a template. Write:

- real names of teas, projects, authors, streets, typologies, objects and years;
- concrete numbers (prices, altitudes, percentages, runtimes) with fictional disclaimers when needed;
- point-of-view prose with a little friction, not “unlock your potential”;
- coherent microcopy for errors, empty, loading and success states;
- the same language and level of finish in labels as in headlines.

For non-English worlds, do not use English only as decoration. Let bilingual type do structural work (small indexes, translated titles, typographic captions). Use `lang` attributes when language switches.

## 9. The five perceptual tests

1. **Squint** — close your eyes halfway. Do you still see a clear hierarchy and one memorable shape?
2. **Thumbnail** — shrink the page to 320 px wide. Is the identity still recognisable?
3. **Rename** — swap the brand name with a competitor's. Does the design still look generic? If yes, sharpen it.
4. **Screenshot** — hide all navigation. Can a stranger tell what the page is for and where to start?
5. **24-hour memory** — note the one colour, type shape, motion or idea you remember tomorrow. That is your actual signature.

## 10. AI-slop checklist

Reject any of these unless explicitly making a studied choice:

- centred hero over a purple-to-pink gradient, badge pill, “AI-powered” eyebrow;
- identical rounded cards with generic line icons and `box-shadow: 0 10px 30px`;
- glassmorphism panels floating over unrelated blobs;
- hamburger-only desktop navigation; fake browser chrome as entire visual concept;
- hero stats (`99.9%`, `10k+`) with no source or fiction label;
- stock image grids with no caption, crop logic or credit;
- everything animated on scroll; every sentence bolded for emphasis;
- more components but no clear interaction; more sections but no content;
- “built with” technology list used as personality.

## 11. Sources in this repository

Edition 001 is a reference exemplar, **not a preset pack**: quiet paper/tea/ink, a neon signal field, Art Deco lacquer and gold, and Swiss editorial ink/vermilion. New lotteries should coin new theses. Reuse a technique only if it serves the new brief; never copy the four existing site skins.

For the exact 001 brief, open [`editions/001-four-worlds/BRIEF.md`](../editions/001-four-worlds/BRIEF.md). For a model score, see [`comparison.md`](comparison.md).
