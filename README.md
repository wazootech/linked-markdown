# Linked Markdown

[![npm](https://img.shields.io/npm/v/%40wazootech%2Flinked-markdown)](https://www.npmjs.com/package/@wazootech/linked-markdown)
[![PyPI version](https://badge.fury.io/py/linked-markdown.svg)](https://pypi.org/project/linked-markdown/)
[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.21216085.svg)](https://doi.org/10.5281/zenodo.21216085)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

A specification for structuring, validating, and querying typed Markdown documents as first-class semantic graph nodes.

```md
---
{
  "@id": "https://example.org/docs/ethan-davidson",
  "@type": "schema:Person",
  "@context": {
    "schema": "https://schema.org/"
  },
  "schema:givenName": "Ethan",
  "schema:familyName": "Davidson"
}
---

# Ethan Davidson

Ethan Davidson is a [knowledge graph engineer](./roles/knowledge-graph-engineer.md).
```

- [**spec/**](./spec/) — The LMD specification (W3C JSON-LD CG work item)
- [**ns**](https://linked-markdown.wazoo.dev/ns) — The `lmd:` terms of earlier drafts and the standard terms that replace them, as a page, Turtle and JSON-LD
- [**conformance/**](./conformance/) — Shared language-agnostic conformance test suite
- [**paper/**](./paper/) — "LMD: Linked Markdown — Markdown as Semantic Infrastructure" [![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.21216085.svg)](https://doi.org/10.5281/zenodo.21216085)
- [**community/**](./community/) — W3C Community Group introduction materials
- [**TypeScript implementation**](https://github.com/wazootech/linked-markdown/tree/main/typescript) — [`@wazootech/linked-markdown`](https://www.npmjs.com/package/@wazootech/linked-markdown) on npm
- [**Python implementation**](https://github.com/wazootech/linked-markdown/tree/main/python) — [`linked-markdown`](https://pypi.org/project/linked-markdown/) on PyPI

### Installation

```sh
# Python
pip install linked-markdown
```

```sh
# TypeScript
npm install @wazootech/linked-markdown     # Node.js 22 or newer
bun add @wazootech/linked-markdown         # Bun
deno add npm:@wazootech/linked-markdown    # Deno
```

### RDF compatibility

The `attrs` returned by `extract()` is valid JSON-LD, directly loadable into the standard RDF library of your choice:

**Python** — uses `rdflib`:

```python
import json
import rdflib
from linked_markdown import extract

result = extract(markdown)
g = rdflib.Graph()
g.parse(data=json.dumps(result.attrs), format="json-ld")
```

**TypeScript** — uses `jsonld`:

```ts
import jsonld from "jsonld";
import { extract } from "@wazootech/linked-markdown";

const result = extract(markdown);
const quads = await jsonld.toRDF(result.attrs);
```


