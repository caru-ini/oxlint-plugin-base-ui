import { noComponentAsRender } from "../src/rules/no-component-as-render.ts";
import { code, ruleTester } from "./rule-tester.ts";

const invalid = (before: string, value: string, name = value) => ({
  code: code(`${before}<Dialog.Trigger render={${value}} />;`),
  errors: [
    {
      messageId: "component",
      data: { part: "Dialog.Trigger", name },
      suggestions: [
        {
          messageId: "useElement",
          data: { name },
          output: code(`${before}<Dialog.Trigger render={<${name} />} />;`),
        },
      ],
    },
  ],
});

ruleTester.run("no-component-as-render", noComponentAsRender, {
  valid: [
    code(`<Dialog.Trigger render={<Custom />} />;`),
    code(`<Dialog.Trigger render={(props) => <Custom {...props} />} />;`),
    code(
      `const renderTrigger = (props) => <b {...props} />; <Dialog.Trigger render={renderTrigger} />;`,
    ),
    // Could hold an element.
    code(`const Element = <button />; <Dialog.Trigger render={Element} />;`),
    code(`const f = ({ Icon }) => <Dialog.Trigger render={Icon} />;`),
    code(`<Dialog.Trigger render={props.Icon} />;`),
    code(`<Custom render={Custom} />;`),
  ],
  invalid: [
    invalid("", "Custom"),
    invalid("", "Menu.Trigger"),
    invalid("function MyButton(props) { return <b {...props} />; } ", "MyButton"),
    invalid("const MyButton = (props) => <b {...props} />; ", "MyButton"),
  ],
});
