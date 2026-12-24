import type { Context, ESTree } from "@oxlint/plugins";
import { components, type PartMetadata } from "./metadata.generated.ts";

type Node = ESTree.Node;

export interface Part {
  component: string;
  /** Empty for components without parts, such as `Button`. */
  part: string;
  /** Name shown in messages, independent of local import aliases. */
  name: string;
  metadata: PartMetadata;
}

export interface ImportedElement {
  source: string;
  path: string[];
}

type Scope = ReturnType<Context["sourceCode"]["getScope"]>;

export function findVariable(context: Context, node: Node & { name: string }) {
  let scope: Scope | null = context.sourceCode.getScope(node);
  while (scope && !scope.set.has(node.name)) scope = scope.upper;
  return scope?.set.get(node.name);
}

/** Resolves a JSX element to the import it comes from, following aliases and namespaces. */
export function resolveImport(
  context: Context,
  element: ESTree.JSXElement,
): ImportedElement | undefined {
  const members: string[] = [];
  let name: Node = element.openingElement.name;
  while (name.type === "JSXMemberExpression") {
    members.unshift(name.property.name);
    name = name.object;
  }
  if (name.type !== "JSXIdentifier") return;

  const definition = findVariable(context, name)?.defs[0];
  if (definition?.type !== "ImportBinding") return;
  if (definition.parent?.type !== "ImportDeclaration") return;

  const source = definition.parent.source.value;
  const specifier = definition.node;
  if (specifier.type === "ImportNamespaceSpecifier") return { source, path: members };
  if (specifier.type === "ImportDefaultSpecifier") return { source, path: ["default", ...members] };
  if (specifier.type !== "ImportSpecifier") return;
  const { imported } = specifier;
  const importedName = imported.type === "Literal" ? imported.value : imported.name;
  return { source, path: [importedName, ...members] };
}

export function resolvePart(context: Context, element: ESTree.JSXElement): Part | undefined {
  const imported = resolveImport(context, element);
  if (!imported || !/^@base-ui\/react(\/|$)/.test(imported.source)) return;
  const [component = "", part = "", ...rest] = imported.path;
  const metadata = components[component]?.[part];
  if (!metadata || rest.length > 0) return;
  return { component, part, name: part ? `${component}.${part}` : component, metadata };
}

/** For `before` hooks: skips files without Base UI, because visiting the AST from JS is slow. */
export function mentionsBaseUi(context: Context): boolean {
  return context.sourceCode.text.includes("@base-ui/react");
}

/** Tag name of a plain HTML/SVG element, `undefined` for components. */
export function intrinsicTag(element: ESTree.JSXElement): string | undefined {
  const { name } = element.openingElement;
  return name.type === "JSXIdentifier" && /^[a-z]/.test(name.name) ? name.name : undefined;
}

export function getAttribute(
  element: ESTree.JSXElement,
  name: string,
): ESTree.JSXAttribute | undefined {
  return element.openingElement.attributes.find(
    (attribute) =>
      attribute.type === "JSXAttribute" &&
      attribute.name.type === "JSXIdentifier" &&
      attribute.name.name === name,
  ) as ESTree.JSXAttribute | undefined;
}

export function hasSpread(element: ESTree.JSXElement): boolean {
  return element.openingElement.attributes.some(({ type }) => type === "JSXSpreadAttribute");
}

export function attributeExpression(attribute: ESTree.JSXAttribute | undefined): Node | undefined {
  const value = attribute?.value;
  return value?.type === "JSXExpressionContainer" ? value.expression : (value ?? undefined);
}

export type BooleanProp = "true" | "false" | "missing" | "unknown";

export function booleanProp(element: ESTree.JSXElement, name: string): BooleanProp {
  const attribute = getAttribute(element, name);
  if (!attribute) return hasSpread(element) ? "unknown" : "missing";
  if (!attribute.value) return "true";
  const expression = attributeExpression(attribute);
  if (expression?.type !== "Literal" || typeof expression.value !== "boolean") return "unknown";
  return expression.value ? "true" : "false";
}

export function isFunction(
  node: Node | null | undefined,
): node is ESTree.ArrowFunctionExpression | ESTree.Function {
  return node?.type === "ArrowFunctionExpression" || node?.type === "FunctionExpression";
}

/** Tags a `render` value can produce; `undefined` for anything but a plain element. */
export function renderedTags(render: ESTree.JSXAttribute): (string | undefined)[] {
  return renderedExpressions(attributeExpression(render)).map((item) =>
    item.type === "JSXElement" ? intrinsicTag(item) : undefined,
  );
}

/** Every expression a `render` value can evaluate to, looking through conditions and functions. */
export function renderedExpressions(node: Node | null | undefined): Node[] {
  if (!node) return [];
  switch (node.type) {
    case "ConditionalExpression":
      return [...renderedExpressions(node.consequent), ...renderedExpressions(node.alternate)];
    case "LogicalExpression":
      return [...renderedExpressions(node.left), ...renderedExpressions(node.right)];
    case "TSAsExpression":
    case "TSSatisfiesExpression":
    case "TSNonNullExpression":
      return renderedExpressions(node.expression);
    case "ArrowFunctionExpression":
    case "FunctionExpression":
      if (node.body?.type !== "BlockStatement") return renderedExpressions(node.body);
      return returnArguments(node.body).flatMap(renderedExpressions);
    default:
      return [node];
  }
}

function returnArguments(statement: Node | null | undefined): Node[] {
  switch (statement?.type) {
    case "BlockStatement":
      return statement.body.flatMap(returnArguments);
    case "IfStatement":
      return [...returnArguments(statement.consequent), ...returnArguments(statement.alternate)];
    case "SwitchStatement":
      return statement.cases.flatMap(({ consequent }) => consequent.flatMap(returnArguments));
    case "ReturnStatement":
      return statement.argument ? [statement.argument] : [];
    default:
      return [];
  }
}

export function isAnimatePresence(context: Context, element: ESTree.JSXElement): boolean {
  const imported = resolveImport(context, element);
  return (
    imported !== undefined &&
    isMotionSource(imported.source) &&
    imported.path.join(".") === "AnimatePresence"
  );
}

export function isMotionSource(source: string): boolean {
  return /^(motion\/react(-client|-m)?|framer-motion(\/.+)?)$/.test(source);
}

/** Visits `node` and its descendants; returning `false` skips the children. */
export function walk(context: Context, node: Node, visit: (node: Node) => boolean | void): void {
  if (visit(node) === false) return;
  for (const key of context.sourceCode.visitorKeys[node.type] ?? []) {
    const child = (node as unknown as Record<string, Node | (Node | null)[] | null>)[key];
    for (const item of Array.isArray(child) ? child : [child]) {
      if (item) walk(context, item, visit);
    }
  }
}
