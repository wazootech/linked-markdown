# Agent Guide for Linked Markdown

This repository holds the **Linked Markdown (LMD)** specification, the shared
conformance suite, the Python and TypeScript libraries, and community materials.

## Verification

Read [`python/AGENTS.md`](python/AGENTS.md) or
[`typescript/AGENTS.md`](typescript/AGENTS.md) before working in either folder.

- **`typescript/`**: `bun install --frozen-lockfile --ignore-scripts && bun run ci`
- **`python/`**: `uv run ruff check && uv run ruff format --check && uv run pytest`
- **`ns/`**: `node --test ns/*.test.mjs`

Both libraries test against `conformance/`, so run both suites after changing it.
CI runs each library's checks when its folder or `conformance/` changes.

## Style guidelines

- **Rule:** Use ATX `#` headings only (no Setext underlines); wiki tooling does not index underlined headings for title, TOC, or fragment links.
- **Rule:** Use title-case H1 headings (page title; align with `headline` frontmatter). Use sentence-case H2+ headings (capitalize only the first word and proper nouns). Avoid numbered headings; keep headings concise and clear.
- **Rule:** Avoid using horizontal rules (`---`) for thematic breaks within page bodies.

## Project structure

- **`spec/`** — The LMD specification (W3C JSON-LD CG work item)
- **`ns/`** — The `lmd:` terms of earlier drafts and what replaces them, published at https://linked-markdown.wazoo.dev/ns
- **`conformance/`** — Shared language-agnostic conformance test suite
- **`python/`** — The Python library, `linked-markdown` on PyPI
- **`typescript/`** — The TypeScript library, `@wazootech/linked-markdown` on npm
- **`paper/`** — The academic paper describing LMD
- **`community/`** — W3C Community Group introduction materials
- **`examples/`** — Example LMD documents

## Specification

The LMD spec defines a single processor tier: **LMD-Extract**. A conforming processor parses frontmatter from a Linked Markdown document and returns `{ frontMatter, body, attrs }`.

See [spec/index.md](spec/index.md) for full details.

## Site

Merging to `main` deploys https://linked-markdown.wazoo.dev (Cloudflare Workers Builds). `scripts/build-site.sh` copies every Markdown, JSON, BibTeX and PDF file it finds, so exclude any new folder that is not part of the site, as it does for `python/` and `typescript/`.

## Code health

Family-wide rules live in the [wazootech workspace constitution](https://github.com/wazootech/workspace/blob/main/AGENTS.md#code-health-standards); this repo's specifics:

- Outside `python/` and `typescript/` there is no formatter. `node --test ns/*.test.mjs` checks that the published `lmd:` terms and their replacements (`ns/ns.ttl`) equal those in `spec/index.md`; change both together. Verify other spec changes with both libraries as described under Verification.
- `.github/workflows/secret-scan.yml` runs gitleaks on every PR and push to `main`.
- Actions in `.github/workflows/` are pinned to commit SHAs; `renovate.json` keeps them current.
- `.github/CODEOWNERS` assigns `* @EthanThatOneKid`.
