import fs from "node:fs";
import assert from "node:assert/strict";
import * as react from "@lightheart/ui/react";

// Read the released Svelte entry point without executing .svelte files in Node.
const svelte = fs.readFileSync(
  import.meta.resolve
    ? new URL(import.meta.resolve("@lightheart/ui/svelte"))
    : "node_modules/@lightheart/ui/dist/index.js",
  "utf8",
);
const manifest = {
  React: Object.keys(react).filter((name) => /^[A-Z]\w*$/.test(name)),
  Svelte: Array.from(
    svelte.matchAll(
      /export\s*\{\s*default\s+as\s+([A-Z]\w*)\s*\}\s*from\s*['"][^'"]+\.svelte['"]/g,
    ),
    (m) => m[1],
  ).sort(),
};
for (const names of Object.values(manifest))
  assert(names.length, "Unrecognized adapter exports");
fs.writeFileSync("src/adapters.json", JSON.stringify(manifest, null, 2) + "\n");

// Only the pre-registry release needs the frozen public example set.
const { version, exports: paths } = JSON.parse(
  fs.readFileSync("node_modules/@lightheart/ui/package.json", "utf8"),
);
const legacy = version === "0.1.1";
if (!legacy) assert(paths["./examples"], "Missing released UI examples");
const entry = legacy ? "./examples-0.1.1.js" : "@lightheart/ui/examples";
fs.writeFileSync(
  "src/examples.js",
  'export { examples } from "' + entry + '";\n',
);
console.log("Gallery examples", version, entry);
