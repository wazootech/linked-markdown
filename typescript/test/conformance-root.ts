import { existsSync } from "node:fs";

/**
 * conformanceRoot is the repository's `conformance/` folder. It looks in each
 * parent folder, because mutation tests run in a copy of this package at another
 * depth (`.stryker-tmp/`).
 */
export const conformanceRoot = findConformanceRoot(
  new URL("./", import.meta.url),
);

function findConformanceRoot(folder: URL): URL {
  const root = new URL("conformance/", folder);
  if (existsSync(new URL("manifest.json", root))) return root;
  const parent = new URL("../", folder);
  if (parent.href === folder.href) {
    throw new Error("Cannot find conformance/manifest.json in a parent folder");
  }
  return findConformanceRoot(parent);
}
