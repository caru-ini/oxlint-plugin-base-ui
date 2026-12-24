import { defineRule } from "@oxlint/plugins";
import { booleanProp, getAttribute, mentionsBaseUi, renderedTags, resolvePart } from "../jsx.ts";

export const requireNativeButtonTrue = defineRule({
  meta: {
    type: "problem",
    docs: { description: "Require `nativeButton` when a part is rendered as a native `<button>`" },
    fixable: "code",
    messages: {
      missing:
        "<{{part}}> is rendered as a native <button> while `nativeButton` is false, so Base UI adds attributes and key handlers meant for other elements. Set `nativeButton`.",
    },
  },
  createOnce(context) {
    return {
      before: () => mentionsBaseUi(context),
      JSXElement(node) {
        const render = getAttribute(node, "render");
        if (!render) return;
        const part = resolvePart(context, node);
        if (part?.metadata.nativeButton === undefined) return;

        const nativeButton = booleanProp(node, "nativeButton");
        const isNonNative =
          nativeButton === "false" || (nativeButton === "missing" && !part.metadata.nativeButton);
        const tags = renderedTags(render);
        if (!isNonNative || !tags.includes("button")) return;

        const canFix = tags.every((tag) => tag === "button");
        context.report({
          node: render,
          messageId: "missing",
          data: { part: part.name },
          fix: canFix
            ? (fixer) => {
                const existing = getAttribute(node, "nativeButton");
                return existing
                  ? fixer.replaceText(existing, "nativeButton")
                  : fixer.insertTextAfter(render, " nativeButton");
              }
            : undefined,
        });
      },
    };
  },
});
