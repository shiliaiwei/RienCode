# RienCode Rules Skill (AI Unslop)

## Primary design and learning rules

Read [.agents/skills/lidar-wireframe/SKILL.md](.agents/skills/lidar-wireframe/SKILL.md) first for all visual work. It is the primary project design skill and supersedes conflicting historical visual notes below. Use the first-person hands and laptop scene without a table, cyan point clouds, fine white geometry, sparse lime accents, three interactive course cards, an isolated live playground and a contour footer.

**Mandatory artwork style (user): LiDAR programming aesthetic.** Every newly designed shape, image, illustration, 3D model, course graphic, achievement artwork or decorative visual across RienCode must follow the primary LiDAR skill. Tell any image or design agent to use the exact phrase "LiDAR programming aesthetic" and include its point-cloud, wireframe, contour, color and depth requirements in the brief. Preserve recognizable brand marks and their real colors, functional icons, user-supplied photos and existing UI accessibility. Do not fall back to unrelated abstract shapes or generic flat artwork.

Use [.agents/skills/riencode-learning/SKILL.md](.agents/skills/riencode-learning/SKILL.md) for the learning journey. Keep course outlines and theory public. The homepage example is local and unsaved. Require server authentication for graded practice, keep the selected destination through sign-in and preserve personal progress. Follow [.agents/skills/security-holes/SKILL.md](.agents/skills/security-holes/SKILL.md) for security.

Use this checklist alongside the primary skills before RienCode work.
Full memory: `AGENTS.md` in this project root. This file is the short enforced checklist.
If a generic design habit conflicts with these rules, these rules win.

## Product

- RienCode: learn HTML, CSS, JavaScript step by step, practice live on one screen, track progress, earn rewards.
- One screen: Lesson | Code | Preview. No switching to practice.
- Domain https://www.riencode.eu.cc — Repo `shiliaiwei/riencode` — English + Khmer, simple English.
- HTML first, then CSS, then JavaScript. PC first, responsive phone.

## Must

- Primary logo PNG (`public/logo-primary.png`, 2026-12-22, supersedes old wordmark): blue-to-cyan ribbon/code mark, tight transparent crop, RienCode text beside it in sidebar/login.
- Brand 3 only (`#111827`, `#0B6DE0`, `#E11D48`) + white/gray. Solid colors only.
- Real HTML5/CSS3/JavaScript logos in real colors (only color exception).
- English Funnel Display headings + Familjen Grotesk body, no Inter. Khmer Google Sans only, every Khmer string `lang="km"`. JetBrains Mono code editor/snippets only, never UI.
- Airbnb-inspired clean white layout: sticky white nav, category row, rounded hero, listing-style course cards.
- Language switch: Primer Octicons GlobeIcon 24 language icon + `EN · ខ្មែរ`.
- Icons minimal: Primer Octicons `@primer/octicons-react` 16/24 for category, star, language only.
- One main CTA only: hero **Start Lesson 1**. Course card whole-card link, plain "View course" text.
- Monaco VS Code dark, line numbers, autocomplete, snippets, pretty print, sandbox iframe preview.
- Lesson actions: Check answer, Hint, Reset, Next lesson, Auto save.
- Screenshot PC first (plus phone), show user, wait approval before push.
- Verify typecheck + build + home 200 + `/learn` 200 public before reporting done.
- Push only on user command: one batch, name repo `shiliaiwei/riencode`, watch CI + CodeQL + Dependabot/Secret Scanning to green, verify Vercel READY + live 200.

- UI inspiration skill: `.agents/skills/ui-libraries-unslop/SKILL.md` (10 libraries + Scrolltide bookmark, inspiration only, 1 foundation per screen, license check, never paid assets or paid prompts).
- Animation skill: `.agents/skills/animation-toolkit/SKILL.md` (10 tools: Lottie, Motion, Manim, Remotion Skills, Anime.js, Konva, Motion Canvas, Two.js, TweenJS, AffectUI; Motion first UI, 200ms, reduced motion, brand 3, license check).

## Never

- No README in project root or repo root. Never re-add `README.md`.
- No old logo files/usages. Never distort, crop, recolor, or add ring, border, shadow, or frame to the primary logo.
- No extra accent color, no coral, no gradient, glow, or glass.
- No Google Sans for English, no JetBrains Mono for UI/Khmer.
- No icons everywhere, no decorative icons, no emoji icons, no Lucide, no Font Awesome, no hearts on cards.
- No label pills/badges ("Free to start", "No login needed" pill, XP pill, course badges). Plain text only.
- No CTA everywhere: no header "Start learning", no final CTA section, no repeated CTA buttons.
- No header search pill. No stats strip. No hero "View course" link. No "Check answer" button in hero preview.
- No eyebrow label over hero headline. No fake names, ratings, counts, or long marketing text.
- No push, deploy, account creation, or file cleanup without explicit user command.
- No secret in chat, code, docs, memory, or git. User pastes OAuth secrets in Vercel only.
- No direct Vercel deploy. GitHub push only; Vercel auto-deploys.
- No claim login works before live Google/GitHub callback test.

## Curriculum

- HTML: 7 groups, about 60 lessons (Basic, Text, Links/Images, Tables/Lists, Forms, Media, Advanced). Focus HTML first.
- CSS: 8 groups, about 80 lessons (Basic, Text, Box, Layout, Flex, Grid, Responsive, Animation).
- JavaScript: 9 groups, about 120 lessons (Basic, Data, Function, Object, Array, DOM, Event, Async, Advanced).

## Stack and Auth

- Next.js + TypeScript, Vercel, Neon Postgres via Vercel integration (automatic `DATABASE_URL`), Drizzle.
- Auth.js: Google + GitHub. Callbacks `https://www.riencode.eu.cc/api/auth/callback/github` and `https://www.riencode.eu.cc/api/auth/callback/google`.
- Env names only: `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, `AUTH_SECRET`, `DATABASE_URL`.
- Tables: `users`, `lessons`, `progress`, `daily_practice`, `badges`, `user_badges`.
- Profile name/photo/level/XP/streak; progress lesson/score/saved code/last practice; daily practice, badges, leaderboard, certificate later.

## Report Style

- Short. What changed, impact, live link https://www.riencode.eu.cc.
- End with short Q&A: what next, one clear choice.
- Geist Mono Highlight (https://geist-mono-highlight.vercel.app) code only: experimental language-agnostic color font, 6 themes, no JS highlighting, approximate. Local `public/fonts/GeistMonoHighlight.woff2`, `font-kerning:none`, `"THME" 1`, `font-palette:dark` on dark code / `light` on light. JetBrains Mono fallback/logo only, never UI. Monaco editor keeps VS Code dark theme (Geist not forced into Monaco, token colors would conflict).
