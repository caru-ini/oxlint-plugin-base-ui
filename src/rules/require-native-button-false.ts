import { defineRule } from "@oxlint/plugins";
import { booleanProp, getAttribute, mentionsBaseUi, renderedTags, resolvePart } from "../jsx.ts";

export const requireNativeButtonFalse = defineRule({
  meta: {
    type: "problem",
    docs: {
      description:
        "Require `nativeButton={false}` when a part that renders a `<button>` is rendered as another tag",
    },
    fixable: "code",
    messages: {
      missing:
        "<{{part}}> expects a native <button> but `render` returns <{{tag}}>. Add `nativeButton={false}` so Base UI adds the button role and keyboard handling.",
      link: "<Button> must not render a link. Style the <a> element directly instead of using <Button>.",
    },
  },
  createOnce(context) {
    return {
      before: () => mentionsBaseUi(context),
      JSXElement(node) {
        const render = getAttribute(node, "render");
        if (!render) return;
        const part = resolvePart(context, node);
        if (!part?.metadata.nativeButton) return;

        const nativeButton = booleanProp(node, "nativeButton");
        if (nativeButton === "false" || nativeButton === "unknown") return;

        const tags = renderedTags(render);
        const tag = tags.find((name) => name !== undefined && name !== "button");
        if (!tag) return;

        // `nativeButton={false}` would turn the link into `role="button"`, which the docs forbid.
        if (part.name === "Button" && tag === "a") {
          context.report({ node: render, messageId: "link" });
          return;
        }

        const canFix = tags.every((name) => name !== undefined && name !== "button");
        context.report({
          node: render,
          messageId: "missing",
          data: { part: part.name, tag },
          fix: canFix
            ? (fixer) => {
                const existing = getAttribute(node, "nativeButton");
                return existing
                  ? fixer.replaceText(existing, "nativeButton={false}")
                  : fixer.insertTextAfter(render, " nativeButton={false}");
              }
            : undefined,
        });
      },
    };
  },
});
