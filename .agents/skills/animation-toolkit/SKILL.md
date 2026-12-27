---
name: animation-toolkit
description: Animation toolkit for RienCode motion, video, canvas, and agent UI. Use when a screen, lesson, card, or explainer needs motion instead of a static layout, choosing one tool per job and restyling to RienCode brand and unslop rules.
---

# Animation Toolkit

Source: https://x.com/iskunzhenbai/status/2134803787168845854
Author: Isk (@iskunzhenbai)

Thesis: static Claude-built sites look dead. A designed site needs motion
with a job: show state, teach a step, reward progress, or explain an idea.
Pick one tool per job. Never add motion for decoration alone.

## The 10 tools

| # | Name | URL | What it is | RienCode use |
|---|------|-----|------------|--------------|
| 1 | Lottie | https://github.com/airbnb/lottie-web | After Effects animation played on web | Illustration moments: reward, streak, empty state, hero detail |
| 2 | Motion | https://github.com/motiondivision/motion · https://motion.dev | React animation library | **First choice for UI motion**: cards, panels, page and state transitions |
| 3 | Manim | https://github.com/ManimCommunity/manim | Math animation engine (Python) | Math/logic explainer clips for lessons, rendered offline |
| 4 | Remotion Skills | https://github.com/remotion-dev/skills | Agent skills for Remotion video in React | Lesson/promo video. Install: `npx skills add remotion-dev/skills` (inside a Remotion project: `npx remotion skills add`) |
| 5 | Anime.js | https://github.com/juliangarnier/anime | Lightweight JavaScript animation | Small DOM/SVG motion when Motion is too much |
| 6 | Konva | https://github.com/konvajs/konva | 2D canvas framework | Interactive canvas lessons, diagrams students can drag |
| 7 | Motion Canvas | https://github.com/motion-canvas/motion-canvas | Programmatic animation in TypeScript | Code-driven explainer scenes, step-by-step concept clips |
| 8 | Two.js | https://github.com/jonobr1/two.js | 2D drawing API (SVG/canvas/WebGL) | Simple 2D lesson scenes and shapes |
| 9 | TweenJS | https://github.com/CreateJS/TweenJS | Tweening and easing | Easing reference for values, counters, progress |
| 10 | AffectUI | https://github.com/flohoeller/affectui · https://affectui.com | Agent UI components, not pure animation | AI/agent screens: run state, approvals, checkpoints |

### Remotion Skills: the 13 skills

`remotion-best-practices`, `remotion-create`, `remotion-markup`,
`remotion-studio`, `remotion-render`, `remotion-maps`,
`remotion-captions`, `remotion-saas`, `remotion-interactivity`,
`remotion-docs`, `remotion-license`, `remotion-upgrade`,
`remotion-multimedia`.

Start with `remotion-best-practices` when unsure. Check the Remotion
license before commercial use; do not assume free at every team size.

### AffectUI rules (not pure animation)

- Discover first: read its `llms.txt` and component catalog before coding.
- Install through shadcn registry or its MCP route, then compose; do not
  hand-copy component code blind.
- Style neutral and restrained. Restyle to RienCode brand before shipping.
- Verify every state: idle, running, waiting, approved, failed, done.

## RienCode choice guide

- UI motion (cards, panels, transitions): **Motion first**.
- Illustration moment (reward, streak, empty): **Lottie**.
- Tiny DOM/SVG motion: **Anime.js**.
- Interactive canvas lesson: **Konva** (rich) or **Two.js** (simple).
- Video from React: **Remotion** + Remotion Skills.
- Explainer clip: **Manim** (math) or **Motion Canvas** (programmatic).
- Easing values/counters: **TweenJS** patterns.
- Agent screens: **AffectUI** patterns, restyled.

## Rules (must)

- Brand 3 only: `#111827` black, `#0B6DE0` blue, `#E11D48` red, plus
  white/gray. Real HTML5/CSS3/JS logos are the only color exception.
- Fonts: English UI **Inter**, Khmer **Google Sans** only via `lang="km"`,
  **Geist Mono Highlight code only** (JetBrains Mono fallback/logo only,
  never UI).
- Interaction timing **200ms** standard for hover, tap, panel, and state
  change. Longer only for a teaching sequence or video scene.
- Respect `prefers-reduced-motion`: still state must teach the same thing.
- No slop: no gradient, glow, glass, label pills/badges, CTA everywhere,
  decorative icons everywhere, emoji icons. Keyline two-tone minimal only.
- One clear motion moment per card/screen. Motion must show state, teach,
  or reward. Cut motion that only decorates.
- Check license and free vs paid **before** copying code, assets, Lottie
  files, or templates. Never copy paid assets. Rebuild the idea in
  original RienCode code when license is unclear.
- Verify states, not just the happy path: start, middle, end, reduced
  motion, phone width, no overflow.
- Screenshot phone first, wait approval, push only on user command.
  Full project memory: `AGENTS.md` and `RULES-SKILL.md` in project root.
