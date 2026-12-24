import { noUnknownDataAttributes } from "../src/rules/no-unknown-data-attributes.ts";
import { code, ruleTester } from "./rule-tester.ts";

const unknown = [{ messageId: "unknown" }];

ruleTester.run("no-unknown-data-attributes", noUnknownDataAttributes, {
  valid: [
    code(
      `<Popover.Popup className="data-open:flex data-[side=top]:mt-2 not-data-closed:block" />;`,
    ),
    code(
      `<Popover.Popup className={cn("data-starting-style:opacity-0", active && "[&[data-open]]:flex")} />;`,
    ),
    // Other elements.
    code(
      `<Popover.Popup className="group-data-[foo]:flex peer-data-foo:flex has-data-[foo]:flex in-data-[foo]:flex" />;`,
    ),
    code(
      `<Popover.Popup className="*:data-[slot=x]:flex [&_svg]:data-[foo]:flex [&>[data-foo]]:flex" />;`,
    ),
    // The project's own attribute or custom variant.
    code(`<Popover.Popup data-size="sm" className="data-[size=sm]:p-1" />;`),
    code(`<Popover.Popup className="data-horizontal:h-px" />;`),
    // Attributes merged in by `render`, in both directions.
    code(`<Toolbar.Button className="data-popup-open:flex" render={<Menu.Trigger />} />;`),
    code(
      `<Toolbar.Button render={<Menu.Trigger className="data-orientation:flex data-[focusable]:flex" />} />;`,
    ),
    code(`<Popover.Popup className="data-[foo]:flex" render={<div data-foo />} />;`),
    code(`<Popover.Popup className="data-[foo]:flex" render={<Custom />} />;`),
    code(`<Custom render={<Popover.Popup className="data-[foo]:flex" />} />;`),
    // Interpolated names, and text that is not a class.
    code("<Popover.Popup className={`data-[side=${side}]:mt-2 data-[${name}]:flex`} />;"),
    code(`<Popover.Popup aria-label="data-[foo]:flex" />;`),
    // Set by Base UI although the docs do not list it.
    code(`<Slider.Root className="data-filled:flex" />;`),
    `import { Drawer } from "@base-ui/react/drawer"; <Drawer.Backdrop className="data-swiping:duration-0" />;`,
  ],
  invalid: [
    { code: code(`<Popover.Popup className="data-[state=open]:flex" />;`), errors: unknown },
    { code: code(`<Popover.Trigger className="data-open:bg-red-500" />;`), errors: unknown },
    { code: code(`<Popover.Popup className="[&[data-foo]]:flex" {...props} />;`), errors: unknown },
    {
      code: code(`<Popover.Popup className={cn("p-2", "hover:data-startng-style:opacity-0")} />;`),
      errors: [
        {
          message:
            "<Popover.Popup> never sets `data-startng-style`, so this style never applies. Did you mean `data-starting-style`?",
        },
      ],
    },
    {
      code: code(`<Popover.Popup className="data-ending-styles:opacity-0" />;`),
      errors: [
        {
          message:
            "<Popover.Popup> never sets `data-ending-styles`, so this style never applies. Did you mean `data-ending-style`?",
        },
      ],
    },
    {
      code: code("<Popover.Popup className={`${base} data-[state=closed]:hidden`} />;"),
      errors: unknown,
    },
    {
      code: code(
        `<Popover.Popup className={(state) => (state.open ? "data-[checked]:flex" : "")} />;`,
      ),
      errors: unknown,
    },
    {
      code: code(
        `<Popover.Popup className="data-[foo]:flex data-[foo]:mt-1 data-[bar]:flex" render={<motion.div />} />;`,
      ),
      errors: [...unknown, ...unknown],
    },
  ],
});
