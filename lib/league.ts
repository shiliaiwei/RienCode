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
export function tier(level: number) {
  return level >= 10
    ? ["Master", "#f6cd55"]
    : level >= 7
      ? ["Expert", "#d09aff"]
      : level >= 5
        ? ["Advanced", "#43dda1"]
        : level >= 3
          ? ["Builder", "#64d9dd"]
          : level >= 2
            ? ["Explorer", "#74aaff"]
            : ["Beginner", "#94a3b8"];
}
