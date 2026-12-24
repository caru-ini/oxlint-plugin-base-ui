import { defineRule } from "@oxlint/plugins";
import { partsWithin } from "../ancestors.ts";
import { getAttribute, hasSpread, mentionsBaseUi, resolvePart } from "../jsx.ts";

const groupValueProps = ["value", "defaultValue", "onValueChange"];

export const requireToggleValue = defineRule({
  meta: {
    type: "problem",
    docs: { description: "Require `value` on toggles in a `ToggleGroup` whose value is used" },
    messages: {
      missing:
        "<Toggle> has no `value`, so <ToggleGroup> identifies it by a generated id that never matches your values. Add `value`.",
    },
  },
  createOnce(context) {
    return {
      before: () => mentionsBaseUi(context),
      JSXElement(node) {
        const group = resolvePart(context, node);
        if (group?.name !== "ToggleGroup") return;
        if (!groupValueProps.some((name) => getAttribute(node, name))) return;
        for (const { node: toggle, part } of partsWithin(context, node, group)) {
          if (part.name !== "Toggle" || getAttribute(toggle, "value") || hasSpread(toggle))
            continue;
          context.report({ node: toggle.openingElement.name, messageId: "missing" });
        }
      },
    };
  },
});
