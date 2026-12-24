import { requireNativeButtonFalse } from "../src/rules/require-native-button-false.ts";
import { code, ruleTester } from "./rule-tester.ts";

const missing = [{ messageId: "missing" }];

ruleTester.run("require-native-button-false", requireNativeButtonFalse, {
  valid: [
    code(`<Dialog.Trigger />;`),
    code(`<Dialog.Trigger render={<button />} />;`),
    code(`<Dialog.Trigger render={<div />} nativeButton={false} />;`),
    code(`<Dialog.Trigger render={<div />} nativeButton={isNative} />;`),
    code(`<Dialog.Trigger render={<div />} {...props} />;`),
    // The tag a component renders is unknown.
    code(`<Dialog.Trigger render={<Custom />} />;`),
    code(`<Toolbar.Button render={<Menu.Trigger />} />;`),
    // These parts are not native buttons by default.
    code(`<Menu.Item render={<div />} />;`),
    code(`<Switch.Root render={<div />} />;`),
    code(`<Tooltip.Trigger render={<span />} />;`),
    // Not Base UI.
    `import { Dialog } from "./dialog"; <Dialog.Trigger render={<div />} />;`,
    `import { Button } from "@base-ui/react/button"; function A({ Button }) { return <Button render={<div />} />; }`,
  ],
  invalid: [
    {
      code: code(`<Button render={<div />} />;`),
      output: code(`<Button render={<div />} nativeButton={false} />;`),
      errors: missing,
    },
    {
      code: code(`<Dialog.Trigger render={<a href="/x" />}>x</Dialog.Trigger>;`),
      output: code(
        `<Dialog.Trigger render={<a href="/x" />} nativeButton={false}>x</Dialog.Trigger>;`,
      ),
      errors: missing,
    },
    {
      code: code(`<Collapsible.Trigger nativeButton render={<div />} />;`),
      output: code(`<Collapsible.Trigger nativeButton={false} render={<div />} />;`),
      errors: missing,
    },
    {
      code: code(`<Menu.Trigger render={(props) => <span {...props} />} />;`),
      output: code(
        `<Menu.Trigger render={(props) => <span {...props} />} nativeButton={false} />;`,
      ),
      errors: missing,
    },
    {
      code: code(`<Toolbar.Button render={<Popover.Trigger render={<div />} />} />;`),
      output: code(
        `<Toolbar.Button render={<Popover.Trigger render={<div />} nativeButton={false} />} />;`,
      ),
      errors: missing,
    },
    // `nativeButton` has to follow the condition here, which is not fixable mechanically.
    {
      code: code(`<Dialog.Close render={isLink ? <a href="/x" /> : <button />} />;`),
      output: null,
      errors: missing,
    },
    // The docs forbid rendering links through Button, with or without nativeButton.
    {
      code: code(`<Button render={<a href="/x" />} />;`),
      output: null,
      errors: [{ messageId: "link" }],
    },
    {
      code: `import { Popover as P } from "@base-ui/react/popover"; <P.Trigger render={<div />} />;`,
      output: `import { Popover as P } from "@base-ui/react/popover"; <P.Trigger render={<div />} nativeButton={false} />;`,
      errors: missing,
    },
    {
      code: `import * as Base from "@base-ui/react"; <Base.Tabs.Tab render={<div />} />;`,
      output: `import * as Base from "@base-ui/react"; <Base.Tabs.Tab render={<div />} nativeButton={false} />;`,
      errors: missing,
    },
  ],
});
