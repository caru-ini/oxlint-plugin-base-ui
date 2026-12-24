import { noCancelAfterAwait } from "../src/rules/no-cancel-after-await.ts";
import { code, ruleTester } from "./rule-tester.ts";

const handler = (body: string) =>
  code(`<Dialog.Root onOpenChange={async (open, details) => { ${body} }} />;`);
const late = [{ messageId: "late", data: { name: "details" } }];

ruleTester.run("no-cancel-after-await", noCancelAfterAwait, {
  valid: [
    code(`<Dialog.Root onOpenChange={(open, details) => details.cancel()} />;`),
    handler(`details.cancel(); await save();`),
    handler(`if (open) { await load(); return; } details.cancel();`),
    handler(`if (open) await load(); else details.cancel();`),
    handler(`const f = async () => { await save(); }; details.cancel();`),
    handler(`if (open || (await confirm())) details.cancel();`),
    handler(`if (open && (await confirm())) return; details.cancel();`),
    handler(`await save(); details.preventUnmountOnClose();`),
    handler(`await save(); other.cancel();`),
    handler(`await save(); { const details = timer(); details.cancel(); }`),
    code(`<Custom onOpenChange={async (open, details) => { await a; details.cancel(); }} />;`),
  ],
  invalid: [
    { code: handler(`await save(); details.cancel();`), errors: late },
    { code: handler(`if (!open && !(await confirm())) details.cancel();`), errors: late },
    {
      code: handler(`if (open || (await confirm())) return; else details.cancel();`),
      errors: late,
    },
    { code: handler(`!open && !(await confirm()) && details.cancel();`), errors: late },
    { code: handler(`const ok = await confirm(); if (!ok) { details.cancel(); }`), errors: late },
    { code: handler(`(await confirm()) || details.cancel();`), errors: late },
    { code: handler(`try { await save(); details.cancel(); } catch {}`), errors: late },
    {
      code: code(
        `<Dialog.Root onOpenChange={(open, details) => { confirm().then((ok) => { if (!ok) details.cancel(); }); }} />;`,
      ),
      errors: late,
    },
    {
      code: code(
        `function App() { const change = React.useCallback(async (open, details) => { await a; details.cancel(); }, []); return <><Dialog.Root onOpenChange={change} /><Menu.Root onOpenChange={change} /></>; }`,
      ),
      errors: late,
    },
    {
      code: code(
        `async function change(value, details) { await a; details.cancel(); } <Tabs.Root onValueChange={change} />;`,
      ),
      errors: late,
    },
  ],
});
