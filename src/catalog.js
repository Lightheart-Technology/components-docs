import adapters from "./adapters.json" with { type: "json" };
import { examples } from "./examples.js";

export function catalogFor(exports, entries = examples) {
  const known = new Map();
  if (!Array.isArray(entries) || !entries.length)
    throw Error("Missing UI preview registry");
  for (const item of entries) {
    if (!exports.React.includes(item.name))
      throw Error("Interactive preview needs a React export for " + item.name);
    if (known.has(item.name)) throw Error("Duplicate preview for " + item.name);
    if (
      ![item.group, item.description, item.tip].every(
        (v) => typeof v === "string" && v.trim(),
      ) ||
      typeof item.Preview !== "function" ||
      typeof item.markup !== "function"
    )
      throw Error("Incomplete preview for " + item.name);
    if (item.control) {
      const { label, options } = item.control;
      if (
        typeof label !== "string" ||
        !label.trim() ||
        !Array.isArray(options) ||
        options.length < 2 ||
        new Set(options).size !== options.length ||
        options.some((v) => typeof v !== "string" || !v.trim())
      )
        throw Error("Invalid preview control for " + item.name);
    }
    known.set(item.name, item);
  }
  const names = new Set(Object.values(exports).flat());
  return [
    ...known.keys(),
    ...Array.from(names)
      .filter((n) => !known.has(n))
      .sort(),
  ].map((name) => {
    const frameworks = Object.keys(exports).filter((f) =>
      exports[f].includes(name),
    );
    const item = known.get(name) ?? {
      name,
      group: "More",
      reference: true,
      description: "Available in " + frameworks.join(" and ") + ".",
      tip: "Check the published package for required props and usage.",
    };
    return { ...item, frameworks };
  });
}
export const components = catalogFor(adapters);

export function snippet(name, framework, choice) {
  const entry = components.find((item) => item.name === name);
  const imp =
    "import { " +
    name +
    " } from '@lightheart/ui/" +
    framework.toLowerCase() +
    "';";
  const react = framework === "React";
  if (!entry || entry.reference)
    return react ? imp : "<script>\n  " + imp + "\n</script>";
  const sample = entry.markup(
    framework,
    choice ?? entry.control?.options[0] ?? "",
  );
  if (!sample || !sample.includes("<" + name))
    throw Error("Invalid usage for " + name);
  const setup = entry.setup?.(framework);
  const imports = [setup?.imports, imp].filter(Boolean).join("\n");
  if (react)
    return (
      imports +
      "\n\nexport function Example() {\n" +
      (setup ? "  " + setup.state + "\n" : "") +
      "  return (\n    " +
      sample.replaceAll("\n", "\n    ") +
      "\n  );\n}"
    );
  return (
    "<script>\n  " +
    imports.replaceAll("\n", "\n  ") +
    (setup ? "\n  " + setup.state : "") +
    "\n</script>\n\n" +
    sample
  );
}
