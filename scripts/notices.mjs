import fs from "node:fs";
const files = [
  "react",
  "react-dom",
  "scheduler",
  "@fontsource-variable/inter",
  "lucide-react",
  "tailwindcss",
  "clsx",
  "tailwind-merge",
  "@lightheart/ui",
  "@lightheart/revisions",
];
const notices = files.map((name) => {
  const dir = "node_modules/" + name + "/";
  const file = fs
    .readdirSync(dir)
    .find((f) => /^license(\.md|\.txt)?$/i.test(f));
  if (!file) throw new Error("Missing licence for " + name);
  const pkg = JSON.parse(fs.readFileSync(dir + "package.json", "utf8"));
  return (
    name + " " + pkg.version + "\n\n" + fs.readFileSync(dir + file, "utf8")
  );
});
fs.writeFileSync(
  "public/notices.txt",
  notices.join("\n\n-----------------------------------\n\n"),
);
