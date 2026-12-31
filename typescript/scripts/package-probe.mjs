// Parses one small document per front matter format with the installed package,
// and one without front matter. It fails if a result is wrong, and prints what
// it saw as one line of JSON. check-package.ts runs this same file on Node.js,
// Bun and Deno and compares the lines, so it uses only syntax and globals that
// all three have.
//
// Usage: <runtime> package-probe.mjs <package specifier>
import { deepStrictEqual, ok, throws } from "node:assert/strict";
import process from "node:process";

const api = await import(process.argv[2]);
const { extract, LinkedMarkdownError, LMD_NO_FRONTMATTER } = api;

const attrs = { "@id": "https://example.org/a", name: "A", tags: ["x", "y"] };
const frontMatter = {
  yaml: '"@id": https://example.org/a\nname: A\ntags: [x, y]\n',
  json: '{ "@id": "https://example.org/a", "name": "A", "tags": ["x", "y"] }\n',
  toml: '"@id" = "https://example.org/a"\nname = "A"\ntags = ["x", "y"]\n',
};
const results = Object.entries(frontMatter).map(([format, text]) => {
  const result = extract(`---${format}\n${text}---\n\n# Hello\n`);
  deepStrictEqual(
    { ...result, attrs: { ...result.attrs } },
    { frontMatter: text, body: "# Hello\n", attrs },
  );
  return result;
});

throws(
  () => extract("# No front matter\n"),
  (error) => {
    ok(error instanceof LinkedMarkdownError);
    return error.code === LMD_NO_FRONTMATTER;
  },
);

console.log(JSON.stringify({ exports: Object.keys(api).sort(), results }));
