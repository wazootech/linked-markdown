# Agent guidelines

## What this folder is

This folder contains the Python implementation of Linked Markdown. Run every command from `python/`.

## How to work here

- Use `pyproject.toml` as the source of truth for package metadata and tooling.
- Prefer `uv` workflows when dependencies or lockfile behavior matter.
- Run focused pytest checks for behavior changes, and run Ruff formatting/linting
  when touching Python code.
- Keep public API changes documented in `README.md` or the appropriate docs.

## Code health

Family-wide rules live in the [wazootech workspace constitution](https://github.com/wazootech/workspace/blob/main/AGENTS.md#code-health-standards); this folder's specifics:

- Before pushing, run `uv run ruff check && uv run ruff format --check && uv run pytest` (`python.yml` runs the same when this folder or `conformance/` changes).
- Don't push a `python-v*` tag yet: publishing from this repository is off (see `README.md`).
