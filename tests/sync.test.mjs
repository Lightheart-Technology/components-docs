import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { collect, checkLock } from "../scripts/sync.mjs";
import { catalogFor, snippet } from "../src/catalog.js";
import adapters from "../src/adapters.json" with { type: "json" };
import packages from "../src/packages.json" with { type: "json" };

const before = [
  { name: "ui", version: "0.1.1" },
  { name: "revisions", version: "0.1.1" },
];
function release(name, version = "0.1.1") {
  return {
    name: "@lightheart/" + name,
    version,
    license: "MIT",
    description: "A public " + name,
    repository: {
      url: "git+https://github.com/Lightheart-Technology/components.git",
      directory: "packages/" + name,
    },
    dist: {
      integrity: "sha512-" + "a".repeat(86) + "==",
      tarball:
        "https://registry.npmjs.org/@lightheart/" +
        name +
        "/-/" +
        name +
        "-" +
        version +
        ".tgz",
    },
  };
}
function registry(extra = {}, index) {
  const map = { ui: release("ui"), revisions: release("revisions"), ...extra };
  return async (path) => {
    if (path === "/-/org/lightheart/package")
      return (
        index ??
        Object.fromEntries(
          Object.keys(map).map((k) => ["@lightheart/" + k, "write"]),
        )
      );
    const [, name] = path.match(/^\/@lightheart%2f([a-z0-9-]+)\/latest$/);
    if (!map[name]) throw Error("missing release");
    return map[name];
  };
}
test("discovers new packages and exact runtime upgrades, then converges", async () => {
  const get = registry({
    ui: release("ui", "0.1.10"),
    revisions: release("revisions", "0.2.0"),
    extra: { ...release("extra"), readme: "ignored" },
  });
  const result = await collect(before, get);
  assert.deepEqual(
    result.packages.map((p) => p.name),
    ["extra", "revisions", "ui"],
  );
  assert.deepEqual(Object.keys(result.packages[0]), [
    "name",
    "version",
    "description",
  ]);
  assert.equal(result.pins["@lightheart/ui"].version, "0.1.10");
  assert.equal(result.pins["@lightheart/revisions"].version, "0.2.0");
  assert.equal(Object.keys(result.pins).length, 2);
  assert.deepEqual(await collect(result.packages, get), result);
});
test("rejects foreign, private, mismatched and pre-release candidates", async () => {
  const { packages } = await collect(
    before,
    registry({
      other: {
        ...release("other"),
        repository: { url: "https://example.org" },
      },
      wrong: { ...release("wrong"), repository: release("ui").repository },
      locked: { ...release("locked"), private: true },
      internal: { ...release("internal"), license: "UNLICENSED" },
      beta: release("beta", "0.2.0-beta.1"),
      "bad/slug": release("ignored"),
    }),
  );
  assert.deepEqual(
    packages.map((p) => p.name),
    ["revisions", "ui"],
  );
});
test("an incomplete index cannot drop known releases or roll versions back", async () => {
  assert.equal(
    (await collect(before, registry({}, { "@lightheart/ui": "write" })))
      .packages.length,
    2,
  );
  await assert.rejects(collect(before, registry({}, {})), /Empty/);
  await assert.rejects(
    collect(before, registry({ ui: release("ui", "0.1.0") })),
    /downgrade/,
  );
  await assert.rejects(
    collect(before, registry({ ui: null })),
    /missing release/,
  );
  await assert.rejects(
    collect(before, registry({ ui: { ...release("ui"), private: true } })),
    /Unexpected/,
  );
});
test("only integrity-matched npm tarballs are eligible", async () => {
  const { pins } = await collect(before, registry());
  const lock = {
    packages: Object.fromEntries(
      Object.entries(pins).map(([name, value]) => [
        "node_modules/" + name,
        { ...value },
      ]),
    ),
  };
  checkLock(lock, pins);
  lock.packages["node_modules/@lightheart/ui"].integrity = "wrong";
  assert.throws(() => checkLock(lock, pins), /integrity/);
  await assert.rejects(
    collect(
      before,
      registry({
        ui: {
          ...release("ui"),
          dist: { tarball: "https://example.org/foo.tgz" },
        },
      }),
    ),
  );
});
test("new named exports have adapter-specific examples without invented props", () => {
  const entries = catalogFor({
    React: [...adapters.React, "Calendar"],
    Svelte: [...adapters.Svelte, "Calendar", "Timeline"],
  });
  assert.deepEqual(entries.find((c) => c.name === "Calendar").frameworks, [
    "React",
    "Svelte",
  ]);
  assert.deepEqual(entries.find((c) => c.name === "Timeline").frameworks, [
    "Svelte",
  ]);
  assert.equal(
    snippet("Calendar", "React"),
    "import { Calendar } from '@lightheart/ui/react';",
  );
  assert.match(
    snippet("Timeline", "Svelte"),
    /import \{ Timeline \} from '@lightheart\/ui\/svelte'/,
  );
  assert.throws(() => catalogFor({ React: [], Svelte: [] }), /preview/);
});
test("installed gallery packages match the catalogue versions", () => {
  for (const name of ["ui", "revisions"]) {
    const pkg = JSON.parse(
      readFileSync(
        "node_modules/@lightheart/" + name + "/package.json",
        "utf8",
      ),
    );
    assert.equal(packages.find((p) => p.name === name).version, pkg.version);
  }
});

test("a package example upgrades a new export without gallery edits", () => {
  const target = { React: ["Calendar"], Svelte: [] };
  const entry = {
    name: "Calendar",
    group: "Dates",
    description: "Choose a date.",
    tip: "Use a label.",
    control: { label: "Mode", options: ["month", "year"] },
    Preview: () => "Date",
    markup: () => "<Calendar />",
  };
  const [item] = catalogFor(target, [entry]);
  assert.equal(item.Preview, entry.Preview);
  assert.deepEqual(item.frameworks, ["React"]);
  assert.equal(item.control.label, "Mode");
  assert.throws(() => catalogFor(target, [entry, entry]), /Duplicate/);
  assert.throws(
    () => catalogFor(target, [{ ...entry, Preview: null }]),
    /Incomplete/,
  );
  assert.throws(
    () =>
      catalogFor(target, [
        { ...entry, control: { label: "Mode", options: ["x", "x"] } },
      ]),
    /control/,
  );
});
