# design.md — Sowparni's portfolio site

Single source of truth for the build. If this file and the Figma file disagree, **Figma wins**; tell me and we fix this file.

- Figma file: `vqSTgjHJH8r8CMPOy7nLsB` (Product-Design-Portfolio-2026)
- Home mobile frame `1:468` (375 wide) · Home desktop frame `1:469` (1440 wide)
- Cult case study desktop `1:3420` · Cult case study mobile (top section only) `1:3804`
- Design System page `1:16`
- Hosting: GitHub repo → Vercel (free `*.vercel.app` URL for now)

Items marked **TBD** are not decided yet. Items marked **(assumption)** are my defaults; change them freely.

---

## 1. What this site is

A straight portfolio for a junior product designer, built to start applying for jobs. It should feel like a handmade desk: typewriter type, paper surfaces, doodles, small jokes. Personality is the hook; the work is the substance.

**Voice:** lowercase, friendly, a little D&D ("i'm accepting quests", "side quests").
**Priorities, in order:** the work is easy to find → the case studies are easy to skim → personality never gets in the way.
**Inspired by** lisaluo.com (credited in the footer). Build all interactions from scratch; do not copy her code or assets.

## 2. Pages

| Route | Page |
|---|---|
| `/` | Home |
| `/work/cult-fit` | Cult case study (**published at launch**; the card links to it, no "coming soon") |
| `/work/hey-elsa` | Hey Elsa case study |
| `/work/jimini-ai` | Jimini AI case study |

**Not in v1:** the Side Quests section. Keep its markup in the code behind a flag (`SHOW_SIDE_QUESTS = false`) so it can be switched on later. It is not in the menu.

---

## 3. Colour

All colours are Figma variables (collection `Color`, every scope). CSS names below match the Figma code syntax.

```css
:root {
  --color-bg-page: #e9e8e6;        /* page background, warm grey */
  --color-bg-menu: #f1f1f1;        /* menu overlay, nav */
  --color-paper-cream: #fafaee;    /* paper: folders, case study cards */
  --color-paper-tan: #ece4da;      /* paper: tan folder variant */
  --color-paper-blue: #d0daea;     /* paper: pale blue note/folder (a PAPER colour, not an accent) */
  --color-paper-white: #f2f2f2;    /* paper: title paper; also the "white" for text on images */
  --color-ink-default: #000000;    /* primary text, underlines, icons */
  --color-ink-secondary: rgba(0, 0, 0, 0.7);  /* secondary copy, labels, card meta */
  --color-line-muted: #cecdcb;     /* quiet lines and text */
  --color-accent-lime: #dbff80;    /* highlighter: the CURRENT thing */
  --color-accent-red: #c4360a;     /* emphasis: card titles, key stats */
}
```

**Rules**
1. **Lime = "current".** It marks the current menu item / current section, and the hero's "product designer" (what I am now). It is never used for links or text colour.
2. **Red = emphasis.** Project card titles and one key number per section. Not for small body text.
3. **Links are underlined black.** Underline + arrow (↗) for links that leave the page.
4. **Paper colours are surfaces only** (cream, tan, blue, white). Do not use them as highlights.
5. **No pink, no accent blue.** They were removed. The muted red-pink *tape* is an image asset (reference swatches `#DCB4B2`, `#E4CFCD`), not a colour token.
6. **Secondary text = black at 70%** (`--color-ink-secondary`), set via colour, not layer opacity.
7. **Grain:** paper surfaces carry a subtle noise texture, so they look slightly darker than the flat hex. Use a tiling noise PNG/SVG overlay on `paper-*` surfaces (**TBD:** noise asset and strength).
8. **White on images** (tool tags) uses `--color-paper-white`, not `#fff`.
9. Verify contrast on build: red on cream and 70% black on grey need a check at small sizes.

## 4. Typography

### Fonts
| Role | Font | Weights | Notes |
|---|---|---|---|
| Mono / typewriter | **Compagnon** | Roman (400) | Open-source family. Convert to woff2. **No ₹ glyph**: the rupee sign is rendered in **Plus Jakarta Sans** (see below) so it matches the designs. |
| Sans | **Plus Jakarta Sans** | Regular (400), SemiBold (600) | Replaces Gilroy (licensing). Google font; self-host woff2. |
| Hero name only | **ST Nazm Medium** | 500 | Used for "hi! i'm sowparni o/," in the hero only. Web licence **confirmed**. Self-host woff2. |
| Rupee sign (₹) only | **Plus Jakarta Sans** | Regular (400), SemiBold (600) | Used **only** for `U+20B9` (₹) via `unicode-range`. Reuses the same woff2 files as the Sans row, so no extra font is needed. Large stats such as "₹31 lakh+" use the Regular (400) ₹. |

Font stacks:
```css
--font-mono: 'Rupee', 'Compagnon', 'Courier New', monospace;
--font-sans: 'Rupee', 'Plus Jakarta Sans', system-ui, sans-serif;
--font-hero-name: 'ST Nazm', 'Compagnon', serif;
```
Rupee sign: define a small `@font-face` named `Rupee` that points at the Plus Jakarta Sans files and is limited to the rupee sign, so every other character keeps using Compagnon or Plus Jakarta Sans:
```css
@font-face {
  font-family: 'Rupee';
  src: url('/assets/fonts/plus-jakarta-sans-regular.woff2') format('woff2');
  font-weight: 400;
  unicode-range: U+20B9;
}
@font-face {
  font-family: 'Rupee';
  src: url('/assets/fonts/plus-jakarta-sans-semibold.woff2') format('woff2');
  font-weight: 600;
  unicode-range: U+20B9;
}
```
Use `font-display: swap`. Preload the two main fonts.

### Text styles (28 in Figma: `Mobile/…` and `Desktop/…`)
Figma has separate Mobile and Desktop styles. In code, each role is **one class with two sizes** that switch at the breakpoint. Line height: designs use Figma "auto", so use `line-height: normal` **(assumption)**. Letter spacing in %, converted to `em`.

| Role (class) | Font | Mobile | Desktop | Letter-spacing | Used for |
|---|---|---|---|---|---|
| `mono-title-l` | Compagnon | 24 | **54** | -5% | Case study display text, big stats (600K+, 90%, 67%, 3x), persona names |
| `mono-title-s` | Compagnon | 20 | 25 | -5% | Project card titles (red) |
| `mono-l` | Compagnon | 16 | 20 | 0 | Section intro lines, hero lines, mobile menu labels, "read case study →" |
| `mono-m` | Compagnon | 14 | 16 | 0 | Desktop nav and UI text, email, resume link, scroll cue, footer |
| `mono-s` | Compagnon | 12 | 14 | 0 | Labels (ROLE, TIMELINE), tool tags, copy/download, plane-window labels (desktop) |
| `mono-xs` | Compagnon | 10 | 13 | 0 | Footer credit lines, card tab tags, plane-window labels (mobile) |
| `sans-home-s` | Jakarta Regular | 12 | 15 | 0 | Card meta: "[live] [2026]", "[personal project]" (70% ink) |
| `sans-home-l` | Jakarta Regular | 13 | 16 | 0 | Card metrics ("[ ] ₹31L+ \| incremental monthly revenue") |
| `sans-home-l-bold` | Jakarta SemiBold | 13 | 16 | 0 | Bold runs inside card metrics |
| `sans-title` | Jakarta Regular | 20 | 36 | 0 | Case study section headlines |
| `sans-body-l` | Jakarta Regular | 16 | 20 | 0 | Case study lead paragraph, impact list |
| `sans-body-l-bold` | Jakarta SemiBold | 16 | 20 | 0 | Role-card titles, experiment titles, bold runs in lead text |
| `sans-body-s` | Jakarta Regular | 15 | 18 | 0 | Case study body text, metadata values (70% ink) |
| `sans-body-s-bold` | Jakarta SemiBold | 15 | 18 | 0 | Bold runs in body, feedback labels |

Notes:
- Hero **name** is the only text not tied to a style.
- Apply `--color-ink-secondary` to: labels, body, card meta, captions (per Figma).
- Respect user zoom: use `rem` for sizes (16px base).

### Known file issues to clean up before/while building
~26 layers on the Final Designs page still lack a text style (hero line, `[ scroll ]` cues, Jimini/Hey Elsa metric lines in Gilroy 14, 12 Hey Elsa flow-step labels in Gilroy SemiBold 12, and ₹ (Plus Jakarta Sans) on the Cult card and Experiment 2). Build from the style table above; treat those as `mono-l`, `mono-m`, `sans-home-l`, `mono-s`-equivalents as appropriate and flag anything ambiguous.

## 5. Layout & spacing

```css
:root {
  --space-5: 5px;  --space-10: 10px; --space-15: 15px; --space-20: 20px;
  --space-30: 30px; --space-40: 40px; --space-50: 50px; --space-60: 60px;
  --space-80: 80px; --space-100: 100px;
  --margin-page: 15px;             /* mobile side margin (measured) */
}
@media (min-width: 768px) { :root { --margin-page: 40px; } }  /* desktop side margin (measured) */
```

- Designs exist at **375** (mobile) and **1440** (desktop). **Breakpoint: 768px (assumption).** Between and above, scale gracefully; cap very wide screens (**TBD:** max content width; the desktop frames are 1440 wide with 40px margins).
- Home sections are **full-screen blocks**: mobile frames 375×812, desktop 1440×760. Use `min-height: 100svh` per section.
- No rounded corners anywhere (radius 0). Paper edges, tape and perforations come from images.
- Borders and dividers: dashed 1px, `--color-ink-default` (menu, contact block, case study dividers).

## 6. Home page

### Section order
1. **Loader**
2. **Hero**
3. **Work** (three project cards)
4. **About** — "all the people I've been" (plane windows). The menu's "about" scrolls here.
5. **Career** — "the places that shaped me"
6. **Currently** — "and now, i'm experimenting with claude :)"
7. **Contact + footer**
8. *(Side Quests — hidden, see §2)*

### Header & menu
- Left: `sowparni:)` (`mono-l` mobile / `mono-m` desktop).
- **Mobile:** `[menu ♥]` button. The heart **flips (rotates 180°) on open/close** (**250ms** to start; tune after testing). Overlay is `--color-bg-menu`, dashed divider under the header, page behind it blurred. Closes on tap outside and on item tap.
- Menu items (right-aligned): `work :)`, `about :3`, `resume ↗ :]`.
  - Labels underlined; **emoticons not underlined**.
  - **Lime highlight on the current section only** (default state: none; pressed state: highlight sweeps in).
  - **Resume has red washi tape behind it** and opens the PDF in a new tab (↗).
  - Below a dashed divider: icon row (email, LinkedIn, X). Replace the old Twitter bird with the X logo.
- **Desktop:** inline nav (work, about) centred; `resume ↗` taped at the far right; same lime/underline rules.
- Header stays fixed. Tap targets ≥ 44px.

### Loader
- `welcome to my corner of the internet!` + **three static doodles in round-edged frames** that **swap positions randomly every ~400ms**.
- Dismiss when the page is ready; **min 2s, max ~4s**; show once per visitor (skip for repeat visits, via `sessionStorage`/`localStorage` in try/catch); click to skip.
- `prefers-reduced-motion`: static, no swapping.

### Hero
- `hi! i'm` + **name in ST Nazm** + `o/,` with the binoculars doodle beside it.
- Line: **product designer** (lime highlighter swipe) `for saas and consumer tech. i untangle messy problems for people.` (`mono-l`).
- Scroll cue `[ scroll ↓ ]` at the bottom right (`mono-m`).

### Work: project cards (the signature component)
Each card is an **illustrated case file** on its own screen. Layers (exported as separate transparent images): folder, tab, peeking screens, binder clip, paper clip, title paper, note, tape.
- Three **colour variants** so they differ as they slide past: (1) cream folder + blue note (Cult), (2) blue folder + cream note (Hey Elsa), (3) tan folder + blue note (Jimini).
- **Text stays live text** (never baked into images):
  - Vertical tab tags: `[web design] [D2C growth]` (`mono-xs`/`mono-s`, 70% ink).
  - Title on white paper: `mono-title-s`, **red**, uppercase as designed.
  - Meta: `[live] [2026]` / `[personal project]` (`sans-home-s`). Personal projects have **no year**.
  - Metrics: `[ ] value | label` lines (`sans-home-l`). Projections are labelled "(expected)" / "(projected)".
  - Link: `read case study - >` (`mono-l`) on **red tape**, underlined.
- **The whole card is one link** to the case study (single `<a>`; accessible name = project title + "read case study"). Visible focus outline. Scrolling must not trigger a tap.
- Hover/press (**proposed**): card lifts and tilts 1–2°, tape shifts a few px. Respect reduced motion.
- Card copy: **read it from the Figma text layers** (via the Figma connector). Card and case study titles stay exactly as they are in Figma for now; aligning titles across the site is parked.
- The three cards use their own **diagonal slide-off / slide-in** transition, described in §6b (this replaces the earlier page-turn idea).

### About: "all the people I've been, / and the ones I still am."
- A **row of six plane windows** with a label under each: motion designer, graphic designer, video editor, spidey lover, TTRPG enthusiast, product designer (left to right).
- **The row is one wide, animated MP4 strip** with all six windows (bouncing ball, corner-radius pull, timeline playhead, spider on silk, dragon around the head / dice-box window, product designer). The windows' own animations **loop continuously**. The video is decorative (`aria-hidden="true"`, no controls).
- **Labels are live text, not in the video.** They sit inside the **same track as the video**, so they move with it (entrance slide and horizontal scrolling) and always stay under their window (see "Strip and label positions").
- **Row motion:** when the About slide comes into view, the track **slides in once, left to right, and then stays put** (one-time entrance via CSS transform; it does not keep sliding). The strip is wider than the screen, so the last window peeks off the edge as a cue.
- **User control:** the visitor can **swipe or drag the track horizontally** to see the rest. Use a horizontally scrollable container (`overflow-x: auto`, hidden scrollbar) with pointer drag-to-scroll on desktop, `overscroll-behavior-x: contain` and `touch-action: pan-x pan-y` so horizontal drags don't fight the vertical slide snapping (§6b). Make the container keyboard focusable (`tabindex="0"`, arrow keys scroll it) with an `aria-label`.
- **Video playback:** `muted loop playsinline`, lazy-loaded, with a poster still (the row at rest). Play when the section is in view, pause when it leaves (IntersectionObserver).
- **Reduced motion:** no entrance slide (track starts in place), show the poster instead of playing the video; horizontal scrolling still works.
- **File:** both layouts share the same aspect ratio (about 4.08 : 1), so **one MP4 serves mobile and desktop**. Export at least ~2400 px wide for sharp retina rendering; keep it as small as possible (suggest under ~2–3 MB). The video must be exported with the windows at the positions below, or the labels will not line up.

**Strip and label positions** (measured from the Figma placeholder strip; percentages are of the strip's width/height, so they hold at any size)

| | Mobile (375 frame) | Desktop (1440 frame) |
|---|---|---|
| Strip size in the frame | 486 × 119 | 1200 × 294 |
| Strip left edge (resting position) | 164 px = 43.7vw | 774 px = 53.75vw |
| Strip top | 347 px (42.7% of 812) | 260 px (34.2% of 760) |
| Strip width in CSS | `129.6vw` | `83.33vw` |
| Labels' top | 78% of strip height | 78% of strip height |
| Label text style | `mono-xs` (10px), centred, 2 lines | `mono-s` (14px), centred, 2 lines |

| Label | Centre x (mobile) | Centre x (desktop) |
|---|---|---|
| motion designer | 9.1% | 9.3% |
| graphic designer | 25.3% | 25.3% |
| video editor | 42.0% | 42.2% |
| spidey lover | 56.6% | 57.9% |
| TTRPG enthusiast | 74.5% | 74.8% |
| product designer | 91.6% | 91.3% |

Each label is absolutely positioned at `left: <centre>%` with `transform: translateX(-50%)`, a narrow width so it wraps to two lines (about 10–12% of the strip on mobile, 6–7% on desktop; "TTRPG enthusiast" and "video editor" wrap as "TTRPG / enthusiast" and "video / editor"), `text-align: center`, and `--color-ink-default`.

*Figma note:* in the desktop frame two label layers have swapped names (the layer called "Spider-Man Fan Label" says "product designer", and "Product Designer Label" says "spidey lover"). The text and order above are correct; the layer names just need renaming.

### Career: "the places that shaped me."
Rows with a `[ ]` marker: CULT.FIT (2026) — product design intern · 10K DESIGNERS — product design learner · HETA BHUTA DESIGN STUDIO — junior motion & graphic designer · STUDIO MURB — animation intern. Rows `mono-l`; roles smaller. No row is highlighted as "current" (there is no current role); all four rows are styled the same.

### Currently
`and now, i'm experimenting with claude :)` / `while playing a bard on the weekends.` with a small asterisk mark. (Claude-to-D20 morph is a later upgrade.)

### Contact & footer
- `i'm accepting quests. talk to me!`
- `email: sowparni.99@gmail.com` with **copy** (copies to clipboard, brief "copied" feedback) and **open in mail**.
- `resume ↗` with **download** (PDF).
- Icons: email, LinkedIn, X.
- Footer (`mono-xs`): `sowparni :) ©2026` · `inspired by lisaluo.com/` · `made with claude <3`.

---

## 6b. Home page transitions

Applies to the **home page only**. Case study pages scroll normally, with no snapping or slide effects (**assumption**; confirm).

### Slide-to-slide (all sections except the project cards)
- **Snap:** one scroll gesture (wheel, swipe, key, menu link) moves exactly one slide. Use native CSS scroll snapping on the page scroller (`scroll-snap-type: y mandatory`, `scroll-snap-stop: always` on each slide), not a JS scroll-hijack, so trackpads, keyboards and anchor links keep working.
- **What moves:** the **whole slide** moves (outgoing slide travels up and away, incoming slide arrives from below). The **header/nav and the `[ scroll ]` cue are fixed** and do not move; hide the cue on the last slide.
- **Blur:** soft blur tied to scroll progress. The outgoing slide blurs (and fades slightly) as it leaves; the incoming slide starts blurred and sharpens as it settles. Start with `--transition-blur-max: 10px` and fine-tune by eye. Gaussian blur only (no directional streak).
- **Implementation (assumption):** CSS scroll-driven animations (`animation-timeline`) for translate, opacity and blur, with a small JS fallback (IntersectionObserver / scroll progress) where unsupported. Only animate `transform`, `opacity` and `filter`, and only on the outgoing and incoming slides.
- **Known trade-off:** with native snapping, the browser controls the snap animation's duration and easing. If the feel isn't right, a second pass can use a JS-timed slide transition instead (more control, closer to scroll-jacking).
- **Menu:** the menu links scroll to the target slide using the same snap behaviour; the lime "current" highlight follows the slide in view.
- **Mobile:** same behaviour with touch swipes. Use `100svh` units and test on a real iPhone and Android (browser toolbars change the viewport height).

### Project cards (Work section): file-to-file transition
- The three cards (Cult, Hey Elsa, Jimini) share one pinned stage. Scrolling moves between them (each card is a snap stop).
- **Outgoing card:** slides **diagonally off screen** while its **position and rotation change** (it tilts as it leaves).
- **Incoming card:** slides in **diagonally** from the opposite corner and rotates into its resting angle.
- Starting values to tune by eye: exit toward the top-right, entry from the bottom-left, about 8–12° of rotation, easing out. **TBD:** exact direction, angle and distance (provide a sketch or reference if you have one).
- Soft blur on the moving card is optional; try without first, then add if it feels flat.
- The card at rest is fully clickable (whole-card link). Moving cards are not clickable mid-transition.
- The first and last cards connect to the normal slide-to-slide behaviour before and after the stage (hero → Cult card; Jimini card → About).

### Reduced motion and accessibility
- `prefers-reduced-motion: reduce`: no blur, no translate or rotation. Use a simple cross-fade or an instant jump between slides, and keep snapping optional.
- Keyboard: arrow keys, Page Up/Down, Space and Tab must all move or focus sensibly; focus must never land on an off-screen slide.

## 7. Case study pages

Shared page template. Cult is complete; Hey Elsa and Jimini follow it (content is already written).

### Order (Cult)
1. **Top block:** back link · tag row `[web design] [D2C growth]` · title (`mono-title-l`) · hero image · **Overview** · **Impact** (`[ ]` list) · metadata (Role, Timeline, Team, Focus; labels `mono-s`, values `sans-body-s`) · `live site ->`
2. **Problem:** headline + big stats (600K+, 90%, 67% in `mono-title-l`) + sticky note
3. **Research:** two user quote cards
4. **Business decision:** one statement
5. **My role:** intro line + three cards (Product Strategy, Design, AI prototyping)
6. **Final screens:** Home page · Center details page · Workout formats page · The other pages. Each group has a section label, a `sans-title` headline, screen cards with a caption and a **tool tag** (`[designed & prototyped on Lovable]`, `[designed on Figma & prototyped on Lovable]`, …).
7. **Five pillars** (`[ ]` list)
8. **Experiments:** Experiment 1 and 2 (hypothesis, before/after screens, big result)
9. **The redesign** bridge line + "scroll to final screens again ->"
10. **Handoff:** heading, change-log image, one line
11. **Cut ideas:** Design 1 (crowd heatmap), Design 2 (live stats): text left, phone right
12. **Learnings:** three short blocks
13. `see the live site ->`, **more work** links, contact block, footer

### Components
- **Screen card:** cream (`--color-paper-cream`) panel, phone(s) centred, caption underneath (`sans-body-s`, secondary ink), tool tag bottom-right in `mono-s`.
- **Before/after card:** two phones with pill labels ("Old behavior", "New experiment…").
- **Stat block:** big number (`mono-title-l`, `+2%` tracking **only here**) + label.
- **Role card:** title (`sans-body-l-bold`) + paragraph.
- **Sticky notes / handwritten annotations / arrows:** supplied as images (do not recreate with fonts).
- **Quote card:** gradient card with white (`--color-paper-white`) text, slight rotation.
- Dividers: dashed. Links: underlined, arrow for external.
- **Videos** (hero scroll, enabled-by-technology scroll, etc.): `autoplay muted loop playsinline`, lazy-loaded, with a poster image; ≤ 2–3 MB each; static fallback with reduced motion.
- All case study mobile sizes follow the text-style table in §4. Only the top block of the Cult mobile layout is designed; **derive the rest from the desktop frame** using the style pairs, stacking columns.

---

## 8. Motion (summary)
| Where | Behaviour | Status |
|---|---|---|
| Loader | Random swap of 3 doodles, ~400ms | v1 |
| Menu heart | Flips on open/close | v1 |
| Cards / tape / links | Small lift/shift on hover and press | v1 (proposed) |
| About plane-window row | One wide looping MP4 strip with live-text labels in the same track. Slides in left to right once on entry, then stays; visitor can swipe/drag it horizontally | v1 |
| Slide-to-slide (home) | Whole slide moves, snap, soft blur (§6b) | v1 |
| Project cards | File slides off diagonally with rotation, next file slides in (§6b) | v1 |
| Dragonfly path | Side Quests only | later (section hidden) |
| Claude → D20 morph | Currently section | later |

Always honour `prefers-reduced-motion`. Keep durations short (150–400ms), ease-out.

## 9. Accessibility & performance
- Tap targets ≥ 44px; visible focus styles; keyboard-operable menu (Esc closes).
- Real text for all copy. Descriptive `alt` for doodles, screens and videos (drafted by Claude during the build; review before launch).
- Images WebP/SVG, `loading="lazy"` below the first screen, explicit `width`/`height` to avoid layout shift.
- Target: first screen fast on mobile; videos never block load.
- Meta: favicon + 1200×630 share image (exported from Figma's "Fav Icons and OG Image" section), page titles and descriptions per page.

## 10. Assets
```
assets/
  fonts/           woff2: Compagnon, Plus Jakarta Sans (400, 600), ST Nazm Medium (the ₹ uses the Plus Jakarta Sans files, no extra font)
  doodles/         loader (3), hero, about-windows MP4 (one file for mobile and desktop, ~2400px wide) + poster still, claude mark
  cards/           layered case-file pieces for each card (folder, tab, papers, clips, tape, screens)
  case-studies/
    cult/ hey-elsa/ jimini/     images, videos, posters (named after their Figma layers)
  icons/           email, linkedin, x, heart
  meta/            favicon, og-image
  docs/            resume.pdf
```
**Naming:** assets are named after their **Figma layer names**, so I will map each file to its layer by name when building (and use the layer names from Figma as the source of truth). If a file name is ambiguous or doesn't match any layer, I'll ask before guessing. For use in code and URLs, I may reference files exactly as named; keep names free of special characters where possible.

## 11. Build notes
- Plain HTML/CSS/JS (no heavy framework), one stylesheet with the tokens above, minimal JS (loader, menu, copy-to-clipboard, row scroll, section highlight via `IntersectionObserver`).
- Menu "current" highlight follows the section in view; on case study pages, "work" stays highlighted.
- Browser storage only inside try/catch.
- Deploy: GitHub → Vercel; each push gets a preview URL.
- Responsive: mobile-first CSS; desktop enhancements at `min-width: 768px`.

## 12. Open items (TBD)
1. Project card and case study titles (parked for now; they currently differ between cards, menu and "more work" links; build with the Figma text as-is).
2. Breakpoint (768px proposed), max content width, noise texture strength, shadow values.
3. Motion durations for hover (heart flip starts at 250ms and will be tuned).
4. About MP4: confirm it is final (including the product designer window) and that the six windows sit at the label positions in §6 About; check alignment when the real file arrives.
5. Resume PDF still to be added. Copy is read from Figma, so there is no `copy.md`; alt text is drafted in the build.
6. Unstyled layers in Figma (see §4).
7. Transition tuning (§6b): blur amount, card exit direction and angle, snap feel on real devices; whether case study pages stay free-scroll.
