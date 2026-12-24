import { defineRule, type Context, type ESTree } from "@oxlint/plugins";
import {
  attributeExpression,
  findVariable,
  isFunction,
  mentionsBaseUi,
  resolvePart,
  walk,
} from "../jsx.ts";

type Node = ESTree.Node;

export const noCancelAfterAwait = defineRule({
  meta: {
    type: "problem",
    docs: { description: "Disallow `eventDetails.cancel()` once the change has been applied" },
    messages: {
      late: "`{{name}}.cancel()` has no effect here: Base UI applies the change as soon as the handler first waits. Cancel before waiting, or control the state and update it afterwards.",
    },
  },
  createOnce(context) {
    let reported: Set<Node>;

    return {
      before() {
        reported = new Set();
        return mentionsBaseUi(context);
      },
      JSXElement(node) {
        for (const attribute of node.openingElement.attributes) {
          if (attribute.type !== "JSXAttribute" || attribute.name.type !== "JSXIdentifier")
            continue;
          if (!/^on\w+Change$/.test(attribute.name.name)) continue;
          const handler = resolveFunction(context, attributeExpression(attribute));
          const details = handler?.params[1];
          if (!handler || details?.type !== "Identifier" || !resolvePart(context, node)) continue;

          const variable = context.sourceCode
            .getDeclaredVariables(handler)
            .find(({ name }) => name === details.name);
          for (const { identifier } of variable?.references ?? []) {
            const call = cancelCall(identifier as Node);
            if (!call || reported.has(call) || !runsLate(context, call, handler)) continue;
            reported.add(call);
            context.report({ node: call, messageId: "late", data: { name: details.name } });
          }
        }
      },
    };
  },
});

type FunctionNode = ESTree.ArrowFunctionExpression | ESTree.Function;

function resolveFunction(context: Context, node: Node | undefined): FunctionNode | undefined {
  if (isFunction(node)) return node;
  if (node?.type === "CallExpression") {
    const isUseCallback = /^(React\.)?useCallback$/.test(context.sourceCode.getText(node.callee));
    return isUseCallback ? resolveFunction(context, node.arguments[0]) : undefined;
  }
  if (node?.type !== "Identifier") return;
  const definition = findVariable(context, node)?.defs[0];
  if (definition?.type === "FunctionName") return definition.node as FunctionNode;
  if (definition?.node.type !== "VariableDeclarator") return;
  const { init } = definition.node;
  return init && init.type !== "Identifier" ? resolveFunction(context, init) : undefined;
}

function cancelCall(identifier: Node): Node | undefined {
  const member = identifier.parent;
  if (member?.type !== "MemberExpression" || member.object !== identifier) return;
  if (member.property.type !== "Identifier" || member.property.name !== "cancel") return;
  const call = member.parent;
  return call?.type === "CallExpression" && call.callee === member ? call : undefined;
}

/** Whether every path to `node` waits first; an `await` in another branch does not count. */
function runsLate(context: Context, node: Node, handler: Node): boolean {
  let child = node;
  let parent = node.parent;
  while (parent && child !== handler) {
    if (isFunction(child)) {
      return (
        parent.type === "CallExpression" &&
        parent.callee.type === "MemberExpression" &&
        /^(then|catch|finally)$/.test(context.sourceCode.getText(parent.callee.property))
      );
    }
    if (awaitsBefore(context, parent, child)) return true;
    child = parent;
    parent = parent.parent;
  }
  return false;
}

function awaitsBefore(context: Context, parent: Node, child: Node): boolean {
  switch (parent.type) {
    case "BlockStatement":
      return parent.body
        .slice(0, parent.body.indexOf(child as ESTree.Statement))
        .some((statement) => alwaysAwaits(context, statement));
    case "IfStatement":
    case "ConditionalExpression":
      return (
        child !== parent.test && alwaysAwaits(context, parent.test, child === parent.consequent)
      );
    case "LogicalExpression":
      return (
        child === parent.right && alwaysAwaits(context, parent.left, outcomeBeforeRight(parent))
      );
    default:
      return false;
  }
}

/** What the left side evaluated to when the right side of `&&` / `||` runs. */
function outcomeBeforeRight({ operator }: ESTree.LogicalExpression): boolean | undefined {
  return operator === "??" ? undefined : operator === "&&";
}

/** `outcome` is the known truthiness of `node`: a truthy `a && b` has evaluated `b` as well. */
function alwaysAwaits(context: Context, node: Node, outcome?: boolean): boolean {
  if (node.type === "UnaryExpression" && node.operator === "!") {
    return alwaysAwaits(context, node.argument, outcome === undefined ? undefined : !outcome);
  }
  if (node.type === "LogicalExpression") {
    const ranRight = outcome !== undefined && outcome === outcomeBeforeRight(node);
    return (
      alwaysAwaits(context, node.left) || (ranRight && alwaysAwaits(context, node.right, outcome))
    );
  }

  let found = false;
  walk(context, node, (item) => {
    if (found || item.type === "FunctionDeclaration" || isFunction(item)) return false;
    switch (item.type) {
      case "AwaitExpression":
        found = true;
        return false;
      case "IfStatement":
      case "ConditionalExpression":
        found = alwaysAwaits(context, item.test);
        return false;
      case "LogicalExpression":
        found = alwaysAwaits(context, item);
        return false;
      case "ForStatement":
      case "ForInStatement":
      case "ForOfStatement":
      case "WhileStatement":
      case "SwitchStatement":
      case "TryStatement":
        return false;
    }
  });
  return found;
}
