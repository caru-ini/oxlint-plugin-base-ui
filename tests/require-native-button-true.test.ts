import { requireNativeButtonTrue } from "../src/rules/require-native-button-true.ts";
import { code, ruleTester } from "./rule-tester.ts";

const missing = [{ messageId: "missing" }];

ruleTester.run("require-native-button-true", requireNativeButtonTrue, {
  valid: [
    code(`<Switch.Root nativeButton render={<button />} />;`),
    code(`<Switch.Root render={<span />} />;`),
    code(`<Switch.Root nativeButton={isNative} render={<button />} />;`),
    code(`<Switch.Root render={<button />} {...props} />;`),
    code(`<Menu.Item render={<Custom />} />;`),
    code(`<Dialog.Trigger render={<button />} />;`),
    // Parts without the prop.
    code(`<Dialog.Popup render={<button />} />;`),
    code(`<Custom render={<button />} nativeButton={false} />;`),
  ],
  invalid: [
    {
      code: code(`<Switch.Root render={<button />} />;`),
      output: code(`<Switch.Root render={<button />} nativeButton />;`),
      errors: missing,
    },
    {
      code: code(`<Menu.Item render={(props) => <button {...props} />} />;`),
      output: code(`<Menu.Item render={(props) => <button {...props} />} nativeButton />;`),
      errors: missing,
    },
    {
      code: code(`<Dialog.Trigger nativeButton={false} render={<button />} />;`),
      output: code(`<Dialog.Trigger nativeButton render={<button />} />;`),
      errors: missing,
    },
    {
      code: code(`<Menu.Item render={a ? <button /> : <div />} />;`),
      output: null,
      errors: missing,
    },
  ],
});
