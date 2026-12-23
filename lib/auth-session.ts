const secure = process.env.NODE_ENV === "production";
export const sessionCookie = {
  name: (secure ? "__Secure-" : "") + "authjs.session-token",
  options: { httpOnly: true, secure, sameSite: "lax" as const, path: "/" },
};
export const maxAge = 30 * 86400;
