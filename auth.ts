import { and, eq } from "drizzle-orm";
import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";
import Google from "next-auth/providers/google";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { db, hasDatabase } from "@/lib/db";
import { accounts, sessions, users, verificationTokens } from "@/lib/db/schema";

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter:
    hasDatabase && db
      ? DrizzleAdapter(db, {
          usersTable: users,
          accountsTable: accounts,
          sessionsTable: sessions,
          verificationTokensTable: verificationTokens,
        })
      : undefined,
  session: { strategy: hasDatabase ? "database" : "jwt" },
  providers: [Google, GitHub],
  pages: { signIn: "/login" },
  // Host is validated by Vercel domain routing (apex 307 to www).
  // Never gate this on AUTH_TRUST_HOST: that env is not set in Vercel,
  // and trustHost:false makes every /api/auth/* route return
  // "There is a problem with the server configuration" (2026-12-23).
  trustHost: true,
  events: {
    // Auth.js links the account once. Use the current authorization if GitHub
    // issues a fresh token on a later sign-in.
    async signIn({ user, account }) {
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
    redirect({ url, baseUrl }) {
      if (url.startsWith("/") && !url.startsWith("//"))
        return `${baseUrl}${url}`;
      try {
        if (new URL(url).origin === baseUrl) return url;
      } catch {}
      return baseUrl;
    },
    session({ session, user, token }) {
      if (session.user) session.user.id = user?.id ?? token?.sub ?? "";
      return session;
    },
  },
});
