import { requireToggleValue } from "../src/rules/require-toggle-value.ts";
import { code, ruleTester } from "./rule-tester.ts";

const missing = [{ messageId: "missing" }];

ruleTester.run("require-toggle-value", requireToggleValue, {
  valid: [
    code(`<ToggleGroup defaultValue={["a"]}><Toggle value="a" /></ToggleGroup>;`),
    code(`<ToggleGroup defaultValue={["a"]}><Toggle {...props} /></ToggleGroup>;`),
    code(`<Toggle />;`),
    // Generated ids are enough while nobody reads the value.
    code(`<ToggleGroup><Toggle /></ToggleGroup>;`),
    code(`<ToggleGroup defaultValue={["a"]}><Custom><Toggle /></Custom></ToggleGroup>;`),
  ],
  invalid: [
    {
      code: code(`<ToggleGroup defaultValue={["a"]}><Toggle /><Toggle value="b" /></ToggleGroup>;`),
      errors: missing,
    },
    {
      code: code(
        `<ToggleGroup onValueChange={set}><div>{items.map((item) => <Toggle key={item} />)}</div></ToggleGroup>;`,
      ),
      errors: missing,
    },
    {
      code: code(
        `<ToggleGroup value={value}><Toolbar.Button render={<Toggle />} /></ToggleGroup>;`,
      ),
      errors: missing,
    },
  ],
});
