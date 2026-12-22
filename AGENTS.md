# RienCode — Agent Memory (AI Unslop)

Read this file and `RULES-SKILL.md` before any RienCode work.
These rules are the project memory. Do not rely on chat memory alone.
When a rule here conflicts with a generic design habit, this file wins.

## 1. Product

- **Name:** RienCode.
- **What:** Learn HTML, CSS, and JavaScript step by step.
- **Core screen:** One screen only — Lesson | Code | Preview. No screen switching to practice.
- **Domain:** https://www.riencode.eu.cc (also https://riencode.eu.cc)
- **Repo:** `shiliaiwei/riencode` — https://github.com/shiliaiwei/riencode
- **Languages:** English + Khmer. Simple English.
- **Order:** HTML first, then CSS, then JavaScript.

### Access rule (must)

- **Do not force login (2026-12-22, supersedes login-required):** all pages public without login: `/dashboard`, `/learn`, `/profile`, `/settings`, `/courses`, `/daily`, `/quiz`, `/projects`, `/resources`, `/leaderboard`, `/login`. No middleware gate, no `requireAuth` redirect. Login optional, only to save progress, XP, streak, rewards.
- Homepage `/` blank, another agent working on it, do not design. `/login` public with Continue without login.
- **Never demo/guide text (2026-12-22):** never show demo text, guide labels, or explanatory line text to the user in UI. Titles, buttons, data labels only. Never emojis or symbols in UI; vector icons only (code signs in lesson content excepted).
- Login `/login` GitHub-login style (2026-12-22): centered logo icon only top center, centered card, heading Sign in to RienCode, Google/GitHub buttons, Continue without login, small footer links, background `#0B121F`, surface `#242F40`, no sidebar, no guide text.

### Repo rule (must / never)

- **No README** in the project root. **No README** in the repo root.
- Never re-add `README.md` to the project or repo.
- Project rules live in `AGENTS.md` + `RULES-SKILL.md`, not in a README.

## 2. Brand

### Logo (must)

- **Primary logo (2026-12-22, supersedes all old logos):** blue-to-cyan ribbon/code mark from user upload `workspace/user/files/1000040638_6_8hzd.png` (original kept outside project, never delete).
- Website file: `public/logo-primary.png` — tight-cropped, transparent PNG, no distortion. Favicon derived from it: `public/favicon.ico`, `app/icon.png`, `app/apple-icon.png`.
- The infinity-book mark is the logo **icon**; **RienCode** is the brand **name** — they are different. Always use icon + RienCode name text together in sidebar, login, and profile. Never replace the name with the icon alone, except favicon/avatar.
- Old logo files/usages removed from `public/` and `brand/`; `brand/` keeps only copies of the new primary logo + favicon. Do not re-add old wordmark/icon logos.
- Never crop, clip, distort, recolor, or add a ring, border, shadow, or frame to the primary logo.

### Colors (must / never)

- Brand **3 only**: `#111827` black, `#0B6DE0` blue, `#E11D48` red.
- **Red is rare (2026-12-22):** tiny use only — the logo i-dot and a tiny full stop. No red panels, roofs, buttons, marquee, or big red type on the homepage.
- Plus white and gray neutrals only.
- **Exception:** real HTML5 / CSS3 / JavaScript logos keep their real colors.
- Never add another accent color. No Airbnb coral. No gradient. Solid colors only.

## 3. Fonts (must / never)

- **English headings:** Funnel Display (Google Fonts, OFL) 600/700/800, no italic.
- **English UI/body:** Familjen Grotesk (400-700 + real italics).
- **Khmer only:** Google Sans, applied only via `lang="km"`.
- Every Khmer string must carry `lang="km"`.
- **Code only:** JetBrains Mono — code editor and code snippets only, never UI/English text.
- Never use Google Sans for English. Never use JetBrains Mono for UI or Khmer.

## 4. Design Unslop

### Homepage iteration rule (2026-12-22, must)

- **Every design fix = a brand-new homepage** until the user confirms one. Never reuse the previous site's style, layout, or composition. Each of the 20 inspiration sites gets its own fresh homepage.
- **One specific font on the homepage:** Funnel Display only, for all English including code signs. No second font on the homepage (no Familjen Grotesk, no Google Sans, no Geist there).
- **English only on the homepage for now.** No Khmer text on the homepage; focus English. (Lesson screen keeps English/Khmer.)
- **No CTA at all.** No lesson/course/tab choice. Explore, attraction, wow. Inspire learning the code signs < > { } ; =.

Airbnb-inspired layout, RienCode rules. Clean white, premium spacing, rounded panels, soft shadow. Copy the layout idea only — never Airbnb logo, text, or assets.

### Must

- Clean white background, sticky white nav, white-background logo left.
- Language switch: Primer Octicons GlobeIcon 24 language icon + `EN · ខ្មែរ`.
- Category row with real HTML5/CSS3/JS logos; other categories Primer Octicons 24.
- Course cards: solid brand color, code text, lessons, XP, star, plain "View course" text. Whole card is the link.
- Landing is attraction and exploration first: do not make the visitor choose a lesson, course or tab in the hero. No "Start Lesson" pressure. **No CTA at all** on landing (no Explore button, no Start Lesson). Wonder/attraction only; inspire learning code signs < > { } ; =. Courses are discovery lower down.
- Responsive: PC first, phone works, no overflow at 360 / 390 / 768 / 1280.
- Screenshot PC first (and phone) before any push. Wait for approval.

### Icons (must / never)

- Icon source: **Primer Octicons** — `@primer/octicons-react`, 16/24 only.
- Minimal only: search, category row, star, language switch. Nothing else.
- Octicons currentColor: ink, blue `#0B6DE0`, or red `#E11D48` by tone.
- **Never** use icons everywhere. No decorative icons in hero, stats, buttons, cards, or sections.
- No emoji icons. No Lucide. No Font Awesome.
- Real HTML5/CSS3/JavaScript logos replace icons for those three categories.

### Never (slop list — do not re-add)

- No gradient, glow, glass, or colored shadow blocks.
- No label pills or badges (no "Free to start", no "No login needed" pill, no XP pill, no course badge labels). Plain text only.
- No CTA everywhere. No header "Start learning" button. No final CTA section. No repeated CTA buttons.
- No search pill in the header.
- No stats strip (no 260+ / 3 / 2 / 1 strip).
- No "View course" link beside the hero CTA.
- No "Check answer" button inside the hero preview card.
- No hearts on course cards. No big decorative course icons.
- No eyebrow label above the hero headline.
- No invented names, fake ratings, fake counts, or fake student numbers.
- No long marketing paragraphs. Short, plain words.

## 5. Lesson Screen

- Monaco Editor, VS Code dark theme, bundled locally (no CDN).
- Line numbers, autocomplete, snippets/shortcut dropdown, pretty print.
- Live preview in a sandboxed iframe, same screen.
- Actions: Check answer, Hint, Reset, Next lesson, Auto save (localStorage until login save exists).
- English/Khmer toggle on the lesson.
- Public: `/learn` opens with no login.

### Curriculum (estimates, standard order)

- HTML: 7 groups, about 60 lessons — Basic, Text, Links/Images, Tables/Lists, Forms, Media, Advanced.
- CSS: 8 groups, about 80 lessons — Basic, Text, Box, Layout, Flex, Grid, Responsive, Animation.
- JavaScript: 9 groups, about 120 lessons — Basic, Data, Function, Object, Array, DOM, Event, Async, Advanced.
- Focus HTML only until HTML is done.

## 6. Stack and Auth

- Next.js + TypeScript. Vercel hosting. Vercel auto-deploys from GitHub main.
- Neon Postgres added through the Vercel Storage/extension integration so `DATABASE_URL` is automatic. Never copy it by hand.
- Drizzle ORM.
- Auth.js login: Google + GitHub.
- Tables: `users`, `lessons`, `progress`, `daily_practice`, `badges`, `user_badges`.
- Profile: name, photo, level, XP, streak. Progress: lesson done, score, saved code, last practice.
- Rewards: XP per lesson, level up, badge per group, leaderboard, certificate later.
- Daily practice + streak.

### Secrets (must / never)

- OAuth Client ID/Secret values are held by the user only.
- User pastes secrets himself in Vercel env vars. Never ask for a secret in chat.
- Never store a secret in code, docs, memory, or git. Env names only:
  `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, `AUTH_SECRET`, `DATABASE_URL`.
- Callbacks: `https://www.riencode.eu.cc/api/auth/callback/github` and `https://www.riencode.eu.cc/api/auth/callback/google`.
- Never claim login works until live Google and GitHub callbacks are tested.
- Never create any account without the user's explicit command.

## 7. Workflow (must / never)

- **Local only until commanded.** Never push without the user's command.
- Screenshot PC first, show it, wait for approval, then push only if commanded.
- On a commanded push: one batch, name the exact repo `shiliaiwei/riencode`, main branch.
- Verify before reporting done: typecheck pass, build pass, home 200, `/learn` 200 public.
- After a push: watch CI + CodeQL + Dependabot/Secret Scanning, skip none, fix until green.
- Verify Vercel deploy READY and https://www.riencode.eu.cc returns 200 with the new design.
- Report short: what changed, impact, live link. End with a short Q&A of what next.
- Never deploy directly to Vercel; push to GitHub only, Vercel auto-deploys.
- Never delete or clean untracked brand/logo/screenshot files without a fresh order.

## UI Libraries Inspiration

- Skill: `.agents/skills/ui-libraries-unslop/SKILL.md` — 10 UI libraries + Scrolltide bookmark (11 Scrolltide https://scrolltide.co/components) to kill AI slop. Inspiration only, pick 1 foundation per screen, restyle to brand 3 / Funnel+Familjen / Google Sans Khmer / Geist Mono Highlight code only. Check license before copying code, never copy paid assets or paid prompts.
- Skill: `.agents/skills/animation-toolkit/SKILL.md` — 10 animation tools from https://x.com/iskunzhenbai/status/2134803787168845854 (Isk): Lottie, Motion, Manim, Remotion Skills, Anime.js, Konva, Motion Canvas, Two.js, TweenJS, AffectUI. Static sites need motion with a job. Motion first for UI, Lottie illustration, Anime.js lightweight, Konva/Two.js canvas lesson, Remotion video, Manim/Motion Canvas explainer, TweenJS easing, AffectUI agent screens. Brand 3, Funnel+Familjen/Google Sans Khmer/Geist code, 200ms, reduced motion, no slop, license check.

- Skill: `.agents/skills/design-galleries/SKILL.md` — 6 galleries use now: header.design (header), cta.gallery (one standout CTA), fontshare.com (font library reference), footer.design (footer), jiro.build (section composition), 60fps.design (micro-interactions 200ms reduced-motion). Inspiration only, license check, never copy paid.
- Skill: `.agents/skills/type/SKILL.md` — /type by Tobi: feeling friendly exact energetic, Funnel Display headings + Familjen Grotesk body, no Inter/default fonts, body 17/1.5/65ch, scale 17/23/30/40/54 ratio 1.333, tracking by size, contrast 4.5:1, real italic, tabular nums, balance/pretty.
- Skill: `.agents/skills/primer/SKILL.md` — Primer concept https://primer.style, Octicons 16/24 minimal, tokens, bordered boxes, control 32/40, focus 2px, one primary, accessible names, brand3 retheme not GitHub copy.
- Applying 20 sites one by one: **Site 01 FWA https://thefwa.com** done local, not confirmed. **Site 02 Awwwards https://awwwards.com** done local, not confirmed (light editorial award gallery, off-white/black/blue, red i-dot only, Funnel Display only, English only, Site of the Day, score circles, offset nominee cards, horizontal sign strip, no CTA). **Site 03 Scroll Shaders https://scrollshaders.com** done local, not confirmed (full-screen fresh canvas shader waves/noise, sticky scroll scenes < > to { } to ; =, mix-blend huge type, real logos floating, calm white final, Funnel only, English only, red tiny dot, no CTA). **No reused images (2026-12-22):** never reuse isometric/project images on a new homepage; fresh canvas/shader art only. Sites 04-20 done as preserved variants `/variants/site04` to `/variants/site20`, screenshots `homepage-site04-pc.png` to `homepage-site20-pc.png`, user to pick. **Palace CONFIRMED PICK (2026-12-22):** user picked Palace as the homepage. Palace is now the real homepage `/` (`components/PalaceHome.tsx` + `app/palace-home.css`), hero exact from `/variants/palace` (dark navy/purple, giant glowing magenta crescent inner-shadow arc, glass sphere with `</>`, headline Step into your Code Palace), expanded below in the same palace world: three glass rooms HTML/CSS/JavaScript discovery with real logos, signs gallery, wonder footer. No CTA/buttons/lesson choice, English Funnel Display only, red none. **Logo brand never recolored:** primary logo file `public/logo-primary.png` in palace header/footer; no magenta i. Screenshot `homepage-palace-home-pc.png`. Local only, push only on command. Interactive (Anime.js `animejs` installed): timeline stagger signs/copy, sphere pulse, pointer sphere tilt+glow follow, arc reacts, signs repel, rooms hover tilt+spotlight, sign tiles tap/keyboard reveal meaning, scroll parallax + reveal stagger, focus-visible states, reduced-motion static. Footer footer.design style: huge official logo unchanged, columns Rooms/Signs/Wonder, hover-glow signs, bottom bar, no CTA. Variants `/variants/palace` and `/variants/site04`-`site20` stay preserved. Skill: `.agents/skills/motion-inspiration/SKILL.md` — 20 motion/landing inspiration sites (FWA, Awwwards, Scroll Shaders, CSS Winner, Design Nominees, SaaS Landing Page, Best Website Gallery, Muzli, Page Flows, Designspiration, Curated, Pttrns, Collect UI, CSS Design Awards, One Page Love, Dark Mode Design, Bento Grids, 404s Design, Navbar Gallery, Landingfolio). Browse, break down layout/motion, rebuild premium in brand. Inspiration only, license check, never copy assets/text/code/paid.
- Skill: `.agents/skills/walk-in/SKILL.md` — Walk-In scroll hero (MotionSites, MIT, adapted): street, door, HTML, CSS, JavaScript, project/reward, one CTA at end, minimap, reduced-motion static.

## 8. Quick Check Before Any Change

1. Course still public, no login wall?
2. Primary logo `public/logo-primary.png`, tight transparent crop, not distorted/cropped?
3. Only brand 3 colors (+ white/gray, real language logos)?
4. English Funnel Display headings + Familjen Grotesk body, no Inter, Khmer Google Sans `lang="km"` only, Geist Mono Highlight code only?
5. Icons minimal Primer Octicons 16/24 only, no emoji, no decorative icons?
6. No label pills, no extra CTA, no search pill, no stats strip?
7. No README added?
8. Screenshot shown, push only on command?
- Geist Mono Highlight (https://geist-mono-highlight.vercel.app) code only: experimental language-agnostic color font, 6 themes, no JS highlighting, approximate. Local `public/fonts/GeistMonoHighlight.woff2`, `font-kerning:none`, `"THME" 1`, `font-palette:dark` on dark code / `light` on light. JetBrains Mono fallback/logo only, never UI. Monaco editor keeps VS Code dark theme (Geist not forced into Monaco, token colors would conflict).

## 9. Kumo UI restructure (2026-12-22, supersedes Palace homepage)

- Entire main website (home `/`, `/learn`, `/login`, `/profile`) restructured into **Cloudflare Kumo UI** `@cloudflare/kumo` 2.19.1 + Tailwind 4, **all default everything**: default colors, radius, font (Inter), Sidebar + topbar shell (`components/KumoShell.tsx`), LayerCard, Button, Text, Badge. No custom theme, no Palace CSS on main pages.
- **Kumo Ring double border v2 on all UI** (skill `~/workspace/custom-skills/kumo-ring/SKILL.md`): shared classes `.kumo-double`, `.kumo-double-dialog`, `.kumo-double-popup`, `.kumo-double-control` in `app/globals.css` `@layer components` only; glass outer line 1px, 3px gap, inner Kumo line 1px, soft drop. Kumo-native components count as covered. Logo itself never gets a ring/border (brand rule wins for the logo image).
- Primary logo `public/logo-primary.png` (2026-12-22, supersedes old wordmark) in sidebar/login/profile with RienCode text beside it. Real HTML5/CSS3/JavaScript logos keep real colors.
- Courses public, no login wall. Monaco lesson one screen Lesson | Code | Preview kept. Google/GitHub login kept.
- Palace and site04-site20 variants preserved under `/variants/*` only.
- Local only, screenshot PC first, push only on command.
- Icons: **Cloudflare Kumo default Phosphor only** `@phosphor-icons/react`, default regular weight, default color (currentColor), standard size 16 controls/sidebar, 20 section/stats, no custom weight/size/color, everywhere sensible (sidebar, topbar, buttons, lesson actions, login, profile stats). Course cards/sidebar courses keep real HTML5/CSS3/JS logos, no icon replacing them.
- Dark mode default: Cloudflare Kumo default dark (`data-mode="dark"` on html, localStorage `riencode:mode`, Settings can switch light).
- Personal settings: `/settings` page + topbar gear Dialog (Kumo Dialog, double ring): profile name (saved to DB when signed in), language EN/Khmer, theme dark/light, daily goal, notifications, account provider, sign out.
- Planned features setup: `/courses` HTML 7 groups 60 lessons list + CSS/JS groups, search + bookmark (localStorage), `/daily` daily practice + streak/XP API, `/quiz`, `/projects`, `/leaderboard` real DB query top XP, profile progress/badges/daily. Kumo default Phosphor icons, double ring all cards.
- Login buttons real brand logos: Google multicolor `public/logos/google.svg`, GitHub MarkGithubIcon.
- Profile `/profile` layout copy style from user HackTheBox screenshot (layout only, no logo/green): header avatar/name/@username/location Edit + Make public, tabs About/Badges, left Summary, Level rank card XP progress, XP last year heatmap months stats, Certifications, Achievements; right Socials, Weekly Streak, Top Interests, Badges, Skills, Toolstack. Kumo dark default, double ring, default Phosphor icons. Editable fields saved DB user columns (username/location/summary/socials/interests/skills/toolstack/certifications/isPublic, migration 0001) + localStorage fallback.
- Profile second screenshot sections: Free XP coins, Level Beginner progress, Weekly Streak saver, Academy Progress rows HTML/CSS/JavaScript/General percent bars, Modules In Progress cards, Favourite Modules cards real logos heart/bookmark Start Module.
- Courses copy style: top tabs Modules/Paths/Certifications, Modules title All/Favourite, filters Categories/Difficulty/Tiers/Type/State/Status, module cards art real logos heart difficulty time XP Tier Free/Start; Paths Enroll Job Role Paths (Frontend Developer etc) + Skill Paths; Certifications cards. Kumo dark default double ring.
- Resources `/resources` copy style: search, filter chips All/Cheatsheets/Guides/Glossary/Quizzes/Projects/Videos/Tools, featured card, grid cheatsheet cards HTML/CSS/JS real logos heart Learn More. Kumo dark double ring, sidebar nav.
- Do NOT touch homepage `/` design (2026-12-22): user will hand homepage to another AI agent. Profile/courses/resources only.
- Entire web background `#0B121F` in Kumo dark (2026-12-22): body/shell/sidebar canvas, homepage layout untouched.
- Entire surface color `#242F40` in Kumo dark (2026-12-22): cards/sidebar/topbar/dialog/controls; page background stays `#0B121F`.
- Homepage `/` blank only background `#0B121F` (2026-12-22), another agent designs later. Former homepage dashboard content moved to `/dashboard`; sidebar Dashboard/Learn/Profile/Settings.

- No auth gate (2026-12-22): middleware.ts and lib/require-auth.ts removed; all pages public, login optional to save progress; login returns to callbackUrl (internal paths only, default /dashboard). Old logo favicon files/usages removed; only new primary logo favicon (`public/favicon.ico`, `app/icon.png`, `app/apple-icon.png`, brand copies).

- Security holes skill `.agents/skills/security-holes/SKILL.md` (2026-12-22): audit 18 holes before push; CSRF same-origin on mutating APIs, server-fixed XP, lessonId pattern, settings whitelist, preview iframe sandbox allow-scripts only, security headers, no secrets in repo.

- Homepage default valley (2026-12-22): user supplied RienCode-Preview HTML + valley image applied as original in `components/ValleyHome.tsx` + `app/valley-home.css` + `public/homepage-valley.png`; new primary logo icon + RienCode name; heading Learn to code with RienCode; no control buttons, no header menu; auto interactive parallax, pulses, glints, symbol cycle.
- Strata logo effect (2026-12-22): contour crest draw animation + float + glow behind new primary logo center hero, auto, no controls.
