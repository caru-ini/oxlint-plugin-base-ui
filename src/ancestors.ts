import type { Context, ESTree } from "@oxlint/plugins";
import {
  getAttribute,
  intrinsicTag,
  isFunction,
  isMotionSource,
  resolveImport,
  resolvePart,
  walk,
  type Part,
} from "./jsx.ts";

type Node = ESTree.Node;

export interface AncestorChain {
  /** Base UI parts around the element, nearest first. */
  parts: Part[];
  /** Outermost node of the JSX tree that could be followed. */
  top: Node;
  /**
   * `false` when the chain stopped at something that may render its own Base UI parts, such as
   * a custom component, so nothing can be concluded about what lies beyond.
   */
  complete: boolean;
}

/** Collects the Base UI parts that are certain to wrap `element` at runtime. */
export function ancestorChain(context: Context, element: ESTree.JSXElement): AncestorChain {
  const parts: Part[] = [];
  let top: Node = element;
  let node: Node | null = element.parent;

  while (node) {
    switch (node.type) {
      case "JSXElement": {
        const part = resolvePart(context, node);
        if (part) parts.push(part);
        else if (!isTransparent(context, node)) return { parts, top, complete: false };
        top = node;
        break;
      }
      case "JSXAttribute": {
        const owner: Node = node.parent.parent!;
        if (owner.type !== "JSXElement" || getAttribute(owner, "render") !== node) {
          return { parts, top, complete: false };
        }
        // The owner is handled by the `JSXElement` case, which rejects custom components.
        node = owner;
        continue;
      }
      case "JSXFragment":
        top = node;
        break;
      case "JSXExpressionContainer":
      case "ConditionalExpression":
      case "LogicalExpression":
      case "TSAsExpression":
      case "TSSatisfiesExpression":
      case "TSNonNullExpression":
      case "ReturnStatement":
      case "BlockStatement":
      case "IfStatement":
        break;
      case "ArrowFunctionExpression":
      case "FunctionExpression":
        if (node.parent?.type === "JSXExpressionContainer") break;
        if (!isIteratorCallback(node)) return { parts, top, complete: true };
        node = node.parent;
        break;
      case "FunctionDeclaration":
      case "VariableDeclarator":
      case "ExpressionStatement":
      case "ExportDefaultDeclaration":
        return { parts, top, complete: true };
      default:
        return { parts, top, complete: false };
    }
    node = node!.parent;
  }
  return { parts, top, complete: true };
}

/** Base UI parts below `root` that are certain to belong to it, not to a nested root. */
export function partsWithin(
  context: Context,
  root: ESTree.JSXElement,
  rootPart: Part,
): { node: ESTree.JSXElement; part: Part; ancestors: Part[] }[] {
  const found: ReturnType<typeof partsWithin> = [];
  walk(context, root, (node) => {
    if (node === root || node.type !== "JSXElement") return;
    const part = resolvePart(context, node);
    if (part?.name === rootPart.name) return false;
    if (!part) return;
    const { parts } = ancestorChain(context, node);
    const end = parts.findIndex(({ name }) => name === rootPart.name);
    if (end !== -1) found.push({ node, part, ancestors: parts.slice(0, end) });
  });
  return found;
}

function isTransparent(context: Context, element: ESTree.JSXElement): boolean {
  if (intrinsicTag(element)) return true;
  const source = resolveImport(context, element)?.source;
  return source !== undefined && (source === "react" || isMotionSource(source));
}

function isIteratorCallback(node: Node): boolean {
  const call = node.parent;
  return (
    isFunction(node) &&
    call?.type === "CallExpression" &&
    call.callee.type === "MemberExpression" &&
    call.callee.property.type === "Identifier" &&
    /^(map|flatMap)$/.test(call.callee.property.name)
  );
}
