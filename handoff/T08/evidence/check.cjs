// From repository root: node handoff/T08/evidence/check.cjs
const { chromium } = require("playwright");
const fs = require("node:fs");
const assert = require("node:assert/strict");
const pkg = "build/controlled/package/";
const read = path => fs.readFileSync(path, "utf8");

async function run(browser) {
  const page = await browser.newPage({ offline: true, viewport: { width: 900, height: 600 } });
  page.setDefaultTimeout(4000);
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  // Isolated test load plan, no server, original resources read only.
  const manifest = read(pkg + "assets/js/manifest.js").replace(
    '"assets/js/copy.js"}', '"assets/js/copy.js"},{"id":"detail","src":"assets/js/detail.js"}');
  let fixture = "";
  await page.route("**/*", route => {
    const path = new URL(route.request().url()).pathname.slice(1);
    if (fixture && path === "assets/data/targets.js") return route.fulfill({ contentType: "application/javascript", body: fixture + read(pkg + path) });
    if (path === "assets/js/manifest.js") return route.fulfill({ contentType: "application/javascript", body: manifest });
    if (path === "assets/js/detail.js" || path === "assets/css/detail.css") return route.fulfill({ path: "runtime/" + path });
    return route.fulfill({ path: pkg + path });
  });
  await page.goto("https://controlled.invalid/index.html");
  await page.waitForSelector('[data-state="ready"]');
  await page.addStyleTag({ url: "assets/css/detail.css" });
  console.log(process.platform, browser.version(), "offline intercepted replay");
  const shared = await page.evaluate(() => {
    const data = MLKB.data;
    const mount = MLKB.features.get("detail").mount;
    window.host = document.body.appendChild(document.createElement("div"));
    return data.get("catalog").positions.filter(p => p.targetId === "test-a").map(p => {
      window.view = mount(host, p.targetId);
      return [p.dimension, host.textContent, view.read(), Object.keys(view.slots)];
    });
  });
  assert.deepEqual(shared.map(r => r[0]), ["flow", "model"]);
  assert.deepEqual(shared[0].slice(1), shared[1].slice(1));
  assert.match(shared[0][1], /最终等级 · 核心/);
  assert.deepEqual(shared[0][3], ["parameters", "dynamic"]);
  console.log("E1", shared[0][2], "flow=model 核心", shared[0][3]);
  const click = label => page.getByRole("button", { name: label, exact: true }).click();
  const state = () => page.evaluate(() => view.read());
  await page.locator("summary").first().click();
  assert.deepEqual((await state()).modules, [..."BCDEFGHI"]);
  await click("全部展开");
  assert.deepEqual((await state()).modules, [..."ABCDEFGHI"]);
  await click("全部折叠");
  assert.deepEqual((await state()).modules, []);
  await page.locator("nav a").nth(3).click();
  assert.deepEqual((await state()).modules, ["D"]);
  assert.ok(await page.locator("details[open] summary").evaluate(n => n.getBoundingClientRect().bottom <= innerHeight));
  await click("展开下一步");
  assert.match(await page.locator("[data-step]").innerText(), /推导样本乙.*依据.*公式、定理/s);
  console.log("E2 independent, all, none, directory, next", await state());
  await click("全部展开");
  const refs = await page.locator("details a").evaluateAll(nodes =>
    nodes.map(n => [n.textContent, n.getAttribute("href"), n.dataset.pointId]));
  assert.deepEqual(refs, [["样本乙","#detail/test-b","test-b"],["公式","#detail/test-b/C//body-C","test-b"],["定理","#detail/test-b/B","test-b"]]);
  assert.equal(await page.locator("svg").count(), 2);
  assert.equal(await page.locator("[data-anchor=second]").textContent(), "新值样本乙");
  console.log("E3", refs, "2 SVG");
  await page.evaluate(() => document.body.append(document.createElement("textarea")));
  for (const [anchor, label] of [["code","复制代码"],["math","复制 LaTeX"]]) {
    const expected = await page.evaluate(key => MLKB.data.get("records").find(r => r.anchor === key).source, anchor);
    const node = page.locator('[data-anchor="' + anchor + '"]');
    await node.getByRole("button", { name: label }).click();
    await node.locator("output").filter({hasText:"已复制"}).waitFor();
    await page.locator("textarea").fill("");
    await page.locator("textarea").press("Control+v");
    const actual = await page.locator("textarea").inputValue();
    console.log("E4", label, JSON.stringify({ expected, actual }));
    assert.equal(actual, expected);
  }
  const results = await page.evaluate(() => {
    const data = MLKB.data;
    const mount = MLKB.features.get("detail").mount;
    let count = 0;
    for (const id of ["test-a", "test-b"]) {
      const v = mount(host, id);
      for (const a of data.get("anchors").filter(a => a.pointId === id)) {
        host.querySelectorAll("details").forEach(n => n.open = false);
        const n = v.locate(MLKB.fragment.decode(a.hash), a.field);
        if (!n?.getClientRects().length || (a.anchor && n.dataset.anchor !== a.anchor)) throw Error(a.hash);
        count++;
      }
    }
    const omitted = host.querySelectorAll("details").length;
    return { count, omitted };
  });
  assert.equal(results.omitted, 3);
  assert.equal(results.count, 32);
  console.log("E5", results);
  // Index additional test-only data in a fresh page with the original protocol.
  fixture = `(() => {
    const [a, b] = MLKB.data.get("details");
    a.modules[3].derivation.push({id:"s2",body:[{kind:"text",source:"第二步",anchor:"two"}],
      basis:[{kind:"text",source:"第二依据",anchor:"basis2"}]});
    a.modules[6].blocks[0].source = "不适用：受控样本没有应用场景";
    b.modules[2].blocks = [{kind:"text",anchor:"body-C",source:"不适用：受控样本无数学表达式"}];
  })();`;
  await page.reload();
  await page.waitForSelector('[data-state="ready"]');
  await page.addStyleTag({ url: "assets/css/detail.css" });
  const states = await page.evaluate(() => {
    const mount = MLKB.features.get("detail").mount;
    const host = document.body.appendChild(document.createElement("div"));
    for (const position of MLKB.data.get("catalog").positions.filter(p => p.targetId === "test-a")) {
      mount(host, position.targetId);
      if (!host.innerText.includes("不适用：受控样本没有应用场景")) throw Error(position.dimension);
    }
    const v = mount(host, "test-a");
    const other = document.body.appendChild(document.createElement("div"));
    const w = mount(other, "test-b");
    const before = w.read();
    const act = text => [...host.querySelectorAll("button")].find(b => b.textContent === text).click();
    act("展开下一步");
    if (host.innerText.includes("第二依据")) throw Error("early");
    act("全部折叠");
    const first = v.read();
    act("全部展开");
    act("展开下一步");
    if (!host.innerText.includes("第二依据")) throw Error("late");
    const second = v.read();
    act("收起末步");
    if (!v.restore(second) || !v.restore(first) || v.restore(before)) throw Error("restore");
    const saved = v.read();
    if (v.locate(["detail","test-a","A","step","why"])) throw Error("wrong parent");
    if (v.read().modules.length) throw Error("invalid target changed state");
    const n = v.locate(["detail","test-a","","","basis2"]);
    return { first, second, saved, after:v.read(), before, other:w.read(), exception:other.innerText,
      target:n.innerText, visible:n.getClientRects().length };
  });
  assert.deepEqual(states.first, states.saved);
  assert.deepEqual(states.first.steps, ["step"]);
  assert.deepEqual(states.second.steps, ["step","s2"]);
  assert.deepEqual(states.before, states.other);
  assert.deepEqual(states.after.modules, ["D"]);
  assert.match(states.exception, /不适用：受控样本无数学表达式/);
  assert.deepEqual(states.after.steps, ["step","s2"]);
  assert.equal(states.target, "第二依据");
  assert.ok(states.visible);
  assert.deepEqual(errors, []);
  console.log("E6", states);
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || "/usr/bin/chromium" });
  try { await run(browser); } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
