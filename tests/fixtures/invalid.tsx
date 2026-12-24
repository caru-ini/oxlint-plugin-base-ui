import { useState } from "react";
import { Avatar } from "@base-ui/react/avatar";
import { Button } from "@base-ui/react/button";
import { Combobox } from "@base-ui/react/combobox";
import { Dialog } from "@base-ui/react/dialog";
import { Popover } from "@base-ui/react/popover";
import { Select } from "@base-ui/react/select";
import { Switch } from "@base-ui/react/switch";
import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";

export function NativeButton() {
  return (
    <>
      <Button render={<div />}>Card</Button>
      <Button render={<a href="/docs" />}>Docs</Button>
    </>
  );
}

export function Hierarchy() {
  return (
    <Popover.Root>
      <Popover.Trigger>Open</Popover.Trigger>
      <Popover.Portal>
        <Popover.Popup>Content</Popover.Popup>
      </Popover.Portal>
    </Popover.Root>
  );
}

export function DetachedTrigger() {
  return (
    <>
      <Dialog.Trigger>Open</Dialog.Trigger>
      <Dialog.Root>
        <Dialog.Portal>
          <Dialog.Popup className="data-[state=open]:flex w-(--anchor-width)">Content</Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}

export function RenderFunction() {
  return (
    <Switch.Root>
      <Switch.Thumb render={(_props, state) => <span>{state.checked ? "on" : "off"}</span>} />
    </Switch.Root>
  );
}

export function LazyAvatar() {
  return (
    <Avatar.Root>
      <Avatar.Image render={<Image src="/a.png" width={32} height={32} alt="" />} />
      <Avatar.Fallback>LT</Avatar.Fallback>
    </Avatar.Root>
  );
}

export function Animated() {
  const [open, setOpen] = useState(false);
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <AnimatePresence>
        {open && (
          <Popover.Portal>
            <Popover.Positioner>
              <Popover.Popup
                className="max-w-(--available-widht)"
                render={<motion.div exit={{ opacity: 0 }} />}
              />
            </Popover.Positioner>
          </Popover.Portal>
        )}
      </AnimatePresence>
    </Popover.Root>
  );
}

export function NativeSwitch() {
  return <Switch.Root render={<button />} />;
}

function MyButton(props: React.ComponentProps<"button">) {
  return <button {...props} />;
}

export function ConfirmedDialog({ confirm }: { confirm: () => Promise<boolean> }) {
  return (
    <Dialog.Root
      onOpenChange={async (open, eventDetails) => {
        if (!open && !(await confirm())) eventDetails.cancel();
      }}
    >
      <Dialog.Trigger render={MyButton} />
    </Dialog.Root>
  );
}

export function Alignment() {
  return (
    <ToggleGroup defaultValue={["left"]}>
      <Toggle>Left</Toggle>
    </ToggleGroup>
  );
}

export function Theme() {
  return (
    <Select.Root defaultValue="light">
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
}

export function Fruit() {
  return (
    <Combobox.Root items={["Apple"]}>
      <Combobox.Label>Fruit</Combobox.Label>
      <Combobox.Input />
    </Combobox.Root>
  );
}
