export const groups = [
  { name: "HTML Basic", count: 15 },
  { name: "HTML Text", count: 10 },
  { name: "Links & Images", count: 8 },
  { name: "Tables & Lists", count: 8 },
  { name: "Forms", count: 6 },
  { name: "Media", count: 6 },
  { name: "Advanced", count: 7 },
];
export const lesson = {
  id: "html-01-introduction",
  title: "HTML Introduction",
  titleKh: "ការណែនាំ HTML",
  xp: 10,
  steps: [
    "HTML is the standard language for web pages.",
    "Write a heading with <h1>.",
    "Write a paragraph with <p>.",
    "Press Check answer to earn XP.",
  ],
  starter: `<!DOCTYPE html>\n<html>\n<head>\n  <title>My First Page</title>\n</head>\n<body>\n\n  <h1>Hello RienCode</h1>\n  <p>I learn HTML step by step.</p>\n\n</body>\n</html>`,
  hint: "Use <h1> for big title and <p> for text.",
};
