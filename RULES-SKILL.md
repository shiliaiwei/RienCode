# RienCode Rules Skill (AI Unslop)

## Primary design and learning rules

Use [RienCode Design](.agents/skills/rc/SKILL.md) for every visual change. Call it with `$rc`. These rules take priority over conflicting project history, reference images and older visual guides.

- Design and verify **mobile first**. Check touch and labels at 320–390 px before tablet and desktop.
- Every button starts with a visible text label alone, including leaderboard tabs and filters. Add an icon only on explicit request for that specific control. No automatic command glyphs, arrows or icon-only buttons. Preserve previously requested Google and GitHub provider marks.
- Use retro CRT terminals, PCB traces and technical diagrams, LiDAR wireframes and point clouds. Keep solid #006FE8 blue and #00D5C8 cyan on dark backgrounds. Vary hardware and programming subjects across placements. Shuffle interchangeable artwork without changing course order or controls. See [LiDAR](.agents/skills/lidar-wireframe/SKILL.md) for 3D geometry.
- The homepage hero contains a random three-word heading and one computer illustration below it. No additional copy or controls. Keep Daily LiDAR in the footer.
- Use the shared course collection on the homepage and in the catalog. Give each course one link with its black-and-white ASCII emblem, name, short description, lesson count, progress when available and a visible Free price. Preserve the RienCode mark and provider artwork.

Follow [RienCode Learning](.agents/skills/riencode-learning/SKILL.md) for public study and authenticated practice and [Security](.agents/skills/security-holes/SKILL.md) for security. Preserve lesson links, return destinations and personal progress. Test locally. Push or deploy only on explicit user instruction.

Use this checklist alongside the primary skills before RienCode work.
Full memory: `AGENTS.md` in this project root. This file is the short enforced checklist.
If a generic design habit conflicts with these rules, these rules win.

## Product

- RienCode: learn HTML, CSS, JavaScript step by step, practice live on one screen, track progress, earn rewards.
- One screen: Lesson | Code | Preview. No switching to practice.
- Domain https://www.riencode.eu.cc — Repo `shiliaiwei/riencode` — English + Khmer, simple English.
- HTML first, then CSS, then JavaScript. Phone first, then tablet and desktop.

## Must

- Primary logo PNG (`public/logo-primary.png`, 2026-12-22, supersedes old wordmark): blue-to-cyan ribbon/code mark, tight transparent crop, RienCode text beside it in sidebar/login.
- Use the color roles in the project design skill. Use solid fills for every command and panel.
- Use the black-and-white course artwork in public/logos/ascii. Reserve #00D5C8 for the four corner brackets around each mark. Preserve original provider logos.
- Keep Funnel Display headings, readable body copy, system monospace commands and the current editor font. Mark Khmer copy with `lang="km"` and keep its dedicated font.
- Use varied computer and programming artwork, a compact sticky header and a responsive nine-course grid.
- Label language choices with text such as `EN · ខ្មែរ`. Keep controls text-only by default.
- Keep the hero free of actions. Use one link for each course card.
- Monaco VS Code dark, line numbers, autocomplete, snippets, pretty print, sandbox iframe preview.
- Lesson actions: Check answer, Hint, Reset, Next lesson, Auto save.
- Capture phone first, then desktop, show user, wait approval before push.
- Verify typecheck + build + home 200 + `/learn` 200 public before reporting done.
- Push only on user command: one batch, name repo `shiliaiwei/riencode`, watch CI + CodeQL + Dependabot/Secret Scanning to green, verify Vercel READY + live 200.

- UI inspiration skill: `.agents/skills/ui-libraries-unslop/SKILL.md` (10 libraries + Scrolltide bookmark, inspiration only, 1 foundation per screen, license check, never paid assets or paid prompts).
- Keep the terminal motion rules in the project design skill. For other animation techniques consult `.agents/skills/animation-toolkit/SKILL.md`.

## Never

- No README in project root or repo root. Never re-add `README.md`.
- No old logo files/usages. Never distort, crop, recolor, or add ring, border, shadow, or frame to the primary logo.
- No extra accent color, no coral, no gradient, glow, or glass.
- No Google Sans for English, no JetBrains Mono for UI/Khmer.
- No icons everywhere, no decorative icons, no emoji icons, no Lucide, no Font Awesome, no hearts on cards.
- No label pills/badges ("Free to start", "No login needed" pill, XP pill, course badges). Plain text only.
- No CTA everywhere: no header "Start learning", no final CTA section, no repeated CTA buttons.
- No header search pill. No stats strip. No hero "View course" link. No "Check answer" button in hero preview.
- Keep the three-word heading clear. Avoid invented ratings, counts or long marketing text.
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
