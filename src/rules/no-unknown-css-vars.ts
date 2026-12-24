import { defineRule } from "@oxlint/plugins";
import { mentionsBaseUi, resolvePart } from "../jsx.ts";
import { components } from "../metadata.generated.ts";
import {
  closestName,
  cssVarDefinitions,
  cssVarReferences,
  staticTexts,
} from "../style-references.ts";

const varsByComponent = new Map(
  Object.entries(components).map(([component, parts]) => [
    component,
    new Set(Object.values(parts).flatMap(({ cssVars }) => cssVars)),
  ]),
);
const allVars = new Set([...varsByComponent.values()].flatMap((vars) => [...vars]));

/** Rendered in a portal, so they can not inherit variables from the surrounding components. */
const portaledParts = new Set(["Positioner", "Popup", "Backdrop"]);

export const noUnknownCssVars = defineRule({
  meta: {
    type: "problem",
    docs: { description: "Disallow Base UI CSS variables that the component does not provide" },
    messages: {
      typo: "Base UI has no CSS variable `{{name}}`. Did you mean `{{suggestion}}`?",
      unavailable: "{{component}} does not provide `{{name}}`, so it is undefined here.{{hint}}",
    },
  },
  createOnce(context) {
    return {
      before: () => mentionsBaseUi(context),
      JSXElement(node) {
        const part = resolvePart(context, node);
        if (!part) return;
        const texts = [
          ...staticTexts(context, node, "className"),
          ...staticTexts(context, node, "style"),
        ];
        const defined = new Set(texts.flatMap(({ text }) => cssVarDefinitions(text)));
        const provided = varsByComponent.get(part.component)!;
        const isPortaled = portaledParts.has(part.part) && "Portal" in components[part.component]!;

        for (const { node: literal, text } of texts) {
          for (const name of new Set(cssVarReferences(text))) {
            if (provided.has(name) || defined.has(name)) continue;
            if (allVars.has(name)) {
              if (!isPortaled) continue;
              context.report({
                node: literal,
                messageId: "unavailable",
                data: {
                  component: part.component,
                  name,
                  hint: provided.size > 0 ? ` Available: ${[...provided].join(", ")}.` : "",
                },
              });
              continue;
            }
            // Other names are most likely the project's own variables.
            const suggestion = closestName(name, provided);
            if (!suggestion) continue;
            context.report({ node: literal, messageId: "typo", data: { name, suggestion } });
          }
        }
      },
    };
  },
});
