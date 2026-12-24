import { requireSelectItems } from "../src/rules/require-select-items.ts";
import { code, ruleTester } from "./rule-tester.ts";

const select = (item: string, { root = "", value = "<Select.Value />" } = {}) =>
  code(
    `<Select.Root ${root}><Select.Trigger>${value}</Select.Trigger><Select.Portal><Select.Positioner><Select.Popup>${item}</Select.Popup></Select.Positioner></Select.Portal></Select.Root>;`,
  );
const item = (value: string, label: string) =>
  `<Select.Item value=${value}><Select.ItemIndicator /><Select.ItemText>${label}</Select.ItemText></Select.Item>`;
const labelled = item(`"light"`, "Light theme");
const raw = [{ messageId: "raw" }];

ruleTester.run("require-select-items", requireSelectItems, {
  valid: [
    select(labelled, { root: "items={items}" }),
    select(labelled, { root: "itemToStringLabel={toLabel}" }),
    select(labelled, { root: "{...props}" }),
    select(labelled, { value: "<Select.Value>{(value) => labels[value]}</Select.Value>" }),
    select(labelled, { value: "<Select.Value {...props} />" }),
    select(labelled, { value: "" }),
    select(item(`"Light"`, "Light")),
    select(`{fonts.map((font) => ${item("{font}", "{font}")})}`),
    // Object values bring their own label.
    select(`{fonts.map((font) => ${item("{font}", "{font.label}")})}`),
    // The translation may equal the value.
    select(item(`"light"`, `{t("light")}`)),
    select(`{fonts.map((font) => ${item("{font}", "{name}")})}`),
  ],
  invalid: [
    {
      code: select(labelled + item(`"dark"`, "Dark theme")),
      errors: [{ messageId: "raw", data: { value: '"light"', label: "Light theme" } }],
    },
    {
      code: select(labelled, { value: `<Select.Value placeholder="Theme" />` }),
      errors: raw,
    },
    {
      code: select(`{fonts.map((font) => ${item("{font.id}", "{font.name}")})}`),
      errors: raw,
    },
    {
      code: select(`{fonts.map(({ label, value }) => ${item("{value}", "{label}")})}`),
      errors: raw,
    },
    {
      code: select(`{Object.entries(fonts).map(([id, name]) => ${item("{id}", "{name}")})}`),
      errors: raw,
    },
  ],
});
