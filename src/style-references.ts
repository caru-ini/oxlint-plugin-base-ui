import type { Context, ESTree } from "@oxlint/plugins";
import { attributeExpression, getAttribute, walk } from "./jsx.ts";

export interface StaticText {
  node: ESTree.Node;
  /** Text with interpolations replaced by `\0`, so names touching one can be ignored. */
  text: string;
}

/** String literals inside an attribute, including arguments of helpers such as `cn()`. */
export function staticTexts(
  context: Context,
  element: ESTree.JSXElement,
  attribute: string,
): StaticText[] {
  const expression = attributeExpression(getAttribute(element, attribute));
  if (!expression) return [];
  const texts: StaticText[] = [];
  walk(context, expression, (node) => {
    if (node.type === "Literal" && typeof node.value === "string") {
      texts.push({ node, text: node.value });
    } else if (node.type === "TemplateLiteral") {
      texts.push({ node, text: node.quasis.map(({ value }) => value.cooked ?? "").join("\0") });
    }
  });
  return texts;
}

/** Splits a Tailwind class into its variants, ignoring colons inside brackets. */
function variantsOf(className: string): string[] {
  const parts = [""];
  let depth = 0;
  for (const char of className) {
    if (char === "[" || char === "(") depth++;
    if (char === "]" || char === ")") depth--;
    if (char === ":" && depth === 0) parts.push("");
    else parts[parts.length - 1] += char;
  }
  return parts.slice(0, -1);
}

export interface DataAttributeReference {
  name: string;
  /** `data-foo:` may also be a project-defined custom variant, `data-[foo]:` can not. */
  isExplicit: boolean;
}

/** `data-*` attributes a class list expects on the element that carries it. */
export function dataAttributeReferences(text: string): DataAttributeReference[] {
  return text.split(/\s+/).flatMap((className) => {
    if (className.includes("\0")) return [];
    const variants = variantsOf(className);
    // Child variants move the condition to another element.
    if (variants.some((variant) => /^\*{1,2}$|^\[.*[\s_>+~]/.test(variant))) return [];
    return variants.flatMap((variant): DataAttributeReference[] => {
      const explicit = /^(?:not-)?data-\[([\w-]+)/.exec(variant);
      if (explicit) return [{ name: `data-${explicit[1]}`, isExplicit: true }];
      const bare = /^(?:not-)?(data-[\w-]+)$/.exec(variant);
      if (bare) return [{ name: bare[1]!, isExplicit: false }];
      const selector = /^\[&((?:\[[^\]]+\])+)/.exec(variant)?.[1] ?? "";
      return [...selector.matchAll(/\[(data-[\w-]+)/g)].map((match) => ({
        name: match[1]!,
        isExplicit: true,
      }));
    });
  });
}

/** Custom properties read through `var(--x)`, `w-(--x)` or `w-[--x]`. */
export function cssVarReferences(text: string): string[] {
  const pattern = /(?:var\(\s*|-\((?:[\w-]+:)?|-\[(?:[\w-]+:)?)(--[\w-]+)(?!\0|[\w-])/g;
  return [...text.matchAll(pattern)].map((match) => match[1]!);
}

/** Custom properties assigned through `[--x:1px]` or a `"--x"` style key. */
export function cssVarDefinitions(text: string): string[] {
  return [...text.matchAll(/(?:^|[[;\s:])(--[\w-]+)(?=\s*:|$)/g)].map((match) => match[1]!);
}

/** Closest candidate within two edits, for "did you mean" hints. */
export function closestName(name: string, candidates: Iterable<string>): string | undefined {
  let best: string | undefined;
  let bestDistance = 3;
  for (const candidate of candidates) {
    const distance = editDistance(name, candidate);
    if (distance < bestDistance) [best, bestDistance] = [candidate, distance];
  }
  return best;
}

function editDistance(a: string, b: string): number {
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i++) {
    const current = [i];
    for (let j = 1; j <= b.length; j++) {
      const substitution = previous[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1);
      current[j] = Math.min(previous[j]! + 1, current[j - 1]! + 1, substitution);
    }
    previous = current;
  }
  return previous[b.length]!;
}
