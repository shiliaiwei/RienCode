// Public permissions and the owner's dashboard layout are independent.
export const privacyKeys = [
  "isPublic",
  "showInRankings",
  "showRegion",
  "showCollection",
  "dashboardIdentity",
  "dashboardProgress",
  "dashboardActivity",
] as const;
export type Preference = (typeof privacyKeys)[number];
export type Privacy = Record<Preference, boolean>;

export function readPrivacy(account: Partial<Privacy>): Privacy {
  return {
    isPublic: account.isPublic === true,
    showInRankings: account.showInRankings === true,
    showRegion: account.showRegion === true,
    showCollection: account.showCollection === true,
    dashboardIdentity: account.dashboardIdentity === true,
    dashboardProgress: account.dashboardProgress === true,
    dashboardActivity: account.dashboardActivity === true,
  };
}

// Only save deliberate changes. An unrelated preference edit in an older
// tab must not restore a public permission that has since been turned off.
export function privacyChanges(previous: Privacy, next: Privacy) {
  const changed: Partial<Privacy> = {};
  for (const key of privacyKeys) {
    if (next[key] !== previous[key]) changed[key] = next[key];
  }
  return changed;
}
