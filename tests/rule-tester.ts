import { RuleTester } from "oxlint/plugins-dev";
import { describe, it } from "vitest";

RuleTester.describe = describe;
RuleTester.it = it;

export const ruleTester = new RuleTester({
  languageOptions: { parserOptions: { lang: "tsx" } },
});

/** Prepends the imports the snippets rely on. */
export const code = (jsx: string) => `
import * as React from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { Accordion, Avatar, Button, Collapsible, Combobox, Dialog, Drawer, Menu, NavigationMenu, Popover, ScrollArea, Select, Slider, Switch, Tabs, Toast, Toggle, ToggleGroup, Toolbar, Tooltip } from "@base-ui/react";
import { Custom } from "./custom";
${jsx}`;
