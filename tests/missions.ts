import { grade, known } from "../lib/assess";
import { mission } from "../lib/missions";
import assert from "node:assert/strict";
const extra: Record<number, string> = {
  1: "<strong>Hi</strong>",
  2: "<h1>Hi</h1>",
  3: "<section><h2>Hi</h2></section>",
  4: '<p title="Hint"><strong>Hi</strong></p>',
  5: "<h1>Map</h1><h2>Forest</h2>",
  6: "<p><em>Water</em></p>",
  7: '<p style="color:teal"><strong>Hi</strong></p>',
  9: "<blockquote><cite>Me</cite></blockquote>",
  10: "<p>Hi</p>",
  11: '<p style="color:tomato"><em>Hi</em></p>',
  14: "<figcaption>Lake</figcaption>",
  16: "<ul><li>A</li><li>B</li><li>C</li></ul>",
  17: "<p><span>Hi</span></p>",
  18: "<div><p>Hi</p></div>",
  19: '<h2 class="peak">A</h2>',
  20: '<a href="#trail">Go</a>',
  21: "<h2>A</h2>",
  22: "<h1>A</h1>",
  23: '<nav><a href="./notes.html">A</a></nav>',
  24: '<meta charset="UTF-8">',
  25: "<header><h1>A</h1></header>",
  26: "<h1>A</h1>",
  27: "<pre><code>A</code></pre>",
  29: '<p lang="km">សួស្តី</p>',
  30: "<strong>A</strong>",
  31: "<footer>A</footer>",
  32: "<p><span>A</span></p>",
  34: '<form method="post"><button>Send</button></form>',
  35: "<label>Hi</label>",
  36: "<label>Date</label>",
  37: "<label>Name</label>",
  38: '<form id="trip"></form>',
  39: "<canvas>Hi</canvas>",
  40: "<svg><title>A</title></svg>",
  41: '<picture><source srcset="a.jpg"></picture>',
  42: "<video>A</video>",
  43: "<audio>A</audio>",
  44: '<object><a href="a">A</a></object>',
  45: "<h2>A</h2>",
  46: '<input type="number">',
  47: "<output>A</output>",
  48: "<p><strong>A</strong></p>",
  49: "<output>A</output>",
  50: "<output>A</output>",
  51: "<output>A</output>",
  52: '<button type="button" aria-label="Close">X</button>',
  53: "<title>Title</title>",
  54: '<nav><a href="my%20trip">Trip</a></nav>',
  55: "<p>A</p>",
  56: "<h1>A</h1>",
  58: "<details><p>A</p></details>",
  59: "<article><p>A</p></article>",
};
for (const [id, { track, drill, index }] of known) {
  const p = mission(track.key, index, drill);
  assert(!p.definition.includes("undefined.") || p.definition.length > 20);
  assert.equal(grade(id, ""), 0);
  assert.equal(grade(id, p.starter), 0, id + " starter cannot earn XP");
  assert.equal(p.tasks.length, 2);
  assert(
    p.tasks.every((task) => task.trim() && !task.includes("undefined.")),
    id,
  );
  const solution =
    track.key === "html"
      ? index === 15
        ? p.starter.replace("</table>", p.example + "</table>")
        : index === 33
          ? p.starter.replace("</form>", p.example + "</form>")
          : p.starter + p.example + (extra[index] || "")
      : track.key === "css"
        ? p.example +
          p.example.replace(
            /^\.\w+/,
            p.example.startsWith(".tile") ? ".trail" : ".tile",
          )
        : p.example + "\n" + p.extension;
  assert.equal(grade(id, solution), 2, id + " " + solution);
}
assert.equal(
  grade("html-valley-sections", "<h1>Trip</h1><h2>Lake</h2><h2>Lake</h2>"),
  1,
);
assert.equal(grade("html-valley-sections", "<!-- <h2>Trip</h2> -->"), 0);
assert.equal(grade("html-valley-sections", "<h1>Trip</h1><h2>Lake</h2>"), 1);
assert.equal(
  grade(
    "html-valley-sections",
    "<h1>Trip</h1><h2>Lake</h2><h2 hidden>River</h2>",
  ),
  1,
);
assert.equal(grade("javascript-path-1", "// let score = 1;"), 0);
assert.equal(grade("javascript-path-1", "let score=1"), 1);
assert.equal(grade("css-path-1", "/* .trail {color:teal} */"), 0);
assert.equal(grade("css-path-1", ".trail {color:teal}"), 1);
assert.equal(
  mission("html", 14, known.get("html-path-15")!.drill).tasks[0],
  'Add an image with src and alt="A valley".',
);
console.log(known.size, "lessons tested");
