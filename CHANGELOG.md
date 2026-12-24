# Changelog

What each release changes for people who use the plugin. Each release on GitHub also links every commit.

## v0.2.0

- **Turn on every rule with one line.** Extend `./node_modules/oxlint-plugin-base-ui/recommended.json` in `.oxlintrc.json` instead of listing the rules.

## v0.1.0

- **First release.** 13 rules for Base UI mistakes that TypeScript lets through, from missing parent parts to a `Select.Value` that shows the raw value. Three of them come with a fix through `--fix`, and two offer a suggestion. Needs Oxlint 1.26 or later.
