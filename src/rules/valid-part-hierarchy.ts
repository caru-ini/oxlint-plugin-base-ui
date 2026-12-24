import { defineRule, type ESTree } from "@oxlint/plugins";
import { ancestorChain, type AncestorChain } from "../ancestors.ts";
import { getAttribute, hasSpread, mentionsBaseUi, resolvePart, type Part } from "../jsx.ts";
import { rootOf, requirementOf } from "../hierarchy.ts";

interface PartElement {
  node: ESTree.JSXElement;
  part: Part;
  chain: AncestorChain;
}

export const validPartHierarchy = defineRule({
  meta: {
    type: "problem",
    docs: { description: "Require Base UI parts to be nested as described in their anatomy" },
    messages: {
      missingParent:
        "<{{part}}> must be placed inside {{parents}}. Base UI throws at runtime when that part is missing.",
      anatomy: "<{{part}}> must be placed inside {{parents}} according to the component's anatomy.",
      outsideRoot:
        "<{{part}}> is outside <{{root}}> and has no `handle`. Base UI throws at runtime.",
      outsideRootNoHandle: "<{{part}}> is outside <{{root}}>. Base UI throws at runtime.",
    },
  },
  createOnce(context) {
    let roots: PartElement[];
    let detached: PartElement[];

    return {
      before() {
        roots = [];
        detached = [];
        return mentionsBaseUi(context);
      },
      JSXElement(node) {
        const part = resolvePart(context, node);
        if (!part) return;
        const chain = ancestorChain(context, node);
        const family = chain.parts.filter(({ component }) => component === part.component);

        const requirement = requirementOf(part);
        if (requirement) {
          for (const ancestor of family) {
            if (requirement.parents.includes(ancestor.part)) return;
            if (!requirement.boundaries.has(ancestor.part)) continue;
            const isOptional = family.some(({ part }) => part === requirement.throwsWithout);
            context.report({
              node: node.openingElement.name,
              messageId: isOptional ? "anatomy" : "missingParent",
              data: {
                part: part.name,
                parents: requirement.parents
                  .map((parent) => `<${part.component}.${parent}>`)
                  .join(" or "),
              },
            });
            return;
          }
        }

        if (!chain.complete || family.length > 0) return;
        if (part.part === "Root") roots.push({ node, part, chain });
        else if (part.part === "Trigger" || part.part === "Portal") {
          detached.push({ node, part, chain });
        }
      },
      "Program:exit"() {
        for (const { node, part, chain } of detached) {
          if (rootOf(part.component) !== "Root") continue;
          const hasHandle = part.part === "Trigger" && part.component !== "ContextMenu";
          if (hasHandle && (getAttribute(node, "handle") || hasSpread(node))) continue;
          // A part without any `Root` next to it is usually a wrapper used inside one elsewhere.
          const isBesideRoot = roots.some(
            (root) => root.part.component === part.component && root.chain.top === chain.top,
          );
          if (!isBesideRoot) continue;
          context.report({
            node: node.openingElement.name,
            messageId: hasHandle ? "outsideRoot" : "outsideRootNoHandle",
            data: { part: part.name, root: `${part.component}.Root` },
          });
        }
      },
    };
  },
});
