// Capital and provinces, https://db.ncdd.gov.kh/gazetteer/
export const provinces = [
  "Phnom Penh",
  "Banteay Meanchey",
  "Battambang",
  "Kampong Cham",
  "Kampong Chhnang",
  "Kampong Speu",
  "Kampong Thom",
  "Kampot",
  "Kandal",
  "Kep",
  "Koh Kong",
  "Kratie",
  "Mondulkiri",
  "Oddar Meanchey",
  "Pailin",
  "Preah Sihanouk",
  "Preah Vihear",
  "Prey Veng",
  "Pursat",
  "Ratanakiri",
  "Siem Reap",
  "Stung Treng",
  "Svay Rieng",
  "Takeo",
  "Tboung Khmum",
];
// Preserve old ranking URLs and group existing city records with the province.
export const cityAliases: Record<string, string> = {
  Sihanoukville: "Preah Sihanouk",
  "Khemarak Phoumin": "Koh Kong",
  Samraong: "Oddar Meanchey",
  "Sen Monorom": "Mondulkiri",
  "Serei Saophoan": "Banteay Meanchey",
  "Ta Khmau": "Kandal",
  "Doun Kaev": "Takeo",
  Suong: "Tboung Khmum",
  Banlung: "Ratanakiri",
  Poipet: "Banteay Meanchey",
  Bavet: "Svay Rieng",
  "Chbar Mon": "Kampong Speu",
  "Koh Rong": "Preah Sihanouk",
};
export function provinceOf(value: string) {
  return Object.hasOwn(cityAliases, value) ? cityAliases[value] : value;
}
export const countries = [
  { code: "KH", name: "Cambodia", flag: "/flags/cambodia.svg", provinces },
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
  levelTiers.forEach((t, i) => {
    if (level >= t.min) index = i;
  });
  return { ...levelTiers[index], index };
}
export function tier(level: number) {
  const t = levelTier(level);
  return [t.name, t.color];
}
