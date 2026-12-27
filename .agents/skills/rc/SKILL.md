---
name: rc
description: Design or review mobile-first RienCode pages, buttons, interactions, and artwork. Use for visual changes to RienCode, including the leaderboard, learning tools, profiles, posters and responsive layouts.
---

# RienCode design

Call this project skill with `$rc`. For example, `$rc Redesign the course list for phones`.

## Start on a phone

1. Build the narrow layout first at 360–390 CSS pixels. Check 320 px and text zoom before expanding to tablets and desktops. Keep the primary action within thumb reach, allow wrapping and use 44 px touch targets. Check that no button overlaps a neighbor or hides its label.
2. Use retro CRT terminal typography for commands, printed circuit board (PCB) traces and technical diagrams for structure, and LiDAR wireframes and point clouds for depth. Keep solid brand blue and cyan on a dark background.
3. Inspect [the homepage hero](../../../components/TerminalHero.tsx), [subject list](../../../lib/hardware.ts), [responsive artwork](../../../public/hardware/) and [controls](../../../app/terminal.css). The [terminal poster](references/poster.webp) is an illustration reference. Follow the text-only button rules below wherever an older image shows an icon.

## Color roles

Use flat fills. Keep every course on the same palette. Omit gradients, glass, bloom, blurred color washes, lime trims and heat-map ramps. Preserve the supplied brand mark, sign-in providers and user photos. Give course emblems a black background, white ASCII-style marks and #00D5C8 corner brackets. Keep profile avatars on white.

| Palette ID | Role | Color |
| --- | --- | --- |
| 01 | Brand blue for primary commands, selections and routed traces | `#006FE8` |
| 02 | Brand cyan for circuit outlines, progress and command borders | `#00D5C8` |
| 03 | Headline aqua and artwork pinpoints | `#65F4E5` |
| 06 | Keyboard focus on dark surfaces | `#64D9DD` |
| 08 | Button hover and focus on light surfaces | `#0067D9` |
| 09 | Deep black | `#000000` |
| 10 | Page base | `#050A0F` |
| 11 | Profile card | `#070E14` |
| 12 | Panels | `#0C161F` |
| 13 | Raised controls | `#101E29` |
| 14 | Dividers | `#22343F` |
| 15 | Slate page | `#1B222D` |
| 16 | Slate cards | `#242E3B` |
| 17 | Light surface | `#F2F7FA` |
| 18 | Muted copy | `#9BAEBA` |
| 19 | Main text | `#EEF6FA` |
| 20 | Avatar fill and text on blue | `#FFFFFF` |
| 30 | Passed checks | `#49DBA4` |
| 31 | Warnings | `#FFD49B` |
| 32 | Code errors | `#FF8793` |
| 33 | Day streak | `#FF7A45` |
| 34 | XP | `#FFC800` |
| 35 | Badges | `#D09AFF` |

Pair status colors with text or a symbol. Avoid per-language tints outside the actual logos. Reuse the CSS variables and update this table when their roles change.

## Every button starts with text only

- Use a short visible label. No automatic icon, emoji, arrow, chevron, decorative CLI prompt, SVG mask or icon-only action. This includes links styled as buttons, tabs, sidebar items, filters, pagination, toolbars and leaderboard controls. Check component library defaults and CSS pseudo-elements.
- Add an icon only when the user explicitly requests it for that specific control. A request for one button applies to that button alone. Keep the previously requested Google and GitHub sign-in marks. Brand marks, lesson artwork, user avatars and real preview content have separate roles. Never turn them into decorative button adornments.
- Use native buttons for actions and links for navigation. Preserve Kumo behavior, form submission, validation, access checks and loading states. Use the shared `data-cli` treatment. Keep a whole card to one interactive element.
- Use system monospace for commands, Funnel Display for headings and the existing reading fonts for body copy and Khmer. Show state with solid fills, borders, short words and the correct pressed, expanded, current or disabled semantics. Retain visible keyboard focus and reduced motion.

| Value | Usage |
| --- | --- |
| `primary` | Main action with a solid blue background |
| `action` | Secondary action on a solid panel |
| `compact`, `nav` | Tools, pagination and navigation |
| `tab` | Choice, filter or toggle |
| `tile`, `text` | Rich selectable surface or inline action |

```tsx
<a data-cli="primary" href="/courses">Explore courses</a>
<button type="button" data-cli="tab" aria-pressed={selected} onClick={select}>League city</button>
```

## Homepage and course collection

- Choose one three-word headline and one hardware subject on the server per new visit. Center the image below the text. Keep the hero free of extra copy, links, buttons, pins, auto-rotation and calls to action. Keep navigation in the header, search with courses and Daily LiDAR in the footer.
- Share [the collection](../../../components/Courses.tsx) and [card styles](../../../components/course-shelf.css) between the homepage and catalog. Use two columns on phones and three on larger screens. Let an odd final item span the phone row.
- Give each course its own [ASCII emblem](../../../public/logos/ascii/) with a recognizable white silhouette on pure black. Use pixel steps, hash marks, dots and slash shading. Apply #00D5C8 only to the four corner brackets. Check the symbol at 22 px and at card size. Use it consistently on the card, search results and learning screens. Preserve original files. The emblem is content, separate from the text-only price strip.
- A card is one link to the existing lesson route. Keep the title, a short outcome, actual lesson count, saved progress and a prominent Free label. Avoid checkout controls, artificial scarcity and invented ratings.

## Vary the subject by placement

1. Choose from CPUs, RAM modules, Ethernet cables, GPUs, keyboards, storage devices, network switches, CRT monitors and motherboards. Expand the collection with connectors, cooling fans, server racks, code editors, call stacks, data structures, packet routes or dependency trees. Keep each silhouette recognizable at phone size.
2. Give different placements different subjects. For interchangeable artwork, shuffle once per new page request without replacement. Share the order between server and client. Change it again only on an explicit interaction or new visit. Keep a stable subject for a stateful view during background updates. Keep course order, meaning, navigation, focus and button positions stable. Never randomize facts, logos, status or user data.
3. Make an original technical illustration with the LiDAR programming aesthetic. Use isometric or overhead geometry, thin blue traces with 45-degree bends, cyan edges, white pinpoints, sparse registration marks, halftone dots and wireframe planes. Leave sufficient negative space. No gradient mixes, halos or irrelevant labels.
4. Keep headings, controls and descriptions in the page. Use decorative artwork sparingly, outside buttons. Use accurate explanations when the user can inspect a subject. Avoid distracting motion on reading screens.
5. Reserve image dimensions. Load the first subject promptly, use small lazy-loaded thumbnails below it and keep WebGL on demand. Prefer 120–180 ms transform or opacity feedback, a brief one-time startup sequence and a static reduced-motion path. Keep Daily LiDAR available on demand and course search usable by touch and keyboard.

## Verify

Start with touch at 320, 360 and 390 px, then verify 820 and 1440 px. Test keyboard, zoom, both themes, active and disabled states, links, narrow editors, and reduced motion. Confirm unique subjects, correct descriptions, stable layout, and text-only buttons including the leaderboard. Capture mobile before desktop. Run `npm run lint`, `npm run typecheck`, `npm test` and `npm run build`. Push or deploy only when explicitly requested.
