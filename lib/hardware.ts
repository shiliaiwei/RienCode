// The server picks only presentation content. Lesson order and progress are fixed.
export const hardware = {
  cpu: "CPU",
  ram: "RAM",
  ethernet: "Ethernet cable",
  gpu: "Graphics card",
  keyboard: "Keyboard",
  ssd: "Solid-state drive",
  switch: "Network switch",
  floppy: "Floppy disk",
  crt: "CRT monitor",
  board: "Motherboard",
  tower: "Computer tower",
  cooler: "Cooling fan",
  laptop: "Laptop",
  mouse: "Mouse",
  handheld: "Handheld console",
  disk: "Hard disk drive",
  server: "Rack server",
  headphones: "Headphones",
  usb: "USB flash drive",
} as const;

export type Part = keyof typeof hardware;
export const parts = Object.keys(hardware) as Part[];

export const headlines = [
  "Learn to code",
  "Build a website",
  "Write real code",
  "Code every day",
  "Think in code",
  "Create with code",
  "Start with HTML",
  "Build your skills",
] as const;

// Shuffle once on the server. Send that exact order to the client for hydration.
export function shuffledParts(draw: (limit: number) => number) {
  const order = [...parts];
  for (let i = order.length - 1; i > 0; --i) {
    const j = draw(i + 1);
    [order[j], order[i]] = [order[i], order[j]];
  }
  return order;
}
