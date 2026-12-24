import { defineRule, type Context, type ESTree } from "@oxlint/plugins";
import {
  attributeExpression,
  booleanProp,
  getAttribute,
  mentionsBaseUi,
  renderedExpressions,
  resolveImport,
  resolvePart,
} from "../jsx.ts";

export const requireKeepMountedForLazyAvatar = defineRule({
  meta: {
    type: "problem",
    docs: {
      description: 'Require `keepMounted` on `Avatar.Image` with `loading="lazy"` or `next/image`',
    },
    hasSuggestions: true,
    messages: {
      lazy: 'Without `keepMounted`, <Avatar.Image> preloads `src` before rendering, so `loading="lazy"` has no effect. Add `keepMounted`.',
      nextImage:
        "Without `keepMounted`, <Avatar.Image> preloads the raw `src` instead of the URL `next/image` serves. Add `keepMounted`.",
      addKeepMounted: "Add `keepMounted` and stack the image on top of the fallback with CSS.",
    },
  },
  createOnce(context) {
    return {
      before: () => mentionsBaseUi(context),
      JSXElement(node) {
        if (resolvePart(context, node)?.name !== "Avatar.Image") return;
        const keepMounted = booleanProp(node, "keepMounted");
        if (keepMounted === "true" || keepMounted === "unknown") return;

        const rendered = renderedExpressions(
          attributeExpression(getAttribute(node, "render")),
        ).filter((item) => item.type === "JSXElement");
        const messageId = rendered.some((element) => isNextImage(context, element))
          ? "nextImage"
          : [node, ...rendered].some(isLazy)
            ? "lazy"
            : undefined;
        if (!messageId) return;

        const { name } = node.openingElement;
        context.report({
          node: name,
          messageId,
          // Not an autofix: the image and the fallback are then in the DOM together and need CSS.
          suggest: [
            {
              messageId: "addKeepMounted",
              fix(fixer) {
                const existing = getAttribute(node, "keepMounted");
                return existing
                  ? fixer.replaceText(existing, "keepMounted")
                  : fixer.insertTextAfter(name, " keepMounted");
              },
            },
          ],
        });
      },
    };
  },
});

function isNextImage(context: Context, element: ESTree.JSXElement): boolean {
  const imported = resolveImport(context, element);
  return imported?.source === "next/image" && imported.path.join(".") === "default";
}

function isLazy(element: ESTree.JSXElement): boolean {
  const loading = attributeExpression(getAttribute(element, "loading"));
  return loading?.type === "Literal" && loading.value === "lazy";
}
