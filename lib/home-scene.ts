import { bounds, DAY } from "./profile-activity";

// Shuffle each pair of Cambodia days. Both scenes get equal time and a
// refresh, another device or another visitor sees the same scene that day.
export function homeScene(now: number) {
  const { today } = bounds(now);
  const day = Math.ceil(today / DAY);
  const pair = Math.floor(day / 2);
  const swap = (Math.imul(pair, 0x45d9f3b) >>> 23) & 1;
  return {
    network: day % 2 !== swap,
    next: today + DAY,
  };
}
