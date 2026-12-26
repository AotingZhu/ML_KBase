"use strict";
// Run from repository root. Overlay only a disposable copy of the controlled sample.
const { chromium } = require("playwright");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const assert = require("node:assert/strict");
const root = fs.mkdtempSync(path.join(os.tmpdir(), "T09-迁移 样本-"));
const read = name => fs.readFileSync(path.join(root, name), "utf8");
const write = (name, text) => fs.writeFileSync(path.join(root, name), text);

function overlay() {
  fs.cpSync("build/controlled/package", root, { recursive: true });
  for (const name of ["js/detail.js", "js/navigation.js", "css/detail.css", "css/navigation.css",
    "data/detail-protocol.js", "data/identity.js"]) {
    fs.copyFileSync("runtime/assets/" + name, path.join(root, "assets", name));
  }
  write("index.html", read("index.html").replace("</head>",
    '<link rel="stylesheet" href="assets/css/detail.css"><link rel="stylesheet" href="assets/css/navigation.css"></head>'));
  const manifest = "assets/js/manifest.js";
  const ids = ["copy", "detail", "navigation"].map(id => ({ id, src: "assets/js/" + id + ".js" }));
  write(manifest, read(manifest).replace(/\["features",\[.*?\]\]/, JSON.stringify(["features", ids]))
    .replace(/const start =[\s\S]*?\n  }/, `const host = document.createElement("div");
    document.querySelector("main").append(host);
    document.querySelector('[role="status"]').textContent = "";
    window.testNav = MLKB.features.get("navigation").mount(host, initial);
  }`));
}

const frame = p => p.evaluate(() => new Promise(done =>
  requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => done())))));
async function ready(p) {
  await p.waitForSelector("[data-state]", { state: "attached" });
  assert.equal(await p.locator("[role=status]").getAttribute("data-state"), "ready",
    await p.locator("[role=status]").textContent());
  await frame(p);
}
async function state(p) {
  await frame(p);
  return p.evaluate(() => ({
    hash: location.hash, y: scrollY, detail: testNav.current()?.read(),
    paths: [...document.querySelectorAll(".mlkb-paths details")].map(n => n.open),
    visible: [...document.querySelectorAll("[data-anchor]")].map(node =>
      [node.dataset.anchor, node.getBoundingClientRect()]).filter(([, r]) =>
      r.height && r.top < innerHeight && r.bottom > 0).map(([id, r]) => [id, r.top])
  }));
}
function log(label, value) {
  console.log(label, JSON.stringify(value).replace(/\?visit=[a-f0-9-]+\./g, "@"));
}
async function traverse(p, action, expected) {
  const before = await state(p);
  if (action === "返回") await p.locator(".mlkb-back").click();
  else await p.evaluate(op => history[op](), action);
  await p.waitForFunction(hash => location.hash !== hash, before.hash);
  const actual = await state(p);
  log(action, actual);
  assert.deepEqual(actual, expected);
}
async function hover(p, selector, expected) {
  await p.locator(selector).scrollIntoViewIfNeeded();
  await frame(p);
  await p.locator(selector).hover();
  const tip = p.getByRole("tooltip");
  assert.equal(await tip.innerText(), expected);
  assert.ok(await tip.isVisible());
}
async function storage(context) {
  for (const p of context.pages()) {
    assert.deepEqual(await p.evaluate(async () => [
      localStorage.length, sessionStorage.length, (await indexedDB.databases()).length,
      (await caches.keys()).length, window.writes, history.state
    ]), [0, 0, 0, 0, [], null]);
  }
  assert.deepEqual(await context.cookies(), []);
}

async function checks(browser) {
  const context = await browser.newContext({ offline: true, viewport: { width: 940, height: 440 } });
  context.setDefaultTimeout(4500);
  const errors = [];
  context.on("page", p => p.on("pageerror", e => errors.push(e.message)));
  await context.addInitScript(() => {
    if (!window.caches) return;
    window.writes = [];
    for (const [obj, method] of [[Storage.prototype, "setItem"], [indexedDB, "open"], [caches, "open"]]) {
      const original = obj[method];
      obj[method] = function (...args) {
        writes.push(method);
        return original.apply(this, args);
      };
    }
  });
  let url = pathToFileURL(path.join(root, "index.html")).href;
  const probe = await context.newPage();
  try {
    await probe.goto(url);
    console.log("file:// loaded");
  } catch (error) {
    if (!error.message.includes("ERR_BLOCKED_BY_ADMINISTRATOR")) throw error;
    console.log("file:// ERR_BLOCKED_BY_ADMINISTRATOR; offline-replay only");
    const base = "https://mlkb.invalid/";
    url = base + "index.html";
    await context.route("**/*", route => {
      const address = route.request().url().split("#")[0];
      const name = address.slice(base.length);
      if (address.startsWith(base) && /^(index\.html|assets\/[\w/-]+\.(js|css))$/.test(name)
          && fs.existsSync(path.join(root, name))) return route.fulfill({ path: path.join(root, name) });
      errors.push(address);
      return route.abort();
    });
  }
  await probe.close();
  const p = await context.newPage();
  await p.goto(url);
  await ready(p);
  assert.equal(await p.evaluate(() => history.scrollRestoration), "manual");
  const home = await state(p);
  const flow = ".mlkb-paths ol a";
  const model = ".mlkb-paths ul a:first-child[data-point-id=test-a]";
  const first = "[data-anchor=second] a";
  const formula = "[data-anchor=why] a:first-child";
  const theorem = "[data-anchor=why] a:last-child";
  const d = ".mlkb-detail nav a[href$='/D']";
  await hover(p, flow, "仅供构建核验甲");
  await p.click(flow);
  const shared = await p.locator("article").innerText();
  await traverse(p, "back", home);
  await p.click(model);
  assert.equal(await p.locator("article").innerText(), shared);
  assert.match(shared, /最终等级/);
  assert.equal(await p.locator("[data-anchor=raw] a, [data-anchor=math] a, [data-anchor=body] a").count(), 0);
  assert.equal(await p.locator(first).textContent(), "样本乙");
  await hover(p, first, "仅供构建核验乙");
  const a1 = await state(p);
  await p.click(first);
  const b1 = await state(p);
  assert.equal(b1.detail.pointId, "test-b");
  await traverse(p, "返回", a1);
  await traverse(p, "forward", b1);
  await traverse(p, "back", a1);
  console.log("E01 dual paths, first mention across styles, exclusions, hover OK");

  await p.getByText("全部折叠").click();
  assert.deepEqual((await state(p)).detail.modules, []);
  await p.getByText("全部展开").click();
  assert.equal((await state(p)).detail.modules.length, 9);
  await p.click("[data-module=A] summary");
  await p.click("[data-module=D] summary");
  await p.click(d);
  assert.equal(await p.locator("[data-module=D] summary").evaluate(n => n.getBoundingClientRect().top | 0), 0);
  await p.getByText("展开下一步").click();
  await p.evaluate(() => scrollBy(0, 37));
  await hover(p, formula, "仅供构建核验乙");
  const a2 = await state(p);
  assert.deepEqual(a2.detail.steps, ["step"]);
  assert.ok(!a2.detail.modules.includes("A"));
  await p.click(formula);
  const b2 = await state(p);
  assert.match(b2.hash, /^#detail\/test-b\/C\/\/body-C\?visit=/);
  assert.ok(b2.visible.some(([id]) => id === "body-C"));
  await traverse(p, "back", a2);
  await p.click(theorem);
  assert.match((await state(p)).hash, /^#detail\/test-b\/B\?visit=/);
  await traverse(p, "返回", a2);
  console.log("E02 directory, independent modules, derivation, formula and theorem OK");

  // Visit the same point twice at distinct departure offsets and open states.
  await p.evaluate(() => testNav.go(["detail", "test-a"]));
  await p.click("[data-module=B] summary");
  await p.evaluate(() => scrollTo(0, 321));
  const a3 = await state(p);
  await p.evaluate(() => testNav.go(["detail", "test-a"]));
  await p.evaluate(() => scrollTo(0, 678));
  const a4 = await state(p);
  assert.notEqual(a3.hash, a4.hash);
  await p.evaluate(() => testNav.go(["detail", "test-b"]));
  await traverse(p, "返回", a4);
  await traverse(p, "back", a3);
  await traverse(p, "back", a2);
  await traverse(p, "forward", a3);
  await traverse(p, "forward", a4);
  await traverse(p, "back", a3);
  await p.evaluate(() => { location.hash = "#detail/test-a///why"; });
  await p.waitForFunction(() => location.hash.includes("visit="));
  const fork = await state(p);
  assert.ok(fork.visible.some(([id]) => id === "why"));
  assert.deepEqual(fork.detail.steps, ["step"]);
  await p.evaluate(() => history.forward());
  await frame(p);
  assert.deepEqual(await state(p), fork);
  await traverse(p, "back", a3);
  await traverse(p, "forward", fork);
  console.log("E03 repeated targets, native + app, fork, inferred parents OK");

  const invalid = await p.evaluate(() => {
    const bad = [["detail", "missing"], ["detail", "test-a", "B", "step"], ["detail", "test-a", "D", "", "raw"]];
    return bad.map(parts => testNav.go(parts) === undefined);
  });
  assert.deepEqual(invalid, [true, true, true]);
  assert.deepEqual(await state(p), fork);
  await p.evaluate(() => { location.hash = "#detail/test-a/%ZZ"; });
  await p.getByText("导航目标不存在").waitFor();
  assert.equal(await p.locator("article").count(), 0);
  await traverse(p, "back", fork);
  const located = await p.evaluate(() => testNav.go(["detail", "test-a"], "detailTitle").tagName);
  assert.equal(located, "H2");
  console.log("E04 invalid ID, mismatched parent, malformed hash rejected; field location OK");

  await p.evaluate(() => {
    const { link } = MLKB.features.get("navigation");
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("height", "55");
    const a = document.createElementNS(svg.namespaceURI, "a");
    const text = document.createElementNS(svg.namespaceURI, "text");
    text.setAttribute("y", "25");
    text.textContent = "样本乙";
    a.append(text);
    svg.append(link(a, ["detail", "test-b", "B"]));
    const blank = link(document.createElement("a"), ["detail", "test-b"], true);
    blank.textContent = "新开";
    document.querySelector("main").prepend(blank, svg);
    window.scrollTo(0, 0);
  });
  await hover(p, "svg a", "仅供构建核验乙");
  const original = await state(p);
  assert.equal(await p.locator("svg a").getAttribute("href"), "#detail/test-b/B");
  await p.click("svg a");
  assert.match((await state(p)).hash, /^#detail\/test-b\/B\?visit=/);
  await traverse(p, "back", original);
  for (const [selector, options] of [["svg a", { modifiers: ["Control"] }], ["svg a", { button: "middle" }],
    ["a[target=_blank]", {}]]) {
    if (selector === "a[target=_blank]") {
      await p.click(d);
      await p.getByText("展开下一步").click();
      await p.evaluate(() => {
        const blank = document.querySelector("a[target=_blank]");
        Object.assign(blank.style, { position: "fixed", top: "1rem", right: "1rem" });
      });
    }
    const source = await state(p);
    const [tab] = await Promise.all([context.waitForEvent("page"), p.click(selector, options)]);
    await tab.waitForLoadState();
    if (tab.url().startsWith("chrome-error:")) {
      // A browser-initiated tab may precede Playwright routing. Verify its
      // actual requested URL before replaying the missing document in that tab.
      const cdp = await context.newCDPSession(tab);
      const { frameTree: { frame } } = await cdp.send("Page.getFrameTree");
      console.log("native tab request", frame.unreachableUrl, "replaying from disk");
      assert.equal(frame.unreachableUrl, url + (selector === "svg a" ? "#detail/test-b/B" : "#detail/test-b"));
      await tab.goto(frame.unreachableUrl);
    }
    await ready(tab);
    assert.equal((await state(tab)).hash, selector === "svg a" ? "#detail/test-b/B" : "#detail/test-b");
    if (!options.button && !options.modifiers) assert.ok(await tab.evaluate(() => !window.opener));
    assert.ok(await tab.isDisabled(".mlkb-back"));
    const other = await state(tab);
    await tab.evaluate(() => testNav.go(["detail", "test-a", "D", "step"]));
    const second = await state(tab);
    assert.deepEqual(await state(p), source);
    await p.evaluate(() => testNav.go(["detail", "test-b"]));
    assert.deepEqual(await state(tab), second);
    await traverse(tab, "back", other);
    await traverse(p, "back", source);
    await storage(context);
    await tab.close();
    console.log("E05 independent", selector, JSON.stringify(options));
  }
  assert.deepEqual((await state(p)).detail.steps, ["step"]);
  const copied = p.url();
  await p.reload();
  await ready(p);
  for (const reopen of [false, true]) {
    if (reopen) await p.close();
    const tab = reopen ? await context.newPage() : p;
    if (reopen) {
      await tab.goto(copied);
      await ready(tab);
    }
    const fresh = await state(tab);
    assert.equal(fresh.hash, "#detail/test-a/D");
    assert.deepEqual(fresh.detail.steps, []);
    assert.ok(await tab.isDisabled(".mlkb-back"));
    await storage(context);
    log("E06 fresh", fresh);
  }
  assert.deepEqual(errors, []);
  console.log("E06 reload, close/reopen, empty stores, no observed writes or page errors OK");
  await context.close();
}

(async () => {
  overlay();
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || "/usr/bin/chromium" });
  try {
    console.log(process.platform, process.version, require("playwright/package.json").version, browser.version());
    await checks(browser);
  } finally {
    await browser.close();
    fs.rmSync(root, { recursive: true, force: true });
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
