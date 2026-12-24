// @vitest-environment jsdom
import { Combobox } from "@base-ui/react/combobox";
import { Dialog } from "@base-ui/react/dialog";
import { Drawer } from "@base-ui/react/drawer";
import { Select } from "@base-ui/react/select";
import { Switch } from "@base-ui/react/switch";
import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import * as React from "react";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

let container: HTMLElement;
let root: Root;
let logged: string[];

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.body.appendChild(document.createElement("div"));
  root = createRoot(container);
  logged = [];
  const log = (...args: unknown[]) => void logged.push(args.join(" "));
  vi.spyOn(console, "error").mockImplementation(log);
  vi.spyOn(console, "warn").mockImplementation(log);
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  vi.restoreAllMocks();
});

const render = (element: React.ReactElement) => act(async () => root.render(element));

it("require-native-button-true: a native button needs nativeButton", async () => {
  await render(<Switch.Root render={<button />} />);
  expect(logged.join()).toContain("expected a non-<button>");
  logged = [];
  await render(<Switch.Root key="fixed" nativeButton render={<button />} />);
  expect(logged).toEqual([]);
});

it("no-component-as-render: a component is called as a plain function", async () => {
  function MyButton(props: React.ComponentProps<"button">) {
    return <button {...props} />;
  }
  await render(
    <Dialog.Root>
      <Dialog.Trigger render={MyButton} />
    </Dialog.Root>,
  );
  expect(logged.join()).toContain("starts with an uppercase letter");
});

it("no-component-as-render: switching components breaks the hooks of the part", async () => {
  function Plain(props: React.ComponentProps<"button">) {
    return <button {...props} />;
  }
  function Counter(props: React.ComponentProps<"button">) {
    const [count] = React.useState(0);
    return <button {...props}>{count}</button>;
  }
  const dialog = (trigger: Dialog.Trigger.Props["render"]) => (
    <Dialog.Root>
      <Dialog.Trigger render={trigger} />
    </Dialog.Root>
  );
  await render(dialog(<Plain />));
  await render(dialog(<Counter />));
  expect(container.textContent).toBe("0");

  await render(dialog(Plain));
  await expect(render(dialog(Counter))).rejects.toThrow();
  expect(logged.join()).toContain("change in the order of Hooks");
});

it("require-toggle-value: the group cannot match a toggle without a value", async () => {
  const onValueChange = vi.fn();
  await render(
    <ToggleGroup onValueChange={onValueChange}>
      <Toggle />
    </ToggleGroup>,
  );
  await act(async () => container.querySelector("button")!.click());
  expect(onValueChange.mock.calls[0]![0]).toEqual([expect.stringContaining("base-ui-")]);
});

it("require-select-items: Select.Value shows the raw value without items", async () => {
  const select = (props: { items?: Record<string, string> }) => (
    <Select.Root defaultValue="light" {...props}>
      <Select.Trigger>
        <Select.Value />
      </Select.Trigger>
      <Select.Portal>
        <Select.Positioner>
          <Select.Popup>
            <Select.Item value="light">
              <Select.ItemText>Light theme</Select.ItemText>
            </Select.Item>
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  );
  await render(select({}));
  expect(container.querySelector("button")!.textContent).toBe("light");
  await render(select({ items: { light: "Light theme" } }));
  expect(container.querySelector("button")!.textContent).toBe("Light theme");
});

it("no-combobox-label-for-input: Combobox.Label does not label the input", async () => {
  await render(
    <Combobox.Root items={["a"]}>
      <Combobox.Label>Fruit</Combobox.Label>
      <Combobox.Input />
    </Combobox.Root>,
  );
  expect(logged.join()).toContain("labels <Combobox.Trigger> only");
  const labelledBy = container.querySelector("input")!.getAttribute("aria-labelledby");
  expect(labelledBy).toBeNull();
});

it("no-cancel-after-await: cancel() is ignored after an await", async () => {
  const dialog = (key: string, onOpenChange: Dialog.Root.Props["onOpenChange"]) => (
    <Dialog.Root key={key} onOpenChange={onOpenChange}>
      <Dialog.Trigger />
      <Dialog.Portal>
        <Dialog.Popup id="popup" />
      </Dialog.Portal>
    </Dialog.Root>
  );
  const open = () => act(async () => container.querySelector("button")!.click());

  await render(dialog("sync", (_, details) => details.cancel()));
  await open();
  expect(document.getElementById("popup")).toBeNull();

  await render(
    dialog("async", async (_, details) => {
      await Promise.resolve();
      details.cancel();
    }),
  );
  await open();
  expect(document.getElementById("popup")).not.toBeNull();
});

it("valid-part-hierarchy: Drawer.Popup needs Drawer.Viewport", async () => {
  await render(
    <Drawer.Root open>
      <Drawer.Portal>
        <Drawer.Popup />
      </Drawer.Portal>
    </Drawer.Root>,
  );
  expect(logged.join()).toContain("expected to be rendered within <Drawer.Viewport>");
});
