import { snippetCompletion, type CompletionContext } from "@codemirror/autocomplete";
import { htmlCompletionSource } from "@codemirror/lang-html";
import { syntaxTree } from "@codemirror/language";
import { htmlTags, voidTags } from "./code-diagnostics";

// Only replace an actual opening tag prefix. Attribute and closing-tag
// completions stay with CodeMirror's context-aware HTML source.
export function pairedHTMLCompletion(context: CompletionContext) {
  const match = context.matchBefore(/<[a-zA-Z][a-zA-Z0-9:-]*$|<$/);
  if (!match) return htmlCompletionSource(context);
  let isTag = false;
  for (let node = syntaxTree(context.state).resolveInner(context.pos, -1); node; node = node.parent!) {
    if (["OpenTag", "SelfClosingTag", "StartTag", "TagName"].includes(node.name)) isTag = true;
    if (["Attribute", "AttributeValue", "Comment", "Script", "StyleSheet", "Text"].includes(node.name)) {
      if (!isTag) return htmlCompletionSource(context);
      break;
    }
    if (node.name === "Element" || node.name === "Document") break;
  }
  if (!isTag && match.text !== "<") return htmlCompletionSource(context);
  const prefix = match.text.slice(1).toLowerCase();
  const options = htmlTags.filter(tag => tag.startsWith(prefix)).map(tag => snippetCompletion(
    voidTags.has(tag) ? "<" + tag + (tag === "img" ? ' src="${}" alt="${}"' : "") + ">" : "<" + tag + ">${}</" + tag + ">",
    { label: "<" + tag + ">", displayLabel: tag, type: "type", detail: voidTags.has(tag) ? "HTML element" : "Paired tag" }
  ));
  return options.length ? { from: match.from, options, validFor: /^<[\w:-]*$/ } : null;
}
