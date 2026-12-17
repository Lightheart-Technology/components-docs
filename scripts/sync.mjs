import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { setTimeout as delay } from "node:timers/promises";

const registry = "https://registry.npmjs.org";
const source = "git+https://github.com/Lightheart-Technology/components.git";
const scoped = /^@lightheart\/([a-z0-9][a-z0-9-]*)$/;
const stable = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
const installed = ["ui", "revisions"];
const read = (file) => JSON.parse(readFileSync(file, "utf8"));

async function get(path) {
  for (let attempt = 0; ; attempt++) {
    try {
      const response = await fetch(registry + path, {
        redirect: "error",
        signal: AbortSignal.timeout(15000),
      });
      if (!response.ok) throw Error(path + " returned " + response.status);
      return await response.json();
    } catch (error) {
      if (attempt === 2) throw error;
      await delay(1000 * (attempt + 1));
    }
  }
}

function older(candidate, current) {
  const prior = current.split(".").map(BigInt);
  const next = candidate.split(".").map(BigInt);
  const diff = next.findIndex((n, i) => n !== prior[i]);
  return diff !== -1 && next[diff] < prior[diff];
}

// The org endpoint is a discovery hint. Confirm each name via anonymous latest metadata.
export async function collect(previous, request = get) {
  const index = await request("/-/org/lightheart/package");
  assert(
    index && !Array.isArray(index) && typeof index === "object",
    "Invalid npm organisation response",
  );
  const names = Object.keys(index).filter((name) => scoped.test(name));
  assert(names.length, "Empty npm organisation response");
  const old = new Map(previous.map((p) => ["@lightheart/" + p.name, p]));
  const todo = [...new Set([...old.keys(), ...names])].sort();
  const packages = [];
  const pins = {};
  async function resolve(full) {
    const [, name] = full.match(scoped);
    const pkg = await request("/@lightheart%2f" + name + "/latest");
    const prior = old.get(full);
    if (
      pkg.name !== full ||
      pkg.private ||
      pkg.license !== "MIT" ||
      pkg.repository?.url !== source ||
      pkg.repository?.directory !== "packages/" + name
    ) {
      assert(!prior, "Unexpected public metadata for " + full);
      return;
    }
    if (!stable.test(pkg.version)) {
      if (!prior) return;
      throw Error("Refusing non-stable latest for " + full);
    }
    if (prior)
      assert(
        !older(pkg.version, prior.version),
        "Refusing downgrade of " + full,
      );
    assert.equal(
      pkg.dist?.tarball,
      registry + "/" + full + "/-/" + name + "-" + pkg.version + ".tgz",
    );
    assert.match(pkg.dist.integrity, /^sha512-[A-Za-z0-9+/]{86}==$/);
    assert(
      typeof pkg.description === "string" && pkg.description.trim(),
      "Missing public description for " + full,
    );
    packages.push({
      name,
      version: pkg.version,
      description: pkg.description.trim(),
    });
    if (installed.includes(name))
      pins[full] = { version: pkg.version, integrity: pkg.dist.integrity };
  }
  for (let i = 0; i < todo.length; i += 4)
    await Promise.all(todo.slice(i, i + 4).map(resolve));
  assert.equal(
    Object.keys(pins).length,
    installed.length,
    "Missing rendered dependency",
  );
  packages.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  return { packages, pins };
}

export function checkLock(lock, pins) {
  for (const [name, expected] of Object.entries(pins)) {
    const resolved = lock.packages["node_modules/" + name];
    assert.equal(resolved.version, expected.version, name + " version");
    assert.equal(resolved.integrity, expected.integrity, name + " integrity");
  }
  for (const item of Object.values(lock.packages)) {
    if (item.resolved)
      assert(
        item.resolved.startsWith(registry + "/") && item.integrity,
        "Expected locked public npm tarball",
      );
  }
}

async function sync() {
  const file = "src/packages.json";
  const { packages, pins } = await collect(read(file));
  const dependencies = read("package.json").dependencies;
  const updates = Object.entries(pins)
    .filter(([name, p]) => dependencies[name] !== p.version)
    .map(([name, p]) => name + "@" + p.version);
  if (updates.length)
    execFileSync(
      "npm",
      [
        "install",
        "--package-lock-only",
        "--ignore-scripts",
        "--no-audit",
        "--no-fund",
        "--save-exact",
        "--registry=" + registry,
        ...updates,
      ],
      { stdio: "inherit" },
    );
  checkLock(read("package-lock.json"), pins);
  writeFileSync(file, JSON.stringify(packages, null, 2) + "\n");
  console.log(
    "Verified " +
      packages.length +
      " public releases. Updated runtime pins: " +
      (updates.join(", ") || "none"),
  );
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  await sync();
