---
name: lidar-wireframe
description: Mandatory LiDAR programming aesthetic for all designed shapes, images, illustrations, 3D artwork, course graphics, achievement artwork and decorative visuals across RienCode. Use before any visual work.
---
# RienCode LiDAR design

Start here for visual work. This guide takes precedence over earlier visual directions in AGENTS.md, RULES-SKILL.md and the archived homepage variants. Use ../riencode-learning/SKILL.md for curriculum, access and practice behavior, and ../security-holes/SKILL.md for security. Preserve existing account and learning workflows.

## Mandatory artwork rule

Use the **LiDAR programming aesthetic** every time an agent creates or redesigns a shape, image, illustration, 3D object, course graphic, achievement artwork, background or other decorative visual anywhere in RienCode. This is a product-wide rule, not only a homepage theme. Include the exact phrase "LiDAR programming aesthetic" in every image-generation prompt and design brief, together with these requirements:

- Represent programming, learning and digital systems through precise 3D wireframes, fine point-cloud samples, layered geometry and topographic contours.
- Use pure black or nearly black negative space, luminous cyan and teal scan points, white wireframes and restrained neon lime highlights. Preserve recognizable technology logo silhouettes and their original brand colors in artwork.
- Show real perspective and spatial depth. Keep the composition clean, detailed, high contrast and legible at mobile sizes.
- Avoid unrelated abstract shapes, generic stock illustrations, industrial pipelines, power towers and industrial uniforms in public learning artwork.
- Keep functional UI icons, the primary brand mark, authentic profile photos and user-supplied content intact. Never recolor or distort an original asset to force it into this style.
- Use lightweight local images or procedural rendering, small responsive assets, accessible surrounding controls and reduced-motion support. Check the actual result against this rule before committing.

## Visual language

Build a precise engineering survey on pure black. Use fine white wireframes, cyan and teal point clouds, narrow elevation contours, dark occluding surfaces and sparse neon lime signals. Give geometry real depth with perspective, layered ridges, foreground detail and restrained motion. Keep the background black between the forms. Use light selectively so the edges remain legible at phone size.

Use Funnel Display for headings and navigation, readable muted text for supporting copy and monospace for code. Use the landing page tokens in app/valley-home.css for aqua, lime, borders and secondary text. Keep the original brand mark in navigation and the footer. Inside generic scene artwork, omit words, logos, watermarks, toolbars and overlays. Course card artwork is the exception: show the actual recognizable technology mark reconstructed as a LiDAR scan, with its original brand colors. Keep controls and accessible instructions in the surrounding page. For a standalone widescreen still, render a clean 16:9 frame at 7680 × 4320 when requested. Do not stream an 8K still to phones.

## Homepage composition

- In app/page.tsx and components/ValleyHome.tsx, lead with a restrained header and a concise headline. Keep account navigation outside the scene.
- The hero uses a first-person view of two human hands typing on a slim open laptop. Keep the fingers, cuffs, individual keys and trackpad visible. No table, chair or desk accessories. Show a programming editor and web layout on the display. Frame the laptop with forested mountains and floating programming panels; no pipelines, transmission towers, cables or industrial uniforms on public learning pages.
- Build geometry in components/lidar/studio.ts. Share the WebGL renderer in components/lidar/terrain.ts without changing the dashboard's standalone survey view. Support drag and arrow-key rotation, tap and Enter scans, and vertical scrolling on touch screens. Pause work offscreen. Honor reduced motion. Keep public/lidar-hands.webp as a local fallback when WebGL is unavailable or lost.
- Introduce the homepage course section with a lightweight, pointer-responsive programming illustration. Use a distinct layered programming illustration in the public catalog hero; preserve the catalog actions and mobile layout.
- Show exactly three linked course cards in HTML, CSS, JavaScript order. Always use recognizable technology logo silhouettes: HTML5 orange shield, CSS3 blue shield and JavaScript yellow JS square. Render the marks themselves as fine colored point clouds and wireframe geometry on black with cyan/teal terrain contours. Avoid unrelated geometric shapes and flat solid logo fills in course card artwork. Generate local lightweight WebP images from the existing technology marks using scripts/render-course-logos.mjs, and display them in components/Courses.tsx. Pair hover with keyboard focus and keep static art legible. Include each course name, short outcome, actual catalog count and the text Learn. Keep the original technology logo files and their functional UI uses unchanged; decorative illustrations of those marks must follow the LiDAR aesthetic.
- The public playground in components/HomeLab.tsx is a disposable example. Keep language switching, paired-symbol insertion, reset and live preview together. Use the isolated preview builder in lib/workspace.ts. Keep learner input local and never execute it on the server or in the parent document. Do not grant same-origin access to preview code or award progress here.
- Close with a full-width band of fine contours and points, the brand, useful links and a way back to the top.

## Verification

Inspect the production page with the global styles loaded. At 1440, 820 and 390 CSS pixels, check the scene crop, fingers, heading, course text and footer. Check each card's own scroll width as well as the page width. Use three columns on wide screens and one on phones. Keep editor and result side by side when space permits and stack them on phones. Verify keyboard and touch input, scan feedback, reduced motion, fallback art, editor isolation, reset, and course links before shipping.
