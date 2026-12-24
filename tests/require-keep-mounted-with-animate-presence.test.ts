import { requireKeepMountedWithAnimatePresence } from "../src/rules/require-keep-mounted-with-animate-presence.ts";
import { code, ruleTester } from "./rule-tester.ts";

const errors = [{ messageId: "missing" }];

ruleTester.run(
  "require-keep-mounted-with-animate-presence",
  requireKeepMountedWithAnimatePresence,
  {
    valid: [
      code(`<AnimatePresence>{open && <Popover.Portal keepMounted />}</AnimatePresence>;`),
      code(`<AnimatePresence>{open && <Popover.Portal {...props} />}</AnimatePresence>;`),
      code(`<Popover.Root><Popover.Portal /></Popover.Root>;`),
      // The documented Select pattern has no `keepMounted`.
      code(`<AnimatePresence>{mounted && <Select.Portal />}</AnimatePresence>;`),
      // A page transition around a popover, and an animation inside the popup.
      code(
        `<AnimatePresence>{page && <motion.div><Popover.Root><Popover.Portal /></Popover.Root></motion.div>}</AnimatePresence>;`,
      ),
      code(
        `<Popover.Portal><Popover.Positioner><Popover.Popup><AnimatePresence>{x && <motion.p />}</AnimatePresence></Popover.Popup></Popover.Positioner></Popover.Portal>;`,
      ),
      `import { AnimatePresence } from "./own"; import { Popover } from "@base-ui/react/popover"; <AnimatePresence><Popover.Portal /></AnimatePresence>;`,
    ],
    invalid: [
      {
        code: code(
          `<AnimatePresence>{open && <Popover.Portal><Popover.Positioner /></Popover.Portal>}</AnimatePresence>;`,
        ),
        output: code(
          `<AnimatePresence>{open && <Popover.Portal keepMounted><Popover.Positioner /></Popover.Portal>}</AnimatePresence>;`,
        ),
        errors,
      },
      {
        code: code(
          `<AnimatePresence>{open ? <Dialog.Portal keepMounted={false} /> : null}</AnimatePresence>;`,
        ),
        output: code(
          `<AnimatePresence>{open ? <Dialog.Portal keepMounted /> : null}</AnimatePresence>;`,
        ),
        errors,
      },
      {
        code: code(
          `<Dialog.Portal><AnimatePresence>{open && <Dialog.Popup />}</AnimatePresence></Dialog.Portal>;`,
        ),
        output: code(
          `<Dialog.Portal keepMounted><AnimatePresence>{open && <Dialog.Popup />}</AnimatePresence></Dialog.Portal>;`,
        ),
        errors,
      },
      {
        code: `import { AnimatePresence } from "framer-motion"; import { Menu } from "@base-ui/react/menu"; <AnimatePresence>{open && <Menu.Portal />}</AnimatePresence>;`,
        output: `import { AnimatePresence } from "framer-motion"; import { Menu } from "@base-ui/react/menu"; <AnimatePresence>{open && <Menu.Portal keepMounted />}</AnimatePresence>;`,
        errors,
      },
    ],
  },
);
