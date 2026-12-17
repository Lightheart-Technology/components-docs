import { test, expect } from "@playwright/test";
import { components } from "../src/catalog.js";
import * as actual from "@lightheart/ui/react";
import packages from "../src/packages.json" with { type: "json" };
import fs from "node:fs";

test("component and package links work under a Pages path", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  await page.goto("./");
  const version = packages.find((p) => p.name === "ui").version;
  await expect(page.locator(".kicker")).toContainText("v" + version);
  await page.goto("./#start");
  await expect(page.locator("main pre").first()).toContainText(
    "@lightheart/ui@" + version,
  );
  await page.goto("./#components");
  expect(
    components
      .filter((c) => c.frameworks.includes("React"))
      .map((c) => c.name)
      .sort(),
  ).toEqual(
    Object.keys(actual)
      .filter((n) => /^[A-Z]\w*$/.test(n))
      .sort(),
  );
  await expect(page.locator("article")).toHaveCount(components.length);
  expect(await page.locator("article a").allTextContents()).toEqual(
    components.map((c) => c.name + c.group),
  );
  await expect(page.locator(".field input")).toHaveCSS("padding-left", "40px");
  await expect(page.locator(".field select")).toHaveCSS("appearance", "none");
  await page.evaluate(() => document.fonts.ready);
  if (process.env.PREVIEW)
    await page.screenshot({ path: "test-results/desktop.png" });
  for (const { name, frameworks } of components) {
    await page.locator('a[href="#component/' + name + '"]').click();
    await expect(page.locator("main>div>h1")).toHaveText(name);
    await expect(page.locator(".demo .sample>*").first()).toBeVisible();
    for (const framework of frameworks) {
      await page.getByRole("button", { name: framework, exact: true }).click();
      await expect(page.locator(".snippet")).toContainText(
        "@lightheart/ui/" + framework.toLowerCase(),
      );
      await expect(page.locator(".snippet")).toContainText(
        "import { " + name + " }",
      );
    }
    await page.locator(".back").click();
  }
  await page.getByText("Packages", { exact: true }).click();
  await expect(page.locator("a.package")).toHaveCount(packages.length);
  for (const link of await page
    .locator("a.package")
    .evaluateAll((all) => all.map((a) => a.href))) {
    await page.goto(link);
    await expect(page.locator("main h1")).toHaveText(
      "@lightheart/" + link.split("/").pop(),
    );
    const pkg = packages.find((p) => p.name === link.split("/").pop());
    await expect(page.locator('main a[href*="npmjs.com"]')).toHaveAttribute(
      "href",
      "https://www.npmjs.com/package/@lightheart/" +
        pkg.name +
        "/v/" +
        pkg.version,
    );
    await expect(page.locator("main pre")).toContainText(
      "@lightheart/" + pkg.name + "@" + pkg.version,
    );
  }
  expect(errors).toEqual([]);
});
test("filter, change view, search, preview, switch framework and copy", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-write", "clipboard-read"]);
  await page.goto("./");
  await page.getByRole("button", { name: "Forms" }).click();
  await expect(page.locator("article")).toHaveCount(
    components.filter((c) => c.group === "Forms").length,
  );
  await page.getByLabel("List view").click();
  await expect(page.locator(".rows")).toBeVisible();
  await page.keyboard.press("Control+k");
  await page.getByRole("textbox", { name: "Search library" }).fill("button");
  await page.keyboard.press("Enter");
  await expect(page.locator("main h1")).toHaveText("Button");
  await page.getByLabel("Variant").selectOption("success");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("button", { name: "Saved" })).toBeVisible();
  await page.getByLabel("Copy code").click();
  await expect(page.getByText("Copied")).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
    'variant="success"',
  );
  await page.getByLabel("Use dark theme").click();
  await page.reload();
  await expect(page.locator("html")).toHaveClass("dark");
  await page.goto("./#package/revisions");
  await page.getByLabel("After").fill("bad json");
  await expect(page.getByText(/Enter valid JSON/)).toBeVisible();
  await page.getByLabel("After").fill('{"title":"Orbit","views":10}');
  await expect(page.getByText("No changes")).toBeVisible();
});
test("narrow layouts and direct links", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  for (const route of [
    "components",
    "packages",
    "start",
    "package/revisions",
    ...components.map((c) => "component/" + c.name),
  ]) {
    await page.goto("./#" + route);
    await page.waitForFunction(
      (path) =>
        location.hash === "#" + path &&
        document.querySelector("main")?.innerText.length > 10,
      route,
    );
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator("main").first()).toBeVisible();
    if (process.env.PREVIEW && route === "components")
      await page.screenshot({ path: "test-results/mobile.png" });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
      route,
    ).toBeLessThanOrEqual(375);
  }
});
test("distribution contains only the static gallery and notices", () => {
  const list = fs
    .readdirSync("dist", { recursive: true, withFileTypes: true })
    .filter((f) => !f.isDirectory());
  for (const file of list)
    expect(file.name).toMatch(
      /^(index\.html|mark\.svg|notices\.txt|[\w-]+\.(js|css|woff2))$/,
    );
  expect(fs.readFileSync("dist/notices.txt", "utf8")).toContain(
    "@lightheart/ui",
  );
});

test("published controls update the real preview and both usage snippets", async ({
  page,
}) => {
  for (const item of components.filter((c) => c.control)) {
    await page.goto("./#component/" + item.name);
    await expect(page.locator("main h1").first()).toHaveText(item.name);
    const select = page.getByRole("combobox", {
      name: item.control.label,
      exact: true,
    });
    for (const option of item.control.options) {
      await select.selectOption(option);
      for (const framework of item.frameworks) {
        await page
          .getByRole("button", { name: framework, exact: true })
          .click();
        await expect(page.locator(".snippet")).toContainText(option);
      }
    }
  }
  await page.goto("./#component/Textarea");
  await page.getByLabel("Rows").selectOption("8");
  await expect(page.locator(".demo textarea")).toHaveAttribute("rows", "8");
  await page.goto("./#component/DataTable");
  await page.getByRole("button", { name: /Project/ }).click();
  await expect(page.getByRole("cell").first()).toHaveText("Orbit");
  await page.goto("./#component/PaginationFooter");
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.getByText("Showing 11–20 of 30")).toBeVisible();
});
