import fs from "node:fs";
const read = (path) => fs.readFileSync("dist/" + path, "utf8");
const data = (path, type) =>
  "data:" +
  type +
  ";base64," +
  fs.readFileSync("dist/" + path).toString("base64");
const html = read("index.html");
const js = read(html.match(/src="\.\/(assets\/[^"]+\.js)"/)[1]);
const css = read(html.match(/href="\.\/(assets\/[^"]+\.css)"/)[1]).replace(
  /url\(\.\/([^)]+\.woff2)\)/g,
  (_, name) => "url(" + data("assets/" + name, "font/woff2") + ")",
);
const standalone = html
  .replace(/<link rel="stylesheet"[^>]+>/, () => "<style>" + css + "</style>")
  .replace(
    /<script type="module"[^>]+><\/script>/,
    () =>
      '<script type="module">' +
      js.replace(/<\/script/gi, "<\\/script") +
      "</script>",
  )
  .replaceAll("./mark.svg", () => data("mark.svg", "image/svg+xml"))
  .replaceAll("./notices.txt", () => data("notices.txt", "text/plain"));
fs.mkdirSync("offline", { recursive: true });
fs.writeFileSync("offline/Lightheart.html", standalone);
