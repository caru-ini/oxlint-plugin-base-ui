import { defineRule, type Context, type ESTree } from "@oxlint/plugins";
import {
  attributeExpression,
  getAttribute,
  isFunction,
  mentionsBaseUi,
  renderedExpressions,
  resolvePart,
} from "../jsx.ts";

type Param = ESTree.ParamPattern;

export const renderFunctionSpreadProps = defineRule({
  meta: {
    type: "problem",
    docs: { description: "Require `render` functions to pass the received props on" },
    messages: {
      missing:
        "The `render` function of <{{part}}> drops the props it receives, so event handlers, ARIA attributes and the ref are lost. Spread them on the returned element.",
      partial:
        "The `render` function of <{{part}}> only uses some of the props it receives. Spread the rest on the returned element.",
    },
  },
  createOnce(context) {
    return {
      before: () => mentionsBaseUi(context),
      JSXElement(node) {
        const render = getAttribute(node, "render");
        const callback = attributeExpression(render);
        if (!isFunction(callback)) return;
        const part = resolvePart(context, node);
        if (!part) return;
        if (!renderedExpressions(callback).some(({ type }) => type === "JSXElement")) return;

        const usage = propsUsage(context, callback, callback.params[0]);
        if (usage === "forwarded") return;
        context.report({
          node: callback.params[0] ?? callback,
          messageId: usage === "unused" ? "missing" : "partial",
          data: { part: part.name },
        });
      },
    };
  },
});

function propsUsage(
  context: Context,
  callback: ESTree.Node,
  param: Param | undefined,
): "forwarded" | "partial" | "unused" {
  if (!param) return usesArguments(context, callback) ? "forwarded" : "unused";

  let target: ESTree.Node = param;
  if (target.type === "RestElement") return "forwarded";
  if (target.type === "AssignmentPattern") target = target.left;
  let isRest = false;
  if (target.type === "ObjectPattern") {
    const rest = target.properties.find(({ type }) => type === "RestElement");
    if (rest?.type !== "RestElement") return target.properties.length > 0 ? "partial" : "unused";
    target = rest.argument;
    isRest = true;
  }
  if (target.type !== "Identifier") return "forwarded";

  const { name } = target;
  const variable = context.sourceCode
    .getDeclaredVariables(callback)
    .find((candidate) => candidate.name === name);
  const references = variable?.references ?? [];
  if (references.length === 0) return isRest ? "partial" : "unused";

  // Anything but `props.x` may hand the whole object on (spread, call argument, assignment).
  const isForwarded = references.some(({ identifier }) => {
    const parent = identifier.parent;
    return !(
      parent.type === "MemberExpression" &&
      (parent.object as ESTree.Node) === (identifier as ESTree.Node)
    );
  });
  return isForwarded ? "forwarded" : "partial";
}

function usesArguments(context: Context, callback: ESTree.Node): boolean {
  return (
    callback.type === "FunctionExpression" &&
    /\barguments\b/.test(context.sourceCode.getText(callback))
  );
}
