// A profile URL must resolve to a learner instead of an application route.
export const reservedUsernames = [
  "api",
  "courses",
  "daily",
  "dashboard",
  "leaderboard",
  "legal",
  "_next",
  "learn",
  "login",
  "profile",
  "projects",
  "quiz",
  "resources",
  "settings",
  "variants",
];
export const usernamePattern = "^[a-zA-Z0-9_-]{3,40}$";
const format = new RegExp(usernamePattern);
export function validUsername(name: string) {
  return format.test(name) && !reservedUsernames.includes(name.toLowerCase());
}

// An OAuth provider can supply the sign-in email as the account name.
export function displayName(name?: string | null, username?: string | null) {
  const value = name?.trim();
  return value && !value.includes("@") ? value : (username ?? "");
}
