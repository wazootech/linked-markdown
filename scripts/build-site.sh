#!/usr/bin/env bash
# Builds the static site into _site/: Markdown pages rendered to HTML with
# pandoc, plus the raw .md, .json, .bib and .pdf sources copied alongside, and
# the /ns page and its RDF files, which ns/build.mjs makes from ns/ns.ttl.
# The libraries in python/ and typescript/ are not part of the site.
#
# The Cloudflare Workers Builds build command (`bash scripts/build-site.sh`;
# see wrangler.jsonc).
#
# Uses `pandoc` from PATH when there is one. Otherwise, on Linux x86_64, it
# downloads the pinned static pandoc release from jgm/pandoc and checks its
# SHA-256 before running it. Needs Node.js, curl, tar, sha256sum, find and GNU
# sed.
set -euo pipefail

PANDOC_VERSION="3.7.0.2"
PANDOC_SHA256="8f8f67fdd540b6519326b0ac49d5c55c5d5d15e43920e80a086e02c8aff83268"
PANDOC_URL="https://github.com/jgm/pandoc/releases/download/${PANDOC_VERSION}/pandoc-${PANDOC_VERSION}-linux-amd64.tar.gz"

# Heading ids match GitHub's, so a link such as #41-syntax works in both places.
FORMAT="markdown+gfm_auto_identifiers"

cd "$(dirname "$0")/.."

if command -v pandoc >/dev/null 2>&1; then
  PANDOC="$(command -v pandoc)"
else
  if [ "$(uname -s)" != "Linux" ] || [ "$(uname -m)" != "x86_64" ]; then
    echo "pandoc is not on PATH; install it (only Linux x86_64 is downloaded)" >&2
    exit 1
  fi
  tmp="$(mktemp -d)"
  trap 'rm -rf "$tmp"' EXIT
  curl -fsSL --retry 3 -o "$tmp/pandoc.tar.gz" "$PANDOC_URL"
  echo "${PANDOC_SHA256}  $tmp/pandoc.tar.gz" | sha256sum -c --quiet -
  tar -xzf "$tmp/pandoc.tar.gz" -C "$tmp"
  PANDOC="$tmp/pandoc-${PANDOC_VERSION}/bin/pandoc"
fi
"$PANDOC" --version | sed -n 1p

rm -rf _site
mkdir -p _site
while IFS= read -r -d '' f; do
  rel="${f#./}"
  dir="$(dirname "$rel")"
  base="$(basename "$rel" .md)"

  if [ "$dir" = "." ]; then
    if [ "$base" = "README" ]; then
      "$PANDOC" "$f" -f "$FORMAT" -t html -s \
        --metadata title="Linked Markdown Protocol" \
        -o "_site/index.html"
    fi
    continue
  fi

  mkdir -p "_site/$dir"

  if [ "$base" = "index" ]; then
    out="_site/$dir/index.html"
  elif [ "$base" = "README" ] && [ ! -f "$dir/index.md" ]; then
    out="_site/$dir/index.html"
  else
    out="_site/$dir/$base.html"
  fi

  "$PANDOC" "$f" -f "$FORMAT" -t html -s \
    --metadata title="Linked Markdown Protocol" \
    -o "$out"
done < <(find . -name '*.md' -not -path './.github/*' -not -path './.git/*' -not -path './_site/*' -not -path './conformance/cases/*' \
  -not -path './python/*' -not -path './typescript/*' -print0)

# Copy raw source files alongside their directories for direct linking (paper.md, references.bib, etc.)
find . \( -name '*.pdf' -o -name '*.bib' -o -name '*.json' -o -name '*.md' \) \
  -not -path './.github/*' -not -path './.git/*' -not -path './_site/*' \
  -not -path './conformance/cases/*' -not -path './node_modules/*' -not -path './.wrangler/*' \
  -not -path './python/*' -not -path './typescript/*' \
  -print0 | while IFS= read -r -d '' f; do
  rel="${f#./}"
  dir="$(dirname "$rel")"
  mkdir -p "_site/$dir"
  cp "$f" "_site/$rel"
done

node ns/build.mjs _site

echo '<style>' > _style.html
cat style.css >> _style.html
echo '</style>' >> _style.html
for html in $(find _site -name '*.html'); do
  sed -i '/<\/style>/{
    r _style.html
  }' "$html"
done
rm _style.html
