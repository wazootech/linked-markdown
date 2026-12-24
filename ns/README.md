# Linked Markdown Vocabulary

`ns.ttl` holds the `lmd:` terms, published at
<https://linked-markdown.wazoo.dev/ns>. `build.mjs` makes the page and the other
formats from it.

## Before you add a term

1. Use a standard term if one fits: schema.org, Dublin Core, FOAF or SHACL.
1. Otherwise, use the shared Wazoo vocabulary, <https://schema.wazoo.dev>.
1. Add one there only if both lack it.

Two rules hold wherever a term lives:

- **Terms describe documents, not products.** Two products must never create
  different names for the same idea.
- **Shared terms have one home.** Site prefixes, such as `docs:`, stay in the
  repository that uses them.

## Where this came from

[wiki#272](https://github.com/wazootech/wiki/issues/272) proposed a vocabulary
for the wiki tools alone. It was closed as too early, and
[#19](https://github.com/wazootech/linked-markdown/issues/19) kept its rules on
2026-09-04. It considered two homes for the terms: this site or
`schema.wazoo.dev`. The second is now the shared one.

[#31](https://github.com/wazootech/linked-markdown/issues/31) tracks replacing
the `lmd:` terms with shared ones. This address keeps working and will say what
replaces each term.
