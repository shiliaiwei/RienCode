export const cities = [
  "Phnom Penh",
  "Siem Reap",
  "Battambang",
  "Sihanoukville",
  "Kampot",
  "Kep",
  "Kampong Cham",
  "Kampong Chhnang",
  "Kampong Thom",
  "Khemarak Phoumin",
  "Kratie",
  "Pailin",
  "Preah Vihear",
  "Prey Veng",
  "Pursat",
  "Samraong",
  "Sen Monorom",
  "Serei Saophoan",
  "Stung Treng",
  "Svay Rieng",
  "Ta Khmau",
  "Doun Kaev",
  "Suong",
  "Banlung",
  "Poipet",
  "Bavet",
  "Chbar Mon",
  "Koh Rong",
];
export const countries = [
  { code: "KH", name: "Cambodia", flag: "/flags/cambodia.svg", cities },
] as const;
export const levelTiers = [
  { min: 1, name: "Beginner", metal: "Bronze", color: "#CD7F32" },
  { min: 2, name: "Explorer", metal: "Silver", color: "#C0C0C0" },
  { min: 3, name: "Pro", metal: "Rose Gold", color: "#E0A899" },
  { min: 5, name: "Elite", metal: "Gold", color: "#E8B84B" },
  { min: 7, name: "Expert", metal: "Platinum", color: "#E5E4E2" },
  { min: 10, name: "Master", metal: "Crown Gold", color: "#FFD700" },
] as const;
export function levelTier(level: number) {
  let index = 0;
  levelTiers.forEach((t, i) => { if (level >= t.min) index = i; });
  return { ...levelTiers[index], index };
}
export function tier(level: number) {
  const t = levelTier(level);
  return [t.name, t.color];
}
