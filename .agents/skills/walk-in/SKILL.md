---
name: walk-in
description: Scroll walk-in landing hero for RienCode. Use when redesigning the homepage hero as a walk into the code school, room by room, ending on Start Lesson 1.
---

# Walk-In (RienCode adaptation)

Source: https://github.com/Motionsites-AI/walk-in-skill
Skill file: https://github.com/Motionsites-AI/walk-in-skill/blob/main/plugins/walk-in/skills/walk-in/SKILL.md
License: MIT, credit MotionSites. Adapted summary only. No copied assets, film, pictures, or site code.

## Idea

- Scrolling is walking. Open outside the place, move through the door, pass each room, end at the action.
- One continuous move, no cut. One scroll progress value drives every scene, label, and button, so scrolling up plays it backwards.
- Plan 3 to 6 stops before building. Last stop carries the one call to action.
- Pick one reference walk by movement, not industry. RienCode uses Barbershop Walk-In logic: street, through doors, to the end point, then the page below.
- No film here: detailed isometric SVG scenes are the stand-in media. Scenes scale, translate, and fade frame by frame from scroll progress.
- Text over moving scenes sits on a solid panel. Readable at every stop.
- Check like a visitor: scroll top to bottom and back, phone size, reduced motion, clean console, screenshot each stop.

## RienCode stops

1. Street / entrance, white logo, Code. See it live. Level up.
2. Door opens, first code.
3. HTML room, real HTML5 logo.
4. CSS room, real CSS3 logo.
5. JavaScript room, real JavaScript logo.
6. Project / reward, one CTA: Start Lesson 1.

## RienCode rules (AGENTS.md wins)

- Brand 3 only: `#111827` `#0B6DE0` `#E11D48`, white/gray, real language logos keep real colors. No gradient, glow, glass.
- English UI Inter, Khmer Google Sans `lang="km"` only, Geist Mono Highlight code only.
- No label pills, no search pill, no stats strip, no icons everywhere, one CTA only at the end.
- Courses public, no login wall. Minimap progress dots/line only.
- `prefers-reduced-motion`: static stops, no scroll camera.
- Local only, screenshot phone first, push only on user command.
