import { defineRule } from "@oxlint/plugins";
import { partsWithin } from "../ancestors.ts";
import { mentionsBaseUi, resolvePart } from "../jsx.ts";

export const noComboboxLabelForInput = defineRule({
  meta: {
    type: "problem",
    docs: { description: "Disallow `Combobox.Label` when `Combobox.Input` is the form control" },
    messages: {
      label:
        "<Combobox.Label> only labels <Combobox.Trigger>, not <Combobox.Input>. Use a native <label> or <Field.Label>.",
    },
  },
  createOnce(context) {
    return {
      before: () => mentionsBaseUi(context),
      JSXElement(node) {
        const root = resolvePart(context, node);
        if (root?.name !== "Combobox.Root") return;
        const parts = partsWithin(context, node, root);
        const hasOuterInput = parts.some(
          ({ part, ancestors }) =>
            part.name === "Combobox.Input" &&
            !ancestors.some(({ name }) => name === "Combobox.Popup"),
        );
        if (!hasOuterInput) return;
        for (const { node: label, part } of parts) {
          if (part.name !== "Combobox.Label") continue;
          context.report({ node: label.openingElement.name, messageId: "label" });
        }
      },
    };
  },
});
