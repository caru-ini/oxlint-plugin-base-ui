import { defineRule, type Context, type ESTree } from "@oxlint/plugins";
import {
  attributeExpression,
  findVariable,
  getAttribute,
  isFunction,
  mentionsBaseUi,
  resolvePart,
} from "../jsx.ts";

export const noComponentAsRender = defineRule({
  meta: {
    type: "problem",
    docs: { description: "Disallow passing a component itself to `render`" },
    hasSuggestions: true,
    messages: {
      component:
        "<{{part}}> calls `render` as a plain function, so the hooks of {{name}} belong to the part and can break when `render` changes. Pass an element: `render={<{{name}} />}`.",
      useElement: "Pass `<{{name}} />` instead.",
    },
  },
  createOnce(context) {
    return {
      before: () => mentionsBaseUi(context),
      JSXElement(node) {
        const value = attributeExpression(getAttribute(node, "render"));
        if (!value || !isComponentReference(context, value)) return;
        const part = resolvePart(context, node);
        if (!part) return;
        const name = context.sourceCode.getText(value);
        context.report({
          node: value,
          messageId: "component",
          data: { part: part.name, name },
          suggest: [
            {
              messageId: "useElement",
              data: { name },
              fix: (fixer) => fixer.replaceText(value, `<${name} />`),
            },
          ],
        });
      },
    };
  },
});

function isComponentReference(context: Context, value: ESTree.Node): boolean {
  let root = value;
  let name: string | undefined;
  while (root.type === "MemberExpression") {
    if (root.computed || root.property.type !== "Identifier") return false;
    name ??= root.property.name;
    root = root.object;
  }
  if (root.type !== "Identifier") return false;
  name ??= root.name;
  // The same naming check as the warning Base UI logs.
  if (!/^[A-Z]/.test(name) || !/[a-z]/.test(name)) return false;

  const definition = findVariable(context, root)?.defs[0];
  if (definition?.type === "ImportBinding") return true;
  if (root !== value) return false;
  if (definition?.type === "FunctionName") return true;
  return definition?.node.type === "VariableDeclarator" && isFunction(definition.node.init);
}
