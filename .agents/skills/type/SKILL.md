---
name: type
description: Pick and set type by feeling, not default. Use before any RienCode typography, homepage, or design fix. Audit type scale, tracking, contrast, italics, numbers, and wrapping.
---

# /type — RienCode type skill

Source: Tobi, "How to Stop Your Website Looking Like AI Slop (It's also the Font)"
https://www.tobiadonadon.com/projects/construct/material/skills/type
Summary adapted for RienCode. Fonts belong to their designers; Google Fonts / Fontshare, free licenses checked before use.

## Feeling first

- Name three feeling words before picking a font. Never brief only "clean" or "modern".
- RienCode feeling: **friendly, exact, energetic**.
- Swap test: if the headline still looks the same in a default font, the font is doing nothing. A kids' code school must never swap fonts with a law firm.

## Chosen system

- English headings: **Funnel Display** 600/700/800 (Google Fonts, OFL, 300-800, no italic — never fake italic).
- English body/UI: **Familjen Grotesk** 400-700 + real italics (Google Fonts, OFL).
- Khmer only: **Google Sans** via `lang="km"` on every Khmer string.
- Code only: **Geist Mono Highlight**. JetBrains Mono fallback/logo only, never UI.

## Never default

Avoid: Inter, Roboto, Open Sans, Lato, Poppins, Montserrat, Fraunces, Space Grotesk, Bricolage Grotesque.
No same thin serif, no one gold italic word, no tiny spaced capitals over every section, no light grey squint text.

## Rules

1. Body easy: **17px**, line-height **1.5**, lines max **65ch**.
2. Five sizes, one ratio **1.333**: **17 / 23 / 30 / 40 / 54**. Nothing in between for main type. Phone steps down one step.
3. Tracking by size: about **-0.005em at 24px, -0.015em at 48px, -0.025em at 96px**. Never past **-0.04em**. Body tracking 0. Small capitals **+0.08em**, one or two words only.
4. Contrast at least **4.5:1** for body text. No light grey body text.
5. Font for a reason: friendly, exact, energetic.
6. Real italic only. `font-synthesis: none`. Funnel Display has no italic, so headings never italic.
7. Numbers: `font-variant-numeric: tabular-nums` for XP, lessons, prices, stats, tables.
8. No lonely words: `text-wrap: balance` headings, `text-wrap: pretty` paragraphs.

## Workflow

Brief (3 words) -> search free library -> three directions with real headline/paragraph/numbers -> pick with eyes -> type system (scale, line length, tracking, numbers as CSS) -> audit live page.

## Audit checklist

- [ ] No banned default font anywhere in English UI
- [ ] Body 17px / 1.5 / 65ch, contrast 4.5:1+
- [ ] Main sizes only 17 / 23 / 30 / 40 / 54
- [ ] Tracking by size, never past -0.04em, small caps +0.08em max
- [ ] Real italics only, `font-synthesis: none`
- [ ] Tabular numbers, balance/pretty wrapping
- [ ] Khmer Google Sans `lang="km"`, code Geist only
