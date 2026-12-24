# oxlint-plugin-base-ui

[![npm](https://img.shields.io/npm/v/oxlint-plugin-base-ui)](https://www.npmjs.com/package/oxlint-plugin-base-ui)
[![License](https://img.shields.io/github/license/caru-ini/oxlint-plugin-base-ui)](LICENSE)

Catch the [Base UI](https://base-ui.com) mistakes that TypeScript lets through.

```tsx
<Select.Root defaultValue="light">
  <Select.Trigger>
    <Select.Value /> {/* shows "light", not "Light theme" */}
  </Select.Trigger>
  ...
  <Select.Item value="light">
    <Select.ItemText>Light theme</Select.ItemText>
  </Select.Item>
</Select.Root>
```

```text
base-ui(require-select-items): <Select.Value> shows the raw value ("light") instead of the item's label (Light theme).
```

Every rule comes from the Base UI docs or source, and reports only what it can be certain about. Parts are recognized by their `@base-ui/react` import, so your own wrappers are checked where they are defined, not where they are used.

```bash
npm install -D oxlint-plugin-base-ui
```

Rules are off until you enable them. Turn them all on in `.oxlintrc.json`:

```json
{
  "extends": ["./node_modules/oxlint-plugin-base-ui/recommended.json"]
}
```

To turn one off, add it to `rules`, as in `"base-ui/require-select-items": "off"`.

## Rules

| Rule                                         | Reports                                                                                                                                    | Fix        |
| :------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------- | :--------- |
| `no-cancel-after-await`                      | `eventDetails.cancel()` after an `await` or in `.then()`, where it has no effect                                                           | -          |
| `no-combobox-label-for-input`                | `Combobox.Label` used to label `Combobox.Input`; it only labels `Combobox.Trigger`                                                         | -          |
| `no-component-as-render`                     | `render={MyButton}` instead of `render={<MyButton />}`. Base UI calls it as a plain function, so its hooks can break when `render` changes | Suggestion |
| `no-unknown-css-vars`                        | Misspelled Base UI CSS variables, or ones that belong to another component                                                                 | -          |
| `no-unknown-data-attributes`                 | Tailwind variants in `className` that use a `data-*` attribute the part never sets                                                         | -          |
| `render-function-spread-props`               | A `render` function that does not pass on the props it receives                                                                            | -          |
| `require-keep-mounted-for-lazy-avatar`       | `Avatar.Image` with `loading="lazy"` or `next/image` but no `keepMounted`                                                                  | Suggestion |
| `require-keep-mounted-with-animate-presence` | A `Portal` animated with `<AnimatePresence>` but no `keepMounted`                                                                          | `--fix`    |
| `require-native-button-false`                | A button part rendered as another tag without `nativeButton={false}`                                                                       | `--fix`    |
| `require-native-button-true`                 | A part rendered as a `<button>` while `nativeButton` is false                                                                              | `--fix`    |
| `require-select-items`                       | `Select.Value` showing the raw value because `Select.Root` has no `items`                                                                  | -          |
| `require-toggle-value`                       | A `Toggle` without `value` in a `ToggleGroup` whose value is used                                                                          | -          |
| `valid-part-hierarchy`                       | Parts outside their required parent, such as `Popup` outside `Positioner`                                                                  | -          |
