# Contributing

Bug fixes and doc fixes are welcome as pull requests. For a new rule, open an issue first.

## What a rule can be

- It catches code that passes `tsc` but goes wrong at runtime.
- It comes from the Base UI docs or source. General React advice, style preferences and migration help from other libraries are out of scope.
- It reports only what is certain. When a spread or a custom component hides the answer, it stays silent.

## Setup

```bash
pnpm install
pnpm check
```

`pnpm check` runs the type check, Oxlint, Oxfmt and the tests, as CI does. `pnpm format` fixes the formatting.

## Changing a rule

- Rules live in `src/rules/`, with a test of the same name in `tests/`. Cover code that must not be reported, too.
- `tests/runtime-claims.test.tsx` and `tests/hierarchy-runtime.test.tsx` render the real Base UI to prove what a rule assumes. Add the claim behind a new rule there.
- Add a new rule to `src/index.ts`, `tests/fixtures/` and the table in `README.md`.
- `src/metadata.generated.ts` is generated from the docs inside `@base-ui/react`. After updating that package, run `pnpm generate:metadata` instead of editing the file.

Commit subjects and pull request titles follow [Conventional Commits](https://www.conventionalcommits.org).
