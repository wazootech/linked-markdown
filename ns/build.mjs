/**
 * Builds the page and the RDF files of https://linked-markdown.wazoo.dev/ns from
 * ns.ttl. It needs only Node.js; scripts/build-site.sh runs it:
 *
 *     node ns/build.mjs _site
 */
import { copyFileSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

/** The IRI that the `lmd:` prefix stands for. */
export const NAMESPACE = "https://linked-markdown.wazoo.dev/ns#";

const PREFIX = /^@prefix (\w+): <([^<>\s]+)> \.$/;
const SUBJECT = /^(?:<[^<>\s]+>|\w+:\w+)$/;
const PREDICATE = /^ {2}(a|\w+:\w+) (<[^<>\s]+>|\w+:\w+|"(?:[^"\\]|\\["\\])*") ([;.])$/;

/**
 * Reads ns.ttl as JSON-LD. It knows only the form of Turtle used there, and
 * throws on any other line instead of skipping it.
 *
 * @param {string} turtle
 * @returns {{ "@context": Record<string, string>, "@graph": Record<string, any>[] }}
 */
export function toJsonLd(turtle) {
  const context = {};
  const graph = [];
  let open = false;
  const iri = (text) => {
    if (text.startsWith("<")) return text.slice(1, -1);
    if (!(text.split(":")[0] in context)) throw new Error(`Unknown prefix: ${text}`);
    return text;
  };
  for (const line of turtle.split(/\r?\n/)) {
    if (line === "" || line.startsWith("#")) continue;
    const [, prefix, namespace] = PREFIX.exec(line) ?? [];
    const [, predicate, object, end] = PREDICATE.exec(line) ?? [];
    if (!open && prefix) {
      context[prefix] = namespace;
    } else if (!open && SUBJECT.test(line)) {
      graph.push({ "@id": iri(line) });
      open = true;
    } else if (open && predicate) {
      const key = predicate === "a" ? "@type" : iri(predicate);
      const node = graph.at(-1);
      if (key in node) throw new Error(`${node["@id"]} repeats ${key}`);
      if (object.startsWith('"')) node[key] = JSON.parse(object);
      else node[key] = key === "@type" ? iri(object) : { "@id": iri(object) };
      open = end === ";";
    } else {
      throw new Error(`Can't read this line of ns.ttl: ${line}`);
    }
  }
  if (open) throw new Error("ns.ttl ends inside a statement");
  return { "@context": context, "@graph": graph };
}

const escapeHtml = (text) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");

function termHtml(term, context) {
  const name = escapeHtml(term["@id"].slice("lmd:".length));
  const kind = term["@type"] === "rdfs:Class" ? "Type" : "Property";
  const replacement = escapeHtml(term["dcterms:isReplacedBy"]["@id"]);
  const [prefix, local] = replacement.split(":");
  return `<section id="${name}">
<h2><code>lmd:${name}</code></h2>
<p>${escapeHtml(term["rdfs:comment"])}</p>
<p>Replaced by: <a href="${context[prefix]}${local}"><code>${replacement}</code></a></p>
<p>${kind}: <a href="#${name}">${NAMESPACE}${name}</a></p>
</section>`;
}

/**
 * Makes the page. build-site.sh adds style.css after its `</style>` line.
 *
 * @param {ReturnType<typeof toJsonLd>} jsonLd
 * @returns {string}
 */
export function pageHtml(jsonLd) {
  const [vocabulary, ...terms] = jsonLd["@graph"];
  const title = escapeHtml(vocabulary["dcterms:title"]);
  const description = escapeHtml(vocabulary["dcterms:description"]);
  // `<` could otherwise end the script element early.
  const embedded = JSON.stringify(jsonLd, null, 2).replaceAll("<", "\\u003c");
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<meta name="description" content="${description}" />
<title>${title}</title>
<link rel="canonical" href="${vocabulary["@id"]}" />
<link rel="alternate" type="text/turtle" href="/ns.ttl" />
<link rel="alternate" type="application/ld+json" href="/ns.jsonld" />
<style>
body { overflow-wrap: break-word; }
</style>
<script type="application/ld+json">
${embedded}
</script>
</head>
<body>
<h1>${title}</h1>
<p>${description}</p>
<p>The prefix expands to <code>${NAMESPACE}</code>. The
<a href="/spec/">Linked Markdown specification</a> lists these terms and
their replacements. The addresses keep working for documents that use them.</p>
<p>For tools: <a href="/ns.ttl">Turtle</a> or <a href="/ns.jsonld">JSON-LD</a>.</p>
${terms.map((term) => termHtml(term, jsonLd["@context"])).join("\n")}
</body>
</html>
`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const output = process.argv[2];
  if (!output) throw new Error("Usage: node ns/build.mjs <output directory>");
  const source = (name) => new URL(name, import.meta.url);
  const jsonLd = toJsonLd(readFileSync(source("ns.ttl"), "utf8"));
  writeFileSync(join(output, "ns.html"), pageHtml(jsonLd));
  writeFileSync(join(output, "ns.jsonld"), JSON.stringify(jsonLd, null, 2) + "\n");
  copyFileSync(source("ns.ttl"), join(output, "ns.ttl"));
  copyFileSync(source("_headers"), join(output, "_headers"));
}
