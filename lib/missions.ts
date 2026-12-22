import { foundations } from "./foundations";
import { lessonId, type Drill } from "./path";

// The final column is the second checkpoint selector. Text is required unless prefixed with *.
export const markupPlans = `A main heading names a page|h1|p
An editor saves markup in a file such as index.html|p|strong
The doctype selects standards mode and title names the browser tab|title|h1
A section groups content about one topic|section|section h2
The title attribute supplies extra information on hover|p[title]|p[title] strong
An h2 names a section within a page|h2|h2
A paragraph groups related sentences|p|p em
The style attribute applies CSS directly to one element|p[style*="teal"]|p strong
Strong signals importance and em adds emphasis|p strong|p em
A blockquote marks text quoted from another source|blockquote|blockquote cite
Comments document source code without appearing on the page|comment|p
Named CSS colors set the foreground with color|p[style*="tomato"]|p em
A style element holds CSS rules for the document|style|p
An anchor links text to a destination|a|a[href]
Alternative text describes an image when it cannot load|*img[src][alt="A valley"]|figcaption
Tables organize values into rows and columns|tr td|tr td
List items belong inside a list|ul li|ul li
A span marks inline text without starting a new block|span|p span
A div groups elements without adding meaning|div|div p
A class lets several elements share a style|p.peak|h2.peak
An id names a unique target for a fragment link|p#trail|a[href="#trail"]
An iframe embeds a separate document and srcdoc supplies its markup|*iframe[title][srcdoc]|h2
A script can change the browser tab title when scripting is enabled|script|h1
A relative URL resolves from the current document folder|a[href="./notes.html"]|nav a
The head contains metadata including the tab title|head title|*meta[charset="UTF-8"]
A header introduces a page or section|header|header h1
Viewport metadata lets mobile browsers use the device width|*meta[name="viewport"][content*="device-width"]|h1
The code tag marks a piece of source code|code|pre code
Main contains the primary content of the page|main h1|nav a
The lang attribute identifies the language for assistive technology|p[lang="en"]|p[lang="km"]
An entity writes a reserved character such as an ampersand|&amp;|strong
A named reference can represent a copyright sign|&copy;|footer
A numeric reference inserts a Unicode character by number|&#128512;|p span
A form collects fields for submission|form label|form input
The method attribute selects how a form sends data|*form[method="post"]|form button
A textarea accepts multiple lines of text|textarea|label
An input type selects the appropriate editing control|*input[type="date"]|label
Required prevents a blank field from passing validation|*input[required]|label
The form attribute associates a field with a form by id|*input[form="trip"][name="city"]|*form#trip
A canvas provides a drawing surface measured in pixels|*canvas[width="240"]|canvas
SVG draws scalable shapes with coordinates and a radius|*svg circle[r="20"]|svg title
Picture groups image sources and a fallback image|*picture img[alt="Forest"][src]|*picture source[srcset]
Video embeds a movie and controls adds playback buttons|*video[controls]|video
Audio embeds a sound player|*audio[controls]|audio
Object embeds a resource and can include fallback text|object[type="application/pdf"]|object a[href]
Lazy loading defers an embedded player until it approaches the viewport|*iframe[loading="lazy"][title]|h2
Output represents a calculation or a result from a browser API|output|*input[type="number"]
A button can start a location request that requires browser permission|button[type="button"]|output
Draggable allows an element to start a drag operation|p[draggable="true"]|p strong
Local storage keeps site data between visits in a regular browser tab|script|output
A worker runs JavaScript away from the main interface thread|script|output
EventSource receives a stream of updates from a server|script|output
An accessible name explains an icon button to screen readers|button[aria-label="Close"]|*button[type="button"][aria-label="Close"]
UTF-8 encodes text from many languages including Khmer|*meta[charset="UTF-8"]|title
Percent encoding represents a space in a URL as %20|a[href="my%20trip"]|nav a
A br inserts a line break and needs no closing tag in HTML|*br|p
The document language helps screen readers choose pronunciation|html[lang="en"] title|h1
A guide combines landmarks and useful content|main h1|main p
Details hides content until its summary is activated|details summary|details p
An article contains a self-contained record with its own title|article h1|article p`
  .split("\n")
  .map((line) => line.split("|"));

const css =
  `sets text color|paints the area behind the content|controls transparency of the entire element|draws a gradient behind the content|scales the background to fill its box|aligns the background within its box|controls image tiling|anchors the background while scrolling|controls visibility while preserving space|selects the pointer shape|tints native controls like checkboxes|chooses a palette for browser controls|draws a line outside the border|moves the outline away from the border|selects a typeface|sizes the letters|controls stroke thickness|selects upright or slanted letters|sets the height of each line|aligns inline content|changes the displayed letter case|adds lines to text|spaces letters apart|spaces words apart|casts a shadow behind letters|controls wrapping and spaces|sets horizontal size|sets vertical size|limits horizontal growth|sets a lower height limit|adds space inside the border|adds space outside the border|draws the box edge|rounds box corners|chooses whether padding counts toward width|casts a shadow behind the box|handles content outside the box|links width and height by a ratio|sets how a box participates in layout|chooses the positioning system|offsets a positioned box from the top|offsets a positioned box from the left|orders overlapping layers|moves a box aside so text can wrap|moves content below floats|fits media inside its box|aligns inline boxes vertically|creates an independent stacking context|splits content into columns|spaces columns apart|places children along a flexible axis|sets the direction of the main axis|lets flex items move onto more lines|distributes items along the main axis|aligns items across the main axis|distributes extra space between lines|allocates spare space to a flex item|sets a flex item’s initial size|arranges children in rows and columns|defines column sizes|defines row sizes|spaces tracks apart|chooses where to place new grid items|spans a range of grid lines|aligns items inside grid cells|sizes automatically created rows|uses a percentage of viewport width|uses a percentage of viewport height|limits fluid text between two sizes|caps size along the text direction|breaks long words to prevent overflow|enables width-based container queries|adds padding along the text direction|rotates or moves an element|defines the pivot of a transformation|animates a property when it changes|selects a named keyframe sequence|sets the length of one cycle|controls how speed changes during a cycle|sets how often an animation repeats`.split(
    "|",
  );
const js =
  `let creates a variable you can reassign|const creates a binding you cannot reassign|console.log displays values for inspection|Plus adds two numbers|Minus finds the difference|An asterisk multiplies numbers|A slash divides numbers|Percent returns the remainder after division|Two asterisks raise a base to a power|++ increases a variable by one|-- decreases a variable by one|+= adds and stores the result|=== compares without type conversion|!== checks for a different type or value|Greater than compares two values|AND returns the first falsy operand or the last operand|OR returns the first truthy operand or the last operand|An exclamation mark reverses truthiness|A ternary chooses between two expressions|An if statement runs code when a condition is truthy|Strings represent text inside quotes|A Boolean is true or false|null marks intentional absence|undefined often means a value was never assigned|typeof returns a type label|Number converts input to a number|String converts a value to text|Boolean converts truthiness into true or false|String length counts UTF-16 code units|toUpperCase returns an uppercase copy|trim removes spaces at both ends|slice extracts text up to an exclusive end|parseInt reads a leading integer in the chosen base|round chooses the nearest integer|sqrt returns the nonnegative square root|return ends a function and supplies its result|Parameters give names to incoming arguments|An arrow can return an expression directly|Empty parentheses declare no parameters|Defaults supply missing arguments|Rest gathers remaining arguments into an array|Array patterns unpack by position|Object patterns unpack by key|A callback is a function passed into another function|Composition passes one result into another call|A closure remembers its surrounding variables|An early return skips later statements|An object groups named values|A dot reads a named property|Brackets look up a computed key|Assignment can create a property|delete removes an object property|keys lists enumerable own property names|values lists enumerable own values|entries returns pairs of keys and values|Spread makes a shallow copy|Destructuring extracts named values|Optional chaining stops at null or undefined|Nullish coalescing supplies a fallback only for null or undefined|stringify converts data to JSON text|parse reads JSON text into a value|Arrays store ordered items|Array length measures the number of slots|Index zero reads the first item|push adds an item at the end|pop removes and returns the last item|shift removes and returns the first item|unshift adds an item at the beginning|map transforms each item into a new array|filter keeps items that pass a test|reduce combines items into one result|find returns the first matching item|includes checks for a value|join connects items with a separator|slice copies part of an array|document.body points to the page body|querySelector finds the first CSS match|getElementById looks up one unique id|querySelectorAll collects all current matches|document.title controls the tab label|textContent replaces children with plain text|createElement makes a detached node|append inserts content at the end|prepend inserts content at the beginning|classList.add attaches a class|classList.remove clears a class|toggle switches a class on or off|setAttribute writes an HTML attribute|style sets an inline CSS property|dataset accesses data attributes|A click listener responds to activation|The event target identifies the edited control|The key property names a pressed key|preventDefault cancels a browser action|stopPropagation prevents travel to other nodes|Event creates a named notification|dispatchEvent sends a notification to listeners|Removing a listener requires the original function|Capture listens on the way down to the target|once removes the listener after one call|setTimeout schedules a later callback|clearTimeout cancels a pending timer|resolve wraps a value in a promise|then handles a fulfilled value|catch handles a rejection|finally runs after either outcome|An async function returns a promise|await pauses the async function until settlement|all collects results or rejects on failure|race settles with the first outcome|A for loop combines setup, condition and update|for of visits values in order|while repeats as long as a condition holds|catch handles an error thrown inside try|A class describes how to create instances|extends inherits behavior from another class|A Set stores unique values|A Map associates keys with values|A regular expression tests a text pattern|A new Date represents the current instant`.split(
    "|",
  );

export const first: Record<number, [string, string]> = {
  0: ["Write a page title using <h1>.", "h1"],
  5: ["Add an <h2> section heading.", "h2"],
  8: ["Mark an important word inside p with strong.", "p strong"],
  13: ["Write an <a> with link text.", "a"],
  15: ["Add a row with one <td> cell.", "table tr td"],
  16: ["Put one <li> inside a <ul>.", "ul > li"],
  28: ["Wrap the link in nav.", "nav a[href]"],
  33: ["Add a label with text inside the form.", "form label"],
  57: ["Write an h1 inside main.", "main h1"],
};
export function mission(key: string, i: number, d: Drill) {
  const sample = d.example;
  if (key === "html") {
    const custom = foundations.find(
      (f) => "html-valley-" + f[0] === lessonId(key, i),
    );
    const [definition, , target] = markupPlans[i];
    const extra = target.replace(/^\*/, "");
    const describe = (selector: string) =>
      selector
        .replace(/^\*/, "")
        .split(/ (?=[a-z]+(?:\[|$))/)
        .reverse()
        .map((part) => {
          const [tag, ...attrs] = part.replaceAll("]", "").split("[");
          return (
            "<" +
            tag
              .replace(/\.(\w+)/, ' class="$1"')
              .replace(/#(\w+)/, ' id="$1"') +
            (attrs.length ? " " + attrs.join(" ") : "") +
            ">"
          );
        })
        .join(" inside ");
    const primary = markupPlans[i][1];
    const details: Record<number, string> = {
      2: "Start with <!DOCTYPE html> and add a title with text.",
      4: "Add a paragraph with a title attribute.",
      14: 'Add an image with src and alt="A valley".',
      21: "Set title and srcdoc on an <iframe>.",
      41: 'Put an image with src and alt="Forest" in <picture>.',
      45: 'Give an <iframe> a title and loading="lazy".',
      7: "Give a paragraph teal text using its style attribute.",
      10: "Write a comment containing a note.",
      11: "Give a paragraph tomato text using its style attribute.",
      12: "Write a style rule that sets p to teal.",
      22: "Use a script to set document.title to Trip.",
      26: "Add a viewport meta tag whose content sets width=device-width.",
      30: "Write &amp; inside a paragraph.",
      31: "Write &copy; inside a paragraph.",
      32: "Write &#128512; inside a paragraph.",
      49: "In a script, assign localStorage to a constant named store.",
      50: "In a script, assign typeof Worker to a constant named workerType.",
      51: "In a script, assign typeof EventSource to a constant named streamType.",
    };
    const second: Record<number, string> = {
      4: "Mark a word in the paragraph with <strong>.",
      8: "Emphasize another word with <em>.",
      13: 'Set the link’s href to "https://example.com".',
      15: "Add a second data cell to the same row.",
      16: "Finish the list with three items.",
      17: "Wrap the span in a paragraph.",
      23: "Wrap the link in <nav>.",
      27: "Wrap the code in <pre>.",
      28: "Wrap the heading in <main>.",
      33: 'Connect the label with for="address".',
      39: "Add fallback text inside the canvas.",
      41: "Add a <source> with srcset inside <picture>.",
      42: "Add fallback text inside the video.",
      43: "Add fallback text inside the audio.",
      44: "Link to the file inside <object> using <a href>.",
      52: 'Set type="button" on the Close button.',
      54: "Wrap the link in <nav>.",
      57: "Add a paragraph, a two-item list and a link inside <main>.",
    };
    return {
      definition: custom?.[4] ?? definition + ".",
      starter: custom?.[7] ?? "",
      example: custom?.[6] ?? sample,
      tasks: [
        first[i]?.[0] ??
          details[i] ??
          "Create " +
            describe(primary) +
            (primary.startsWith("*") ? "." : " with text."),
        second[i] ??
          custom?.[5] ??
          "Add " +
            describe(extra) +
            (target.startsWith("*") ? "." : " with text."),
      ],
    };
  }
  if (key === "css") {
    const [selector, property] = sample.split(/ \{ |: /);
    const extra = selector === ".tile" ? ".trail" : ".tile";
    return {
      definition: property + " " + css[i] + ".",
      starter: selector + " {\n  \n}",
      example: sample,
      tasks: [
        "Set " + property + " to " + d.term + " on " + selector + ".",
        "Set " + property + " to " + d.term + " on " + extra + " too.",
      ],
    };
  }
  const name = sample.match(
    /^(?:const|let|function|async function|class) (\w+)/,
  )?.[1];
  const calls: Record<number, string> = {
    35: "greet()",
    36: "add(2, 3)",
    37: "double(4)",
    38: "hello()",
    39: "greet()",
    40: "sum(1, 2)",
    41: "first([3])",
    42: "id({id: 7})",
    43: "call(() => 5)",
    44: "twice(x => x + 1)(2)",
    45: "make(4)()",
    46: "positive(2)",
    56: "x",
    75: "page.tagName",
    76: "el.textContent",
    77: "el.textContent",
    78: "all.length",
    79: "document.title",
    81: "el.tagName",
    82: "document.body.lastChild.textContent",
    83: "document.body.firstChild.textContent",
    84: "document.body.className",
    85: "document.body.className",
    86: "document.body.className",
    87: "document.body.lang",
    88: "document.body.style.color",
    89: "document.body.dataset.city",
    95: "event.type",
    96: 'document.dispatchEvent(new Event("go"))',
    110: "3",
    111: "[1,2].length",
    80: "document.body.textContent",
    106: "load()",
    107: "load()",
    114: "new Trail()",
    115: "new Peak()",
  };
  const result = calls[i] ?? name ?? '"Done"';
  const actions: Record<number, string> = {
    2: 'console.log("Welcome");',
    19: 'if (false) console.log("Stop");',
    90: 'document.addEventListener("click", () => console.log("Clicked"));',
    91: 'document.addEventListener("input", e => console.log(e.target.value));',
    92: 'document.addEventListener("keydown", e => console.log(e.code));',
    93: 'document.addEventListener("submit", () => console.log("Sent"));',
    94: 'document.addEventListener("click", () => console.log("Click"));',
    97: 'document.addEventListener("click", fn);',
    98: 'document.addEventListener("focus", () => console.log("Focus"), true);',
    99: 'document.addEventListener("click", () => console.log("Once"), {once:true});',
    100: 'setTimeout(() => console.log("Bye"), 200);',
    102: "p.then(console.log);",
    103: "Promise.resolve(3).then(console.log);",
    104: 'Promise.reject("Error").catch(console.log);',
    105: 'Promise.resolve().finally(() => console.log("Finished"));',
    106: "load().then(console.log);",
    107: "load().then(console.log);",
    108: "p.then(console.log);",
    109: "p.then(console.log);",
    110: "for (let i=3; i<6; i++) console.log(i);",
    111: "for (const n of [3,4]) console.log(n);",
    113: 'try { JSON.parse("bad"); } catch (e) { console.log("Invalid"); }',
  };
  const extension = actions[i] ?? "console.log(" + result + ");";
  return {
    definition: js[i] + ".",
    starter: "",
    example: sample,
    tasks: ["Write " + sample, "Add " + extension],
    extension,
  };
}
