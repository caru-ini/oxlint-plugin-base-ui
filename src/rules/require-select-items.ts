import { defineRule, type Context, type ESTree } from "@oxlint/plugins";
import { partsWithin } from "../ancestors.ts";
import {
  attributeExpression,
  findVariable,
  getAttribute,
  hasSpread,
  mentionsBaseUi,
  resolvePart,
} from "../jsx.ts";

type Node = ESTree.Node;

export const requireSelectItems = defineRule({
  meta: {
    type: "problem",
    docs: { description: "Require `items` when `Select.Value` would show a raw value" },
    messages: {
      raw: "<Select.Value> shows the raw value ({{value}}) instead of the item's label ({{label}}). Pass `items` to <Select.Root> or a function as the children of <Select.Value>.",
    },
  },
  createOnce(context) {
    return {
      before: () => mentionsBaseUi(context),
      JSXElement(node) {
        const root = resolvePart(context, node);
        if (root?.name !== "Select.Root" || hasSpread(node)) return;
        if (getAttribute(node, "items") || getAttribute(node, "itemToStringLabel")) return;

        const parts = partsWithin(context, node, root);
        const values = parts.filter(
          ({ node: value, part }) =>
            part.name === "Select.Value" &&
            !hasSpread(value) &&
            !getAttribute(value, "children") &&
            !getAttribute(value, "render") &&
            meaningfulChildren(value).length === 0,
        );
        if (values.length === 0) return;

        for (const { node: text, part, ancestors } of parts) {
          if (part.name !== "Select.ItemText" || ancestors[0]?.name !== "Select.Item") continue;
          const mismatch = labelMismatch(context, text);
          if (!mismatch) continue;
          for (const { node: value } of values) {
            context.report({ node: value.openingElement.name, messageId: "raw", data: mismatch });
          }
          return;
        }
      },
    };
  },
});

function meaningfulChildren(element: ESTree.JSXElement): Node[] {
  return element.children.flatMap((child): Node[] => {
    if (child.type === "JSXText") return child.value.trim() ? [child] : [];
    if (child.type !== "JSXExpressionContainer") return [child];
    return child.expression.type === "JSXEmptyExpression" ? [] : [child.expression];
  });
}

/** The item's value and label when they are certain to differ. */
function labelMismatch(
  context: Context,
  text: ESTree.JSXElement,
): { value: string; label: string } | undefined {
  let item: Node | null = text.parent;
  while (item && !(item.type === "JSXElement" && resolvePart(context, item))) item = item.parent;
  const children = meaningfulChildren(text);
  const [label] = children;
  if (item?.type !== "JSXElement" || hasSpread(item) || !label || children.length > 1) return;
  const value = attributeExpression(getAttribute(item, "value"));
  if (!value) return;

  const shown = { value: context.sourceCode.getText(value), label: textOf(context, label) };
  const staticValue = staticString(value);
  const staticLabel = staticString(label);
  if (staticValue !== undefined && staticLabel !== undefined) {
    return staticValue === staticLabel ? undefined : shown;
  }
  return isSiblingField(context, value, label) ? shown : undefined;
}

function textOf(context: Context, node: Node): string {
  return context.sourceCode.getText(node).trim();
}

function staticString(node: Node): string | undefined {
  if (node.type === "JSXText") return node.value.trim().replace(/\s+/g, " ");
  return node.type === "Literal" && typeof node.value === "string" ? node.value : undefined;
}

/** `option.value` / `option.label`, or both taken from one destructured callback parameter. */
function isSiblingField(context: Context, value: Node, label: Node): boolean {
  if (value.type === "MemberExpression" && label.type === "MemberExpression") {
    return (
      textOf(context, value.object) === textOf(context, label.object) &&
      textOf(context, value.property) !== textOf(context, label.property)
    );
  }
  if (value.type !== "Identifier" || label.type !== "Identifier" || value.name === label.name) {
    return false;
  }
  const [from, to] = [value, label].map((node) => findVariable(context, node)?.defs[0]);
  if (from?.type !== "Parameter" || to?.type !== "Parameter" || from.node !== to.node) return false;
  const callback = from.node as Node;
  return (
    "params" in callback &&
    (callback.params as Node[]).some(
      (param) =>
        /^(Object|Array)Pattern$/.test(param.type) &&
        [from.name, to.name].every((name) => param.start <= name.start && name.end <= param.end),
    )
  );
}
