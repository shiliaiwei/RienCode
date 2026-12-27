---
name: lidar-wireframe
description: Build RienCode LiDAR point clouds, contour art and the optional Daily LiDAR scene. Use with the rc skill for visual direction.
---
# RienCode LiDAR design

Start with [RienCode Design](../rc/SKILL.md) for interface controls, motion, the palette and current homepage composition. This guide covers LiDAR illustrations and 3D scenes. Preserve account, learning and security behavior.

## Artwork

For these illustrations include “LiDAR programming aesthetic” in the brief and apply the following rules.

- Represent programming, learning and digital systems through precise 3D wireframes, fine point-cloud samples, layered geometry and topographic contours.
- Use pure black or nearly black negative space, luminous cyan and teal scan points, white wireframes and sparse blue signals. Preserve recognizable technology logo silhouettes and their original brand colors in artwork.
- Show real perspective and spatial depth. Keep the composition clean, detailed, high contrast and legible at mobile sizes.
- Avoid unrelated abstract shapes, generic stock illustrations, industrial pipelines, power towers and industrial uniforms in public learning artwork.
- Keep explicitly requested icons, the primary brand mark, authentic profile photos and user-supplied content intact. Never recolor or distort an original asset to force it into this style.
- Use lightweight local images or procedural rendering, small responsive assets, accessible surrounding controls and reduced-motion support. Check the actual result against this rule before committing.

## Visual language

Build a precise engineering survey on pure black. Use fine white wireframes, cyan and teal point clouds, narrow elevation contours, dark occluding surfaces and sparse blue signals. Give geometry real depth with perspective, layered ridges, foreground detail and restrained motion. Keep the background black between the forms. Use light selectively so the edges remain legible at phone size.

Keep controls and labels in the surrounding page. Preserve recognizable marks and original colors. For a standalone widescreen still, render a clean 16:9 frame at 7680 × 4320 when requested. Serve smaller responsive assets to phones.

## Homepage composition

- Vary the subject using `components/HardwareDeck.tsx`. Keep the optional Daily LiDAR view in `components/DailyHero.tsx`. Preserve the daily rotation and load the selected scene on demand.
- The studio scene uses a first-person view of two human hands typing on a slim open laptop. Keep the fingers, cuffs, individual keys and trackpad visible. No table, chair or desk accessories. Show a programming editor and web layout on the display. Frame the laptop with forested mountains and floating programming panels; no pipelines, transmission towers, cables or industrial uniforms on public learning pages.
- Build geometry in components/lidar/studio.ts. Share the WebGL renderer in components/lidar/terrain.ts without changing the dashboard's standalone survey view. Support drag and arrow-key rotation, tap and Enter scans, and vertical scrolling on touch screens. Pause work offscreen. Honor reduced motion. Keep public/lidar-hands.webp as a local fallback when WebGL is unavailable or lost.
- Keep course search and the nine linked courses in the order given by `lib/course-trail.ts`. Vary the lightweight technical illustrations. Preserve genuine course logos. Pair hover with keyboard focus and keep the static artwork legible.
- Keep any public coding examples isolated and unsaved. Never run learner code in the parent document or on the server.
- Close with a full-width band of fine contours and points, the brand, useful links and a way back to the top.

## Verification

Inspect the production page with the global styles loaded. At 320, 390, 820 and 1440 CSS pixels, check the scene crop, fingers, heading, course text and footer. Check each card's own scroll width as well as the page width. Use three columns on wide screens and one on phones. Keep editor and result side by side when space permits and stack them on phones. Verify keyboard and touch input, scan feedback, reduced motion, fallback art, editor isolation, reset, and course links before shipping.
