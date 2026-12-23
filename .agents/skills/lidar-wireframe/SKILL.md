---
name: lidar-wireframe
description: Primary visual design skill for RienCode. Use for the homepage, 3D artwork, course illustrations, interactive examples, navigation, footer and responsive visual changes.
---
# RienCode LiDAR design

Start here for visual work. This guide takes precedence over earlier visual directions in AGENTS.md, RULES-SKILL.md and the archived homepage variants. Use ../riencode-learning/SKILL.md for curriculum, access and practice behavior, and ../security-holes/SKILL.md for security. Preserve existing account and learning workflows.

## Visual language

Build a precise engineering survey on pure black. Use fine white wireframes, cyan and teal point clouds, narrow elevation contours, dark occluding surfaces and sparse neon lime signals. Give geometry real depth with perspective, layered ridges, foreground detail and restrained motion. Keep the background black between the forms. Use light selectively so the edges remain legible at phone size.

Use Funnel Display for headings and navigation, readable muted text for supporting copy and monospace for code. Use the landing page tokens in app/valley-home.css for aqua, lime, borders and secondary text. Keep the original brand mark in navigation and the footer. Inside the artwork itself, omit words, logos, watermarks, toolbars and overlays. Keep controls and accessible instructions in the surrounding page. For a standalone widescreen still, render a clean 16:9 frame at 7680 × 4320 when requested. Do not stream an 8K still to phones.

## Homepage composition

- In app/page.tsx and components/ValleyHome.tsx, lead with a restrained header and a concise headline. Keep account navigation outside the scene.
- The hero uses a first-person view of two human hands typing on a slim open laptop. Keep the fingers, cuffs, individual keys and trackpad visible. No table, chair or desk accessories. Show a programming editor and web layout on the display. Frame the laptop with forested mountains and floating programming panels; no pipelines, transmission towers, cables or industrial uniforms on public learning pages.
- Build geometry in components/lidar/studio.ts. Share the WebGL renderer in components/lidar/terrain.ts without changing the dashboard's standalone survey view. Support drag and arrow-key rotation, tap and Enter scans, and vertical scrolling on touch screens. Pause work offscreen. Honor reduced motion. Keep public/lidar-hands.webp as a local fallback when WebGL is unavailable or lost.
- Introduce the homepage course section with a lightweight, pointer-responsive programming illustration. Use a distinct layered programming illustration in the public catalog hero; preserve the catalog actions and mobile layout.
- Show exactly three linked course cards in HTML, CSS, JavaScript order. Use layered cyan sheets, a white torus and a lime knot over sampled contour rings. Implement the illustrations in components/lidar/orbits.ts and components/Courses.tsx. Pair hover with keyboard focus and keep static art legible. Include each course name, short outcome, actual catalog count and the text Learn. Keep official technology marks elsewhere unchanged.
- The public playground in components/HomeLab.tsx is a disposable example. Keep language switching, paired-symbol insertion, reset and live preview together. Use the isolated preview builder in lib/workspace.ts. Keep learner input local and never execute it on the server or in the parent document. Do not grant same-origin access to preview code or award progress here.
- Close with a full-width band of fine contours and points, the brand, useful links and a way back to the top.

## Verification

Inspect the production page with the global styles loaded. At 1440, 820 and 390 CSS pixels, check the scene crop, fingers, heading, course text and footer. Check each card's own scroll width as well as the page width. Use three columns on wide screens and one on phones. Keep editor and result side by side when space permits and stack them on phones. Verify keyboard and touch input, scan feedback, reduced motion, fallback art, editor isolation, reset, and course links before shipping.
