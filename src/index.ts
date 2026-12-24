import { eslintCompatPlugin } from "@oxlint/plugins";
import { noCancelAfterAwait } from "./rules/no-cancel-after-await.ts";
import { noComboboxLabelForInput } from "./rules/no-combobox-label-for-input.ts";
import { noComponentAsRender } from "./rules/no-component-as-render.ts";
import { noUnknownCssVars } from "./rules/no-unknown-css-vars.ts";
import { noUnknownDataAttributes } from "./rules/no-unknown-data-attributes.ts";
import { renderFunctionSpreadProps } from "./rules/render-function-spread-props.ts";
import { requireKeepMountedForLazyAvatar } from "./rules/require-keep-mounted-for-lazy-avatar.ts";
import { requireKeepMountedWithAnimatePresence } from "./rules/require-keep-mounted-with-animate-presence.ts";
import { requireNativeButtonFalse } from "./rules/require-native-button-false.ts";
import { requireNativeButtonTrue } from "./rules/require-native-button-true.ts";
import { requireSelectItems } from "./rules/require-select-items.ts";
import { requireToggleValue } from "./rules/require-toggle-value.ts";
import { validPartHierarchy } from "./rules/valid-part-hierarchy.ts";

export default eslintCompatPlugin({
  meta: { name: "base-ui" },
  rules: {
    "no-cancel-after-await": noCancelAfterAwait,
    "no-combobox-label-for-input": noComboboxLabelForInput,
    "no-component-as-render": noComponentAsRender,
    "no-unknown-css-vars": noUnknownCssVars,
    "no-unknown-data-attributes": noUnknownDataAttributes,
    "render-function-spread-props": renderFunctionSpreadProps,
    "require-keep-mounted-for-lazy-avatar": requireKeepMountedForLazyAvatar,
    "require-keep-mounted-with-animate-presence": requireKeepMountedWithAnimatePresence,
    "require-native-button-false": requireNativeButtonFalse,
    "require-native-button-true": requireNativeButtonTrue,
    "require-select-items": requireSelectItems,
    "require-toggle-value": requireToggleValue,
    "valid-part-hierarchy": validPartHierarchy,
  },
});
