<p align="center">
  <a href="https://docs.wazoo.dev">
    <img src="https://wazoo.dev/assets/wazoo.svg" alt="Wazoo Worlds" width="120" />
  </a>
  <br /><br />
  <em>TypeScript implementation of Linked Markdown.</em>
  <br /><br />
  <a href="https://www.npmjs.com/package/@wazootech/linked-markdown"><img src="https://img.shields.io/npm/v/%40wazootech%2Flinked-markdown" alt="npm" /></a>
  <a href="https://www.npmjs.com/package/@wazootech/linked-markdown"><img src="https://img.shields.io/npm/dm/%40wazootech%2Flinked-markdown" alt="npm downloads" /></a>
  <a href="https://github.com/wazootech/linked-markdown/tree/main/typescript"><img src="https://img.shields.io/badge/GitHub-black?logo=github" alt="GitHub" /></a>
  <a href="https://deepwiki.com/wazootech/linked-markdown"><img src="https://deepwiki.com/badge.svg" alt="Ask DeepWiki" /></a>
</p>

Reads the YAML, JSON or TOML front matter of a Markdown document as JSON-LD. The
package has no dependencies, and works on Node.js, Bun, Deno and in browsers.

See the
[wazootech/linked-markdown](https://github.com/wazootech/linked-markdown)
repository for the specification, conformance suite, and reference
documentation.

## Install

```sh
npm install @wazootech/linked-markdown     # Node.js 22 or newer
bun add @wazootech/linked-markdown         # Bun
deno add npm:@wazootech/linked-markdown    # Deno
```

Deno waits a day before it installs a new release. To get one sooner, add
`--minimum-dependency-age=0` to the command.

Version 0.1.0 was published on JSR as `@wazoo/linked-markdown`. The exports are
the same. One result changed: a document that is only an opening marker, such as
`+++`, now throws `LMD_INVALID_FRONTMATTER` instead of `LMD_NO_FRONTMATTER`.

### In a browser, without a build step

[esm.sh](https://esm.sh) serves the package as an ES module. An import map lets
browser modules import it by name.

```html
<script type="importmap">
  {
    "imports": {
      "@wazootech/linked-markdown": "https://esm.sh/@wazootech/linked-markdown@0.1.1"
    }
  }
</script>
<script type="module">
  import { extract } from "@wazootech/linked-markdown";
</script>
```

## API

```ts
import { extract, LinkedMarkdownError } from "@wazootech/linked-markdown";

const result = extract(markdown);
// => { attrs: { "@id": "...", "@type": "...", ... }, frontMatter: "...", body: "..." }
```

### `extract<T>(content: string): { attrs: T, frontMatter: string, body: string }`

Parses frontmatter from a Linked Markdown document. Supports YAML (`---`,
`---yaml`, `= yaml =`), JSON (`---`, `---json`, `= json =`), and TOML
(`---toml`, `+++`, `= toml =`) formats.

- Strips UTF-8 BOM and normalizes CRLF to LF before parsing.
- Returns `frontMatter` with a trailing newline for non-empty frontmatter
  (matching the conformance spec).
- `frontMatter` is `""` for empty frontmatter (`---\n---`).
- `body` has leading newlines stripped (after the closing delimiter).

### `LinkedMarkdownError`

Thrown for all error conditions. Has a `code` property for programmatic
handling:

| Code                      | When                                                                           |
| ------------------------- | ------------------------------------------------------------------------------ |
| `LMD_NO_FRONTMATTER`      | No frontmatter delimiters found                                                |
| `LMD_INVALID_FRONTMATTER` | Unknown marker, unparseable content, non-object attrs, or no closing delimiter |

```ts
try {
  extract(markdown);
} catch (e) {
  if (e instanceof LinkedMarkdownError && e.code === "LMD_NO_FRONTMATTER") {
    // handle
  }
}
```

### RDF Compatibility

The `attrs` returned by `extract()` is valid JSON-LD, directly convertible to
RDF/JS quads:

```ts
import jsonld from "jsonld";

const result = extract(markdown);
const quads = await jsonld.toRDF(result.attrs);
```

## Development

```sh
cd typescript
bun install

# Format, lint, type check and tests (what CI runs)
bun run ci

# Build the npm package, install it in an empty project, and use it on Node.js,
# Bun and Deno, which must all be on your PATH (CI runs this too)
bun run build && bun run check:package

# Run all tests
bun test

# Run conformance tests only
bun test test/conformance_test.ts
```

The conformance suite is [`conformance/`](https://github.com/wazootech/linked-markdown/tree/main/conformance) in this repository.

## Releases

Publishing from this repository is off until npm trusts it
([#38](https://github.com/wazootech/linked-markdown/issues/38)). Until then, a
version bump here publishes nothing. The rest of this section applies after that.

To publish a version, bump `version` in `typescript/package.json` in a pull request (a
patch, unless the change breaks callers) and merge it. There is no tag or GitHub
release to create. A merge that doesn't change the version publishes nothing.

The `publish.yml` workflow runs the tests, checks the packed file on Node.js, Bun and
Deno, and publishes that same file. A version with a suffix, such as
`0.2.0-rc.0`, goes to the `next` tag instead of `latest`.

npm accepts the publish because this repository's `publish.yml` is the package's
trusted publisher, so there is no npm token to store or rotate. After publishing,
a second job installs the new version from npm and checks it. If only that job
fails, re-run it on its own.

## Shoulders

This implementation stands on the shoulders of:

- [`@std/front-matter`](https://jsr.io/@std/front-matter): front matter
  extraction for JSON, YAML, and TOML formats. It is built into the package;
  [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) has its license.
- [`wazootech/linked-markdown`](https://github.com/wazootech/linked-markdown):
  the Linked Markdown specification and conformance suite
