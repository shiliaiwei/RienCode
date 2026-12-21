# RienCode Plan

- Name: RienCode
- Domain: https://riencode.eu.cc
- Type: Code learning platform, practice environment
- Language: English + Khmer
- Theme: VS Code dark
- View: PC first, responsive phone

## Stack

- Framework: Next.js + TypeScript
- Hosting: Vercel
- Database: Neon Postgres on Vercel
- ORM: Drizzle
- Editor: Monaco Editor, VS Code color, line numbers, pretty print, autocomplete, snippets
- Preview: Sandbox iframe, live preview, no screen switch
- Login: Google + GitHub, Auth.js

## One Screen Learning

- Left: Lesson, definition, step
- Center: Code editor
- Right: Live preview
- Actions: Check answer, Hint, Reset, Next lesson, Auto save

## Lessons, Standard Order

- HTML: 7 groups, about 60 lessons: Basic, Text, Links/Images, Tables/Lists, Forms, Media, Advanced
- CSS: 8 groups, about 80 lessons: Basic, Text, Box, Layout, Flex, Grid, Responsive, Animation
- JavaScript: 9 groups, about 120 lessons: Basic, Data, Function, Object, Array, DOM, Event, Async, Advanced
- Start: HTML only first

## Student Record

- Tables: users, lessons, progress, daily_practice, badges, user_badges
- Profile: Name, photo, level, XP, streak
- Progress: Lesson done, score, code saved, last practice
- Daily: Practice today, streak count, reward claim

## Reward

- XP per lesson, level up
- Badge icon per group finish
- Profile label, leaderboard, certificate later

## User Need / SEO

- Search lesson, bookmark, dark mode
- SEO lesson pages, sitemap, fast page
- Khmer explanation, simple English

## DNS

- Nameservers set to Vercel: ns1.vercel-dns.com, ns2.vercel-dns.com
- Delegation shows, Vercel zone not created yet
- Next: Add riencode.eu.cc in Vercel project/team Domains

## Build Order

1. Add domain in Vercel, zone live
2. Create Next.js project local, screenshot confirm
3. Monaco one-screen HTML lesson 1
4. Google + GitHub login
5. Neon progress + daily + badge
6. HTML 60 lessons, then CSS, then JavaScript
