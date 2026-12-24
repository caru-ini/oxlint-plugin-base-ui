// @vitest-environment jsdom
import * as BaseUI from "@base-ui/react";
import { ListboxPreview } from "@base-ui/react/listbox";
import { act, createElement, type ComponentType, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { describe, expect, it, vi } from "vitest";
import { requirements, rootOf } from "../src/hierarchy.ts";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};
Element.prototype.getAnimations ??= () => [];

const library = { ...BaseUI, ListboxPreview } as unknown as Record<
  string,
  Record<string, ComponentType<object>>
>;

const partProps: Record<string, object> = {
  "NavigationMenu.Root": { value: "a" },
  "NavigationMenu.Item": { value: "a" },
  "Toast.Root": { toast: { id: "a", title: "a" } },
  "Toast.Positioner": { toast: { id: "a", title: "a" }, anchor: document.body },
  "Toast.Title": { children: "a" },
  "Toast.Description": { children: "a" },
  "Toast.Action": { children: "a" },
};

function render(component: string, path: string[]) {
  const parts = library[component]!;
  const tree = path.reduceRight<ReactNode>((children, part) => {
    const props = {
      ...(part === "Root" && "Portal" in parts && component !== "Toast" && { open: true }),
      ...(part === "Portal" && component !== "Select" && { keepMounted: true }),
      ...(/Item$|^Tab$/.test(part) && { value: "a" }),
      ...(part.endsWith("Indicator") && { keepMounted: true }),
      ...partProps[`${component}.${part}`],
    };
    return createElement(parts[part]!, props, ...(children ? [children] : []));
  }, null);
  const root = createRoot(document.body.appendChild(document.createElement("div")));
  try {
    act(() => root.render(tree));
  } finally {
    act(() => root.unmount());
  }
}

/** Contexts a part needs in addition to the parent listed in the table. */
const surroundings: Record<string, string[]> = {
  "Menu.SubmenuTrigger": ["Root", "Portal", "Positioner"],
  "ContextMenu.SubmenuTrigger": ["Root", "Portal", "Positioner"],
  "NavigationMenu.Trigger": ["Root", "List"],
};

function pathTo(component: string, part: string): string[] {
  if (part === rootOf(component)) return [part];
  const parent = requirements[component]![part]?.[0];
  if (!parent) return [rootOf(component), part];
  const outer = surroundings[`${component}.${part}`];
  return outer ? [...outer, parent, part] : [...pathTo(component, parent), part];
}

vi.spyOn(console, "error").mockImplementation(() => {});

describe.each(Object.entries(requirements))("%s", (component, table) => {
  for (const [part, parents] of Object.entries(table)) {
    if (parents.includes("Root") && component !== "Toast") continue;
    const complete = pathTo(component, part);
    const incomplete = complete.filter((name) => name !== complete.at(-2));

    it(`${part} renders inside ${complete.at(-2)}`, () => {
      expect(() => render(component, complete)).not.toThrow();
    });

    // Arrow only reads the positioner context; its Popup parent comes from the anatomy.
    if (part === "Arrow" && component !== "Toast") {
      it("Arrow throws without Positioner but not without Popup", () => {
        expect(() => render(component, incomplete)).not.toThrow();
        const withoutPositioner = incomplete.filter((name) => name !== "Positioner");
        expect(() => render(component, withoutPositioner)).toThrow(/missing|must be/);
      });
    } else if (component === "Drawer" && part === "Popup") {
      it("Popup throws without Portal but not without Viewport", () => {
        expect(() => render(component, incomplete)).not.toThrow();
        const withoutPortal = incomplete.filter((name) => name !== "Portal");
        expect(() => render(component, withoutPortal)).toThrow(/missing|must be/);
      });
    } else {
      it(`${part} throws without ${complete.at(-2)}`, () => {
        expect(() => render(component, incomplete)).toThrow(/missing|must be/);
      });
    }
  }
});
