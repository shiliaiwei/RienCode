# RienCode Rules Skill

Read this file before any RienCode work. All rules live here, not only in chat.

## Hard Rules
- Local only. Commit local only. Never push without user command.
- Repo: public https://github.com/shiliaiwei/riencode (plan stored there; app code local until commanded)
- Domain: https://riencode.eu.cc and https://www.riencode.eu.cc
- Description: RienCode is a code learning platform to learn HTML, CSS and JavaScript step by step, practice live on one screen, track progress and earn rewards.
- Never create any account without explicit command.
- Screenshot local first, confirm before any push/deploy.

## Product
- Name: RienCode (unique, no exact learning platform found 2026-12-22)
- Learn HTML first, then CSS, then JavaScript.
- English + Khmer. Simple English.
- PC first, responsive phone.
- VS Code dark theme colors. Dark mode.
- One screen, no switching: Lesson left, Code center, Preview right.
- Monaco Editor: VS Code color, line numbers, pretty print (format), autocomplete, snippets/shortcuts (type shortcut, dropdown select).
- Live preview in sandbox iframe.
- Actions: Check answer, Hint, Reset, Next lesson, Auto save.
- Search lesson, bookmark.

## Lessons (standard order, W3Schools-style grouping)
- HTML: 7 groups, about 60 lessons: Basic, Text, Links/Images, Tables/Lists, Forms, Media, Advanced
- CSS: 8 groups, about 80 lessons: Basic, Text, Box, Layout, Flex, Grid, Responsive, Animation
- JavaScript: 9 groups, about 120 lessons: Basic, Data, Function, Object, Array, DOM, Event, Async, Advanced

## Stack
- Next.js + TypeScript, Vercel hosting
- Neon Postgres on Vercel, Drizzle ORM
- Auth.js login: Google + GitHub (simple login)
- Tables: users, lessons, progress, daily_practice, badges, user_badges
- Profile: name, photo, level, XP, streak, badge icon, profile label
- Progress: lesson done, score, code saved, last practice, daily practice, streak, reward claim
- Reward: XP per lesson, level up, badge per group finish, leaderboard, certificate later
- SEO: lesson pages, sitemap, fast pages

## Auth Config Needed (user provides via secure flow, never in chat)
### GitHub login
- Create GitHub OAuth App (user account settings, Developer settings)
- Homepage URL: https://www.riencode.eu.cc
- Callback: https://www.riencode.eu.cc/api/auth/callback/github
- Local callback: http://localhost:3000/api/auth/callback/github (second app or add)
- Need: Client ID + Client Secret -> env AUTH_GITHUB_ID, AUTH_GITHUB_SECRET
### Google login
- Google Cloud Console project, OAuth consent screen, Web client
- Authorized origin: https://www.riencode.eu.cc and http://localhost:3000
- Redirect: https://www.riencode.eu.cc/api/auth/callback/google and http://localhost:3000/api/auth/callback/google
- Need: Client ID + Client Secret -> env AUTH_GOOGLE_ID, AUTH_GOOGLE_SECRET
### Common
- AUTH_SECRET (generated, stored in Vercel env / .env.local, never committed)
- DATABASE_URL from Neon (Vercel integration), never committed
