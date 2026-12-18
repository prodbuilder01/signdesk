# Illustration brief — website (hairline isometric)

Style reference: the save.design illustration cards (Vault, Lockers, Router, Hub, Terrain, Riffle, Turntable…).

## Rules for every illustration

| | |
|---|---|
| Format | **SVG**, strokes kept as strokes (not outlined/expanded), no embedded PNGs |
| View | **Isometric 30°**, same camera for all, objects sit on an implied floor |
| Line | **1px** at the size listed below (we render with `vector-effect: non-scaling-stroke`, so draw at 1×) |
| Colours | Only two: **base lines #B4B4B4** and **one accent part in #111111**. Fills white (#FFFFFF) where something must hide what's behind it, otherwise none |
| Accent | Exactly one "hero" part per drawing in the dark colour (like the open padlock shackle or the one dark tile in Hub). Put it in a group with `id="accent"` — I'll animate only that part |
| Background | Transparent. No shadows, no ground plane colour, no text, no logos (no WhatsApp/UPI logos) |
| Padding | Keep ~12% empty margin on all sides so drawings look the same size inside cards |
| Naming | `kebab-case.svg`, exactly the file names below |

Dark mode: because there are only two colours, I'll swap them in code (grey → #4A4A4A, black → #EDEDED). Nothing extra needed from you.

---

## A. Hero — 1 illustration

| File | Size | What it shows | Accent (dark) part |
|---|---|---|---|
| `hero-shop.svg` | 1600 × 900 | Wide scene of a print shop: a 10 ft large-format flex printer with a banner rolling out the front, a vinyl roll on a stand beside it, a small counter with a phone lying on it | The banner coming out of the printer |

## B. Features — 6 cards: DONE as live Hairline figures (`public/hairline/*.js`), no SVGs needed

| File | Size | What it shows | Accent |
|---|---|---|---|
| `feat-rate-matrix.svg` | 800 × 600 | A grid tray of small material swatches (like "Terrain"), all flat | One swatch raised higher than the rest |
| `feat-price-lists.svg` | 800 × 600 | Three hanging price tags on a rail, slightly fanned | The middle tag |
| `feat-measure.svg` | 800 × 600 | A rolled-out banner with a measuring tape running along one edge and dimension lines at the corners | The measuring tape |
| `feat-margin.svg` | 800 × 600 | A dial gauge / meter on a small stand, needle pointing to the right side | The needle |
| `feat-invoice.svg` | 800 × 600 | Invoice sheet lying flat with lines of text (as plain lines) and a square QR block in the corner | The QR block |
| `feat-job-board.svg` | 800 × 600 | Conveyor belt with small boxes passing through a gate (like "Slow") | The box inside the gate |

## C. Worked example and sharing — 2

| File | Size | What it shows | Accent |
|---|---|---|---|
| `example-banner.svg` | 1200 × 700 | A 10 × 4 ft banner standing on a frame, eyelets around the edge, dimension lines with arrow ends on width and height (no numbers — I add them in code) | The dimension lines |
| `share-phone.svg` | 800 × 600 | Phone lying at an angle with one chat bubble lifting off the screen, a paper invoice behind it | The chat bubble |

## D. Pricing plans — 3 small

| File | Size | What it shows | Accent |
|---|---|---|---|
| `plan-free.svg` | 400 × 300 | A single A-frame standee sign | The sign board |
| `plan-pro.svg` | 400 × 300 | A small shopfront with a signboard above the shutter | The signboard |
| `plan-business.svg` | 400 × 300 | Small 3-storey building with signs on two floors | The top sign |

## E. Closing and system pages — 3

| File | Size | What it shows | Accent |
|---|---|---|---|
| `cta-storefront.svg` | 1600 × 700 | Row of three shopfronts, the middle one with a blank, lit signboard | The middle signboard |
| `empty-404.svg` | 600 × 450 | A loose banner fallen off its frame, one eyelet torn | The torn corner |
| `empty-error.svg` | 600 × 450 | An unplugged power cable lying next to an LED sign box | The plug |

---

**Total: 15 SVGs.** If you want to start small: **A + B + C (9)** cover the whole home page; the rest can come later. Until they arrive, the site shows grey placeholder boxes in the exact sizes above.

Send them as a zip or drop them in `public/illustrations/`.
