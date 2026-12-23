"use client";
let enabled = true;
export function setSound(value: boolean) {
  enabled = value;
}
let context: AudioContext | undefined;
export function unlock() {
  try {
    if (enabled) {
      context ??= new AudioContext();
      void context.resume();
    }
  } catch {}
}
// A brief, quiet reward chime, never an ambient interruption or page overlay.
export function celebrate(complete = true) {
  try {
    if (!context || !enabled || document.hidden || context.state !== "running") return;
    const audio = context;
    const notes = complete ? [523.25, 659.25, 783.99, 1046.5] : [659.25, 783.99];
    notes.forEach((freq, i) => {
      const start = audio.currentTime + i * 0.095;
      const osc = audio.createOscillator(), gain = audio.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.035, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.4);
      osc.connect(gain).connect(audio.destination);
      osc.start(start);
      osc.stop(start + 0.42);
      osc.onended = () => { osc.disconnect(); gain.disconnect(); };
    });
  } catch {}
}
