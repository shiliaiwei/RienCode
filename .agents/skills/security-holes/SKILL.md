---
name: security-holes
description: Audit RienCode against the 18 security holes in vibe-coded apps before every push. Fix, never demo text.
---

# 18 Security Holes in Vibe-Coded Apps

Check every item. Mark pass, fixed, or not applicable with a reason. Never claim pass without reading the code.

1. SQL injection: parameterized queries only (Drizzle), never string-built SQL, never sql.raw with user input.
2. Cross-site scripting: React escaping only, no dangerouslySetInnerHTML with user data, user code preview only in iframe sandbox="allow-scripts" without allow-same-origin.
3. Cross-site request forgery: Auth.js CSRF for auth; every mutating API route checks same Origin/Referer as Host (lib/security.ts assertSameOrigin).
4. Server-side request forgery: no server fetch of user-supplied URLs. If added, allowlist host, block private IPs, no redirects to private.
5. Misconfigured CORS: no Access-Control-Allow-Origin wildcard. Same-origin APIs only unless a named origin is approved.
6. Remote code execution: no eval, no Function, no shell with user input, no dynamic import of user paths.
7. Prompt injection: no AI endpoint with tools. If added, treat user text as data, least privilege tools, human confirm for writes.
8. Session hijacking: Auth.js httpOnly SameSite cookies, database sessions, AUTH_SECRET only in Vercel env, never in code or chat.
9. Exposed API keys: no NEXT_PUBLIC_ secrets, no secret values in repo, .env.example names only, Secret Scanning on.
10. Unauthenticated endpoints: every API route calls auth() first and returns 401 signed out. Public pages are fine, public writes are not.
11. Mass assignment: whitelist fields one by one (settings route), never spread request body into a DB update. XP, level, streak, role are server-set only.
12. Unverified webhooks: no webhooks. If added, verify signature with timing-safe compare before any write.
13. Public storage buckets: no storage buckets. If added, private by default, signed URLs, per-user prefix.
14. No input validation: type, length, pattern, and range check every field server-side. Client values like XP are never trusted.
15. No file upload validation: no uploads. If added, check type by content, size cap, random name, never execute.
16. Excessive AI permissions: agents get least privilege, no push or delete without user command, secrets never pasted in chat.
17. Privilege escalation: user id always from session, never from body. Every query scoped by session user id.
18. Authentication bypass: callbackUrl internal paths only, redirect callback validates, forged cookie still fails server auth() check.

## RienCode rules
- Preview iframe: sandbox="allow-scripts" only, never add allow-same-origin.
- Progress XP is server-fixed per lesson, lessonId pattern-checked.
- Settings patch is a fixed whitelist; xp/level/streak/email/id can never be patched.
- Security headers in next.config.mjs: frame-ancestors none, object-src none, base-uri self, nosniff, referrer policy, permissions policy, HSTS.
- Run before push: typecheck, build, secret grep, unauth API test returns 401, cross-origin POST test returns 403.
