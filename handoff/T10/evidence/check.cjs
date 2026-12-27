"use strict";

// Run from the repository root. All fixture assembly stays in a temporary directory.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { createHash } = require("node:crypto");
const { chromium } = require("playwright");
const { scan } = require("../../../source/common/content.cjs");
const audit = require("../../../build/controlled/after.json");

function prepare(root) {
  const files = Object.keys(audit.resources);
  for (const file of files) {
    const bytes = fs.readFileSync("build/controlled/package/" + file);
    assert.equal(createHash("sha256").update(bytes).digest("hex"), audit.resources[file]);
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    fs.writeFileSync(path.join(root, file), bytes);
  }
  const stages = structuredClone(audit.stages);
  const features = stages.find(([name]) => name === "features")[1];
  for (const id of ["detail", "navigation", "search"]) {
    for (const ext of ["css", "js"]) {
      const file = "assets/" + ext + "/" + id + "." + ext;
      fs.copyFileSync("runtime/" + file, path.join(root, file));
      files.push(file);
      if (ext === "js") features.push({ id, src: file });
    }
  }
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const styles = files.filter(f => f.endsWith(".css") && !f.endsWith("entry.css"));
  const links = styles.map(f => '<link rel="stylesheet" href="' + f + '">').join("\n");
  fs.writeFileSync(path.join(root, "index.html"), html.replace("</head>", links + "</head>"));
  const manifest = fs.readFileSync("source/common/manifest.js", "utf8");
  fs.writeFileSync(path.join(root, "assets/js/manifest.js"),
    manifest.replace("/* groups */", () => JSON.stringify(stages)));
  return files;
}

async function open(page, root, files) {
  let base = pathToFileURL(root + "/").href;
  try {
    await page.goto(base + "index.html");
    console.log("file://，临时受控副本");
  } catch (error) {
    if (!error.message.includes("ERR_BLOCKED_BY_ADMINISTRATOR")) throw error;
    console.log("file:// ERR_BLOCKED_BY_ADMINISTRATOR，离线清单回放");
    base = "https://mlkb.invalid/t10/";
    const allowed = new Map(files.map(file => [base + file, path.join(root, file)]));
    await page.route("**/*", route => {
      const file = allowed.get(route.request().url());
      return file ? route.fulfill({ path: file }) : route.abort();
    });
    await page.goto(base + "index.html");
  }
  await page.waitForSelector('[data-state="ready"]', { timeout: 5000 });
  await page.evaluate(() => {
    const main = document.querySelector("main");
    const search = document.createElement("div");
    const reader = document.createElement("div");
    main.append(search, reader);
    const nav = MLKB.features.get("navigation").mount(reader);
    MLKB.features.get("search").mount(search, nav);
  });
}

// Compare the selected DOM text and its offset independently of search.query.
function inspect({ field, parts, keyword, start }) {
  const [, point, moduleId, step, anchor] = parts;
  const root = document.querySelector(".mlkb-detail");
  const section = root.querySelector('[data-module="' + moduleId + '"]');
  const block = root.querySelector('[data-anchor="' + anchor + '"]');
  const nodes = {
    name: root.firstElementChild, detailTitle: root.querySelector("h2"),
    moduleTitle: section?.querySelector("summary"), text: block,
    code: block?.querySelector("code"), latex: block?.querySelector("svg")
  };
  const node = nodes[field];
  const hash = location.hash.split("?visit=")[0];
  if (!node || root.dataset.pointId !== point || hash !== MLKB.fragment.encode(parts) ||
      (moduleId && (!section?.open || !section.contains(node))) ||
      (step && node.closest("[data-step]")?.dataset.step !== step)) throw Error("目标错位 " + hash);
  let rect;
  if (field === "latex") {
    if (!node.querySelector("path")) throw Error("缺公式");
    rect = node.getBoundingClientRect();
  } else {
    const range = getSelection().getRangeAt(0);
    const prefix = document.createRange();
    prefix.selectNodeContents(node);
    prefix.setEnd(range.startContainer, range.startOffset);
    if (!node.contains(range.commonAncestorContainer) || prefix.toString().length !== start ||
        range.toString() !== keyword) throw Error("原文偏移错误 " + keyword);
    rect = range.getClientRects()[0];
  }
  if (!rect.height || rect.bottom <= 0 || rect.top >= innerHeight ||
      rect.right <= 0 || rect.left >= innerWidth) throw Error("不可见 " + keyword);
  return { hash, y: Math.round(rect.top), steps: root.querySelectorAll("[data-step]:not([hidden])").length };
}

async function search(page, keyword) {
  const input = page.locator(".mlkb-search textarea");
  await input.fill(keyword);
  await input.press("Enter");
}

async function verify(page, dimension, keyword, field, parts, start, index = 0, count = 1) {
  const panel = page.locator(".mlkb-paths details").nth(dimension === "flow" ? 0 : 1);
  if (!(await panel.evaluate(node => node.open))) await panel.locator("summary").click();
  const origin = dimension === "model" && !parts[2] ? "test-b" : "test-a";
  await panel.locator('a[data-point-id="' + origin + '"]').click();
  await page.getByRole("button", { name: "全部折叠" }).click();
  assert.equal(await page.locator(".mlkb-detail details[open], [data-step]:not([hidden])").count(), 0);
  await search(page, keyword);
  const marks = page.locator(".mlkb-search mark");
  assert.deepEqual(await marks.allTextContents(), Array(count).fill(keyword));
  assert(await marks.nth(index).isVisible());
  const result = await page.evaluate(({ keyword, index }) => {
    const { record, start, end } = MLKB.features.get("search").query(keyword)[index];
    const { pointId, moduleId, stepId, anchor, field } = record;
    const parts = ["detail", pointId, moduleId, stepId, anchor];
    while (!parts.at(-1)) parts.pop();
    return { parts, field, start, end };
  }, { keyword, index });
  assert.deepEqual(result, { parts, field, start, end: start + keyword.length });
  const visit = () => page.evaluate(() => Number(location.hash.split(".").at(-1)));
  const previous = await visit();
  await marks.nth(index).click();
  assert.equal(await visit(), previous + 1);
  const { hash, y, steps } = await page.evaluate(inspect, { keyword, field, parts, start });
  if (parts[3]) assert.equal(steps, parts[3] === "later" ? 2 : 1);
  console.log(dimension, origin, field, JSON.stringify(keyword), "[" + start + "," + result.end + ")",
    hash, "mark=" + (index + 1) + "/" + count, "steps=" + steps, "visibleY=" + y);
}

async function controlled(page) {
  const a = ["detail", "test-a"];
  const b = ["detail", "test-b"];
  const model = (...args) => verify(page, "model", ...args);
  const records = await page.evaluate(() => MLKB.data.get("records").length);
  assert.equal(records, 32);
  console.log("T07B records=" + records);
  await model("样本甲", "name", a, 0);
  await model("详情甲", "detailTitle", a, 2);
  await model("模块I", "moduleTitle", [...a, "I"], 2);
  await model("替换正文", "text", [...a, "A", "", "changed"], 0);
  await model("值样本", "text", [...a, "B", "", "second"], 1);
  assert.equal(await page.locator('[data-anchor="second"] a strong').textContent(), "样");
  await model("公式说明", "text", [...a, "C", "", "note"], 0);
  await model("推导样", "text", [...a, "D", "step", "body"], 0);
  await model("式、定", "text", [...a, "D", "step", "why"], 1);
  await model("控图形", "text", [...a, "E", "", "visual"], 1);
  await model("代码说明", "text", [...a, "F", "", "explain"], 0);
  for (const id of ["G", "H", "I"]) {
    await model("甲" + id, "text", [...a, id, "", "body-" + id], 4);
  }
  await model('throw Error("', "code", [...a, "A", "", "raw"], 9, 0, 2);
  await model('throw Error("', "code", [...a, "F", "", "code"], 9, 1, 2);
  await model("\\sqrt{x+1}\n", "latex", [...a, "C", "", "math"], 0);
  await model("x+1}", "latex", [...a, "C", "", "math"], 6);
  await verify(page, "flow", "正文乙C", "text", [...b, "C", "", "body-C"], 2);
  for (const keyword of ["throw  Error", "throw.*Error", "THROW", "不存在的关键词", ""]) {
    await search(page, keyword);
    assert.equal(await page.locator(".mlkb-search li").count(), 0);
    const message = await page.locator(".mlkb-search output").textContent();
    assert.equal(message, keyword ? "未找到匹配内容" : "");
    if (keyword) assert(await page.locator(".mlkb-search output").isVisible());
    console.log(JSON.stringify(keyword), "results=0", JSON.stringify(message));
  }
}
// Additional controlled input in a separate page for long and overlapping hits.
async function extended(page, root) {
  const { catalog, details } = await page.evaluate(() => ({
    catalog: MLKB.data.get("catalog"), details: MLKB.data.get("details")
  }));
  const prefix = "😀\n" + "0123456789\n".repeat(120);
  const keyword = " [a.*](x)\\<b> ";
  const steps = details[0].modules.find(item => item.id === "D").derivation;
  steps.push({
    id: "later",
    body: [{ kind: "code", anchor: "long", source: prefix + keyword + "\n".repeat(70) + keyword }],
    basis: [{ kind: "text", anchor: "overlap", source: "😀aaaa" }]
  });
  const rules = new Map();
  const MLKB = { data: { register: (id, rule) => rules.set(id, rule) } };
  for (const name of ["identity", "detail-protocol"]) {
    const source = fs.readFileSync(path.join(root, "assets/data", name + ".js"), "utf8");
    require("node:vm").runInNewContext(source, { MLKB });
  }
  const identity = rules.get("identity")(catalog.points, catalog.positions);
  const protocol = rules.get("detail-protocol")(identity, details);
  const { records, anchors } = scan(identity, details, protocol);
  for (const [key, value] of Object.entries({ details, records, anchors })) {
    const hashes = key === "anchors" ? anchors.map(row => row.hash) : [];
    fs.writeFileSync(path.join(root, "assets/data", key + ".js"),
      'MLKB.data.register("' + key + '",' + JSON.stringify(value) + ',' + JSON.stringify(hashes) + ');');
  }
  return { prefix, keyword };
}

async function main() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "mlkb-t10-"));
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || "/usr/bin/chromium" });
  try {
    const files = prepare(root);
    const errors = [];
    const create = async () => {
      const page = await browser.newPage({ offline: true, viewport: { width: 960, height: 600 } });
      page.on("pageerror", error => errors.push(error.message));
      await open(page, root, files);
      return page;
    };
    console.log(process.platform, "Chromium", browser.version(), "offline 960x600",
      "T07B SHA-256 OK", Object.keys(audit.resources).length);
    const page = await create();
    await controlled(page);
    const { prefix, keyword } = await extended(page, root);
    console.log("额外受控样本：第二步、长代码、重叠匹配");
    const extra = await create();
    const step = ["detail", "test-a", "D", "later"];
    await verify(extra, "model", "89\n" + keyword, "code", [...step, "long"], prefix.length - 3);
    assert.equal(await extra.locator(".mlkb-search b").count(), 0);
    await verify(extra, "model", keyword, "code", [...step, "long"], prefix.length, 0, 2);
    await verify(extra, "model", keyword, "code", [...step, "long"],
      prefix.length + keyword.length + 70, 1, 2);
    await verify(extra, "model", "aaa", "text", [...step, "overlap"], 3, 1, 2);
    assert.deepEqual(errors, []);
    console.log("PASS");
  } finally {
    await browser.close();
    fs.rmSync(root, { recursive: true, force: true });
  }
}
main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
