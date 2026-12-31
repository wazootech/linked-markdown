# Agent guidelines

## What this folder is

This folder contains the TypeScript implementation of Linked Markdown, published to
npm as `@wazootech/linked-markdown`. The toolchain is Bun; the package also runs
on Node.js, Deno and in browsers. Run every command from `typescript/`.

## How to work here

- `package.json` is the manifest of the npm package. `bun run build` makes
  `dist/` with tsdown, which needs Node.js 22.18 or 24.11 and newer.
- The package has no runtime dependencies. npm users can't install `@std`
  packages from JSR, so they are devDependencies (`npm:@jsr/<scope>__<name>`
  aliases, resolved through the `@jsr` scope in `bunfig.toml`) and the build
  copies them into `dist/index.js`. `tsdown.config.ts` lists the copied packages
  and the build fails when that list changes; update `THIRD_PARTY_NOTICES.md`
  with it.
- `bun run check:package` packs `dist/`, installs the file in an empty project,
  and uses it on Node.js, Bun and Deno, which must all be on your PATH. Run
  `bun run build` first. It is not part of `bun run ci`; CI runs it on Linux and
  Windows.
- `scripts/check-package.ts` lists every exported name. When you add or remove
  one, update the list in the same pull request.
- In `scripts/` and `test/`, use `node:` APIs, never `Deno.*`. In `src/`, use
  neither: the package runs in browsers.
- Tests use `node:test` and `node:assert/strict`, run by `bun test`; no
  `bun:test` and no `@std/assert`.
- Run `bun run ci` for the whole local gate: `bun fmt --check`, Oxlint, `bun
check`, and the tests.
- Keep exported API changes reflected in README examples.
- Don't bump `version` yet: publishing from this repository is off (see
  [Releases](README.md#releases)). Never run `npm publish` by hand.

## Code health

Family-wide rules live in the
[wazootech workspace constitution](https://github.com/wazootech/workspace/blob/main/AGENTS.md#code-health-standards);
this folder's specifics:

- Before pushing, run `bun run ci`; `typescript.yml` runs it when this folder or
  `conformance/` changes.
- After writing tests, run `bun run mutation --mutate src/errors.ts` on the source
  files they cover, one by one or with commas. Add `:10-40` to a path to check only
  those lines. Stryker changes the code in small ways and lists each change that no
  test noticed ("Survived"). Read that list: each one is a gap in the tests, or a
  change that makes no difference. Don't write a test just to raise the score, and
  don't run it in CI.
- Oxlint (`.oxlintrc.json`, `--deny-warnings`) enforces `no-explicit-any` and
  `ban-ts-comment` (no `@ts-ignore`), and `tsconfig.json` sets `strict: true`.
  `bun fmt` is the formatter; `.prettierignore` lists what it skips.
- Workflow actions are pinned to full commit SHAs with a version comment. Bun
  floats on `1.x` in every workflow (the one allowed unpinned toolchain, owner
  decision 2026-11-23, wazootech/workspace#50) and CI installs with
  `bun install --frozen-lockfile`, so commit any `bun.lock` change.
- The `code-health` job in `typescript.yml` fails on a file over 120 lines of code (300 for tests);
  files that were already over it are listed there with a ceiling that only
  shrinks. A `TODO`/`FIXME` without an issue link only warns.
