import { brandBlue } from "./profile-color";
import type { Privacy } from "./privacy";

export const avatars = [
  "Robot",
  "Desktop",
  "CPU",
  "Laptop",
  "Astronaut",
  "Keyboard",
  "Joystick",
  "Database",
  "Mouse",
  "Controller",
  "Cloud",
  "Cyber cat",
  "Server",
  "Network",
  "Memory",
  "Drone",
  "Disk",
  "Headphones",
  "Cooling fan",
  "Motherboard",
  "Rocket",
  "VR headset",
  "Router",
  "Octobot",
  "Lock",
  "Terminal",
  "Camera",
  "Satellite",
  "Light bulb",
  "Debug",
  "Magnet",
  "Stack",
  "Code fox",
  "Antenna",
  "Voxel",
  "Neural network",
].map((name, i) => ({ name, src: `/avatars/${i + 1}.webp` }));

export const profileFields = [
  ["name", "Display name", 80],
  ["username", "Username", 40],
  ["location", "Province or capital", 80],
  ["summary", "Bio", 160],
  ["interests", "Interests", 300],
  ["skills", "Skills", 300],
  ["toolstack", "Tools", 300],
  ["socials", "Social links", 500],
  ["certifications", "Certifications", 500],
] as const;

export const theoryThemes = ["Brand", "Slate", "Paper"] as const;
export type TheoryTheme = (typeof theoryThemes)[number];
export function isTheoryTheme(value: unknown): value is TheoryTheme {
  return theoryThemes.some(theme => theme === value);
}

export type Preferences = {
  profileColor?: string;
  theoryTheme?: TheoryTheme;
  mode: "dark" | "light";
  lang: "en" | "kh";
  goal: number;
  sound: boolean;
  notify: boolean;
};
export const defaults: Preferences = {
  profileColor: brandBlue,
  theoryTheme: "Brand",
  mode: "dark",
  lang: "en",
  goal: 10,
  sound: true,
  notify: true,
};
export const goals = [5, 10, 20, 50];
export const policies = {
  profile: [5, 1],
  username: [2, 30],
  photo: [10, 1],
  privacy: [20, 1],
  league: [5, 1],
  preferences: [20, 1],
  password: [3, 1],
} as const;
export type Group = keyof typeof policies;
export type Usage = Partial<
  Record<Group, { used: number; last: number; reset: number }>
>;
export type Settings = Privacy &
  Record<(typeof profileFields)[number][0], string> & {
    image: string;
    providerImage: string | null;
    photoProvider: string | null;
    email: string | null;
    provider: string | null;
    hasPassword: boolean;
    canSetPassword: boolean;
    preferences: Preferences;
    usage: Usage;
    revision: number;
    owner: string;
    leagueAlias: string;
    leagueCity: string;
    leagueSchool: string;
  };

export function budget(group: Group, usage: Usage, now: number) {
  const [max, days] = policies[group];
  const previous = usage[group];
  const active = previous && previous.reset > now;
  return {
    max,
    days,
    left: max - (active ? previous.used : 0),
    reset: active ? previous.reset : null,
    last: previous?.last,
  };
}

export function charge(
  usage: Usage,
  group: Group,
  now: number,
  withdraw = false,
): Usage | null {
  const { max, left, reset, days } = budget(group, usage, now);
  if (!left && !withdraw) return null;
  return {
    ...usage,
    [group]: {
      used: Math.min(max, max - left + 1),
      last: now,
      reset: reset ?? now + days * 86400000,
    },
  };
}
