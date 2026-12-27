// The numeric badge is separate from the Beginner → Master membership.
export const badgeBands = [
  { min: 1, color: "#eea35d", base: "#74350f" },
  { min: 10, color: "#ff739e", base: "#9a1649" },
  { min: 20, color: "#94adff", base: "#31389e" },
  { min: 30, color: "#44f8da", base: "#006865" },
  { min: 40, color: "#ffcd53", base: "#a94b07" },
  { min: 50, color: "#ce8fff", base: "#6f22b9" },
  { min: 60, color: "#97f867", base: "#15702f" },
  { min: 70, color: "#63ddff", base: "#1346ab" },
  { min: 80, color: "#ff8df5", base: "#9425ad" },
  { min: 90, color: "#ff9d42", base: "#b13e09" },
  { min: 100, color: "#ff645d", base: "#aa162c" },
] as const;

export function badgeBand(level: number) {
  return badgeBands[Math.min(Math.floor(level / 10), badgeBands.length - 1)];
}
