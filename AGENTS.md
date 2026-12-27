## Primary design and learning rules

Use [RienCode Design](.agents/skills/rc/SKILL.md) for every visual change. Call it with `$rc`. These rules take priority over conflicting project history, reference images and older visual guides.

- Design and verify **mobile first**. Check touch and labels at 320–390 px before tablet and desktop.
- Every button starts with a visible text label alone, including leaderboard tabs and filters. Add an icon only on explicit request for that specific control. No automatic command glyphs, arrows or icon-only buttons. Preserve previously requested Google and GitHub provider marks.
- Use retro CRT terminals, PCB traces and technical diagrams, LiDAR wireframes and point clouds. Keep solid #006FE8 blue and #00D5C8 cyan on dark backgrounds. Vary hardware and programming subjects across placements. Shuffle interchangeable artwork without changing course order or controls. See [LiDAR](.agents/skills/lidar-wireframe/SKILL.md) for 3D geometry.
- The homepage hero contains a random three-word heading and one computer illustration below it. No additional copy or controls. Keep Daily LiDAR in the footer.
- Use the shared course collection on the homepage and in the catalog. Give each course one link with its black-and-white ASCII emblem, name, short description, lesson count, progress when available and a visible Free price. Preserve the RienCode mark and provider artwork.

Follow [RienCode Learning](.agents/skills/riencode-learning/SKILL.md) for public study and authenticated practice and [Security](.agents/skills/security-holes/SKILL.md) for security. Preserve lesson links, return destinations and personal progress. Test locally. Push or deploy only on explicit user instruction.

## Project history

## 2026-12-25 League city replaces Top city (user, supersedes Top city tab / no League)
- Leaderboard only four tabs: RienCode, **League city**, Top KH, Top global. Top city removed, moved into League city. Join league by province (Settings league alias + province); League city All Cambodia shows province totals, choosing a province shows that province league members by alias. Old `?view=region` links land on League city. Tab icons bigger **36px**, tab title **20px**, board title **30px**. Push, then Google PageSpeed check.

## 2026-12-25 leaderboard color buttons + cache skeleton 10/page (user, supersedes black buttons / small icon / 15 per page / 4 filters)
- Leaderboard top tabs (RienCode, Top city, Top KH, Top global) and sort filter buttons: dark-color background `#111a26` with `#26344a` ring, clearly different from the black page; active stays white background black text Kumo double ring. Icons bigger **28px** on every tab; Top KH and Top global carry the GitHub logo icon.
- GitHub sort filters, one row: Followers, Contributions, Stars, Repos, Following, Forks, Gists. Followers/repos rank full GitHub search; the rest sort each page, disclosed in How rankings work.
- Every rank view shows **10 users per page**. GitHub board: last board saved in localStorage per view/sort/page and shown instantly on return, then revalidated fresh on every visit (`/api/leaderboard`, no-store; GitHub server cache 5 minutes). No saved copy: 10 skeleton rows with rank numbers shown at once, same stable row height as data, no layout jump. `app/leaderboard/loading.tsx` same skeleton for page loads.

## 2026-12-25 leaderboard active white (user, supersedes black active tab)
- Leaderboard active top tab (and active sort/page): white background, black text/icon, Kumo double ring (logo-blue inner, cyan outer, 3px gap). Inactive top tabs: small clear 16px muted icon, quieter text, full white on hover.

## 2026-12-25 leaderboard Kumo black + 15/page, courses Kumo, no underline (user, supersedes gradient cards / 30 pagination / LiDAR courses page)
- Leaderboard cards black only, no gradient, no multicolor background, no LiDAR backdrop. Active tab/filter/page black with Kumo double ring (logo-blue inner, cyan glass outer, 3px gap). Every rank view (RienCode, Top city, Top KH, Top global) shows **15 users per page**, Previous/Page/Next, no rank-range bands.
- `/courses` page only: Cloudflare Kumo style, black double-ring cards/controls, hero title **Courses** (never "The Frontend Path"), no LiDAR art. Homepage course section unchanged, never change it for this.
- No underline on any link/URL anywhere, hover included.
- Settings Profile + Photo: **Use default Google/GitHub photo** button restores the sign-in provider photo (server resolves `image:"provider"`), disabled as Default when already current. Local screenshot PC first, push on command.

## 2026-12-25 leaderboard tabs + GitHub filters (user, supersedes Top Dev simple / Top rank / podium / league)
- Leaderboard tabs only: RienCode, Top city (city/province dropdown kept), Top KH (text only, no icon), Top global (text only, renamed from Top rank). No League tab, no Top 3 podium: RienCode rank list starts at #1 like GitHub.
- Top KH and Top global: one-row small sort filter buttons Followers / Contributions / Stars / Repos (`?view=github&sort=stars`, `?view=global&sort=repos`), pagination 30 keeps sort. Followers/repos rank full GitHub search; stars (owned public repos) and contributions (last year) sort each page of 30, disclosed in How rankings work.
- GitHub avatars fast: direct avatars.githubusercontent.com CDN img at s=80, preconnect, eager first 10, lazy rest, no Next image optimizer queue. Local screenshot PC first, push on command.

## 2026-12-25 GitHub rank pagination (user)
- Both GitHub ranks paginate: Top Dev Cambodia and Top rank global, **30 users per page**, Previous / Page / Next, more users with no app page cap (`?view=github&page=2`, `?view=global&page=2`). Ranks continue across pages (31, 61, ...). App rank stays default. GitHub Search API itself only serves its first 1000 matches, so Next stops at the last page GitHub can return. Local screenshot PC first, push on command.

## 2026-12-25 Top rank global GitHub tab (user)
- Leaderboard tab **Top rank**: global GitHub developers from public GitHub API, ranked by followers, full GitHub logo, no filter. App rank stays default.

## 2026-12-25 menu below computer hero (user, supersedes above-hero position)
- Homepage main menu one centered line below the computer hero: Courses, Rank, Profile avatar (Sign in guest). No top menu.

## 2026-12-25 app rank default (user)
- Leaderboard default show is our RienCode app rank (`/leaderboard`, Top learners from real DB). Top Dev GitHub is a separate tab only, never the default. Local screenshot PC first, push on command.

## 2026-12-25 Top Dev simple one (user, supersedes many filters)
- Leaderboard Top Dev: keep simple one list only, full GitHub logo, no filter controls. Cambodia developers from public GitHub API, ranked by followers, cached 6 hours. Local screenshot PC first, push on command.

## 2026-12-25 centered menu + GitHub Top Dev (user)
- Homepage main menu one centered line below headline, above computer hero: Courses, Rank, Profile avatar (Sign in guest). No top menu.
- Leaderboard Top Dev tab: public GitHub API, ranked by followers, Cambodia region filter (All Cambodia/province/capital from GitHub location), cached server data. Preview black LiDAR horizon background style only, interactive pointer parallax, entire leaderboard. Local screenshot PC + PageSpeed first, push on command.

## 2026-12-25 homepage course Strata background (user)
- Homepage display-course section background only uses the user Strata style: black sky, luminous teal/lime LiDAR valley (`public/strata-course-valley.webp`, mobile variant). Cards, layout and content unchanged. Local screenshot PC first, no push unless commanded.

## 2026-12-23 email password login (user)
- Email login uses a RienCode password set in Settings after a fresh verified Google/GitHub sign-in (15-128 chars), never the provider password. Login page says so and the 401 message sends first-time users to provider sign-in then Settings. Login limits count failures only and clear on success. A stored credential is the proof at login; do not re-require emailVerified there. Provider sign-in refreshes emailVerified by user id (stored email casing must not block it).

## 2026-12-23 homepage hero caption (user)
- Never show "Drag to rotate" or "Tap to scan" words on the homepage. Hero scene stays interactive with no caption text.
- No Playground section or Playground nav link on the homepage (removed 2026-12-23).
- `/courses` and `/courses/[course]` use primary LiDAR survey design on Kumo shell/controls (`app/courses.css`): black contour background, terrain hero, double-ring panels, logo-blue active states.

## 2026-12-23 ICT lexicon labels (user)
- Labels use ICT computer programming tech stack lexicon terms only, single term per label, no duplicate words across labels on a screen (Score/Rewards/Peak/Streak, XP/Unlocks/Users). Settings guest redirects to sign in. Auth `trustHost: true` in code always (2026-12-23 fix): gating it on AUTH_TRUST_HOST broke production because that env is not set in Vercel, every /api/auth/* route returned server configuration error. Never re-gate trustHost on an env var.

## 2026-12-23 leaderboard game style (user)
- Original inspired style only: Top 3 podium, colorful game track cards with icon hover, power radar, unlocked reward vault animation. Real DB/public profiles only, no demo names/numbers, no shadow. Local commit after work, no push unless commanded.

## 2026-12-23 badge/achievement system (user)
- Original vector badges only, inspired by user images, never copy artwork/text. Personal Records, Awards progress earned/locked, member V1-V6 metal ladder Beginner/Explorer/Pro/Elite/Expert/Master. Profile Badges tab + leaderboard member tier/catalog. Real metrics only, no demo data, no shadow.

## 2026-12-22 branded dropdown/settings dialog (user)
- Leaderboard city/province branded dropdown grouped by country for future countries, default All Cambodia, no extra Select button, select auto-applies.
- Level label follows full name everywhere user name shows.
- Settings dialog landscape wide, dark backdrop focus, no shadow.

## 2026-12-22 level label/username/edit profile (user)
- Level label: moving ring animation in logo blue/cyan, no tier icon, no shadow.
- Username: auto short random default claimed unique for signed-in user with no username; user can edit, taken username rejected.
- Edit profile button opens working profile edit form and saves to account.

## 2026-12-22 leaderboard province dropdown (user)
- Leaderboard city/province filter is one dropdown select only, default All Cambodia. Never list all provinces as chips/buttons.

## 2026-12-22 privacy (user)
- Respect public/private choice, never override. Public leaderboard shows isPublic=true real users only. Private user never shown publicly.

## 2026-12-22 real data only (user, supersedes guest/demo UI)
- Never demo/test/guest user, demo data, invented numbers/text in production. Real signed-in user and real DB data only. No Learner/Guest fallback, no default city.
- Leaderboard `/leaderboard` public, real DB realtime, filter city/province. Dashboard/profile real signed-in only.

## 2026-12-22 Cambodia flag + sidebar bigger (user)
- Real Cambodia flag icon `public/flags/cambodia.svg` beside Cambodia league/region. Sidebar Dashboard/Courses/Leaderboard icon 36px, title 21px, gap/padding bigger, row 64px.

## 2026-12-22 reward/claim text (user)
- Reward, claim, city, school and leaderboard tab text: white bold only, never green. Keep screen neat.

## 2026-12-22 sidebar collapse/top icons (user)
- Sidebar brand bigger: logo 56px, RienCode title 27px; nav icon 32px, text 19px, row 58px.
- Sidebar collapse/expand icon rail via top trigger, state saved in localStorage; collapsed hides title/nav/footer text.
- Top right avatar + settings icon only, no border/ring/shadow; signed-in photo plain circle, guest user icon.

## 2026-12-22 logo-color active + level badge (user, supersedes green/mango/black-grey active)
- Active menu/button/chip/tab colors align with primary logo only: blue #006FE8, hover #0080F0, cyan #00D5C8 border/icon, white text. Never green or mango for active states.
- Level badge beside full name: italic tier name, same 17px font size as full name, animated single-border light loop + icon pulse, no shadow, reduced-motion off.

## 2026-12-22 profile left/stats active fix (user, supersedes centered identity + green/mango stats)
- Profile full name, username, location always left aligned, top to bottom: full name, username center row between, location.
- Level label beside full name smaller, matched to name; no shadow.
- Course stats This week/Total active button black/grey only, no mango, no green.

## 2026-12-22 level/sidebar/active fix (user)
- Level label beside full name: single metal border only, no double ring, no inner fire ring on label (avatar fire ring kept). Tier color filled inside icon circle.
- Profile identity grouped center: full name + level, username centered between name and location, location centered.
- Sidebar logo bigger (44px) with padding, title 22px bold, nav icon 28px, text 17px, row 52px.
- Active button Apple green #34C759, mango #FFB340 border, bold (sidebar active + active chip).

## 2026-12-22 level label fix (user, supersedes level name pin)
- No shadow at all on level label, avatar ring, profile hero. No LV text, no pin icon. Tier name only (crown/metal icon + name).
- Tier label shown one place only: after full name in profile hero. Rank stack ladder (Beginner, Explorer, Pro, Elite, Expert, Master) kept in rank card. No label in sidebar, topbar, stats, leaderboard.
- Metal premium colors: Beginner Bronze #CD7F32, Explorer Silver #C0C0C0, Pro Rose Gold #E0A899, Elite Gold #E8B84B, Expert Platinum #E5E4E2, Master Crown Gold #FFD700.
- Slow fire loop animation inside label border and avatar ring border (7s linear, reduced-motion off).

## 2026-12-22 profile/card fix (user)
- Avatar/profile ring flat double border in tier color, no sky/glow shadow. Username always under full name, never inline.
- Course stats filter simple: two full buttons This week / Total only, less CTA.
- Course color psychology: HTML orange #FF7A45 energy, CSS blue #3EA6FF trust, JavaScript gold #FFC800 optimism; labels, bars, card borders use course color.
- Start button Apple blue #0071E3, mango #FFB340 border/icon, rich active state.
- Lesson/module cards copy homepage premium card: panel #0c161f, rim border, radius 18, hover course-color border + corner brackets grow, logo lift.

## 2026-12-22 level name pin (user)
- Avatar ring kept. Premium level name label pin beside avatar/profile/leaderboard: LV number + highlighted tier name, pin icon, premium double border + tier-color glow, hover lift.
- 6 levels: Beginner gray #AAAAAA (LV1), Explorer blue #3EA6FF (LV2), Pro orange #FF9600 (LV3), Elite green #58CC02 (LV5), Expert purple #D09AFF (LV7), Master gold #FFC800 (LV10). Single source lib/league.ts levelTiers/levelTier, component components/LevelPin.tsx.

## 2026-12-22 sidebar/avatar/stats (user, supersedes Sign-in sidebar)
- Sidebar: no Sign in button ever (dashboard is signed-in). Only Dashboard/Courses/Leaderboard, YouTube size text 16px, icon 24px, row 48px.
- Top right avatar + settings gear: quick hover tooltip Profile/Settings. Avatar border ring by level standard (Beginner gray, Explorer blue, Builder orange, Advanced green, Expert purple, Master gold), animated rotating ring, hover zoom, fire badge when streak active. Same ring profile hero.
- Profile Course stats filter: This week/Total XP, All/HTML/CSS/JavaScript, rank, region, per course complete vs remain + certificate progress bar.

# RienCode — Agent Memory (AI Unslop)
## 2026-12-22 dashboard focus (user, supersedes sidebar/settings)
- Sidebar simple only: Dashboard, Courses, Leaderboard, Sign in when guest. No Learn code label, daily/quiz/projects/resources/settings/profile/my-learning/course-list menus.
- Profile avatar top right. Settings is dialog popup from top right; email only in settings, editable with provider verification policy; username/profile/notification/2FA protect account there. Profile page never shows email.
- Active tabs/chips YouTube style white #F1F1F1 on black text, never blue. Dashboard requires sign in, redirect callback.
- Gamify colors: streak fire Duolingo orange #FF9600 fill, XP gold #FFC800, level green #58CC02, lessons Chess green #81B64C.

## 2026-12-22 evening redesign (user, supersedes lesson-public)
- YouTube dark color system (2026-12-22, supersedes #0B121F/#242F40 app colors): background #0F0F0F, search #121212 border #303030, surface/sidebar cards #212121, description/chips #272727, hover #3F3F3F, text #F1F1F1, secondary/description metadata #AAAAAA, link #3EA6FF. Icons YouTube size 24px sidebar/nav, 20px buttons. Kumo double ring kept.
- Read renamed **Hands-on** everywhere, green bold. Lesson entry unauthenticated redirects to sign in (Google/GitHub), callback preserved.
- Mission 1 of 2 bold, progress 0-100%, hint hover/focus, hint cannot copy. Complete: animation, auto-claim XP to profile, auto next lesson.
- Full HTML syntax shown, write inside body, CSS/JavaScript links. Profile hero stats. Leaderboard auto-join signed-in user. Sidebar hides Sign in when signed in, shows user. Settings optional 2FA toggle.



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

Airbnb-inspired layout, RienCode rules. Clean white, premium spacing, rounded panels, soft shadow. Copy the layout idea only — never Airbnb logo, text, or assets.

### Must

- Clean white background, sticky white nav, white-background logo left.
- Language switch: Primer Octicons GlobeIcon 24 language icon + `EN · ខ្មែរ`.
- Category row with real HTML5/CSS3/JS logos; other categories Primer Octicons 24.
- Course cards: solid brand color, code text, lessons, XP, star, plain "View course" text. Whole card is the link.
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
- Entire web background `#0B121F` in Kumo dark (2026-12-22): body/shell/sidebar canvas, homepage layout untouched.
- Entire surface color `#242F40` in Kumo dark (2026-12-22): cards/sidebar/topbar/dialog/controls; page background stays `#0B121F`.


- Security holes skill `.agents/skills/security-holes/SKILL.md` (2026-12-22): audit 18 holes before push; CSRF same-origin on mutating APIs, server-fixed XP, lessonId pattern, settings whitelist, preview iframe sandbox allow-scripts only, security headers, no secrets in repo.

- Homepage course cards ticket style (2026-12-25, user references): solid bright course color, grid paper, barcode left, side notches, bold uppercase name top, real logo center, black top tab with real lesson count, black Learn now band bottom, slight alternating tilt, middle column offset, hover straightens 200ms. Strata valley background kept. Local only, screenshot homepage-ticket-course-pc.png, push on command.
