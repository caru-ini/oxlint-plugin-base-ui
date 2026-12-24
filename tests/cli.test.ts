import { spawnSync } from "node:child_process";
import { copyFileSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import plugin from "../src/index.ts";
import recommended from "../recommended.json" with { type: "json" };
import { afterEach, beforeEach, expect, it } from "vitest";

const root = fileURLToPath(new URL("..", import.meta.url));
const fixtures = join(root, "tests/fixtures");
let directory: string;

beforeEach(() => {
  directory = mkdtempSync(join(tmpdir(), "oxlint-plugin-base-ui-"));
});
afterEach(() => rmSync(directory, { recursive: true }));

function lint(fixture: string, ...flags: string[]) {
  const file = join(directory, fixture);
  copyFileSync(join(fixtures, fixture), file);
  const { status, stdout } = spawnSync(
    join(root, "node_modules/.bin/oxlint"),
    ["-c", join(fixtures, "oxlint.json"), "-f", "json", ...flags, file],
    { encoding: "utf8" },
  );
  const { diagnostics } = JSON.parse(stdout) as { diagnostics: { code: string }[] };
  return {
    status,
    codes: diagnostics.map(({ code }) => code).sort(),
    output: readFileSync(file, "utf8"),
  };
}

it("recommended.json enables every rule", () => {
  expect(Object.keys(recommended.rules)).toEqual(
    Object.keys(plugin.rules).map((rule) => `base-ui/${rule}`),
  );
});

it("reports every rule on the invalid fixture", () => {
  const { status, codes } = lint("invalid.tsx");
  expect(status).toBe(1);
  expect(codes).toEqual([
    "base-ui(no-cancel-after-await)",
    "base-ui(no-combobox-label-for-input)",
    "base-ui(no-component-as-render)",
    "base-ui(no-unknown-css-vars)",
    "base-ui(no-unknown-css-vars)",
    "base-ui(no-unknown-data-attributes)",
    "base-ui(render-function-spread-props)",
    "base-ui(require-keep-mounted-for-lazy-avatar)",
    "base-ui(require-keep-mounted-with-animate-presence)",
    "base-ui(require-native-button-false)",
    "base-ui(require-native-button-false)",
    "base-ui(require-native-button-true)",
    "base-ui(require-select-items)",
    "base-ui(require-toggle-value)",
    "base-ui(valid-part-hierarchy)",
    "base-ui(valid-part-hierarchy)",
  ]);
});

it("reports nothing on the valid fixture", () => {
  expect(lint("valid.tsx")).toMatchObject({ status: 0, codes: [] });
});

it("--fix only applies the safe fixes", () => {
  const { codes, output } = lint("invalid.tsx", "--fix");
  expect(output).toContain("<Button render={<div />} nativeButton={false}>");
  expect(output).toContain('<Button render={<a href="/docs" />}>');
  expect(output).toContain("<Popover.Portal keepMounted>");
  expect(output).toContain("<Switch.Root render={<button />} nativeButton />");
  expect(output).not.toContain("<Avatar.Image keepMounted");
  expect(codes).toHaveLength(13);
});

it("--fix-suggestions applies the suggestions", () => {
  const { output } = lint("invalid.tsx", "--fix-suggestions");
  expect(output).toContain("<Avatar.Image keepMounted");
  expect(output).toContain("<Dialog.Trigger render={<MyButton />} />");
});
