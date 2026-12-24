# Contributing

Thanks for helping. The repo holds:

| Path                        | What                                                                                               |
| --------------------------- | -------------------------------------------------------------------------------------------------- |
| `src/rules/`                | One file per rule                                                                                  |
| `src/metadata.generated.ts` | Attributes, CSS variables and `nativeButton` defaults, generated from the docs in `@base-ui/react` |
| `tests/`                    | Rule tests, CLI tests, and tests that render the real Base UI                                      |

## What a pull request can be

Pull requests are for:

- **Bug fixes.** A false positive, a missed mistake, a wrong fix or a crash. A small fix for an obvious bug needs no issue. For a larger one, link the issue that shows the bug.
- **Doc fixes.** Wrong, outdated or unclear text.

Everything else goes to an issue: new rules, new options, and changes to what a rule is meant to report. A pull request for one of these is closed unless a maintainer asked for it in an issue; link that issue.

Pull requests we close:

- Links to, or instructions for, a product or service you work on or are paid to promote.
- Refactors, renames, cleanup or style changes, on their own or mixed into a fix.

## What a rule can be

- It catches code that passes `tsc` but goes wrong at runtime.
- It comes from the Base UI docs or source. General React advice, style preferences and migration help from other libraries are out of scope.
- It reports only what is certain. When a spread or a custom component hides the answer, it stays silent.

## Rules for a pull request

- **One problem per pull request.** Include every change the fix needs, tests and docs too, and nothing else. A second fix goes in its own pull request.
- **Show that it works.** Say how you found the problem, how you checked the fix, and what you saw. "Tests pass" is not evidence.
- **3 open pull requests per person.** A fourth is closed. Get one merged or closed first.
- **Name the AI tools you used.** In the pull request, give the harness (such as Claude Code, Codex or Cursor) and the model that wrote the code, or say none did. Pull requests without it are closed.
- **AI tools are fine. You still own the change.** Read every line before you open the pull request, run it yourself, and answer review comments yourself. Pull requests that look unread or untested are closed, and an account that sends them in bulk is blocked.

## Working on the code

```bash
pnpm install
pnpm check
```

`pnpm check` runs the type check, Oxlint, Oxfmt and the tests. CI runs it on every pull request. `pnpm format` fixes the formatting.

- Test code that must not be reported, as well as code that must.
- `tests/runtime-claims.test.tsx` and `tests/hierarchy-runtime.test.tsx` render the real Base UI to prove what the rules assume. A new rule adds its claim there.
- A new rule also goes in `src/index.ts`, `recommended.json`, `tests/fixtures/` and the table in `README.md`.
- Never edit `src/metadata.generated.ts`. After updating `@base-ui/react`, run `pnpm generate:metadata`.

## Commits and pull requests

- Pull request titles and commit subjects follow [Conventional Commits](https://www.conventionalcommits.org) with a scope, at most 72 characters: `fix(require-select-items): ...`, `docs(readme): ...`. The maintainer may reword the title when merging.
- Fill in the pull request template.
