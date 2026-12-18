# Marketing site style spec

Reference: acctual.com and acctual.com/altitude (studied Dec 2026). We adopt the **visual language only**: no copy, logos, imagery or brand elements are reused. All content, mockups and illustrations are PrintFlow's own.

## Observed traits → PrintFlow tokens

| Trait | Reference | PrintFlow |
|---|---|---|
| Page background | near-white cool grey `#F7FAFC`, white bands | `bg-[#F7FAFC]` page, white bands for alternating sections |
| Ink / muted | `#1E1E1E` / `#8D8D8D` | `text-[#1E1E1E]` / `text-[#8D8D8D]` |
| Typeface | rounded grotesk, 500 body / 600 headings | Inter (next/font, scoped to the marketing wrapper), same weights |
| Tracking | ≈ −0.03em on headings, −0.02em on body | `tracking-[-0.03em]` headings, `tracking-[-0.02em]` body |
| Scale | H1 40/48 (56 desktop), section 32/40, sub-heads 24/32, card titles 20, body 16/24, small 14/20 | same |
| Two-tone paragraphs | first sentence ink, rest muted, in one paragraph | `<Two a="…" b="…" />` helper |
| Eyebrow | small pill, accent text on accent/16% background | `Eyebrow` pill in brand blue |
| Primary button | near-black pill `#0D111B`, 1px dark ring + tiny drop shadow, 14px/500 | `PillButton` |
| Secondary button | ghost pill, ink at 70% | `PillButton variant="ghost"` |
| Nav | floating translucent bar, `rgba(245,245,245,.6)` + blur, rounded bottom 20px, hairline shadow; thin announcement line above | `SiteHeader` |
| Cards | `#FAFAFA`, radius 20, **no border, no shadow**, 24px padding | `Tile` |
| Product shots | white document cards, radius 16, very soft shadow, fanned/stacked | `DocCard` stacks (our own quote/invoice designs) |
| Icon tiles | 32px rounded square, colour at 16% opacity behind a coloured glyph | `IconTile` |
| Showcase panels | large radius-24 panels; sky-blue gradient with soft cloud shapes for the hero/CTA moments | `SkyPanel` (CSS-only gradients) |
| Decoration | real-object props drifting at page edges (desk items) | our own CSS print-shop props: vinyl roll, swatch fan, eyelets (desktop only, `aria-hidden`) |
| FAQ | heading on its own, questions 16/500 ink, answers 14 muted, hairline separators | `Faq` |
| Footer | light, small muted link columns | `SiteFooter` |
| Motion | gentle hover lift on tiles, no heavy animation | `transition` + `hover:-translate-y-0.5` |

## Rules
- Max content width 1040px (sections), 1200px for wide showcase panels.
- Section rhythm: 96–128px vertical on desktop, 64px on mobile.
- One accent colour (brand blue) used sparingly: eyebrows, checks, small highlights.
- No external images, no hot-linked assets, no animation libraries.
