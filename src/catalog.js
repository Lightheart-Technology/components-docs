import adapters from "./adapters.json" with { type: "json" };

const curated = [
  [
    "Button",
    "Forms",
    "Trigger an action with a clear label.",
    ["default", "secondary", "outline", "ghost", "success", "destructive"],
    "Use a verb to describe the action. Pass disabled while a request is pending.",
  ],
  [
    "Badge",
    "Feedback",
    "Mark a status or category.",
    [
      "success",
      "info",
      "warning",
      "danger",
      "muted",
      "outline",
      "default",
      "paid",
    ],
    "Include the status in the label so the meaning is clear without colour.",
  ],
  [
    "Input",
    "Forms",
    "Capture one line of text.",
    null,
    "Give each field a visible label. Set type and autocomplete to match the value.",
  ],
  [
    "DataTable",
    "Data",
    "Present rows with sortable columns.",
    null,
    "Set keyField to a stable, unique value. When a column is sortable, update the row order in onSort.",
  ],
  [
    "StatTile",
    "Data",
    "Highlight one metric with its label.",
    null,
    "Include units in the value. React takes a node and Svelte takes a value snippet.",
  ],
  [
    "Select",
    "Forms",
    "Choose one value from a short list.",
    null,
    "Provide native options and a label. Use bind:value in Svelte or value and onChange in React.",
  ],
  [
    "ErrorBanner",
    "Feedback",
    "Explain a failure and how to recover.",
    null,
    "Use a short message and a practical next step. Avoid including private error details.",
  ],
  [
    "Textarea",
    "Forms",
    "Collect a longer response.",
    null,
    "Set rows for the expected length and keep the label visible while typing.",
  ],
  [
    "LoadingSpinner",
    "Feedback",
    "Indicate that work is in progress.",
    ["md", "sm", "lg", "xl"],
    "Choose a size that fits the surrounding controls. Keep the status visible only while work is pending.",
  ],
  [
    "EmptyState",
    "Feedback",
    "Explain why there is no content yet.",
    null,
    "Describe what is missing and offer one relevant action through the optional action slot.",
  ],
  [
    "PaginationFooter",
    "Data",
    "Move between pages of results.",
    null,
    "Use one-based start and end values. Disable previous or next when the corresponding page is unavailable.",
  ],
  [
    "Surface",
    "Layout",
    "Group related controls or content.",
    ["default", "muted", "subtle"],
    "Use tone to establish visual hierarchy. Set padded to false when the child already supplies spacing.",
  ],
  [
    "PageHeader",
    "Layout",
    "Introduce a page and its purpose.",
    null,
    "The title renders as an h1. Use one page header and reserve actions for page-wide tasks.",
  ],
  [
    "SectionHeader",
    "Layout",
    "Label a section within a page.",
    null,
    "Use description for context and trailing for a related control.",
  ],
].map(([name, group, description, options, tip]) => ({
  name,
  group,
  description,
  options,
  tip,
}));

// New exports get a searchable import reference until a tailored example is added.
export function catalogFor(exports) {
  const known = new Map(curated.map((c) => [c.name, c]));
  const names = new Set(Object.values(exports).flat());
  for (const item of curated) {
    if (!exports.React.includes(item.name))
      throw Error("Interactive preview needs a React export for " + item.name);
  }
  return [
    ...curated.map((c) => c.name),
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
  const react = framework === "React";
  const sample = {
    Button: '<Button variant="' + choice + '">Save changes</Button>',
    Badge: '<Badge variant="' + choice + '">Active</Badge>',
    Input:
      '<label>Email address\n  <Input type="email" placeholder="you@example.com" />\n</label>',
    Select:
      "<label>Role\n  <Select>\n    <option>Editor</option>\n    <option>Viewer</option>\n  </Select>\n</label>",
    Textarea:
      '<label>Notes\n  <Textarea rows={3} placeholder="Add a note…" />\n</label>',
    LoadingSpinner: '<LoadingSpinner size="' + choice + '" />',
    ErrorBanner: '<ErrorBanner message="Changes could not be saved." />',
    EmptyState: '<EmptyState message="No results found." />',
    StatTile: react
      ? '<StatTile label="Total views" value="12,480" />'
      : '<StatTile label="Total views">\n  {#snippet value()}12,480{/snippet}\n</StatTile>',
    Surface: '<Surface tone="' + choice + '">Project settings</Surface>',
    PageHeader: '<PageHeader eyebrow="Workspace" title="Projects" />',
    SectionHeader:
      '<SectionHeader title="Notifications" description="Choose your alerts." />',
    DataTable:
      '<DataTable keyField="id"\n  columns={[{ key: "name", label: "Project" }]}\n  data={[{ id: 1, name: "Atlas" }, { id: 2, name: "Orbit" }]}\n/>',
    PaginationFooter:
      "<PaginationFooter start={page * 10 + 1} end={(page + 1) * 10}\n  total={30} hasPrev={page > 0} hasNext={page < 2}\n  onPrev={() => " +
      (react ? "setPage(page - 1)" : "page -= 1") +
      "}\n  onNext={() => " +
      (react ? "setPage(page + 1)" : "page += 1") +
      "} />",
  }[name];
  const paging = name === "PaginationFooter";
  const imp =
    "import { " +
    name +
    " } from '@lightheart/ui/" +
    framework.toLowerCase() +
    "';";
  if (!sample) return react ? imp : "<script>\n  " + imp + "\n</script>";
  if (react)
    return (
      (paging ? "import { useState } from 'react';\n" : "") +
      imp +
      "\n\nexport function Example() {\n" +
      (paging ? "  const [page, setPage] = useState(0);\n" : "") +
      "  return (\n    " +
      sample.replaceAll("\n", "\n    ") +
      "\n  );\n}"
    );
  return (
    "<script>\n  " +
    imp +
    (paging ? "\n  let page = $state(0);" : "") +
    "\n</script>\n\n" +
    sample
  );
}
