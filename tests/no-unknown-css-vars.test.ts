import { noUnknownCssVars } from "../src/rules/no-unknown-css-vars.ts";
import { code, ruleTester } from "./rule-tester.ts";

ruleTester.run("no-unknown-css-vars", noUnknownCssVars, {
  valid: [
    code(`<Popover.Popup className="w-(--anchor-width) h-[var(--popup-height,auto)]" />;`),
    code(`<Popover.Popup style={{ maxHeight: "var(--available-height)" }} />;`),
    // The project's own variables.
    code(`<Popover.Popup className="bg-(--color-surface) p-[--spacing] w-(length:--my-width)" />;`),
    code(`<Popover.Popup style={{ "--anchor-widht": "1px", width: "var(--anchor-widht)" }} />;`),
    code(`<Popover.Popup className="[--anchor-widht:1px] w-(--anchor-widht)" />;`),
    // Inherited from a popup around it.
    code(`<ScrollArea.Viewport className="max-h-(--available-height)" />;`),
    code("<Popover.Popup style={{ width: `var(--popup-${axis})` }} />;"),
    code(`<Custom className="w-(--anchor-widht)" />;`),
  ],
  invalid: [
    {
      code: code(`<Popover.Popup className="w-(--anchor-widht)" />;`),
      errors: [
        { message: "Base UI has no CSS variable `--anchor-widht`. Did you mean `--anchor-width`?" },
      ],
    },
    {
      code: code(`<Popover.Popup style={{ height: "var(--popup-heigth, auto)" }} {...props} />;`),
      errors: [{ messageId: "typo" }],
    },
    {
      code: code(`<Popover.Popup className={cn("origin-[var(--transform-orign)]")} />;`),
      errors: [{ messageId: "typo" }],
    },
    {
      code: code(`<Dialog.Popup className="w-(--anchor-width)" />;`),
      errors: [
        {
          message:
            "Dialog does not provide `--anchor-width`, so it is undefined here. Available: --nested-dialogs.",
        },
      ],
    },
    {
      code: code(`<Select.Popup className="h-[var(--popup-height)]" />;`),
      errors: [{ messageId: "unavailable" }],
    },
  ],
});
