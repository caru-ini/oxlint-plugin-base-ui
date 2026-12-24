import type { Part } from "./jsx.ts";

export interface Requirement {
  /** Any one of these parts satisfies the requirement. */
  parents: string[];
  /** Reaching one of these first proves the parent is missing, because the parent sits inside it. */
  boundaries: Set<string>;
  /** When this part is present the misplacement does not throw, it only breaks the anatomy. */
  throwsWithout?: string;
}

const popup = {
  Positioner: ["Portal"],
  Popup: ["Positioner"],
  Arrow: ["Popup"],
};
const viewportPopup = { ...popup, Viewport: ["Positioner"] };
const dialog = { Popup: ["Portal"], Viewport: ["Portal"] };
const menu = {
  ...popup,
  Portal: ["Root", "SubmenuRoot"],
  GroupLabel: ["Group", "RadioGroup"],
  RadioItem: ["RadioGroup"],
  RadioItemIndicator: ["RadioItem"],
  CheckboxItemIndicator: ["CheckboxItem"],
  SubmenuTrigger: ["SubmenuRoot"],
};
const combobox = { ...popup, ItemIndicator: ["Item"], GroupLabel: ["Group"] };

/**
 * Parents each part reads a required React context from, taken from the `use*Context()` calls in
 * the Base UI source. `tests/hierarchy-runtime.test.tsx` checks the table against the library.
 */
export const requirements: Record<string, Record<string, string[]>> = {
  Accordion: { Header: ["Item"], Trigger: ["Item"], Panel: ["Item"] },
  AlertDialog: dialog,
  Autocomplete: { ...popup, GroupLabel: ["Group"] },
  Combobox: { ...combobox, ChipRemove: ["Chip"] },
  ContextMenu: menu,
  Dialog: dialog,
  // Without Viewport the drawer renders, but Base UI disables swiping and touch scroll locking.
  Drawer: { ...dialog, Popup: ["Viewport"] },
  ListboxPreview: { ItemIndicator: ["Item"], GroupLabel: ["Group"] },
  Menu: { ...menu, Viewport: ["Positioner"] },
  NavigationMenu: { ...popup, Trigger: ["Item"], Content: ["Item"], Icon: ["Item"] },
  NumberField: { ScrubAreaCursor: ["ScrubArea"] },
  Popover: viewportPopup,
  PreviewCard: viewportPopup,
  ScrollArea: { Thumb: ["Scrollbar"], Content: ["Viewport"] },
  Select: {
    Popup: ["Positioner"],
    Arrow: ["Popup"],
    List: ["Positioner"],
    ScrollUpArrow: ["Positioner"],
    ScrollDownArrow: ["Positioner"],
    ItemText: ["Item"],
    ItemIndicator: ["Item"],
    GroupLabel: ["Group"],
  },
  Tabs: { Tab: ["List"], Indicator: ["List"] },
  Toast: {
    Arrow: ["Positioner"],
    Content: ["Root"],
    Title: ["Root"],
    Description: ["Root"],
    Action: ["Root"],
    Close: ["Root"],
  },
  Tooltip: viewportPopup,
};

export function rootOf(component: string): string {
  return component === "Toast" ? "Provider" : "Root";
}

export function requirementOf({ component, part }: Part): Requirement | undefined {
  const table = requirements[component];
  const parents = table?.[part];
  if (!parents) return;

  const boundaries = new Set([rootOf(component)]);
  const collect = (name: string) => {
    for (const parent of table[name] ?? []) {
      if (boundaries.has(parent)) continue;
      boundaries.add(parent);
      collect(parent);
    }
  };
  parents.forEach(collect);
  return {
    parents,
    boundaries,
    throwsWithout: throwsWithout(component, part, parents),
  };
}

function throwsWithout(component: string, part: string, parents: string[]): string | undefined {
  if (part === "Arrow" && parents[0] === "Popup") return "Positioner";
  return component === "Drawer" && part === "Popup" ? "Portal" : undefined;
}
