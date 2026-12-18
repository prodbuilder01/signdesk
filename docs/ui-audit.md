# UI audit — PrintFlow vs Apple Human Interface Guidelines

Date: 18 Dec 2026 · Method: automated measurement of every screen in the running app (desktop 1440×900 and phone 375×812) plus a code review, checked against the HIG sections on Accessibility, Typography, Color, Layout, Dark Mode, Modality, Onboarding, Feedback, Entering Data, Drag & Drop, Motion and Writing.

**Overall: Needs work.** The structure, flows and visual direction are good, but there are hard accessibility failures (contrast, tiny text, unlabeled fields), the app is not built for phones to HIG standards (tap sizes, zoom-on-focus, desktop sidebar on mobile), and there is no dark mode.

Minimums used (HIG): text ≥ 11pt mobile / 10pt desktop (default 17 / 13); contrast ≥ 4.5:1 for text under 18pt; controls ≥ 44×44 on phones (absolute min 28), ≥ 28 on desktop (min 20).

---

## Critical

| # | Problem | Where (measured) | Guideline | Fix |
|---|---|---|---|---|
| C1 | **WhatsApp button text is unreadable** — white on #25D366 = **1.98:1** | Document page action bar | Accessibility › "Up to 17pt: 4.5:1" | Dark text on the green (≈10:1), or darker green #128C7E with white bold text |
| C2 | **Form fields have no real labels** — visible text sits next to inputs but isn't linked, so screen readers announce "edit text, blank" | Quote/invoice builder (8 fields), Settings (5), Record payment (2), searches on Invoices / Rate card / Customers | Accessibility › Mobility: "interface elements are appropriately labeled" · Entering data › "Be clear about the data you need" | Give every input an `id` and its label `htmlFor`; searches get `aria-label`; don't rely on placeholders as labels |
| C3 | **Low-contrast grey text** in many places | Rate card category counts **2.30:1** at 11px; "· optional" **2.71:1**; website hero paragraph **3.17:1**; pricing subtitles **3.18:1**; "Delivered" badge 4.35:1; sidebar avatar 4.35:1 | Accessibility › contrast 4.5:1 | Raise muted-foreground from oklch 0.556 → ~0.50 (≈5.2:1 on white) and stop putting `/60`–`/70` opacity on already-muted text |
| C4 | **Text below the minimum size** (10–11px) | Dashboard chart day labels 10px; invoice UPI ID 10px; onboarding price-field labels 10px (48 instances); landing-page mockups 10px (47); rate card counts 11px | Typography › minimum 10pt desktop / 11pt mobile, default 13 / 17 | Smallest UI text 12px; labels inside inputs 11→12px; decorative mockups `aria-hidden` and ≥11px |
| C5 | **Phone browsers zoom in when a field is tapped** (input text < 16px) | Builder 17 fields, onboarding prices 48 fields, payment form | Layout › Adaptability; Entering data | Inputs use `text-base` (16px) on mobile, `md:text-sm` on desktop |
| C6 | **No dark mode** — colours are hard-coded (170 fixed colour classes such as `bg-white`, `text-slate-*`, `from-sky-50`) and nothing switches to the dark palette | Whole app | Dark Mode › "Ensure your app looks good in both appearance modes" · Color › "work well in light, dark, and increased contrast" | Follow the system setting (`prefers-color-scheme`) and replace fixed colours with theme tokens (`bg-card`, `text-muted-foreground`…); keep the printed invoice light |

## High

| # | Problem | Where | Guideline | Fix |
|---|---|---|---|---|
| H1 | **Tap targets too small on phones** — 31 of 32 controls under 44px in the builder; all 25 on rate card; 8 under the 28px absolute minimum (13px "save customer" checkbox, "Duplicate", "Show cost & margin", "Description…" toggle are 16px tall) | Builder, rate card, document page, jobs, landing nav | Accessibility › Mobility: 44×44 default, 28 minimum on mobile | Mobile control height 44px (`h-11 md:h-8`); text-link buttons get padding; checkboxes 20px with 44px hit area |
| H2 | **Desktop sidebar used as phone navigation** (hamburger sheet) | App shell on mobile | Layout › convertible tab bar; skill rule: "Mobile: bottom tab bar… not hamburger menus" | Bottom tab bar on phones: Home · Quotes · + New · Jobs · More |
| H3 | **Rate card page scrolls sideways on phones**; only the walk-in column visible | Rate card at 375px | Layout › "adapts gracefully… remaining recognizably consistent" | Card-per-item layout below `md` |
| H4 | **No visible keyboard focus** on custom buttons (choice cards, chips, mode tiles, GST switch, round-off picker) — 19 custom buttons with no focus style, 5 `outline-none` without replacement | Onboarding, rate card dialog, builder | Accessibility › "full keyboard access" | Add `focus-visible:ring-3 ring-ring/40` to every custom button |
| H5 | **No loading or error screens** — no `loading.jsx`, `error.jsx`, `not-found.jsx` anywhere; slow DB = blank page, crash = Next.js default error | All routes | Loading › "Show something as soon as possible" · Feedback › "help them understand why" | Skeleton `loading.jsx` for /app pages; friendly `error.jsx` with "Try again"; branded `not-found.jsx` |
| H6 | **Can't leave onboarding** — the app behind is inert, so there's no log-out and no way to skip | Onboarding modal | Modality › "Always give people an obvious way to dismiss" · Onboarding › "Postpone nonessential setup" | Add "Log out" and "Skip for now" (prices + payments have working defaults) |
| H7 | **Quote/invoice builder is still the old design** — legacy grey (`text-slate-*` ×11), native `<select>`s, mixed control styles | /app/new, edit | Layout › consistency; Color › semantic colors | Port the builder to shadcn components like the rest of the app |

## Medium

| # | Problem | Guideline | Fix |
|---|---|---|---|
| M1 | **Delete uses the browser's `confirm()` popup** (unstyled, can't be themed, "OK/Cancel" not action words) | Writing › "label buttons with a verb"; Modality | shadcn AlertDialog: "Delete invoice INV/26-27/0002?" · [Cancel] [Delete invoice] |
| M2 | **No undo after drag-and-drop or hide-item** | Drag & drop › "Prefer letting people undo" | Brief "Moved to Ready · Undo" inline, or keep last move undoable |
| M3 | **ALL-CAPS labels** scattered (FROM, BILL TO, QUOTE NO, CATEGORIES, step labels) — 17 uses | Writing › "adopt capitalization rules… consistently" | Sentence-case small labels; keep caps only on the printed invoice title |
| M4 | **Charts carry meaning only visually** — dashboard bars have a hover title only | Charting data / Accessibility | `aria-label` summary ("Sales last 14 days: ₹566 on 18 Dec…") and a visible value on hover/focus |
| M5 | **Three typefaces** — Geist (app), Inter (website), Geist Mono | Typography › "Minimize the number of typefaces" | Use one family across app and site |
| M6 | **Onboarding has 5 steps before first use** | Onboarding › "Provide reasonable default settings so most people can immediately start" | Keep steps 1–3; make prices and payments skippable (defaults already exist) |
| M7 | **Same colour, different meanings** — green = WhatsApp, success, "paid", good margin; blue = brand, "printing", "sent" | Color › "Avoid using the same color to mean different things" | Reserve green for money-in/success; WhatsApp keeps its brand only on its own button |

## Low

- L1 Sidebar "Toggle Sidebar" rail is a 16px-wide invisible target (fine on desktop, but give the visible trigger a tooltip with ⌘B).
- L2 Animated onboarding illustrations run continuously; reduced-motion is respected ✓, but consider pausing after a few loops (Motion › "Don't add motion for the sake of adding motion").
- L3 Landing-page nav links are 23px tall — above the 20px desktop minimum, below the 28px default.
- L4 Empty states exist on most lists ✓ — add one to the rate card search ("No items match" → offer "Add '…' as a new item").

## What's already good

- Clear primary action on every screen; verbs on buttons ("Add item", "Finish setup").
- Live feedback near the input (margins, GST preview, round-off "to you / off for customer") — Feedback › "integrate status feedback into your interface".
- Drag-and-drop has a keyboard path and an alternative (Job dropdown on the document) — Drag & drop › "Offer alternative ways".
- Reduced-motion respected for all custom animation.
- Dialogs have a clear title and close button; destructive delete is confirmed.

## Suggested fix order

1. C1–C5 (contrast, labels, sizes, zoom) — one pass over shared styles fixes most of it.
2. H1, H3, H4, H5, H6 — phone sizing, rate-card mobile layout, focus rings, loading/error pages, onboarding exits.
3. H2 bottom tab bar + H7 builder redesign.
4. C6 dark mode (largest change — token cleanup across 12 files).
5. Medium/Low polish.

---

## Fix status — 18 Dec 2026

Re-measured after fixes (desktop 1440 + phone 375, light and dark):

| Check | Before | After |
|---|---|---|
| Text below 12px in the app | 14–48 per screen | **0** |
| Low-contrast text in the app (light) | 1–7 per screen, worst 1.98:1 | **0** |
| Low-contrast text in the app (dark) | dark mode didn't exist | **0** (buttons 7.6:1, blue text 7.9:1) |
| Fields without a real label | up to 8 per screen | **0** |
| Phone fields that zoom on tap | 17 (builder), 48 (setup) | **0** |
| Phone tap targets under 44px (app) | 31 of 32 in builder | **0** (except checkboxes inside full-width clickable rows) |
| Sideways scroll on phones | rate card | **none** |

All Critical and High items fixed. Done from Medium/Low: M1 (delete dialog), M2 (undo after drag), M3 (sentence case), M4 (accessible chart), M5 (one typeface), M6 (skip optional setup steps), L1 (sidebar shortcut tooltip), L4 (empty search → "Add as new item").
Not done: M7 (colour meanings — needs a product decision), L2 (pause illustration loops), L3 (website nav link height on desktop).
Deliberately light-only: public website, printed invoice/quote, and setup flow (`.theme-light`).
