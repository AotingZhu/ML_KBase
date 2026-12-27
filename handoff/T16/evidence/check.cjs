"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright");

const runtime = path.resolve(__dirname, "../../../runtime");
const cross = "模型/乙?#%";
const expected = new Map([
  ["甲", [["基", "A"], ["进", "B"], ["部", "C"], [cross, "DEI"], ["中", "D"], ["低", "D"],
    ["似", "E"], ["替", "F"], ["用", "G"], ["后", "H"], ["新", "I"]]],
  ["基", [["甲", "B"]]], ["进", []], ["部", [["甲", "C"]]],
  [cross, [["甲", "DEI"]]], ["中", [["甲", "D"]]], ["低", [["甲", "D"]]],
  ["似", [["甲", "E"]]], ["替", [["甲", "F"]]], ["用", [["甲", "G"]]],
  ["后", [["甲", "H"]]], ["新", [["甲", "I"]]], ["空", []]
]);
const ids = [...expected.keys()];
const labels = {
  A: "前置依赖", B: "后续进阶", C: "包含与从属", D: "并列", E: "相似与易混淆",
  F: "对比与替代", G: "原理与应用", H: "流程先后", I: "改进与演化"
};
const rows = [
  ["甲", cross, 66, "乙改进了甲。"],
  ["甲", "新", 66, "新继承甲。"],
  ["甲", "后", 65, "甲在后之前。"],
  ["甲", "用", 64, "用采用甲的原理。"],
  ["替", "甲", 63, "替可以替代甲。"],
  ["似", "甲", 62, "似容易与甲混淆。"],
  [cross, "甲", 62, "乙和甲有相似的定义。"],
  ["甲", "低", 61, "低与甲同类。"],
  ["中", "甲", 61, "中与甲同类。"],
  ["甲", cross, 61, "乙与甲同类。"],
  [cross, "甲", 61, "乙与甲同类。"],
  ["甲", "部", 60, "部是甲的一部分。"],
  ["甲", "进", 59, "甲之后可学习进。"],
  ["甲", "基", 58, "学习甲必须掌握基。"],
  ["甲", "基", 58, "甲的推导需要基。"]
].map(([fromId, toId, n, reason], i) => ({
  fromId, toId, type: "REQ-0" + n, basis: "受控记录 " + i, reason
}));

const points = ids.map(id => ({
  id, name: "点" + id, detailId: "页" + id, detailTitle: "详情" + id, summary: "简释" + id
}));
const positions = ids.map((targetId, order) => ({
  targetId, order, role: "primary", dimension: targetId === cross ? "model" : "flow", branch: "同支"
}));
for (const id of ["甲", "空", cross, "中"]) {
  for (const branch of ["共引一", "共引二"]) {
    positions.push({ targetId: id, order: positions.length, role: "reference", branch,
      dimension: id === "甲" || id === "空" ? "flow" : "model" });
  }
}

// D 组三项均初判重要，分别上调、不调、下调。
function rating(id) {
  const dimensions = {};
  for (const row of positions.filter(pos => pos.targetId === id)) dimensions[row.dimension] = "受控位置";
  const factors = {};
  for (const [name, band] of Object.entries({
    基础性: "部分内容的基础", 关联性: "模块内部多处关联", 普适性: "适用一类方法",
    实用性: "常规使用", 理论价值: "解释局部原理", 学习难度: "理解困难但不阻碍后续学习"
  })) factors[name] = { score: 3, band, basis: "受控常规条件" };
  const code = id === cross ? "B" : id === "低" ? "F" : null;
  const adjustment = code ? {
    regularVerified: true, reason: "受控调级 " + code,
    triggers: [{ code, basis: "受控特殊条件", gap: "独立条件 " + code, noDoubleCounting: true }]
  } : null;
  return { id, dimensions, factors, adjustment };
}

// 仅在临时目录创建最小详情和启动清单，使用实际入口、注册流程及前置脚本。
function fixture(root) {
  const files = new Map();
  function write(file, body = fs.readFileSync(path.join(runtime, file))) {
    const target = path.join(root, file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, body);
    files.set(file, target);
  }
  write("index.html");
  write("assets/js/boot.js");
  write("assets/css/entry.css", ["entry", "detail", "navigation", "recommendations"].map(name =>
    fs.readFileSync(path.join(runtime, "assets/css", name + ".css"), "utf8")).join("\n"));
  const stages = new Map(["identity", "relations", "details", "text", "features", "points"].map(k => [k, []]));
  function register(stage, id, expr) {
    const dir = stage === "features" ? "js" : "data";
    const src = "assets/" + dir + "/" + id + ".js";
    stages.get(stage).push({ id, src });
    write(src, expr && 'MLKB.data.register("' + id + '", ' + expr + ');');
  }
  register("identity", "identity");
  register("identity", "locations", 'MLKB.data.get("identity")(' + JSON.stringify(points) + ',' +
    JSON.stringify(positions) + ')');
  register("relations", "relations");
  register("relations", "ratings");
  register("relations", "edges", 'MLKB.data.get("relations")(MLKB.data.get("locations"),' +
    JSON.stringify(rows) + ')');
  register("relations", "grades", 'MLKB.data.get("ratings")(MLKB.data.get("locations"),' +
    JSON.stringify(ids.map(rating)) + ').audit');
  register("relations", "requirements", 'MLKB.data.get("grades").map(({id, finalLevel}) => ({id, finalLevel}))');
  register("details", "detail-protocol");
  register("details", "details", JSON.stringify(points.map(({ id, detailId }) => ({
    pointId: id, detailId, modules: [{ id: "A", title: "受控模块", blocks: [], derivation: [] }]
  }))));
  register("details", "targets", 'MLKB.data.get("detail-protocol")(MLKB.data.get("locations"), MLKB.data.get("details"))');
  register("text", "links", "[]");
  for (const name of ["copy", "detail", "navigation", "recommendations"]) register("features", name);
  write("assets/js/manifest.js", "MLKB.define(" + JSON.stringify([...stages]) + ", {" +
    'resolve: parts => MLKB.data.get("targets").resolve(parts),' +
    'start(initial) { const host = document.querySelector("main");' +
    'MLKB.features.get("navigation").mount(host, initial);' +
    'MLKB.features.get("recommendations").mount(host); }});');
  return files;
}

async function inspect(page, id) {
  const article = page.locator(".mlkb-detail");
  assert.equal(await article.getAttribute("data-point-id"), id);
  assert.equal(await article.locator("h2").innerText(), "详情" + id);
  const view = article.locator(".mlkb-recommendations");
  const entries = expected.get(id);
  assert.equal(await view.count(), entries.length ? 1 : 0);
  const groups = await page.evaluate(id => MLKB.features.get("recommendations").list(id), id);
  assert.deepEqual(groups.map(g => g.group), [...new Set(entries.map(([, types]) => types[0]))]);
  const items = groups.flatMap(g => g.items);
  const links = view.locator("li");
  assert.equal(await links.count(), entries.length);
  assert.equal(items.length, entries.length);
  for (const [index, [target, types]] of entries.entries()) {
    const item = items[index];
    const li = links.nth(index);
    assert.equal(item.id, target);
    const level = target === cross ? "核心" : target === "低" ? "一般" : "重要";
    assert.equal(await li.locator("strong").innerText(), level);
    assert.deepEqual(await li.locator("span").allTextContents(), [...types].map(t => labels[t]));
    assert.equal(await li.evaluate(el => el.parentElement.previousElementSibling.textContent[0]), types[0]);
    const anchor = li.locator("a");
    const href = await anchor.getAttribute("href");
    assert.equal(href, "#detail/" + encodeURIComponent(target));
    assert.equal(await anchor.innerText(), "点" + target);
    const facts = [];
    const sources = rows.filter(row =>
      (row.fromId === id && row.toId === target) ||
      (row.toId === id && row.fromId === target && row.type !== "REQ-059"));
    const reasons = new Set(sources.map(row => row.reason));
    for (const { currentRole, targetRole, edge } of item.facts) {
      const forward = edge.fromId === id;
      assert.equal(forward ? edge.toId : edge.fromId, target);
      assert.equal(currentRole, forward ? edge.fromRole : edge.toRole);
      assert.equal(targetRole, forward ? edge.toRole : edge.fromRole);
      for (const source of edge.sources) {
        const row = rows[source.index];
        assert.equal(row.basis, source.basis);
        assert.equal(row.reason, source.reason);
        assert.equal(edge.fromId, source.derived ? row.toId : row.fromId);
        assert.equal(edge.toId, source.derived ? row.fromId : row.toId);
        assert.equal(edge.type, source.derived ? "REQ-059" : row.type);
        facts.push([edge.type, currentRole, targetRole, source.basis, source.derived ? "推导" : "显式"]);
      }
    }
    assert.deepEqual(facts.map(f => f[3]).sort(), sources.map(row => row.basis).sort());
    const shown = await li.locator("p").allTextContents();
    for (const [, currentRole, targetRole] of facts) {
      if (currentRole !== targetRole && currentRole !== "当前知识") {
        assert(shown.some(text => text.startsWith("本点为" + currentRole + "，推荐项为" + targetRole + "。")));
      }
    }
    assert.equal(shown.length, reasons.size);
    for (const reason of reasons) assert(shown.some(text => text.endsWith(reason)));
    const clicked = await follow(page, anchor, target);
    assert.equal(await article.getAttribute("data-point-id"), id);
    console.log(JSON.stringify({ id, target, group: types[0], labels: item.labels, level, facts, shown, href, clicked }));
  }
  if (!entries.length) console.log(id + " 无推荐");
}

async function follow(page, anchor, target) {
  await anchor.hover();
  assert.equal(await page.locator('[role="tooltip"]').innerText(), "简释" + target);
  await anchor.click();
  const article = page.locator(".mlkb-detail");
  const clicked = await article.getAttribute("data-point-id");
  assert.equal(clicked, target);
  assert.equal(await article.locator("h2").innerText(), "详情" + target);
  await page.goBack();
  await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
  return clicked;
}

async function check(browser, files) {
  const page = await browser.newPage({ offline: true });
  page.setDefaultTimeout(5000);
  let url = pathToFileURL(files.get("index.html")).href;
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  const probe = await browser.newPage({ offline: true });
  try {
    await probe.goto(url);
  } catch (error) {
    if (!error.message.includes("ERR_BLOCKED_BY_ADMINISTRATOR")) throw error;
    console.log("file:// ERR_BLOCKED_BY_ADMINISTRATOR，使用精确清单离线回放");
    url = "https://mlkb.invalid/t16/index.html";
    const replay = new Map([...files].map(([file, local]) => [new URL(file, url).href, local]));
    await page.route("**/*", route => {
      const file = replay.get(route.request().url());
      return file ? route.fulfill({ path: file }) : route.abort();
    });
  } finally {
    await probe.close();
  }
  const requests = [];
  page.on("request", req => requests.push(req.url()));
  page.on("requestfailed", req => errors.push(req.url()));
  await page.goto(url + "#detail/" + encodeURIComponent("甲"));
  await page.waitForFunction(() => document.querySelector('[role="status"]').dataset.state);
  assert.equal(await page.locator('[role="status"]').getAttribute("data-state"), "ready");
  assert.deepEqual(requests.sort(), [...files.keys()].map(file => new URL(file, url).href).sort());
  assert.deepEqual(await page.context().storageState(), { cookies: [], origins: [] });
  console.log("Chromium", browser.version(), "offline=true", files.size, "项清单，初始存储为空");
  for (const id of ids) {
    if (id !== "甲") {
      const link = page.locator(".mlkb-paths a[data-point-id='" + id + "']").first();
      await link.evaluate(a => { a.closest("details").open = true; });
      await link.click();
    }
    await inspect(page, id);
  }
  const shared = page.locator(".mlkb-paths a[data-point-id='中']");
  assert.equal(await shared.count(), 3);
  const snapshots = new Set();
  for (const link of await shared.all()) {
    await link.evaluate(a => { a.closest("details").open = true; });
    await link.click();
    snapshots.add(await page.locator(".mlkb-detail").innerText());
  }
  assert.equal(snapshots.size, 1);
  assert.equal(requests.length, files.size);
  assert.deepEqual(errors, []);
  assert.deepEqual(await page.context().storageState(), { cookies: [], origins: [] });
  console.log("双路径三处入口一致，零额外请求、零页面错误，结束存储为空");
}

(async () => {
  const root = fs.mkdtempSync(path.join(__dirname, "fixture-"));
  try {
    const files = fixture(root);
    const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || "/usr/bin/chromium" });
    try {
      await check(browser, files);
    } finally {
      await browser.close();
    }
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
