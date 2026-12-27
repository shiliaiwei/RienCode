// Only these two RienCode logo colors may reach a profile's accent property.
export const brandBlue = "#006fe8";
export const brandCyan = "#00d5c8";

export function isProfileColor(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const color = value.toLowerCase();
  return color === brandBlue || color === brandCyan;
}

export function profileColor(value: unknown) {
  return isProfileColor(value) && value.toLowerCase() === brandCyan
    ? brandCyan
    : brandBlue;
}
