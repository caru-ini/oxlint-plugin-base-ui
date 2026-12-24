import { noComboboxLabelForInput } from "../src/rules/no-combobox-label-for-input.ts";
import { code, ruleTester } from "./rule-tester.ts";

const popup = (children: string) =>
  `<Combobox.Portal><Combobox.Positioner><Combobox.Popup>${children}</Combobox.Popup></Combobox.Positioner></Combobox.Portal>`;

ruleTester.run("no-combobox-label-for-input", noComboboxLabelForInput, {
  valid: [
    code(
      `<Combobox.Root><Combobox.Label /><Combobox.Trigger />${popup("<Combobox.Input />")}</Combobox.Root>;`,
    ),
    code(`<Combobox.Root><label><Combobox.Input /></label></Combobox.Root>;`),
    // The custom component may be a popup.
    code(
      `<Combobox.Root><Combobox.Label /><Combobox.Trigger /><Custom><Combobox.Input /></Custom></Combobox.Root>;`,
    ),
  ],
  invalid: [
    {
      code: code(`<Combobox.Root><Combobox.Label /><Combobox.Input /></Combobox.Root>;`),
      errors: [{ messageId: "label" }],
    },
    {
      code: code(
        `<Combobox.Root><Combobox.Label /><Combobox.InputGroup><Combobox.Input /><Combobox.Trigger /></Combobox.InputGroup></Combobox.Root>;`,
      ),
      errors: [{ messageId: "label" }],
    },
  ],
});
