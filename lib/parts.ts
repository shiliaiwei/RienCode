import { outline } from "./course-view";
import { curriculum } from "./curriculum";
import { tracks } from "./path";

// Each part has a reading objective and a short prediction to check before coding.
const notes = {
  html: [
    [
      "Build a document with headings, paragraphs, links and images.",
      "What happens if you replace an h1 with a large paragraph?",
      "The text can look the same, but it disappears from the list of headings used by screen readers.",
    ],
    [
      "Organize related data and connect elements with classes, IDs and file paths.",
      "Can two paragraphs share a class?",
      "Yes. A class groups elements. An ID identifies one element in a document.",
    ],
    [
      "Give the page meaningful landmarks and encode text for the browser.",
      "How do you show a literal less-than sign?",
      "Write &lt; so the browser reads it as text instead of the start of a tag.",
    ],
    [
      "Connect labels to controls and compare canvas pixels with SVG shapes.",
      "What makes a click on a label focus its input?",
      "The label’s for attribute matches the input’s id. Wrapping the input in its label also works.",
    ],
    [
      "Deliver images, sound and video with controls and fallback content.",
      "Which element does a picture need even when it has multiple sources?",
      "An img element. It provides the image, fallback URL and alternative text.",
    ],
    [
      "Connect page controls to browser APIs and describe their purpose accessibly.",
      "Does adding a button give a page location access?",
      "No. A script must request the location and handle a denied request.",
    ],
    [
      "Set the document language and encoding, then assemble a complete page.",
      "Do lang and charset describe the same thing?",
      "No. The browser decodes bytes using the character encoding. The language tells tools how to interpret the words.",
    ],
  ],
  css: [
    [
      "Match elements with selectors and control how the browser paints them.",
      "Does opacity on a parent also fade its children?",
      "Yes. The browser blends the whole group. To fade just the background, use a background color with an alpha channel.",
    ],
    [
      "Control type size, spacing, alignment and wrapping.",
      "What line height does a value of 1.5 give a 20px font?",
      "30px. A unitless line height multiplies the element’s font size.",
    ],
    [
      "Size content and trace the boundary between padding, borders and margins.",
      "How wide is a 100px content box with 10px padding on both sides and no border?",
      "120px. With border-box sizing and the same declared width, the padding fits inside 100px.",
    ],
    [
      "Place boxes in flow, layer positioned elements and fit media.",
      "Does relative positioning move the following element too?",
      "No. The original space stays reserved when the box shifts.",
    ],
    [
      "Arrange children on a main axis and distribute spare space.",
      "Which way does the main axis run with flex-direction set to column in horizontal writing?",
      "From top to bottom. Justify-content now distributes vertical space.",
    ],
    [
      "Define rows and columns and place items between grid lines.",
      "How many tracks does grid-column 1 / 3 span?",
      "Two. Line 2 separates the tracks between lines 1 and 3.",
    ],
    [
      "Adapt widths, spacing and type to the viewport or a container.",
      "How wide is 90vw on a 400px viewport?",
      "360px. One vw is one percent of the viewport width.",
    ],
    [
      "Set a pivot, animate changes and time a keyframe sequence.",
      "Does animation-duration create motion on its own?",
      "No. The browser also needs a named animation with matching keyframes.",
    ],
  ],
  javascript: [
    [
      "Store values, evaluate expressions and choose which statements run.",
      "Does the number 5 strictly equal the string “5”?",
      "No. Strict equality compares types as well as values.",
    ],
    [
      "Compare types and convert text, Boolean values and numbers.",
      "What does Boolean('false') return?",
      "True. Any nonempty string is truthy, regardless of the letters inside.",
    ],
    [
      "Pass arguments, return results and keep values in scope.",
      "What does a function return if it reaches the end without return?",
      "It returns undefined. Logging a value doesn’t return it.",
    ],
    [
      "Read and update named properties, copy objects and convert JSON.",
      "Does spreading an object also copy nested objects?",
      "No. The outer object is new, but nested values still point to the same objects.",
    ],
    [
      "Transform ordered data, filter items and combine results.",
      "Which array method keeps only matching items?",
      "Filter returns a new array containing each item that passed its test.",
    ],
    [
      "Find nodes, change text and attach new elements to the document.",
      "Does createElement display a new node?",
      "No. Insert the node into a visible part of the document first.",
    ],
    [
      "Listen for input and control how events travel through the document.",
      "Does preventDefault stop an event from bubbling?",
      "No. It cancels a default action when possible. Use stopPropagation to stop propagation.",
    ],
    [
      "Schedule callbacks, handle failures and combine promises.",
      "What happens when one promise passed to Promise.all rejects?",
      "The combined promise rejects. Other operations can still finish.",
    ],
    [
      "Iterate over data, handle errors and model values with classes and collections.",
      "How many values are in a Set built from [1, 1, 2]?",
      "Two. A Set keeps only one copy of each distinct value.",
    ],
  ],
} as const;

export const parts = tracks.flatMap((track, i) => {
  const rows = outline(track.key);
  return [...new Set(rows.map((r) => r.group))].map((name, j) => {
    const [summary, question, answer] = notes[track.key][j];
    return {
      track,
      name,
      summary,
      question,
      answer,
      number: j + 1,
      items: rows.filter((r) => r.group === name),
      id: track.key + "-" + curriculum[i].groups[j].name,
    };
  });
});
export function courseParts(key: string) {
  return parts.filter((p) => p.track.key === key);
}
export function partFor(key: string, index: number) {
  return courseParts(key).find((p) => p.items.some((r) => r.index === index))!;
}
