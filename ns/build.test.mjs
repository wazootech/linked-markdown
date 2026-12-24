import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { NAMESPACE, pageHtml, toJsonLd } from "./build.mjs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const spec = read("../spec/index.md");
const jsonLd = toJsonLd(read("ns.ttl"));
const page = pageHtml(jsonLd);
const terms = jsonLd["@graph"].slice(1);
const onPage = [...page.matchAll(/<section id="(\w+)">/g)].map((match) => match[1]);

test("every lmd: term in the spec is on the page, and the other way round", () => {
  const inSpec = new Set([...spec.matchAll(/\blmd:(\w+)/g)].map((match) => match[1]));
  assert.ok(inSpec.size > 0);
  assert.deepEqual([...onPage].sort(), [...inSpec].sort());
});

test("the terms, their descriptions and their replacements are those of the spec's Appendix B", () => {
  const appendix = spec.split("## Appendix B: LMD namespace")[1].split("\n## ")[0];
  const rows = [...appendix.matchAll(/^\| `(lmd:\w+)` \| (.+) \| `(\w+:\w+)` \|$/gm)];
  assert.deepEqual(
    terms.map((term) => [
      term["@id"],
      term["rdfs:comment"],
      term["dcterms:isReplacedBy"]["@id"],
    ]),
    rows.map(([, ...cells]) => cells),
  );
  for (const [, , description, replacement] of rows) {
    const [prefix, name] = replacement.split(":");
    const link = `<a href="${jsonLd["@context"][prefix]}${name}"><code>${replacement}</code></a>`;
    assert.ok(page.includes(`<p>${description}</p>\n<p>Replaced by: ${link}</p>`));
  }
});

test("lmd: is the namespace that the spec gives, and each term says who defines it", () => {
  assert.equal(jsonLd["@context"].lmd, NAMESPACE);
  assert.ok(spec.includes(`The \`lmd:\` prefix expands to \`${NAMESPACE}\`.`));
  const vocabulary = jsonLd["@graph"][0]["@id"];
  assert.equal(`${vocabulary}#`, NAMESPACE);
  for (const term of terms) {
    assert.deepEqual(term["rdfs:isDefinedBy"], { "@id": vocabulary });
    assert.equal(`lmd:${term["rdfs:label"]}`, term["@id"]);
  }
});

test("the JSON-LD in the page equals the JSON-LD file", () => {
  const script = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(page);
  assert.deepEqual(JSON.parse(script[1]), jsonLd);
});

test("Turtle that the reader does not know is an error", () => {
  const prefix = "@prefix lmd: <https://example.org/#> .\n";
  for (const turtle of [
    "lmd:a\n  a lmd:b .",
    `${prefix}lmd:a\n  a lmd:b , lmd:c .`,
    `${prefix}lmd:a\n  a lmd:b ;`,
    `${prefix}lmd:a\n  a lmd:b ;\n  a lmd:c .`,
    `${prefix}lmd:a a lmd:b .`,
  ]) {
    assert.throws(() => toJsonLd(turtle), Error, turtle);
  }
});
