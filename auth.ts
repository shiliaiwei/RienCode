import { signInPhoto } from "@/lib/provider-photo";
import { sessionCookie, maxAge } from "@/lib/auth-session";
import { and, eq } from "drizzle-orm";
import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";
import Google from "next-auth/providers/google";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { db, hasDatabase } from "@/lib/db";
import { accounts, sessions, users, verificationTokens } from "@/lib/db/schema";

const adapter = db
  ? DrizzleAdapter(db, {
      usersTable: users,
      accountsTable: accounts,
      sessionsTable: sessions,
      verificationTokensTable: verificationTokens,
    })
  : undefined;

async function verifiedGithubEmail(token: string, email: string) {
  const res = await fetch("https://api.github.com/user/emails", {
    headers: { Authorization: "Bearer " + token, "User-Agent": "RienCode" },
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) return false;
  const addresses = await res.json();
  return (
    Array.isArray(addresses) &&
    addresses.some(
      (a) => a.verified === true && a.email?.toLowerCase() === email,
    )
  );
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter,
  cookies: { sessionToken: sessionCookie },
  session: { strategy: hasDatabase ? "database" : "jwt", maxAge },
  providers: [
    Google({ checks: ["pkce", "state", "nonce"] }),
    GitHub({ checks: ["pkce", "state"] }),
  ],
  pages: { signIn: "/login" },
  // Host is validated by Vercel domain routing (apex 307 to www).
  // Never gate this on AUTH_TRUST_HOST: that env is not set in Vercel,
  // and trustHost:false makes every /api/auth/* route return
  // "There is a problem with the server configuration" (2026-12-23).
  trustHost: true,
  logger: { error(error) { console.error("Authentication failed:", error.name); } },
  events: {
    // Auth.js links the account once. Use the current authorization if GitHub
    // issues a fresh token on a later sign-in.
    async signIn({ user, account, profile }) {
      // Refresh the provider default, even when the learner uses a preset.
      const photo = signInPhoto(account?.provider, profile);
      if (db && user.id && photo) {
        await db.update(users).set(photo).where(eq(users.id, user.id));
      }
      if (db && user.id && user.email) {
        const email = user.email.toLowerCase();
        const verified =
          account?.provider === "google"
            ? profile?.email_verified === true &&
              profile.email?.toLowerCase() === email
            : account?.provider === "github" &&
              account.access_token &&
              (await verifiedGithubEmail(account.access_token, email).catch(
                () => false,
              ));
        // Match by id only: the verified provider email was already
        // compared lowercased above, and a stored email with different
        // casing must not block the refresh that lets the learner set a
        // RienCode password in Settings.
        if (verified)
          await db
            .update(users)
            .set({ emailVerified: new Date() })
            .where(eq(users.id, user.id));
      }
      if (
        db &&
        user.id &&
        account?.provider === "github" &&
        account.access_token
      ) {
        await db
          .update(accounts)
          .set({ access_token: account.access_token })
          .where(
            and(
              eq(accounts.userId, user.id),
              eq(accounts.provider, "github"),
              eq(accounts.providerAccountId, account.providerAccountId),
            ),
          );
      }
    },
  },
  callbacks: {
    signIn() { return !!db; },
    redirect({ url, baseUrl }) {
      try {
        const dest = new URL(url, baseUrl);
        if (dest.origin === baseUrl && !dest.username && !dest.password)
          return dest.href;
      } catch {}
      return baseUrl;
    },
    session({ session, user }) {
      // Never forward the database session token or private user columns.
      return {
        expires: session.expires,
        user: { id: db ? user?.id ?? "" : "", image: db ? user?.image ?? null : null },
      };
    },
  },
});
