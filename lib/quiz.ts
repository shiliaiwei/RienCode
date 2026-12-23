export const questions = [
  { q: "Which tag makes a big heading?", a: ["<p>", "<h1>", "<div>"], ok: 1 },
  { q: "Which tag makes a paragraph?", a: ["<p>", "<img>", "<a>"], ok: 0 },
  { q: "Which attribute gives a link address?", a: ["src", "href", "alt"], ok: 1 },
  { q: "CSS property for text color?", a: ["font", "color", "background"], ok: 1 },
  { q: "JavaScript keyword to declare a variable?", a: ["let", "make", "var-name"], ok: 0 },
];
export function gradeQuiz(input: unknown) {
  if (!Array.isArray(input) || input.length !== questions.length ||
      !input.every((value, index) => typeof value === "number" && Number.isInteger(value) && value >= 0 && value < questions[index].a.length)) return null;
  return questions.filter((q, i) => input[i] === q.ok).length;
}
