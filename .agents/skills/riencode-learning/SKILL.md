---
name: riencode-learning
description: Primary design and interaction guide for RienCode's Next.js homepage, public syllabi, sign-in and practice.
---
# RienCode course experience

Use this first for the homepage and learning journey. Use ../lidar-wireframe/SKILL.md for the scene and ../security-holes/SKILL.md for account and preview boundaries.

## Visual system
- Pure black world, near-black navy surfaces (#0c161f), fine blue-gray borders (#23333d), white text, cyan scan detail (#64d9dd), emerald actions (#43dda1). Use local Funnel Display, code in monospace. Keep technology marks in their authentic colors.
- Hero: “Learn to code with RienCode” above a rotating survey model. No toolbar, logo, sign-in control, floating menu or scene controls.
- Exactly three whole-card links in order: HTML, CSS, JavaScript. Each card uses its local language mark, layered perspective extrusion, procedurally drawn point-cloud ridges and contour rings, a short outcome and the actual lesson count. No decorative stats or third-party branding.
- Three columns on desktop and one column on phones. Reveal cards in a short stagger when they scroll into view. Use hover and focus parity, reduced motion and visible keyboard focus. The scene has a static fallback.
- Maintain card and list styling in app/valley-home.css and components/Courses.tsx. Keep Kumo on unrelated account pages.

## Journey and access
- Use App Router components. Never replace the app with a standalone HTML document.
- Home -> public /courses/[course] -> /learn/[course]/[step]. Keep all titles visible in order and group by topic. The list is available without an account. No public editor.
- Check auth() on the server before serving any practice editor, under /dashboard/practice/[course]/[step]. Keep /learn and all lesson pages publicly readable. Track views, drafts, checks, hints, runs and completions separately in the personal dashboard. Preserve a validated local callback through Google or GitHub sign-in. Keep writes authenticated and scoped to the session.
- Keep the task, editor and sandboxed result together. Run JavaScript only on request inside an isolated frame without same-origin permission. Never evaluate learner input on the server. Preserve established progress IDs. Scope drafts, attempts and completion to the learner. Display sync failures.
- Verify signed-out list access, deep links, sign-in return paths, no repeated XP, mobile overflow, reduced motion, type checking and production builds. Verify real OAuth and database persistence only where configured.

## Practice and rewards
- Keep two ordered missions per lesson. Update lib/missions.ts, lib/assess.ts and tests/missions.ts together when changing examples. Use CodeMirror for local completion, syntax colors and line numbers. Start live JavaScript only after learner activation.
- Credit 5 XP per mission and one optional 5 XP claim per completed lesson. Award XP with a conditional server-side database update. Every 100 XP advances the level. Respect mute and reduced motion.
- Keep Cambodia league enrollment opt-in. Display an alias for individual rankings. Aggregate schools and cities without linking them to named accounts. Never use email addresses for rankings.
- Keep the dashboard workspace full-width. Put one mission above a resizable editor and preview, preserve all three files, and grade only the lesson language. Check on a pause in editing. Run learner JS only after activation.
- Use emerald for success. Keep details in Hint. Track signed-in activity and active seconds separately for reading and practice. Respect idle and background states.
