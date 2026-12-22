"use client";
let context: AudioContext | undefined;
export function unlock() {
  try {
    if (localStorage.getItem("practice-muted") !== "1") {
      context ??= new AudioContext();
      void context.resume();
    }
  } catch {}
}
export function celebrate() {
  try {
    if (context && localStorage.getItem("practice-muted") !== "1") {
      const audio = context;
      [523, 659, 784, 1047].forEach((freq, i) => {
        const start = audio.currentTime + i * 0.08,
          osc = audio.createOscillator(),
          gain = audio.createGain();
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.045, start);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.32);
        osc.connect(gain).connect(audio.destination);
        osc.start(start);
        osc.stop(start + 0.33);
      });
    }
  } catch {}
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  for (let i = 0; i < 38; i++) {
    const particle = document.createElement("span");
    particle.style.cssText =
      "position:fixed;pointer-events:none;z-index:9999;top:50%;left:50%;width:6px;height:12px;background:" +
      ["#64d9dd", "#43dda1", "#ffc96c", "#b696ff"][i % 4];
    document.body.append(particle);
    const x = (Math.random() - 0.5) * 84,
      y = Math.random() * -42;
    particle.animate(
      [
        { transform: "scale(0)" },
        {
          transform: "translate(" + x * 0.7 + "vw," + y + "vh) rotate(220deg)",
          opacity: 1,
          offset: 0.4,
        },
        { transform: "translate(" + x + "vw,42vh) rotate(620deg)", opacity: 0 },
      ],
      { duration: 900 + Math.random() * 500 },
    ).onfinish = () => particle.remove();
  }
}
export async function rewardRequest(body: Record<string, string>) {
  const response = await fetch("/api/rewards", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok || !data.saved) throw Error();
  return data;
}
