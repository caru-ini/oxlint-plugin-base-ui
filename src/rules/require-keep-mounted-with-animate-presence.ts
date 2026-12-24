import { defineRule, type Context, type ESTree } from "@oxlint/plugins";
import {
  booleanProp,
  getAttribute,
  isAnimatePresence,
  mentionsBaseUi,
  resolvePart,
  walk,
  type Part,
} from "../jsx.ts";

export const requireKeepMountedWithAnimatePresence = defineRule({
  meta: {
    type: "problem",
    docs: { description: "Require `keepMounted` on portals animated with `<AnimatePresence>`" },
    fixable: "code",
    messages: {
      missing:
        "<{{part}}> is animated with <AnimatePresence> but lacks `keepMounted`, so Base UI can remove the popup before its exit animation has played.",
    },
  },
  createOnce(context) {
    return {
      before: () => mentionsBaseUi(context),
      JSXElement(node) {
        const part = resolvePart(context, node);
        // Select has no `keepMounted`: it stays mounted by itself after the first interaction.
        if (part?.part !== "Portal" || part.component === "Select" || part.component === "Toast") {
          return;
        }
        const keepMounted = booleanProp(node, "keepMounted");
        if (keepMounted === "true" || keepMounted === "unknown") return;
        if (!isPresenceChild(context, node) && !containsPresence(context, node, part)) return;

        const { name } = node.openingElement;
        context.report({
          node: name,
          messageId: "missing",
          data: { part: part.name },
          fix(fixer) {
            const existing = getAttribute(node, "keepMounted");
            return existing
              ? fixer.replaceText(existing, "keepMounted")
              : fixer.insertTextAfter(name, " keepMounted");
          },
        });
      },
    };
  },
});

/** `<AnimatePresence>` only tracks its direct children, so deeper portals are unrelated to it. */
function isPresenceChild(context: Context, element: ESTree.JSXElement): boolean {
  let node: ESTree.Node = element.parent;
  while (
    node.type === "JSXExpressionContainer" ||
    node.type === "LogicalExpression" ||
    node.type === "ConditionalExpression"
  ) {
    node = node.parent;
  }
  return node.type === "JSXElement" && isAnimatePresence(context, node);
}

function containsPresence(context: Context, portal: ESTree.JSXElement, owner: Part): boolean {
  let found = false;
  walk(context, portal, (node) => {
    if (found || node === portal || node.type !== "JSXElement") return !found;
    const part = resolvePart(context, node);
    if (part?.component === owner.component) found = isPresenceChild(context, node);
    // Stop at the popup: an `<AnimatePresence>` in its content animates something else.
    return !found && part === undefined;
  });
  return found;
}
