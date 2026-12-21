---
name: primer
description: GitHub Primer design system concept for RienCode management screens and minimal Octicons. Use for dashboards, forms, tables, settings, and homepage header/category/star/language icons.
---

# Primer — RienCode management system

Source: https://primer.style — GitHub Primer design system + Octicons.
Concept only, retheme to RienCode brand 3. Never copy GitHub look, logo, or trade dress.

## Icons

- Package: `@primer/octicons-react` (MIT), minimal only.
- Sizes: **16px** inline/star, **24px** category/language.
- Homepage only: header language `GlobeIcon` 24, category `ZapIcon` / `CalendarIcon` / `TrophyIcon` / `MortarBoardIcon` 24, course star `StarFillIcon` 16.
- Real HTML5/CSS3/JavaScript logos replace icons for those categories.
- No icons everywhere, no decorative icons, no emoji icons. Icon-only controls need accessible names (`aria-label`); decorative icons `aria-hidden`.

## Tokens (brand3 retheme)

- Functional color: fg `#111827`, fg-muted `#374151`, canvas `#FFFFFF`, border `#D1D9E0`, accent `#0B6DE0`, danger/primary CTA `#E11D48`.
- Spacing scale: 4 / 8 / 12 / 16 / 24 / 32 / 48.
- Radius: 6 small, 12 control, 16 box.
- Control heights: **32px** small, **40px** default.
- Focus: **2px** outline `#0B6DE0`, offset 2px, visible always.
- Type: see `.agents/skills/type/SKILL.md`. Funnel Display headings, Familjen Grotesk body, Google Sans Khmer, Geist code.

## Management patterns

- Bordered boxes for panels, tables, settings groups. One clear border, no glow/gradient.
- One primary button per panel/screen. Secondary actions grouped in one row.
- Accessible names on every control, label every input, error text names the field.
- Tables: tabular numbers, row actions grouped, confirm only on delete.
- Forms: step flow 2-3 steps ending Review for large forms, one screen for small forms.
- Empty, loading (skeleton), error, and success states for every data screen.
- Responsive: sidebar drawer on phone, layouts reflow by width, no overflow.
