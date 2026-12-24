import { validPartHierarchy } from "../src/rules/valid-part-hierarchy.ts";
import { code, ruleTester } from "./rule-tester.ts";

const popover = (children: string) =>
  `<Popover.Root><Popover.Trigger /><Popover.Portal>${children}</Popover.Portal></Popover.Root>`;

ruleTester.run("valid-part-hierarchy", validPartHierarchy, {
  valid: [
    code(
      `${popover("<Popover.Backdrop /><Popover.Positioner><Popover.Popup><Popover.Arrow /></Popover.Popup></Popover.Positioner>")};`,
    ),
    // Detached triggers.
    code(`<><Popover.Trigger handle={handle} /><Popover.Root handle={handle} /></>;`),
    code(`<><Popover.Trigger {...props} /><Popover.Root /></>;`),
    // Wrappers are completed by whoever renders them.
    code(`const Popup = (props) => <Popover.Popup {...props} />;`),
    code(`const Trigger = () => <Popover.Trigger />;`),
    code(
      `const Content = () => <><Dialog.Title /><Dialog.Root><Dialog.Trigger /></Dialog.Root></>;`,
    ),
    code(
      `const Content = () => <><Dialog.Trigger /><Dialog.Portal><Dialog.Popup><Dialog.Root /></Dialog.Popup></Dialog.Portal></>;`,
    ),
    // Custom components may provide the missing part.
    code(`${popover("<Custom><Popover.Popup /></Custom>")};`),
    code(`<Popover.Root><Custom content={<Popover.Popup />} /></Popover.Root>;`),
    // Conditions, lists, render props, host elements and Motion do not break the chain.
    code(
      `${popover("{open && <Popover.Positioner><div>{items.map((i) => <Popover.Popup key={i} />)}</div></Popover.Positioner>}")};`,
    ),
    code(
      `<Popover.Root>{({ payload }) => <Popover.Portal><Popover.Positioner><Popover.Popup /></Popover.Positioner></Popover.Portal>}</Popover.Root>;`,
    ),
    code(
      `<Menu.Root><Menu.Portal><Menu.Positioner><Menu.Popup><Menu.SubmenuRoot><Menu.SubmenuTrigger /><Menu.Portal><Menu.Positioner><Menu.Popup /></Menu.Positioner></Menu.Portal></Menu.SubmenuRoot></Menu.Popup></Menu.Positioner></Menu.Portal></Menu.Root>;`,
    ),
    code(`<Menu.Root><Menu.RadioGroup><Menu.GroupLabel /></Menu.RadioGroup></Menu.Root>;`),
    // Allowed by Base UI: an inline list and a viewport without a positioner.
    code(`<Combobox.Root><Combobox.Input /><Combobox.List /></Combobox.Root>;`),
    code(`<NavigationMenu.Root><NavigationMenu.Viewport /></NavigationMenu.Root>;`),
    code(
      `<Toast.Provider><Toast.Positioner><Toast.Root><Toast.Arrow /><Toast.Close /></Toast.Root></Toast.Positioner></Toast.Provider>;`,
    ),
    code(
      `<Dialog.Root><Tooltip.Root><Tooltip.Trigger render={<Dialog.Trigger render={<Custom />} />} /></Tooltip.Root></Dialog.Root>;`,
    ),
  ],
  invalid: [
    {
      code: code(`${popover("<Popover.Popup />")};`),
      errors: [
        {
          message:
            "<Popover.Popup> must be placed inside <Popover.Positioner>. Base UI throws at runtime when that part is missing.",
        },
      ],
    },
    // The portal alone proves it, because Positioner has to be inside.
    {
      code: code(
        `const Content = (props) => <Popover.Portal><Popover.Popup {...props} /></Popover.Portal>;`,
      ),
      errors: [{ messageId: "missingParent" }],
    },
    {
      code: code(
        `${popover("<Popover.Positioner><Popover.Arrow /><Popover.Popup /></Popover.Positioner>")};`,
      ),
      errors: [{ messageId: "anatomy" }],
    },
    {
      code: code(
        `<Popover.Root><Popover.Positioner><Popover.Popup /></Popover.Positioner></Popover.Root>;`,
      ),
      errors: [{ messageId: "missingParent" }],
    },
    {
      code: code(`<Dialog.Root><Dialog.Popup /></Dialog.Root>;`),
      errors: [{ messageId: "missingParent" }],
    },
    {
      code: code(`<Accordion.Root><Accordion.Trigger /></Accordion.Root>;`),
      errors: [{ messageId: "missingParent" }],
    },
    {
      code: code(`<Tabs.Root><Tabs.Tab value="a" /></Tabs.Root>;`),
      errors: [{ messageId: "missingParent" }],
    },
    {
      code: code(`<Menu.Root><Menu.RadioItem value="a" /></Menu.Root>;`),
      errors: [{ messageId: "missingParent" }],
    },
    {
      code: code(
        `<Menu.Root><Menu.Portal><Menu.Positioner><Menu.Popup><Menu.SubmenuTrigger /></Menu.Popup></Menu.Positioner></Menu.Portal></Menu.Root>;`,
      ),
      errors: [{ messageId: "missingParent" }],
    },
    {
      code: code(
        `<Select.Root><Select.Item>{x ? <Select.ItemText /> : null}</Select.Item><Select.ItemIndicator /></Select.Root>;`,
      ),
      errors: [{ messageId: "missingParent" }],
    },
    {
      code: code(
        `<Toast.Provider><Toast.Viewport><Toast.Close /></Toast.Viewport></Toast.Provider>;`,
      ),
      errors: [{ messageId: "missingParent" }],
    },
    {
      code: code(`<Drawer.Root><Drawer.Portal><Drawer.Popup /></Drawer.Portal></Drawer.Root>;`),
      errors: [{ messageId: "anatomy" }],
    },
    {
      code: code(`const App = () => <div><Dialog.Trigger /><Dialog.Root /></div>;`),
      errors: [{ messageId: "outsideRoot" }],
    },
    {
      code: code(`const App = () => { return <><Select.Root /><Select.Portal /></>; };`),
      errors: [{ messageId: "outsideRootNoHandle" }],
    },
  ],
});
