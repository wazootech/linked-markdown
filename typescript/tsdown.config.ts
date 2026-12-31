import { defineConfig } from "tsdown";

// Everything is bundled, because npm users can't install the `@std` packages
// from JSR. The build fails if the list of bundled packages changes: update
// THIRD_PARTY_NOTICES.md together with this list.
export default defineConfig({
  entry: { index: "src/mod.ts" },
  format: "esm",
  platform: "neutral",
  target: "es2022",
  dts: true,
  outExtensions: () => ({ js: ".js", dts: ".d.ts" }),
  deps: {
    onlyBundle: [
      "@std/front-matter",
      "@jsr/std__collections",
      "@jsr/std__toml",
      "@jsr/std__yaml",
    ],
    onlyImport: [],
  },
});
