import { renderFunctionSpreadProps } from "../src/rules/render-function-spread-props.ts";
import { code, ruleTester } from "./rule-tester.ts";

ruleTester.run("render-function-spread-props", renderFunctionSpreadProps, {
  valid: [
    code(`<Switch.Thumb render={(props, state) => <span {...props}>{state.checked}</span>} />;`),
    code(`<Switch.Thumb render={(props) => <motion.span {...(props as any)} />} />;`),
    code(`<Switch.Thumb render={({ className, ...rest }) => <span {...rest} />} />;`),
    code(`<Switch.Thumb render={(props) => <span {...mergeProps(props, own)} />} />;`),
    code(
      `<Switch.Thumb render={(props) => { const { id, ...rest } = props; return <span {...rest} />; }} />;`,
    ),
    code(`<Switch.Thumb render={(props) => React.cloneElement(child, props)} />;`),
    code(`<Switch.Thumb render={renderThumb} />;`),
    code(`<Switch.Thumb render={<span />} />;`),
    code(`<Custom render={() => <span />} />;`),
  ],
  invalid: [
    {
      code: code(`<Switch.Thumb render={(props, state) => <span>{state.checked}</span>} />;`),
      errors: [{ messageId: "missing" }],
    },
    {
      code: code(`<Dialog.Trigger render={() => <button>Open</button>} />;`),
      errors: [{ messageId: "missing" }],
    },
    {
      code: code(`<Dialog.Trigger render={(props) => <button onClick={props.onClick} />} />;`),
      errors: [{ messageId: "partial" }],
    },
    {
      code: code(`<Dialog.Trigger render={({ children }) => <button>{children}</button>} />;`),
      errors: [{ messageId: "partial" }],
    },
    {
      code: code(
        `<Dialog.Trigger render={({ id, ...rest }) => { return <button id={id} />; }} />;`,
      ),
      errors: [{ messageId: "partial" }],
    },
    // A nested function with a parameter of the same name does not count.
    {
      code: code(
        `<Dialog.Trigger render={(props) => <ul>{items.map((props) => <li {...props} />)}</ul>} />;`,
      ),
      errors: [{ messageId: "missing" }],
    },
  ],
});
