import { createServer } from "node:http";
import fs from "node:fs";
const types = {
  html: "text/html",
  css: "text/css",
  js: "text/javascript",
  svg: "image/svg+xml",
  woff2: "font/woff2",
  txt: "text/plain",
};
createServer((req, res) => {
  let path = req.url.split("?")[0];
  if (path === "/components-docs/") path += "index.html";
  const match =
    /^\/components-docs\/((?:assets\/)?[a-zA-Z0-9_-]+\.(html|js|css|svg|txt|woff2))$/.exec(
      path,
    );
  if (!match || !fs.existsSync("dist/" + match[1])) {
    res.writeHead(404);
    res.end();
    return;
  }
  res.setHeader("content-type", types[match[2]]);
  fs.createReadStream("dist/" + match[1]).pipe(res);
}).listen(4917, "127.0.0.1");
