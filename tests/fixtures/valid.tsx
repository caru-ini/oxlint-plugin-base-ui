import { useState } from "react";
import { Avatar } from "@base-ui/react/avatar";
import { Button } from "@base-ui/react/button";
import { Dialog } from "@base-ui/react/dialog";
import { Popover } from "@base-ui/react/popover";
import { Select } from "@base-ui/react/select";
import { Switch } from "@base-ui/react/switch";
import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";

const handle = Dialog.createHandle();

export function DetachedTrigger() {
  return (
    <>
      <Dialog.Trigger handle={handle}>Open</Dialog.Trigger>
      <Dialog.Root handle={handle}>
        <Dialog.Portal>
          <Dialog.Popup className="data-open:flex data-nested-dialog-open:hidden" />
        </Dialog.Portal>
      </Dialog.Root>
      <Button render={<div />} nativeButton={false} />
    </>
  );
}

export function PopoverContent({ className, ...props }: Popover.Popup.Props) {
  return (
    <Popover.Portal>
      <Popover.Positioner>
        <Popover.Popup
          data-slot="content"
          className={`w-(--anchor-width) data-[slot=content]:p-2 ${String(className)}`}
          {...props}
        />
      </Popover.Positioner>
    </Popover.Portal>
  );
}

export function RenderFunction() {
  return (
    <Switch.Root>
      <Switch.Thumb
        render={(props, state) => <span {...props}>{state.checked ? "on" : "off"}</span>}
      />
    </Switch.Root>
  );
}

export function LazyAvatar() {
  return (
    <Avatar.Root>
      <Avatar.Fallback>LT</Avatar.Fallback>
      <Avatar.Image keepMounted render={<Image src="/a.png" width={32} height={32} alt="" />} />
    </Avatar.Root>
  );
}

export function AnimatedSelect() {
  const [open, setOpen] = useState(false);
  return (
    <Select.Root open={open} onOpenChange={setOpen}>
      <AnimatePresence>
        {open && (
          <Select.Portal>
            <Select.Positioner>
              <Select.Popup render={<motion.div exit={{ opacity: 0 }} />} />
            </Select.Positioner>
          </Select.Portal>
        )}
      </AnimatePresence>
    </Select.Root>
  );
}

const themes = { light: "Light theme" };

export function Theme() {
  return (
    <Select.Root
      items={themes}
      onOpenChange={(open, eventDetails) => !open && eventDetails.cancel()}
    >
      <Select.Trigger>
        <Select.Value />
      </Select.Trigger>
      <Select.Portal>
        <Select.Positioner>
          <Select.Popup>
            {Object.entries(themes).map(([value, label]) => (
              <Select.Item key={value} value={value} nativeButton render={<button />}>
                <Select.ItemText>{label}</Select.ItemText>
              </Select.Item>
            ))}
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  );
}

export function Alignment() {
  return (
    <ToggleGroup defaultValue={["left"]}>
      <Toggle value="left" render={(props) => <button {...props} />} />
    </ToggleGroup>
  );
}
