import { defineRule, type Context, type ESTree } from "@oxlint/plugins";
import {
  attributeExpression,
  getAttribute,
  intrinsicTag,
  isMotionSource,
  mentionsBaseUi,
  renderedExpressions,
  resolveImport,
  resolvePart,
} from "../jsx.ts";
import { components } from "../metadata.generated.ts";
import { closestName, dataAttributeReferences, staticTexts } from "../style-references.ts";

const allAttributes = new Set(
  Object.values(components).flatMap((parts) =>
    Object.values(parts).flatMap(({ attributes }) => attributes),
  ),
);

export const noUnknownDataAttributes = defineRule({
  meta: {
    type: "problem",
    docs: { description: "Disallow styling a part by a `data-*` attribute it never sets" },
    messages: {
      unknown: "<{{part}}> never sets `{{name}}`, so this style never applies.{{hint}}",
    },
  },
  createOnce(context) {
    return {
      before: () => mentionsBaseUi(context),
      JSXElement(node) {
        if (!getAttribute(node, "className")) return;
        const part = resolvePart(context, node);
        if (!part) return;
        const available = availableAttributes(context, node);
        if (!available) return;

        for (const { node: literal, text } of staticTexts(context, node, "className")) {
          const reported = new Set<string>();
          for (const { name, isExplicit } of dataAttributeReferences(text)) {
            if (available.has(name) || reported.has(name) || name.startsWith("data-base-ui-")) {
              continue;
            }
            const suggestion = closestName(name, part.metadata.attributes);
            if (!isExplicit && !suggestion && !allAttributes.has(name)) continue;
            reported.add(name);
            context.report({
              node: literal,
              messageId: "unknown",
              data: { part: part.name, name, hint: hintFor(part.metadata.attributes, suggestion) },
            });
          }
        }
      },
    };
  },
});

function hintFor(attributes: string[], suggestion: string | undefined): string {
  if (suggestion) return ` Did you mean \`${suggestion}\`?`;
  return attributes.length > 0 ? ` Available: ${attributes.join(", ")}.` : "";
}

/**
 * Attributes that can end up on the DOM element of `element`, or `undefined` when a custom
 * component takes part in rendering it and may add its own.
 */
function availableAttributes(
  context: Context,
  element: ESTree.JSXElement,
): Set<string> | undefined {
  // `render` merges a whole chain of elements into one DOM node, so start from the outermost.
  let outermost = element;
  for (;;) {
    let node: ESTree.Node = outermost.parent;
    while (node.type !== "JSXAttribute") {
      if (node.type === "JSXElement" || node.type === "JSXFragment" || node.type === "Program") {
        return collectAttributes(context, outermost);
      }
      node = node.parent!;
    }
    const owner: ESTree.Node = node.parent.parent!;
    if (owner.type !== "JSXElement" || getAttribute(owner, "render") !== node) return;
    outermost = owner;
  }
}

function collectAttributes(context: Context, element: ESTree.JSXElement): Set<string> | undefined {
  const part = resolvePart(context, element);
  const isPlain =
    part || intrinsicTag(element) || isMotionSource(resolveImport(context, element)?.source ?? "");
  if (!isPlain) return;

  const names = new Set(part?.metadata.attributes);
  for (const attribute of element.openingElement.attributes) {
    if (attribute.type === "JSXAttribute" && attribute.name.type === "JSXIdentifier") {
      names.add(attribute.name.name);
    }
  }
  if (!part) return names;
  for (const rendered of renderedExpressions(
    attributeExpression(getAttribute(element, "render")),
  )) {
    if (rendered.type !== "JSXElement") return;
    const nested = collectAttributes(context, rendered);
    if (!nested) return;
    for (const name of nested) names.add(name);
  }
  return names;
}
