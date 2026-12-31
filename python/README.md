# Linked Markdown Python

[![PyPI version](https://badge.fury.io/py/linked-markdown.svg)](https://pypi.org/project/linked-markdown/)
[![CI](https://github.com/wazootech/linked-markdown/actions/workflows/python.yml/badge.svg)](https://github.com/wazootech/linked-markdown/actions/workflows/python.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Python implementation of Linked Markdown, packaged for PyPI.

See the [wazootech/linked-markdown](https://github.com/wazootech/linked-markdown) repository for the specification, conformance suite, and reference documentation.

**Status:** All 26 conformance tests passing.

## API

```python
from linked_markdown import extract

result = extract(markdown)
# => ExtractResult(front_matter="...", body="...", attrs={...})
```

### `extract(content: str) -> ExtractResult[dict]`

Parses frontmatter from a Linked Markdown document. Supports YAML (`---`, `---yaml`, `= yaml =`), JSON (`---`, `---json`, `= json =`), and TOML (`---toml`, `+++`, `= toml =`) formats.

- Strips UTF-8 BOM and normalizes CRLF to LF before parsing.
- Returns `front_matter` with a trailing newline for non-empty frontmatter.
- `front_matter` is `""` for empty frontmatter (`---\n---`).
- `body` has leading newlines stripped.

### `LinkedMarkdownError`

Thrown for all error conditions. Has a `.code` property:

| Code | When |
|------|------|
| `LMD_NO_FRONTMATTER` | No frontmatter delimiters found |
| `LMD_INVALID_FRONTMATTER` | Unknown marker, unparseable content, non-object attrs, or no closing delimiter |

```python
try:
    extract(markdown)
except LinkedMarkdownError as e:
    if e.code == LMD_NO_FRONTMATTER:
        ...
```

### RDF Compatibility

The `attrs` returned by `extract()` is valid JSON-LD, directly loadable into RDFLib:

```python
import json
import rdflib

result = extract(markdown)
g = rdflib.Graph()
g.parse(data=json.dumps(result.attrs), format="json-ld")
```

## Development

```sh
cd python
uv sync
uv run pytest
```

The conformance suite is [`conformance/`](https://github.com/wazootech/linked-markdown/tree/main/conformance) in this repository.

## Releases

Publishing from this repository is off until PyPI trusts it ([#38](https://github.com/wazootech/linked-markdown/issues/38)). After that, bump `version` in `python/pyproject.toml` and push a `python-v<version>` tag to publish it.
