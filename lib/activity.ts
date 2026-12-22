export const activities = {
  visit: "Opened page",
  daily: "Daily bonus",
  quiz: "Checked quiz",
  view: "Hands-on lesson",
  start: "Opened workspace",
  draft: "Saved draft",
  hint: "Opened hint",
  run: "Started JavaScript",
  stop: "Paused JavaScript",
  check: "Checked code",
  auto: "Saved and checked",
  html: "Opened HTML",
  css: "Opened CSS",
  javascript: "Opened JavaScript",
  reset: "Reset file",
  desktop: "Desktop preview",
  mobile: "Mobile preview",
  fit: "Fit preview",
  resize: "Resized workspace",
  reload: "Refreshed preview",
  expand: "Expanded preview",
  restore: "Restored workspace",
  mute: "Muted rewards",
  sound: "Enabled sound",
  claim: "Claimed bonus",
  first: "Completed mission 1",
  finish: "Completed lesson",
};
export type Action = keyof typeof activities;
export function duration(seconds: number) {
  const h = Math.floor(seconds / 3600),
    m = Math.floor((seconds % 3600) / 60),
    s = seconds % 60;
  return [h ? h + "h" : "", m ? m + "m" : "", s || !seconds ? s + "s" : ""]
    .filter(Boolean)
    .join(" ");
}

// Deliberately omit URLs, parameters, profile fields and editor contents.
export const pageNames: Record<string, string> = {
  "/": "Home",
  "/courses": "Courses",
  "/courses/html": "HTML lessons",
  "/courses/css": "CSS lessons",
  "/courses/javascript": "JavaScript lessons",
  "/dashboard": "Dashboard",
  "/profile": "Profile",
  "/settings": "Settings",
  "/daily": "Daily practice",
  "/quiz": "Quiz",
  "/resources": "Resources",
  "/projects": "Projects",
  "/leaderboard": "Leaderboard",
};
