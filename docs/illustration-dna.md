# Feature-card illustrations: style DNA and prompts

Built on Hairline's ten rules (hairline.lucasmarkes.com/skills, `hairline-create`).
Paste **the DNA** first, then **one card prompt**. One drawing per run.

---

## The DNA (paste before every card prompt)

```
STYLE DNA: PrintFlow hairline

You are drawing ONE isometric line figure: a physical object you could put on a
workbench in a print shop. Never a diagram, never boxes-and-arrows, never an icon.

CAMERA
- True 2:1 isometric (30°), the same camera for every drawing. Object sits on an
  implied floor; no floor line, no shadow.
- Canvas 800 × 600, transparent background. Object centred, covering about a third
  of the canvas, at least 12% empty margin on every side.

CONSTRUCTION (rule 09: round every corner, then draw less)
- Every solid = a rounded top ring + a rounded base ring, joined by their outline.
- Never draw vertical corner edges. Never a sharp corner. No box with twelve edges.
- Each solid gets: its silhouette + ONE inner crease, 2–3 px inside the top edge.
  At most a few marks the real object would have (a hole, a hinge, a seam).
- Thin plates (paper, sheets, boards) = one outline + one line for thickness.

LINE: one stroke, three weights, nothing else
- Silhouette: #8A8A8A, 1.5 px.
- Crease / inner detail / dashed guides: #D2D2D2, 1 px.
- THE HIGHLIGHT: #111111, 1.5 px, exactly one part (rule 04). It says where
  the eye starts. Group it as <g id="accent">.
- Dots (counters, punch holes, dot codes): small filled circles, same three tones.
- round line caps and joins. strokes stay strokes; never outline them.

HONESTY (rule 06)
- Near solids hide far lines: give every solid an opaque fill of #EDEDED
  (it inverts to the card colour on the dark site).
- Paint back to front. No far edge ever shows through a near solid.
- Dashed guides sit BEHIND the plate they belong to.

REST IS A COMPOSITION (rule 05)
- Never flat, never a perfect regular row, never symmetric because it was easy.
  Give parts different heights, a lean, a slight explode, a half-open state.
- The still frame is the whole thumbnail: it must say what the card is about
  with no caption.

QUIET (rule 10)
- No letters, digits, ₹ signs, arrows, logos, UI icons or text lines that read as words.
- Identity comes from geometry: punched holes, dot counts, notches, thickness.
  To number things, use dots (1 dot, 2 dots, 3 dots).

READS SMALL
- Must read at 240 px wide. Few parts (under ~40 solids), nothing under ~20 px.
- One figure, one idea. If it needs a label to be understood, it's not done.

DELIVER
- A single clean SVG, viewBox="0 0 800 600", no embedded images, no filters,
  no gradients, no opacity tricks, file name exactly as given.
```

---

## The six card prompts

Each follows Hairline's concept form: **object · what gives it away · rest pose ·
the one bright part**, plus the hover gesture to use if you build it with
`/hairline-create` as a live figure.

### 1 · `feat-rate-matrix.svg`: Rate matrix (material × machine × quality)

```
OBJECT: a shallow rounded sample tray holding a 4 × 3 grid of material swatch tiles,
like a printer's sample box.
GIVES IT AWAY: a low tray with a rim and a finger notch at the front; tiles of
DIFFERENT THICKNESS (thin vinyl, medium flex, thick acrylic, a sunboard with a
visible double-line edge); one row of tiles has a single punch hole, the next two,
the next three (that's the machine).
REST: tiles stand at uneven heights like a gentle dune, highest toward the back-
right, falling off to the front-left. Not a flat grid.
HIGHLIGHT (#111): the top edge of ONE tile, lifted clearly above its neighbours:
the one rate being picked.
HOVER (live version): tiles near the pointer rise, falling off with distance
(Terrain). Read-out: "tile 2·3".
```

### 2 · `feat-price-lists.svg`: Customer price lists (walk-in, dealer, corporate)

```
OBJECT: a short wall rail with three card price tags hanging from it on loops.
GIVES IT AWAY: a round rod with two end brackets; each tag a rounded card with a
reinforced eyelet ring at the top; tags of three sizes. Tags are told apart by
punched dots along the bottom edge: 1 dot, 2 dots, 3 dots. No numbers, no ₹.
REST: the tags hang at slightly different angles and depths, fanned: the back
one swung away, the front one turned toward us. Uneven spacing on the rod.
HIGHLIGHT (#111): the outline and loop of the MIDDLE tag (2 dots, the dealer).
HOVER (live version): the tag under the pointer swings forward to face us; its
neighbours sway apart, staggered outward (Riffle). Read-out: "list 2".
```

### 3 · `feat-measure.svg`: Every way you charge (area, running ft, piece, hour, gram)

```
OBJECT: a banner partly unrolled on the floor from its roll, with a retractable
measuring tape whose blade is pulled out along the banner's long edge.
GIVES IT AWAY: the roll is a cylinder with a visible hollow core end; the
unrolled part is a thin plate with a thickness line and four eyelet rings at
its corners; the tape case is a rounded square with a belt clip and a thumb
lock; the blade is a thin curved strip with short tick lines (no digits) and
a hooked tip.
REST: the banner unrolled about two-thirds, slightly skewed off the roll's axis;
the tape blade pulled most of the way, with a small sag in the middle.
HIGHLIGHT (#111): the tape blade (strip and hook).
HOVER (live version): pointer x scrubs how far the blade extends along the
banner (Exploded's scrub). Read-out: "ft 8".
```

### 4 · `feat-margin.svg`: Live profit margin

```
OBJECT: a counter balance scale: a beam on a post with two pans.
GIVES IT AWAY: a heavy rounded base, a tapered post, a beam with a pivot knob
and a small pointer needle at the centre, two shallow round pans on hangers.
Left pan: a stack of three uneven blocks (cost: material, ink, labour).
Right pan: a slightly taller stack of thin discs (the price).
REST: the beam tipped clearly toward the price pan: the shop is earning. Pans
at different heights, not level.
HIGHLIGHT (#111): the centre pointer needle and the beam (one thing).
HOVER (live version): pointer x adds cost; the beam tilts on a spring toward
even. Read-out: "38%".
```

### 5 · `feat-invoice.svg`: GST invoices done right

```
OBJECT: a bill book (carbon pad) lying open: a stack of sheets bound at the top
with a stitched cloth spine.
GIVES IT AWAY: the spine strip with a row of stitch dots; a perforation line
(dashed) under the spine; the top sheet with ruled lines as plain dim strokes of
different lengths (not text); a square dot-code block (QR-like, made of
dots, not a real QR) in the bottom-right; the stack's edge showing 4–5 sheet
thickness lines.
REST: the top sheet half torn along the perforation and lifting at one corner,
curling up. The sheets below fanned slightly, not aligned.
HIGHLIGHT (#111): the dot-code block's outline on the top sheet (the UPI QR).
HOVER (live version): the sheet under the pointer lifts out of the pad; the ones
around it fan, staggered outward (Riffle). Read-out: "inv 04".
```

### 6 · `feat-job-board.svg`: Job board (new → design → printing → ready)

```
OBJECT: a short workbench conveyor belt passing under a single gate arch,
with four jobs riding on it.
GIVES IT AWAY: two end rollers (cylinders with axle dots), a belt with a
thickness line and a seam, two short legs; the gate is an arch on two posts
with a little roller bar on top. Jobs are print-shop things: a rolled banner
(cylinder, core visible), a flat stack of boards, a small carton, a standee
leaning on a block. Four stations marked on the belt edge by notches:
1, 2, 3, 4 dots.
REST: jobs spaced unevenly, one just entering the gate, one already past and
slightly rotated, one waiting at the start.
HIGHLIGHT (#111): the job INSIDE the gate (the one being printed).
HOVER (live version): the belt keeps running; hovering slows it so a job can be
read (Slow). Read-out: "job 3".
```

---

## If you build them as live figures

Install: `npx skills add lucasmarkes/hairline`, then per card:

```
/hairline-create <paste the card's OBJECT … HOVER block>
```

It returns `hairline-<name>.html` (an interactive figure). For the site's cards
we use static SVG today; a live figure can replace a card later.
