import { requireKeepMountedForLazyAvatar } from "../src/rules/require-keep-mounted-for-lazy-avatar.ts";
import { code, ruleTester } from "./rule-tester.ts";

const suggest = (output: string) => [{ messageId: "addKeepMounted", output: code(output) }];

ruleTester.run("require-keep-mounted-for-lazy-avatar", requireKeepMountedForLazyAvatar, {
  valid: [
    code(`<Avatar.Image src="/a.png" />;`),
    code(`<Avatar.Image src="/a.png" loading="eager" />;`),
    code(`<Avatar.Image keepMounted loading="lazy" />;`),
    code(`<Avatar.Image keepMounted={keep} loading="lazy" />;`),
    code(`<Avatar.Image {...props} loading="lazy" />;`),
    code(`<Avatar.Image keepMounted render={<Image src="/a.png" />} />;`),
    code(`<Avatar.Image render={<Custom />} />;`),
    code(`<img loading="lazy" />;`),
  ],
  invalid: [
    {
      code: code(`<Avatar.Image src="/a.png" loading="lazy" />;`),
      errors: [
        {
          messageId: "lazy",
          suggestions: suggest(`<Avatar.Image keepMounted src="/a.png" loading="lazy" />;`),
        },
      ],
    },
    {
      code: code(`<Avatar.Image keepMounted={false} render={<img loading="lazy" />} />;`),
      errors: [
        {
          messageId: "lazy",
          suggestions: suggest(`<Avatar.Image keepMounted render={<img loading="lazy" />} />;`),
        },
      ],
    },
    {
      code: code(`<Avatar.Image render={(props) => <Image {...props} />} />;`),
      errors: [
        {
          messageId: "nextImage",
          suggestions: suggest(
            `<Avatar.Image keepMounted render={(props) => <Image {...props} />} />;`,
          ),
        },
      ],
    },
  ],
});
