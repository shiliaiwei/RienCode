import { mission, markupPlans } from "./missions";
import type { Drill, Track } from "./path";

export const DAILY_HINTS = 5;
const dayLength = 86400000;
const cambodiaOffset = 7 * 3600000;
export function hintWindow(now = Date.now()) {
  const local = now + cambodiaOffset;
  return {
    day: new Date(local).toISOString().slice(0, 10),
    resetsAt: now + dayLength - (local % dayLength),
  };
}
export function hintStatus(used: number, unlimited: boolean, resetsAt: number) {
  return {
    unlimited,
    remaining: unlimited ? null : Math.max(0, DAILY_HINTS - used),
    resetsAt,
  };
}
export function hasProPlan(
  profile: { id?: unknown; plan?: { name?: unknown } | null },
  accountId: string,
) {
  return (
    profile.id != null &&
    String(profile.id) === accountId &&
    typeof profile.plan?.name === "string" &&
    profile.plan.name.toLowerCase() === "pro"
  );
}

// Keep the additional coaching on the server. Lesson notes stay freely accessible.
export function hintFor(
  { track, drill, index }: { track: Track; drill: Drill; index: number },
  step: number,
) {
  const plan = mission(track.key, index, drill);
  if (track.key === "css") {
    const [first, property] = drill.example.split(/ \{ |: /);
    const selector =
      step === 0 ? first : first === ".tile" ? ".trail" : ".tile";
    return {
      tip:
        step === 0
          ? "Put the property and value between the braces. Separate them with a colon."
          : "Keep your first rule. Add a second selector, or use a comma to share one declaration between both selectors.",
      snippet: selector + " {\n  " + property + ": " + drill.term + ";\n}",
    };
  }
  if (track.key === "javascript") {
    return {
      tip:
        step === 0
          ? "Match the variable names, values and order of operations in the example."
          : "Keep your first statement and add this on a new line after it.",
      snippet: step === 0 ? plan.example : plan.extension,
    };
  }
  const second: Record<number, string> = {
    0: "Place a paragraph after the heading. Give both elements some text.",
    5: "Add two different section titles under the main heading.",
    8: "Use separate strong and em elements inside the paragraph.",
    13: "Put the full URL between quotes in the opening link tag.",
    15: "Use two td elements inside one tr. Keep the original header row.",
    16: "Add three li siblings before the closing ul.",
    28: "Keep the link inside nav and move the main heading into main.",
    33: "The label’s for attribute must match the input’s id.",
    57: "Keep your heading, paragraph, list and link inside main. Give the link a destination.",
  };
  const selector = markupPlans[index][2].replace(/^\*/, "");
  return step === 0
    ? {
        tip: "Check the opening tag and its attributes. Close paired tags after their content.",
        snippet: plan.example,
      }
    : {
        tip:
          second[index] ??
          "Keep the first change. The second check looks for " +
            selector +
            " in the document. Check its nesting and any required text.",
        snippet: plan.tasks[1],
      };
}
